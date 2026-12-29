"use client";

import React, { useMemo, useState } from "react";
import { Calendar as CalendarIcon, List, LayoutGrid } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { formatIndianDate } from "@/lib/utils";

const TYPE_STYLES: Record<string, string> = {
  exam: "bg-rose-100 text-rose-800",
  holiday: "bg-slate-100 text-slate-700",
  activity: "bg-blue-100 text-[#1E3A8A]",
  sports: "bg-emerald-100 text-emerald-800",
  cultural: "bg-amber-100 text-amber-800",
  parent_meeting: "bg-indigo-100 text-indigo-800",
};

export default function CalendarPage() {
  const { db } = useVidyaPath();
  const [view, setView] = useState<"list" | "month">("list");
  const [typeFilter, setTypeFilter] = useState("all");

  const events = useMemo(
    () =>
      db.calendarEvents
        .filter((e) => e.isPublic)
        .filter((e) => (typeFilter === "all" ? true : e.type === typeFilter))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [db.calendarEvents, typeFilter]
  );

  const groupedByMonth = useMemo(() => {
    const map = new Map<string, typeof events>();
    for (const ev of events) {
      const monthKey = ev.date.slice(0, 7);
      const list = map.get(monthKey) ?? [];
      list.push(ev);
      map.set(monthKey, list);
    }
    return Array.from(map.entries());
  }, [events]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2.5">
              <CalendarIcon className="w-7 h-7 text-[#1E3A8A]" />
              Academic Calendar ({db.school.currentAcademicYear})
            </h1>
            <p className="text-slate-600 mt-1">
              Editable schedule of examinations, holidays, sports, cultural programmes, and parent meetings.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-field !w-auto"
              aria-label="Filter calendar event type"
            >
              <option value="all">All Event Types</option>
              <option value="exam">Examinations</option>
              <option value="parent_meeting">Parent Meetings</option>
              <option value="activity">School Activities</option>
              <option value="sports">Sports</option>
              <option value="cultural">Cultural</option>
              <option value="holiday">Holidays</option>
            </select>
            <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setView("list")}
                className={`p-2 rounded-md ${view === "list" ? "bg-[#1E3A8A] text-white" : "text-slate-600"}`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setView("month")}
                className={`p-2 rounded-md ${view === "month" ? "bg-[#1E3A8A] text-white" : "text-slate-600"}`}
                aria-label="Month grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {view === "list" ? (
          <div className="card-surface divide-y divide-slate-100">
            {events.map((ev) => (
              <div key={ev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-blue-50 border border-blue-100 px-3 py-2 text-center min-w-[78px]">
                    <div className="text-xs font-bold text-[#1E3A8A]">
                      {formatIndianDate(ev.date).split(" ")[1]}
                    </div>
                    <div className="text-lg font-bold text-slate-900">
                      {formatIndianDate(ev.date).split(" ")[0]}
                    </div>
                  </div>
                  <div>
                    <span
                      className={`inline-block text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full mb-1 ${
                        TYPE_STYLES[ev.type] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {ev.type.replace("_", " ")}
                    </span>
                    <h2 className="font-bold text-slate-900">{ev.title}</h2>
                    <p className="text-sm text-slate-600 mt-0.5">{ev.description}</p>
                  </div>
                </div>
                <div className="text-xs text-slate-500 shrink-0">
                  {formatIndianDate(ev.date)}
                  {ev.endDate ? ` – ${formatIndianDate(ev.endDate)}` : ""}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {groupedByMonth.map(([monthKey, monthEvents]) => (
              <div key={monthKey} className="card-surface p-5 space-y-3">
                <h2 className="font-bold text-[#1E3A8A] border-b border-slate-100 pb-2">
                  {monthKey}
                </h2>
                <div className="space-y-3">
                  {monthEvents.map((ev) => (
                    <div key={ev.id} className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-700">{formatIndianDate(ev.date)}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                            TYPE_STYLES[ev.type] || "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {ev.type.replace("_", " ")}
                        </span>
                      </div>
                      <div className="font-semibold text-sm text-slate-900">{ev.title}</div>
                      <p className="text-xs text-slate-600 mt-0.5">{ev.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
