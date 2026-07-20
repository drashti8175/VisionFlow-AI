"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Search, Lightbulb, BookOpen, Clock, Quote, Zap, Sparkles, Brain } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/Button";
import { searchService } from "@/services/index";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  time?: string;
}

const suggestions = [
  "What decisions were made about the project budget?",
  "Who is responsible for the marketing strategy?",
  "What are the action items from the last sprint?",
  "Summarize key points from recent meetings",
  "What deadlines were discussed in recent calls?",
];

const searchQuotes = [
  { text: "The right information at the right time is the foundation of every good decision.", author: "Unknown" },
  { text: "Knowledge is only potential power. When organized and expressed in action, it becomes real power.", author: "Napoleon Hill" },
];

export default function SearchPage() {
  const { user, loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading]   = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const today = new Date();
  const quote = searchQuotes[today.getDay() % searchQuotes.length];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (authLoading) return (
    <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
      <Spinner className="h-8 w-8" />
    </div>
  );

  async function handleSend() {
    if (!question.trim() || loading) return;
    const q = question.trim();
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setQuestion("");
    setMessages(prev => [...prev, { role: "user", content: q, time }]);
    setLoading(true);
    try {
      const result = await searchService.query(q);
      setMessages(prev => [...prev, { role: "assistant", content: result.answer, sources: result.sources, time: new Date().toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }) }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "I encountered an error. Please ensure meetings are indexed for search.", time }]);
    } finally { setLoading(false); }
  }

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <div className="topbar justify-between">
          <div>
            <p className="section-label">Knowledge Base</p>
            <h1 className="text-lg font-bold text-white">AI Meeting Search</h1>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
            <span className="dot-online" /> Vector search active
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left: suggestions */}
          <aside className="hidden lg:flex flex-col w-72 border-r border-[rgba(255,255,255,0.06)] bg-[#0d0d15] p-5 space-y-5 overflow-y-auto">
            <div>
              <p className="section-label mb-3">Suggested Questions</p>
              <div className="space-y-2">
                {suggestions.map(s => (
                  <button key={s} onClick={() => setQuestion(s)}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-xs text-slate-500 hover:text-violet-300 hover:bg-violet-500/8 border border-transparent hover:border-violet-500/20 transition-all leading-relaxed">
                    <Lightbulb className="h-3 w-3 text-amber-400 inline mr-1.5" />
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="divider" />

            <div className="quote-block">
              <Quote className="h-3 w-3 text-violet-400 inline mr-1" />
              "{quote.text}"
              <div className="mt-1 text-violet-400 font-semibold not-italic text-[10px]">— {quote.author}</div>
            </div>

            <div className="rounded-xl p-4 bg-violet-500/5 border border-violet-500/15">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="h-4 w-4 text-violet-400" />
                <span className="text-sm font-semibold text-violet-300">How it works</span>
              </div>
              <div className="space-y-2">
                {[
                  { icon: Zap, text: "Upload & process meetings" },
                  { icon: Sparkles, text: "Embeddings are auto-created" },
                  { icon: Search, text: "Ask questions in plain English" },
                  { icon: BookOpen, text: "Get answers with sources" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-violet-400 flex-shrink-0" />
                    <span className="text-xs text-slate-500">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="divider" />

            <div>
              <p className="section-label mb-2">Session Stats</p>
              <div className="space-y-2">
                {[
                  { label: "Questions asked",  value: messages.filter(m => m.role === "user").length },
                  { label: "Answers received", value: messages.filter(m => m.role === "assistant").length },
                  { label: "Sources cited",    value: messages.flatMap(m => m.sources ?? []).length },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-xs text-slate-500">{label}</span>
                    <span className="text-sm font-bold text-violet-400">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Chat area */}
          <div className="flex-1 flex flex-col overflow-hidden bg-[#0a0a0f]">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-20">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center mb-6 shadow-2xl shadow-violet-500/30 animate-glow">
                    <Bot className="h-9 w-9 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-2">Ask your meetings anything</h2>
                  <p className="text-slate-500 text-sm max-w-sm leading-relaxed">
                    Search through all your meeting transcripts and get answers in natural language using RAG-powered AI.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2 justify-center max-w-md">
                    {suggestions.slice(0, 3).map(s => (
                      <button key={s} onClick={() => setQuestion(s)}
                        className="text-xs text-violet-300 border border-violet-500/25 bg-violet-500/8 rounded-full px-3 py-1.5 hover:bg-violet-500/15 transition-all">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={cn("flex gap-3 max-w-3xl", msg.role === "user" && "ml-auto flex-row-reverse")}>
                    <div className={cn("flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center",
                      msg.role === "user" ? "bg-gradient-to-br from-violet-600 to-cyan-500" : "bg-[#1a1a24] border border-[rgba(255,255,255,0.08)]")}>
                      {msg.role === "user" ? <User className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-violet-400" />}
                    </div>
                    <div className="space-y-1.5 max-w-[75%]">
                      <div className={cn("rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        msg.role === "user" ? "bubble-user" : "bubble-ai")}>
                        {msg.content}
                      </div>
                      {msg.sources?.length ? (
                        <div className="flex flex-wrap gap-1.5 px-1">
                          {msg.sources.map((src, j) => (
                            <span key={j} className="flex items-center gap-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                              <BookOpen className="h-2.5 w-2.5" /> {src}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {msg.time && (
                        <div className={cn("flex items-center gap-1 text-[10px] text-slate-600 px-1", msg.role === "user" && "justify-end")}>
                          <Clock className="h-2.5 w-2.5" /> {msg.time}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#1a1a24] border border-[rgba(255,255,255,0.08)] flex items-center justify-center">
                    <Bot className="h-4 w-4 text-violet-400" />
                  </div>
                  <div className="flex items-center gap-2 bg-[#1a1a24] border border-[rgba(255,255,255,0.08)] rounded-2xl px-4 py-3">
                    <Spinner className="h-4 w-4" />
                    <span className="text-sm text-slate-500">Searching meetings…</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="border-t border-[rgba(255,255,255,0.06)] p-4 bg-[#0d0d15]">
              <div className="flex gap-3 max-w-4xl mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    placeholder="Ask anything about your meetings…"
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                    disabled={loading}
                    className="form-input pl-10"
                  />
                </div>
                <Button onClick={handleSend} disabled={!question.trim() || loading} size="md">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-center text-[11px] text-slate-700 mt-2">
                Press Enter to send · RAG-powered search across all indexed meetings
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
