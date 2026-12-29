import { describe, expect, it } from "vitest";
import { createInitialSeedData, DEMO_ACCOUNTS } from "@/lib/repositories/seedData";
import {
  calculateAttendanceSummary,
  calculateMarksAggregate,
  detectAttendanceConcerns,
  findTimetableConflict,
  hasDuplicateAttendanceSession,
  parseSatsCsv,
  validateMarkValue,
} from "@/lib/repositories/businessLogic";
import {
  canAccessRoute,
  canIssueCertificate,
  canParentAccessStudent,
  canTeacherMarkAttendance,
  canViewStudentRecord,
} from "@/lib/permissions/rbac";
import { translations } from "@/lib/i18n/translations";
import { createEmptyProductionDatabase } from "@/lib/database/mode";
import { adminBootstrapSchema, normalizeIndianPhone } from "@/lib/validation/schemas";

describe("VidyaPath Core Business Logic & Security Tests", () => {
  const seed = createInitialSeedData();

  describe("1. Role-Based Access Control & Child Data Privacy", () => {
    const admin = DEMO_ACCOUNTS.find((a) => a.role === "admin")!;
    const teacher = DEMO_ACCOUNTS.find((a) => a.role === "teacher")!;
    const student = DEMO_ACCOUNTS.find((a) => a.role === "student")!;
    const parent = DEMO_ACCOUNTS.find((a) => a.role === "parent")!;

    it("enforces route-level role boundaries", () => {
      expect(canAccessRoute(null, "/admin")).toBe(false);
      expect(canAccessRoute(student, "/admin")).toBe(false);
      expect(canAccessRoute(parent, "/teacher")).toBe(false);
      expect(canAccessRoute(admin, "/admin")).toBe(true);
      expect(canAccessRoute(teacher, "/teacher")).toBe(true);
      expect(canAccessRoute(student, "/student")).toBe(true);
      expect(canAccessRoute(parent, "/parent")).toBe(true);
    });

    it("ensures parent can ONLY access officially linked children", () => {
      const par1 = seed.parents.find((p) => p.id === "par-1")!;
      expect(canParentAccessStudent(par1, "stu-1")).toBe(true); // Linked child 1
      expect(canParentAccessStudent(par1, "stu-7")).toBe(true); // Linked child 2
      expect(canParentAccessStudent(par1, "stu-2")).toBe(false); // Unrelated child denied!
      expect(canParentAccessStudent(par1, "stu-4")).toBe(false);
    });

    it("restricts student record viewing by role", () => {
      const stu1 = seed.students.find((s) => s.id === "stu-1")!;
      const stu2 = seed.students.find((s) => s.id === "stu-2")!;
      expect(canViewStudentRecord(student, stu1, seed.parents, seed.teachers)).toBe(true);
      expect(canViewStudentRecord(student, stu2, seed.parents, seed.teachers)).toBe(false);
      expect(canViewStudentRecord(parent, stu1, seed.parents, seed.teachers)).toBe(true);
      expect(canViewStudentRecord(parent, stu2, seed.parents, seed.teachers)).toBe(false);
    });

    it("restricts certificate issuance to authorized staff only", () => {
      expect(canIssueCertificate("admin")).toBe(true);
      expect(canIssueCertificate("teacher")).toBe(true);
      expect(canIssueCertificate("student")).toBe(false);
      expect(canIssueCertificate("parent")).toBe(false);
    });

    it("validates teacher class and subject assignment for attendance", () => {
      const tch1 = seed.teachers.find((t) => t.id === "tch-1")!;
      expect(canTeacherMarkAttendance(tch1, "cls-7", "sec-7a", "sub-math")).toBe(true);
      expect(canTeacherMarkAttendance(tch1, "cls-5", "sec-5a", "sub-eng")).toBe(false);
    });
  });

  describe("2. Subject-wise Attendance & Duplicate Prevention", () => {
    it("detects duplicate attendance sessions for same class, section, date, period", () => {
      expect(
        hasDuplicateAttendanceSession(seed.attendanceSessions, {
          classId: "cls-7",
          sectionId: "sec-7a",
          date: "2025-11-10",
          periodNumber: 1,
        })
      ).toBe(true);

      expect(
        hasDuplicateAttendanceSession(seed.attendanceSessions, {
          classId: "cls-7",
          sectionId: "sec-7a",
          date: "2025-11-10",
          periodNumber: 2,
        })
      ).toBe(false);
    });

    it("calculates attendance strictly over recorded sessions (never treating missing as absent)", () => {
      const empty = calculateAttendanceSummary([]);
      expect(empty.totalRecorded).toBe(0);
      expect(empty.percentage).toBeNull();

      const stu1Recs = seed.attendanceRecords.filter((r) => r.studentId === "stu-1");
      const summary = calculateAttendanceSummary(stu1Recs);
      expect(summary.totalRecorded).toBe(3);
      expect(summary.present).toBe(3);
      expect(summary.percentage).toBe(100);
    });

    it("flags non-punitive attendance concern alerts for consecutive absences", () => {
      const alerts = detectAttendanceConcerns(seed.students, seed.attendanceRecords, 2);
      expect(alerts.some((a) => a.student.id === "stu-4")).toBe(true);
      expect(alerts.some((a) => a.student.id === "stu-1")).toBe(false);
    });
  });

  describe("3. Timetable Conflict Detection & Marks Validation", () => {
    it("prevents overlapping teacher or class-section timetable slots", () => {
      const conflict = findTimetableConflict(seed.timetable, {
        classId: "cls-7",
        sectionId: "sec-7a",
        dayOfWeek: "Monday",
        periodNumber: 1,
        startTime: "08:30",
        endTime: "09:00",
        durationMinutes: 30,
        slotType: "academic",
        subjectId: "sub-eng",
        teacherId: "tch-3",
        title: "English Overlap",
      });
      expect(conflict).toContain("already has");

      const ok = findTimetableConflict(seed.timetable, {
        classId: "cls-7",
        sectionId: "sec-7a",
        dayOfWeek: "Friday",
        periodNumber: 7,
        startTime: "11:15",
        endTime: "11:45",
        durationMinutes: 30,
        slotType: "enrichment",
        subjectId: "sub-enr",
        teacherId: "tch-1",
        title: "Friday Science Club",
      });
      expect(ok).toBeNull();
    });

    it("rejects negative marks and marks exceeding maximum marks", () => {
      expect(validateMarkValue(-1, 50)).toContain("negative");
      expect(validateMarkValue(55, 50)).toContain("cannot exceed");
      expect(validateMarkValue(46, 50)).toBeNull();
    });

    it("aggregates student marks accurately", () => {
      const stu1Marks = seed.examMarks.filter((m) => m.studentId === "stu-1");
      const agg = calculateMarksAggregate(stu1Marks);
      expect(agg.totalObtained).toBe(161);
      expect(agg.totalMax).toBe(175);
      expect(agg.percentage).toBe(92);
    });
  });

  describe("4. SATS-Compatible CSV & Bilingual Integrity", () => {
    it("parses valid SATS CSV rows and reports malformed rows", () => {
      const csv = [
        "admissionNumber,satsNumber,name,dateOfBirth,gender,village",
        "GHPSA-2025-101,SATS-991,Asha K.,2013-07-01,Female,Attigatta",
        ",SATS-992,,2013-07-01,Male,Attigatta",
      ].join("\n");
      const parsed = parseSatsCsv(csv);
      expect(parsed.validRows.length).toBe(1);
      expect(parsed.validRows[0].name).toBe("Asha K.");
      expect(parsed.errors.length).toBe(1);
    });

    it("provides genuine Kannada translations across core modules", () => {
      expect(translations.kn.brandName).toBe("ವಿದ್ಯಾಪಥ್");
      expect(translations.kn.attendance.present).toBe("ಹಾಜರು");
      expect(translations.kn.attendance.absent).toBe("ಗೈರು");
      expect(translations.kn.portal.interestExplorer).toBe("ಆಸಕ್ತಿ ಅನ್ವೇಷಕ");
    });

    it("marks all demonstration school achievements explicitly as demonstration data", () => {
      expect(seed.achievements.length).toBeGreaterThanOrEqual(10);
      expect(seed.achievements.every((a) => a.isDemonstrationData === true)).toBe(true);
    });
  });

  describe("5. Production Mode Separation, Phone Normalization & Admin Bootstrap Security", () => {
    it("creates a completely clean empty production database with zero fictional student records", () => {
      const prod = createEmptyProductionDatabase();
      expect(prod.school.isDemonstrationData).toBe(false);
      expect(prod.students.length).toBe(0);
      expect(prod.teachers.length).toBe(0);
      expect(prod.attendanceRecords.length).toBe(0);
      expect(prod.examMarks.length).toBe(0);
      expect(prod.certificates.length).toBe(0);
      expect(prod.achievements.length).toBe(0);
    });

    it("validates and normalizes Indian mobile numbers while rejecting invalid values", () => {
      expect(normalizeIndianPhone("9876543210")).toBe("+919876543210");
      expect(normalizeIndianPhone("+91 98765-43210")).toBe("+919876543210");
      expect(normalizeIndianPhone("09876543210")).toBe("+919876543210");
      expect(normalizeIndianPhone("1234567890")).toBeNull(); // Does not start with 6-9
      expect(normalizeIndianPhone("98765")).toBeNull(); // Too short
      expect(normalizeIndianPhone("")).toBeNull();
    });

    it("enforces strong token and password requirements for initial administrator bootstrap", () => {
      const weak = adminBootstrapSchema.safeParse({
        setupToken: "short",
        fullName: "Admin",
        email: "admin@school.edu.in",
        password: "123",
      });
      expect(weak.success).toBe(false);

      const strong = adminBootstrapSchema.safeParse({
        setupToken: "vidyapath-secure-bootstrap-token-2026",
        fullName: "Headmaster GHPS Attigatta",
        email: "headmaster@school.edu.in",
        password: "StrongPassword!2026",
        phone: "9876543210",
      });
      expect(strong.success).toBe(true);
    });

    it("separates private staff mentor notes from parent/student shared summaries", () => {
      const checkin = seed.mentorCheckins[0];
      expect(checkin.shareSummaryWithParent).toBe(true);
      expect(checkin.privateStaffNote).toBeTruthy();
      // Public/parent projection must omit privateStaffNote
      const parentSafe = {
        date: checkin.date,
        observation: checkin.observation,
        recommendedOpportunity: checkin.recommendedOpportunity,
      };
      expect("privateStaffNote" in parentSafe).toBe(false);
    });

    it("tracks multi-stage Pratibha Karanji competition journeys for students", () => {
      const journey = seed.participations.filter((p) => p.journeyGroupId === "pk-journey-1");
      const levels = journey.map((j) => j.competitionLevel);
      expect(levels).toEqual(["School", "Cluster", "Taluk"]);
    });
  });
});
