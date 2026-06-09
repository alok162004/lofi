/**
 * Step 2 only — looks up an existing Supabase auth user by email
 * and completes the DB registration (Business + UserBusiness) via the server.
 *
 * Usage: node scripts/complete-registration.mjs
 */

const SUPABASE_URL = "https://vfhoqngijnjkkbykzwmu.supabase.co";
const SERVICE_ROLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZmaG9xbmdpam5qa2tieWt6d211Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTQ3NDQ1NiwiZXhwIjoyMDk1MDUwNDU2fQ.fAbHL-wr78HAIPQQnc1Hoj58vo7m3fDLV5zvuQgyhXw";
const SERVER_API = "http://localhost:5000/api";

const USER = {
  name: "Aniket Prasad",
  email: "aniketprasad2kk4@gmail.com",
  businessName: "UCT",
  gstNumber: "29AAJCK5823M1ZX",
  phone: "+917756070575",
};

async function main() {
  console.log("\n🔍 Looking up existing Supabase user:", USER.email);

  // List all users and find by email
  const listRes = await fetch(
    `${SUPABASE_URL}/auth/v1/admin/users?per_page=1000`,
    {
      headers: {
        apikey: SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      },
    }
  );

  const listData = await listRes.json();

  if (!listRes.ok) {
    console.error("❌ Failed to list users:", listData);
    process.exit(1);
  }

  const users = listData.users ?? [];
  const existing = users.find((u) => u.email === USER.email);

  if (!existing) {
    console.error("❌ No Supabase user found with email:", USER.email);
    process.exit(1);
  }

  const supabaseUserId = existing.id;
  console.log("✅ Found user! Supabase ID:", supabaseUserId);
  console.log("   Email confirmed:", existing.email_confirmed_at ? "yes" : "no");

  // Ensure email is confirmed
  if (!existing.email_confirmed_at) {
    console.log("\n📡 Confirming email via Admin API...");
    const confirmRes = await fetch(
      `${SUPABASE_URL}/auth/v1/admin/users/${supabaseUserId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          apikey: SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
        },
        body: JSON.stringify({ email_confirm: true }),
      }
    );
    if (confirmRes.ok) {
      console.log("✅ Email confirmed!");
    } else {
      const err = await confirmRes.json();
      console.warn("⚠️  Could not auto-confirm email:", err.msg);
    }
  }

  // ── Step 2: Register in DB ─────────────────────────────────────────────────
  console.log("\n📡 Registering business in DB via Express server...");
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
    // If already registered (duplicate), that's also fine
    if (serverRes.status === 409 || JSON.stringify(serverData).includes("already")) {
      console.log("✅ DB record already exists — user is fully registered!");
    } else {
      console.error("❌ Server register error:", serverData);
      process.exit(1);
    }
  } else {
    console.log("✅ Business registered in DB!", serverData);
  }

  console.log("\n🎉 Done! You can now log in at http://localhost:3000/login");
  console.log("   Email:   ", USER.email);
  console.log("   Password: 12345678");
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});
