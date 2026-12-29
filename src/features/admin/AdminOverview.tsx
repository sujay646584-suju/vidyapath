"use client";

import React from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import {
  calculateAttendanceSummary,
  detectAttendanceConcerns,
} from "@/lib/repositories/businessLogic";
import { formatIndianDate } from "@/lib/utils";

export function AdminOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { db } = useVidyaPath();

  const activeStudents = db.students.filter((s) => s.status === "active");
  const activeTeachers = db.teachers.filter((t) => t.status === "active");
  const enabledClasses = db.classes.filter((c) => c.isEnabled);
  const attSummary = calculateAttendanceSummary(db.attendanceRecords);
  const concernAlerts = detectAttendanceConcerns(db.students, db.attendanceRecords, 2);

  // Student count by grade (computed from actual records)
  const gradeChartData = enabledClasses
    .map((cls) => ({
      grade: cls.name.replace("Class ", "Gr "),
      students: activeStudents.filter((s) => s.classId === cls.id).length,
    }))
    .filter((d) => d.students > 0);

  // Pratibha Karanji & Competition participation by level
  const levels = ["School", "Cluster", "Taluk", "District", "State"];
  const levelChartData = levels.map((level) => ({
    level,
    records:
      db.participations.filter((p) => p.competitionLevel === level).length +
      db.achievements.filter((a) => a.competitionLevel === level).length,
  }));

  const mentorCoveredStudents = activeStudents.filter((s) =>
    db.mentorCheckins.some((m) => m.studentId === s.id)
  ).length;

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate("students")}
          className="card-surface p-5 text-left hover:border-[#1E3A8A] transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Active Students</span>
            <GraduationCap className="w-4 h-4 text-[#1E3A8A]" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{activeStudents.length}</div>
          <div className="text-xs text-slate-500 mt-1">{enabledClasses.length} active grades</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("teachers")}
          className="card-surface p-5 text-left hover:border-[#1E3A8A] transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Teachers &amp; Mentors</span>
            <Users className="w-4 h-4 text-[#059669]" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{activeTeachers.length}</div>
          <div className="text-xs text-emerald-700 mt-1">
            {activeTeachers.filter((t) => t.isMentor).length} active mentors
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("reports")}
          className="card-surface p-5 text-left hover:border-[#1E3A8A] transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Recorded Attendance</span>
            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
          </div>
          <div className="text-2xl font-bold text-[#059669] mt-2">
            {attSummary.percentage !== null ? `${attSummary.percentage}%` : "—"}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {db.attendanceSessions.length} sessions • {attSummary.present} present
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("certificates")}
          className="card-surface p-5 text-left hover:border-[#1E3A8A] transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Certificates &amp; Check-ins</span>
            <Award className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="text-2xl font-bold text-[#D97706] mt-2">{db.certificates.length}</div>
          <div className="text-xs text-slate-500 mt-1">
            {mentorCoveredStudents}/{activeStudents.length} students mentored
          </div>
        </button>
      </div>

      {/* Non-Punitive Attendance Concern Alerts */}
      {concernAlerts.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-amber-950">
                Attendance Concern Alerts (Non-Punitive Staff Review)
              </h2>
              <p className="text-xs text-amber-800 mt-0.5">
                {concernAlerts.length} student(s) have 2 or more consecutive absences recorded. Recommended for supportive teacher/parent check-in:
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {concernAlerts.map((a) => (
                  <span
                    key={a.student.id}
                    className="text-xs bg-white border border-amber-200 text-amber-900 px-2.5 py-1 rounded-md font-medium"
                  >
                    {a.student.name} ({a.consecutiveAbsences} consecutive absences • last {formatIndianDate(a.latestDate)})
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-1">
            Enrolled Students by Grade
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Computed live from active student records ({db.school.currentAcademicYear})
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="grade" fontSize={12} stroke="#475569" />
                <YAxis allowDecimals={false} fontSize={12} stroke="#475569" />
                <Tooltip />
                <Bar dataKey="students" fill="#1E3A8A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-1">
            Competitions &amp; Achievements by Level
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Pratibha Karanji, Sports &amp; Hall of Fame progression across School → State
          </p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={levelChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="level" fontSize={12} stroke="#475569" />
                <YAxis allowDecimals={false} fontSize={12} stroke="#475569" />
                <Tooltip />
                <Bar dataKey="records" fill="#D97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Upcoming Events & Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1E3A8A]" />
            Upcoming Calendar &amp; Examinations
          </h2>
          <div className="divide-y divide-slate-100">
            {db.calendarEvents.slice(0, 4).map((ev) => (
              <div key={ev.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                <div>
                  <div className="font-medium text-slate-900">{ev.title}</div>
                  <div className="text-xs text-slate-500 capitalize">{ev.type.replace("_", " ")}</div>
                </div>
                <span className="text-xs font-mono text-slate-600 shrink-0">
                  {formatIndianDate(ev.date)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#059669]" />
            Recent Audit Trail
          </h2>
          <div className="divide-y divide-slate-100">
            {db.auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="py-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#1E3A8A]">{log.action}</span>
                  <span className="text-slate-400">{log.actorName}</span>
                </div>
                <p className="text-slate-600 mt-0.5">{log.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
