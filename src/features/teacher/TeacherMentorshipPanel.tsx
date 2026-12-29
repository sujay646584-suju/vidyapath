"use client";

import React, { useMemo, useState } from "react";
import { Award, HeartHandshake, Mic, MicOff, Plus, Sparkles } from "lucide-react";
import type { CompetitionLevel, InterestDomain } from "@/types/domain";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { INTEREST_DOMAINS } from "@/lib/repositories/seedData";
import { useToast } from "@/components/ui/ToastProvider";
import { formatIndianDate, getTodayIST } from "@/lib/utils";
import { calculateAttendanceSummary } from "@/lib/repositories/businessLogic";

export function TeacherMentorshipPanel() {
  const { db, currentUser, addMentorCheckin, recordParticipation } = useVidyaPath();
  const { notify } = useToast();
  const mentorId = currentUser?.linkedEntityId ?? "tch-1";

  const mentees = useMemo(
    () => db.students.filter((s) => s.mentorId === mentorId && s.status === "active"),
    [db.students, mentorId]
  );

  const [selectedStudentId, setSelectedStudentId] = useState(mentees[0]?.id ?? db.students[0]?.id ?? "");
  const [selectedAreas, setSelectedAreas] = useState<InterestDomain[]>(["Science"]);
  const [observation, setObservation] = useState("");
  const [recommended, setRecommended] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [shareWithParent, setShareWithParent] = useState(true);
  const [privateNote, setPrivateNote] = useState("");
  const [isListening, setIsListening] = useState(false);

  // Pratibha Karanji / Activity Recorder state
  const [partForm, setPartForm] = useState({
    studentId: mentees[0]?.id ?? db.students[0]?.id ?? "",
    title: "",
    category: "Pratibha Karanji",
    isPratibhaKaranji: true,
    competitionLevel: "Cluster" as CompetitionLevel,
    recognition: "",
  });

  const toggleArea = (area: InterestDomain) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  // Optional Browser Speech-to-Text Voice Observation
  const handleVoiceObservation = () => {
    type SpeechRecCtor = new () => {
      lang: string;
      interimResults: boolean;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      notify("Browser speech-to-text is not available on this device. Please type observation.", "info");
      return;
    }
    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = false;
    setIsListening(true);
    rec.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript ?? "";
      if (spoken) {
        setObservation((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    rec.onerror = () => {
      setIsListening(false);
      notify("Microphone permission was not granted or speech failed.", "info");
    };
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  const handleSaveCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAreas.length === 0) {
      notify("Select at least one explored area.", "error");
      return;
    }
    const res = addMentorCheckin({
      studentId: selectedStudentId,
      mentorId,
      academicYear: db.school.currentAcademicYear,
      date: getTodayIST(),
      exploredAreas: selectedAreas,
      observation: observation.trim(),
      recommendedOpportunity: recommended.trim(),
      followUpDate: followUpDate || undefined,
      shareSummaryWithParent: shareWithParent,
      privateStaffNote: privateNote.trim() || undefined,
    });
    if (res.ok) {
      notify("30-second Mentor Check-in saved.", "success");
      setObservation("");
      setRecommended("");
      setPrivateNote("");
    }
  };

  const handleRecordParticipation = (e: React.FormEvent) => {
    e.preventDefault();
    const res = recordParticipation({
      studentId: partForm.studentId,
      title: partForm.title.trim(),
      category: partForm.category,
      academicYear: db.school.currentAcademicYear,
      date: getTodayIST(),
      isPratibhaKaranji: partForm.isPratibhaKaranji,
      competitionLevel: partForm.competitionLevel,
      recognition: partForm.recognition.trim() || "Participant",
      verified: true,
    });
    if (res.ok) {
      notify("Recorded student activity / Pratibha Karanji participation.", "success");
      setPartForm({ ...partForm, title: "", recognition: "" });
    }
  };

  const selectedStudent = db.students.find((s) => s.id === selectedStudentId);
  const selectedAtt = calculateAttendanceSummary(
    db.attendanceRecords.filter((r) => r.studentId === selectedStudentId)
  );
  const studentCheckins = db.mentorCheckins.filter((c) => c.studentId === selectedStudentId);

  return (
    <div className="space-y-6">
      {/* 30-Second Mentor Check-in */}
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSaveCheckin} className="lg:col-span-7 card-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-[#059669]" />
                30-Second Mentor Check-in
              </h2>
              <p className="text-xs text-slate-500">
                Quick, encouraging observations. Interests evolve — never assign fixed labels or rankings.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Mentee</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="input-field"
              >
                {(mentees.length > 0 ? mentees : db.students).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.admissionNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Follow-up Date (Optional)
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Explored Areas (Tap to select)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {INTEREST_DOMAINS.map((domain) => {
                const active = selectedAreas.includes(domain);
                return (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => toggleArea(domain)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? "bg-[#1E3A8A] text-white border-[#1E3A8A]"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {domain}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">Brief Teacher Observation *</label>
              <button
                type="button"
                onClick={handleVoiceObservation}
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md border ${
                  isListening
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50"
                }`}
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                {isListening ? "Listening..." : "Voice Input (Optional)"}
              </button>
            </div>
            <textarea
              rows={2}
              required
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              placeholder="e.g. Participated actively in the school science exhibition and explained the model clearly."
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Recommended Next Opportunity *
            </label>
            <input
              required
              value={recommended}
              onChange={(e) => setRecommended(e.target.value)}
              placeholder="e.g. Encourage participation in next science club activity"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Private Staff-Only Note (Never shown to parents/public)
            </label>
            <input
              value={privateNote}
              onChange={(e) => setPrivateNote(e.target.value)}
              placeholder="Optional internal coordination note..."
              className="input-field text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={shareWithParent}
                onChange={(e) => setShareWithParent(e.target.checked)}
              />
              Share positive summary &amp; recommendation with student/parent
            </label>
            <button type="submit" className="btn-success">
              <Sparkles className="w-4 h-4" /> Save Check-in
            </button>
          </div>
        </form>

        {/* Mentee Snapshot & History */}
        <div className="lg:col-span-5 card-surface p-5 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">
            Mentee Snapshot: {selectedStudent?.name ?? "Select a student"}
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <div className="text-slate-500">Attendance</div>
              <div className="text-lg font-bold text-[#059669]">
                {selectedAtt.percentage !== null ? `${selectedAtt.percentage}%` : "No data"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
              <div className="text-slate-500">Recorded Check-ins</div>
              <div className="text-lg font-bold text-[#1E3A8A]">{studentCheckins.length}</div>
            </div>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {studentCheckins.length === 0 ? (
              <p className="text-xs text-slate-400">No previous mentor check-ins for this student.</p>
            ) : (
              studentCheckins.map((mc) => (
                <div key={mc.id} className="rounded-lg border border-slate-200 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold text-slate-800">
                    <span>{formatIndianDate(mc.date)}</span>
                    <span className="text-[10px] text-slate-500">
                      {mc.shareSummaryWithParent ? "Shared Summary" : "Private Only"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {mc.exploredAreas.map((a) => (
                      <span key={a} className="bg-blue-50 text-[#1E3A8A] px-2 py-0.5 rounded-full text-[10px]">
                        {a}
                      </span>
                    ))}
                  </div>
                  <p className="text-slate-700">{mc.observation}</p>
                  <p className="text-[#059669] font-medium">Next: {mc.recommendedOpportunity}</p>
                  {mc.privateStaffNote && (
                    <p className="text-amber-800 bg-amber-50 px-2 py-1 rounded text-[11px]">
                      Staff Note: {mc.privateStaffNote}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Pratibha Karanji & Activity Participation Tracker */}
      <form onSubmit={handleRecordParticipation} className="card-surface p-5 space-y-4">
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <Award className="w-5 h-5 text-[#D97706]" />
          Record Activity / Pratibha Karanji Competition Progression
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={partForm.studentId}
            onChange={(e) => setPartForm({ ...partForm, studentId: e.target.value })}
            className="input-field"
          >
            {db.students.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input
            required
            placeholder="Event / Competition Title"
            value={partForm.title}
            onChange={(e) => setPartForm({ ...partForm, title: e.target.value })}
            className="input-field"
          />
          <select
            value={partForm.category}
            onChange={(e) =>
              setPartForm({
                ...partForm,
                category: e.target.value,
                isPratibhaKaranji: e.target.value === "Pratibha Karanji",
              })
            }
            className="input-field"
          >
            <option value="Pratibha Karanji">Pratibha Karanji</option>
            <option value="Sports">Sports</option>
            <option value="Science">Science Exhibition</option>
            <option value="Arts & Drawing">Arts &amp; Drawing</option>
            <option value="Music">Music &amp; Cultural</option>
            <option value="Leadership">Leadership &amp; Public Speaking</option>
          </select>
          <select
            value={partForm.competitionLevel}
            onChange={(e) => setPartForm({ ...partForm, competitionLevel: e.target.value as CompetitionLevel })}
            className="input-field"
          >
            {["School", "Cluster", "Taluk", "District", "State", "National"].map((l) => (
              <option key={l} value={l}>{l} Level</option>
            ))}
          </select>
          <input
            placeholder="Recognition (e.g. Selected for Taluk)"
            value={partForm.recognition}
            onChange={(e) => setPartForm({ ...partForm, recognition: e.target.value })}
            className="input-field"
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary !py-2">
            <Plus className="w-4 h-4" /> Record Participation
          </button>
        </div>
      </form>
    </div>
  );
}
