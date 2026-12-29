"use client";

import React, { useMemo } from "react";
import { Award, Compass, HeartHandshake, Sparkles, Trophy } from "lucide-react";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { formatIndianDate } from "@/lib/utils";

interface TimelineItem {
  id: string;
  date: string;
  academicYear: string;
  kind: "certificate" | "participation" | "mentor" | "goal" | "interest";
  title: string;
  subtitle: string;
  badge: string;
}

export function StudentDevelopmentTimeline({ studentId }: { studentId: string }) {
  const { db } = useVidyaPath();

  const items = useMemo<TimelineItem[]>(() => {
    const list: TimelineItem[] = [];

    for (const c of db.certificates.filter((x) => x.studentId === studentId)) {
      list.push({
        id: `c-${c.id}`,
        date: c.issueDate,
        academicYear: c.academicYear,
        kind: "certificate",
        title: c.title,
        subtitle: `${c.award} • ${c.eventName} (${c.verificationCode})`,
        badge: `${c.competitionLevel || "School"} Certificate`,
      });
    }

    for (const p of db.participations.filter((x) => x.studentId === studentId)) {
      list.push({
        id: `p-${p.id}`,
        date: p.date,
        academicYear: p.academicYear,
        kind: "participation",
        title: p.title,
        subtitle: p.recognition || "Participated",
        badge: p.isPratibhaKaranji
          ? `Pratibha Karanji • ${p.competitionLevel || "School"}`
          : `${p.category} • ${p.competitionLevel || "School"}`,
      });
    }

    for (const m of db.mentorCheckins.filter(
      (x) => x.studentId === studentId && x.shareSummaryWithParent
    )) {
      list.push({
        id: `m-${m.id}`,
        date: m.date,
        academicYear: m.academicYear,
        kind: "mentor",
        title: `Mentor Feedback: ${m.exploredAreas.join(", ")}`,
        subtitle: `${m.observation} Next: ${m.recommendedOpportunity}`,
        badge: "Mentor Guidance",
      });
    }

    for (const g of db.studentGoals.filter((x) => x.studentId === studentId)) {
      list.push({
        id: `g-${g.id}`,
        date: g.createdAt,
        academicYear: g.academicYear,
        kind: "goal",
        title: `Personal Goal: ${g.title}`,
        subtitle: g.studentReflection || `Domain: ${g.domain}`,
        badge: g.status === "achieved" ? "Goal Achieved" : "Goal In Progress",
      });
    }

    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [db, studentId]);

  const iconFor = (kind: TimelineItem["kind"]) => {
    switch (kind) {
      case "certificate":
        return <Trophy className="w-4 h-4 text-[#D97706]" />;
      case "participation":
        return <Award className="w-4 h-4 text-[#1E3A8A]" />;
      case "mentor":
        return <HeartHandshake className="w-4 h-4 text-[#059669]" />;
      case "goal":
        return <Sparkles className="w-4 h-4 text-indigo-600" />;
      default:
        return <Compass className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Student Development Journey (Multi-Year Chronological Timeline)
        </h2>
        <p className="text-xs text-slate-500">
          Every activity, Pratibha Karanji stage, certificate, goal, and approved mentor guidance connected across academic years.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Start exploring interests or participating in school activities to build your development timeline!
        </div>
      ) : (
        <div className="relative border-l-2 border-blue-200 ml-3 pl-6 space-y-5">
          {items.map((item) => (
            <div key={item.id} className="relative card-surface p-4 sm:p-5">
              <span className="absolute -left-[33px] top-5 w-4 h-4 rounded-full bg-white border-2 border-[#1E3A8A]" />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                <div className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A8A]">
                  {iconFor(item.kind)}
                  <span>{item.badge}</span>
                </div>
                <div className="text-slate-500 font-mono">
                  {item.academicYear} • {formatIndianDate(item.date)}
                </div>
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.subtitle}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
