import type { RiskLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RISK_COLOR, RISK_BG, RISK_BORDER, RISK_LABEL, RISK_EMOJI } from "@/lib/utils";

export const RISK_STYLE: Record<RiskLevel, { color: string; bg: string; border: string; label: string; emoji: string }> = {
  LOW:       { color: "#27AE60", bg: "rgba(39,174,96,0.12)",   border: "rgba(39,174,96,0.3)",   label: "Stable",          emoji: "🟢" },
  MEDIUM:    { color: "#F39C12", bg: "rgba(243,156,18,0.12)",  border: "rgba(243,156,18,0.3)",  label: "Monitor",         emoji: "🟠" },
  HIGH:      { color: "#E74C3C", bg: "rgba(231,76,60,0.12)",   border: "rgba(231,76,60,0.3)",   label: "Action Required", emoji: "🔴" },
  VERY_HIGH: { color: "#E74C3C", bg: "rgba(231,76,60,0.12)",   border: "rgba(231,76,60,0.3)",   label: "Action Required", emoji: "🔴" },
};

interface RiskBadgeProps {
  risk: RiskLevel;
  size?: "sm" | "md" | "lg";
  showEmoji?: boolean;
  className?: string;
}

export function RiskBadge({ risk, size = "md", showEmoji = true, className }: RiskBadgeProps) {
  const s = RISK_STYLE[risk];
  const sz = {
    sm: "text-[10px] px-2.5 py-0.5",
    md: "text-xs px-3 py-1",
    lg: "text-sm px-4 py-1.5 font-bold",
  }[size];

  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full font-semibold", sz, className)}
      style={{ color: s.color, backgroundColor: s.bg, border: `1px solid ${s.border}` }}
    >
      {showEmoji && <span>{s.emoji}</span>}
      {s.label}
    </span>
  );
}

interface StatusBadgeProps {
  status: "active" | "completed" | "discarded";
  className?: string;
}

const STATUS_CONFIG = {
  active:    { color: "#27AE60", bg: "rgba(39,174,96,0.12)",   border: "rgba(39,174,96,0.3)",   label: "Active" },
  completed: { color: "#7F8C8D", bg: "rgba(127,140,141,0.12)", border: "rgba(127,140,141,0.3)", label: "Completed" },
  discarded: { color: "#E74C3C", bg: "rgba(231,76,60,0.12)",   border: "rgba(231,76,60,0.3)",   label: "Discarded" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", className)}
      style={{ color: cfg.color, backgroundColor: cfg.bg, border: `1px solid ${cfg.border}` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cfg.color }} />
      {cfg.label}
    </span>
  );
}

// Re-export for any imports that use RISK_COLOR, RISK_BG, RISK_BORDER, RISK_LABEL, RISK_EMOJI
export { RISK_COLOR, RISK_BG, RISK_BORDER, RISK_LABEL, RISK_EMOJI };
