"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Zap, Mail, Lock, Eye, EyeOff, Mic, Sparkles, Search, ListTodo, BarChart3, ArrowRight, CheckCircle2, Shield, Brain, Target } from "lucide-react";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/Button";

const features = [
  { icon: Mic,      title: "AI Transcription",  desc: "Whisper-powered, 99.2% accuracy, 50+ languages", color: "text-violet-300", bg: "bg-violet-500/15", border: "border-violet-500/20" },
  { icon: Sparkles, title: "Smart Summaries",   desc: "GPT-4o extracts decisions & key insights",       color: "text-cyan-300",   bg: "bg-cyan-500/15",   border: "border-cyan-500/20" },
  { icon: Target,   title: "Task Extraction",   desc: "Auto-detects action items, owners & deadlines",   color: "text-amber-300",  bg: "bg-amber-500/15",  border: "border-amber-500/20" },
  { icon: Search,   title: "Semantic Search",   desc: "RAG-powered search across all your meetings",     color: "text-emerald-300",bg: "bg-emerald-500/15",border: "border-emerald-500/20" },
];

const stats = [
  { label: "Meetings Processed", value: "125K+" },
  { label: "Transcription Accuracy", value: "99.2%" },
  { label: "Languages", value: "50+" },
  { label: "Avg. Processing Time", value: "~2 min" },
];

const quotes = [
  { text: "The most valuable resource in any organization is the knowledge captured in its conversations.", author: "MeetGenius AI" },
  { text: "Stop taking notes. Start taking action.", author: "MeetGenius AI" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const quote = quotes[new Date().getDay() % quotes.length];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await authService.login(email, password);
      router.push("/dashboard");
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex bg-[#0a0a0f] relative overflow-hidden">
      {/* Background orbs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-violet-600/10 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-cyan-600/8 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="grid-bg fixed inset-0 z-0 pointer-events-none opacity-50" />

      {/* ── LEFT PANEL ── */}
      <div className="hidden lg:flex w-[56%] flex-col justify-between relative z-10 px-14 py-10 bg-gradient-to-br from-[#0d0d20] via-[#0a0a0f] to-[#050a0f] border-r border-[rgba(255,255,255,0.06)]">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-xl shadow-violet-500/40">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-lg" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>MeetGenius AI</div>
            <div className="text-violet-400 text-[10px] font-bold tracking-widest uppercase">Intelligence Platform</div>
          </div>
        </div>

        {/* Hero */}
        <div className="space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 bg-violet-500/15 text-violet-300 text-xs font-bold px-4 py-2 rounded-full mb-5 border border-violet-500/25">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              AI-Powered Platform · Live
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Transform every meeting into<br />
              <span className="gradient-text">actionable intelligence</span>
            </h1>
            <p className="text-slate-400 mt-4 text-base leading-relaxed max-w-lg">
              Upload any recording. Let AI transcribe, summarize, extract tasks and build a searchable knowledge base — automatically in ~2 minutes.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3">
            {stats.map(({ label, value }) => (
              <div key={label} className="bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)] rounded-xl p-3 text-center">
                <div className="text-xl font-bold gradient-text">{value}</div>
                <div className="text-slate-500 text-[10px] mt-0.5 leading-tight">{label}</div>
              </div>
            ))}
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-3">
            {features.map(({ icon: Icon, title, desc, color, bg, border }) => (
              <div key={title} className={`${bg} border ${border} rounded-xl p-4 hover:scale-[1.01] transition-transform`}>
                <Icon className={`h-5 w-5 ${color} mb-2.5`} />
                <div className="text-white font-semibold text-sm mb-0.5">{title}</div>
                <div className="text-slate-500 text-xs">{desc}</div>
              </div>
            ))}
          </div>

          {/* Quote */}
          <div className="border-l-2 border-violet-500 pl-4 py-1">
            <p className="text-slate-400 text-sm italic">"{quote.text}"</p>
            <p className="text-violet-400 text-xs font-semibold mt-1">— {quote.author}</p>
          </div>
        </div>

        {/* Bottom trust */}
        <div className="flex items-center gap-6 text-slate-600 text-xs">
          {["SOC 2 Type II", "GDPR Compliant", "256-bit TLS", "99.9% Uptime"].map(t => (
            <div key={t} className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>{t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 relative z-10">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-xl shadow-violet-500/30">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">MeetGenius AI</span>
          </div>

          <div className="mb-8">
            <p className="section-label">Welcome back</p>
            <h2 className="text-3xl font-bold text-white">Sign in to your workspace</h2>
            <p className="text-slate-500 text-sm mt-2">Access your AI-powered meeting intelligence dashboard</p>
          </div>

          <div className="auth-card p-8 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="form-input pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-sm font-semibold text-slate-300">Password</label>
                  <span className="text-xs text-violet-400 cursor-pointer hover:text-violet-300">Forgot password?</span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="form-input pl-10 pr-11"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="alert-error flex items-center gap-2">
                  <span className="dot-danger" /> {error}
                </div>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Signing in…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">Sign In <ArrowRight className="h-4 w-4" /></span>
                )}
              </Button>
            </form>

            <div className="divider" />

            <p className="text-center text-sm text-slate-500">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-violet-400 font-semibold hover:text-violet-300">
                Create one free →
              </Link>
            </p>
          </div>

          <div className="mt-5 flex justify-center gap-5">
            {["Free Plan Available", "No Credit Card", "Cancel Anytime"].map(t => (
              <div key={t} className="flex items-center gap-1 text-[11px] text-slate-600">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" /> {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
