"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0",
  green: "#1B3A2D", text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  inputBg: "#F5EFE4", red: "#DC2626",
};

const inp: React.CSSProperties = {
  width: "100%", padding: "11px 14px 11px 40px",
  border: `1px solid ${C.border}`, borderRadius: 8,
  background: C.inputBg, color: C.text1,
  fontSize: 14, outline: "none", fontFamily: "Inter, sans-serif",
  boxSizing: "border-box",
};

// Format Aadhaar as XXXX XXXX XXXX while typing
function formatAadhaar(val: string): string {
  const digits = val.replace(/\D/g, "").slice(0, 12);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

import { signIn } from "next-auth/react";

export default function SignInPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      username: identifier.replace(/\s/g, ""),
      password,
      redirect: false
    });

    setLoading(false);

    if (res?.error) {
      setError("Invalid credentials. Please try again.");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "Inter, sans-serif", display: "flex", flexDirection: "column" }}>

      {/* Navbar */}
      <header style={{ display: "flex", alignItems: "center", padding: "0 32px", height: 56 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C8 2 5 5 5 9c0 2.5 1.2 4.7 3 6.1V20a1 1 0 001 1h6a1 1 0 001-1v-4.9c1.8-1.4 3-3.6 3-6.1 0-4-3-7-7-7z" fill="#1B3A2D"/>
          </svg>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.green }}>Navya</span>
        </Link>
      </header>

      {/* Card */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 16, padding: "40px 40px 36px",
          width: "100%", maxWidth: 440,
          boxShadow: "0 4px 24px rgba(27,58,45,0.08)",
        }}>

          {/* Logo */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
            <div style={{ width: 52, height: 52, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C8 2 5 5 5 9c0 2.5 1.2 4.7 3 6.1V20a1 1 0 001 1h6a1 1 0 001-1v-4.9c1.8-1.4 3-3.6 3-6.1 0-4-3-7-7-7z" fill="#1B3A2D"/>
              </svg>
            </div>
          </div>

          <h1 style={{ fontSize: 24, fontWeight: 700, color: C.text1, textAlign: "center", marginBottom: 6 }}>Welcome to Navya</h1>
          <p style={{ fontSize: 14, color: C.text3, textAlign: "center", marginBottom: 28 }}>Sign in with your 12-Digit Aadhaar Number or chosen Username</p>

          {/* Auth badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#EAF0EC", border: "1px solid #C6D9CC", borderRadius: 8, padding: "8px 12px", marginBottom: 20 }}>
            <ShieldCheck size={14} color={C.green} />
            <span style={{ fontSize: 12, color: C.green, fontWeight: 500 }}>Unified Role-Based Authentication</span>
          </div>

          {error && (
            <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: C.red }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Identifier field */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 8 }}>
                Aadhaar Number / Username
              </label>
              <div style={{ position: "relative" }}>
                <ShieldCheck size={15} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                <input
                  type="text"
                  placeholder="Enter 12-digit Aadhaar or username"
                  value={identifier}
                  onChange={(e) => {
                    const val = e.target.value;
                    // If it's purely digits/spaces, format as Aadhaar, else leave as is
                    if (/^[\d\s]*$/.test(val)) {
                      setIdentifier(formatAadhaar(val));
                    } else {
                      setIdentifier(val);
                    }
                  }}
                  required
                  style={{ ...inp, fontFamily: "monospace", paddingLeft: 40 }}
                />
              </div>
              <p style={{ fontSize: 11, color: C.text3, marginTop: 4 }}>Example: 1234 5678 9012 (Aadhaar) or rajesh_kumar (Username)</p>
            </div>

            {/* Password field */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 8 }}>Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={15} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={inp}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "13px", borderRadius: 8, border: "none",
                background: loading ? "#4A5E50" : C.green, color: "#FFFFFF",
                fontSize: 15, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                marginTop: 4, fontFamily: "Inter, sans-serif", transition: "background 0.2s",
              }}
            >
              {loading ? "Signing in..." : <><span>Sign In</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 24, paddingTop: 20, textAlign: "center" }}>
            <span style={{ fontSize: 14, color: C.text3 }}>New to Navya? </span>
            <Link href="/register" style={{ fontSize: 14, fontWeight: 700, color: C.text1, textDecoration: "none" }}>Create Account</Link>
          </div>
        </div>
      </div>

      <p style={{ textAlign: "center", fontSize: 12, color: C.text3, paddingBottom: 24 }}>
        Your Aadhaar data is hashed and never stored in plain text.
      </p>
    </div>
  );
}
