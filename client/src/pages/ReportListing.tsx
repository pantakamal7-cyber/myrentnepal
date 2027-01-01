import { useRef, useState } from "react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { submitReport } from "@/lib/reports";

const inputClass =
  "w-full p-2.5 text-sm bg-white border border-border outline-none focus:border-[#C4622D]";
const labelClass = "text-xs font-bold uppercase tracking-wider block mb-1";

export default function ReportListing() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef(Date.now());
  const [website, setWebsite] = useState(""); // honeypot: humans never see/fill this
  const [form, setForm] = useState({
    listing_title: "",
    reason: "",
    details: "",
    reporter_name: "",
    reporter_phone: "",
    reporter_email: "",
  });

  const update = (field: string, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (website || Date.now() - startedAt.current < 3000) { setSubmitted(true); return; }
    setSubmitting(true);
    const error = await submitReport({
      listing_title: form.listing_title.trim(),
      reason: form.reason,
      details: form.details.trim() || null,
      reporter_name: form.reporter_name.trim() || null,
      reporter_phone: form.reporter_phone.trim() || null,
      reporter_email: form.reporter_email.trim() || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Report could not be saved", {
        description:
          "Please try again in a few minutes. If it keeps failing, contact MYRENT directly so we can still review this listing.",
      });
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EFE0]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar />
      <div className="container px-4 flex-1 py-12 max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-[#1A1208] mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>Report a Listing</h1>
        <p className="text-sm text-muted-foreground mb-6">See a fake listing, duplicate post, or broker scam? Report it below to keep our platform clean.</p>
        {submitted ? (
          <div className="p-4 bg-green-50 text-green-800 text-sm font-medium border border-green-200" style={{ borderRadius: "2px" }}>
            Thank you. MYRENT will review this report.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", opacity: 0 }} />
            <div>
              <label className={labelClass}>Property Title / URL</label>
              <input
                required maxLength={200}
                type="text"
                value={form.listing_title}
                onChange={(e) => update("listing_title", e.target.value)}
                className={inputClass}
                style={{ borderRadius: "2px" }}
              />
            </div>
            <div>
              <label className={labelClass}>Reason for Report</label>
              <select
                required
                value={form.reason}
                onChange={(e) => update("reason", e.target.value)}
                className={inputClass}
                style={{ borderRadius: "2px" }}
              >
                <option value="">Select a reason...</option>
                <option value="Fake Photos / Inaccurate Location">Fake Photos / Inaccurate Location</option>
                <option value="Broker posing as a direct landlord">Broker posing as a direct landlord</option>
                <option value="Incorrect / Misleading price">Incorrect / Misleading price</option>
                <option value="Property is already rented out">Property is already rented out</option>
                <option value="Other suspicious activity">Other suspicious activity</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Details (optional)</label>
              <textarea
                rows={3} maxLength={2000}
                value={form.details}
                onChange={(e) => update("details", e.target.value)}
                placeholder="What happened? Any evidence helps our review."
                className={inputClass}
                style={{ borderRadius: "2px" }}
              />
            </div>
            <div>
              <label className={labelClass}>Your Name (optional)</label>
              <input
                type="text"
                value={form.reporter_name}
                onChange={(e) => update("reporter_name", e.target.value)}
                className={inputClass}
                style={{ borderRadius: "2px" }}
              />
            </div>
            <div>
              <label className={labelClass}>Your Phone (optional, for follow-up)</label>
              <input
                type="tel"
                value={form.reporter_phone}
                onChange={(e) => update("reporter_phone", e.target.value)}
                className={inputClass}
                style={{ borderRadius: "2px" }}
              />
            </div>
            <div>
              <label className={labelClass}>Your Email (optional)</label>
              <input
                type="email"
                value={form.reporter_email}
                onChange={(e) => update("reporter_email", e.target.value)}
                className={inputClass}
                style={{ borderRadius: "2px" }}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#C4622D] text-white py-2.5 text-sm font-bold tracking-wide hover:bg-[#A34E22] transition-colors disabled:opacity-60"
              style={{ borderRadius: "2px" }}
            >
              {submitting ? "Submitting…" : "Submit Report"}
            </button>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
}
