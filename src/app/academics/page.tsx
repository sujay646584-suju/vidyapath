"use client";

import React from "react";
import { BookOpen, Clock, Layers, Sparkles } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";

export default function AcademicsPage() {
  const { locale } = useI18n();
  const { db } = useVidyaPath();

  const enabledClasses = db.classes.filter((c) => c.isEnabled);
  const mondaySample = db.timetable
    .filter((t) => t.classId === "cls-7" && t.sectionId === "sec-7a" && t.dayOfWeek === "Monday")
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            {locale === "kn" ? "ಶೈಕ್ಷಣಿಕ ಮತ್ತು ತರಗತಿಯ ಹೊರಗಿನ ಕಲಿಕೆ" : "Academics & Beyond the Classroom"}
          </h1>
          <p className="text-slate-600 mt-2 max-w-3xl">
            VidyaPath supports configurable grade levels (1–10), bilingual subjects, and flexible 30/40/45-minute timetables that integrate daily enrichment activities.
          </p>
        </div>

        {/* Grades */}
        <section className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#1E3A8A]" />
            Active Configured Grades ({enabledClasses.length} of {db.classes.length} enabled)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {db.classes.map((cls) => (
              <div
                key={cls.id}
                className={`rounded-lg border p-3 text-center ${
                  cls.isEnabled
                    ? "border-blue-200 bg-blue-50/60 text-[#1E3A8A]"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                <div className="font-bold text-sm">{locale === "kn" ? cls.nameKn : cls.name}</div>
                <div className="text-[11px] mt-0.5">
                  {cls.isEnabled ? "Active" : "Optional (Disabled)"}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Subjects */}
        <section className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#059669]" />
            Subjects &amp; Enrichment Domains
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {db.subjects.map((sub) => (
              <div key={sub.id} className="rounded-lg border border-slate-200 p-3.5 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900 text-sm">
                    {locale === "kn" ? sub.nameKn : sub.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {sub.name} • {sub.nameKn}
                  </div>
                </div>
                <span className="text-xs font-mono uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                  {sub.code}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Beyond the Classroom 30-min Timetable Demonstration */}
        <section className="card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#D97706]" />
                Configurable Short-Period Timetable (30-Min Concept — Demo)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Example Monday schedule for Class 7A demonstrating 30-minute academic periods paired with a dedicated Beyond the Classroom enrichment period. Fully configurable by Admin (30, 40, or 45 minutes).
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Beyond the Classroom
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-y border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2.5 px-4">Time</th>
                  <th className="py-2.5 px-4">Duration</th>
                  <th className="py-2.5 px-4">Session / Subject</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mondaySample.map((slot) => (
                  <tr
                    key={slot.id}
                    className={slot.slotType === "enrichment" ? "bg-amber-50/70" : ""}
                  >
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-700">
                      {slot.startTime} – {slot.endTime}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{slot.durationMinutes} min</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{slot.title}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                          slot.slotType === "enrichment"
                            ? "bg-amber-100 text-amber-800"
                            : slot.slotType === "break"
                            ? "bg-slate-100 text-slate-600"
                            : slot.slotType === "assembly"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-blue-100 text-[#1E3A8A]"
                        }`}
                      >
                        {slot.slotType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{slot.location || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
