"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/context";

interface Props {
  variant?: "light" | "dark";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}

export function VidyaPathLogo({
  variant = "light",
  showTagline = false,
  size = "md",
}: Props) {
  const { t } = useI18n();
  const iconSize = size === "sm" ? "w-8 h-8" : size === "lg" ? "w-12 h-12" : "w-10 h-10";
  const titleClass =
    size === "sm"
      ? "text-base font-bold"
      : size === "lg"
      ? "text-2xl font-bold"
      : "text-lg font-bold";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={variant === "dark" ? "#2563EB" : "#1E3A8A"}
        />
        <path
          d="M14 42C14 39.8 15.8 38 18 38H29C30.7 38 32 39.3 32 41V48C32 46.9 30.7 46 29 46H16C14.9 46 14 45.1 14 44V42Z"
          fill="#DBEAFE"
        />
        <path
          d="M50 42C50 39.8 48.2 38 46 38H35C33.3 38 32 39.3 32 41V48C32 46.9 33.3 46 35 46H48C49.1 46 50 45.1 50 44V42Z"
          fill="#BFDBFE"
        />
        <path
          d="M22 36C25 29 29 24 36 18"
          stroke="#FBBF24"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M31 17H37V23"
          stroke="#FBBF24"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M32 36C32 29 38 25 45 25C45 31 40 36 32 36Z" fill="#34D399" />
      </svg>
      <div className="leading-tight">
        <div
          className={`${titleClass} tracking-tight ${
            variant === "dark" ? "text-white" : "text-[#1E3A8A]"
          }`}
        >
          {t.brandName}
        </div>
        {showTagline && (
          <div
            className={`text-xs ${
              variant === "dark" ? "text-blue-200" : "text-slate-500"
            }`}
          >
            {t.tagline}
          </div>
        )}
      </div>
    </div>
  );
}
