"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Download,
  Eye,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import type { Student } from "@/types/domain";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { useToast } from "@/components/ui/ToastProvider";
import { downloadCsv, formatIndianDate, getTodayIST } from "@/lib/utils";
import {
  calculateAttendanceSummary,
  calculateMarksAggregate,
  parseSatsCsv,
} from "@/lib/repositories/businessLogic";

export function AdminStudentsPanel() {
  const { db, addStudent, updateStudent, promoteStudent } = useVidyaPath();
  const { notify } = useToast();

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCsvImport, setShowCsvImport] = useState(false);
  const [csvText, setCsvText] = useState(
    "admissionNumber,satsNumber,name,dateOfBirth,gender,village\nGHPSA-2025-099,SATS-DEMO-9099,Rohan M.,2013-04-12,Male,Attigatta"
  );
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Add Student Form state
  const [form, setForm] = useState({
    admissionNumber: "",
    satsNumber: "",
    name: "",
    nameKn: "",
    dateOfBirth: "2013-06-15",
    gender: "Female" as "Female" | "Male" | "Other",
    classId: "cls-7",
    sectionId: "sec-7a",
    mentorId: "tch-1",
    parentId: "",
    village: "Attigatta",
  });

  const filtered = useMemo(() => {
    return db.students
      .filter((s) => (classFilter === "all" ? true : s.classId === classFilter))
      .filter((s) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.admissionNumber.toLowerCase().includes(q) ||
          (s.satsNumber ?? "").toLowerCase().includes(q) ||
          s.village.toLowerCase().includes(q)
        );
      });
  }, [db.students, classFilter, search]);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addStudent({
      admissionNumber: form.admissionNumber.trim(),
      satsNumber: form.satsNumber.trim() || undefined,
      name: form.name.trim(),
      nameKn: form.nameKn.trim(),
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      classId: form.classId,
      sectionId: form.sectionId,
      academicYear: db.school.currentAcademicYear,
      admissionDate: getTodayIST(),
      mentorId: form.mentorId || undefined,
      parentIds: form.parentId ? [form.parentId] : [],
      status: "active",
      village: form.village.trim() || "Attigatta",
    });

    if (!res.ok) {
      notify(res.error || "Could not add student.", "error");
      return;
    }
    notify(`Registered student ${form.name}.`, "success");
    setShowAddForm(false);
    setForm({ ...form, admissionNumber: "", satsNumber: "", name: "", nameKn: "" });
  };

  const handleExportSatsCsv = () => {
    const headers = [
      "AdmissionNumber",
      "SATSNumber",
      "StudentName",
      "DOB",
      "Gender",
      "Class",
      "Section",
      "AcademicYear",
      "Village",
      "Status",
    ];
    const rows = filtered.map((s) => [
      s.admissionNumber,
      s.satsNumber || "",
      s.name,
      s.dateOfBirth,
      s.gender,
      db.classes.find((c) => c.id === s.classId)?.name || s.classId,
      db.sections.find((sec) => sec.id === s.sectionId)?.name || s.sectionId,
      s.academicYear,
      s.village,
      s.status,
    ]);
    downloadCsv(`vidyapath-sats-students-${getTodayIST()}.csv`, headers, rows);
    notify("Exported SATS-compatible CSV.", "success");
  };

  const handleImportSatsCsv = () => {
    const { validRows, errors } = parseSatsCsv(csvText);
    if (validRows.length === 0) {
      notify(errors[0] || "No valid student rows found in CSV.", "error");
      return;
    }
    let added = 0;
    for (const row of validRows) {
      const res = addStudent({
        admissionNumber: row.admissionNumber,
        satsNumber: row.satsNumber || undefined,
        name: row.name,
        nameKn: "",
        dateOfBirth: row.dateOfBirth,
        gender: row.gender,
        classId: "cls-7",
        sectionId: "sec-7a",
        academicYear: db.school.currentAcademicYear,
        admissionDate: getTodayIST(),
        mentorId: "tch-1",
        parentIds: [],
        status: "active",
        village: row.village,
      });
      if (res.ok) added++;
    }
    notify(`Imported ${added} student(s) from SATS CSV.`, "success");
    setShowCsvImport(false);
  };

  const handlePromote = (student: Student) => {
    const currentCls = db.classes.find((c) => c.id === student.classId);
    const nextCls = db.classes.find((c) => c.gradeNumber === (currentCls?.gradeNumber ?? 7) + 1);
    if (!nextCls) {
      notify("No higher grade configured.", "error");
      return;
    }
    const nextSec = db.sections.find((s) => s.classId === nextCls.id) ?? db.sections[0];
    const res = promoteStudent(student.id, nextCls.id, nextSec.id, "Annual promotion");
    if (res.ok) notify(`Promoted ${student.name} to ${nextCls.name}.`, "success");
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, admission #, SATS..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="input-field !w-auto"
          >
            <option value="all">All Classes</option>
            {db.classes.filter((c) => c.isEnabled).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleExportSatsCsv} className="btn-secondary !py-2">
            <Download className="w-4 h-4" />
            SATS CSV Export
          </button>
          <button
            type="button"
            onClick={() => setShowCsvImport((v) => !v)}
            className="btn-secondary !py-2"
          >
            <Upload className="w-4 h-4" />
            CSV Import
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="btn-primary !py-2"
          >
            <Plus className="w-4 h-4" />
            Register Student
          </button>
        </div>
      </div>

      {/* SATS CSV Import Drawer */}
      {showCsvImport && (
        <div className="card-surface p-5 space-y-3 border-blue-200 bg-blue-50/40">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              SATS-Compatible CSV Import (Authorized Offline Data Tool)
            </h3>
            <button type="button" onClick={() => setShowCsvImport(false)}>
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>
          <p className="text-xs text-slate-600">
            Paste CSV rows with columns: <code className="font-mono">admissionNumber,satsNumber,name,dateOfBirth,gender,village</code>. Note: VidyaPath does not claim unofficial direct SATS API integration.
          </p>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="input-field font-mono text-xs"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCsvImport(false)} className="btn-secondary !py-1.5">
              Cancel
            </button>
            <button type="button" onClick={handleImportSatsCsv} className="btn-primary !py-1.5">
              Import Students
            </button>
          </div>
        </div>
      )}

      {/* Register Student Form */}
      {showAddForm && (
        <form onSubmit={handleAddStudent} className="card-surface p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900">Register New Student</h3>
            <button type="button" onClick={() => setShowAddForm(false)}>
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admission Number *</label>
              <input
                required
                value={form.admissionNumber}
                onChange={(e) => setForm({ ...form, admissionNumber: e.target.value })}
                placeholder="GHPSA-2025-050"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SATS Number (Optional)</label>
              <input
                value={form.satsNumber}
                onChange={(e) => setForm({ ...form, satsNumber: e.target.value })}
                placeholder="SATS-DEMO-..."
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name (English) *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Sample Student"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Name (Kannada)</label>
              <input
                value={form.nameKn}
                onChange={(e) => setForm({ ...form, nameKn: e.target.value })}
                placeholder="ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                required
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as "Female" | "Male" | "Other" })}
                className="input-field"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
              <select
                value={form.classId}
                onChange={(e) => {
                  const cid = e.target.value;
                  const firstSec = db.sections.find((s) => s.classId === cid)?.id ?? db.sections[0].id;
                  setForm({ ...form, classId: cid, sectionId: firstSec });
                }}
                className="input-field"
              >
                {db.classes.filter((c) => c.isEnabled).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Mentor</label>
              <select
                value={form.mentorId}
                onChange={(e) => setForm({ ...form, mentorId: e.target.value })}
                className="input-field"
              >
                <option value="">Unassigned</option>
                {db.teachers.filter((t) => t.isMentor).map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Link Parent Account</label>
              <select
                value={form.parentId}
                onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                className="input-field"
              >
                <option value="">None yet</option>
                {db.parents.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.relation})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Village / Locality</label>
              <input
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Student Record
            </button>
          </div>
        </form>
      )}

      {/* Students Table */}
      <div className="card-surface overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 px-4">Admission #</th>
              <th className="py-3 px-4">Student Name</th>
              <th className="py-3 px-4">Class / Sec</th>
              <th className="py-3 px-4">Mentor</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((s) => {
              const cls = db.classes.find((c) => c.id === s.classId);
              const sec = db.sections.find((x) => x.id === s.sectionId);
              const mentor = db.teachers.find((t) => t.id === s.mentorId);
              return (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{s.admissionNumber}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{s.name}</div>
                    <div className="text-xs text-slate-500">{s.nameKn || s.village}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-700">
                    {cls?.name} {sec?.name}
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-xs">{mentor?.name ?? "Unassigned"}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${
                        s.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(s)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                    >
                      <Eye className="w-3.5 h-3.5" /> Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingStudent(s)}
                      className="text-xs font-semibold text-amber-700 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePromote(s)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:underline"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" /> Promote
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateStudent(s.id, {
                          status: s.status === "active" ? "inactive" : "active",
                        })
                      }
                      className="text-xs text-slate-500 hover:text-slate-900"
                    >
                      {s.status === "active" ? "Archive" : "Reactivate"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateStudent(editingStudent.id, {
                name: editingStudent.name.trim(),
                nameKn: editingStudent.nameKn.trim(),
                village: editingStudent.village.trim(),
                classId: editingStudent.classId,
                sectionId: editingStudent.sectionId,
                mentorId: editingStudent.mentorId || undefined,
                pendingAdminApproval: false,
              });
              notify(`Updated student ${editingStudent.name}.`, "success");
              setEditingStudent(null);
            }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900">Edit Student Record</h3>
              <button type="button" onClick={() => setEditingStudent(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name *</label>
                <input
                  required
                  value={editingStudent.name}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kannada Name</label>
                <input
                  value={editingStudent.nameKn}
                  onChange={(e) => setEditingStudent({ ...editingStudent, nameKn: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                <select
                  value={editingStudent.classId}
                  onChange={(e) => setEditingStudent({ ...editingStudent, classId: e.target.value })}
                  className="input-field"
                >
                  {db.classes.filter((c) => c.isEnabled).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mentor</label>
                <select
                  value={editingStudent.mentorId ?? ""}
                  onChange={(e) => setEditingStudent({ ...editingStudent, mentorId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Unassigned</option>
                  {db.teachers.filter((t) => t.isMentor).map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Village / Locality</label>
                <input
                  value={editingStudent.village}
                  onChange={(e) => setEditingStudent({ ...editingStudent, village: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingStudent(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Student Full Profile Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{selectedStudent.name}</h3>
                <p className="text-xs text-slate-500">
                  {selectedStudent.admissionNumber} • {selectedStudent.satsNumber || "No SATS"} • DOB:{" "}
                  {formatIndianDate(selectedStudent.dateOfBirth)}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedStudent(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {(() => {
              const att = calculateAttendanceSummary(
                db.attendanceRecords.filter((r) => r.studentId === selectedStudent.id)
              );
              const marks = calculateMarksAggregate(
                db.examMarks.filter((m) => m.studentId === selectedStudent.id)
              );
              const certs = db.certificates.filter((c) => c.studentId === selectedStudent.id);
              const interests = db.studentInterests.filter((i) => i.studentId === selectedStudent.id);
              const checkins = db.mentorCheckins.filter((m) => m.studentId === selectedStudent.id);

              return (
                <div className="space-y-4 text-sm">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                      <div className="text-xs text-slate-500">Attendance</div>
                      <div className="text-lg font-bold text-[#059669]">
                        {att.percentage !== null ? `${att.percentage}%` : "No data"}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                      <div className="text-xs text-slate-500">Exam Avg</div>
                      <div className="text-lg font-bold text-[#1E3A8A]">
                        {marks.percentage !== null ? `${marks.percentage}%` : "No data"}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                      <div className="text-xs text-slate-500">Certificates</div>
                      <div className="text-lg font-bold text-[#D97706]">{certs.length}</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase text-slate-500 mb-1.5">Explored Interests</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {interests.length === 0 ? (
                        <span className="text-xs text-slate-400">None recorded yet.</span>
                      ) : (
                        interests.map((i) => (
                          <span key={i.id} className="text-xs bg-blue-50 text-[#1E3A8A] px-2.5 py-1 rounded-full font-medium">
                            {i.domain} ({i.status})
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase text-slate-500 mb-1.5">Mentor Check-ins</h4>
                    {checkins.length === 0 ? (
                      <p className="text-xs text-slate-400">No mentor check-ins yet.</p>
                    ) : (
                      checkins.map((c) => (
                        <div key={c.id} className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
                          <div className="font-semibold text-slate-800">{formatIndianDate(c.date)}</div>
                          <p className="text-slate-600">{c.observation}</p>
                          <p className="text-[#059669]">Next: {c.recommendedOpportunity}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
