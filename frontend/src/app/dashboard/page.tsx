"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { FileText, CheckSquare, Clock, TrendingUp, Upload, ArrowRight, Calendar, Sparkles, Zap, Brain, Search, Target, Shield } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/Button";
import { analyticsService } from "@/services/index";
import { meetingsService } from "@/services/meetings.service";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, formatDuration } from "@/lib/utils";

const features = [
  { icon: Brain,   label: "AI Transcription",  desc: "Whisper-powered, 50+ languages", color: "text-violet-400", bg: "bg-violet-500/10" },
  { icon: Sparkles,label: "Smart Summaries",   desc: "GPT-4o extracts key insights",   color: "text-cyan-400",   bg: "bg-cyan-500/10" },
  { icon: Target,  label: "Task Extraction",   desc: "Auto-detects action items",       color: "text-amber-400",  bg: "bg-amber-500/10" },
  { icon: Search,  label: "Semantic Search",   desc: "RAG-powered knowledge base",      color: "text-emerald-400",bg: "bg-emerald-500/10" },
];

const motivationalQuotes = [
  { text: "Productivity is never an accident. It is always the result of a commitment to excellence.", author: "Paul J. Meyer" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
];

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const today = new Date();
  const quote = motivationalQuotes[today.getDay() % motivationalQuotes.length];

  const { data: analytics } = useQuery({
    queryKey: ["analytics"],
    queryFn: analyticsService.summary,
    enabled: !!user,
    refetchInterval: 10000,
    staleTime: 0,
  });

  const { data: meetings } = useQuery({
    queryKey: ["meetings"],
    queryFn: meetingsService.list,
    enabled: !!user,
    refetchInterval: 8000,
    staleTime: 0,
  });

  if (authLoading) return (
    <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  const recent = meetings?.slice(0, 6) ?? [];
  const rate = analytics?.task_completion_rate ?? 0;

  const stats = [
    { label: "Total Meetings",  value: analytics?.total_meetings ?? 0,   icon: FileText,    gradient: "from-violet-600 to-violet-400",  glow: "shadow-violet-500/20" },
    { label: "Completed Tasks", value: analytics?.completed_tasks ?? 0,  icon: CheckSquare, gradient: "from-emerald-600 to-emerald-400", glow: "shadow-emerald-500/20" },
    { label: "Pending Tasks",   value: analytics?.pending_tasks ?? 0,    icon: Clock,       gradient: "from-amber-600 to-amber-400",    glow: "shadow-amber-500/20" },
    { label: "Completion Rate", value: `${rate}%`,                       icon: TrendingUp,  gradient: "from-cyan-600 to-cyan-400",      glow: "shadow-cyan-500/20" },
  ];

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <div className="topbar justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">
              Welcome back, <span className="gradient-text">{user?.name?.split(" ")[0]}</span> 👋
            </h1>
            <p className="text-slate-500 text-xs">{today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
              <span className="dot-online" /> AI Processing Active
            </div>
            <Link href="/meetings/upload">
              <Button size="sm"><Upload className="h-4 w-4" /> Upload Meeting</Button>
            </Link>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Motivational quote banner */}
          <div className="relative rounded-2xl overflow-hidden border border-violet-500/20 bg-gradient-to-r from-violet-950/80 via-[#0a0a0f] to-cyan-950/50 p-5">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600/5 to-cyan-600/5" />
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-violet-500/30">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-300 italic leading-relaxed">"{quote.text}"</p>
                <p className="text-xs text-violet-400 font-semibold mt-1">— {quote.author}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {stats.map(({ label, value, icon: Icon, gradient, glow }) => (
              <div key={label} className={`stat-card shadow-xl ${glow}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-[10px] font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20 uppercase tracking-wider">
                    Live
                  </span>
                </div>
                <div className="text-3xl font-bold text-white mb-0.5">{value}</div>
                <div className="text-sm text-slate-500">{label}</div>
                <div className="progress mt-3">
                  <div className="progress-fill" style={{ width: `${Math.min(Number(String(value).replace("%","")) || 60, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Two column: Recent Meetings + Features */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            {/* Recent Meetings */}
            <Card className="xl:col-span-2">
              <div className="card-header">
                <div>
                  <p className="section-label">Recent Activity</p>
                  <h2 className="text-base font-bold text-white">Latest Meetings</h2>
                </div>
                <Link href="/meetings">
                  <Button size="sm" variant="outline">View All <ArrowRight className="h-3.5 w-3.5" /></Button>
                </Link>
              </div>

              {recent.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-6 w-6 text-violet-400" />
                  </div>
                  <p className="text-slate-400 font-medium">No meetings yet</p>
                  <p className="text-slate-600 text-sm mt-1">Upload your first meeting to get started</p>
                  <Link href="/meetings/upload">
                    <Button size="sm" className="mt-4"><Upload className="h-4 w-4" /> Upload Meeting</Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[rgba(255,255,255,0.04)]">
                  {recent.map(m => (
                    <Link key={m.id} href={`/meetings/${m.id}`}
                      className="flex items-center justify-between px-6 py-4 hover:bg-violet-500/5 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                          <FileText className="h-4 w-4 text-violet-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-200 group-hover:text-violet-300 transition-colors">{m.title}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <Calendar className="h-3 w-3" />
                            {formatDate(m.created_at)} · {formatDuration(m.duration)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge label={m.status} />
                        <ArrowRight className="h-4 w-4 text-slate-600 group-hover:text-violet-400 group-hover:translate-x-1 transition-all" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            {/* Features sidebar */}
            <div className="space-y-4">
              <div className="stat-card">
                <p className="section-label mb-3">Platform Features</p>
                <div className="space-y-3">
                  {features.map(({ icon: Icon, label, desc, color, bg }) => (
                    <div key={label} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors">
                      <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`h-4 w-4 ${color}`} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-200">{label}</p>
                        <p className="text-xs text-slate-500">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="stat-card">
                <p className="section-label mb-3">Quick Actions</p>
                <div className="flex flex-col gap-2">
                  <Link href="/meetings/upload"><Button size="sm" className="w-full justify-start"><Upload className="h-4 w-4" /> Upload Meeting</Button></Link>
                  <Link href="/search"><Button size="sm" variant="outline" className="w-full justify-start"><Search className="h-4 w-4" /> AI Search</Button></Link>
                  <Link href="/tasks"><Button size="sm" variant="outline" className="w-full justify-start"><Target className="h-4 w-4" /> View Tasks</Button></Link>
                </div>
              </div>
            </div>
          </div>

          {/* Task completion + trust badges */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="card card-body flex flex-col items-center justify-center text-center py-6">
              <div className="text-4xl font-bold gradient-text mb-1">{rate}%</div>
              <div className="text-sm text-slate-500 mb-3">Task Completion Rate</div>
              <div className="progress w-full">
                <div className="progress-fill" style={{ width: `${rate}%` }} />
              </div>
              <p className="text-xs text-slate-600 mt-2">{analytics?.completed_tasks ?? 0} done · {analytics?.pending_tasks ?? 0} pending</p>
            </div>

            <div className="card card-body xl:col-span-2">
              <p className="section-label mb-3">Enterprise-Grade Security</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Shield, label: "SOC 2 Type II",    desc: "Certified security controls" },
                  { icon: Shield, label: "GDPR Compliant",   desc: "EU data privacy standards" },
                  { icon: Shield, label: "256-bit TLS",      desc: "End-to-end encryption" },
                  { icon: Shield, label: "99.9% Uptime",     desc: "High-availability SLA" },
                ].map(({ icon: Icon, label, desc }) => (
                  <div key={label} className="flex items-center gap-2.5 p-2 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                    <Icon className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-slate-300">{label}</p>
                      <p className="text-[10px] text-slate-600">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
