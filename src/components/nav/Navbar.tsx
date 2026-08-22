"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { User, LogOut, ShieldCheck, ChevronDown, WifiOff } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isOnline = useNetworkStatus();

  useEffect(() => {
    function click(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", click);
    return () => document.removeEventListener("mousedown", click);
  }, []);

  const isFarmer = session?.user?.role === "FARMER";
  const isAggregator = session?.user?.role === "AGGREGATOR";

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 50,
      background: "#FFFFFF", borderBottom: "1px solid #E2DAD0",
      height: 56, display: "flex", alignItems: "center", padding: "0 32px",
    }}>
      {/* Logo or Offline Status */}
      <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
        {!isOnline && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#FEF2F2", border: "1px solid #FECACA", color: "#DC2626", padding: "4px 10px", borderRadius: 16, fontSize: 13, fontWeight: 500 }}>
            <WifiOff size={14} /> Offline Mode (Read-Only)
          </div>
        )}
      </div>

      {/* User dropdown */}
      <div ref={ref} style={{ position: "relative", flexShrink: 0 }}>
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "#FFFFFF", border: "1px solid #E2DAD0",
            borderRadius: 8, padding: "6px 12px 6px 8px",
            cursor: "pointer", fontFamily: "Inter, sans-serif",
          }}
        >
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#1B3A2D", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <User size={14} color="#FFFFFF" />
          </div>
          {session?.user && (
            <span style={{ fontSize: 13, fontWeight: 500, color: "#1B3A2D" }}>
              {session.user.name?.split(" ")[0]}
            </span>
          )}
          <ChevronDown size={13} color="#8A9A8E" />
        </button>

        {open && (
          <div style={{
            position: "absolute", top: "calc(100% + 8px)", right: 0,
            background: "#FFFFFF", border: "1px solid #E2DAD0",
            borderRadius: 10, padding: 8, minWidth: 220,
            boxShadow: "0 8px 24px rgba(27,58,45,0.12)", zIndex: 100,
          }}>
            {session?.user ? (
              <>
                {/* Identity info */}
                <div style={{ padding: "10px 12px 12px", borderBottom: "1px solid #EDE7DB", marginBottom: 6 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#1B3A2D", marginBottom: 2 }}>{session.user.name}</div>
                  <div style={{ fontSize: 11, color: "#8A9A8E", textTransform: "capitalize", marginBottom: 6 }}>{session.user.role}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, background: "#EAF0EC", borderRadius: 5, padding: "4px 8px", width: "fit-content" }}>
                    <ShieldCheck size={11} color="#1B3A2D" />
                    <span style={{ fontSize: 11, color: "#1B3A2D", fontWeight: 500, fontFamily: "monospace" }}>
                      Authenticated
                    </span>
                  </div>
                </div>

                {/* Links */}
                <Link href="/profile?edit=true" onClick={() => setOpen(false)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 6, fontSize: 13, color: "#4A5E50", textDecoration: "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#F5EFE4")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >Edit Profile</Link>
                <Link href="/batches" onClick={() => setOpen(false)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 6, fontSize: 13, color: "#4A5E50", textDecoration: "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#F5EFE4")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >My Batches</Link>
                <Link href="/settings" onClick={() => setOpen(false)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 6, fontSize: 13, color: "#4A5E50", textDecoration: "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#F5EFE4")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >Settings</Link>

                <div style={{ borderTop: "1px solid #EDE7DB", marginTop: 6, paddingTop: 6 }}>
                  <button 
                    onClick={async () => {
                      await signOut({ redirect: false });
                      window.location.href = "/signin";
                    }} 
                    style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", width: "100%",
                    background: "none", border: "none", borderRadius: 6, cursor: "pointer",
                    fontSize: 13, color: "#DC2626", fontFamily: "Inter, sans-serif", textAlign: "left",
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = "#FEF2F2")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  >
                    <LogOut size={13} /> Sign Out
                  </button>
                </div>
              </>
            ) : (
              <div style={{ padding: "8px 12px" }}>
                <Link href="/signin" onClick={() => setOpen(false)} style={{ fontSize: 13, color: "#1B3A2D", fontWeight: 600, textDecoration: "none" }}>Sign In</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
