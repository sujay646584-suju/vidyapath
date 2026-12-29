"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type {
  ActivityParticipation,
  Announcement,
  Assessment,
  AttendanceRecord,
  AttendanceSession,
  AttendanceStatus,
  AuthUser,
  CalendarEvent,
  Certificate,
  DataMode,
  ExamMark,
  InterestDomain,
  MentorCheckin,
  MiddayMealRecord,
  SchoolAchievement,
  SchoolActivity,
  SchoolProfile,
  Student,
  StudentGoal,
  StudyMaterial,
  Teacher,
  TimetableSlot,
  UserRole,
  VidyaPathDatabase,
} from "@/types/domain";
import { createInitialSeedData, DEMO_ACCOUNTS } from "./seedData";
import {
  createEmptyProductionDatabase,
  getActiveDataMode,
  isDemoModeAllowed,
  isProductionEnvironment,
} from "@/lib/database/mode";
import { createSupabaseBrowserClient } from "@/lib/database/supabaseClient";
import { generateId, getTodayIST } from "@/lib/utils";
import {
  findTimetableConflict,
  hasDuplicateAttendanceSession,
  validateMarkValue,
} from "./businessLogic";

const DB_STORAGE_KEY = "vidyapath_demo_db_v1";
const AUTH_STORAGE_KEY = "vidyapath_demo_auth_v1";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface VidyaPathContextValue {
  mode: DataMode;
  hydrated: boolean;
  db: VidyaPathDatabase;
  currentUser: AuthUser | null;
  demoAccounts: AuthUser[];
  // Auth
  loginAsDemoRole: (role: UserRole) => ActionResult<AuthUser>;
  loginWithCredentials: (email: string, password: string) => Promise<ActionResult<AuthUser>>;
  logout: () => void;
  resetDemoData: () => void;
  // Admin & School CMS
  updateSchoolProfile: (patch: Partial<SchoolProfile>) => ActionResult;
  toggleClassEnabled: (classId: string) => ActionResult;
  addStudent: (student: Omit<Student, "id" | "promotionHistory">) => ActionResult<Student>;
  updateStudent: (id: string, patch: Partial<Student>) => ActionResult;
  promoteStudent: (id: string, toClassId: string, toSectionId: string, remarks: string) => ActionResult;
  addTeacher: (teacher: Omit<Teacher, "id">) => ActionResult<Teacher>;
  updateTeacher: (id: string, patch: Partial<Teacher>) => ActionResult;
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => ActionResult<TimetableSlot>;
  deleteTimetableSlot: (id: string) => ActionResult;
  // Attendance
  submitAttendanceSession: (input: {
    classId: string;
    sectionId: string;
    subjectId: string;
    date: string;
    periodNumber: number;
    teacherId: string;
    entries: Array<{ studentId: string; status: AttendanceStatus; remarks?: string }>;
  }) => ActionResult<AttendanceSession>;
  correctAttendanceRecord: (
    recordId: string,
    newStatus: AttendanceStatus,
    reason: string
  ) => ActionResult;
  // Materials
  addStudyMaterial: (
    material: Omit<StudyMaterial, "id" | "uploadedAt" | "downloadCount">
  ) => ActionResult<StudyMaterial>;
  incrementMaterialDownload: (id: string) => void;
  // Exams & Marks
  createAssessment: (assessment: Omit<Assessment, "id">) => ActionResult<Assessment>;
  saveExamMarks: (
    assessmentId: string,
    entries: Array<{ studentId: string; obtainedMarks: number; remarks?: string }>
  ) => ActionResult;
  // Certificates
  issueCertificate: (
    cert: Omit<Certificate, "id" | "verificationCode" | "verified" | "issuedBy">
  ) => ActionResult<Certificate>;
  // Activities, Pratibha Karanji & Development
  addActivity: (activity: Omit<SchoolActivity, "id">) => ActionResult<SchoolActivity>;
  recordParticipation: (
    part: Omit<ActivityParticipation, "id" | "recordedBy">
  ) => ActionResult<ActivityParticipation>;
  upsertStudentInterest: (
    studentId: string,
    domain: InterestDomain,
    status: "exploring" | "active" | "tried",
    reflection?: string
  ) => ActionResult;
  addStudentGoal: (
    goal: Omit<StudentGoal, "id" | "createdAt">
  ) => ActionResult<StudentGoal>;
  toggleGoalStatus: (goalId: string) => ActionResult;
  addMentorCheckin: (checkin: Omit<MentorCheckin, "id">) => ActionResult<MentorCheckin>;
  // Achievements, Calendar, Announcements, MDM
  addAchievement: (ach: Omit<SchoolAchievement, "id">) => ActionResult<SchoolAchievement>;
  addCalendarEvent: (ev: Omit<CalendarEvent, "id">) => ActionResult<CalendarEvent>;
  addAnnouncement: (ann: Omit<Announcement, "id" | "publishedAt">) => ActionResult<Announcement>;
  addMiddayMeal: (meal: Omit<MiddayMealRecord, "id">) => ActionResult<MiddayMealRecord>;
}

