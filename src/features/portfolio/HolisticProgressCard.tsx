"use client";

import React from "react";
import { Award, Printer, Sparkles } from "lucide-react";
import type { Student } from "@/types/domain";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import {
  calculateAttendanceSummary,
  calculateMarksAggregate,
} from "@/lib/repositories/businessLogic";
import { formatIndianDate, formatPercentage } from "@/lib/utils";

export function HolisticProgressCard({ student }: { student: Student }) {
  const { db } = useVidyaPath();

  const cls = db.classes.find((c) => c.id === student.classId);
  const sec = db.sections.find((s) => s.id === student.sectionId);
  const mentor = db.teachers.find((t) => t.id === student.mentorId);

  const att = calculateAttendanceSummary(
    db.attendanceRecords.filter((r) => r.studentId === student.id)
  );
  const marks = db.examMarks.filter((m) => m.studentId === student.id);
  const marksAgg = calculateMarksAggregate(marks);
  const interests = db.studentInterests.filter((i) => i.studentId === student.id);
  const goals = db.studentGoals.filter((g) => g.studentId === student.id);
  const parts = db.participations.filter((p) => p.studentId === student.id);
  const certs = db.certificates.filter((c) => c.studentId === student.id);
  // STRICT PRIVACY: Only shared mentor summaries are shown on student/parent report
  const sharedCheckins = db.mentorCheckins.filter(
    (m) => m.studentId === student.id && m.shareSummaryWithParent
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h2 className="font-bold text-slate-900">
            Holistic Progress Card &amp; Annual Student Portfolio
          </h2>
          <p className="text-xs text-slate-500">
            NEP 2020-inspired holistic progress summary (demonstration format; not an official government-certified document).
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className="btn-primary !py-2">
          <Printer className="w-4 h-4" /> Print / Save as PDF
        </button>
      </div>

      <div className="card-surface p-6 sm:p-8 space-y-6 bg-white print:shadow-none print:border-slate-300">
        {/* Report Header */}
        <div className="border-b-2 border-[#1E3A8A] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              VidyaPath • Holistic Student Progress Card
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5">{db.school.name}</h1>
            <p className="text-xs text-slate-500">{db.school.location}</p>
          </div>
          <div className="text-xs sm:text-right text-slate-600">
            <div><strong>Academic Year:</strong> {student.academicYear}</div>
            <div><strong>Admission #:</strong> {student.admissionNumber}</div>
            <div><strong>Class:</strong> {cls?.name} — Section {sec?.name}</div>
          </div>
        </div>

        {/* Student Profile Summary */}
        <div className="grid sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-slate-500 block">Student Name</span>
            <strong className="text-slate-900 text-sm">{student.name}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">Mentor Teacher</span>
            <strong className="text-slate-900">{mentor?.name ?? "Assigned Faculty"}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">Recorded Attendance</span>
            <strong className="text-[#059669] text-sm">
              {att.percentage !== null ? `${att.percentage}% (${att.present}/${att.totalRecorded})` : "No sessions"}
            </strong>
          </div>
          <div>
            <span className="text-slate-500 block">Academic Aggregate</span>
            <strong className="text-[#1E3A8A] text-sm">
              {marksAgg.percentage !== null ? `${marksAgg.percentage}%` : "Pending"}
            </strong>
          </div>
        </div>

        {/* Section 1: Academic Results */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">
            1. Academic Assessment Progress
          </h3>
          {marks.length === 0 ? (
            <p className="text-xs text-slate-500">No examination marks recorded yet.</p>
          ) : (
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-3">Assessment</th>
                  <th className="py-2 px-3">Subject</th>
                  <th className="py-2 px-3">Marks</th>
                  <th className="py-2 px-3">%</th>
                  <th className="py-2 px-3">Teacher Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {marks.map((m) => {
                  const asm = db.assessments.find((a) => a.id === m.assessmentId);
                  const sub = db.subjects.find((s) => s.id === asm?.subjectId);
                  return (
                    <tr key={m.id}>
                      <td className="py-2 px-3 font-medium text-slate-900">{asm?.name ?? m.assessmentId}</td>
                      <td className="py-2 px-3">{sub?.name ?? "—"}</td>
                      <td className="py-2 px-3 font-semibold">{m.obtainedMarks} / {m.maxMarks}</td>
                      <td className="py-2 px-3 font-semibold text-[#1E3A8A]">
                        {formatPercentage(m.obtainedMarks, m.maxMarks)}%
                      </td>
                      <td className="py-2 px-3 text-slate-600">{m.remarks || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        {/* Section 2: Interests & Exploration */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#D97706]" />
            2. Explored Interests &amp; Personal Goals
          </h3>
          <div className="flex flex-wrap gap-2">
            {interests.length === 0 ? (
              <span className="text-xs text-slate-500">Student is beginning interest exploration.</span>
            ) : (
              interests.map((i) => (
                <span key={i.id} className="text-xs bg-blue-50 border border-blue-200 text-[#1E3A8A] px-2.5 py-1 rounded-full font-medium">
                  {i.domain} — {i.status}
                </span>
              ))
            )}
          </div>
          {goals.length > 0 && (
            <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pt-1">
              {goals.map((g) => (
                <li key={g.id}>
                  <strong>{g.title}</strong> ({g.domain}) —{" "}
                  <span className="capitalize">{g.status.replace("_", " ")}</span>
                  {g.studentReflection ? ` • Reflection: "${g.studentReflection}"` : ""}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Section 3: Activities, Pratibha Karanji & Certificates */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#059669]" />
            3. Co-Curricular Participation, Pratibha Karanji &amp; Certificates
          </h3>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
              <div className="font-bold text-slate-800">Recorded Participations ({parts.length})</div>
              {parts.length === 0 ? (
                <p className="text-slate-400">None yet.</p>
              ) : (
                parts.map((p) => (
                  <div key={p.id} className="text-slate-700">
                    • <strong>{p.title}</strong> ({p.competitionLevel || "School"}) — {p.recognition}
                  </div>
                ))
              )}
            </div>
            <div className="rounded-lg border border-slate-200 p-3 space-y-1.5">
              <div className="font-bold text-slate-800">Verified Certificates ({certs.length})</div>
              {certs.length === 0 ? (
                <p className="text-slate-400">None issued yet.</p>
              ) : (
                certs.map((c) => (
                  <div key={c.id} className="text-slate-700">
                    • <strong>{c.title}</strong> ({c.verificationCode}) — {c.award}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Section 4: Approved Mentor Feedback */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">
            4. Mentor Observations &amp; Next-Term Guidance
          </h3>
          {sharedCheckins.length === 0 ? (
            <p className="text-xs text-slate-500">No shared mentor summaries yet.</p>
          ) : (
            <div className="space-y-2">
              {sharedCheckins.map((mc) => (
                <div key={mc.id} className="rounded-lg bg-emerald-50/50 border border-emerald-200 p-3 text-xs space-y-1">
                  <div className="font-semibold text-slate-800">{formatIndianDate(mc.date)}</div>
                  <p className="text-slate-700">{mc.observation}</p>
                  <p className="text-[#059669] font-medium">
                    Recommended Opportunity: {mc.recommendedOpportunity}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
