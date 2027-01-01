/*
 * MYRENT Login Page – Email OTP verification (Supabase Auth)
 * "Nepali Terracotta & Ink" Design
 *
 * Sends a real 8-digit code via supabase.auth.signInWithOtp and
 * verifies it with supabase.auth.verifyOtp. The Supabase email
 * template must include {{ .Token }} for the code to appear in
 * the email (Authentication → Email Templates → Magic Link).
 */
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Mail, ShieldCheck, ArrowRight, ChevronLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "../supabaseClient";

type LoginStep = "email" | "otp" | "role";

export default function Login() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<LoginStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", "", "", ""]);
  const [role, setRole] = useState<"Tenant" | "Landlord" | "">("");
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [captchaToken, setCaptchaToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
  useEffect(() => { if (!cooldown) return; const t = setInterval(() => setCooldown(c => Math.max(0, c - 1)), 1000); return () => clearInterval(t); }, [cooldown]);
  useEffect(() => {
    if (!turnstileSiteKey || step !== "email") return;
    const w = window as unknown as { turnstile?: { render: (el: HTMLElement, opts: object) => void } };
    const render = () => { if (turnstileRef.current && w.turnstile) w.turnstile.render(turnstileRef.current, { sitekey: turnstileSiteKey, callback: (t: string) => setCaptchaToken(t), "expired-callback": () => setCaptchaToken("") }); };
    if (w.turnstile) { render(); return; }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true; script.onload = render; document.head.appendChild(script);
  }, [turnstileSiteKey, step]);
  const [verifying, setVerifying] = useState(false);

  const handleSendOTP = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (cooldown > 0) { toast.error(`Please wait ${cooldown}s before requesting another code.`); return; }
    if (turnstileSiteKey && !captchaToken) { toast.error("Please complete the security check first."); return; }
    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: window.location.origin,
        ...(captchaToken ? { captchaToken } : {}),
      },
    });
    setCaptchaToken("");
    setSending(false);
    if (error) {
      toast.error("Could not send the code", { description: "Please wait a minute and try again. If it keeps failing, contact MYRENT." });
      return;
    }
    setCooldown(60);
    setEmail(cleanEmail);
    toast.success("Code sent!", {
      description: `An 8-digit code has been emailed to ${cleanEmail}. Check your inbox and spam folder.`,
    });
    setStep("otp");
  };

  const handleVerifyOTP = async () => {
    const code = otp.join("");
    if (code.length < 8) {
      toast.error("Please enter the complete 8-digit code.");
      return;
    }
    setVerifying(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email",
    });
    setVerifying(false);
    if (error) {
      toast.error("That code didn't work", {
        description: "It may have expired or been mistyped. Request a new code and try again.",
      });
      return;
    }
    toast.success("Email verified!");
    setStep("role");
  };

  const handleComplete = async () => {
    if (!role) {
      toast.error("Please select your role.");
      return;
    }
    localStorage.setItem("myrent_role", role);
    await supabase.auth.updateUser({ data: { role } });
    toast.success(`Welcome to MYRENT!`, { description: `Signed in as ${role}` });
    navigate(role === "Landlord" ? "/list-property" : "/listings");
  };

  const handleOtpChange = (i: number, val: string) => {
    const digits = val.replace(/\D/g, "");
    if (digits.length > 1) {
      const next = [...otp];
      digits.slice(0, 8 - i).split("").forEach((d, k) => { next[i + k] = d; });
      setOtp(next);
      const focusIdx = Math.min(i + digits.length, 7);
      document.getElementById(`otp-${focusIdx}`)?.focus();
      return;
    }
    val = digits;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 7) {
      const el = document.getElementById(`otp-${i + 1}`);
      el?.focus();
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Navbar />

      <div className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-[#C4622D] flex items-center justify-center mx-auto mb-3 text-white text-2xl font-black" style={{ fontFamily: "'Playfair Display', serif", borderRadius: "2px" }}>
              M
            </div>
            <h1 className="text-2xl font-black text-[#1A1208]" style={{ fontFamily: "'Playfair Display', serif" }}>
              MY<span className="text-[#C4622D]">RENT</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Kathmandu's Direct Rental Platform</p>
          </div>

          <div className="bg-white border border-border p-6 shadow-sm" style={{ borderRadius: "2px" }}>

            {/* Step: Email */}
            {step === "email" && (
              <>
                <h2 className="text-xl font-bold text-[#1A1208] mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Sign In / Register
                </h2>
                <p className="text-sm text-muted-foreground mb-5">
                  Enter your email to receive a one-time login code. No password needed.
                </p>
                <div className="mb-4">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 block">
                    Email Address
                  </label>
                  <div className="flex items-center border border-border focus-within:border-[#C4622D] transition-colors" style={{ borderRadius: "2px" }}>
                    <div className="flex items-center flex-1 px-3">
                      <Mail size={14} className="text-[#C4622D] mr-2 shrink-0" />
                      <input
                        type="email" autoComplete="email" maxLength={254}
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="flex-1 py-2.5 text-sm text-[#1A1208] bg-transparent outline-none"
                        onKeyDown={(e) => e.key === "Enter" && handleSendOTP()}
                      />
                    </div>
                  </div>
                </div>
                {turnstileSiteKey && <div ref={turnstileRef} className="mb-4 flex justify-center" />}
                <button
                  onClick={handleSendOTP}
                  disabled={sending || cooldown > 0}
                  className="w-full bg-[#C4622D] text-white font-bold py-3 text-sm hover:bg-[#a85226] transition-colors flex items-center justify-center gap-2 active:scale-95 disabled:opacity-60"
                  style={{ borderRadius: "2px" }}
                >
                  {sending ? <Loader2 size={16} className="animate-spin" /> : cooldown > 0 ? `Wait ${cooldown}s` : <>Send Code <ArrowRight size={16} /></>}
                </button>
                <p className="text-xs text-muted-foreground text-center mt-4">
                  By continuing, you agree to MYRENT's Terms of Use and Privacy Policy.
                </p>
              </>
            )}

            {/* Step: OTP */}
            {step === "otp" && (
              <>
                <button onClick={() => setStep("email")} className="flex items-center gap-1 text-xs text-muted-foreground mb-4 hover:text-[#C4622D] transition-colors">
                  <ChevronLeft size={14} /> Back
                </button>
                <h2 className="text-xl font-bold text-[#1A1208] mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Enter Code
                </h2>
                <p className="text-sm text-muted-foreground mb-5">
                  We emailed an 8-digit code to <strong>{email}</strong>. It expires in a few minutes — check spam if you don't see it.
                </p>
                <div className="flex gap-2 mb-5 justify-center">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      id={`otp-${i}`}
                      type="text"
                      inputMode="numeric" autoComplete="one-time-code"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      className="w-9 h-12 text-center text-lg font-bold border border-border text-[#1A1208] bg-[#F5EFE0] outline-none focus:border-[#C4622D] transition-colors"
                      style={{ borderRadius: "2px" }}
                    />
                  ))}
                </div>
                <button
                  onClick={handleVerifyOTP}
                  disabled={verifying}
                  className="w-full bg-[#C4622D] text-white font-bold py-3 text-sm hover:bg-[#a85226] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  style={{ borderRadius: "2px" }}
                >
                  {verifying ? <Loader2 size={16} className="animate-spin" /> : <>Verify Code <ShieldCheck size={16} /></>}
                </button>
                <button
                  onClick={handleSendOTP}
                  disabled={sending || cooldown > 0}
                  className="w-full mt-3 text-sm text-muted-foreground hover:text-[#C4622D] transition-colors disabled:opacity-60"
                >
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : "Didn't receive it? Resend code"}
                </button>
              </>
            )}

            {/* Step: Role Selection */}
            {step === "role" && (
              <>
                <h2 className="text-xl font-bold text-[#1A1208] mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                  I am a...
                </h2>
                <p className="text-sm text-muted-foreground mb-5">
                  Select your role on MYRENT.
                </p>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {(["Tenant", "Landlord"] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRole(r)}
                      className={`p-4 border-2 text-center transition-all ${role === r ? "border-[#C4622D] bg-[#C4622D]/5" : "border-border hover:border-[#C4622D]/50"}`}
                      style={{ borderRadius: "2px" }}
                    >
                      <div className="text-2xl mb-1">{r === "Tenant" ? "🏠" : "🔑"}</div>
                      <div className="font-bold text-[#1A1208] text-sm">{r}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {r === "Tenant" ? "Looking for a place" : "Have a property to rent"}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleComplete}
                  className="w-full bg-[#C4622D] text-white font-bold py-3 text-sm hover:bg-[#a85226] transition-colors flex items-center justify-center gap-2"
                  style={{ borderRadius: "2px" }}
                >
                  Enter MYRENT <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>

          {/* Trust note */}
          <div className="flex items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
            <ShieldCheck size={13} className="text-[#7A8C6E]" />
            <span>Your email is only used for login verification</span>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
