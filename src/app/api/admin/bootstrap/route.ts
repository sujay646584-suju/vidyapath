import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { adminBootstrapSchema, normalizeIndianPhone } from "@/lib/validation/schemas";

/**
 * In-memory lock for single-instance runtimes without Supabase configured.
 * When Supabase is configured, the database table `admin_bootstrap_audit`
 * enforces the one-time bootstrap lock durably across deployments.
 */
let localBootstrapLocked = false;
let localBootstrapMetadata: { createdAt: string; createdByEmail: string } | null = null;

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey || !url.startsWith("http")) return null;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function GET() {
  const tokenConfigured = Boolean(
    process.env.ADMIN_BOOTSTRAP_TOKEN && process.env.ADMIN_BOOTSTRAP_TOKEN.length >= 16
  );
  const supabaseAdmin = getSupabaseAdminClient();

  let adminConfigured = localBootstrapLocked;
  if (supabaseAdmin) {
    try {
      const { count, error } = await supabaseAdmin
        .from("role_assignments")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin");
      if (!error && typeof count === "number") {
        adminConfigured = count > 0;
      }
    } catch {
      // keep safe default
    }
  }

  return NextResponse.json({
    adminConfigured,
    bootstrapAvailable: !adminConfigured && tokenConfigured,
    supabaseConfigured: Boolean(supabaseAdmin),
    environment: process.env.NEXT_PUBLIC_APP_ENV || "development",
  });
}

export async function POST(request: Request) {
  const expectedToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
  if (!expectedToken || expectedToken.length < 16) {
    return NextResponse.json(
      {
        error:
          "Initial administrator bootstrap is disabled on this server (ADMIN_BOOTSTRAP_TOKEN is not configured).",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = adminBootstrapSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid administrator setup input." },
      { status: 400 }
    );
  }

  const { setupToken, fullName, email, password, phone } = parsed.data;
  if (!timingSafeCompare(setupToken.trim(), expectedToken.trim())) {
    return NextResponse.json(
      { error: "Invalid one-time administrator setup token." },
      { status: 403 }
    );
  }

  const normalizedPhone = phone ? normalizeIndianPhone(phone) : undefined;
  if (phone && !normalizedPhone) {
    return NextResponse.json(
      { error: "Enter a valid 10-digit Indian mobile number (or leave blank)." },
      { status: 400 }
    );
  }

  const supabaseAdmin = getSupabaseAdminClient();

  if (supabaseAdmin) {
    // Check if an administrator already exists (one-time lock)
    const { count, error: checkErr } = await supabaseAdmin
      .from("role_assignments")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");

    if (checkErr) {
      return NextResponse.json(
        { error: "Could not verify existing administrator state. Ensure migrations 001–003 are applied." },
        { status: 500 }
      );
    }
    if ((count ?? 0) > 0) {
      return NextResponse.json(
        { error: "Initial administrator setup is already completed and permanently closed." },
        { status: 409 }
      );
    }

    // Create auth user via Supabase Admin API
    const { data: createdAuth, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, role: "admin" },
    });

    if (authErr || !createdAuth.user) {
      return NextResponse.json(
        { error: authErr?.message || "Failed to create administrator auth account." },
        { status: 500 }
      );
    }

    const userId = createdAuth.user.id;
    await supabaseAdmin.from("profiles").upsert({
      id: userId,
      full_name: fullName,
      email,
      phone: normalizedPhone ?? null,
    });
    await supabaseAdmin.from("role_assignments").insert({
      profile_id: userId,
      role: "admin",
      is_primary: true,
    });
    await supabaseAdmin.from("admin_bootstrap_audit").insert({
      admin_profile_id: userId,
      admin_email: email,
      created_via: "one_time_setup_token",
    });

    return NextResponse.json({
      ok: true,
      message: "Initial administrator account provisioned. Setup flow is now closed.",
    });
  }

  // Fallback when Supabase service key is not configured yet
  if (localBootstrapLocked) {
    return NextResponse.json(
      {
        error: `Initial administrator setup was already completed on ${localBootstrapMetadata?.createdAt}.`,
      },
      { status: 409 }
    );
  }

  localBootstrapLocked = true;
  localBootstrapMetadata = {
    createdAt: new Date().toISOString(),
    createdByEmail: email,
  };

  return NextResponse.json({
    ok: true,
    message:
      "Bootstrap validation succeeded and locked locally. Connect Supabase (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY) to persist production accounts.",
  });
}
