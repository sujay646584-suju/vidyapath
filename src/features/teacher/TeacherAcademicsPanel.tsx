"use client";

import React, { useMemo, useState } from "react";
import { Download, FileText, GraduationCap, Plus, Save, Upload } from "lucide-react";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { useToast } from "@/components/ui/ToastProvider";
import { formatIndianDate, formatPercentage, getTodayIST } from "@/lib/utils";

export function TeacherStudyMaterialsPanel() {
  const { db, currentUser, addStudyMaterial, incrementMaterialDownload } = useVidyaPath();
  const { notify } = useToast();
  const teacherId = currentUser?.linkedEntityId ?? "tch-1";

  const [form, setForm] = useState({
    title: "",
    description: "",
    classId: "cls-7",
    sectionId: "sec-7a",
    subjectId: "sub-math",
    materialType: "notes" as "pdf" | "worksheet" | "homework" | "notes" | "image",
    fileName: "revision-notes.pdf",
    fileSizeKb: 160,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    if (sizeKb > 15360) {
      notify("File exceeds 15 MB limit.", "error");
      return;
    }
    setForm((prev) => ({ ...prev, fileName: file.name, fileSizeKb: sizeKb }));
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addStudyMaterial({
      ...form,
      academicYear: db.school.currentAcademicYear,
      uploadedBy: teacherId,
    });
    if (!res.ok) {
      notify(res.error || "Upload failed.", "error");
      return;
    }
    notify(`Uploaded study material '${form.title}'.`, "success");
    setForm({ ...form, title: "", description: "" });
  };

  const handleDownloadDemo = (id: string, title: string, fileName: string, description: string) => {
    incrementMaterialDownload(id);
    const blob = new Blob(
      [`VidyaPath Low-Data Study Pack\nTitle: ${title}\n\n${description}\n\n(Demonstration study material file)`],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleUpload} className="card-surface p-5 space-y-4">
        <div>
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Upload className="w-5 h-5 text-[#1E3A8A]" />
            Upload Low-Data Study Material / Homework
          </h2>
          <p className="text-xs text-slate-500">
            Students and linked parents in the selected class can view and download immediately.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
            required
            placeholder="Material Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <select
            value={form.classId}
            onChange={(e) => setForm({ ...form, classId: e.target.value })}
            className="input-field"
          >
            {db.classes.filter((c) => c.isEnabled).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={form.subjectId}
            onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
            className="input-field"
          >
            {db.subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <select
            value={form.materialType}
            onChange={(e) => setForm({ ...form, materialType: e.target.value as typeof form.materialType })}
            className="input-field"
          >
            <option value="notes">Lesson Notes</option>
            <option value="worksheet">Practice Worksheet</option>
            <option value="homework">Homework</option>
            <option value="pdf">PDF Guide</option>
            <option value="image">Diagram / Image</option>
          </select>
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.txt,.doc,.docx"
            onChange={handleFileChange}
            className="input-field text-xs"
          />
          <div className="flex items-center text-xs text-slate-600 px-2">
            File: <span className="font-mono ml-1 truncate">{form.fileName} ({form.fileSizeKb} KB)</span>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Brief description or instructions for students..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field sm:col-span-2 lg:col-span-3"
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" /> Publish Study Material
          </button>
        </div>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {db.studyMaterials.map((mat) => (
          <div key={mat.id} className="card-surface p-4 flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-bold uppercase bg-blue-50 text-[#1E3A8A] px-2 py-0.5 rounded">
                  {mat.materialType}
                </span>
                <span className="text-slate-500">
                  {db.classes.find((c) => c.id === mat.classId)?.name} •{" "}
                  {db.subjects.find((s) => s.id === mat.subjectId)?.name}
                </span>
                <span className="font-mono text-emerald-700">{mat.fileSizeKb} KB</span>
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">{mat.title}</h3>
              <p className="text-xs text-slate-600">{mat.description}</p>
              <div className="text-[11px] text-slate-400">
                Uploaded {formatIndianDate(mat.uploadedAt)} • {mat.downloadCount} downloads
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDownloadDemo(mat.id, mat.title, mat.fileName, mat.description)}
              className="btn-secondary !py-1.5 !px-3 text-xs shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeacherExamsMarksPanel() {
  const { db, currentUser, createAssessment, saveExamMarks } = useVidyaPath();
  const { notify } = useToast();
  const teacherId = currentUser?.linkedEntityId ?? "tch-1";

  const [selectedAssessmentId, setSelectedAssessmentId] = useState(db.assessments[0]?.id ?? "");
  const [newAsm, setNewAsm] = useState({
    name: "",
    type: "unit_test" as "class_test" | "unit_test" | "internal" | "midterm" | "final",
    classId: "cls-7",
    sectionId: "sec-7a",
    subjectId: "sub-math",
    maxMarks: 25,
    examDate: getTodayIST(),
  });

  const selectedAsm = db.assessments.find((a) => a.id === selectedAssessmentId);
  const classStudents = useMemo(() => {
    if (!selectedAsm) return [];
    return db.students.filter(
      (s) => s.status === "active" && s.classId === selectedAsm.classId && s.sectionId === selectedAsm.sectionId
    );
  }, [db.students, selectedAsm]);

  const [marksDraft, setMarksDraft] = useState<Record<string, { score: string; remarks: string }>>({});

  const getScoreValue = (studentId: string) => {
    if (marksDraft[studentId] !== undefined) return marksDraft[studentId].score;
    const existing = db.examMarks.find(
      (m) => m.assessmentId === selectedAssessmentId && m.studentId === studentId
    );
    return existing ? String(existing.obtainedMarks) : "";
  };

  const getRemarksValue = (studentId: string) => {
    if (marksDraft[studentId] !== undefined) return marksDraft[studentId].remarks;
    const existing = db.examMarks.find(
      (m) => m.assessmentId === selectedAssessmentId && m.studentId === studentId
    );
    return existing?.remarks ?? "";
  };

  const handleCreateAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createAssessment({
      ...newAsm,
      academicYear: db.school.currentAcademicYear,
      teacherId,
    });
    if (res.ok && res.data) {
      setSelectedAssessmentId(res.data.id);
      setNewAsm({ ...newAsm, name: "" });
      notify(`Created assessment '${res.data.name}'.`, "success");
    }
  };

  const handleSaveMarks = () => {
    if (!selectedAsm) return;
    const entries: Array<{ studentId: string; obtainedMarks: number; remarks?: string }> = [];
    for (const stu of classStudents) {
      const raw = getScoreValue(stu.id);
      if (raw === "") continue;
      entries.push({
        studentId: stu.id,
        obtainedMarks: Number(raw),
        remarks: getRemarksValue(stu.id),
      });
    }
    if (entries.length === 0) {
      notify("Enter marks for at least one student.", "error");
      return;
    }
    const res = saveExamMarks(selectedAsm.id, entries);
    if (!res.ok) {
      notify(res.error || "Invalid marks.", "error");
      return;
    }
    notify(`Saved validated marks for ${entries.length} students.`, "success");
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreateAssessment} className="card-surface p-5 space-y-3">
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-[#1E3A8A]" />
          Create New Examination / Assessment
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            required
            placeholder="Assessment Name (e.g. Unit Test 2)"
            value={newAsm.name}
            onChange={(e) => setNewAsm({ ...newAsm, name: e.target.value })}
            className="input-field lg:col-span-2"
          />
          <select
            value={newAsm.subjectId}
            onChange={(e) => setNewAsm({ ...newAsm, subjectId: e.target.value })}
            className="input-field"
          >
            {db.subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input
            type="number"
            min={5}
            max={100}
            value={newAsm.maxMarks}
            onChange={(e) => setNewAsm({ ...newAsm, maxMarks: Number(e.target.value) })}
            placeholder="Max Marks"
            className="input-field"
          />
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" /> Create
          </button>
        </div>
      </form>

      {/* Marks Entry Sheet */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#059669]" />
            <span className="font-bold text-slate-900 text-sm">Marks Entry Sheet</span>
          </div>
          <select
            value={selectedAssessmentId}
            onChange={(e) => {
              setSelectedAssessmentId(e.target.value);
              setMarksDraft({});
            }}
            className="input-field !w-auto max-w-md"
          >
            {db.assessments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} (Max {a.maxMarks})
              </option>
            ))}
          </select>
        </div>

        {selectedAsm && (
          <div className="space-y-3">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-y border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3">Student</th>
                    <th className="py-2.5 px-3">Obtained (Max {selectedAsm.maxMarks})</th>
                    <th className="py-2.5 px-3">%</th>
                    <th className="py-2.5 px-3">Teacher Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classStudents.map((stu) => {
                    const val = getScoreValue(stu.id);
                    const pct = val !== "" ? formatPercentage(Number(val), selectedAsm.maxMarks) : null;
                    return (
                      <tr key={stu.id}>
                        <td className="py-2.5 px-3 font-medium text-slate-900">{stu.name}</td>
                        <td className="py-2.5 px-3 w-36">
                          <input
                            type="number"
                            min={0}
                            max={selectedAsm.maxMarks}
                            value={val}
                            onChange={(e) =>
                              setMarksDraft((prev) => ({
                                ...prev,
                                [stu.id]: {
                                  score: e.target.value,
                                  remarks: getRemarksValue(stu.id),
                                },
                              }))
                            }
                            className="input-field !py-1.5"
                          />
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#1E3A8A]">
                          {pct !== null ? `${pct}%` : "—"}
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            value={getRemarksValue(stu.id)}
                            onChange={(e) =>
                              setMarksDraft((prev) => ({
                                ...prev,
                                [stu.id]: {
                                  score: getScoreValue(stu.id),
                                  remarks: e.target.value,
                                },
                              }))
                            }
                            placeholder="Encouraging note..."
                            className="input-field !py-1.5 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={handleSaveMarks} className="btn-success">
                <Save className="w-4 h-4" /> Save Validated Marks
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
