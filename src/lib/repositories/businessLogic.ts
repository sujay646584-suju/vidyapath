import type {
  AttendanceRecord,
  AttendanceSession,
  ExamMark,
  Student,
  TimetableSlot,
} from "@/types/domain";
import { formatPercentage } from "@/lib/utils";

/**
 * Prevents duplicate attendance sessions for the same class, section, date, and period.
 */
export function hasDuplicateAttendanceSession(
  sessions: AttendanceSession[],
  candidate: Pick<AttendanceSession, "classId" | "sectionId" | "date" | "periodNumber">
): boolean {
  return sessions.some(
    (s) =>
      s.classId === candidate.classId &&
      s.sectionId === candidate.sectionId &&
      s.date === candidate.date &&
      s.periodNumber === candidate.periodNumber
  );
}

/**
 * Calculates attendance summary strictly over RECORDED sessions.
 * Missing/unrecorded sessions are never treated as absences.
 */
export function calculateAttendanceSummary(records: AttendanceRecord[]) {
  const totalRecorded = records.length;
  const present = records.filter((r) => r.status === "present").length;
  const late = records.filter((r) => r.status === "late").length;
  const excused = records.filter((r) => r.status === "excused").length;
  const absent = records.filter((r) => r.status === "absent").length;
  // Present + Late + Excused count as attended/permitted; only recorded sessions in denominator
  const attendedCount = present + late + excused;
  const percentage = totalRecorded > 0 ? formatPercentage(attendedCount, totalRecorded) : null;

  return {
    totalRecorded,
    present,
    absent,
    late,
    excused,
    percentage,
  };
}

/**
 * Non-punitive Attendance Concern Alert:
 * Flags students who have >= threshold consecutive 'absent' records (default 2)
 * so teachers/mentors can follow up supportively with the family.
 */
export function detectAttendanceConcerns(
  students: Student[],
  records: AttendanceRecord[],
  consecutiveThreshold = 2
) {
  const alerts: {
    student: Student;
    consecutiveAbsences: number;
    latestDate: string;
  }[] = [];

  for (const student of students) {
    if (student.status !== "active") continue;
    const studentRecs = records
      .filter((r) => r.studentId === student.id)
      .sort((a, b) => `${b.date}-${b.periodNumber}`.localeCompare(`${a.date}-${a.periodNumber}`));

    let consecutive = 0;
    for (const rec of studentRecs) {
      if (rec.status === "absent") {
        consecutive += 1;
      } else {
        break;
      }
    }

    if (consecutive >= consecutiveThreshold && studentRecs[0]) {
      alerts.push({
        student,
        consecutiveAbsences: consecutive,
        latestDate: studentRecs[0].date,
      });
    }
  }

  return alerts;
}

/**
 * Validates teacher and class-section timetable conflicts.
 */
export function findTimetableConflict(
  existingSlots: TimetableSlot[],
  candidate: Omit<TimetableSlot, "id">
): string | null {
  for (const slot of existingSlots) {
    if (slot.dayOfWeek !== candidate.dayOfWeek) continue;
    const overlaps =
      candidate.startTime < slot.endTime && candidate.endTime > slot.startTime;
    if (!overlaps) continue;

    if (slot.classId === candidate.classId && slot.sectionId === candidate.sectionId) {
      return `Class/Section already has '${slot.title}' scheduled from ${slot.startTime} to ${slot.endTime} on ${slot.dayOfWeek}.`;
    }
    if (candidate.teacherId && slot.teacherId && slot.teacherId === candidate.teacherId) {
      return `Selected teacher is already assigned to '${slot.title}' from ${slot.startTime} to ${slot.endTime} on ${slot.dayOfWeek}.`;
    }
  }
  return null;
}

/**
 * Validates marks range and calculates aggregate student exam summary.
 */
export function validateMarkValue(obtained: number, maxMarks: number): string | null {
  if (Number.isNaN(obtained) || Number.isNaN(maxMarks)) return "Marks must be valid numbers.";
  if (maxMarks <= 0) return "Maximum marks must be greater than zero.";
  if (obtained < 0) return "Obtained marks cannot be negative.";
  if (obtained > maxMarks) return `Obtained marks (${obtained}) cannot exceed maximum marks (${maxMarks}).`;
  return null;
}

export function calculateMarksAggregate(marks: ExamMark[]) {
  const totalObtained = marks.reduce((sum, m) => sum + m.obtainedMarks, 0);
  const totalMax = marks.reduce((sum, m) => sum + m.maxMarks, 0);
  const percentage = totalMax > 0 ? formatPercentage(totalObtained, totalMax) : null;
  return { totalObtained, totalMax, percentage, count: marks.length };
}

/**
 * Parses a SATS-compatible CSV string into student draft records.
 */
export function parseSatsCsv(csvText: string): {
  validRows: Array<{
    admissionNumber: string;
    satsNumber: string;
    name: string;
    dateOfBirth: string;
    gender: "Female" | "Male" | "Other";
    village: string;
  }>;
  errors: string[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { validRows: [], errors: ["CSV must contain a header row and at least one student row."] };
  }

  const validRows: Array<{
    admissionNumber: string;
    satsNumber: string;
    name: string;
    dateOfBirth: string;
    gender: "Female" | "Male" | "Other";
    village: string;
  }> = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const [admissionNumber, satsNumber, name, dateOfBirth, genderRaw, village] = cols;
    if (!admissionNumber || !name) {
      errors.push(`Row ${i + 1}: Missing admissionNumber or name.`);
      continue;
    }
    const gender: "Female" | "Male" | "Other" =
      genderRaw === "Female" || genderRaw === "Male" || genderRaw === "Other"
        ? genderRaw
        : "Other";
    validRows.push({
      admissionNumber,
      satsNumber: satsNumber || "",
      name,
      dateOfBirth: dateOfBirth || "2013-06-01",
      gender,
      village: village || "Attigatta",
    });
  }

  return { validRows, errors };
}
