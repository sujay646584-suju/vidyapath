"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Calendar,
  Copy,
  Download,
  ExternalLink,
  Megaphone,
  Plus,
  Trophy,
  Utensils,
} from "lucide-react";
import type { CertificateCategory, CompetitionLevel } from "@/types/domain";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { useToast } from "@/components/ui/ToastProvider";
import { QrCodeDisplay } from "@/components/ui/QrCodeDisplay";
import { downloadCsv, formatIndianDate, getTodayIST } from "@/lib/utils";
import { calculateAttendanceSummary } from "@/lib/repositories/businessLogic";

export function AdminCertificatesPanel() {
  const { db, issueCertificate } = useVidyaPath();
  const { notify } = useToast();
  const [form, setForm] = useState({
    title: "",
    studentId: db.students[0]?.id ?? "",
    eventName: "",
    category: "extracurricular" as CertificateCategory,
    award: "",
    competitionLevel: "Taluk" as CompetitionLevel,
  });

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const res = issueCertificate({
      ...form,
      academicYear: db.school.currentAcademicYear,
      issueDate: getTodayIST(),
    });
    if (!res.ok || !res.data) {
      notify(res.error || "Could not issue certificate.", "error");
      return;
    }
    notify(`Issued QR-verifiable certificate ${res.data.verificationCode}.`, "success");
    setForm({ ...form, title: "", eventName: "", award: "" });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleIssue} className="card-surface p-5 space-y-4">
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-[#D97706]" />
          Issue QR-Verifiable Digital Certificate
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select
            value={form.studentId}
            onChange={(e) => setForm({ ...form, studentId: e.target.value })}
            className="input-field"
          >
            {db.students.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.admissionNumber})</option>
            ))}
          </select>
          <input
            required
            placeholder="Certificate Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="Event / Competition Name"
            value={form.eventName}
            onChange={(e) => setForm({ ...form, eventName: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="Award / Recognition (e.g. First Place)"
            value={form.award}
            onChange={(e) => setForm({ ...form, award: e.target.value })}
            className="input-field"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as CertificateCategory })}
            className="input-field"
          >
            <option value="academic">Academic Certificate</option>
            <option value="extracurricular">Extracurricular Certificate</option>
          </select>
          <select
            value={form.competitionLevel}
            onChange={(e) => setForm({ ...form, competitionLevel: e.target.value as CompetitionLevel })}
            className="input-field"
          >
            {["School", "Cluster", "Taluk", "District", "State", "National"].map((l) => (
              <option key={l} value={l}>{l} Level</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" /> Issue Certificate &amp; Generate QR
          </button>
        </div>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {db.certificates.map((cert) => {
          const stu = db.students.find((s) => s.id === cert.studentId);
          const verifyUrl =
            typeof window !== "undefined"
              ? `${window.location.origin}/verify/${cert.verificationCode}`
              : `/verify/${cert.verificationCode}`;
          return (
            <div key={cert.id} className="card-surface p-5 flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                  {cert.category} • {cert.verificationCode}
                </span>
                <h4 className="font-bold text-slate-900 text-sm">{cert.title}</h4>
                <p className="text-xs text-slate-600">
                  Student: <strong>{stu?.name ?? cert.studentId}</strong> • {cert.award}
                </p>
                <p className="text-xs text-slate-500">
                  {cert.eventName} • Issued {formatIndianDate(cert.issueDate)}
                </p>
                <Link
                  href={`/verify/${cert.verificationCode}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline pt-1"
                >
                  Open Public Verification Page <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <QrCodeDisplay value={verifyUrl} size={84} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminAchievementsCalendarPanel() {
  const { db, addAchievement, addCalendarEvent, addAnnouncement, addMiddayMeal } = useVidyaPath();
  const { notify } = useToast();

  const [achForm, setAchForm] = useState({
    academicYear: db.school.currentAcademicYear,
    title: "",
    category: "Pratibha Karanji" as const,
    competitionLevel: "Taluk" as CompetitionLevel,
    award: "",
    participantsSummary: "",
    description: "",
  });

  const [evForm, setEvForm] = useState({
    title: "",
    date: getTodayIST(),
    type: "activity" as const,
    description: "",
  });

  const [annForm, setAnnForm] = useState({
    title: "",
    body: "",
    audience: "public" as "public" | "all" | "teachers" | "students" | "parents",
  });

  const [mdmForm, setMdmForm] = useState({
    date: getTodayIST(),
    totalServed: 140,
    menuSummary: "Rice, Sambar, Boiled Egg / Seasonal Fruit",
  });

  return (
    <div className="space-y-6">
      {/* Add School Achievement */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          addAchievement({
            ...achForm,
            isPublicApproved: true,
            isVerified: false,
            isDemonstrationData: true,
          });
          notify("Added achievement to 10-Year Hall of Fame.", "success");
          setAchForm({ ...achForm, title: "", award: "", participantsSummary: "", description: "" });
        }}
        className="card-surface p-5 space-y-3"
      >
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#D97706]" />
          Add School Hall of Fame Record
        </h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Academic Year (e.g. 2025-26)"
            value={achForm.academicYear}
            onChange={(e) => setAchForm({ ...achForm, academicYear: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="Achievement Title"
            value={achForm.title}
            onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="Award (e.g. First Place)"
            value={achForm.award}
            onChange={(e) => setAchForm({ ...achForm, award: e.target.value })}
            className="input-field"
          />
          <select
            value={achForm.competitionLevel}
            onChange={(e) => setAchForm({ ...achForm, competitionLevel: e.target.value as CompetitionLevel })}
            className="input-field"
          >
            {["School", "Cluster", "Taluk", "District", "State", "National"].map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <input
            required
            placeholder="Participants Summary (e.g. Class 7 Team)"
            value={achForm.participantsSummary}
            onChange={(e) => setAchForm({ ...achForm, participantsSummary: e.target.value })}
            className="input-field sm:col-span-2"
          />
          <input
            required
            placeholder="Short description"
            value={achForm.description}
            onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
            className="input-field sm:col-span-3"
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary !py-2">Publish to Hall of Fame</button>
        </div>
      </form>

      {/* Calendar Event & Announcement side-by-side */}
      <div className="grid lg:grid-cols-2 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addCalendarEvent({
              ...evForm,
              isPublic: true,
              academicYear: db.school.currentAcademicYear,
            });
            notify("Calendar event added.", "success");
            setEvForm({ ...evForm, title: "", description: "" });
          }}
          className="card-surface p-5 space-y-3"
        >
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#1E3A8A]" />
            Add Academic Calendar Event
          </h3>
          <input
            required
            placeholder="Event Title"
            value={evForm.title}
            onChange={(e) => setEvForm({ ...evForm, title: e.target.value })}
            className="input-field"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              required
              value={evForm.date}
              onChange={(e) => setEvForm({ ...evForm, date: e.target.value })}
              className="input-field"
            />
            <select
              value={evForm.type}
              onChange={(e) => setEvForm({ ...evForm, type: e.target.value as typeof evForm.type })}
              className="input-field"
            >
              <option value="activity">School Activity</option>
              <option value="exam">Examination</option>
              <option value="sports">Sports</option>
              <option value="cultural">Cultural</option>
              <option value="parent_meeting">Parent Meeting</option>
              <option value="holiday">Holiday</option>
            </select>
          </div>
          <input
            required
            placeholder="Short description"
            value={evForm.description}
            onChange={(e) => setEvForm({ ...evForm, description: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary !py-2 w-full">Add Calendar Event</button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addAnnouncement({
              ...annForm,
              publishedBy: "School Administrator",
              isPinned: false,
            });
            notify("Announcement published.", "success");
            setAnnForm({ ...annForm, title: "", body: "" });
          }}
          className="card-surface p-5 space-y-3"
        >
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#059669]" />
            Publish Announcement
          </h3>
          <input
            required
            placeholder="Announcement Headline"
            value={annForm.title}
            onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
            className="input-field"
          />
          <select
            value={annForm.audience}
            onChange={(e) => setAnnForm({ ...annForm, audience: e.target.value as typeof annForm.audience })}
            className="input-field"
          >
            <option value="public">Public Website + All Users</option>
            <option value="all">All Portal Users</option>
            <option value="parents">Parents Only</option>
            <option value="teachers">Teachers Only</option>
            <option value="students">Students Only</option>
          </select>
          <textarea
            rows={2}
            required
            placeholder="Announcement details..."
            value={annForm.body}
            onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-success !py-2 w-full">Publish Notice</button>
        </form>
      </div>

      {/* Midday Meal Lightweight Summary */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[#059669]" />
              Midday Meal Daily Headcount (Optional Lightweight Module)
            </h3>
            <p className="text-xs text-slate-500">
              Simple daily headcount log for school convenience; no external MDM integration claimed.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addMiddayMeal({
              date: mdmForm.date,
              totalServed: Number(mdmForm.totalServed),
              menuSummary: mdmForm.menuSummary,
              recordedBy: "Administrator",
            });
            notify("Midday meal headcount recorded.", "success");
          }}
          className="grid sm:grid-cols-4 gap-3"
        >
          <input
            type="date"
            value={mdmForm.date}
            onChange={(e) => setMdmForm({ ...mdmForm, date: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            min={0}
            value={mdmForm.totalServed}
            onChange={(e) => setMdmForm({ ...mdmForm, totalServed: Number(e.target.value) })}
            placeholder="Students Served"
            className="input-field"
          />
          <input
            value={mdmForm.menuSummary}
            onChange={(e) => setMdmForm({ ...mdmForm, menuSummary: e.target.value })}
            placeholder="Menu Summary"
            className="input-field"
          />
          <button type="submit" className="btn-primary !py-2">Record Meal Count</button>
        </form>

        <div className="grid sm:grid-cols-3 gap-3">
          {db.middayMeals.slice(0, 6).map((m) => (
            <div key={m.id} className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>{formatIndianDate(m.date)}</span>
                <span className="text-[#059669]">{m.totalServed} served</span>
              </div>
              <p className="text-slate-600 mt-1">{m.menuSummary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bilingual Parent Notification Templates */}
      <div className="card-surface p-5 space-y-3">
        <div>
          <h3 className="font-bold text-slate-900">
            Parent Notification Templates (English &amp; Kannada)
          </h3>
          <p className="text-xs text-slate-500">
            Automated SMS/WhatsApp dispatch is disabled until an authorized messaging provider is configured. Copy templates below for manual parent communication.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {db.notificationTemplates.map((tpl) => (
            <div key={tpl.id} className="rounded-lg border border-slate-200 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1E3A8A]">{tpl.title}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`${tpl.englishBody}\n\n${tpl.kannadaBody}`);
                    notify("Copied bilingual template to clipboard.", "info");
                  }}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
              <p className="text-slate-700">{tpl.englishBody}</p>
              <p className="text-slate-600 font-kn">{tpl.kannadaBody}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminReportsPanel() {
  const { db } = useVidyaPath();
  const { notify } = useToast();

  const exportAttendanceReport = () => {
    const headers = ["Date", "Class", "Section", "Subject", "Period", "Present", "Absent", "Late", "Excused"];
    const rows = db.attendanceSessions.map((sess) => {
      const recs = db.attendanceRecords.filter((r) => r.sessionId === sess.id);
      const sum = calculateAttendanceSummary(recs);
      return [
        sess.date,
        db.classes.find((c) => c.id === sess.classId)?.name || sess.classId,
        db.sections.find((s) => s.id === sess.sectionId)?.name || sess.sectionId,
        db.subjects.find((s) => s.id === sess.subjectId)?.name || sess.subjectId,
        sess.periodNumber,
        sum.present,
        sum.absent,
        sum.late,
        sum.excused,
      ];
    });
    downloadCsv(`vidyapath-attendance-report-${getTodayIST()}.csv`, headers, rows);
    notify("Exported attendance report CSV.", "success");
  };

  return (
    <div className="space-y-5">
      <div className="card-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-900">Administrative Reports &amp; Exports</h3>
          <p className="text-xs text-slate-500">
            All metrics are generated directly from recorded sessions and student records.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={exportAttendanceReport} className="btn-primary !py-2">
            <Download className="w-4 h-4" /> Export Attendance CSV
          </button>
          <button type="button" onClick={() => window.print()} className="btn-secondary !py-2">
            Print Summary
          </button>
        </div>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
            <tr>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Class / Sec</th>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4">Period</th>
              <th className="py-3 px-4">Present</th>
              <th className="py-3 px-4">Absent</th>
              <th className="py-3 px-4">Attendance %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {db.attendanceSessions.map((sess) => {
              const recs = db.attendanceRecords.filter((r) => r.sessionId === sess.id);
              const sum = calculateAttendanceSummary(recs);
              return (
                <tr key={sess.id}>
                  <td className="py-3 px-4 font-mono">{formatIndianDate(sess.date)}</td>
                  <td className="py-3 px-4 font-semibold">
                    {db.classes.find((c) => c.id === sess.classId)?.name}{" "}
                    {db.sections.find((s) => s.id === sess.sectionId)?.name}
                  </td>
                  <td className="py-3 px-4">
                    {db.subjects.find((s) => s.id === sess.subjectId)?.name}
                  </td>
                  <td className="py-3 px-4">P{sess.periodNumber}</td>
                  <td className="py-3 px-4 text-[#059669] font-semibold">{sum.present}</td>
                  <td className="py-3 px-4 text-rose-600 font-semibold">{sum.absent}</td>
                  <td className="py-3 px-4 font-bold">{sum.percentage ?? 0}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
