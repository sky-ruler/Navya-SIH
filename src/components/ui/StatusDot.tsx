"use client";
import { cn } from "@/lib/utils";

type DotStatus = "online" | "offline" | "syncing";

interface StatusDotProps {
  online?: boolean;
  status?: DotStatus;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

export function StatusDot({ online, status, label, size = "md", className }: StatusDotProps) {
  const resolvedStatus: DotStatus = status ?? (online ? "online" : "offline");

  const dotColor = {
    online:  "#27AE60",
    offline: "#4A6741",
    syncing: "#F39C12",
  }[resolvedStatus];

  const dotClass = {
    online:  "animate-pulse-green",
    offline: "",
    syncing: "animate-pulse-amber",
  }[resolvedStatus];

  const sz = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className={cn("inline-block rounded-full flex-shrink-0", sz, dotClass)}
        style={{ backgroundColor: dotColor }}
      />
      {label && (
        <span
          className={cn("font-medium", size === "sm" ? "text-xs" : "text-sm")}
          style={{ color: resolvedStatus === "online" ? "#27AE60" : "#4A6741" }}
        >
          {label}
        </span>
      )}
    </span>
  );
}
