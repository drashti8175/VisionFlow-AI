"use client";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend,
} from "recharts";
import { FileText, CheckSquare, Clock, TrendingUp, Calendar, RefreshCw, Sparkles, Target, BarChart2, Zap } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Spinner } from "@/components/ui/index";
import { analyticsService } from "@/services/index";
import { useAuth } from "@/hooks/useAuth";

const COLORS = ["#7c3aed", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

const insightQuotes = [
  { text: "What gets measured, gets managed.", author: "Peter Drucker" },
  { text: "Data is the new oil. Analytics is the refinery.", author: "Unknown" },
  { text: "Without data, you're just another person with an opinion.", author: "W. Edwards Deming" },
];

export default function AnalyticsPage() {
  const { user, loading: authLoading } = useAuth();
  const today = new Date();
  const quote = insightQuotes[today.getDay() % insightQuotes.length];

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["analytics"],
    queryFn: analyticsService.summary,
    enabled: !!user,
    refetchInterval: 10000,
    staleTime: 0,
  });

  if (authLoading || isLoading) return (
    <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  const kpis = [
    { label: "Total Meetings",     value: data?.total_meetings ?? 0,            icon: FileText,    gradient: "from-violet-600 to-violet-400" },
    { label: "Completed Meetings", value: data?.done_meetings ?? 0,             icon: CheckSquare, gradient: "from-emerald-600 to-emerald-400" },
    { label: "Total Tasks",        value: data?.total_tasks ?? 0,               icon: Target,      gradient: "from-cyan-600 to-cyan-400" },
    { label: "Completed Tasks",    value: data?.completed_tasks ?? 0,           icon: CheckSquare, gradient: "from-indigo-600 to-indigo-400" },
    { label: "Pending Tasks",      value: data?.pending_tasks ?? 0,             icon: Clock,       gradient: "from-amber-600 to-amber-400" },
    { label: "Completion Rate",    value: `${data?.task_completion_rate ?? 0}%`, icon: TrendingUp,  gradient: "from-rose-600 to-rose-400" },
  ];

  const pieData = [
    { name: "Completed", value: data?.done_meetings ?? 0 },
    { name: "Pending",   value: Math.max(0, (data?.total_meetings ?? 0) - (data?.done_meetings ?? 0)) },
  ];

  const taskPieData = [
    { name: "Done",    value: data?.completed_tasks ?? 0 },
    { name: "Pending", value: data?.pending_tasks ?? 0 },
  ];

  const cumulativeData = (data?.meetings_per_day ?? []).map((d: { date: string; count: number }, i: number, arr: { date: string; count: number }[]) => ({
    ...d,
    cumulative: arr.slice(0, i + 1).reduce((a, x) => a + x.count, 0),
  }));

  const rate = data?.task_completion_rate ?? 0;

  const tooltipStyle = {
    background: "#13131a",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 10,
    fontSize: 12,
    color: "#f1f5f9",
    boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
  };

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <div className="topbar justify-between">
          <div>
            <p className="section-label">Insights</p>
            <h1 className="text-lg font-bold text-white">Analytics & Performance</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5" /> Last 30 days · Auto-refresh 10s
            </div>
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[rgba(255,255,255,0.08)] text-slate-400 hover:bg-white/5 text-xs font-medium transition-colors disabled:opacity-40"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quote banner */}
          <div className="relative rounded-2xl overflow-hidden border border-cyan-500/20 bg-gradient-to-r from-cyan-950/60 via-[#0a0a0f] to-violet-950/40 p-4">
            <div className="flex items-center gap-3">
              <BarChart2 className="h-5 w-5 text-cyan-400 flex-shrink-0" />
              <div>
                <p className="text-sm text-slate-300 italic">"{quote.text}"</p>
                <p className="text-xs text-cyan-400 font-semibold mt-0.5">— {quote.author}</p>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {kpis.map(({ label, value, icon: Icon, gradient }) => (
              <div key={label} className="stat-card text-center">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-3 mx-auto shadow-lg`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <div className="text-2xl font-bold text-white">{value}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-tight">{label}</div>
              </div>
            ))}
          </div>

          {/* Charts row 1 */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            {/* Bar chart */}
            <div className="xl:col-span-2 chart-card">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="section-label">Frequency</p>
                  <h2 className="text-sm font-bold text-white">Meetings per Day — Last 30 Days</h2>
                </div>
                <Sparkles className="h-4 w-4 text-violet-400" />
              </div>
              {(data?.meetings_per_day?.length ?? 0) > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data!.meetings_per_day} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} tickFormatter={(v: string) => v.slice(5)} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(124,58,237,0.08)" }} />
                    <defs>
                      <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7c3aed" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                    <Bar dataKey="count" fill="url(#barGrad)" radius={[6, 6, 0, 0]} name="Meetings" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-[220px] gap-3">
                  <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <BarChart2 className="h-5 w-5 text-violet-400" />
                  </div>
                  <p className="text-slate-500 text-sm">No data for the last 30 days</p>
                  <p className="text-slate-600 text-xs">Upload meetings to see activity here</p>
                </div>
              )}
            </div>

            {/* Meeting Status Pie */}
            <div className="chart-card">
              <div className="mb-5">
                <p className="section-label">Distribution</p>
                <h2 className="text-sm font-bold text-white">Meeting Status</h2>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={72} paddingAngle={4} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-slate-400">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Charts row 2 */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            {/* Area chart */}
            <div className="xl:col-span-2 chart-card">
              <div className="mb-5">
                <p className="section-label">Trend</p>
                <h2 className="text-sm font-bold text-white">Cumulative Meeting Growth</h2>
              </div>
              {cumulativeData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={cumulativeData} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} tickFormatter={(v: string) => v.slice(5)} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="cumulative" stroke="#7c3aed" strokeWidth={2.5} fill="url(#areaGrad)" name="Total Meetings" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[200px] text-slate-600 text-sm">No trend data available</div>
              )}
            </div>

            {/* Task breakdown */}
            <div className="chart-card flex flex-col gap-4">
              <div>
                <p className="section-label">Tasks</p>
                <h2 className="text-sm font-bold text-white">Task Breakdown</h2>
              </div>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={taskPieData} cx="50%" cy="50%" innerRadius={40} outerRadius={62} paddingAngle={4} dataKey="value">
                    {taskPieData.map((_, i) => <Cell key={i} fill={[COLORS[2], COLORS[3]][i]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Completion Rate</span>
                  <span className="font-bold text-white">{rate}%</span>
                </div>
                <div className="progress">
                  <div className="progress-fill" style={{ width: `${rate}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-500">
                  <span className="text-emerald-400 font-medium">{data?.completed_tasks ?? 0} done</span>
                  <span className="text-amber-400 font-medium">{data?.pending_tasks ?? 0} pending</span>
                </div>
              </div>

              {/* Stats facts */}
              <div className="border-t border-[rgba(255,255,255,0.06)] pt-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Zap className="h-3.5 w-3.5 text-violet-400" />
                  <span className="text-xs text-slate-500">AI processes meetings in ~2 min</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="text-xs text-slate-500">99.2% transcription accuracy</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
