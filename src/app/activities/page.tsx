"use client";

import React, { useState } from "react";
import { Calendar, MapPin, Sparkles, Users } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { formatIndianDate } from "@/lib/utils";

export default function ActivitiesPage() {
  const { db } = useVidyaPath();
  const [cat, setCat] = useState("all");

  const publicActivities = db.activities.filter((a) => a.isPublic);
  const categories = Array.from(new Set(publicActivities.map((a) => a.category)));
  const shown =
    cat === "all" ? publicActivities : publicActivities.filter((a) => a.category === cat);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#059669]">
              <Sparkles className="w-3.5 h-3.5" /> Beyond the Classroom Programme
            </span>
            <h1 className="text-3xl font-bold text-slate-900 mt-1">School Activities &amp; Clubs</h1>
            <p className="text-slate-600 mt-1.5 max-w-2xl">
              Practical science workshops, Pratibha Karanji cultural showcases, sports mornings, and environmental initiatives.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCat("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                cat === "all"
                  ? "bg-[#1E3A8A] text-white border-[#1E3A8A]"
                  : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              All ({publicActivities.length})
            </button>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  cat === c
                    ? "bg-[#1E3A8A] text-white border-[#1E3A8A]"
                    : "bg-white text-slate-700 border-slate-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {shown.map((act) => (
            <article key={act.id} className="card-surface p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-[#1E3A8A] bg-blue-50 px-2.5 py-1 rounded-md">
                    {act.category}
                  </span>
                  {act.isBeyondClassroom && (
                    <span className="text-xs font-medium text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                      Beyond the Classroom
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-900">{act.title}</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{act.description}</p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatIndianDate(act.date)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {act.location}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <Users className="w-3.5 h-3.5" />
                  {act.participantStudentIds.length} students participated (Demo)
                </span>
              </div>
            </article>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
