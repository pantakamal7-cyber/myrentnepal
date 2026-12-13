/*
 * MYRENT – Listing reports
 * Saves reports to the Supabase "Report" table (see
 * myrentnepal-reports-sql.md for the one-time table setup).
 * Returns null on success, or an error message string.
 * Never report success unless the insert was confirmed.
 */
import { supabase } from "../supabaseClient";

export interface ListingReport {
  property_id?: string | null;
  listing_title?: string | null;
  reason: string;
  details?: string | null;
  reporter_name?: string | null;
  reporter_phone?: string | null;
  reporter_email?: string | null;
}

export async function submitReport(report: ListingReport): Promise<string | null> {
  try {
    const { error } = await supabase.from("Report").insert([
      {
        property_id: report.property_id || null,
        listing_title: report.listing_title || null,
        reason: report.reason,
        details: report.details || null,
        reporter_name: report.reporter_name || null,
        reporter_phone: report.reporter_phone || null,
        reporter_email: report.reporter_email || null,
        status: "pending",
      },
    ]);
    if (error) return error.message;
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : "Network error";
  }
}
