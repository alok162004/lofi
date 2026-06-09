/**
 * Check if user exists in Supabase Auth and DB, then link if needed.
 * Usage: node scripts/check-and-link-user.mjs
 */

const SUPABASE_URL = "https://vfhoqngijnjkkbykzwmu.supabase.co";
const SERVICE_ROLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZmaG9xbmdpam5qa2tieWt6d211Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTQ3NDQ1NiwiZXhwIjoyMDk1MDUwNDU2fQ.fAbHL-wr78HAIPQQnc1Hoj58vo7m3fDLV5zvuQgyhXw";
const SERVER_API = "http://localhost:5000/api";

const USER_EMAIL = "aniketprasad2kk4@gmail.com";

async function main() {
  console.log("\n🔍 Checking Supabase Auth for:", USER_EMAIL);

  // ── Step 1: List auth users and find by email ──────────────────
  const listRes = await fetch(
    `${SUPABASE_URL}/auth/v1/admin/users?per_page=100`,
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

  const users = listData.users || [];
  const user = users.find((u) => u.email === USER_EMAIL);

  if (!user) {
    console.error("❌ User not found in Supabase Auth. Run register-user.mjs first.");
    process.exit(1);
  }

  console.log("✅ Found Supabase Auth user:");
  console.log("   ID:    ", user.id);
  console.log("   Email: ", user.email);
  console.log("   Confirmed:", user.email_confirmed_at ? "Yes" : "No");

  // ── Step 2: Check if DB record exists via /auth/me ─────────────
  console.log("\n🔍 Checking DB for UserBusiness record...");

  // Sign in to get a JWT for the API call
  const signInRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SERVICE_ROLE_KEY,
    },
    body: JSON.stringify({
      email: USER_EMAIL,
      password: "12345678",
    }),
  });

  const signInData = await signInRes.json();
  if (!signInRes.ok) {
    console.warn("⚠️  Could not sign in (password may differ). Will try direct DB register.");
    console.log("   Error:", signInData);
  }

  if (signInData.access_token) {
    const meRes = await fetch(`${SERVER_API}/auth/me`, {
      headers: { Authorization: `Bearer ${signInData.access_token}` },
    });
    const meData = await meRes.json();

    if (meRes.ok && meData.data) {
      console.log("✅ DB record already exists! User is fully set up.");
      console.log("   UserBusiness ID:", meData.data.id);
      console.log("   Business:", meData.data.business?.name);
      console.log("\n🎉 Everything is already configured. Log in at http://localhost:3000/login");
      console.log("   Email:   ", USER_EMAIL);
      console.log("   Password: 12345678");
      return;
    }

    console.log("⚠️  No DB record found (403/404). Creating DB record now...");
  }

  // ── Step 3: Create DB record via Express server ────────────────
  console.log("\n📡 Creating Business + UserBusiness in DB...");
  const registerRes = await fetch(`${SERVER_API}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      supabaseUserId: user.id,
      name: "Aniket Prasad",
      email: USER_EMAIL,
      businessName: "UCT",
      gstNumber: "29AAJCK5823M1ZX",
      phone: "+917756070575",
    }),
  });

  const registerData = await registerRes.json().catch(() => ({}));

  if (!registerRes.ok) {
    if (registerData.message?.includes("already registered")) {
      console.log("✅ DB record already exists (confirmed via register endpoint).");
    } else {
      console.error("❌ Register failed:", registerData);
      process.exit(1);
    }
  } else {
    console.log("✅ DB record created successfully!");
  }

  console.log("\n🎉 Setup complete! Log in at http://localhost:3000/login");
  console.log("   Email:   ", USER_EMAIL);
  console.log("   Password: 12345678");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
