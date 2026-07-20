/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans:    ["Inter", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
        mono:    ["JetBrains Mono", "monospace"],
      },
      colors: {
        navy: {
          950: "#02040f",
          900: "#05081a",
          800: "#080d24",
          700: "#0d1438",
          600: "#111d52",
        },
        violet: {
          350: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
        },
        cyan: {
          400: "#22d3ee",
          500: "#06b6d4",
          600: "#0891b2",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":  "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "mesh-dark": "radial-gradient(at 20% 20%, rgba(124,58,237,0.1) 0px, transparent 50%), radial-gradient(at 80% 80%, rgba(6,182,212,0.07) 0px, transparent 50%), #02040f",
      },
      boxShadow: {
        "glow-violet": "0 0 30px rgba(124,58,237,0.35), 0 0 60px rgba(124,58,237,0.12)",
        "glow-cyan":   "0 0 30px rgba(6,182,212,0.35),  0 0 60px rgba(6,182,212,0.12)",
        "glow-emerald":"0 0 30px rgba(52,211,153,0.35), 0 0 60px rgba(52,211,153,0.12)",
        "3d-sm":  "0 10px 30px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
        "3d-md":  "0 20px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.10)",
        "3d-lg":  "0 32px 80px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.12)",
        "glass":  "0 8px 32px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.06)",
        "holo":   "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(124,58,237,0.18)",
      },
      animation: {
        "float":       "float 6s ease-in-out infinite",
        "float-slow":  "float 10s ease-in-out infinite",
        "pulse-slow":  "pulse 5s ease-in-out infinite",
        "shimmer":     "shimmer 2s linear infinite",
        "glow-pulse":  "glowPulse 3s ease-in-out infinite",
        "scan-line":   "scanLine 4s linear infinite",
        "fade-in-up":  "fadeInUp 0.5s ease forwards",
        "count-up":    "countUp 0.6s cubic-bezier(0.4,0,0.2,1) forwards",
        "ticker":      "ticker 30s linear infinite",
        "orb-1":       "orbFloat1 12s ease-in-out infinite",
        "orb-2":       "orbFloat2 15s ease-in-out infinite",
      },
      keyframes: {
        float:       { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
        shimmer:     { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        glowPulse:   {
          "0%,100%": { boxShadow: "0 0 20px rgba(124,58,237,0.3)" },
          "50%":     { boxShadow: "0 0 45px rgba(124,58,237,0.65), 0 0 80px rgba(6,182,212,0.2)" },
        },
        scanLine:    { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(200%)" } },
        fadeInUp:    { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        countUp:     { from: { opacity: "0", transform: "scale(0.8)" }, to: { opacity: "1", transform: "scale(1)" } },
        ticker:      { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        orbFloat1:   {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "33%":     { transform: "translate(60px,-40px) scale(1.05)" },
          "66%":     { transform: "translate(-30px,30px) scale(0.96)" },
        },
        orbFloat2:   {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "40%":     { transform: "translate(-50px,40px) scale(1.04)" },
          "70%":     { transform: "translate(40px,-30px) scale(0.97)" },
        },
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
        "4xl": "32px",
      },
      backdropBlur: {
        xs: "2px",
        "2xl": "40px",
        "3xl": "64px",
      },
    },
  },
  plugins: [],
};
