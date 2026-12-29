"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { useToast } from "@/components/ui/ToastProvider";

export function AdminCmsSettingsPanel() {
  const { db, updateSchoolProfile } = useVidyaPath();
  const { notify } = useToast();

  const [form, setForm] = useState({
    name: db.school.name,
    nameKn: db.school.nameKn,
    introduction: db.school.introduction,
    mission: db.school.mission,
    vision: db.school.vision,
    principalMessage: db.school.principalMessage,
    principalName: db.school.principalName,
    contactAddress: db.school.contactAddress,
    contactEmailPlaceholder: db.school.contactEmailPlaceholder,
    contactPhonePlaceholder: db.school.contactPhonePlaceholder,
    gradesOffered: db.school.gradesOffered,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolProfile(form);
    notify("Public School Website CMS content updated.", "success");
  };

  return (
    <form onSubmit={handleSave} className="card-surface p-6 space-y-5 max-w-4xl">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Public School Website CMS &amp; Institutional Settings
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Changes saved here immediately update the public Home, About, and Contact pages.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">School Name (English)</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">School Name (Kannada)</label>
          <input
            value={form.nameKn}
            onChange={(e) => setForm({ ...form, nameKn: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Headmaster / Principal Name</label>
          <input
            value={form.principalName}
            onChange={(e) => setForm({ ...form, principalName: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Grades Offered Label</label>
          <input
            value={form.gradesOffered}
            onChange={(e) => setForm({ ...form, gradesOffered: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">School Introduction</label>
        <textarea
          rows={3}
          value={form.introduction}
          onChange={(e) => setForm({ ...form, introduction: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Mission</label>
          <textarea
            rows={2}
            value={form.mission}
            onChange={(e) => setForm({ ...form, mission: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Vision</label>
          <textarea
            rows={2}
            value={form.vision}
            onChange={(e) => setForm({ ...form, vision: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Principal&apos;s Message</label>
        <textarea
          rows={2}
          value={form.principalMessage}
          onChange={(e) => setForm({ ...form, principalMessage: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Address</label>
          <input
            value={form.contactAddress}
            onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
          <input
            value={form.contactEmailPlaceholder}
            onChange={(e) => setForm({ ...form, contactEmailPlaceholder: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Official Telephone</label>
          <input
            value={form.contactPhonePlaceholder}
            onChange={(e) => setForm({ ...form, contactPhonePlaceholder: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary">
          <Save className="w-4 h-4" /> Save School CMS Settings
        </button>
      </div>
    </form>
  );
}
