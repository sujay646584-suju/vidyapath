"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Compass,
  GraduationCap,
  HeartHandshake,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { formatIndianDate } from "@/lib/utils";

export default function HomePage() {
  const { locale, t } = useI18n();
  const { db } = useVidyaPath();

  const publicAnnouncements = db.announcements
    .filter((a) => a.audience === "public" || a.audience === "all")
    .slice(0, 3);
  const upcomingEvents = db.calendarEvents.filter((e) => e.isPublic).slice(0, 4);
  const publicAchievements = db.achievements.filter((a) => a.isPublicApproved).slice(0, 4);
  const publicActivities = db.activities.filter((a) => a.isPublic).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-[#1E3A8A] via-[#1E3A8A] to-[#172554] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-800/70 border border-blue-700 px-3.5 py-1.5 text-xs font-medium text-blue-100">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.home.heroBadge}</span>
              </div>

              <div className="space-y-2">
                <p className="text-amber-300 font-semibold text-sm tracking-wide uppercase">
                  {locale === "kn" ? db.school.nameKn : db.school.name}
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                  {t.home.heroTitle}
                </h1>
              </div>

              <p className="text-base sm:text-lg text-blue-100 leading-relaxed max-w-2xl">
                {t.home.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-5 py-3 text-sm shadow-sm transition-colors"
                >
                  <span>{t.home.explorePortal}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/achievements"
                  className="inline-flex items-center gap-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium px-5 py-3 text-sm transition-colors"
                >
                  <Award className="w-4 h-4 text-amber-300" />
                  <span>{t.home.viewAchievements}</span>
                </Link>
                <Link
                  href="/verify"
                  className="inline-flex items-center gap-2 rounded-lg text-blue-200 hover:text-white font-medium px-3 py-3 text-sm"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t.home.verifyCertificate}</span>
                </Link>
              </div>
            </div>

            {/* Right-side Dual Pillar Visual Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                    Unified Platform Architecture
                  </span>
                  <span className="text-xs rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 px-2.5 py-0.5">
                    {db.school.currentAcademicYear}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <div className="text-2xl font-bold text-white">{db.students.length}</div>
                    <div className="text-xs text-blue-200 mt-0.5">Demo Students Enrolled</div>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <div className="text-2xl font-bold text-amber-300">{db.achievements.length}</div>
                    <div className="text-xs text-blue-200 mt-0.5">10-Yr Archive Records</div>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <div className="text-2xl font-bold text-emerald-300">{db.certificates.length}</div>
                    <div className="text-xs text-blue-200 mt-0.5">QR-Verifiable Certs</div>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <div className="text-2xl font-bold text-white">EN / ಕ</div>
                    <div className="text-xs text-blue-200 mt-0.5">Bilingual Interface</div>
                  </div>
                </div>

                <p className="text-[11px] text-blue-200/90 leading-relaxed">
                  Counts above are computed live from the active data mode ({t.common.demoLabel}).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Central Philosophy Band */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
          <div className="card-surface p-6 sm:p-8 border-l-4 border-l-[#D97706]">
            <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
              <div className="space-y-2 max-w-4xl">
                <div className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                  {t.home.philosophyTitle}
                </div>
                <blockquote className="text-base sm:text-lg font-medium text-slate-800 leading-relaxed">
                  “{t.home.philosophyQuote}”
                </blockquote>
              </div>
              <Link href="/about" className="btn-secondary shrink-0">
                {t.nav.about} →
              </Link>
            </div>
          </div>
        </section>

        {/* Two Connected Problems Solved */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="card-surface p-5 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#1E3A8A] flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h2 className="font-semibold text-slate-900">Simple Daily School ERP</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                One-tap subject-wise attendance, duplicate prevention, low-data study packs, marks, and parent visibility.
              </p>
            </div>

            <div className="card-surface p-5 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="font-semibold text-slate-900">Interest Explorer &amp; Portfolio</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Students explore 12 domains — from Science and Sports to Arts and Pratibha Karanji — building a multi-year journey.
              </p>
            </div>

            <div className="card-surface p-5 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h2 className="font-semibold text-slate-900">30-Second Teacher Mentorship</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Lightweight structured check-ins and opportunity recommendations without heavy paperwork or clinical labels.
              </p>
            </div>

            <div className="card-surface p-5 space-y-2.5">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h2 className="font-semibold text-slate-900">Beyond the Classroom</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Configurable 30/40/45-minute timetables dedicating structured time to enrichment, clubs, and Pratibha Karanji.
              </p>
            </div>
          </div>
        </section>

        {/* Announcements & Upcoming Calendar */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#1E3A8A]" />
                {t.home.latestAnnouncements}
              </h2>
            </div>
            <div className="space-y-3">
              {publicAnnouncements.map((ann) => (
                <article key={ann.id} className="card-surface p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                    <span className="font-medium text-[#1E3A8A]">{ann.publishedBy}</span>
                    <span>{formatIndianDate(ann.publishedAt)}</span>
                  </div>
                  <h3 className="font-semibold text-slate-900">{ann.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{ann.body}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#059669]" />
                {t.home.upcomingEvents}
              </h2>
              <Link href="/calendar" className="text-sm font-medium text-[#1E3A8A] hover:underline">
                Full Calendar →
              </Link>
            </div>
            <div className="card-surface divide-y divide-slate-100">
              {upcomingEvents.map((ev) => (
                <div key={ev.id} className="p-4 flex items-start gap-3.5">
                  <div className="rounded-lg bg-blue-50 border border-blue-100 px-2.5 py-1.5 text-center shrink-0 min-w-[64px]">
                    <div className="text-[11px] font-bold uppercase text-[#1E3A8A]">
                      {formatIndianDate(ev.date).split(" ")[1]}
                    </div>
                    <div className="text-base font-bold text-slate-900">
                      {formatIndianDate(ev.date).split(" ")[0]}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-slate-900">{ev.title}</h3>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{ev.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10-Year Achievements & Activities Preview */}
        <section className="bg-white border-y border-slate-200 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#D97706] mb-1">
                  2016–17 to 2025–26 • {t.common.demoLabel}
                </span>
                <h2 className="text-2xl font-bold text-slate-900">
                  {t.home.recentAchievements}
                </h2>
              </div>
              <Link href="/achievements" className="btn-secondary">
                Explore 10-Year Hall of Fame →
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {publicAchievements.map((ach) => (
                <div key={ach.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#1E3A8A] bg-blue-100 px-2 py-0.5 rounded">
                        {ach.academicYear}
                      </span>
                      <span className="text-xs font-medium text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                        {ach.competitionLevel}
                      </span>
                    </div>
                    <h3 className="font-semibold text-slate-900 text-sm">{ach.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{ach.description}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#059669]">{ach.award}</span>
                    <span className="text-slate-400">Demo Record</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Beyond the Classroom Preview */}
            <div className="pt-6 border-t border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#1E3A8A]" />
                  {t.home.beyondClassroom}
                </h3>
                <Link href="/activities" className="text-sm font-medium text-[#1E3A8A] hover:underline">
                  View All Activities →
                </Link>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {publicActivities.map((act) => (
                  <div key={act.id} className="card-surface p-5">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#1E3A8A]">{act.category}</span>
                      <span>{formatIndianDate(act.date)}</span>
                    </div>
                    <h4 className="font-semibold text-slate-900">{act.title}</h4>
                    <p className="text-sm text-slate-600 mt-1.5">{act.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
