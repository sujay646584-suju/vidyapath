"use client";

import React, { useState } from "react";
import { Clock, Edit3, Plus, Trash2, Users, X } from "lucide-react";
import type { Teacher } from "@/types/domain";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { useToast } from "@/components/ui/ToastProvider";
import { normalizeIndianPhone } from "@/lib/validation/schemas";

export function AdminTeachersPanel() {
  const { db, addTeacher, updateTeacher } = useVidyaPath();
  const { notify } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [phoneDraft, setPhoneDraft] = useState("");
  const [form, setForm] = useState({
    employeeCode: "",
    name: "",
    nameKn: "",
    email: "",
    phone: "",
    qualification: "B.Sc., B.Ed.",
    specialization: "Science & Activities",
    subjectId: "sub-sci",
    isMentor: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let normalizedPhone: string | undefined;
    if (form.phone.trim()) {
      const n = normalizeIndianPhone(form.phone);
      if (!n) {
        notify("Enter a valid 10-digit Indian mobile number (or leave blank).", "error");
        return;
      }
      normalizedPhone = n;
    }
    const res = addTeacher({
      employeeCode: form.employeeCode.trim(),
      name: form.name.trim(),
      nameKn: form.nameKn.trim(),
      email: form.email.trim(),
      phone: normalizedPhone,
      qualification: form.qualification.trim(),
      specialization: form.specialization.trim(),
      assignedSubjectIds: [form.subjectId],
      assignedClassSectionIds: ["cls-7:sec-7a"],
      isClassTeacher: false,
      isMentor: form.isMentor,
      status: "active",
      joiningDate: new Date().toISOString().slice(0, 10),
    });
    if (res.ok) {
      notify(`Added teacher ${form.name}.`, "success");
      setShowAdd(false);
      setForm({ ...form, employeeCode: "", name: "", nameKn: "", email: "", phone: "" });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-[#1E3A8A]" />
          Teachers &amp; Mentors ({db.teachers.length})
        </h2>
        <button type="button" onClick={() => setShowAdd((v) => !v)} className="btn-primary !py-2">
          <Plus className="w-4 h-4" /> Add Teacher
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleSubmit} className="card-surface p-5 grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Employee Code (e.g. TCH-05)"
            value={form.employeeCode}
            onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-field"
          />
          <input
            placeholder="Qualification"
            value={form.qualification}
            onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            className="input-field"
          />
          <select
            value={form.subjectId}
            onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
            className="input-field"
          >
            {db.subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-700 px-2">
            <input
              type="checkbox"
              checked={form.isMentor}
              onChange={(e) => setForm({ ...form, isMentor: e.target.checked })}
            />
            Assign Mentor Role
          </label>
          <div className="sm:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Teacher</button>
          </div>
        </form>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {db.teachers.map((t) => (
          <div key={t.id} className="card-surface p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-500">{t.employeeCode}</span>
                <div className="flex items-center gap-1.5">
                  {t.isMentor && (
                    <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      Mentor
                    </span>
                  )}
                  <span className="text-[11px] font-semibold bg-blue-100 text-[#1E3A8A] px-2 py-0.5 rounded-full capitalize">
                    {t.status}
                  </span>
                </div>
              </div>
              <h3 className="font-bold text-slate-900 mt-1">{t.name}</h3>
              <p className="text-xs text-slate-500">{t.qualification} • {t.specialization}</p>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {t.assignedSubjectIds.map((sid) => {
                  const sub = db.subjects.find((s) => s.id === sid);
                  return (
                    <span key={sid} className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      {sub?.name ?? sid}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
              <span className="text-slate-500 truncate">{t.email}{t.phone ? ` • ${t.phone}` : ""}</span>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingTeacher(t);
                    setPhoneDraft(t.phone ?? "");
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => updateTeacher(t.id, { isMentor: !t.isMentor })}
                  className="font-semibold text-[#1E3A8A] hover:underline"
                >
                  {t.isMentor ? "Remove Mentor" : "Assign Mentor"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              let normalizedPhone: string | undefined;
              if (phoneDraft.trim()) {
                const n = normalizeIndianPhone(phoneDraft);
                if (!n) {
                  notify("Enter a valid 10-digit Indian mobile number (or leave blank).", "error");
                  return;
                }
                normalizedPhone = n;
              }
              updateTeacher(editingTeacher.id, {
                name: editingTeacher.name.trim(),
                email: editingTeacher.email.trim(),
                qualification: editingTeacher.qualification.trim(),
                specialization: editingTeacher.specialization.trim(),
                phone: normalizedPhone,
              });
              notify(`Updated teacher ${editingTeacher.name}.`, "success");
              setEditingTeacher(null);
            }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900">Edit Teacher Profile &amp; Contact</h3>
              <button type="button" onClick={() => setEditingTeacher(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={editingTeacher.name}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={editingTeacher.email}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, email: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Indian Mobile Number (Optional)
                </label>
                <input
                  value={phoneDraft}
                  onChange={(e) => setPhoneDraft(e.target.value)}
                  placeholder="+91 9XXXXXXXXX"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Qualification</label>
                <input
                  value={editingTeacher.qualification}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, qualification: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Specialization</label>
                <input
                  value={editingTeacher.specialization}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, specialization: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingTeacher(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Save Teacher</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function AdminClassesTimetablePanel() {
  const { db, toggleClassEnabled, addTimetableSlot, deleteTimetableSlot } = useVidyaPath();
  const { notify } = useToast();

  const [slotForm, setSlotForm] = useState({
    classId: "cls-7",
    sectionId: "sec-7a",
    dayOfWeek: "Thursday" as const,
    periodNumber: 7,
    startTime: "11:15",
    endTime: "11:45",
    durationMinutes: 30,
    slotType: "enrichment" as "academic" | "enrichment" | "break" | "assembly",
    subjectId: "sub-enr",
    teacherId: "tch-1",
    title: "Beyond the Classroom: Science & Robotics Exploration",
    location: "Activity Corner",
  });

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addTimetableSlot(slotForm);
    if (!res.ok) {
      notify(res.error || "Timetable conflict detected.", "error");
      return;
    }
    notify("Timetable period added.", "success");
  };

  return (
    <div className="space-y-6">
      {/* Configurable Grades 1-10 */}
      <div className="card-surface p-5 space-y-3">
        <div>
          <h3 className="font-bold text-slate-900">Configurable Grade Levels (Classes 1–10)</h3>
          <p className="text-xs text-slate-500">
            Toggle which grades are active for this institution. Grades 9–10 are supported by the software and disabled by default for Higher Primary Schools.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {db.classes.map((cls) => (
            <button
              key={cls.id}
              type="button"
              onClick={() => toggleClassEnabled(cls.id)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                cls.isEnabled
                  ? "border-[#1E3A8A] bg-blue-50 text-[#1E3A8A]"
                  : "border-slate-200 bg-slate-50 text-slate-400"
              }`}
            >
              <div className="font-bold text-sm">{cls.name}</div>
              <div className="text-[11px]">{cls.isEnabled ? "Enabled" : "Disabled"}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Beyond the Classroom & Short-Period Timetable Builder */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#D97706]" />
          <h3 className="font-bold text-slate-900">
            Configurable Timetable &amp; Beyond the Classroom Planner (Conflict-Checked)
          </h3>
        </div>

        <form onSubmit={handleAddSlot} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <select
            value={slotForm.dayOfWeek}
            onChange={(e) => setSlotForm({ ...slotForm, dayOfWeek: e.target.value as typeof slotForm.dayOfWeek })}
            className="input-field"
          >
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select
            value={slotForm.slotType}
            onChange={(e) => setSlotForm({ ...slotForm, slotType: e.target.value as typeof slotForm.slotType })}
            className="input-field"
          >
            <option value="academic">Academic Period</option>
            <option value="enrichment">Beyond the Classroom (Enrichment)</option>
            <option value="assembly">Assembly</option>
            <option value="break">Break</option>
          </select>
          <input
            type="time"
            value={slotForm.startTime}
            onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
            className="input-field"
          />
          <input
            type="time"
            value={slotForm.endTime}
            onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="Session Title"
            value={slotForm.title}
            onChange={(e) => setSlotForm({ ...slotForm, title: e.target.value })}
            className="input-field sm:col-span-2"
          />
          <select
            value={slotForm.teacherId}
            onChange={(e) => setSlotForm({ ...slotForm, teacherId: e.target.value })}
            className="input-field"
          >
            {db.teachers.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" /> Add Period
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-y border-slate-200 uppercase text-slate-500">
              <tr>
                <th className="py-2.5 px-3">Day</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Title</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Teacher</th>
                <th className="py-2.5 px-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.timetable.map((slot) => (
                <tr key={slot.id} className={slot.slotType === "enrichment" ? "bg-amber-50/50" : ""}>
                  <td className="py-2.5 px-3 font-medium">{slot.dayOfWeek}</td>
                  <td className="py-2.5 px-3 font-mono">{slot.startTime}–{slot.endTime}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{slot.title}</td>
                  <td className="py-2.5 px-3 capitalize">{slot.slotType}</td>
                  <td className="py-2.5 px-3">
                    {db.teachers.find((t) => t.id === slot.teacherId)?.name ?? "—"}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteTimetableSlot(slot.id)}
                      className="text-rose-600 hover:text-rose-800"
                      aria-label="Delete slot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
