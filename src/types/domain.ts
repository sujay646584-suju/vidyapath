export type UserRole = "admin" | "teacher" | "student" | "parent";
export type Locale = "en" | "kn";
export type DataMode = "demo" | "supabase";

export interface AuthUser {
  id: string;
  role: UserRole;
  name: string;
  nameKn?: string;
  email: string;
  phone?: string;
  avatarInitials: string;
  linkedEntityId?: string; // teacherId, studentId, or parentId
  isMentor?: boolean;
}

export interface SchoolProfile {
  name: string;
  nameKn: string;
  tagline: string;
  taglineKn: string;
  location: string;
  locationKn: string;
  taluk: string;
  district: string;
  state: string;
  gradesOffered: string;
  gradesNote: string;
  establishedNote: string;
  introduction: string;
  introductionKn: string;
  mission: string;
  missionKn: string;
  vision: string;
  visionKn: string;
  philosophy: string;
  principalMessage: string;
  principalName: string;
  contactAddress: string;
  contactNote: string;
  contactEmailPlaceholder: string;
  contactPhonePlaceholder: string;
  facilities: string[];
  currentAcademicYear: string;
  isDemonstrationData: boolean;
}

export interface AcademicYear {
  id: string;
  label: string; // e.g., "2025-26"
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface SchoolClass {
  id: string;
  gradeNumber: number; // 1..10
  name: string; // e.g., "Class 7"
  nameKn: string;
  isEnabled: boolean;
}

export interface Section {
  id: string;
  classId: string;
  name: string; // "A", "B"
  classTeacherId?: string;
  roomNumber?: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  nameKn: string;
  category: "core" | "language" | "enrichment";
}

export interface Teacher {
  id: string;
  employeeCode: string;
  name: string;
  nameKn: string;
  email: string;
  phone?: string;
  qualification: string;
  specialization: string;
  assignedSubjectIds: string[];
  assignedClassSectionIds: string[]; // format: `${classId}:${sectionId}`
  isClassTeacher: boolean;
  classTeacherOf?: string; // `${classId}:${sectionId}`
  isMentor: boolean;
  status: "active" | "inactive";
  joiningDate: string;
}

export interface ParentAccount {
  id: string;
  name: string;
  nameKn: string;
  email: string;
  phone?: string;
  relation: "Father" | "Mother" | "Guardian";
  occupation: string;
  linkedStudentIds: string[];
  preferredLanguage: Locale;
}

export interface PromotionRecord {
  academicYear: string;
  fromClass: string;
  toClass: string;
  date: string;
  remarks: string;
}

export interface Student {
  id: string;
  admissionNumber: string;
  satsNumber?: string;
  name: string;
  nameKn: string;
  dateOfBirth: string;
  gender: "Female" | "Male" | "Other";
  classId: string;
  sectionId: string;
  academicYear: string;
  admissionDate: string;
  mentorId?: string;
  parentIds: string[];
  guardianPhone?: string;
  status: "active" | "inactive" | "transferred";
  pendingAdminApproval?: boolean;
  village: string;
  promotionHistory: PromotionRecord[];
}

export interface TimetableSlot {
  id: string;
  classId: string;
  sectionId: string;
  dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  periodNumber: number;
  startTime: string; // "08:30"
  endTime: string; // "09:00"
  durationMinutes: number;
  slotType: "assembly" | "academic" | "break" | "enrichment";
  subjectId?: string;
  teacherId?: string;
  title: string;
  location?: string;
}

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export interface AttendanceSession {
  id: string;
  academicYear: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  date: string; // YYYY-MM-DD (Asia/Kolkata)
  periodNumber: number;
  teacherId: string;
  submittedAt: string;
  correctionCount: number;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  academicYear: string;
  date: string;
  periodNumber: number;
  status: AttendanceStatus;
  remarks?: string;
  recordedBy: string;
  recordedAt: string;
}

export interface AttendanceCorrectionLog {
  id: string;
  sessionId: string;
  studentId: string;
  previousStatus: AttendanceStatus;
  newStatus: AttendanceStatus;
  reason: string;
  correctedBy: string;
  correctedAt: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  description: string;
  classId: string;
  sectionId?: string;
  subjectId: string;
  academicYear: string;
  materialType: "pdf" | "worksheet" | "homework" | "notes" | "image";
  fileName: string;
  fileSizeKb: number;
  fileDataUrl?: string; // for demo download/preview
  uploadedBy: string;
  uploadedAt: string;
  downloadCount: number;
}

export interface Assessment {
  id: string;
  name: string;
  type: "class_test" | "unit_test" | "internal" | "midterm" | "final";
  academicYear: string;
  classId: string;
  sectionId: string;
  subjectId: string;
  maxMarks: number;
  examDate: string;
  teacherId: string;
}

export interface ExamMark {
  id: string;
  assessmentId: string;
  studentId: string;
  obtainedMarks: number;
  maxMarks: number;
  remarks?: string;
  enteredBy: string;
  enteredAt: string;
}

export type CertificateCategory = "academic" | "extracurricular";

export interface Certificate {
  id: string;
  verificationCode: string; // e.g., VP-2025-00142
  title: string;
  studentId: string;
  eventName: string;
  category: CertificateCategory;
  award: string;
  academicYear: string;
  issueDate: string;
  issuedBy: string;
  verified: boolean;
  competitionLevel?: CompetitionLevel;
}

export type InterestDomain =
  | "Sports"
  | "Arts & Drawing"
  | "Music"
  | "Dance"
  | "Science"
  | "Technology"
  | "Mathematics"
  | "Languages"
  | "Leadership"
  | "Public Speaking"
  | "Environment"
  | "Creative Projects";

export type CompetitionLevel =
  | "School"
  | "Cluster"
  | "Taluk"
  | "District"
  | "State"
  | "National";

export interface SchoolActivity {
  id: string;
  title: string;
  category: InterestDomain | "Pratibha Karanji" | "Cultural";
  date: string;
  academicYear: string;
  description: string;
  leadTeacherId: string;
  location: string;
  isPublic: boolean;
  isBeyondClassroom: boolean;
  maxParticipants?: number;
  participantStudentIds: string[];
  imageTag?: string;
}

export interface ActivityParticipation {
  id: string;
  activityId?: string;
  studentId: string;
  title: string;
  category: string;
  academicYear: string;
  date: string;
  isPratibhaKaranji: boolean;
  competitionLevel?: CompetitionLevel;
  journeyGroupId?: string;
  recognition?: string;
  recordedBy: string;
  verified: boolean;
}

export interface StudentInterestEntry {
  id: string;
  studentId: string;
  domain: InterestDomain;
  status: "exploring" | "active" | "tried";
  reflection?: string;
  updatedAt: string;
}

export interface StudentGoal {
  id: string;
  studentId: string;
  academicYear: string;
  title: string;
  domain: InterestDomain | "Academics";
  status: "in_progress" | "achieved";
  studentReflection?: string;
  createdAt: string;
}

export interface MentorCheckin {
  id: string;
  studentId: string;
  mentorId: string;
  academicYear: string;
  date: string;
  exploredAreas: InterestDomain[];
  observation: string;
  recommendedOpportunity: string;
  followUpDate?: string;
  shareSummaryWithParent: boolean; // private staff-only notes stay false
  privateStaffNote?: string;
}

export interface SchoolAchievement {
  id: string;
  academicYear: string; // e.g., "2016-17" .. "2025-26"
  title: string;
  category:
    | "Pratibha Karanji"
    | "Sports"
    | "Cultural"
    | "Academic"
    | "Science Exhibition"
    | "Arts & Creativity"
    | "Other";
  competitionLevel: CompetitionLevel;
  award: string;
  participantsSummary: string;
  description: string;
  isPublicApproved: boolean;
  isVerified: boolean;
  isDemonstrationData: boolean;
  journeyStage?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  endDate?: string;
  type: "exam" | "holiday" | "activity" | "sports" | "cultural" | "parent_meeting";
  description: string;
  isPublic: boolean;
  academicYear: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: "public" | "all" | "teachers" | "students" | "parents";
  publishedAt: string;
  publishedBy: string;
  isPinned: boolean;
}

export interface MiddayMealRecord {
  id: string;
  date: string;
  totalServed: number;
  menuSummary: string;
  recordedBy: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorName: string;
  actorRole: UserRole;
  timestamp: string;
  details: string;
}

export interface NotificationTemplate {
  id: string;
  category: "attendance" | "examination" | "event" | "homework" | "announcement";
  title: string;
  englishBody: string;
  kannadaBody: string;
}

export interface VidyaPathDatabase {
  version: number;
  school: SchoolProfile;
  academicYears: AcademicYear[];
  classes: SchoolClass[];
  sections: Section[];
  subjects: Subject[];
  teachers: Teacher[];
  parents: ParentAccount[];
  students: Student[];
  timetable: TimetableSlot[];
  attendanceSessions: AttendanceSession[];
  attendanceRecords: AttendanceRecord[];
  attendanceCorrections: AttendanceCorrectionLog[];
  studyMaterials: StudyMaterial[];
  assessments: Assessment[];
  examMarks: ExamMark[];
  certificates: Certificate[];
  activities: SchoolActivity[];
  participations: ActivityParticipation[];
  studentInterests: StudentInterestEntry[];
  studentGoals: StudentGoal[];
  mentorCheckins: MentorCheckin[];
  achievements: SchoolAchievement[];
  calendarEvents: CalendarEvent[];
  announcements: Announcement[];
  middayMeals: MiddayMealRecord[];
  auditLogs: AuditLogEntry[];
  notificationTemplates: NotificationTemplate[];
}
