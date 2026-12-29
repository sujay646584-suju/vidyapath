import type { DataMode, VidyaPathDatabase } from "@/types/domain";
import { createInitialSeedData } from "@/lib/repositories/seedData";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL.startsWith("http")
  );
}

/**
 * Production environment is explicitly enabled via NEXT_PUBLIC_APP_ENV=production
 * or NEXT_PUBLIC_DATA_MODE=supabase.
 * In production mode:
 * - No Evaluator Quick-Switch
 * - No Demo password hints
 * - No Reset Demo Data controls
 * - No fictional student/achievement/certificate data presented as real school records
 */
export function isProductionEnvironment(): boolean {
  return (
    process.env.NEXT_PUBLIC_APP_ENV === "production" ||
    process.env.NEXT_PUBLIC_DATA_MODE === "supabase"
  );
}

export function isDemoModeAllowed(): boolean {
  if (isProductionEnvironment()) return false;
  return !isSupabaseConfigured() || process.env.NEXT_PUBLIC_DATA_MODE === "demo";
}

export function getActiveDataMode(): DataMode {
  if (isProductionEnvironment()) {
    return "supabase";
  }
  if (process.env.NEXT_PUBLIC_DATA_MODE === "demo") {
    return "demo";
  }
  return isSupabaseConfigured() ? "supabase" : "demo";
}

/**
 * Clean, empty production database shell used when Production Mode is active
 * and no real school records have been provisioned yet.
 * Preserves only configurable school metadata placeholders (explicitly marked editable)
 * and standard Karnataka grade/subject templates — ZERO fictional students, marks,
 * certificates, or school achievements.
 */
export function createEmptyProductionDatabase(): VidyaPathDatabase {
  const base = createInitialSeedData();
  return {
    version: 1,
    school: {
      ...base.school,
      isDemonstrationData: false,
      principalName: "Administrator setup pending",
      principalMessage:
        "Welcome to the VidyaPath school portal. Official institutional information will appear here once updated by the school administrator.",
      establishedNote:
        "Official school profile details are editable by the authorized school administrator.",
      contactNote:
        "Official school contact information can be updated from Administrator Settings.",
      contactEmailPlaceholder: "Not yet configured",
      contactPhonePlaceholder: "Not yet configured",
      facilities: [],
    },
    academicYears: base.academicYears,
    classes: base.classes,
    sections: [],
    subjects: base.subjects,
    teachers: [],
    parents: [],
    students: [],
    timetable: [],
    attendanceSessions: [],
    attendanceRecords: [],
    attendanceCorrections: [],
    studyMaterials: [],
    assessments: [],
    examMarks: [],
    certificates: [],
    activities: [],
    participations: [],
    studentInterests: [],
    studentGoals: [],
    mentorCheckins: [],
    achievements: [],
    calendarEvents: [],
    announcements: [],
    middayMeals: [],
    auditLogs: [],
    notificationTemplates: base.notificationTemplates,
  };
}
