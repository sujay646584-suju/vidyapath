"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  GraduationCap,
  Home,
  Printer,
  Route,
  Users,
} from "lucide-react";
import { PortalShell, type PortalNavItem } from "@/components/layout/PortalShell";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { canParentAccessStudent } from "@/lib/permissions/rbac";
import {
  calculateAttendanceSummary,
  calculateMarksAggregate,
} from "@/lib/repositories/businessLogic";
import { formatIndianDate, formatPercentage } from "@/lib/utils";
import { StudentDevelopmentTimeline } from "@/features/student/StudentDevelopmentTimeline";
import { HolisticProgressCard } from "@/features/portfolio/HolisticProgressCard";

export default function ParentDashboardPage() {
  const { t } = useI18n();
  const { db, currentUser } = useVidyaPath();
  const [activeTab, setActiveTab] = useState("dashboard");

  const parent = useMemo(
    () => db.parents.find((p) => p.id === currentUser?.linkedEntityId) ?? db.parents[0],
    [db.parents, currentUser]
  );

  // Strict child-access isolation: ONLY officially linked children
  const linkedChildren = useMemo(
    () => db.students.filter((s) => canParentAccessStudent(parent, s.id)),
    [db.students, parent]
  );

  const [selectedChildId, setSelectedChildId] = useState(linkedChildren[0]?.id ?? "");
  const activeChild =
    linkedChildren.find((c) => c.id === selectedChildId) ?? linkedChildren[0];

  const navItems: PortalNavItem[] = [
    { id: "dashboard", label: t.portal.overview, icon: <Home className="w-4 h-4" /> },
    { id: "attendance", label: t.portal.attendance, icon: <Calendar className="w-4 h-4" /> },
    { id: "results", label: t.portal.myResults, icon: <GraduationCap className="w-4 h-4" /> },
    { id: "materials", label: t.portal.materials, icon: <BookOpen className="w-4 h-4" /> },
    { id: "certificates", label: t.portal.certificates, icon: <Award className="w-4 h-4" /> },
    { id: "journey", label: t.portal.myJourney, icon: <Route className="w-4 h-4" /> },
    { id: "holistic", label: t.portal.holisticReport, icon: <Printer className="w-4 h-4" /> },
    { id: "calendar", label: t.portal.calendar, icon: <Calendar className="w-4 h-4" /> },
  ];

  if (!activeChild) {
    return (
      <PortalShell
        allowedRoles={["parent"]}
        title="Parent Portal"
        navItems={navItems}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      >
        <div className="card-surface p-8 text-center text-sm text-slate-600">
          No children are officially linked to this parent account yet. Please contact the school administrator.
        </div>
      </PortalShell>
    );
  }

  const cls = db.classes.find((c) => c.id === activeChild.classId);
  const sec = db.sections.find((s) => s.id === activeChild.sectionId);
  const childAttendance = db.attendanceRecords.filter((r) => r.studentId === activeChild.id);
  const attSum = calculateAttendanceSummary(childAttendance);
  const childMarks = db.examMarks.filter((m) => m.studentId === activeChild.id);
  const marksAgg = calculateMarksAggregate(childMarks);
  const childMaterials = db.studyMaterials.filter((m) => m.classId === activeChild.classId);
  const childCerts = db.certificates.filter((c) => c.studentId === activeChild.id);

  return (
    <PortalShell
      allowedRoles={["parent"]}
      title={navItems.find((n) => n.id === activeTab)?.label ?? "Parent Portal"}
      subtitle={`Viewing: ${activeChild.name} (${cls?.name} ${sec?.name})`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      headerActions={
        linkedChildren.length > 1 ? (
          <div className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-lg px-2 py-1">
            <Users className="w-3.5 h-3.5 text-[#1E3A8A]" />
            <select
              value={activeChild.id}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#1E3A8A] focus:outline-none"
              aria-label="Switch linked child"
            >
              {linkedChildren.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.name} ({db.classes.find((c) => c.id === child.classId)?.name})
                </option>
              ))}
            </select>
          </div>
        ) : undefined
      }
    >
      {/* Multi-Child Switcher Banner */}
      {linkedChildren.length > 1 && (
        <div className="mb-5 flex flex-wrap items-center gap-2 no-print">
          <span className="text-xs font-semibold text-slate-500">My Linked Children:</span>
          {linkedChildren.map((child) => {
            const active = child.id === activeChild.id;
            return (
              <button
                key={child.id}
                type="button"
                onClick={() => setSelectedChildId(child.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-[#1E3A8A] text-white border-[#1E3A8A]"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-blue-50"
                }`}
              >
                {child.name} ({db.classes.find((c) => c.id === child.classId)?.name})
              </button>
            );
          })}
        </div>
      )}

      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Child Attendance</div>
              <div className="text-2xl font-bold text-[#059669] mt-1">
                {attSum.percentage !== null ? `${attSum.percentage}%` : "—"}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {attSum.present} present • {attSum.absent} absent
              </div>
            </div>
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Exam Performance</div>
              <div className="text-2xl font-bold text-[#1E3A8A] mt-1">
                {marksAgg.percentage !== null ? `${marksAgg.percentage}%` : "—"}
              </div>
              <div className="text-xs text-slate-500 mt-1">{marksAgg.count} recorded exams</div>
            </div>
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Certificates</div>
              <div className="text-2xl font-bold text-[#D97706] mt-1">{childCerts.length}</div>
              <div className="text-xs text-slate-500 mt-1">Verified school awards</div>
            </div>
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Study Materials</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{childMaterials.length}</div>
              <div className="text-xs text-slate-500 mt-1">Available for {cls?.name}</div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card-surface p-5 space-y-3">
              <h2 className="font-bold text-slate-900 text-sm">Latest Attendance Entries</h2>
              {childAttendance.length === 0 ? (
                <p className="text-xs text-slate-500">No attendance recorded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {childAttendance.slice(0, 5).map((r) => (
                    <div key={r.id} className="py-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">
                          {db.subjects.find((s) => s.id === r.subjectId)?.name}
                        </span>
                        <span className="text-slate-500 ml-2">{formatIndianDate(r.date)}</span>
                      </div>
                      <span
                        className={`font-bold capitalize px-2 py-0.5 rounded-full ${
                          r.status === "present"
                            ? "bg-emerald-100 text-emerald-800"
                            : r.status === "absent"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card-surface p-5 space-y-3">
              <h2 className="font-bold text-slate-900 text-sm">School Notices &amp; Upcoming Meetings</h2>
              <div className="space-y-2">
                {db.announcements
                  .filter((a) => ["public", "all", "parents"].includes(a.audience))
                  .slice(0, 3)
                  .map((ann) => (
                    <div key={ann.id} className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs">
                      <div className="font-bold text-slate-900">{ann.title}</div>
                      <p className="text-slate-600 mt-0.5">{ann.body}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "attendance" && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Period</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {childAttendance.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-mono">{formatIndianDate(r.date)}</td>
                  <td className="py-3 px-4 font-semibold">{db.subjects.find((s) => s.id === r.subjectId)?.name}</td>
                  <td className="py-3 px-4">Period {r.periodNumber}</td>
                  <td className="py-3 px-4 capitalize font-bold">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "results" && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Examination</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">%</th>
                <th className="py-3 px-4">Teacher Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {childMarks.map((m) => {
                const asm = db.assessments.find((a) => a.id === m.assessmentId);
                return (
                  <tr key={m.id}>
                    <td className="py-3 px-4 font-semibold">{asm?.name}</td>
                    <td className="py-3 px-4">{db.subjects.find((s) => s.id === asm?.subjectId)?.name}</td>
                    <td className="py-3 px-4 font-bold">{m.obtainedMarks} / {m.maxMarks}</td>
                    <td className="py-3 px-4 font-bold text-[#1E3A8A]">
                      {formatPercentage(m.obtainedMarks, m.maxMarks)}%
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{m.remarks || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "materials" && (
        <div className="grid md:grid-cols-2 gap-4">
          {childMaterials.map((mat) => (
            <div key={mat.id} className="card-surface p-4 space-y-1">
              <div className="text-[11px] font-bold uppercase text-[#1E3A8A]">
                {mat.materialType} • {db.subjects.find((s) => s.id === mat.subjectId)?.name} • {mat.fileSizeKb} KB
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{mat.title}</h3>
              <p className="text-xs text-slate-600">{mat.description}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "certificates" && (
        <div className="grid md:grid-cols-2 gap-4">
          {childCerts.map((cert) => (
            <div key={cert.id} className="card-surface p-5 space-y-2">
              <span className="text-xs font-mono font-bold text-[#059669] bg-emerald-50 px-2 py-0.5 rounded">
                {cert.verificationCode}
              </span>
              <h3 className="font-bold text-slate-900 text-sm">{cert.title}</h3>
              <p className="text-xs text-slate-600">{cert.award} • {cert.eventName}</p>
              <Link
                href={`/verify/${cert.verificationCode}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
              >
                Open Public QR Verification <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          ))}
        </div>
      )}

      {activeTab === "journey" && <StudentDevelopmentTimeline studentId={activeChild.id} />}
      {activeTab === "holistic" && <HolisticProgressCard student={activeChild} />}
      {activeTab === "calendar" && (
        <div className="space-y-4">
          <div className="card-surface p-5 space-y-3">
            <h2 className="font-bold text-slate-900 text-sm">Upcoming School Calendar</h2>
            <div className="divide-y divide-slate-100">
              {db.calendarEvents.map((ev) => (
                <div key={ev.id} className="py-2.5 flex items-center justify-between text-xs gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">{ev.title}</div>
                    <p className="text-slate-600">{ev.description}</p>
                  </div>
                  <span className="font-mono text-slate-500 shrink-0">{formatIndianDate(ev.date)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card-surface p-5 space-y-3">
            <h2 className="font-bold text-slate-900 text-sm">School Notices</h2>
            {db.announcements
              .filter((a) => ["public", "all", "parents"].includes(a.audience))
              .map((ann) => (
                <div key={ann.id} className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs">
                  <div className="font-bold text-slate-900">{ann.title}</div>
                  <p className="text-slate-600 mt-0.5">{ann.body}</p>
                </div>
              ))}
          </div>
        </div>
      )}
    </PortalShell>
  );
}
