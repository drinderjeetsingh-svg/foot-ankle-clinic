"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/store";
import { getConsentByName } from "@/lib/consentData";
import Letterhead, { PrintFooter } from "./Letterhead";

export default function PrintConsent() {
  const { demographics, selectedProcedure, signatures } = useAppStore();

  const consent = useMemo(() => {
    if (!selectedProcedure) return null;
    return getConsentByName(selectedProcedure);
  }, [selectedProcedure]);

  if (!consent) return null;

  return (
    <div className="hidden print:block print-page">
      <Letterhead />

      {/* Title */}
      <h2 className="text-center text-base font-bold text-gray-900 mb-1">
        {consent.procedureName.toUpperCase()} — CONSENT FORM
      </h2>
      <p className="text-center text-[10px] text-gray-500 mb-3">
        Foot & Ankle Unit, Department of Orthopedics
      </p>

      {/* Patient Info */}
      <div className="mb-3 grid grid-cols-4 gap-2 text-xs border rounded p-2 bg-gray-50">
        <div><strong>Patient:</strong> {demographics.patientName || "—"}</div>
        <div><strong>Age/Sex:</strong> {demographics.age || "—"}/{demographics.sex}</div>
        <div><strong>UHID:</strong> {demographics.uhid || "—"}</div>
        <div><strong>Side:</strong> {demographics.side}</div>
        <div><strong>Date:</strong> {demographics.date || "—"}</div>
      </div>

      {/* Consent Sections */}
      {consent.sections.map((section, idx) => (
        <div key={idx} className="mb-2 break-inside-avoid">
          <h3 className="text-[11px] font-bold text-gray-800 uppercase mb-0.5">
            {section.title}
          </h3>
          {section.content && (
            <p className="text-[10px] leading-relaxed text-gray-700 mb-1">
              {section.content}
            </p>
          )}
          {section.bullets.length > 0 && (
            <ul className="space-y-0.5 ml-3">
              {section.bullets.map((b, bi) => (
                <li key={bi} className="text-[10px] leading-relaxed text-gray-700">
                  • {b}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      {/* Signatures */}
      <div className="mt-6 grid grid-cols-3 gap-6 break-inside-avoid border-t pt-4">
        {(["patient", "witness", "surgeon"] as const).map((role) => {
          const sig = signatures[role];
          const label =
            role === "patient"
              ? "Patient / Guardian"
              : role === "witness"
                ? "Witness"
                : "Operating Surgeon";
          return (
            <div key={role} className="text-center">
              {sig?.dataUrl ? (
                <img
                  src={sig.dataUrl}
                  alt={`${label} signature`}
                  className="mx-auto h-16 object-contain"
                />
              ) : (
                <div className="mx-auto h-16 w-full border-b border-gray-400" />
              )}
              <p className="mt-1 text-[10px] font-medium text-gray-800">
                {sig?.name || "___________________"}
              </p>
              {sig?.relationship && (
                <p className="text-[9px] text-gray-500">
                  ({sig.relationship})
                </p>
              )}
              <p className="text-[9px] text-gray-500">{label}</p>
              {sig?.timestamp && (
                <p className="text-[8px] text-gray-400">
                  {new Date(sig.timestamp).toLocaleString()}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <PrintFooter
        patientName={demographics.patientName}
        uhid={demographics.uhid}
        date={demographics.date}
      />
    </div>
  );
}
