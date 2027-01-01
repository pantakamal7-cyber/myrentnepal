/*
 * MYRENT – Live listings data layer
 * Reads verified listings from Supabase table "Listing".
 * Falls back to MOCK_LISTINGS when Supabase is unreachable
 * (e.g. project paused) or has no verified listings yet,
 * so the site never looks broken or empty.
 */
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { MOCK_LISTINGS, PROPERTY_TYPES, type Listing, type PropertyType } from "./data";

const PUBLIC_COLUMNS =
  "property_id,landlord_id,landlord_name,landlord_phone,title,property_type,price_npr,security_deposit_npr,security_deposit,location,ward,exact_address,amenities,images,date_listed,expiry_date,availability_status,view_count,report_count,is_verified,is_broker_free,water_availability,parking_bike,parking_car,electricity_submeter,bedrooms,bathrooms,area_sqft,description,lat,lng,created_at";

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function toNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function toBool(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value.toLowerCase() === "true";
  return fallback;
}

/** Map a Supabase "Listing" row to the UI Listing shape, tolerating column-name variants. */
export function mapRowToListing(row: Record<string, unknown>): Listing {
  const price = toNumber(row.price_npr ?? row.price);
  const dateListed =
    (row.date_listed as string) || (row.created_at as string) || new Date().toISOString();
  const expiry =
    (row.expiry_date as string) ||
    new Date(new Date(dateListed).getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();
  const rawType = (row.property_type as string) || (row.type as string) || "Flat";
  const propertyType: PropertyType = (PROPERTY_TYPES as string[]).includes(rawType)
    ? (rawType as PropertyType)
    : "Flat";
  const images = toStringArray(row.images ?? row.image_url ?? row.image).filter((u) => {
    try {
      const url = new URL(u, window.location.origin);
      return url.protocol === "https:" && (
        url.origin === window.location.origin ||
        url.hostname === "d2xsxph8kpxj0f.cloudfront.net" ||
        url.hostname.endsWith(".supabase.co")
      );
    } catch { return false; }
  });

  return {
    property_id: String(row.property_id ?? row.id ?? ""),
    landlord_id: String(row.landlord_id ?? ""),
    landlord_name: (row.landlord_name as string) || (row.full_name as string) || "Landlord",
    landlord_phone: String(row.landlord_phone ?? row.phone ?? "").replace(/[^+0-9]/g, "").slice(0, 16),
    title: (row.title as string) || "Untitled Property",
    property_type: propertyType,
    price_npr: price,
    security_deposit_npr: toNumber(
      row.security_deposit_npr ?? row.security_deposit ?? row.deposit,
      price
    ),
    location: (row.location as string) || "Kathmandu",
    ward: (row.ward as string) || "",
    exact_address: (row.exact_address as string) || (row.location as string) || "Kathmandu",
    amenities: toStringArray(row.amenities),
    // No AI/stock fallback photo: listings without real photos get an
    // honest "No photo yet" placeholder in the UI instead.
    images,
    date_listed: dateListed,
    expiry_date: expiry,
    availability_status:
      (row.availability_status as Listing["availability_status"]) || "Available",
    view_count: toNumber(row.view_count),
    report_count: toNumber(row.report_count),
    is_verified: toBool(row.is_verified, true),
    is_broker_free: toBool(row.is_broker_free, true),
    water_availability: toBool(row.water_availability ?? row.water),
    parking_bike: toBool(row.parking_bike),
    parking_car: toBool(row.parking_car),
    electricity_submeter: toBool(row.electricity_submeter ?? row.submeter),
    bedrooms: row.bedrooms != null ? toNumber(row.bedrooms) : undefined,
    bathrooms: row.bathrooms != null ? toNumber(row.bathrooms) : undefined,
    area_sqft: row.area_sqft != null ? toNumber(row.area_sqft) : row.area != null ? toNumber(row.area) : undefined,
    description: (row.description as string) || "",
    lat: row.lat != null ? toNumber(row.lat) : undefined,
    lng: row.lng != null ? toNumber(row.lng) : undefined,
  };
}

/**
 * Fetch verified listings from Supabase.
 * Returns null when Supabase is unreachable or has no verified rows,
 * signalling callers to keep the mock fallback.
 */
export async function fetchVerifiedListings(): Promise<Listing[] | null> {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from("Listing")
      .select(PUBLIC_COLUMNS)
      .eq("is_verified", true)
      .gte("expiry_date", today)
      .order("created_at", { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data.map((row: Record<string, unknown>) => mapRowToListing(row));
  } catch {
    return null;
  }
}

/** Fetch one verified listing by its Supabase id. Returns null if not found/unreachable. */
export async function fetchListingById(id: string): Promise<Listing | null> {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from("Listing")
      .select(PUBLIC_COLUMNS)
      .eq("property_id", id)
      .eq("is_verified", true)
      .gte("expiry_date", today)
      .maybeSingle();
    if (error || !data) return null;
    return mapRowToListing(data as Record<string, unknown>);
  } catch {
    return null;
  }
}

/**
 * Listings for display pages. Starts with MOCK_LISTINGS so the page
 * renders instantly, then swaps in live verified listings from
 * Supabase when they exist. `isLive` is true once real data is shown.
 */
export function useListings() {
  const [listings, setListings] = useState<Listing[]>(MOCK_LISTINGS);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchVerifiedListings().then((live) => {
      if (cancelled) return;
      if (live && live.length > 0) {
        setListings(live);
        setIsLive(true);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { listings, isLive, loading };
}
