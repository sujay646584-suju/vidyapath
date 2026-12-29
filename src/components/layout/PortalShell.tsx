"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe,
  LogOut,
  Menu,
  RotateCcw,
  ShieldAlert,
  X,
  Home,
} from "lucide-react";
import type { UserRole } from "@/types/domain";
import { VidyaPathLogo } from "@/components/brand/VidyaPathLogo";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { getDefaultDashboardPath } from "@/lib/permissions/rbac";
import { useToast } from "@/components/ui/ToastProvider";

export interface PortalNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
}

interface PortalShellProps {
  allowedRoles: UserRole[];
  title: string;
  subtitle?: string;
  navItems: PortalNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
  headerActions?: React.ReactNode;
}

export function PortalShell({
  allowedRoles,
  title,
  subtitle,
  navItems,
  activeTab,
  onSelectTab,
  children,
  headerActions,
}: PortalShellProps) {
  const router = useRouter();
  const { locale, toggleLocale, t } = useI18n();
  const { currentUser, hydrated, mode, logout, resetDemoData } = useVidyaPath();
  const { notify } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-sm text-slate-500 animate-pulse">{t.common.loading}</div>
      </div>
    );
  }

  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
        <div className="card-surface max-w-md w-full p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Access Restricted</h1>
          <p className="text-sm text-slate-600">
            {!currentUser
              ? "Please sign in with an authorized account to access this private portal."
              : `Your current role (${currentUser.role}) does not have permission to view this dashboard.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {currentUser ? (
              <Link
                href={getDefaultDashboardPath(currentUser.role)}
                className="btn-primary"
              >
                Go to My Dashboard
              </Link>
            ) : (
              <Link href="/login" className="btn-primary">
                Sign In to Portal
              </Link>
            )}
            <Link href="/" className="btn-secondary">
              Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    notify("Signed out successfully.", "info");
    router.push("/login");
  };

  const handleResetDemo = () => {
    if (window.confirm("Reset all browser-local demonstration data back to the initial seed?")) {
      resetDemoData();
      notify("Demo data reset to initial seed.", "success");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#1E3A8A] text-white no-print">
        <div className="p-5 border-b border-blue-800/80">
          <Link href="/">
            <VidyaPathLogo variant="dark" size="sm" />
          </Link>
          <div className="mt-3 rounded-lg bg-blue-950/60 px-3 py-2 text-xs">
            <div className="font-semibold text-white truncate">
              {locale === "kn" && currentUser.nameKn ? currentUser.nameKn : currentUser.name}
            </div>
            <div className="text-blue-200 capitalize mt-0.5">
              {t.roles[currentUser.role]}
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                  active
                    ? "bg-white text-[#1E3A8A] shadow-sm"
                    : "text-blue-100 hover:bg-blue-800/70 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                      active ? "bg-blue-100 text-[#1E3A8A]" : "bg-blue-800 text-blue-100"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-blue-800/80 space-y-1.5">
          <Link
            href="/"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-blue-200 hover:bg-blue-800/60 hover:text-white"
          >
            <Home className="w-4 h-4" />
            <span>Public School Website</span>
          </Link>
          {mode === "demo" && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-amber-200 hover:bg-blue-800/60"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.portal.resetDemo}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-rose-200 hover:bg-rose-900/40"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#1E3A8A] text-white flex flex-col h-full z-10">
            <div className="p-4 border-b border-blue-800 flex items-center justify-between">
              <VidyaPathLogo variant="dark" size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-blue-200 hover:bg-blue-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-left ${
                      active
                        ? "bg-white text-[#1E3A8A]"
                        : "text-blue-100 hover:bg-blue-800/70"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-blue-800 space-y-1">
              {mode === "demo" && (
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-amber-200 hover:bg-blue-800/60"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.portal.resetDemo}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-rose-200 hover:bg-rose-900/40"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500 truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Globe className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>{locale === "en" ? "ಕನ್ನಡ" : "English"}</span>
            </button>
          </div>
        </header>

        {mode === "demo" && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 lg:px-8 py-1.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2 no-print">
            <span>
              <strong>Demo Mode (Browser-local persistence):</strong> Changes persist in this browser. Not a shared multi-user production database.
            </span>
            <Link href="/login" className="font-semibold text-[#1E3A8A] hover:underline">
              Switch Demo Role →
            </Link>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
