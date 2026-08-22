"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard, Package, BarChart2, QrCode,
  Bell, Settings, Plus, Leaf, Cpu, User, ClipboardCheck
} from "lucide-react";

export function Sidebar() {
  const path = usePathname();
  const { data: session } = useSession();

  const isFarmer = session?.user?.role === "FARMER";
  const isAggregator = session?.user?.role === "AGGREGATOR";

  const NAV_MAIN = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Overview" },
    ...(isFarmer ? [
      { href: "/batches", icon: Package, label: "My Batches" },
      { href: "/devices", icon: Cpu, label: "Devices" },
    ] : []),
    ...(isAggregator ? [
      { href: "/scan", icon: QrCode, label: "Scan QR" },
      { href: "/assessments", icon: ClipboardCheck, label: "Assessments" },
    ] : []),
    { href: "/analytics", icon: BarChart2, label: "Analytics" },
    { href: "/alerts", icon: Bell, label: "AI Insights", badge: isFarmer ? 2 : undefined },
  ];

  const NAV_BOTTOM = [
    { href: "/signin", icon: User, label: "Profile" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  function active(href: string) {
    if (href === "/batches")
      return path === "/batches" || (path.startsWith("/batches/") && !path.startsWith("/batches/new"));
    return path === href || path.startsWith(href + "/");
  }

  const linkStyle = (href: string): React.CSSProperties => ({
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "9px 12px",
    borderRadius: 9,
    fontSize: 14,
    fontWeight: active(href) ? 600 : 500,
    color: active(href) ? "#16A34A" : "#4B7A5E",
    background: active(href) ? "rgba(34,197,94,0.12)" : "transparent",
    backdropFilter: active(href) ? "blur(8px)" : undefined,
    WebkitBackdropFilter: active(href) ? "blur(8px)" : undefined,
    border: active(href) ? "1px solid rgba(34,197,94,0.2)" : "1px solid transparent",
    textDecoration: "none",
    transition: "all 0.12s",
    position: "relative",
  });

  return (
    <aside style={{
      width: 220,
      flexShrink: 0,
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      background: "rgba(255,255,255,0.70)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderRight: "1px solid rgba(255,255,255,0.5)",
      boxShadow: "2px 0 20px rgba(34,197,94,0.06)",
    }}>
      {/* Logo */}
      <div style={{
        padding: "20px 20px 16px",
        borderBottom: "1px solid rgba(187,247,208,0.5)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: "linear-gradient(135deg, #22C55E, #16A34A)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(34,197,94,0.3)",
          }}>
            <Leaf style={{ width: 17, height: 17, color: "#FFFFFF" }} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#14532D", letterSpacing: "0.06em" }}>
              NAVYA
            </div>
            <div style={{ fontSize: 10, color: "#4B7A5E", lineHeight: 1.2 }}>
              Post-Harvest AI
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <div style={{ padding: "12px 14px 8px" }}>
        <Link href={isAggregator ? "/scan" : "/batches/new"} style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          padding: "9px", borderRadius: 9,
          background: "linear-gradient(135deg, #22C55E, #16A34A)",
          color: "#FFFFFF",
          fontSize: 13, fontWeight: 600, textDecoration: "none",
          boxShadow: "0 4px 14px rgba(34,197,94,0.30)",
          transition: "opacity 0.12s",
        }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.88")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
        >
          {isAggregator ? (
            <><QrCode style={{ width: 14, height: 14 }} /> Scan Batch</>
          ) : (
            <><Plus style={{ width: 14, height: 14 }} /> New Batch</>
          )}
        </Link>
      </div>

      {/* Main nav */}
      <nav style={{ flex: 1, padding: "4px 10px", overflowY: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV_MAIN.map(({ href, icon: Icon, label, badge }) => (
            <Link key={href} href={href} style={linkStyle(href)}
              onMouseEnter={e => {
                if (!active(href)) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "rgba(34,197,94,0.07)";
                  el.style.color = "#16A34A";
                }
              }}
              onMouseLeave={e => {
                if (!active(href)) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "transparent";
                  el.style.color = "#4B7A5E";
                }
              }}
            >
              <Icon style={{ width: 16, height: 16, flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{label}</span>
              {badge && (
                <span style={{
                  width: 18, height: 18, borderRadius: "50%",
                  background: "#DC2626", color: "#FFF",
                  fontSize: 10, fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {badge}
                </span>
              )}
            </Link>
          ))}
        </div>
      </nav>

      {/* Bottom nav */}
      <div style={{ borderTop: "1px solid rgba(187,247,208,0.5)", padding: "8px 10px 12px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV_BOTTOM.map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href} style={linkStyle(href)}
              onMouseEnter={e => {
                if (!active(href)) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "rgba(34,197,94,0.07)";
                  el.style.color = "#16A34A";
                }
              }}
              onMouseLeave={e => {
                if (!active(href)) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "transparent";
                  el.style.color = "#4B7A5E";
                }
              }}
            >
              <Icon style={{ width: 16, height: 16, flexShrink: 0 }} />
              {label}
            </Link>
          ))}
        </div>
        <div style={{ marginTop: 12, padding: "0 4px" }}>
          <div style={{ fontSize: 10, color: "#86EFAC" }}>v1.0 · SIH 2026</div>
        </div>
      </div>
    </aside>
  );
}
