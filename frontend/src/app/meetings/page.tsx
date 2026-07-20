"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Trash2, Eye, Upload, Search, FileText, Clock, Calendar, CheckCircle2, Quote, Sparkles, Mic } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/Button";
import { meetingsService } from "@/services/meetings.service";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, formatDuration } from "@/lib/utils";

const pipelineSteps = [
  { label: "Transcription", color: "text-violet-400", bg: "bg-violet-500/10" },
  { label: "Summarization", color: "text-cyan-400",   bg: "bg-cyan-500/10" },
  { label: "Task Extract",  color: "text-amber-400",  bg: "bg-amber-500/10" },
  { label: "AI Indexed",    color: "text-emerald-400",bg: "bg-emerald-500/10" },
];

export default function MeetingsPage() {
  const { user, loading: authLoading } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: meetings, isLoading } = useQuery({
    queryKey: ["meetings"],
    queryFn: meetingsService.list,
    enabled: !!user,
    refetchInterval: 8000,
    staleTime: 0,
  });

  const deleteMutation = useMutation({
    mutationFn: meetingsService.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["meetings"] }),
  });

  if (authLoading || isLoading) return (
    <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  const filtered = (meetings ?? []).filter(m => {
    const matchSearch = m.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const doneCount = (meetings ?? []).filter(m => m.status === "done").length;
  const totalDuration = (meetings ?? []).reduce((a, m) => a + (m.duration ?? 0), 0);
  const statuses = ["all", "pending", "processing", "transcribed", "done", "failed"];

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <div className="topbar justify-between">
          <div>
            <p className="section-label">Library</p>
            <h1 className="text-lg font-bold text-white">Meeting Library</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                placeholder="Search meetings…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="form-input pl-9 py-2 text-sm w-52"
              />
            </div>
            <Link href="/meetings/upload">
              <Button size="sm"><Upload className="h-4 w-4" /> Upload</Button>
            </Link>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Quote */}
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-violet-950/40 border border-violet-500/15">
            <Quote className="h-4 w-4 text-violet-400 flex-shrink-0" />
            <p className="text-xs text-slate-400 italic">"Every meeting is a data goldmine. MeetGenius turns conversations into actionable intelligence — automatically."</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Total Meetings", value: meetings?.length ?? 0,       icon: FileText,    gradient: "from-violet-600 to-violet-400" },
              { label: "Completed",      value: doneCount,                    icon: CheckCircle2,gradient: "from-emerald-600 to-emerald-400" },
              { label: "Total Duration", value: formatDuration(totalDuration),icon: Clock,       gradient: "from-cyan-600 to-cyan-400" },
            ].map(({ label, value, icon: Icon, gradient }) => (
              <div key={label} className="stat-card flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg flex-shrink-0`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-xl font-bold text-white">{value}</div>
                  <div className="text-xs text-slate-500">{label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* AI Pipeline info strip */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#13131a] border border-[rgba(255,255,255,0.06)]">
            <Sparkles className="h-4 w-4 text-violet-400 flex-shrink-0" />
            <span className="text-xs text-slate-500 mr-2">Auto AI Pipeline:</span>
            {pipelineSteps.map((step, i) => (
              <div key={step.label} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-slate-700">→</span>}
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${step.bg} ${step.color}`}>{step.label}</span>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-medium">Filter:</span>
            {statuses.map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize border ${
                  statusFilter === s
                    ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                    : "bg-[#13131a] text-slate-500 border-[rgba(255,255,255,0.07)] hover:border-violet-500/20"
                }`}>
                {s}
              </button>
            ))}
            <span className="ml-auto text-xs text-slate-600">{filtered.length} results</span>
          </div>

          {/* Table */}
          <div className="card overflow-hidden">
            {!filtered.length ? (
              <div className="py-20 text-center">
                <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-6 w-6 text-violet-400" />
                </div>
                <p className="text-slate-400 font-medium">No meetings found</p>
                <p className="text-slate-600 text-sm mt-1">Try adjusting filters or upload a new meeting</p>
                <Link href="/meetings/upload">
                  <Button size="sm" className="mt-4"><Upload className="h-4 w-4" /> Upload Meeting</Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      {["Meeting", "Duration", "Date", "Status", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(m => (
                      <tr key={m.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                              <Mic className="h-4 w-4 text-violet-400" />
                            </div>
                            <span className="font-semibold text-slate-200">{m.title}</span>
                          </div>
                        </td>
                        <td>
                          <span className="flex items-center gap-1.5 text-slate-500 text-sm">
                            <Clock className="h-3.5 w-3.5" /> {formatDuration(m.duration)}
                          </span>
                        </td>
                        <td>
                          <span className="flex items-center gap-1.5 text-slate-500 text-sm">
                            <Calendar className="h-3.5 w-3.5" /> {formatDate(m.created_at)}
                          </span>
                        </td>
                        <td><Badge label={m.status} /></td>
                        <td>
                          <div className="flex items-center gap-1">
                            <Link href={`/meetings/${m.id}`}>
                              <Button size="sm" variant="ghost"><Eye className="h-4 w-4 text-violet-400" /></Button>
                            </Link>
                            <Button size="sm" variant="ghost"
                              onClick={() => confirm(`Delete "${m.title}"?`) && deleteMutation.mutate(m.id)}>
                              <Trash2 className="h-4 w-4 text-red-400" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
