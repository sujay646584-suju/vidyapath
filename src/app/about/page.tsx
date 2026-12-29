"use client";

import React from "react";
import Link from "next/link";
import { Building2, Compass, GraduationCap, Heart, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";

export default function AboutPage() {
  const { locale, t } = useI18n();
  const { db } = useVidyaPath();
  const s = db.school;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-semibold">
            {t.common.demoLabel}
          </span>
          <h1 className="text-3xl font-bold text-slate-900">
            {locale === "kn" ? s.nameKn : s.name}
          </h1>
          <p className="text-slate-600">{locale === "kn" ? s.locationKn : s.location}</p>
        </div>

        <section className="card-surface p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#1E3A8A]" />
            School Introduction
          </h2>
          <p className="text-slate-700 leading-relaxed">
            {locale === "kn" ? s.introductionKn : s.introduction}
          </p>
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
            {s.establishedNote}
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-6">
          <div className="card-surface p-6 space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1E3A8A] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Mission</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {locale === "kn" ? s.missionKn : s.mission}
            </p>
          </div>
          <div className="card-surface p-6 space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Vision</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {locale === "kn" ? s.visionKn : s.vision}
            </p>
          </div>
        </section>

        <section className="card-surface p-6 sm:p-8 space-y-3 border-l-4 border-l-[#1E3A8A]">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#D97706]" />
            Student Development Philosophy
          </h2>
          <p className="text-slate-700 leading-relaxed italic">“{s.philosophy}”</p>
          <div className="pt-3 border-t border-slate-100">
            <div className="text-xs font-semibold uppercase text-slate-500">Message from Leadership</div>
            <p className="text-sm text-slate-700 mt-1">{s.principalMessage}</p>
            <div className="text-xs font-medium text-[#1E3A8A] mt-1">— {s.principalName}</div>
          </div>
        </section>

        <section className="card-surface p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#059669]" />
            Campus Facilities &amp; Grades (Editable in Admin CMS)
          </h2>
          <p className="text-sm text-slate-600">
            <strong>Configured Grades:</strong> {s.gradesOffered}. {s.gradesNote}
          </p>
          <ul className="grid sm:grid-cols-2 gap-2.5">
            {s.facilities.map((fac, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700"
              >
                <span className="w-2 h-2 rounded-full bg-[#1E3A8A]" />
                {fac}
              </li>
            ))}
          </ul>
          <div className="pt-2">
            <Link href="/login" className="btn-primary">
              Edit in Administrator CMS →
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
