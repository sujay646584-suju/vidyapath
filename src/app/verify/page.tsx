"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";

export default function VerifyIndexPage() {
  const router = useRouter();
  const { db } = useVidyaPath();
  const [code, setCode] = useState("VP-2025-00101");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) {
      router.push(`/verify/${encodeURIComponent(code.trim())}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full space-y-6">
        <div className="card-surface p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">QR Certificate Verification</h1>
              <p className="text-sm text-slate-600">
                Verify authenticity of a VidyaPath-issued school certificate.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter code (e.g. VP-2025-00101)"
              className="input-field font-mono"
              required
            />
            <button type="submit" className="btn-primary shrink-0">
              <Search className="w-4 h-4" />
              Verify
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
              Sample Demonstration Certificate Codes
            </div>
            <div className="flex flex-wrap gap-2">
              {db.certificates.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => router.push(`/verify/${c.verificationCode}`)}
                  className="text-xs font-mono bg-slate-100 hover:bg-blue-50 hover:text-[#1E3A8A] px-2.5 py-1.5 rounded-md border border-slate-200"
                >
                  {c.verificationCode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
