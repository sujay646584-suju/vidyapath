"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  label?: string;
}

export function QrCodeDisplay({ value, size = 128, label }: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      color: { dark: "#1E3A8A", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400"
      >
        QR
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <img
        src={dataUrl}
        alt={label || `QR Code for ${value}`}
        width={size}
        height={size}
        className="rounded-lg border border-slate-200 bg-white p-1"
      />
      {label && <span className="text-[11px] font-mono text-slate-500">{label}</span>}
    </div>
  );
}
