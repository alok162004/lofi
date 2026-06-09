/**
 * One-time admin registration script.
 * Bypasses Supabase client-side rate limits by using the Admin API (service role).
 *
 * Usage: node scripts/register-user.mjs
 */

const SUPABASE_URL = "https://vfhoqngijnjkkbykzwmu.supabase.co";
const SERVICE_ROLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZmaG9xbmdpam5qa2tieWt6d211Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTQ3NDQ1NiwiZXhwIjoyMDk1MDUwNDU2fQ.fAbHL-wr78HAIPQQnc1Hoj58vo7m3fDLV5zvuQgyhXw";
const SERVER_API = "http://localhost:5000/api";

// ── User details ──────────────────────────────────────────────────────────────
const USER = {
  name: "Aniket Prasad",
  email: "aniketprasad2kk4@gmail.com",
  password: "12345678",
  businessName: "UCT",
  gstNumber: "29AAJCK5823M1ZX",
  phone: "+917756070575",
};

async function main() {
  console.log("\n🚀 Starting admin registration for:", USER.email);

  // ── Step 1: Create auth user via Admin API (no rate limit) ────────────────
  console.log("\n📡 Step 1 — Creating Supabase Auth user via Admin API...");
  const adminRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({
      email: USER.email,
      password: USER.password,
      email_confirm: true, // auto-confirm, no email OTP needed
      user_metadata: {
        full_name: USER.name,
      },
    }),
  });

  const adminData = await adminRes.json();

  if (!adminRes.ok) {
    console.error("❌ Supabase Admin API error:", adminData);
    process.exit(1);
  }

  const supabaseUserId = adminData.id;
  console.log("✅ Auth user created! ID:", supabaseUserId);

  // ── Step 2: Create Business + UserBusiness in DB via Express server ────────
  console.log("\n📡 Step 2 — Registering business via Express server...");
  const serverRes = await fetch(`${SERVER_API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      supabaseUserId,
      name: USER.name,
      email: USER.email,
      businessName: USER.businessName,
      gstNumber: USER.gstNumber,
      phone: USER.phone,
    }),
  });

  const serverData = await serverRes.json().catch(() => ({}));

  if (!serverRes.ok) {
    console.error("❌ Server register error:", serverData);
    console.log("\n⚠️  Auth user was created in Supabase but DB records failed.");
    console.log("   Supabase user ID:", supabaseUserId);
    console.log("   You may need to clean up the auth user or re-run Step 2.");
    process.exit(1);
  }

  console.log("✅ Business registered in DB!");
  console.log("\n🎉 Registration complete! You can now log in at http://localhost:3000/login");
  console.log("   Email:   ", USER.email);
  console.log("   Password:", USER.password);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
