import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  onClick?: () => void;
}

export function Card({ children, className, glow, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-2xl border bg-[#112418] transition-all duration-200",
        glow
          ? "border-[#2ECC71]/40 shadow-[0_0_0_1px_rgba(46,204,113,0.15),0_0_24px_rgba(46,204,113,0.08)]"
          : "border-[#1E3A28]",
        onClick && "cursor-pointer hover:border-[#2ECC71]/40 hover:shadow-[0_0_0_1px_rgba(46,204,113,0.1),0_0_20px_rgba(46,204,113,0.06)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h3 className={cn("text-xs font-bold text-[#4A6741] uppercase tracking-widest", className)}>
      {children}
    </h3>
  );
}
