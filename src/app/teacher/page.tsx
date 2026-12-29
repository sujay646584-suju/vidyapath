"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  CheckSquare,
  Clock,
  FileText,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
} from "lucide-react";
import { PortalShell, type PortalNavItem } from "@/components/layout/PortalShell";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { TeacherAttendancePanel } from "@/features/teacher/TeacherAttendancePanel";
import {
  TeacherExamsMarksPanel,
  TeacherStudyMaterialsPanel,
} from "@/features/teacher/TeacherAcademicsPanel";
import { TeacherMentorshipPanel } from "@/features/teacher/TeacherMentorshipPanel";
import { AdminCertificatesPanel } from "@/features/admin/AdminOperationsPanel";
import { calculateAttendanceSummary } from "@/lib/repositories/businessLogic";

export default function TeacherDashboardPage() {
  const { t } = useI18n();
  const { db, currentUser } = useVidyaPath();
  const [activeTab, setActiveTab] = useState("overview");

  const teacherId = currentUser?.linkedEntityId ?? "tch-1";
  const teacher = db.teachers.find((x) => x.id === teacherId) ?? db.teachers[0];
  const mentees = db.students.filter((s) => s.mentorId === teacher?.id && s.status === "active");
  const todaySlots = db.timetable.filter((slot) => slot.teacherId === teacher?.id);
  const attSummary = calculateAttendanceSummary(
    db.attendanceRecords.filter((r) => r.recordedBy === teacher?.id)
  );

  const navItems: PortalNavItem[] = [
    { id: "overview", label: t.portal.myClasses, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "attendance", label: t.portal.attendance, icon: <CheckSquare className="w-4 h-4" /> },
    { id: "materials", label: t.portal.materials, icon: <FileText className="w-4 h-4" />, badge: db.studyMaterials.length },
    { id: "exams", label: t.portal.exams, icon: <GraduationCap className="w-4 h-4" /> },
    { id: "mentees", label: t.portal.myMentees, icon: <HeartHandshake className="w-4 h-4" />, badge: mentees.length },
    { id: "certificates", label: t.portal.certificates, icon: <Award className="w-4 h-4" /> },
  ];

  const currentNav = navItems.find((n) => n.id === activeTab);

  return (
    <PortalShell
      allowedRoles={["teacher", "admin"]}
      title={currentNav?.label ?? "Teacher Dashboard"}
      subtitle={`${teacher?.name ?? "Teacher"} • ${teacher?.specialization ?? ""}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setActiveTab("attendance")}
              className="card-surface p-5 text-left hover:border-[#1E3A8A]"
            >
              <div className="text-xs text-slate-500">Quick Action</div>
              <div className="text-lg font-bold text-[#1E3A8A] mt-1">Mark Attendance →</div>
              <div className="text-xs text-slate-500 mt-1">Class 7A Mathematics</div>
            </button>
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">My Recorded Attendance</div>
              <div className="text-2xl font-bold text-[#059669] mt-1">
                {attSummary.percentage !== null ? `${attSummary.percentage}%` : "—"}
              </div>
              <div className="text-xs text-slate-500 mt-1">{attSummary.totalRecorded} student entries</div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("mentees")}
              className="card-surface p-5 text-left hover:border-[#059669]"
            >
              <div className="text-xs text-slate-500">Assigned Mentees</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{mentees.length}</div>
              <div className="text-xs text-[#059669] mt-1">30-Second Check-in →</div>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("materials")}
              className="card-surface p-5 text-left hover:border-[#D97706]"
            >
              <div className="text-xs text-slate-500">Study Materials</div>
              <div className="text-2xl font-bold text-[#D97706] mt-1">{db.studyMaterials.length}</div>
              <div className="text-xs text-slate-500 mt-1">Low-data notes &amp; sheets</div>
            </button>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card-surface p-5 space-y-3">
              <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-[#1E3A8A]" />
                My Scheduled Periods &amp; Enrichment
              </h2>
              <div className="divide-y divide-slate-100">
                {todaySlots.map((slot) => (
                  <div key={slot.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">{slot.title}</div>
                      <div className="text-slate-500">
                        {slot.dayOfWeek} • {slot.location}
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-[#1E3A8A] bg-blue-50 px-2 py-1 rounded">
                      {slot.startTime}–{slot.endTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface p-5 space-y-3">
              <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                <BookOpen className="w-4 h-4 text-[#059669]" />
                Assigned Subjects &amp; Classes
              </h2>
              <div className="flex flex-wrap gap-2">
                {teacher?.assignedSubjectIds.map((sid) => (
                  <span key={sid} className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#1E3A8A] text-xs font-semibold">
                    {db.subjects.find((s) => s.id === sid)?.name}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-600 pt-2">
                Class Teacher of:{" "}
                <strong>{teacher?.classTeacherOf ? "Class 7 — Section A" : "Subject Faculty"}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "attendance" && <TeacherAttendancePanel />}
      {activeTab === "materials" && <TeacherStudyMaterialsPanel />}
      {activeTab === "exams" && <TeacherExamsMarksPanel />}
      {activeTab === "mentees" && <TeacherMentorshipPanel />}
      {activeTab === "certificates" && <AdminCertificatesPanel />}
    </PortalShell>
  );
}
