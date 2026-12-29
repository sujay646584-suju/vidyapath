"use client";

import React, { useState } from "react";
import {
  Award,
  BarChart3,
  Clock,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Trophy,
  Users,
} from "lucide-react";
import { PortalShell, type PortalNavItem } from "@/components/layout/PortalShell";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { AdminOverview } from "@/features/admin/AdminOverview";
import { AdminStudentsPanel } from "@/features/admin/AdminStudentsPanel";
import {
  AdminClassesTimetablePanel,
  AdminTeachersPanel,
} from "@/features/admin/AdminStaffClassesPanel";
import {
  AdminAchievementsCalendarPanel,
  AdminCertificatesPanel,
  AdminReportsPanel,
} from "@/features/admin/AdminOperationsPanel";
import { AdminCmsSettingsPanel } from "@/features/admin/AdminCmsSettingsPanel";

export default function AdminDashboardPage() {
  const { t } = useI18n();
  const { db } = useVidyaPath();
  const [activeTab, setActiveTab] = useState("overview");

  const navItems: PortalNavItem[] = [
    { id: "overview", label: t.portal.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "students", label: t.portal.students, icon: <GraduationCap className="w-4 h-4" />, badge: db.students.length },
    { id: "teachers", label: t.portal.teachers, icon: <Users className="w-4 h-4" />, badge: db.teachers.length },
    { id: "timetable", label: t.portal.timetable, icon: <Clock className="w-4 h-4" /> },
    { id: "certificates", label: t.portal.certificates, icon: <Award className="w-4 h-4" />, badge: db.certificates.length },
    { id: "achievements", label: "Archive, Events & MDM", icon: <Trophy className="w-4 h-4" /> },
    { id: "reports", label: t.portal.reports, icon: <BarChart3 className="w-4 h-4" /> },
    { id: "settings", label: t.portal.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  const currentNav = navItems.find((n) => n.id === activeTab);

  return (
    <PortalShell
      allowedRoles={["admin"]}
      title={currentNav?.label ?? "Administrator Dashboard"}
      subtitle={`${db.school.name} • Academic Year ${db.school.currentAcademicYear}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === "overview" && <AdminOverview onNavigate={setActiveTab} />}
      {activeTab === "students" && <AdminStudentsPanel />}
      {activeTab === "teachers" && <AdminTeachersPanel />}
      {activeTab === "timetable" && <AdminClassesTimetablePanel />}
      {activeTab === "certificates" && <AdminCertificatesPanel />}
      {activeTab === "achievements" && <AdminAchievementsCalendarPanel />}
      {activeTab === "reports" && <AdminReportsPanel />}
      {activeTab === "settings" && <AdminCmsSettingsPanel />}
    </PortalShell>
  );
}
