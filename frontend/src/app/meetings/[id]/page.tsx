"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import {
  Mic, Sparkles, ListTodo, Search, RefreshCw, FileText,
  Calendar, Clock, ChevronLeft, Copy, CheckCircle2, ArrowRight, User, Zap, Brain,
} from "lucide-react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/Button";
import { meetingsService } from "@/services/meetings.service";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, formatDuration } from "@/lib/utils";

const SPEAKER_COLORS = [
  { bg: "bg-violet-500/15", border: "border-violet-500/30", text: "text-violet-300", dot: "bg-violet-400" },
  { bg: "bg-cyan-500/15",   border: "border-cyan-500/30",   text: "text-cyan-300",   dot: "bg-cyan-400" },
  { bg: "bg-emerald-500/15",border: "border-emerald-500/30",text: "text-emerald-300",dot: "bg-emerald-400" },
  { bg: "bg-amber-500/15",  border: "border-amber-500/30",  text: "text-amber-300",  dot: "bg-amber-400" },
  { bg: "bg-rose-500/15",   border: "border-rose-500/30",   text: "text-rose-300",   dot: "bg-rose-400" },
];

function getSpeakerColor(speaker: string, allSpeakers: string[]) {
  const idx = allSpeakers.indexOf(speaker);
  return SPEAKER_COLORS[idx % SPEAKER_COLORS.length];
}

