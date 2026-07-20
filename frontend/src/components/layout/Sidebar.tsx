"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Upload, FileText,
  Search, CheckSquare, BarChart2, LogOut, Zap,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";

const navItems = [
  { href: "/dashboard",       label: "Dashboard",     icon: LayoutDashboard, tag: "" },
  { href: "/meetings/upload", label: "Upload Meeting", icon: Upload,          tag: "" },
  { href: "/meetings",        label: "Meetings",       icon: FileText,        tag: "" },
  { href: "/search",          label: "AI Search",      icon: Search,          tag: "AI" },
  { href: "/tasks",           label: "Tasks",          icon: CheckSquare,     tag: "" },
  { href: "/analytics",       label: "Analytics",      icon: BarChart2,       tag: "" },
];

const quotes = [
  "\"The key is not to prioritize what's on your schedule, but to schedule your priorities.\" — Stephen Covey",
  "\"In every meeting, every conversation, every decision — clarity is the ultimate competitive advantage.\"",
  "\"AI doesn't replace human judgment. It amplifies it.\"",
];

export function Sidebar() {
  const pathname = usePathname();
  const quote = quotes[new Date().getDay() % quotes.length];

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/meetings/upload") return pathname === "/meetings/upload";
    if (href === "/meetings") return pathname.startsWith("/meetings") && pathname !== "/meetings/upload";
    return pathname.startsWith(href);
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-[rgba(255,255,255,0.07)]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <Zap className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="text-[15px] font-bold text-white" style={{ fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            MeetGenius
          </div>
          <div className="text-[10px] font-semibold text-violet-400 tracking-widest uppercase">AI Platform</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <p className="section-label px-3 mb-3">Navigation</p>
        {navItems.map(({ href, label, icon: Icon, tag }) => (
          <Link
            key={href}
            href={href}
            className={cn("nav-item", isActive(href) && "active")}
          >
            <div className={cn(
              "p-1.5 rounded-lg transition-colors",
              isActive(href) ? "bg-violet-500/20 text-violet-400" : "text-slate-500"
            )}>
              <Icon className="h-4 w-4" />
            </div>
            <span className="flex-1">{label}</span>
            {tag && (
              <span className="text-[9px] font-bold tracking-widest bg-gradient-to-r from-violet-600 to-cyan-500 text-white px-1.5 py-0.5 rounded-full uppercase">
                {tag}
              </span>
            )}
          </Link>
        ))}
      </nav>

      {/* Quote */}
      <div className="px-4 pb-3">
        <div className="quote-block text-[11px] leading-relaxed">
          {quote}
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-[rgba(255,255,255,0.07)] px-3 py-4 space-y-2">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <span className="dot-online" />
          <span className="text-xs font-semibold text-emerald-400">All Systems Online</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5">
          <Sparkles className="h-3.5 w-3.5 text-violet-400" />
          <span className="text-[10px] text-slate-500">Powered by Whisper + GPT-4o</span>
        </div>
        <button
          onClick={authService.logout}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
