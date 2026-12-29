"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCheck,
  CheckCircle2,
  Edit3,
  History,
  Send,
} from "lucide-react";
import type { AttendanceStatus } from "@/types/domain";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { useI18n } from "@/lib/i18n/context";
import { useToast } from "@/components/ui/ToastProvider";
import { formatIndianDate, getTodayIST } from "@/lib/utils";
import {
  calculateAttendanceSummary,
  hasDuplicateAttendanceSession,
} from "@/lib/repositories/businessLogic";

export function TeacherAttendancePanel() {
  const { db, currentUser, submitAttendanceSession, correctAttendanceRecord } = useVidyaPath();
  const { t } = useI18n();
  const { notify } = useToast();

  const teacherId = currentUser?.linkedEntityId ?? "tch-1";

  const [classId, setClassId] = useState("cls-7");
  const [sectionId, setSectionId] = useState("sec-7a");
  const [subjectId, setSubjectId] = useState("sub-math");
  const [date, setDate] = useState(getTodayIST());
  const [periodNumber, setPeriodNumber] = useState(1);

  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>({});
  const [lastSubmittedSummary, setLastSubmittedSummary] = useState<{
    present: number;
    absent: number;
    late: number;
    excused: number;
    date: string;
  } | null>(null);

  const [correctingId, setCorrectingId] = useState<string | null>(null);
  const [correctionStatus, setCorrectionStatus] = useState<AttendanceStatus>("present");
  const [correctionReason, setCorrectionReason] = useState("");

  const availableSections = useMemo(
    () => db.sections.filter((s) => s.classId === classId),
    [db.sections, classId]
  );

  // Auto-retrieve scheduled period from timetable when class/section/subject changes
  useEffect(() => {
    const matchedSlot = db.timetable.find(
      (slot) =>
        slot.classId === classId &&
        slot.sectionId === sectionId &&
        slot.subjectId === subjectId
    );
    if (matchedSlot && matchedSlot.periodNumber >= 1) {
      setPeriodNumber(matchedSlot.periodNumber);
    }
  }, [db.timetable, classId, sectionId, subjectId]);

  const enrolledStudents = useMemo(
    () =>
      db.students.filter(
        (s) => s.status === "active" && s.classId === classId && s.sectionId === sectionId
      ),
    [db.students, classId, sectionId]
  );

  // Initialize default status to present for loaded students
  useEffect(() => {
    setStatusMap((prev) => {
      const next: Record<string, AttendanceStatus> = {};
      for (const stu of enrolledStudents) {
        next[stu.id] = prev[stu.id] ?? "present";
      }
      return next;
    });
  }, [enrolledStudents]);

  const isDuplicate = useMemo(
    () =>
      hasDuplicateAttendanceSession(db.attendanceSessions, {
        classId,
        sectionId,
        date,
        periodNumber,
      }),
    [db.attendanceSessions, classId, sectionId, date, periodNumber]
  );

  const handleMarkAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    for (const s of enrolledStudents) next[s.id] = "present";
    setStatusMap(next);
    notify("Marked all students Present.", "info");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entries = enrolledStudents.map((s) => ({
      studentId: s.id,
      status: statusMap[s.id] ?? "present",
    }));
    const res = submitAttendanceSession({
      classId,
      sectionId,
      subjectId,
      date,
      periodNumber,
      teacherId,
      entries,
    });
    if (!res.ok) {
      notify(res.error || t.attendance.duplicateError, "error");
      return;
    }
    setLastSubmittedSummary({
      present: entries.filter((x) => x.status === "present").length,
      absent: entries.filter((x) => x.status === "absent").length,
      late: entries.filter((x) => x.status === "late").length,
      excused: entries.filter((x) => x.status === "excused").length,
      date,
    });
    notify(t.attendance.savedSuccess, "success");
  };

  const handleApplyCorrection = (recordId: string) => {
    const res = correctAttendanceRecord(recordId, correctionStatus, correctionReason);
    if (!res.ok) {
      notify(res.error || "Correction failed.", "error");
      return;
    }
    notify("Attendance correction saved and logged in audit trail.", "success");
    setCorrectingId(null);
    setCorrectionReason("");
  };

  const recentSessions = db.attendanceSessions.slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Step 1–4 Selector Card */}
      <form onSubmit={handleSubmit} className="card-surface p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-bold text-slate-900">{t.attendance.title} — One-Tap Workflow</h2>
            <p className="text-xs text-slate-500">
              Select class, section, subject &amp; period. Duplicate sessions are automatically prevented.
            </p>
          </div>
          <button
            type="button"
            onClick={handleMarkAllPresent}
            className="btn-secondary !py-2 text-xs"
          >
            <CheckCheck className="w-4 h-4 text-[#059669]" />
            {t.attendance.markAllPresent}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.attendance.selectClass}
            </label>
            <select
              value={classId}
              onChange={(e) => {
                const cid = e.target.value;
                setClassId(cid);
                const firstSec = db.sections.find((s) => s.classId === cid);
                if (firstSec) setSectionId(firstSec.id);
              }}
              className="input-field"
            >
              {db.classes.filter((c) => c.isEnabled).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.attendance.selectSection}
            </label>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className="input-field"
            >
              {availableSections.map((s) => (
                <option key={s.id} value={s.id}>Section {s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.attendance.selectSubject}
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="input-field"
            >
              {db.subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.attendance.date} (IST)
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.attendance.period}
            </label>
            <select
              value={periodNumber}
              onChange={(e) => setPeriodNumber(Number(e.target.value))}
              className="input-field"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                <option key={p} value={p}>Period {p}</option>
              ))}
            </select>
          </div>
        </div>

        {isDuplicate && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 flex items-center gap-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{t.attendance.duplicateError} Choose a different period or date, or edit below with an audit reason.</span>
          </div>
        )}

        {/* Enrolled Students One-Tap List */}
        {enrolledStudents.length === 0 ? (
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-6 text-center text-sm text-slate-500">
            No active students enrolled in this class &amp; section.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {enrolledStudents.map((stu, idx) => {
              const current = statusMap[stu.id] ?? "present";
              return (
                <div
                  key={stu.id}
                  className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">
                      {idx + 1}. {stu.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {stu.admissionNumber} {stu.nameKn ? `• ${stu.nameKn}` : ""}
                    </div>
                  </div>

                  {/* Large mobile-friendly touch targets */}
                  <div className="grid grid-cols-4 gap-1.5 sm:w-auto">
                    {(["present", "absent", "late", "excused"] as AttendanceStatus[]).map((st) => {
                      const active = current === st;
                      const styleMap: Record<AttendanceStatus, string> = {
                        present: active
                          ? "bg-[#059669] text-white border-[#059669]"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-emerald-50",
                        absent: active
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-rose-50",
                        late: active
                          ? "bg-amber-500 text-white border-amber-500"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-amber-50",
                        excused: active
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-blue-50",
                      };
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusMap((prev) => ({ ...prev, [stu.id]: st }))}
                          className={`px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${styleMap[st]}`}
                        >
                          {t.attendance[st]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            Ready to submit: <strong>{enrolledStudents.length}</strong> students
          </div>
          <button
            type="submit"
            disabled={enrolledStudents.length === 0 || isDuplicate}
            className="btn-success"
          >
            <Send className="w-4 h-4" />
            {t.attendance.submit}
          </button>
        </div>

        {lastSubmittedSummary && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-900">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-5 h-5 text-[#059669]" />
              <span>Submitted for {formatIndianDate(lastSubmittedSummary.date)}</span>
            </div>
            <div className="flex gap-4 font-semibold">
              <span>Present: {lastSubmittedSummary.present}</span>
              <span>Absent: {lastSubmittedSummary.absent}</span>
              <span>Late: {lastSubmittedSummary.late}</span>
              <span>Excused: {lastSubmittedSummary.excused}</span>
            </div>
          </div>
        )}
      </form>

      {/* Recent Sessions & Authorized Correction */}
      <div className="card-surface p-5 space-y-4">
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <History className="w-4 h-4 text-[#1E3A8A]" />
          Recent Attendance Sessions &amp; Audit-Logged Corrections
        </h3>

        <div className="space-y-3">
          {recentSessions.map((sess) => {
            const recs = db.attendanceRecords.filter((r) => r.sessionId === sess.id);
            const sum = calculateAttendanceSummary(recs);
            return (
              <div key={sess.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-bold text-slate-900">
                    {formatIndianDate(sess.date)} •{" "}
                    {db.classes.find((c) => c.id === sess.classId)?.name}{" "}
                    {db.sections.find((s) => s.id === sess.sectionId)?.name} •{" "}
                    {db.subjects.find((s) => s.id === sess.subjectId)?.name} (Period {sess.periodNumber})
                  </div>
                  <div className="font-semibold text-[#059669]">
                    {sum.present}/{sum.totalRecorded} Present ({sum.percentage ?? 0}%)
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {recs.map((rec) => {
                    const stu = db.students.find((s) => s.id === rec.studentId);
                    return (
                      <div key={rec.id} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px]">
                        <span className="font-medium text-slate-800">{stu?.name ?? rec.studentId}:</span>
                        <span
                          className={`font-bold capitalize ${
                            rec.status === "present"
                              ? "text-[#059669]"
                              : rec.status === "absent"
                              ? "text-rose-600"
                              : "text-amber-700"
                          }`}
                        >
                          {rec.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCorrectingId(rec.id);
                            setCorrectionStatus(rec.status === "absent" ? "present" : "absent");
                          }}
                          className="text-slate-400 hover:text-[#1E3A8A] ml-0.5"
                          title="Correct attendance with audit reason"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {correctingId && recs.some((r) => r.id === correctingId) && (
                  <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <select
                      value={correctionStatus}
                      onChange={(e) => setCorrectionStatus(e.target.value as AttendanceStatus)}
                      className="input-field !w-auto !py-1.5 text-xs"
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                      <option value="excused">Excused</option>
                    </select>
                    <input
                      value={correctionReason}
                      onChange={(e) => setCorrectionReason(e.target.value)}
                      placeholder="Correction reason (required for audit log)"
                      className="input-field flex-1 !py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCorrection(correctingId)}
                      className="btn-primary !py-1.5 text-xs"
                    >
                      Save Correction
                    </button>
                    <button
                      type="button"
                      onClick={() => setCorrectingId(null)}
                      className="btn-secondary !py-1.5 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
