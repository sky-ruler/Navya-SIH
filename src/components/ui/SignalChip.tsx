import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { RiskLevel } from "@/lib/types";

interface SignalChipProps {
  label: string;
  status: RiskLevel | "STABLE" | "INCREASING" | "ELEVATED" | "ACCELERATING" | "NORMAL";
  icon?: LucideIcon;
  detail?: string;
  className?: string;
}

function resolveColor(status: string): { color: string; bg: string; border: string } {
  switch (status) {
    case "LOW":
    case "STABLE":
    case "NORMAL":
      return { color: "#27AE60", bg: "rgba(39,174,96,0.12)",  border: "rgba(39,174,96,0.25)" };
    case "MEDIUM":
    case "ELEVATED":
    case "INCREASING":
      return { color: "#F39C12", bg: "rgba(243,156,18,0.12)", border: "rgba(243,156,18,0.25)" };
    case "HIGH":
    case "VERY_HIGH":
    case "ACCELERATING":
      return { color: "#E74C3C", bg: "rgba(231,76,60,0.12)",  border: "rgba(231,76,60,0.25)" };
    default:
      return { color: "#7F8C8D", bg: "rgba(127,140,141,0.12)", border: "rgba(127,140,141,0.25)" };
  }
}

export function SignalChip({ label, status, icon: Icon, detail, className }: SignalChipProps) {
  const { color, bg, border } = resolveColor(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap",
        className
      )}
      style={{ color, backgroundColor: bg, border: `1px solid ${border}` }}
    >
      {Icon && <Icon className="h-3.5 w-3.5 flex-shrink-0" />}
      <span>{label}</span>
      {detail && <span className="opacity-70">{detail}</span>}
    </span>
  );
}
