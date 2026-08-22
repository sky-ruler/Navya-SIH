"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, MapPin, Lock, ShieldCheck, Eye, EyeOff, User, Mail, ChevronRight, CheckCircle2 } from "lucide-react";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0",
  green: "#1B3A2D", text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  inputBg: "#F5EFE4", red: "#DC2626", primary: "#16A34A"
};

const inp: React.CSSProperties = {
  width: "100%", padding: "11px 14px",
  border: `1px solid ${C.border}`, borderRadius: 8,
  background: C.inputBg, color: C.text1,
  fontSize: 14, outline: "none", fontFamily: "Inter, sans-serif",
  boxSizing: "border-box", transition: "border-color 0.2s"
};

function formatAadhaar(val: string): string {
  const digits = val.replace(/\D/g, "").slice(0, 12);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "#DC2626", "#D97706", "#2563EB", "#16A34A"];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
      {[1,2,3,4].map(i => (
        <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= score ? colors[score] : C.border, transition: "background 0.3s" }} />
      ))}
      <span style={{ fontSize: 11, color: colors[score], fontWeight: 600, minWidth: 40 }}>{labels[score]}</span>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<"farmer" | "aggregator">("farmer");
  const [form, setForm] = useState({ name: "", aadhaar: "", username: "", email: "", password: "", confirmPassword: "", farmName: "", location: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function set(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  function nextStep() {
    setError("");
    if (step === 2) {
      if (!form.name || !form.aadhaar || !form.username || !form.password) {
        setError("Please fill in all required fields.");
        return;
      }
      if (form.aadhaar.replace(/\s/g, "").length !== 12) {
        setError("Aadhaar must be exactly 12 digits.");
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (form.password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
    }
    setStep(s => s + 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        aadhaar: form.aadhaar.replace(/\s/g, ""),
        username: form.username,
        email: form.email,
        password: form.password,
        role,
        farmName: form.farmName,
        location: form.location,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Registration failed. Please try again.");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "Inter, sans-serif" }}>

      {/* Navbar */}
      <header style={{ display: "flex", alignItems: "center", padding: "0 32px", height: 56 }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C8 2 5 5 5 9c0 2.5 1.2 4.7 3 6.1V20a1 1 0 001 1h6a1 1 0 001-1v-4.9c1.8-1.4 3-3.6 3-6.1 0-4-3-7-7-7z" fill="#1B3A2D"/>
          </svg>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.green }}>Navya</span>
        </Link>
      </header>

      {/* Split layout */}
      <div style={{ display: "flex", minHeight: "calc(100vh - 56px)" }}>

        {/* Left */}
        <div style={{
          flex: "0 0 42%", position: "relative", overflow: "hidden",
          background: "linear-gradient(160deg, #1B3A2D 0%, #2D5A40 100%)",
          display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 40,
        }}>
          <div style={{ position: "absolute", inset: 0, background: "url('https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=800&q=80') center/cover no-repeat", opacity: 0.3 }} />
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, background: "rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 12px", width: "fit-content" }}>
              <ShieldCheck size={14} color="#FFFFFF" />
              <span style={{ fontSize: 12, color: "#FFFFFF", fontWeight: 500 }}>Aadhaar-Verified Registration</span>
            </div>
            <h2 style={{ fontSize: 28, fontWeight: 700, color: "#FFFFFF", marginBottom: 8 }}>Navya</h2>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.75)" }}>Cultivating trust and transparency in every harvest.</p>
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 8 }}>
              {["Aadhaar-linked secure identity", "Real-time produce monitoring", "AI-powered quality insights"].map(t => (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,255,255,0.6)" }} />
                  <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — form */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 48px", overflowY: "auto" }}>
          <div style={{ width: "100%", maxWidth: 500 }}>
            
            {/* Step indicators */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                  <div style={{ 
                    width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    background: step >= i ? C.green : C.border, color: step >= i ? "#FFF" : C.text3,
                    fontSize: 13, fontWeight: 600, transition: "background 0.3s"
                  }}>
                    {step > i ? <CheckCircle2 size={16} /> : i}
                  </div>
                  {i < 3 && <div style={{ flex: 1, height: 2, background: step > i ? C.green : C.border, margin: "0 12px", transition: "background 0.3s" }} />}
                </div>
              ))}
            </div>

            <h1 style={{ fontSize: 26, fontWeight: 700, color: C.text1, marginBottom: 4 }}>
              {step === 1 ? "Choose your role" : step === 2 ? "Identity & Security" : "Farm Details"}
            </h1>
            <p style={{ fontSize: 14, color: C.text3, marginBottom: 24 }}>
              {step === 1 ? "Select how you will be using Navya." : 
               step === 2 ? "Your Aadhaar is hashed and stored securely." : 
               "Tell us about your operations."}
            </p>

            {error && (
              <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: C.red }}>
                {error}
              </div>
            )}

            <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); nextStep(); }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Step 1: Role Selection */}
              {step === 1 && (
                <div style={{ display: "grid", gap: 12 }}>
                  {(["farmer", "aggregator"] as const).map((r) => (
                    <button key={r} type="button" onClick={() => setRole(r)} style={{
                      padding: "20px", borderRadius: 12, cursor: "pointer",
                      border: role === r ? `2px solid ${C.green}` : `1px solid ${C.border}`,
                      background: role === r ? "#F0Fdf4" : C.card,
                      display: "flex", alignItems: "center", gap: 16,
                      textAlign: "left", transition: "all 0.2s"
                    }}>
                      <div style={{ fontSize: 28, background: role === r ? "#FFF" : C.bg, padding: 12, borderRadius: 10 }}>
                        {r === "farmer" ? "🌱" : "🏭"}
                      </div>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 600, color: C.text1, textTransform: "capitalize", marginBottom: 4 }}>{r === "farmer" ? "Farmer" : "Aggregator"}</div>
                        <div style={{ fontSize: 13, color: C.text3 }}>
                          {r === "farmer" ? "Register your crops, request assessments, and track yields." : "Manage batches, monitor supply chain quality, and trace origins."}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Step 2: Identity & Security */}
              {step === 2 && (
                <>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 6 }}>Full Name (as per Aadhaar) <span style={{ color: C.red }}>*</span></label>
                    <input type="text" placeholder="Rajesh Kumar" required value={form.name} onChange={e => set("name", e.target.value)} style={inp} />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 6 }}>Aadhaar Number <span style={{ color: C.red }}>*</span></label>
                    <div style={{ position: "relative" }}>
                      <ShieldCheck size={15} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                      <input
                        type="text" placeholder="XXXX XXXX XXXX" value={form.aadhaar} onChange={e => set("aadhaar", formatAadhaar(e.target.value))}
                        maxLength={14} required style={{ ...inp, paddingLeft: 40, letterSpacing: "0.1em", fontFamily: "monospace" }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 6 }}>Username <span style={{ color: C.red }}>*</span></label>
                    <div style={{ position: "relative" }}>
                      <User size={15} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                      <input type="text" placeholder="rajesh_kumar" required value={form.username} onChange={e => set("username", e.target.value.toLowerCase().replace(/\s/g, ''))} style={{ ...inp, paddingLeft: 40 }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 6 }}>Email Address (Optional)</label>
                    <div style={{ position: "relative" }}>
                      <Mail size={15} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                      <input type="email" placeholder="rajesh@example.com" value={form.email} onChange={e => set("email", e.target.value)} style={{ ...inp, paddingLeft: 40 }} />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 6 }}>Password <span style={{ color: C.red }}>*</span></label>
                    <div style={{ position: "relative" }}>
                      <Lock size={15} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                      <input
                        type={showPassword ? "text" : "password"} placeholder="Min. 8 characters"
                        value={form.password} onChange={e => set("password", e.target.value)} required style={{ ...inp, paddingLeft: 40, paddingRight: 40 }}
                      />
                      <button type="button" onClick={() => setShowPassword(p => !p)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                        {showPassword ? <EyeOff size={15} color={C.text3} /> : <Eye size={15} color={C.text3} />}
                      </button>
                    </div>
                    <PasswordStrength password={form.password} />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 6 }}>Confirm Password <span style={{ color: C.red }}>*</span></label>
                    <div style={{ position: "relative" }}>
                      <Lock size={15} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                      <input
                        type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={e => set("confirmPassword", e.target.value)}
                        required style={{ ...inp, paddingLeft: 40, borderColor: form.confirmPassword && form.confirmPassword !== form.password ? C.red : C.border }}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Step 3: Farm details */}
              {step === 3 && (
                <>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 6 }}>{role === "farmer" ? "Farm Name" : "Organization Name"} (Optional)</label>
                    <input type="text" placeholder="Green Acres" value={form.farmName} onChange={e => set("farmName", e.target.value)} style={inp} />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 6 }}>Location (Optional)</label>
                    <div style={{ position: "relative" }}>
                      <MapPin size={14} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                      <input type="text" placeholder="Nashik, Maharashtra" value={form.location} onChange={e => set("location", e.target.value)} style={{ ...inp, paddingLeft: 34 }} />
                    </div>
                  </div>
                </>
              )}

              <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                {step > 1 && (
                  <button type="button" onClick={() => setStep(s => s - 1)} style={{
                    padding: "13px 20px", borderRadius: 8, border: `1px solid ${C.border}`,
                    background: C.card, color: C.text2, fontSize: 15, fontWeight: 600, cursor: "pointer",
                  }}>Back</button>
                )}
                
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    flex: 1, padding: "13px", borderRadius: 8, border: "none",
                    background: loading ? "#4A5E50" : C.green, color: "#FFFFFF",
                    fontSize: 15, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    fontFamily: "Inter, sans-serif", transition: "background 0.2s"
                  }}
                >
                  {step < 3 ? (
                    <><span>Continue</span><ChevronRight size={18} /></>
                  ) : (
                    loading ? "Creating account..." : <><span>Create Account</span><CheckCircle2 size={16} /></>
                  )}
                </button>
              </div>

              {step === 1 && (
                <p style={{ textAlign: "center", fontSize: 13, color: C.text3, marginTop: 12 }}>
                  Already have an account?{" "}
                  <Link href="/signin" style={{ fontWeight: 600, color: C.text1, textDecoration: "none" }}>Sign in</Link>
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
