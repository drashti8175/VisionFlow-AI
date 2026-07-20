"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Zap, ArrowRight, Eye, EyeOff, Lock, Mail, User, CheckCircle2, Sparkles, Target, Brain, Search } from "lucide-react";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/Button";

const perks = [
  { icon: Brain,    text: "Unlimited AI meeting transcriptions" },
  { icon: Sparkles, text: "GPT-4o summaries & key insights" },
  { icon: Target,   text: "Automatic task & deadline extraction" },
  { icon: Search,   text: "Semantic search over all meetings" },
];

const plans = [
  { name: "Starter", price: "Free",   desc: "5 meetings/mo",   highlight: false },
  { name: "Pro",     price: "$29",     desc: "Unlimited",       highlight: true },
  { name: "Team",    price: "Custom",  desc: "Enterprise SSO",  highlight: false },
];

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthLabel = ["", "Weak", "Good", "Strong"];
  const strengthColor = ["", "bg-red-500", "bg-amber-400", "bg-emerald-500"];
  const strengthText  = ["", "text-red-400", "text-amber-400", "text-emerald-400"];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await authService.register(name, email, password);
      await authService.login(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      if (detail === "Email already registered") {
        setError("Email already registered — please sign in instead.");
      } else if (err?.code === "ERR_NETWORK" || err?.message?.includes("Network")) {
        setError("Cannot connect to server. Make sure the backend is running on port 8000.");
      } else {
        setError(detail || err?.message || "Registration failed. Please try again.");
      }
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex bg-[#0a0a0f] relative overflow-hidden">
      {/* Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-600/8 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-600/10 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="grid-bg fixed inset-0 z-0 pointer-events-none opacity-50" />

      {/* LEFT */}
      <div className="hidden lg:flex w-[46%] flex-col justify-between relative z-10 px-12 py-10 bg-gradient-to-br from-[#0d0d20] via-[#0a0a0f] to-[#050a0f] border-r border-[rgba(255,255,255,0.06)]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-xl shadow-violet-500/40">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-lg" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>MeetGenius AI</div>
            <div className="text-cyan-400 text-[10px] font-bold tracking-widest uppercase">Join Today — Free</div>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <p className="section-label mb-2">Get Started Free</p>
            <h1 className="text-4xl font-bold text-white leading-tight" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Everything you need<br />
              <span className="gradient-text">in one platform</span>
            </h1>
            <p className="text-slate-400 mt-4 text-base leading-relaxed max-w-md">
              Join thousands of teams using MeetGenius AI to unlock the full value of every meeting, automatically.
            </p>
          </div>

          <div className="space-y-3">
            {perks.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)]">
                <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4 w-4 text-violet-300" />
                </div>
                <span className="text-slate-300 text-sm">{text}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {plans.map(({ name, price, desc, highlight }) => (
              <div key={name} className={`rounded-xl p-3 text-center border ${
                highlight
                  ? "bg-gradient-to-br from-violet-600/20 to-cyan-600/15 border-violet-500/30"
                  : "bg-[rgba(255,255,255,0.03)] border-[rgba(255,255,255,0.07)]"
              }`}>
                {highlight && <div className="text-[9px] text-amber-300 font-bold uppercase mb-1">Popular</div>}
                <div className={`font-bold text-sm ${highlight ? "gradient-text-gold" : "text-white"}`}>{price}</div>
                <div className="text-violet-300 text-[10px] font-semibold">{name}</div>
                <div className="text-slate-500 text-[9px] mt-0.5">{desc}</div>
              </div>
            ))}
          </div>

          <div className="border-l-2 border-cyan-500 pl-4 py-1">
            <p className="text-slate-400 text-sm italic">"The best meeting is the one that creates clarity and action — MeetGenius makes that effortless."</p>
            <p className="text-cyan-400 text-xs font-semibold mt-1">— MeetGenius AI Team</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-600 text-xs">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          No credit card required · Free forever plan available
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 relative z-10">
        <div className="w-full max-w-md animate-fade-in">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-xl shadow-violet-500/30">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">MeetGenius AI</span>
          </div>

          <div className="mb-8">
            <p className="section-label">Create Account</p>
            <h2 className="text-3xl font-bold text-white">Start your free trial</h2>
            <p className="text-slate-500 text-sm mt-2">No credit card required · Setup in 60 seconds</p>
          </div>

          <div className="auth-card p-8 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} required className="form-input pl-10" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Work Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input type="email" placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} required className="form-input pl-10" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    minLength={8} required
                    className="form-input pl-10 pr-11"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {password && (
                  <div className="mt-2 space-y-1">
                    <div className="flex gap-1">
                      {[1,2,3].map(i => (
                        <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= strength ? strengthColor[strength] : "bg-[rgba(255,255,255,0.06)]"}`} />
                      ))}
                    </div>
                    <p className={`text-[11px] font-semibold ${strengthText[strength]}`}>{strengthLabel[strength]} password</p>
                  </div>
                )}
              </div>

              {error && <div className="alert-error flex items-center gap-2"><span className="dot-danger" />{error}</div>}

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Creating account…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">Create Free Account <ArrowRight className="h-4 w-4" /></span>
                )}
              </Button>
            </form>

            <div className="divider" />

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="text-violet-400 font-semibold hover:text-violet-300">Sign in →</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
