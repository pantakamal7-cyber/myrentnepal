import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Link } from "wouter";

export default function Pricing() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EFE0]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar />
      <div className="container px-4 flex-1 py-12 max-w-3xl mx-auto w-full">
        <h1 className="text-3xl font-bold text-[#1A1208] mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
          Landlord Pricing
        </h1>
        <p className="text-sm text-[#1A1208]/80 leading-relaxed mb-8">
          Browsing MYRENT is always free for tenants. Landlords pay a monthly
          listing plan — but not yet.
        </p>

        <div className="bg-[#C4622D] text-white p-6 mb-6" style={{ borderRadius: "2px" }}>
          <div className="text-xs font-bold uppercase tracking-widest text-white/70 mb-2">Launch offer</div>
          <div className="text-3xl font-black mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
            FREE for the first 6 months
          </div>
          <p className="text-white/85 text-sm leading-relaxed">
            List your room, flat, house or shutter at no cost during our first
            6 months. No card, no payment details, no broker commission.
          </p>
          <Link href="/list-property">
            <span className="inline-block mt-5 bg-white text-[#C4622D] font-bold px-6 py-3 text-sm cursor-pointer hover:bg-[#F5EFE0] transition-colors" style={{ borderRadius: "2px" }}>
              List Your Property Free
            </span>
          </Link>
        </div>

        <div className="bg-white border border-border p-6 space-y-3 text-sm text-[#1A1208]/80 leading-relaxed" style={{ borderRadius: "2px" }}>
          <h2 className="text-lg font-bold text-[#1A1208]" style={{ fontFamily: "'Playfair Display', serif" }}>
            After the launch offer
          </h2>
          <p>
            After the free 6-month launch period, landlords will move to a
            simple monthly listing plan. The monthly amount will be announced
            here before it starts — nothing will be charged without notice.
          </p>
          <p>
            Payment will be through a Nepali digital payment system (coming
            later). Until then, listing stays free and no payment is collected
            on this website.
          </p>
          <p>
            Listings still auto-expire after 14 days so rented properties do
            not stay online. Contact MYRENT to extend a listing that is still
            available.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