export default function MeetingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const qc = useQueryClient();

  const { data: meeting, isLoading } = useQuery({
    queryKey: ["meeting", id],
    queryFn: () => meetingsService.get(id),
    enabled: !!user && !!id,
    refetchInterval: q => {
      const status = q.state.data?.status;
      return status === "processing" || status === "pending" ? 3000 : 8000;
    },
    staleTime: 0,
  });

  const transcribeMut = useMutation({
    mutationFn: () => meetingsService.transcribe(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["meeting", id] }),
  });
  const summarizeMut = useMutation({
    mutationFn: () => meetingsService.summarize(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["meeting", id] }),
  });
  const extractMut = useMutation({
    mutationFn: () => meetingsService.extractTasks(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["meeting", id] });
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
  const indexMut = useMutation({
    mutationFn: () => meetingsService.indexForSearch(id),
  });

  if (authLoading || isLoading) return (
    <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  if (!meeting) return null;
  const { transcript, summary } = meeting;

  const isProcessing = meeting.status === "processing" || meeting.status === "pending";

  const actions = [
    {
      icon: Mic,      label: "Transcribe",      loadingLabel: "Transcribing…",
      mut: transcribeMut, disabled: transcribeMut.isPending,
      done: !!transcript,
      color: "violet",
    },
    {
      icon: Sparkles, label: "Generate Summary", loadingLabel: "Summarizing…",
      mut: summarizeMut,  disabled: !transcript || summarizeMut.isPending,
      done: !!summary,
      color: "cyan",
    },
    {
      icon: ListTodo, label: "Extract Tasks",    loadingLabel: "Extracting…",
      mut: extractMut,    disabled: !transcript || extractMut.isPending,
      done: false,
      color: "amber",
    },
    {
      icon: Search,   label: "Index for Search", loadingLabel: "Indexing…",
      mut: indexMut,      disabled: !transcript || indexMut.isPending,
      done: false,
      color: "emerald",
    },
  ];

  const colorMap: Record<string, { active: string; done: string; disabled: string }> = {
    violet:  { active: "border-violet-500/30 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20",  done: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300", disabled: "border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] text-slate-600 cursor-not-allowed" },
    cyan:    { active: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20",          done: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300", disabled: "border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] text-slate-600 cursor-not-allowed" },
    amber:   { active: "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20",      done: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300", disabled: "border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] text-slate-600 cursor-not-allowed" },
    emerald: { active: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20",done:"border-emerald-500/30 bg-emerald-500/10 text-emerald-300",disabled: "border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] text-slate-600 cursor-not-allowed" },
  };

  const allSpeakers = Array.from(
    new Set((transcript?.speaker_segments ?? []).map((s: any) => s.speaker).filter(Boolean))
  ) as string[];

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Topbar */}
        <div className="topbar justify-between">
          <div className="flex items-center gap-2">
            <Link href="/meetings">
              <button className="flex items-center gap-1 text-slate-500 hover:text-slate-300 text-sm transition-colors">
                <ChevronLeft className="h-4 w-4" /> Meetings
              </button>
            </Link>
            <span className="text-slate-700">/</span>
            <span className="text-sm font-semibold text-slate-300 truncate max-w-xs">{meeting.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge label={meeting.status} />
            <button
              onClick={() => qc.invalidateQueries({ queryKey: ["meeting", id] })}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* Processing banner — shown while AI is working */}
          {isProcessing && (
            <div className="relative rounded-2xl overflow-hidden border border-violet-500/25 bg-gradient-to-r from-violet-950/60 via-[#0a0a0f] to-cyan-950/40 p-5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center flex-shrink-0 animate-pulse shadow-lg shadow-violet-500/30">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-white">AI Pipeline is running…</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Transcribing → Summarizing → Extracting Tasks → Indexing · This takes ~2 minutes
                  </p>
                  <div className="progress mt-3 w-full max-w-sm">
                    <div className="progress-fill animate-pulse" style={{ width: "65%" }} />
                  </div>
                </div>
                <Spinner className="h-5 w-5 flex-shrink-0" />
              </div>
            </div>
          )}

          {/* Header card */}
          <div className="card card-body">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="section-label mb-1">Meeting Details</p>
                <h1 className="text-2xl font-bold text-white">{meeting.title}</h1>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                  <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{formatDate(meeting.created_at)}</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{formatDuration(meeting.duration)}</span>
                </div>
              </div>
            </div>

            {/* Pipeline action buttons */}
            <div className="pt-4 border-t border-[rgba(255,255,255,0.06)]">
              <p className="section-label mb-3">AI Processing Pipeline</p>
              <div className="flex flex-wrap gap-2">
                {actions.map(({ icon: Icon, label, loadingLabel, mut, disabled, done, color }) => {
                  const cls = colorMap[color];
                  const btnClass = done
                    ? cls.done
                    : disabled && !mut.isPending
                    ? cls.disabled
                    : cls.active;
                  return (
                    <button
                      key={label}
                      onClick={() => mut.mutate()}
                      disabled={disabled}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${btnClass}`}
                    >
                      {mut.isPending ? (
                        <><Spinner className="h-3.5 w-3.5" />{loadingLabel}</>
                      ) : done ? (
                        <><CheckCircle2 className="h-3.5 w-3.5" />{label} ✓</>
                      ) : (
                        <><Icon className="h-3.5 w-3.5" />{label}</>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Transcript */}
            <div className="lg:col-span-2 card overflow-hidden">
              <div className="card-header">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-violet-400" />
                  <h2 className="text-sm font-bold text-white">Full Transcript</h2>
                  {transcript?.full_text && (
                    <span className="text-xs text-slate-500 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] px-2 py-0.5 rounded-full">
                      {transcript.full_text.split(" ").length} words
                    </span>
                  )}
                </div>
                {transcript?.full_text && (
                  <button
                    onClick={() => navigator.clipboard.writeText(transcript.full_text!)}
                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                )}
              </div>
              <div className="card-body">
                {transcript?.full_text ? (
                  <pre className="whitespace-pre-wrap text-sm text-slate-300 leading-relaxed max-h-64 overflow-y-auto font-sans">
                    {transcript.full_text}
                  </pre>
                ) : (
                  <div className="py-10 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-3">
                      <FileText className="h-5 w-5 text-violet-400" />
                    </div>
                    <p className="text-slate-400 text-sm">
                      {isProcessing ? "Transcription in progress…" : "No transcript yet."}
                    </p>
                    <p className="text-slate-600 text-xs mt-1">
                      {isProcessing
                        ? "This page refreshes automatically — please wait."
                        : "Click Transcribe above to process."}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Summary */}
            {summary && (
              <div className="card overflow-hidden">
                <div className="card-header">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-cyan-400" />
                    <h2 className="text-sm font-bold text-white">AI Summary</h2>
                  </div>
                </div>
                <div className="card-body space-y-4">
                  <p className="text-sm text-slate-300 leading-relaxed">{summary.summary}</p>
                  {summary.key_points?.length ? (
                    <div>
                      <p className="section-label mb-2">Key Points</p>
                      <ul className="space-y-2">
                        {summary.key_points.map((kp: string, i: number) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                            <span className="w-5 h-5 rounded-full bg-violet-500/15 border border-violet-500/25 text-violet-300 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            {kp}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            )}

            {/* Decisions */}
            {summary?.decisions?.length ? (
              <div className="card overflow-hidden">
                <div className="card-header">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <h2 className="text-sm font-bold text-white">Decisions Made</h2>
                  </div>
                </div>
                <div className="card-body">
                  <ul className="space-y-3">
                    {summary.decisions.map((d: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" /> {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}

            {/* Next Steps */}
            {summary?.next_steps?.length ? (
              <div className="card overflow-hidden">
                <div className="card-header">
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 text-cyan-400" />
                    <h2 className="text-sm font-bold text-white">Next Steps</h2>
                  </div>
                </div>
                <div className="card-body">
                  <ul className="space-y-3">
                    {summary.next_steps.map((ns: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <ArrowRight className="h-4 w-4 text-cyan-400 flex-shrink-0 mt-0.5" /> {ns}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}

            {/* Speaker Segments */}
            {transcript?.speaker_segments?.length ? (
              <div className="lg:col-span-2 card overflow-hidden">
                <div className="card-header">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-violet-400" />
                    <h2 className="text-sm font-bold text-white">Speaker Segments</h2>
                    <span className="text-xs text-slate-500 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.08)] px-2 py-0.5 rounded-full">
                      {transcript.speaker_segments.length} segments
                    </span>
                  </div>
                  {/* Speaker legend */}
                  <div className="flex items-center gap-2">
                    {allSpeakers.map(speaker => {
                      const c = getSpeakerColor(speaker, allSpeakers);
                      return (
                        <div key={speaker} className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${c.bg} border ${c.border}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                          <span className={`text-[11px] font-semibold ${c.text}`}>{speaker}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="card-body">
                  <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                    {transcript.speaker_segments.map((seg: any, i: number) => {
                      const c = getSpeakerColor(seg.speaker, allSpeakers);
                      return (
                        <div key={i} className="flex gap-3">
                          <div className={`w-8 h-8 rounded-full ${c.bg} border ${c.border} flex items-center justify-center flex-shrink-0`}>
                            <span className={`text-[11px] font-bold ${c.text}`}>
                              {seg.speaker?.charAt(0) ?? "?"}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-semibold mb-0.5 ${c.text}`}>{seg.speaker}</p>
                            <p className="text-sm text-slate-300 leading-relaxed">{seg.text}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

          </div>
        </main>
      </div>
    </div>
  );
}
