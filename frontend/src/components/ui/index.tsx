import { cn } from "@/lib/utils";
import { HTMLAttributes, InputHTMLAttributes, forwardRef } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card", className)} {...props} />;
}
export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card-header", className)} {...props} />;
}
export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card-body", className)} {...props} />;
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cn("form-input", className)} {...props} />
  )
);
Input.displayName = "Input";

const badgeClass: Record<string, string> = {
  pending:    "badge badge-pending",
  processing: "badge badge-processing",
  transcribed:"badge badge-transcribed",
  done:       "badge badge-done",
  failed:     "badge badge-failed",
  high:       "badge badge-high",
  medium:     "badge badge-medium",
  low:        "badge badge-low",
};

export function Badge({ label }: { label: string }) {
  return (
    <span className={cn("badge", badgeClass[label] ?? "badge bg-slate-100 text-slate-600")}>
      {label}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn("animate-spin h-5 w-5 text-violet-400", className)} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}
