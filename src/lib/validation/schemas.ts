import { z } from "zod";

export const studentSchema = z.object({
  admissionNumber: z.string().min(3, "Admission number is required"),
  satsNumber: z.string().optional(),
  name: z.string().min(2, "Student name is required"),
  nameKn: z.string().optional().default(""),
  dateOfBirth: z.string().min(4, "Date of birth is required"),
  gender: z.enum(["Female", "Male", "Other"]),
  classId: z.string().min(1, "Class is required"),
  sectionId: z.string().min(1, "Section is required"),
  academicYear: z.string().min(4, "Academic year is required"),
  admissionDate: z.string().min(4, "Admission date is required"),
  mentorId: z.string().optional(),
  parentIds: z.array(z.string()).default([]),
  village: z.string().min(2, "Village/locality is required"),
  status: z.enum(["active", "inactive", "transferred"]).default("active"),
});

export const teacherSchema = z.object({
  employeeCode: z.string().min(3, "Employee code is required"),
  name: z.string().min(2, "Teacher name is required"),
  nameKn: z.string().optional().default(""),
  email: z.string().email("Valid email is required"),
  qualification: z.string().min(2, "Qualification is required"),
  specialization: z.string().min(2, "Specialization is required"),
  assignedSubjectIds: z.array(z.string()).min(1, "Assign at least one subject"),
  assignedClassSectionIds: z.array(z.string()).default([]),
  isClassTeacher: z.boolean().default(false),
  classTeacherOf: z.string().optional(),
  isMentor: z.boolean().default(false),
  status: z.enum(["active", "inactive"]).default("active"),
});

export const attendanceSubmissionSchema = z.object({
  academicYear: z.string().min(4),
  classId: z.string().min(1),
  sectionId: z.string().min(1),
  subjectId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format"),
  periodNumber: z.number().int().min(1).max(12),
  teacherId: z.string().min(1),
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: z.enum(["present", "absent", "late", "excused"]),
        remarks: z.string().max(200).optional(),
      })
    )
    .min(1, "At least one student attendance entry is required"),
});

export const examMarkSchema = z
  .object({
    assessmentId: z.string().min(1),
    studentId: z.string().min(1),
    obtainedMarks: z.number().min(0, "Marks cannot be negative"),
    maxMarks: z.number().positive("Maximum marks must be positive"),
    remarks: z.string().max(200).optional(),
  })
  .refine((data) => data.obtainedMarks <= data.maxMarks, {
    message: "Obtained marks cannot exceed maximum marks",
    path: ["obtainedMarks"],
  });

export const studyMaterialSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(5, "Description is required"),
  classId: z.string().min(1, "Class is required"),
  sectionId: z.string().optional(),
  subjectId: z.string().min(1, "Subject is required"),
  materialType: z.enum(["pdf", "worksheet", "homework", "notes", "image"]),
  fileName: z.string().min(1, "File name is required"),
  fileSizeKb: z.number().positive().max(15360, "File must be under 15 MB"),
});

export const mentorCheckinSchema = z.object({
  studentId: z.string().min(1),
  mentorId: z.string().min(1),
  academicYear: z.string().min(4),
  date: z.string().min(4),
  exploredAreas: z.array(z.string()).min(1, "Select at least one explored area"),
  observation: z.string().min(5, "Brief observation is required").max(600),
  recommendedOpportunity: z.string().min(3, "Recommendation is required").max(300),
  followUpDate: z.string().optional(),
  shareSummaryWithParent: z.boolean().default(true),
  privateStaffNote: z.string().max(500).optional(),
});

export const certificateSchema = z.object({
  title: z.string().min(3, "Certificate title is required"),
  studentId: z.string().min(1, "Student is required"),
  eventName: z.string().min(3, "Event name is required"),
  category: z.enum(["academic", "extracurricular"]),
  award: z.string().min(2, "Award or recognition is required"),
  academicYear: z.string().min(4),
  issueDate: z.string().min(4),
  competitionLevel: z
    .enum(["School", "Cluster", "Taluk", "District", "State", "National"])
    .optional(),
});

/**
 * Validates and normalizes an Indian mobile number to +91XXXXXXXXXX.
 * Returns null if invalid. Empty input is allowed when phone is optional.
 */
export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-()]/g, "");
  if (!digits) return null;
  const cleaned = digits.startsWith("+91")
    ? digits.slice(3)
    : digits.startsWith("91") && digits.length === 12
    ? digits.slice(2)
    : digits.startsWith("0") && digits.length === 11
    ? digits.slice(1)
    : digits;
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return null;
  }
  return `+91${cleaned}`;
}

export const adminBootstrapSchema = z.object({
  setupToken: z.string().min(16, "Setup token is required"),
  fullName: z.string().min(2, "Administrator name is required").max(120),
  email: z.string().email("Valid official email address is required"),
  password: z.string().min(10, "Password must be at least 10 characters"),
  phone: z.string().optional().default(""),
});
