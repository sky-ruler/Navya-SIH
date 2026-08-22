import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { updateProfile } from "./actions";
import { User, LogOut, Shield } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0",
  green: "#1B3A2D", text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  primary: "#16A34A"
};

export default async function ProfilePage(props: { searchParams: Promise<{ edit?: string }> }) {
  const searchParams = await props.searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");

  const isEditing = searchParams.edit === "true";

  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });

  if (!user) redirect("/signin");

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh", fontFamily: "Inter, sans-serif" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: C.text1 }}>My Profile</h1>
            <p style={{ fontSize: 14, color: C.text3, marginTop: 4 }}>Manage your personal details and account settings.</p>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {!isEditing && (
              <Link href="/profile?edit=true" style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 14px", borderRadius: 8,
                background: C.primary, color: "#FFFFFF",
                fontSize: 13, fontWeight: 600, textDecoration: "none",
              }}>
                Edit Profile
              </Link>
            )}
            <SignOutButton />
          </div>
        </div>

        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          
          <div style={{ padding: "24px", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#F0FDF4", border: "2px solid #BBF7D0", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <User size={28} color="#16A34A" />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 600, color: C.text1 }}>{user.name}</div>
              <div style={{ fontSize: 13, color: C.text3, display: "flex", gap: 6, alignItems: "center", marginTop: 4 }}>
                <Shield size={12} />
                <span style={{ textTransform: "capitalize" }}>{user.role.toLowerCase()}</span>
              </div>
            </div>
          </div>

          <form action={updateProfile} style={{ padding: "24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
              
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.text2, marginBottom: 8 }}>Full Name</label>
                <input 
                  type="text" 
                  name="name" 
                  defaultValue={user.name} 
                  required
                  disabled={!isEditing}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, outline: "none", fontSize: 14, fontFamily: "inherit", background: isEditing ? "#FFF" : "#F9FAFB", color: isEditing ? C.text1 : C.text2 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.text2, marginBottom: 8 }}>Phone Number</label>
                <input 
                  type="tel" 
                  name="phone" 
                  defaultValue={user.phone || ""} 
                  disabled={!isEditing}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, outline: "none", fontSize: 14, fontFamily: "inherit", background: isEditing ? "#FFF" : "#F9FAFB", color: isEditing ? C.text1 : C.text2 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.text2, marginBottom: 8 }}>Email Address</label>
                <input 
                  type="email" 
                  name="email" 
                  defaultValue={user.email || ""} 
                  disabled={!isEditing}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, outline: "none", fontSize: 14, fontFamily: "inherit", background: isEditing ? "#FFF" : "#F9FAFB", color: isEditing ? C.text1 : C.text2 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.text2, marginBottom: 8 }}>Organization / Farm Name</label>
                <input 
                  type="text" 
                  name="organization" 
                  defaultValue={user.organization || ""} 
                  disabled={!isEditing}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, outline: "none", fontSize: 14, fontFamily: "inherit", background: isEditing ? "#FFF" : "#F9FAFB", color: isEditing ? C.text1 : C.text2 }}
                />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.text2, marginBottom: 8 }}>Location / Region</label>
                <input 
                  type="text" 
                  name="location" 
                  defaultValue={user.location || ""} 
                  disabled={!isEditing}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, outline: "none", fontSize: 14, fontFamily: "inherit", background: isEditing ? "#FFF" : "#F9FAFB", color: isEditing ? C.text1 : C.text2 }}
                />
              </div>

            </div>

            {isEditing && (
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                <Link href="/profile" style={{
                  padding: "10px 20px", borderRadius: 8, fontSize: 14, fontWeight: 600, 
                  color: C.text2, textDecoration: "none", border: `1px solid ${C.border}`,
                }}>
                  Cancel
                </Link>
                <button type="submit" style={{ 
                  background: C.primary, color: "#FFF", border: "none", 
                  padding: "10px 20px", borderRadius: 8, fontSize: 14, fontWeight: 600, 
                  cursor: "pointer", transition: "opacity 0.2s",
                  boxShadow: "0 4px 12px rgba(34,197,94,0.2)"
                }}>
                  Save Changes
                </button>
              </div>
            )}
          </form>

        </div>
      </div>
    </div>
  );
}
