"use client";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <button
      onClick={async () => {
        await signOut({ redirect: false });
        window.location.href = "/signin";
      }}
      style={{
        display: "flex", alignItems: "center", gap: 6,
        padding: "8px 14px", borderRadius: 8,
        border: "1px solid #E2DAD0", background: "#FFFFFF",
        color: "#DC2626", fontSize: 13, fontWeight: 600,
        cursor: "pointer", transition: "background 0.2s"
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#FEF2F2")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#FFFFFF")}
    >
      <LogOut size={14} /> Sign Out
    </button>
  );
}
