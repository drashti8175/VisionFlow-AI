"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileAudio, CheckCircle2, AlertCircle, FileText, Mic, Sparkles, ListTodo, Search, Info, Zap, Shield, Quote } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/Button";
import { meetingsService } from "@/services/meetings.service";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const ALLOWED_TYPES = ["audio/mpeg","audio/wav","audio/mp4","video/mp4","audio/x-m4a"];
const MAX_MB = 100;

const pipeline = [
  { icon: Mic,      label: "Transcription",   desc: "Whisper AI — 50+ languages, 99.2% accuracy",  color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  { icon: Sparkles, label: "Summarization",   desc: "GPT-4o extracts key insights & decisions",     color: "text-cyan-400",   bg: "bg-cyan-500/10",   border: "border-cyan-500/20" },
  { icon: ListTodo, label: "Task Extraction", desc: "Auto-detects action items, owners & deadlines", color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20" },
  { icon: Search,   label: "AI Indexing",     desc: "Vector embeddings for semantic search",         color: "text-emerald-400",bg: "bg-emerald-500/10",border: "border-emerald-500/20" },
];

export default function UploadPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle]         = useState("");
  const [file, setFile]           = useState<File | null>(null);
  const [dragging, setDragging]   = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress]   = useState(0);
  const [error, setError]         = useState("");
  const [done, setDone]           = useState(false);

  if (authLoading) return (
    <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  function validateFile(f: File): string {
    if (!ALLOWED_TYPES.includes(f.type)) return "Unsupported format. Use MP3, WAV, M4A or MP4.";
    if (f.size > MAX_MB * 1024 * 1024) return `File exceeds ${MAX_MB}MB limit.`;
    return "";
  }

  function handleFileSelect(f: File) {
    const err = validateFile(f);
    if (err) { setError(err); return; }
    setError(""); setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  }

  async function handleUpload() {
    if (!file || !title.trim()) return;
    setUploading(true); setError(""); setProgress(0);
    const iv = setInterval(() => setProgress(p => Math.min(p + 8, 85)), 200);
    try {
      const meeting = await meetingsService.upload(title.trim(), file);
      clearInterval(iv); setProgress(100); setDone(true);
      setTimeout(() => router.push(`/meetings/${meeting.id}`), 1500);
    } catch {
      clearInterval(iv); setProgress(0);
      setError("Upload failed. Please check your connection and try again.");
    } finally { setUploading(false); }
  }

  const fileSizeMB = file ? (file.size / 1024 / 1024).toFixed(1) : null;

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <div className="topbar justify-between">
          <div>
            <p className="section-label">Upload</p>
            <h1 className="text-lg font-bold text-white">Upload New Meeting</h1>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
            <Shield className="h-3.5 w-3.5" /> Files encrypted at rest
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left panel */}
          <aside className="hidden lg:flex flex-col w-72 border-r border-[rgba(255,255,255,0.06)] bg-[#0d0d15] p-5 space-y-5 overflow-y-auto">
            <div>
              <p className="section-label mb-3">AI Processing Pipeline</p>
              <div className="space-y-3">
                {pipeline.map(({ icon: Icon, label, desc, color, bg, border }, i) => (
                  <div key={label} className={`flex items-start gap-3 p-3 rounded-xl ${bg} border ${border}`}>
                    <div className="relative flex-shrink-0">
                      <div className={`w-9 h-9 rounded-xl ${bg} border ${border} flex items-center justify-center`}>
                        <Icon className={`h-4 w-4 ${color}`} />
                      </div>
                      <span className="absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 text-white flex items-center justify-center text-[9px] font-bold">
                        {i + 1}
                      </span>
                    </div>
                    <div>
                      <div className={`text-sm font-semibold ${color}`}>{label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="divider" />

            <div className="quote-block">
              <Quote className="h-3 w-3 text-violet-400 inline mr-1" />
              "Every word spoken in a meeting is a decision waiting to happen. Let AI capture them all."
            </div>

            <div className="rounded-xl p-4 bg-cyan-500/5 border border-cyan-500/15">
              <div className="flex items-center gap-2 mb-2">
                <Info className="h-4 w-4 text-cyan-400" />
                <span className="text-sm font-semibold text-cyan-400">Pro Tips</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-500">
                <li>• Clear audio improves accuracy</li>
                <li>• Use a descriptive title</li>
                <li>• Max file size: 100MB</li>
                <li>• Processing takes ~2 minutes</li>
                <li>• Supported: MP3, WAV, M4A, MP4</li>
              </ul>
            </div>
          </aside>

          {/* Main */}
          <main className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto space-y-5">
              {/* Title */}
              <div className="card card-body">
                <p className="section-label mb-1">Step 1</p>
                <h2 className="text-base font-bold text-white mb-4">Meeting Title</h2>
                <div className="relative">
                  <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    placeholder="e.g. Q4 Sprint Planning · Design Review"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="form-input pl-10"
                  />
                </div>
              </div>

              {/* Drop zone */}
              <div className="card card-body">
                <p className="section-label mb-1">Step 2</p>
                <h2 className="text-base font-bold text-white mb-4">Upload Audio / Video File</h2>
                <div
                  className={cn("upload-zone p-12 flex flex-col items-center justify-center text-center", dragging && "dragging")}
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFileSelect(f); }}
                  onClick={() => inputRef.current?.click()}
                >
                  <input ref={inputRef} type="file" accept=".mp3,.wav,.m4a,.mp4" className="hidden"
                    onChange={e => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); }} />

                  {file ? (
                    <>
                      <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4">
                        <FileAudio className="h-8 w-8 text-violet-400" />
                      </div>
                      <p className="font-bold text-white text-base">{file.name}</p>
                      <p className="text-slate-500 text-sm mt-1">{fileSizeMB} MB · Ready to upload</p>
                      <button onClick={e => { e.stopPropagation(); setFile(null); setTitle(""); }}
                        className="mt-3 text-xs text-slate-600 hover:text-red-400 transition-colors">
                        Remove file
                      </button>
                    </>
                  ) : (
                    <>
                      <div className={cn("w-16 h-16 rounded-2xl border-2 flex items-center justify-center mb-4 transition-all",
                        dragging ? "border-violet-400 bg-violet-500/10" : "border-dashed border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]")}>
                        <Upload className={`h-7 w-7 ${dragging ? "text-violet-400" : "text-slate-600"}`} />
                      </div>
                      <p className="font-semibold text-slate-300">{dragging ? "Drop it here!" : "Drag & drop or click to browse"}</p>
                      <p className="text-slate-600 text-sm mt-1">MP3 · WAV · M4A · MP4 · Max 100MB</p>
                    </>
                  )}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="alert-error flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" /> {error}
                </div>
              )}

              {/* Progress */}
              {uploading && (
                <div className="card card-body space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Uploading…</span>
                    <span className="text-violet-400 font-semibold">{progress}%</span>
                  </div>
                  <div className="progress">
                    <div className="progress-fill transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-xs text-slate-600">AI pipeline will start automatically after upload</p>
                </div>
              )}

              {/* CTA */}
              {done ? (
                <div className="flex items-center justify-center gap-3 text-emerald-400 font-semibold py-4">
                  <CheckCircle2 className="h-6 w-6" /> Uploaded! AI is processing your meeting…
                </div>
              ) : (
                <Button onClick={handleUpload} disabled={!file || !title.trim() || uploading} size="lg" className="w-full">
                  {uploading ? <><Spinner className="h-4 w-4" /> Processing…</> : <><Zap className="h-4 w-4" /> Upload & Start AI Pipeline</>}
                </Button>
              )}

              {/* Trust badges */}
              <div className="flex items-center justify-center gap-6 pt-2">
                {["256-bit TLS", "GDPR Compliant", "No data sold"].map(t => (
                  <div key={t} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                    <Shield className="h-3 w-3 text-emerald-500" /> {t}
                  </div>
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
