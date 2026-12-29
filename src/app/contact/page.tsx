"use client";

import React from "react";
import { Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";

export default function ContactPage() {
  const { locale } = useI18n();
  const { db } = useVidyaPath();
  const s = db.school;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            {locale === "kn" ? "ಶಾಲಾ ಸಂಪರ್ಕ ಮಾಹಿತಿ" : "Contact School Office"}
          </h1>
          <p className="text-slate-600 mt-1">
            {locale === "kn" ? s.nameKn : s.name}
          </p>
        </div>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm text-amber-900">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Demonstration Notice:</strong> {s.contactNote} No real telephone numbers, personal emails, or unverified GPS coordinates are published in demonstration mode.
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="card-surface p-6 space-y-2">
            <MapPin className="w-6 h-6 text-[#1E3A8A]" />
            <h2 className="font-bold text-slate-900">School Location</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{s.contactAddress}</p>
          </div>
          <div className="card-surface p-6 space-y-2">
            <Mail className="w-6 h-6 text-[#059669]" />
            <h2 className="font-bold text-slate-900">Official Email</h2>
            <p className="text-sm text-slate-600 font-mono break-all">{s.contactEmailPlaceholder}</p>
            <p className="text-xs text-slate-400">Editable in Admin CMS → Settings</p>
          </div>
          <div className="card-surface p-6 space-y-2">
            <Phone className="w-6 h-6 text-[#D97706]" />
            <h2 className="font-bold text-slate-900">Office Telephone</h2>
            <p className="text-sm text-slate-600">{s.contactPhonePlaceholder}</p>
            <p className="text-xs text-slate-400">Editable in Admin CMS → Settings</p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
