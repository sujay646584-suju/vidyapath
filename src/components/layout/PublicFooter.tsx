"use client";

import React from "react";
import Link from "next/link";
import { VidyaPathLogo } from "@/components/brand/VidyaPathLogo";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";

export function PublicFooter() {
  const { locale, t } = useI18n();
  const { db } = useVidyaPath();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <VidyaPathLogo variant="dark" showTagline />
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            {locale === "kn" ? db.school.nameKn : db.school.name} —{" "}
            {locale === "kn" ? db.school.locationKn : db.school.location}.
          </p>
          <p className="text-xs text-amber-300/90 bg-amber-950/50 border border-amber-800/60 rounded-lg px-3 py-2 max-w-md">
            {t.common.demoLabel}. Proposed demonstration school; institutional records are configurable and subject to official verification.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">School Portal</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">{t.nav.about}</Link></li>
            <li><Link href="/academics" className="hover:text-white">{t.nav.academics}</Link></li>
            <li><Link href="/achievements" className="hover:text-white">{t.nav.achievements}</Link></li>
            <li><Link href="/activities" className="hover:text-white">{t.nav.activities}</Link></li>
            <li><Link href="/calendar" className="hover:text-white">{t.nav.calendar}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Quick Access</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/login" className="hover:text-white">{t.nav.login}</Link></li>
            <li><Link href="/verify" className="hover:text-white">{t.nav.verifyCert}</Link></li>
            <li><Link href="/contact" className="hover:text-white">{t.nav.contact}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-500">
        VidyaPath • School Management &amp; Student Discovery Platform • Asia/Kolkata (IST)
      </div>
    </footer>
  );
}
