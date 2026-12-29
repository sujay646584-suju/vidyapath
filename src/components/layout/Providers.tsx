"use client";

import React from "react";
import { I18nProvider } from "@/lib/i18n/context";
import { VidyaPathProvider } from "@/lib/repositories/VidyaPathContext";
import { ToastProvider } from "@/components/ui/ToastProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <VidyaPathProvider>
        <ToastProvider>{children}</ToastProvider>
      </VidyaPathProvider>
    </I18nProvider>
  );
}
