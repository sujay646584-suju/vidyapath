"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  Compass,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  HeartHandshake,
  Home,
  Printer,
  Route,
} from "lucide-react";
import { PortalShell, type PortalNavItem } from "@/components/layout/PortalShell";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import {
  calculateAttendanceSummary,
  calculateMarksAggregate,
} from "@/lib/repositories/businessLogic";
import { formatIndianDate, formatPercentage } from "@/lib/utils";
import { QrCodeDisplay } from "@/components/ui/QrCodeDisplay";
import { StudentInterestExplorer } from "@/features/student/StudentInterestExplorer";
import { StudentDevelopmentTimeline } from "@/features/student/StudentDevelopmentTimeline";
import { HolisticProgressCard } from "@/features/portfolio/HolisticProgressCard";

export default function StudentDashboardPage() {
  const { t } = useI18n();
  const { db, currentUser, incrementMaterialDownload } = useVidyaPath();
  const [activeTab, setActiveTab] = useState("home");

  const studentId = currentUser?.linkedEntityId ?? "stu-1";
  const student = db.students.find((s) => s.id === studentId) ?? db.students[0];

  const baseNavItems: PortalNavItem[] = [
    { id: "home", label: t.portal.myHome, icon: <Home className="w-4 h-4" /> },
    { id: "attendance", label: t.portal.attendance, icon: <Calendar className="w-4 h-4" /> },
    { id: "materials", label: t.portal.materials, icon: <BookOpen className="w-4 h-4" /> },
    { id: "results", label: t.portal.myResults, icon: <GraduationCap className="w-4 h-4" /> },
    { id: "certificates", label: t.portal.certificates, icon: <Award className="w-4 h-4" /> },
    { id: "interests", label: t.portal.interestExplorer, icon: <Compass className="w-4 h-4" /> },
    { id: "journey", label: t.portal.myJourney, icon: <Route className="w-4 h-4" /> },
    { id: "portfolio", label: t.portal.holisticReport, icon: <Printer className="w-4 h-4" /> },
    { id: "mentor", label: t.portal.myMentor, icon: <HeartHandshake className="w-4 h-4" /> },
  ];

  if (!student) {
    return (
      <PortalShell
        allowedRoles={["student"]}
        title="Student Portal"
        navItems={baseNavItems}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      >
        <div className="card-surface p-8 text-center text-sm text-slate-600">
          Student records have not been added yet. Please contact your school administrator.
        </div>
      </PortalShell>
    );
  }

  const cls = db.classes.find((c) => c.id === student.classId);
  const sec = db.sections.find((s) => s.id === student.sectionId);
  const mentor = db.teachers.find((x) => x.id === student.mentorId);

  const myAttendance = db.attendanceRecords.filter((r) => r.studentId === student.id);
  const attSummary = calculateAttendanceSummary(myAttendance);
  const myMarks = db.examMarks.filter((m) => m.studentId === student.id);
  const marksAgg = calculateMarksAggregate(myMarks);
  const myMaterials = db.studyMaterials.filter((m) => m.classId === student.classId);
  const myCerts = db.certificates.filter((c) => c.studentId === student.id);
  const myTimetable = db.timetable.filter(
    (slot) => slot.classId === student.classId && slot.sectionId === student.sectionId
  );
  const sharedCheckins = db.mentorCheckins.filter(
    (m) => m.studentId === student.id && m.shareSummaryWithParent
  );

  const navItems: PortalNavItem[] = [
    { id: "home", label: t.portal.myHome, icon: <Home className="w-4 h-4" /> },
    { id: "attendance", label: t.portal.attendance, icon: <Calendar className="w-4 h-4" /> },
    { id: "materials", label: t.portal.materials, icon: <BookOpen className="w-4 h-4" />, badge: myMaterials.length },
    { id: "results", label: t.portal.myResults, icon: <GraduationCap className="w-4 h-4" /> },
    { id: "certificates", label: t.portal.certificates, icon: <Award className="w-4 h-4" />, badge: myCerts.length },
    { id: "interests", label: t.portal.interestExplorer, icon: <Compass className="w-4 h-4" /> },
    { id: "journey", label: t.portal.myJourney, icon: <Route className="w-4 h-4" /> },
    { id: "portfolio", label: t.portal.holisticReport, icon: <Printer className="w-4 h-4" /> },
    { id: "mentor", label: t.portal.myMentor, icon: <HeartHandshake className="w-4 h-4" /> },
  ];

  const handleDownloadMaterial = (id: string, title: string, fileName: string, description: string) => {
    incrementMaterialDownload(id);
    const blob = new Blob([`VidyaPath Study Material\n${title}\n\n${description}`], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PortalShell
      allowedRoles={["student"]}
      title={navItems.find((n) => n.id === activeTab)?.label ?? "Student Dashboard"}
      subtitle={`${student.name} • ${cls?.name} ${sec?.name} • Mentor: ${mentor?.name ?? "Faculty"}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === "home" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">My Attendance</div>
              <div className="text-2xl font-bold text-[#059669] mt-1">
                {attSummary.percentage !== null ? `${attSummary.percentage}%` : "—"}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {attSummary.present} present / {attSummary.totalRecorded} recorded
              </div>
            </div>
            <div className="card-surface p-5">
              <div className="text-xs text-slate-500">Exam Average</div>
              <div className="text-2xl font-bold text-[#1E3A8A] mt-1">
                {marksAgg.percentage !== null ? `${marksAgg.percentage}%` : "—"}
              </div>
              <div className="text-xs text-slate-500 mt-1">{marksAgg.count} assessments</div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("certificates")}
              className="card-surface p-5 text-left hover:border-[#D97706]"
            >
              <div className="text-xs text-slate-500">My Certificates</div>
              <div className="text-2xl font-bold text-[#D97706] mt-1">{myCerts.length}</div>
              <div className="text-xs text-slate-500 mt-1">QR-verifiable awards</div>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("interests")}
              className="card-surface p-5 text-left hover:border-[#1E3A8A]"
            >
              <div className="text-xs text-slate-500">Interest Explorer</div>
              <div className="text-lg font-bold text-[#1E3A8A] mt-1">Explore Now →</div>
              <div className="text-xs text-slate-500 mt-1">Discover new talents</div>
            </button>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card-surface p-5 space-y-3">
              <h2 className="font-bold text-slate-900 text-sm">My Timetable &amp; Enrichment</h2>
              <div className="divide-y divide-slate-100">
                {myTimetable.slice(0, 6).map((slot) => (
                  <div key={slot.id} className="py-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-900">{slot.title}</span>
                      <span className="text-slate-500 ml-2">({slot.dayOfWeek})</span>
                    </div>
                    <span className="font-mono text-[#1E3A8A]">{slot.startTime}–{slot.endTime}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface p-5 space-y-3">
              <h2 className="font-bold text-slate-900 text-sm">Recent School Notices</h2>
              <div className="space-y-2.5">
                {db.announcements.slice(0, 3).map((ann) => (
                  <div key={ann.id} className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs">
                    <div className="font-semibold text-slate-900">{ann.title}</div>
                    <p className="text-slate-600 mt-0.5">{ann.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "attendance" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="card-surface p-4"><div className="text-xs text-slate-500">Attendance %</div><div className="text-xl font-bold text-[#059669]">{attSummary.percentage ?? 0}%</div></div>
            <div className="card-surface p-4"><div className="text-xs text-slate-500">Present</div><div className="text-xl font-bold text-slate-900">{attSummary.present}</div></div>
            <div className="card-surface p-4"><div className="text-xs text-slate-500">Absent</div><div className="text-xl font-bold text-rose-600">{attSummary.absent}</div></div>
            <div className="card-surface p-4"><div className="text-xs text-slate-500">Late / Excused</div><div className="text-xl font-bold text-amber-600">{attSummary.late + attSummary.excused}</div></div>
          </div>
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
                {myAttendance.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4 font-mono">{formatIndianDate(r.date)}</td>
                    <td className="py-3 px-4 font-medium">{db.subjects.find((s) => s.id === r.subjectId)?.name}</td>
                    <td className="py-3 px-4">Period {r.periodNumber}</td>
                    <td className="py-3 px-4 capitalize font-semibold">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "materials" && (
        <div className="grid md:grid-cols-2 gap-4">
          {myMaterials.map((mat) => (
            <div key={mat.id} className="card-surface p-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-bold uppercase bg-blue-50 text-[#1E3A8A] px-2 py-0.5 rounded">
                    {mat.materialType}
                  </span>
                  <span className="text-slate-500">{db.subjects.find((s) => s.id === mat.subjectId)?.name}</span>
                  <span className="font-mono text-[#059669]">{mat.fileSizeKb} KB (Low-Data)</span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#1E3A8A]" /> {mat.title}
                </h3>
                <p className="text-xs text-slate-600">{mat.description}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadMaterial(mat.id, mat.title, mat.fileName, mat.description)}
                className="btn-primary !py-1.5 !px-3 text-xs shrink-0"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === "results" && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Examination</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Marks</th>
                <th className="py-3 px-4">%</th>
                <th className="py-3 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myMarks.map((m) => {
                const asm = db.assessments.find((a) => a.id === m.assessmentId);
                return (
                  <tr key={m.id}>
                    <td className="py-3 px-4 font-semibold text-slate-900">{asm?.name}</td>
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

      {activeTab === "certificates" && (
        <div className="space-y-6">
          {(["academic", "extracurricular"] as const).map((cat) => {
            const list = myCerts.filter((c) => c.category === cat);
            return (
              <div key={cat} className="space-y-3">
                <h2 className="font-bold text-slate-900 capitalize">
                  {cat} Certificates ({list.length})
                </h2>
                {list.length === 0 ? (
                  <p className="text-xs text-slate-500">No {cat} certificates issued yet.</p>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {list.map((cert) => {
                      const verifyUrl =
                        typeof window !== "undefined"
                          ? `${window.location.origin}/verify/${cert.verificationCode}`
                          : `/verify/${cert.verificationCode}`;
                      return (
                        <div key={cert.id} className="card-surface p-5 flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <span className="text-[11px] font-mono font-bold text-[#059669] bg-emerald-50 px-2 py-0.5 rounded">
                              {cert.verificationCode}
                            </span>
                            <h3 className="font-bold text-slate-900 text-sm">{cert.title}</h3>
                            <p className="text-xs text-slate-600">{cert.award} • {cert.eventName}</p>
                            <Link
                              href={`/verify/${cert.verificationCode}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline pt-1"
                            >
                              Verify QR Page <ExternalLink className="w-3 h-3" />
                            </Link>
                          </div>
                          <QrCodeDisplay value={verifyUrl} size={84} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "interests" && <StudentInterestExplorer studentId={student.id} />}
      {activeTab === "journey" && <StudentDevelopmentTimeline studentId={student.id} />}
      {activeTab === "portfolio" && <HolisticProgressCard student={student} />}

      {activeTab === "mentor" && (
        <div className="space-y-4">
          <div className="card-surface p-5">
            <h2 className="font-bold text-slate-900">My Assigned Mentor</h2>
            <p className="text-sm text-slate-700 mt-1">
              <strong>{mentor?.name ?? "Assigned Mentor"}</strong> — {mentor?.specialization}
            </p>
          </div>
          <div className="space-y-3">
            {sharedCheckins.map((mc) => (
              <div key={mc.id} className="card-surface p-5 space-y-2 text-sm">
                <div className="text-xs font-mono text-slate-500">{formatIndianDate(mc.date)}</div>
                <p className="text-slate-800">{mc.observation}</p>
                <p className="text-xs font-semibold text-[#059669]">
                  Suggested Opportunity: {mc.recommendedOpportunity}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </PortalShell>
  );
}
