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
  // Client-side abuse friction (server SQL limits are the real boundary).
  const last = Number(localStorage.getItem("myrent_last_report") || 0);
  if (Date.now() - last < 60_000) return "Please wait a minute before sending another report.";
  if (!report.reason || report.reason.length > 120) return "Please choose a valid reason.";
  if ((report.details || "").length > 2000) return "Details are too long (max 2000 characters).";
  try {
    const { error } = await supabase.from("Report").insert([
      {
        property_id: report.property_id || null,
        listing_title: report.listing_title || null,
        reason: report.reason.slice(0, 120),
        details: report.details?.slice(0, 2000) || null,
        reporter_name: report.reporter_name || null,
        reporter_phone: report.reporter_phone || null,
        reporter_email: report.reporter_email || null,
        status: "pending",
      },
    ]);
    if (error) return "Report could not be saved. Please try again later.";
    localStorage.setItem("myrent_last_report", String(Date.now()));
    return null;
  } catch (e) {
    return "Report could not be saved. Please try again later.";
  }
}
