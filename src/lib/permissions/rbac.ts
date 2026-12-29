import type { AuthUser, Student, Teacher, ParentAccount, UserRole } from "@/types/domain";

export function getDefaultDashboardPath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "teacher":
      return "/teacher";
    case "student":
      return "/student";
    case "parent":
      return "/parent";
  }
}

export function canAccessRoute(user: AuthUser | null, pathname: string): boolean {
  if (!user) return false;
  if (pathname.startsWith("/admin")) return user.role === "admin";
  if (pathname.startsWith("/teacher")) return user.role === "teacher" || user.role === "admin";
  if (pathname.startsWith("/student")) return user.role === "student";
  if (pathname.startsWith("/parent")) return user.role === "parent";
  return true;
}

export function canParentAccessStudent(
  parent: ParentAccount | undefined,
  studentId: string
): boolean {
  if (!parent) return false;
  return parent.linkedStudentIds.includes(studentId);
}

export function canTeacherMarkAttendance(
  teacher: Teacher | undefined,
  classId: string,
  sectionId: string,
  subjectId: string
): boolean {
  if (!teacher || teacher.status !== "active") return false;
  const key = `${classId}:${sectionId}`;
  const hasClass = teacher.assignedClassSectionIds.includes(key) || teacher.classTeacherOf === key;
  const hasSubject = teacher.assignedSubjectIds.includes(subjectId);
  return hasClass && hasSubject;
}

export function canViewStudentRecord(
  user: AuthUser,
  student: Student,
  parents: ParentAccount[],
  teachers: Teacher[]
): boolean {
  if (user.role === "admin") return true;
  if (user.role === "student") return user.linkedEntityId === student.id;
  if (user.role === "parent") {
    const parent = parents.find((p) => p.id === user.linkedEntityId);
    return canParentAccessStudent(parent, student.id);
  }
  if (user.role === "teacher") {
    const teacher = teachers.find((t) => t.id === user.linkedEntityId);
    if (!teacher) return false;
    const key = `${student.classId}:${student.sectionId}`;
    return (
      student.mentorId === teacher.id ||
      teacher.classTeacherOf === key ||
      teacher.assignedClassSectionIds.includes(key)
    );
  }
  return false;
}

export function canIssueCertificate(role: UserRole): boolean {
  return role === "admin" || role === "teacher";
}
