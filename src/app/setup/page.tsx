"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";

interface BootstrapStatus {
  adminConfigured: boolean;
  bootstrapAvailable: boolean;
  supabaseConfigured: boolean;
  environment: string;
}

export default function InitialAdminSetupPage() {
  const [status, setStatus] = useState<BootstrapStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    setupToken: "",
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  useEffect(() => {
    fetch("/api/admin/bootstrap")
      .then((r) => r.json())
      .then((data: BootstrapStatus) => setStatus(data))
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || "Bootstrap request rejected.");
      } else {
        setSuccessMsg(data.message || "Initial administrator created.");
        setStatus((prev) => (prev ? { ...prev, adminConfigured: true, bootstrapAvailable: false } : prev));
      }
    } catch {
      setError("Network error while contacting bootstrap API.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="card-surface p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#1E3A8A] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                One-Time Initial Administrator Setup
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Protected by a server-only setup token (`ADMIN_BOOTSTRAP_TOKEN`). Permanently closes once the first school administrator is provisioned.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="text-sm text-slate-500 animate-pulse">Checking server setup status...</div>
          ) : successMsg || status?.adminConfigured ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-[#059669]" />
                <span>Initial Administrator Setup Completed</span>
              </div>
              <p className="text-xs text-emerald-800">
                {successMsg ||
                  "An administrator account is already provisioned. Public administrator registration is permanently closed."}
              </p>
              <Link href="/login" className="btn-primary !py-2">
                Proceed to Portal Sign In
              </Link>
            </div>
          ) : !status?.bootstrapAvailable ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 space-y-3 text-sm text-amber-950">
              <div className="flex items-center gap-2 font-bold">
                <Lock className="w-5 h-5 text-amber-600" />
                <span>Administrator Account Setup Is Pending</span>
              </div>
              <p className="text-xs text-amber-900 leading-relaxed">
                To provision the first school administrator securely without modifying source code:
              </p>
              <ol className="list-decimal list-inside text-xs text-amber-900 space-y-1">
                <li>Set server-only <code className="font-mono bg-amber-100 px-1 rounded">ADMIN_BOOTSTRAP_TOKEN</code> (min 16 chars) in Vercel / server environment variables.</li>
                <li>Configure <code className="font-mono bg-amber-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code>, <code className="font-mono bg-amber-100 px-1 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and <code className="font-mono bg-amber-100 px-1 rounded">SUPABASE_SERVICE_ROLE_KEY</code>.</li>
                <li>Reload this page to enter your real administrator name, email, optional phone, and password.</li>
              </ol>
              <Link href="/login" className="btn-secondary !py-2 text-xs">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 flex items-start gap-2 text-xs text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Server One-Time Setup Token *
                </label>
                <input
                  type="password"
                  required
                  value={form.setupToken}
                  onChange={(e) => setForm({ ...form, setupToken: e.target.value })}
                  placeholder="Enter ADMIN_BOOTSTRAP_TOKEN"
                  className="input-field font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  School Administrator Full Name *
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Headmaster / Administrator Name"
                  className="input-field"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Official Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="admin@school.edu.in"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Indian Mobile Number (Optional)
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 9XXXXXXXXX (optional)"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Strong Password (min 10 characters) *
                </label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a strong password"
                  className="input-field"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? "Provisioning Administrator..." : "Create First Administrator & Lock Setup"}
              </button>
            </form>
          )}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