const VidyaPathContext = createContext<VidyaPathContextValue | null>(null);

export function VidyaPathProvider({ children }: { children: React.ReactNode }) {
  const mode = useMemo<DataMode>(() => {
    try {
      return getActiveDataMode();
    } catch {
      return "demo";
    }
  }, []);

  const isProduction = useMemo(() => isProductionEnvironment(), []);
  const demoAllowed = useMemo(() => isDemoModeAllowed(), []);

  const [db, setDb] = useState<VidyaPathDatabase>(() =>
    isProductionEnvironment() ? createEmptyProductionDatabase() : createInitialSeedData()
  );
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (isProduction) {
      // Production never loads browser-local demo auth or fictional demo records.
      // Hydrate real Supabase Auth session if configured.
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setHydrated(true);
        return;
      }
      supabase.auth
        .getSession()
        .then(async ({ data }) => {
          const user = data.session?.user;
          if (!user) return;
          const { data: roleRow } = await supabase
            .from("role_assignments")
            .select("role")
            .eq("profile_id", user.id)
            .maybeSingle();
          const { data: profileRow } = await supabase
            .from("profiles")
            .select("full_name, full_name_kn")
            .eq("id", user.id)
            .maybeSingle();
          const role = (roleRow?.role as UserRole | undefined) ?? "student";
          const displayName =
            profileRow?.full_name ||
            (user.user_metadata?.full_name as string | undefined) ||
            user.email ||
            "User";
          const initials = displayName
            .split(/\s+/)
            .slice(0, 2)
            .map((p: string) => p[0]?.toUpperCase() || "")
            .join("") || "VP";
          setCurrentUser({
            id: user.id,
            role,
            name: displayName,
            nameKn: profileRow?.full_name_kn ?? undefined,
            email: user.email || "",
            avatarInitials: initials,
          });
        })
        .finally(() => setHydrated(true));
      return;
    }
    try {
      const savedDb = window.localStorage.getItem(DB_STORAGE_KEY);
      if (savedDb) {
        const parsed = JSON.parse(savedDb) as VidyaPathDatabase;
        if (parsed && parsed.version === 1 && parsed.school && Array.isArray(parsed.students)) {
          setDb(parsed);
        }
      }
      const savedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (savedAuth) {
        setCurrentUser(JSON.parse(savedAuth) as AuthUser);
      }
    } catch {
      // keep initial seed
    } finally {
      setHydrated(true);
    }
  }, [isProduction]);

  const persistDb = (updater: (prev: VidyaPathDatabase) => VidyaPathDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota error
      }
      return next;
    });
  };

  const withAudit = (
    prev: VidyaPathDatabase,
    action: string,
    entityType: string,
    entityId: string,
    details: string
  ) => ({
    id: generateId("aud"),
    action,
    entityType,
    entityId,
    actorName: currentUser?.name ?? "System",
    actorRole: currentUser?.role ?? ("admin" as UserRole),
    timestamp: new Date().toISOString(),
    details,
  });

  const loginAsDemoRole = (role: UserRole): ActionResult<AuthUser> => {
    if (!demoAllowed) {
      return {
        ok: false,
        error: "Demo role switching is disabled in production mode. Use authenticated sign-in.",
      };
    }
    const found = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (!found) return { ok: false, error: "Demo account not found." };
    setCurrentUser(found);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(found));
    } catch {
      // ignore
    }
    return { ok: true, data: found };
  };

  const loginWithCredentials = async (
    email: string,
    password: string
  ): Promise<ActionResult<AuthUser>> => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || password.trim().length < 4) {
      return { ok: false, error: "Enter a valid email and password." };
    }

    if (!demoAllowed) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        return {
          ok: false,
          error:
            "Production authentication requires a configured Supabase project. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
        };
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });
      if (error || !data.user) {
        return {
          ok: false,
          error: error?.message || "Invalid email or password.",
        };
      }
      const { data: roleRow } = await supabase
        .from("role_assignments")
        .select("role")
        .eq("profile_id", data.user.id)
        .maybeSingle();
      const { data: profileRow } = await supabase
        .from("profiles")
        .select("full_name, full_name_kn")
        .eq("id", data.user.id)
        .maybeSingle();

      const role = (roleRow?.role as UserRole | undefined) ?? "admin";
      const displayName =
        profileRow?.full_name ||
        (data.user.user_metadata?.full_name as string | undefined) ||
        data.user.email ||
        "School User";
      const initials =
        displayName
          .split(/\s+/)
          .slice(0, 2)
          .map((p: string) => p[0]?.toUpperCase() || "")
          .join("") || "VP";

      const authUser: AuthUser = {
        id: data.user.id,
        role,
        name: displayName,
        nameKn: profileRow?.full_name_kn ?? undefined,
        email: data.user.email || normalized,
        avatarInitials: initials,
      };
      setCurrentUser(authUser);
      return { ok: true, data: authUser };
    }

    const found = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === normalized);
    if (!found) {
      return {
        ok: false,
        error: "Invalid credentials. Use one of the demo emails or one-click role sign-in below.",
      };
    }
    if (password !== "demo1234" && password !== "vidyapath") {
      return {
        ok: false,
        error: "Invalid password. For Demo Mode accounts, use password 'demo1234'.",
      };
    }
    setCurrentUser(found);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(found));
    } catch {
      // ignore
    }
    return { ok: true, data: found };
  };

  const logout = () => {
    setCurrentUser(null);
    if (!demoAllowed) {
      const supabase = createSupabaseBrowserClient();
      supabase?.auth.signOut().catch(() => {});
    }
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const resetDemoData = () => {
    if (!demoAllowed) return;
    const fresh = createInitialSeedData();
    setDb(fresh);
    try {
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  };

  const updateSchoolProfile = (patch: Partial<SchoolProfile>): ActionResult => {
    persistDb((prev) => ({
      ...prev,
      school: { ...prev.school, ...patch },
      auditLogs: [
        withAudit(prev, "UPDATE_SCHOOL_CMS", "school_profile", "school", "Updated public school profile."),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const toggleClassEnabled = (classId: string): ActionResult => {
    persistDb((prev) => ({
      ...prev,
      classes: prev.classes.map((c) =>
        c.id === classId ? { ...c, isEnabled: !c.isEnabled } : c
      ),
    }));
    return { ok: true };
  };

  const addStudent = (
    student: Omit<Student, "id" | "promotionHistory">
  ): ActionResult<Student> => {
    if (
      db.students.some(
        (s) => s.admissionNumber.toLowerCase() === student.admissionNumber.toLowerCase()
      )
    ) {
      return { ok: false, error: "Admission number already exists." };
    }
    const created: Student = {
      ...student,
      id: generateId("stu"),
      promotionHistory: [],
    };
    persistDb((prev) => ({
      ...prev,
      students: [created, ...prev.students],
      parents: prev.parents.map((p) =>
        student.parentIds.includes(p.id)
          ? { ...p, linkedStudentIds: Array.from(new Set([...p.linkedStudentIds, created.id])) }
          : p
      ),
      auditLogs: [
        withAudit(prev, "CREATE_STUDENT", "student", created.id, `Registered ${created.name} (${created.admissionNumber}).`),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, data: created };
  };

  const updateStudent = (id: string, patch: Partial<Student>): ActionResult => {
    persistDb((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      auditLogs: [
        withAudit(prev, "UPDATE_STUDENT", "student", id, `Updated student record ${id}.`),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const promoteStudent = (
    id: string,
    toClassId: string,
    toSectionId: string,
    remarks: string
  ): ActionResult => {
    const stu = db.students.find((s) => s.id === id);
    if (!stu) return { ok: false, error: "Student not found." };
    const fromCls = db.classes.find((c) => c.id === stu.classId)?.name ?? stu.classId;
    const toCls = db.classes.find((c) => c.id === toClassId)?.name ?? toClassId;
    persistDb((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === id
          ? {
              ...s,
              classId: toClassId,
              sectionId: toSectionId,
              promotionHistory: [
                ...s.promotionHistory,
                {
                  academicYear: prev.school.currentAcademicYear,
                  fromClass: fromCls,
                  toClass: toCls,
                  date: getTodayIST(),
                  remarks: remarks || "Promoted",
                },
              ],
            }
          : s
      ),
      auditLogs: [
        withAudit(prev, "PROMOTE_STUDENT", "student", id, `Promoted ${stu.name} from ${fromCls} to ${toCls}.`),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const addTeacher = (teacher: Omit<Teacher, "id">): ActionResult<Teacher> => {
    const created: Teacher = { ...teacher, id: generateId("tch") };
    persistDb((prev) => ({
      ...prev,
      teachers: [created, ...prev.teachers],
      auditLogs: [
        withAudit(prev, "CREATE_TEACHER", "teacher", created.id, `Added teacher ${created.name}.`),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, data: created };
  };

  const updateTeacher = (id: string, patch: Partial<Teacher>): ActionResult => {
    persistDb((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
    return { ok: true };
  };

  const addTimetableSlot = (slot: Omit<TimetableSlot, "id">): ActionResult<TimetableSlot> => {
    const conflict = findTimetableConflict(db.timetable, slot);
    if (conflict) return { ok: false, error: conflict };
    const created: TimetableSlot = { ...slot, id: generateId("tt") };
    persistDb((prev) => ({
      ...prev,
      timetable: [...prev.timetable, created],
    }));
    return { ok: true, data: created };
  };

  const deleteTimetableSlot = (id: string): ActionResult => {
    persistDb((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((t) => t.id !== id),
    }));
    return { ok: true };
  };

  const submitAttendanceSession: VidyaPathContextValue["submitAttendanceSession"] = (input) => {
    if (input.entries.length === 0) {
      return { ok: false, error: "No students selected for attendance." };
    }
    if (
      hasDuplicateAttendanceSession(db.attendanceSessions, {
        classId: input.classId,
        sectionId: input.sectionId,
        date: input.date,
        periodNumber: input.periodNumber,
      })
    ) {
      return {
        ok: false,
        error:
          "Duplicate attendance prevented: Attendance for this class, section, date, and period has already been submitted.",
      };
    }

    const nowIso = new Date().toISOString();
    const session: AttendanceSession = {
      id: generateId("attsess"),
      academicYear: db.school.currentAcademicYear,
      classId: input.classId,
      sectionId: input.sectionId,
      subjectId: input.subjectId,
      date: input.date,
      periodNumber: input.periodNumber,
      teacherId: input.teacherId,
      submittedAt: nowIso,
      correctionCount: 0,
    };

    const records: AttendanceRecord[] = input.entries.map((entry) => ({
      id: generateId("ar"),
      sessionId: session.id,
      studentId: entry.studentId,
      classId: input.classId,
      sectionId: input.sectionId,
      subjectId: input.subjectId,
      academicYear: db.school.currentAcademicYear,
      date: input.date,
      periodNumber: input.periodNumber,
      status: entry.status,
      remarks: entry.remarks,
      recordedBy: input.teacherId,
      recordedAt: nowIso,
    }));

    persistDb((prev) => ({
      ...prev,
      attendanceSessions: [session, ...prev.attendanceSessions],
      attendanceRecords: [...records, ...prev.attendanceRecords],
      auditLogs: [
        withAudit(
          prev,
          "SUBMIT_ATTENDANCE",
          "attendance_session",
          session.id,
          `Submitted attendance for ${input.classId}/${input.sectionId} (${input.date}, Period ${input.periodNumber}) — ${records.length} students.`
        ),
        ...prev.auditLogs,
      ],
    }));

    return { ok: true, data: session };
  };

  const correctAttendanceRecord = (
    recordId: string,
    newStatus: AttendanceStatus,
    reason: string
  ): ActionResult => {
    if (!reason.trim()) return { ok: false, error: "Correction reason is required for audit log." };
    const existing = db.attendanceRecords.find((r) => r.id === recordId);
    if (!existing) return { ok: false, error: "Attendance record not found." };
    if (existing.status === newStatus) return { ok: false, error: "Status is unchanged." };

    const nowIso = new Date().toISOString();
    persistDb((prev) => ({
      ...prev,
      attendanceRecords: prev.attendanceRecords.map((r) =>
        r.id === recordId ? { ...r, status: newStatus } : r
      ),
      attendanceSessions: prev.attendanceSessions.map((s) =>
        s.id === existing.sessionId ? { ...s, correctionCount: s.correctionCount + 1 } : s
      ),
      attendanceCorrections: [
        {
          id: generateId("attcor"),
          sessionId: existing.sessionId,
          studentId: existing.studentId,
          previousStatus: existing.status,
          newStatus,
          reason,
          correctedBy: currentUser?.name ?? "Staff",
          correctedAt: nowIso,
        },
        ...prev.attendanceCorrections,
      ],
      auditLogs: [
        withAudit(
          prev,
          "CORRECT_ATTENDANCE",
          "attendance_record",
          recordId,
          `Changed status from ${existing.status} to ${newStatus}. Reason: ${reason}`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const addStudyMaterial: VidyaPathContextValue["addStudyMaterial"] = (material) => {
    if (material.fileSizeKb > 15360) {
      return { ok: false, error: "File exceeds 15 MB low-data limit." };
    }
    const created: StudyMaterial = {
      ...material,
      id: generateId("mat"),
      uploadedAt: getTodayIST(),
      downloadCount: 0,
    };
    persistDb((prev) => ({
      ...prev,
      studyMaterials: [created, ...prev.studyMaterials],
      auditLogs: [
        withAudit(prev, "UPLOAD_MATERIAL", "study_material", created.id, `Uploaded '${created.title}'.`),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, data: created };
  };

  const incrementMaterialDownload = (id: string) => {
    persistDb((prev) => ({
      ...prev,
      studyMaterials: prev.studyMaterials.map((m) =>
        m.id === id ? { ...m, downloadCount: m.downloadCount + 1 } : m
      ),
    }));
  };

  const createAssessment = (assessment: Omit<Assessment, "id">): ActionResult<Assessment> => {
    if (assessment.maxMarks <= 0) return { ok: false, error: "Maximum marks must be positive." };
    const created: Assessment = { ...assessment, id: generateId("asm") };
    persistDb((prev) => ({
      ...prev,
      assessments: [created, ...prev.assessments],
    }));
    return { ok: true, data: created };
  };

  const saveExamMarks: VidyaPathContextValue["saveExamMarks"] = (assessmentId, entries) => {
    const assessment = db.assessments.find((a) => a.id === assessmentId);
    if (!assessment) return { ok: false, error: "Assessment not found." };

    for (const entry of entries) {
      const err = validateMarkValue(entry.obtainedMarks, assessment.maxMarks);
      if (err) return { ok: false, error: err };
    }

    const nowDate = getTodayIST();
    persistDb((prev) => {
      const filtered = prev.examMarks.filter(
        (m) => !(m.assessmentId === assessmentId && entries.some((e) => e.studentId === m.studentId))
      );
      const added: ExamMark[] = entries.map((e) => ({
        id: generateId("mk"),
        assessmentId,
        studentId: e.studentId,
        obtainedMarks: e.obtainedMarks,
        maxMarks: assessment.maxMarks,
        remarks: e.remarks,
        enteredBy: currentUser?.linkedEntityId ?? currentUser?.name ?? "Staff",
        enteredAt: nowDate,
      }));
      return {
        ...prev,
        examMarks: [...added, ...filtered],
        auditLogs: [
          withAudit(
            prev,
            "SAVE_MARKS",
            "assessment",
            assessmentId,
            `Saved marks for ${entries.length} students in '${assessment.name}'.`
          ),
          ...prev.auditLogs,
        ],
      };
    });
    return { ok: true };
  };

  const issueCertificate: VidyaPathContextValue["issueCertificate"] = (cert) => {
    if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "teacher")) {
      return { ok: false, error: "Only authorized staff can issue official certificates." };
    }
    const yearPrefix = cert.academicYear.slice(0, 4) || "2025";
    const seq = String(db.certificates.length + 101).padStart(5, "0");
    const created: Certificate = {
      ...cert,
      id: generateId("cert"),
      verificationCode: `VP-${yearPrefix}-${seq}`,
      issuedBy: currentUser.name,
      verified: true,
    };
    persistDb((prev) => ({
      ...prev,
      certificates: [created, ...prev.certificates],
      auditLogs: [
        withAudit(
          prev,
          "ISSUE_CERTIFICATE",
          "certificate",
          created.id,
          `Issued ${created.verificationCode} (${created.title}).`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, data: created };
  };

  const addActivity = (activity: Omit<SchoolActivity, "id">): ActionResult<SchoolActivity> => {
    const created: SchoolActivity = { ...activity, id: generateId("act") };
    persistDb((prev) => ({
      ...prev,
      activities: [created, ...prev.activities],
    }));
    return { ok: true, data: created };
  };

  const recordParticipation: VidyaPathContextValue["recordParticipation"] = (part) => {
    const created: ActivityParticipation = {
      ...part,
      id: generateId("part"),
      recordedBy: currentUser?.linkedEntityId ?? currentUser?.name ?? "Staff",
    };
    persistDb((prev) => ({
      ...prev,
      participations: [created, ...prev.participations],
    }));
    return { ok: true, data: created };
  };

  const upsertStudentInterest = (
    studentId: string,
    domain: InterestDomain,
    status: "exploring" | "active" | "tried",
    reflection?: string
  ): ActionResult => {
    persistDb((prev) => {
      const exists = prev.studentInterests.find(
        (i) => i.studentId === studentId && i.domain === domain
      );
      if (exists) {
        return {
          ...prev,
          studentInterests: prev.studentInterests.map((i) =>
            i.id === exists.id
              ? { ...i, status, reflection: reflection ?? i.reflection, updatedAt: getTodayIST() }
              : i
          ),
        };
      }
      return {
        ...prev,
        studentInterests: [
          {
            id: generateId("int"),
            studentId,
            domain,
            status,
            reflection,
            updatedAt: getTodayIST(),
          },
          ...prev.studentInterests,
        ],
      };
    });
    return { ok: true };
  };

  const addStudentGoal = (goal: Omit<StudentGoal, "id" | "createdAt">): ActionResult<StudentGoal> => {
    const created: StudentGoal = { ...goal, id: generateId("goal"), createdAt: getTodayIST() };
    persistDb((prev) => ({
      ...prev,
      studentGoals: [created, ...prev.studentGoals],
    }));
    return { ok: true, data: created };
  };

  const toggleGoalStatus = (goalId: string): ActionResult => {
    persistDb((prev) => ({
      ...prev,
      studentGoals: prev.studentGoals.map((g) =>
        g.id === goalId
          ? { ...g, status: g.status === "achieved" ? "in_progress" : "achieved" }
          : g
      ),
    }));
    return { ok: true };
  };

  const addMentorCheckin = (checkin: Omit<MentorCheckin, "id">): ActionResult<MentorCheckin> => {
    const created: MentorCheckin = { ...checkin, id: generateId("mc") };
    persistDb((prev) => ({
      ...prev,
      mentorCheckins: [created, ...prev.mentorCheckins],
      auditLogs: [
        withAudit(prev, "MENTOR_CHECKIN", "mentor_checkin", created.id, `Recorded 30s mentor check-in for ${checkin.studentId}.`),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, data: created };
  };

  const addAchievement = (ach: Omit<SchoolAchievement, "id">): ActionResult<SchoolAchievement> => {
    const created: SchoolAchievement = { ...ach, id: generateId("ach") };
    persistDb((prev) => ({
      ...prev,
      achievements: [created, ...prev.achievements],
    }));
    return { ok: true, data: created };
  };

  const addCalendarEvent = (ev: Omit<CalendarEvent, "id">): ActionResult<CalendarEvent> => {
    const created: CalendarEvent = { ...ev, id: generateId("ev") };
    persistDb((prev) => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, created].sort((a, b) => a.date.localeCompare(b.date)),
    }));
    return { ok: true, data: created };
  };

  const addAnnouncement = (
    ann: Omit<Announcement, "id" | "publishedAt">
  ): ActionResult<Announcement> => {
    const created: Announcement = { ...ann, id: generateId("ann"), publishedAt: getTodayIST() };
    persistDb((prev) => ({
      ...prev,
      announcements: [created, ...prev.announcements],
    }));
    return { ok: true, data: created };
  };

  const addMiddayMeal = (meal: Omit<MiddayMealRecord, "id">): ActionResult<MiddayMealRecord> => {
    const created: MiddayMealRecord = { ...meal, id: generateId("mdm") };
    persistDb((prev) => ({
      ...prev,
      middayMeals: [created, ...prev.middayMeals],
    }));
    return { ok: true, data: created };
  };

  return (
    <VidyaPathContext.Provider
      value={{
        mode,
        hydrated,
        db,
        currentUser,
        demoAccounts: DEMO_ACCOUNTS,
        loginAsDemoRole,
        loginWithCredentials,
        logout,
        resetDemoData,
        updateSchoolProfile,
        toggleClassEnabled,
        addStudent,
        updateStudent,
        promoteStudent,
        addTeacher,
        updateTeacher,
        addTimetableSlot,
        deleteTimetableSlot,
        submitAttendanceSession,
        correctAttendanceRecord,
        addStudyMaterial,
        incrementMaterialDownload,
        createAssessment,
        saveExamMarks,
        issueCertificate,
        addActivity,
        recordParticipation,
        upsertStudentInterest,
        addStudentGoal,
        toggleGoalStatus,
        addMentorCheckin,
        addAchievement,
        addCalendarEvent,
        addAnnouncement,
        addMiddayMeal,
      }}
    >
      {children}
    </VidyaPathContext.Provider>
  );
}

export function useVidyaPath() {
  const ctx = useContext(VidyaPathContext);
  if (!ctx) {
    throw new Error("useVidyaPath must be used within VidyaPathProvider");
  }
  return ctx;
}
