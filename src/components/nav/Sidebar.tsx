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
    { href: "/profile", icon: User, label: "Profile" },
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
    borderRadius: 8,
    fontSize: 14,
    fontWeight: active(href) ? 600 : 500,
    color: active(href) ? "#1B3A2D" : "#4A5E50",
    background: active(href) ? "#F5EFE4" : "transparent",
    textDecoration: "none",
    transition: "background 0.15s, color 0.15s",
  });

  return (
    <aside style={{
      width: 220,
      flexShrink: 0,
      height: "100%",
      display: "flex",
      flexDirection: "column",
      background: "#FFFFFF",
      borderRight: "1px solid #E2DAD0",
    }}>
      {/* Logo */}
      <div style={{
        padding: "20px 20px 16px",
        borderBottom: "1px solid #E2DAD0",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: "#1B3A2D",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Leaf style={{ width: 17, height: 17, color: "#FFFFFF" }} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1B3A2D", letterSpacing: "0.02em" }}>
              NAVYA
            </div>
            <div style={{ fontSize: 11, color: "#8A9A8E", lineHeight: 1 }}>
              Post-Harvest AI
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <div style={{ padding: "16px 14px 8px" }}>
        <Link href={isAggregator ? "/scan" : "/batches/new"} style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          padding: "10px", borderRadius: 8,
          background: "#16A34A",
          color: "#FFFFFF",
          fontSize: 13, fontWeight: 600, textDecoration: "none",
          transition: "background 0.15s",
        }}
          onMouseEnter={e => (e.currentTarget.style.background = "#15803d")}
          onMouseLeave={e => (e.currentTarget.style.background = "#16A34A")}
        >
          {isAggregator ? (
            <><QrCode style={{ width: 14, height: 14 }} /> Scan Batch</>
          ) : (
            <><Plus style={{ width: 14, height: 14 }} /> New Batch</>
          )}
        </Link>
      </div>

      {/* Main nav */}
      <nav style={{ flex: 1, padding: "8px 10px", overflowY: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV_MAIN.map(({ href, icon: Icon, label, badge }) => (
            <Link key={href} href={href} style={linkStyle(href)}
              onMouseEnter={e => {
                if (!active(href)) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "#F9FAFB";
                  el.style.color = "#1B3A2D";
                }
              }}
              onMouseLeave={e => {
                if (!active(href)) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "transparent";
                  el.style.color = "#4A5E50";
                }
              }}
            >
              <Icon style={{ width: 16, height: 16, flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{label}</span>
              {badge && (
                <span style={{
                  padding: "0 6px", height: 18, borderRadius: 9,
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
      <div style={{ borderTop: "1px solid #E2DAD0", padding: "12px 10px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV_BOTTOM.map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href} style={linkStyle(href)}
              onMouseEnter={e => {
                if (!active(href)) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "#F9FAFB";
                  el.style.color = "#1B3A2D";
                }
              }}
              onMouseLeave={e => {
                if (!active(href)) {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.background = "transparent";
                  el.style.color = "#4A5E50";
                }
              }}
            >
              <Icon style={{ width: 16, height: 16, flexShrink: 0 }} />
              {label}
            </Link>
          ))}
        </div>
        <div style={{ marginTop: 12, padding: "0 8px" }}>
          <div style={{ fontSize: 11, color: "#8A9A8E", fontWeight: 500 }}>v1.0 · SIH 2026</div>
        </div>
      </div>
    </aside>
  );
}
