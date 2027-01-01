import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Verification() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EFE0]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar />
      <div className="container px-4 flex-1 py-12 max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-[#1A1208] mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>Verification Process</h1>
        <div className="space-y-4 text-sm text-[#1A1208]/80 leading-relaxed">
          <p>Verification on MYRENT is document review plus confirming details with the landlord. It reduces broker and fake-listing risk, but tenants should still visit the property before paying anything.</p>
          <h2 className="text-lg font-bold text-[#1A1208] mt-4">Step 1: Document Review</h2>
          <p>Landlords submit property ownership documents or citizenship proofs to verify their structural identity.</p>
          <h2 className="text-lg font-bold text-[#1A1208] mt-4">Step 2: Detail Confirmation</h2>
          <p>We confirm the listing details with the landlord before the Verified badge is shown. We do not currently send field agents to properties, so please inspect water, parking and the rooms yourself before agreeing.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
