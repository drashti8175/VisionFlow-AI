"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckSquare, Clock, CheckCircle2, AlertCircle, ListTodo, Calendar, User, Quote, Sparkles, Target, Zap } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Badge, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/Button";
import { tasksService } from "@/services/index";
import { useAuth } from "@/hooks/useAuth";
import { formatDate } from "@/lib/utils";

const taskQuotes = [
  "\"A goal without a plan is just a wish.\" — Antoine de Saint-Exupéry",
  "\"The secret to getting things done is to act!\" — Dante Alighieri",
  "\"Focus on being productive instead of busy.\" — Tim Ferriss",
];

export default function TasksPage() {
  const { user, loading: authLoading } = useAuth();
  const qc = useQueryClient();
  const [filter, setFilter]     = useState<"all"|"pending"|"done">("all");
  const [priority, setPriority] = useState("all");
  const today = new Date();
  const quote = taskQuotes[today.getDay() % taskQuotes.length];

  const { data: tasks, isLoading } = useQuery({
    queryKey: ["tasks", filter],
    queryFn: () => tasksService.list(filter === "all" ? undefined : filter),
    enabled: !!user,
    refetchInterval: 10000,
    staleTime: 0,
  });

  const updateMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => tasksService.update(id, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });

  if (authLoading || isLoading) return (
    <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  const filtered = (tasks ?? []).filter(t => priority === "all" ? true : t.priority === priority);
  const doneCount    = (tasks ?? []).filter(t => t.status === "done").length;
  const pendingCount = (tasks ?? []).filter(t => t.status === "pending").length;
  const highCount    = (tasks ?? []).filter(t => t.priority === "high").length;
  const completionPct = tasks?.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <div className="topbar justify-between">
          <div>
            <p className="section-label">Action Items</p>
            <h1 className="text-lg font-bold text-white">Task Management</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-violet-400 bg-violet-500/10 px-3 py-1.5 rounded-full border border-violet-500/20">
              <Sparkles className="h-3.5 w-3.5" /> AI-extracted from transcripts
            </div>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Quote */}
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-950/30 border border-amber-500/15">
            <Quote className="h-4 w-4 text-amber-400 flex-shrink-0" />
            <p className="text-xs text-slate-400 italic">{quote}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { label: "Total Tasks",   value: tasks?.length ?? 0, icon: ListTodo,    gradient: "from-violet-600 to-violet-400" },
              { label: "Completed",     value: doneCount,          icon: CheckCircle2,gradient: "from-emerald-600 to-emerald-400" },
              { label: "Pending",       value: pendingCount,       icon: Clock,       gradient: "from-amber-600 to-amber-400" },
              { label: "High Priority", value: highCount,          icon: AlertCircle, gradient: "from-red-600 to-red-400" },
            ].map(({ label, value, icon: Icon, gradient }) => (
              <div key={label} className="stat-card flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{value}</div>
                  <div className="text-xs text-slate-500">{label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Filters + completion */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Status:</span>
              {(["all","pending","done"] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-all ${
                    filter === f
                      ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                      : "bg-[#13131a] text-slate-500 border-[rgba(255,255,255,0.07)] hover:border-violet-500/20"
                  }`}>{f}</button>
              ))}
            </div>
            <div className="h-4 w-px bg-[rgba(255,255,255,0.08)]" />
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Priority:</span>
              {["all","high","medium","low"].map(p => (
                <button key={p} onClick={() => setPriority(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-all ${
                    priority === p
                      ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
                      : "bg-[#13131a] text-slate-500 border-[rgba(255,255,255,0.07)] hover:border-cyan-500/20"
                  }`}>{p}</button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-3">
              <span className="text-xs text-slate-500">{completionPct}% complete</span>
              <div className="w-24 progress">
                <div className="progress-fill" style={{ width: `${completionPct}%` }} />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="card overflow-hidden">
            {!filtered.length ? (
              <div className="py-16 text-center">
                <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-4">
                  <CheckSquare className="h-6 w-6 text-violet-400" />
                </div>
                <p className="text-slate-400 font-medium">No tasks found</p>
                <p className="text-slate-600 text-sm mt-1">Process a meeting to extract action items automatically</p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <Zap className="h-4 w-4 text-violet-400" />
                  <span className="text-xs text-slate-500">AI extracts tasks from your meeting transcripts</span>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      {["Task", "Assigned To", "Deadline", "Priority", "Status", "Action"].map(h => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(task => (
                      <tr key={task.id}>
                        <td>
                          <div className="flex items-start gap-2.5 max-w-xs">
                            <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${
                              task.priority === "high" ? "bg-red-400 shadow-sm shadow-red-500/50"
                              : task.priority === "medium" ? "bg-amber-400"
                              : "bg-emerald-400"
                            }`} />
                            <span className={`text-sm leading-relaxed ${task.status === "done" ? "line-through text-slate-600" : "text-slate-300"}`}>
                              {task.description}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-violet-500/15 border border-violet-500/20 flex items-center justify-center">
                              <User className="h-3 w-3 text-violet-400" />
                            </div>
                            <span className="text-sm text-slate-400">{task.assigned_to || "Unassigned"}</span>
                          </div>
                        </td>
                        <td>
                          <span className="flex items-center gap-1.5 text-sm text-slate-500">
                            <Calendar className="h-3.5 w-3.5" />
                            {task.deadline ? formatDate(task.deadline) : "—"}
                          </span>
                        </td>
                        <td><Badge label={task.priority} /></td>
                        <td><Badge label={task.status} /></td>
                        <td>
                          <Button size="sm" variant={task.status === "done" ? "secondary" : "outline"}
                            onClick={() => updateMut.mutate({ id: task.id, status: task.status === "done" ? "pending" : "done" })}
                            disabled={updateMut.isPending}>
                            {task.status === "done" ? "Reopen" : "Mark Done"}
                          </Button>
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
