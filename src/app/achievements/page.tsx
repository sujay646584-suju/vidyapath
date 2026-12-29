"use client";

import React, { useMemo, useState } from "react";
import { Award, Filter, Medal, Search, ShieldAlert, Trophy } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";

export default function AchievementsPage() {
  const { t } = useI18n();
  const { db } = useVidyaPath();

  const [yearFilter, setYearFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [query, setQuery] = useState("");

  const publicRecords = useMemo(
    () => db.achievements.filter((a) => a.isPublicApproved),
    [db.achievements]
  );

  const years = useMemo(
    () => Array.from(new Set(publicRecords.map((a) => a.academicYear))).sort().reverse(),
    [publicRecords]
  );
  const categories = useMemo(
    () => Array.from(new Set(publicRecords.map((a) => a.category))),
    [publicRecords]
  );
  const levels = ["School", "Cluster", "Taluk", "District", "State", "National"];

  const filtered = useMemo(() => {
    return publicRecords
      .filter((a) => (yearFilter === "all" ? true : a.academicYear === yearFilter))
      .filter((a) => (categoryFilter === "all" ? true : a.category === categoryFilter))
      .filter((a) => (levelFilter === "all" ? true : a.competitionLevel === levelFilter))
      .filter((a) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.award.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.academicYear.localeCompare(a.academicYear));
  }, [publicRecords, yearFilter, categoryFilter, levelFilter, query]);

  const pratibhaCount = publicRecords.filter((a) => a.category === "Pratibha Karanji").length;
  const districtPlusCount = publicRecords.filter((a) =>
    ["District", "State", "National"].includes(a.competitionLevel)
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-semibold text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{t.common.demoLabel}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Trophy className="w-8 h-8 text-[#D97706]" />
            Ten-Year School Hall of Fame (2016–17 to 2025–26)
          </h1>
          <p className="text-slate-600 max-w-3xl">
            A decade-spanning institutional archive celebrating Pratibha Karanji, Sports, Science Exhibitions, Arts, and Academic milestones across School, Cluster, Taluk, District, and State stages.
          </p>
        </div>

        {/* Computed Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">Archived Records</div>
            <div className="text-2xl font-bold text-[#1E3A8A] mt-1">{publicRecords.length}</div>
          </div>
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">Academic Years Covered</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{years.length}</div>
          </div>
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">Pratibha Karanji Entries</div>
            <div className="text-2xl font-bold text-[#D97706] mt-1">{pratibhaCount}</div>
          </div>
          <div className="card-surface p-4">
            <div className="text-xs text-slate-500">District+ Level</div>
            <div className="text-2xl font-bold text-[#059669] mt-1">{districtPlusCount}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="card-surface p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.search}
              className="input-field pl-9"
            />
          </div>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="input-field"
            aria-label="Filter by academic year"
          >
            <option value="all">{t.common.allYears}</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-field"
            aria-label="Filter by category"
          >
            <option value="all">{t.common.allCategories}</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="input-field"
            aria-label="Filter by competition level"
          >
            <option value="all">{t.common.allLevels}</option>
            {levels.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {/* Visual Timeline */}
        {filtered.length === 0 ? (
          <div className="card-surface p-10 text-center text-slate-500 space-y-1">
            <Filter className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="font-medium text-slate-700">
              {publicRecords.length === 0
                ? "School achievements will appear here after administrator verification."
                : t.common.noRecords}
            </p>
          </div>
        ) : (
          <div className="relative border-l-2 border-blue-200 ml-3 sm:ml-6 space-y-6 pl-6 sm:pl-8">
            {filtered.map((ach) => (
              <article key={ach.id} className="relative card-surface p-5 sm:p-6">
                <span className="absolute -left-[35px] sm:-left-[43px] top-6 w-4 h-4 rounded-full bg-[#1E3A8A] ring-4 ring-blue-50" />
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#1E3A8A] text-white text-xs font-bold px-2.5 py-1">
                      {ach.academicYear}
                    </span>
                    <span className="rounded-md bg-blue-50 text-[#1E3A8A] text-xs font-semibold px-2.5 py-1">
                      {ach.category}
                    </span>
                    <span className="rounded-md bg-amber-100 text-amber-900 text-xs font-semibold px-2.5 py-1">
                      {ach.competitionLevel} Level
                    </span>
                  </div>
                  <span className="text-xs font-medium text-amber-700">
                    {ach.isVerified ? "Verified School Record" : "Demonstration Record"}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900">{ach.title}</h2>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{ach.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                      <Medal className="w-4 h-4" />
                      {ach.award}
                    </span>
                    <span className="text-slate-500">{ach.participantsSummary}</span>
                  </div>
                  {ach.journeyStage && (
                    <span className="inline-flex items-center gap-1 text-[#1E3A8A] font-medium bg-blue-50 px-2.5 py-1 rounded-full">
                      <Award className="w-3.5 h-3.5" />
                      Journey: {ach.journeyStage}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
