"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, X, Wifi, WifiOff, LogIn, LayoutDashboard, ShieldCheck } from "lucide-react";
import { VidyaPathLogo } from "@/components/brand/VidyaPathLogo";
import { useI18n } from "@/lib/i18n/context";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { getDefaultDashboardPath } from "@/lib/permissions/rbac";

export function PublicHeader() {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useI18n();
  const { mode, currentUser } = useVidyaPath();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/about", label: t.nav.about },
    { href: "/academics", label: t.nav.academics },
    { href: "/achievements", label: t.nav.achievements },
    { href: "/activities", label: t.nav.activities },
    { href: "/calendar", label: t.nav.calendar },
    { href: "/contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur no-print">
      {/* Mode & Connectivity Strip */}
      <div className="bg-[#1E3A8A] text-blue-100 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="truncate">
            {mode === "demo" ? t.demoBanner : t.supabaseBanner}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/verify"
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.nav.verifyCert}
            </Link>
            <span className="inline-flex items-center gap-1 text-blue-200">
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-300" /> Online
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-300" /> Offline
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 min-w-0">
        <Link href="/" className="min-w-0 shrink" onClick={() => setMobileOpen(false)}>
          <div className="sm:hidden">
            <VidyaPathLogo size="sm" />
          </div>
          <div className="hidden sm:block">
            <VidyaPathLogo showTagline size="sm" />
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-[#1E3A8A]"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            aria-label="Toggle language between English and Kannada"
          >
            <Globe className="w-3.5 h-3.5 text-[#1E3A8A]" />
            <span>{locale === "en" ? "ಕನ್ನಡ" : "EN"}</span>
          </button>

          {currentUser ? (
            <Link
              href={getDefaultDashboardPath(currentUser.role)}
              className="btn-primary !py-1.5 !px-2.5 sm:!py-2 sm:!px-3.5 text-xs sm:text-sm"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">{t.nav.dashboard}</span>
            </Link>
          ) : (
            <Link href="/login" className="btn-primary !py-1.5 !px-2.5 sm:!py-2 sm:!px-3.5 text-xs sm:text-sm">
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">{t.nav.login}</span>
              <span className="sm:hidden">Login</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active ? "bg-blue-50 text-[#1E3A8A]" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/verify"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-amber-700 hover:bg-amber-50"
          >
            {t.nav.verifyCert}
          </Link>
        </div>
      )}
    </header>
  );
}
