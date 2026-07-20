"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <html lang="en">
      <head>
        <title>MeetGenius AI — Intelligent Meeting Intelligence</title>
        <meta name="description" content="AI-powered meeting transcription, summarization and task extraction" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#0a0a0f] text-slate-200 antialiased">
        {/* Ambient background */}
        <div className="ambient-bg">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>

        {/* Grid texture */}
        <div className="grid-bg fixed inset-0 z-0 pointer-events-none" />

        <div className="relative z-10">
          <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        </div>
      </body>
    </html>
  );
}
