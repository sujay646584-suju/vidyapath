"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, Award, CheckCircle2, Lock } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { QrCodeDisplay } from "@/components/ui/QrCodeDisplay";
import { useVidyaPath } from "@/lib/repositories/VidyaPathContext";
import { formatIndianDate } from "@/lib/utils";

export default function VerifyCertificateDetailPage() {
  const params = useParams();
  const code = decodeURIComponent(String(params?.code ?? ""));
  const { db } = useVidyaPath();

  const cert = db.certificates.find(
    (c) => c.verificationCode.toLowerCase() === code.toLowerCase() && c.verified
  );
  const student = cert ? db.students.find((s) => s.id === cert.studentId) : null;

  const verifyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/verify/${cert?.verificationCode ?? code}`
      : `https://vidyapath.app/verify/${code}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicHeader />
      <main className="flex-1 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {!cert ? (
          <div className="card-surface p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Certificate Not Found</h1>
            <p className="text-sm text-slate-600">
              No verified certificate matches code <span className="font-mono font-semibold">{code}</span>.
            </p>
            <Link href="/verify" className="btn-primary">
              Try Another Code
            </Link>
          </div>
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="bg-[#059669] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Verified Digital Certificate</span>
              </div>
              <span className="font-mono text-xs bg-white/20 px-2.5 py-1 rounded">
                {cert.verificationCode}
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                    <Award className="w-3.5 h-3.5" />
                    {cert.category} {cert.competitionLevel ? `• ${cert.competitionLevel} Level` : ""}
                  </span>
                  <h1 className="text-2xl font-bold text-slate-900">{cert.title}</h1>
                  <p className="text-sm text-slate-600">{db.school.name}</p>
                </div>
                <QrCodeDisplay value={verifyUrl} size={112} label={cert.verificationCode} />
              </div>

              <dl className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Recipient Name</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">
                    {student?.name ?? "Verified Student"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Award / Recognition</dt>
                  <dd className="font-semibold text-[#059669] mt-0.5">{cert.award}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Event / Programme</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">{cert.eventName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Academic Year &amp; Issue Date</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">
                    {cert.academicYear} • {formatIndianDate(cert.issueDate)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-500">Issued By</dt>
                  <dd className="font-medium text-slate-800 mt-0.5">{cert.issuedBy}</dd>
                </div>
              </dl>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
                <Lock className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5" />
                <span>
                  <strong>Child Data Privacy Notice:</strong> This public verification page displays only the minimum certificate authenticity details. Private student records, contact information, attendance, and mentor notes are never exposed publicly.
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
