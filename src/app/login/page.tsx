"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  GraduationCap,
  Lock,
  Shield,
  Users,
  ArrowRight,
} from "lucide-react";
import type { UserRole } from "@/types/domain";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { useI18n } from "@/lib/i18n/context";
import { getDefaultDashboardPath } from "@/lib/permissions/rbac";
import { useToast } from "@/components/ui/ToastProvider";

const ROLE_META: Record<
  UserRole,
  { icon: React.ReactNode; desc: string; email: string; accent: string }
> = {
  admin: {
    icon: <Shield className="w-5 h-5" />,
    desc: "Manage students, teachers, classes, timetable, CMS, reports & SATS CSV.",
    email: "admin@demo.vidyapath.edu",
    accent: "bg-blue-50 text-[#1E3A8A] border-blue-200",
  },
  teacher: {
    icon: <BookOpen className="w-5 h-5" />,
    desc: "One-tap Class 7A Math attendance, study packs, marks & 30s mentor check-ins.",
    email: "teacher@demo.vidyapath.edu",
    accent: "bg-emerald-50 text-[#059669] border-emerald-200",
  },
  student: {
    icon: <GraduationCap className="w-5 h-5" />,
    desc: "Attendance, notes, marks, Interest Explorer, QR certificates & Journey timeline.",
    email: "student@demo.vidyapath.edu",
    accent: "bg-amber-50 text-[#D97706] border-amber-200",
  },
  parent: {
    icon: <Users className="w-5 h-5" />,
    desc: "Switch between 2 linked children (Ananya 7A & Pranav 5A) and view holistic progress.",
    email: "parent@demo.vidyapath.edu",
    accent: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
};

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { mode, loginAsDemoRole, loginWithCredentials } = useVidyaPath();
  const { notify } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await loginWithCredentials(email, password);
      if (!res.ok || !res.data) {
        setError(res.error || "Sign in failed.");
        return;
      }
      notify(`Signed in as ${res.data.name}`, "success");
      router.push(getDefaultDashboardPath(res.data.role));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = (role: UserRole) => {
    const res = loginAsDemoRole(role);
    if (res.ok && res.data) {
      notify(`Demo session started: ${res.data.name}`, "success");
      router.push(getDefaultDashboardPath(role));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Standard Login Form */}
          <div className="lg:col-span-5 card-surface p-6 sm:p-8 space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] bg-blue-50 px-2.5 py-1 rounded-full mb-2">
                <Lock className="w-3.5 h-3.5" />
                {mode === "demo" ? "Mode A — Demo Portal" : "Mode B — Supabase Auth"}
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{t.nav.login}</h1>
              <p className="text-sm text-slate-600 mt-1">
                Sign in with your school account credentials.
              </p>
            </div>

            {error && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 flex items-start gap-2 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={mode === "demo" ? "teacher@demo.vidyapath.edu" : "name@school.edu.in"}
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "demo" ? "demo1234" : "Enter your password"}
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? "Signing In..." : "Sign In"}
              </button>
            </form>

            {mode === "demo" ? (
              <p className="text-xs text-slate-500 border-t border-slate-100 pt-4">
                Demo password for all sample accounts is <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono">demo1234</code>. Demo authentication is strictly for browser evaluation and is not production authentication.
              </p>
            ) : (
              <div className="text-xs text-slate-600 border-t border-slate-100 pt-4 space-y-2">
                <p>Accounts in production are provisioned by the authorized school administrator.</p>
                <Link href="/setup" className="inline-block font-semibold text-[#1E3A8A] hover:underline">
                  First-Time Administrator Setup →
                </Link>
              </div>
            )}
          </div>

          {/* One-Click Demo Access (strictly hidden in Production Mode) */}
          {mode === "demo" ? (
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Evaluator Quick-Switch — Four Role Portals
              </h2>
              <p className="text-sm text-slate-600">
                Launch any role immediately in Demo Mode. All changes persist in your browser&apos;s local storage so you can mark attendance as Teacher and immediately inspect it as Parent or Student.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {(["admin", "teacher", "student", "parent"] as UserRole[]).map((role) => {
                const meta = ROLE_META[role];
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleDemoLogin(role)}
                    className="card-surface p-5 text-left hover:border-[#1E3A8A] hover:shadow-md transition-all group flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`p-2 rounded-lg border ${meta.accent}`}>{meta.icon}</span>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1E3A8A] group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <h3 className="font-bold text-slate-900">{t.roles[role]}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{meta.desc}</p>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-100">
                      {meta.email}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-slate-500 pt-1">
              Want to verify a certificate without logging in?{" "}
              <Link href="/verify/VP-2025-00101" className="text-[#1E3A8A] font-semibold hover:underline">
                Try Public QR Verification (VP-2025-00101) →
              </Link>
            </div>
          </div>
          ) : (
            <div className="lg:col-span-7 card-surface p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Production Security &amp; Access</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                VidyaPath is running in Production Mode. Public role switching and demonstration accounts are disabled to protect student records.
              </p>
              <ul className="list-disc list-inside text-xs text-slate-600 space-y-1.5">
                <li>Teachers, students, and parents sign in with administrator-provisioned credentials.</li>
                <li>Parents can only access officially linked children enforced by database Row Level Security.</li>
                <li>Public certificate verification remains available without signing in.</li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/setup" className="btn-primary !py-2 text-xs">
                  Initial Administrator Setup
                </Link>
                <Link href="/verify" className="btn-secondary !py-2 text-xs">
                  Verify QR Certificate
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
