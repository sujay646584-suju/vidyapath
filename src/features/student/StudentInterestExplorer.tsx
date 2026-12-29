"use client";

import React, { useState } from "react";
import { CheckCircle2, Compass, Plus, Sparkles, Target } from "lucide-react";
import type { InterestDomain } from "@/types/domain";
import { INTEREST_DOMAINS } from "@/lib/repositories/seedData";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { useToast } from "@/components/ui/ToastProvider";

export function StudentInterestExplorer({ studentId }: { studentId: string }) {
  const { db, upsertStudentInterest, addStudentGoal, toggleGoalStatus } = useVidyaPath();
  const { notify } = useToast();

  const [activeDomain, setActiveDomain] = useState<InterestDomain | null>(null);
  const [reflectionDraft, setReflectionDraft] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalDomain, setGoalDomain] = useState<InterestDomain | "Academics">("Science");

  const myInterests = db.studentInterests.filter((i) => i.studentId === studentId);
  const myGoals = db.studentGoals.filter((g) => g.studentId === studentId);

  const handleSetStatus = (domain: InterestDomain, status: "exploring" | "active" | "tried") => {
    upsertStudentInterest(studentId, domain, status, reflectionDraft || undefined);
    notify(`Updated '${domain}' in your Interest Passport (${status}).`, "success");
    setReflectionDraft("");
    setActiveDomain(null);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addStudentGoal({
      studentId,
      academicYear: db.school.currentAcademicYear,
      title: goalTitle.trim(),
      domain: goalDomain,
      status: "in_progress",
    });
    notify("Personal goal added to your journey!", "success");
    setGoalTitle("");
  };

  return (
    <div className="space-y-6">
      {/* Positive Banner */}
      <div className="rounded-xl bg-gradient-to-r from-[#1E3A8A] to-blue-700 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <Compass className="w-4 h-4" /> Interest Exploration Passport
          </div>
          <h2 className="text-xl font-bold">Discover What Sparks Your Curiosity</h2>
          <p className="text-xs text-blue-100 max-w-2xl">
            Every skill starts with trying something new. There are no grades or rankings here — explore any field, record what you enjoyed, and update your interests anytime!
          </p>
        </div>
        <div className="rounded-xl bg-white/15 px-4 py-2.5 text-center shrink-0">
          <div className="text-2xl font-bold text-amber-300">{myInterests.length} / 12</div>
          <div className="text-[11px] text-blue-100">Domains Explored</div>
        </div>
      </div>

      {/* 12-Domain Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {INTEREST_DOMAINS.map((domain) => {
          const entry = myInterests.find((i) => i.domain === domain);
          const isEditing = activeDomain === domain;
          return (
            <div
              key={domain}
              className={`card-surface p-4 flex flex-col justify-between gap-3 transition-all ${
                entry ? "border-blue-300 bg-blue-50/30" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-bold text-slate-900 text-sm">{domain}</h3>
                  {entry && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#1E3A8A] text-white">
                      {entry.status}
                    </span>
                  )}
                </div>
                {entry?.reflection && (
                  <p className="text-xs text-slate-600 mt-1.5 italic">“{entry.reflection}”</p>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <input
                    value={reflectionDraft}
                    onChange={(e) => setReflectionDraft(e.target.value)}
                    placeholder="What did you enjoy?"
                    className="input-field !py-1.5 text-xs"
                  />
                  <div className="grid grid-cols-3 gap-1">
                    {(["exploring", "active", "tried"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleSetStatus(domain, st)}
                        className="rounded-md bg-[#1E3A8A] text-white text-[10px] font-semibold py-1.5 capitalize hover:bg-blue-800"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveDomain(domain);
                    setReflectionDraft(entry?.reflection ?? "");
                  }}
                  className="text-xs font-semibold text-[#1E3A8A] hover:underline text-left pt-1"
                >
                  {entry ? "Update Interest / Reflection →" : "+ Express Interest"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Personal Goals */}
      <div className="card-surface p-5 space-y-4">
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <Target className="w-5 h-5 text-[#059669]" />
          My Personal Learning &amp; Discovery Goals
        </h3>

        <form onSubmit={handleAddGoal} className="grid sm:grid-cols-12 gap-3">
          <input
            required
            value={goalTitle}
            onChange={(e) => setGoalTitle(e.target.value)}
            placeholder="e.g. Practice a folk song for Pratibha Karanji or build a science model"
            className="input-field sm:col-span-7"
          />
          <select
            value={goalDomain}
            onChange={(e) => setGoalDomain(e.target.value as InterestDomain | "Academics")}
            className="input-field sm:col-span-3"
          >
            <option value="Academics">Academics</option>
            {INTEREST_DOMAINS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <button type="submit" className="btn-success sm:col-span-2">
            <Plus className="w-4 h-4" /> Add Goal
          </button>
        </form>

        <div className="space-y-2">
          {myGoals.map((goal) => (
            <div
              key={goal.id}
              className="rounded-lg border border-slate-200 p-3.5 flex items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                    {goal.domain}
                  </span>
                  <span
                    className={`font-semibold text-sm ${
                      goal.status === "achieved" ? "line-through text-slate-400" : "text-slate-900"
                    }`}
                  >
                    {goal.title}
                  </span>
                </div>
                {goal.studentReflection && (
                  <p className="text-xs text-slate-500 mt-1">{goal.studentReflection}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => toggleGoalStatus(goal.id)}
                className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border shrink-0 ${
                  goal.status === "achieved"
                    ? "bg-emerald-50 text-[#059669] border-emerald-200"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-emerald-50"
                }`}
              >
                {goal.status === "achieved" ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Achieved
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Mark Achieved
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
