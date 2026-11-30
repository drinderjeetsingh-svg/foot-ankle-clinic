"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { getAllConsents, getConsentByName, getProcedureNames } from "@/lib/consentData";
import type { ConsentProcedure } from "@/lib/types";
import { Search, CheckSquare, Square } from "lucide-react";
import SignatureBlock from "./SignatureBlock";

export default function ConsentModule() {
  const { selectedProcedure, setSelectedProcedure, demographics, consentAcknowledgments, setAcknowledgment } = useAppStore();
  const [searchQuery, setSearchQuery] = useState("");

  const procedureNames = useMemo(() => getProcedureNames(), []);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return procedureNames;
    const q = searchQuery.toLowerCase();
    return procedureNames.filter((n) => n.toLowerCase().includes(q));
  }, [procedureNames, searchQuery]);

  const consent: ConsentProcedure | undefined = useMemo(() => {
    if (!selectedProcedure) return undefined;
    return getConsentByName(selectedProcedure);
  }, [selectedProcedure]);

  // Preload consents
  useEffect(() => { getAllConsents(); }, []);

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* Procedure Selector - sidebar on desktop */}
      <div className="shrink-0 border-b lg:border-b-0 lg:border-r lg:w-64">
        <div className="p-3">
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search procedures..."
              className="w-full rounded-lg border border-gray-300 py-1.5 pl-8 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="max-h-48 overflow-y-auto lg:max-h-[calc(100vh-280px)]">
            {filtered.map((name) => (
              <button
                key={name}
                onClick={() => setSelectedProcedure(name)}
                className={`w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors mb-0.5 ${
                  selectedProcedure === name
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Consent Content */}
      <div className="flex-1 overflow-y-auto p-3 lg:p-6">
        {!consent ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-lg">Select a procedure to view the consent form</p>
            <p className="text-sm mt-1">Choose from {procedureNames.length} available procedures</p>
          </div>
        ) : (
          <ConsentRenderer
            consent={consent}
            demographics={demographics}
            acknowledgments={consentAcknowledgments}
            setAcknowledgment={setAcknowledgment}
          />
        )}
      </div>
    </div>
  );
}

function ConsentRenderer({
  consent,
  demographics,
  acknowledgments,
  setAcknowledgment,
}: {
  consent: ConsentProcedure;
  demographics: { patientName: string; age: string; sex: string; side: string; date: string };
  acknowledgments: Record<string, boolean>;
  setAcknowledgment: (key: string, value: boolean) => void;
}) {
  const [clinicProfile, setClinicProfile] = useState<{ doctorName?: string } | null>(null);

  useEffect(() => {
    import("@/lib/db").then(({ db }) => {
      db.clinicProfile.toArray().then((profiles) => {
        if (profiles.length > 0) setClinicProfile(profiles[0]);
      });
    });
  }, []);

  const interpolate = useCallback(
    (text: string): string => {
      return text
        .replace(/Dr\.\s*_{5,}/g, `Dr. ${clinicProfile?.doctorName || "___________________"}`)
        .replace(/(Patient Name:)\s*_{5,}/g, `$1 ${demographics.patientName || "___________________"}`)
        .replace(/(Age\/Sex:)\s*_{5,}/g, `$1 ${demographics.age || "__"}/${demographics.sex || "__"}`)
        .replace(/(CR Number:)\s*_{5,}/g, `$1 ${"___________________"}`)
        .replace(/(Date:)\s*_{5,}/g, `$1 ${demographics.date || "___________________"}`)
        .replace(/(Surgeon's Name:)\s*_{5,}/g, `$1 ${clinicProfile?.doctorName || "___________________"}`)
        .replace(/(Witness Name:)\s*_{5,}/g, `$1 ${"___________________"}`);
    },
    [demographics, clinicProfile],
  );

  // Determine which sections need acknowledgment checkboxes
  const ackSections = ["risks", "anesthetic-risks", "understanding", "alternatives"];

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="mb-6 border-b pb-4">
        <h2 className="text-xl font-bold text-gray-900">
          {consent.procedureName} — Consent Form
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Foot & Ankle Unit, Department of Orthopedics
        </p>
        {demographics.patientName && (
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-700">
            <span><strong>Patient:</strong> {demographics.patientName}</span>
            <span><strong>Age/Sex:</strong> {demographics.age}/{demographics.sex}</span>
            <span><strong>Side:</strong> {demographics.side}</span>
            <span><strong>Date:</strong> {demographics.date}</span>
          </div>
        )}
      </div>

      {/* Sections */}
      {consent.sections.map((section, idx) => {
        const needsAck = ackSections.includes(section.type);
        const ackKey = `${consent.procedureName}:${section.type}`;
        const isAcked = acknowledgments[ackKey] || false;

        return (
          <div
            key={idx}
            className={`mb-5 rounded-lg border p-4 ${
              needsAck
                ? isAcked
                  ? "border-green-200 bg-green-50/50"
                  : "border-amber-200 bg-amber-50/30"
                : "border-gray-200"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                {section.title}
              </h3>
              {needsAck && (
                <button
                  onClick={() => setAcknowledgment(ackKey, !isAcked)}
                  className={`flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${
                    isAcked
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {isAcked ? (
                    <CheckSquare className="h-3.5 w-3.5" />
                  ) : (
                    <Square className="h-3.5 w-3.5" />
                  )}
                  {isAcked ? "Acknowledged" : "Acknowledge"}
                </button>
              )}
            </div>

            {section.content && (
              <p className="mt-2 text-sm leading-relaxed text-gray-700">
                {interpolate(section.content)}
              </p>
            )}

            {section.bullets.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {section.bullets.map((b, bi) => (
                  <li
                    key={bi}
                    className="flex gap-2 text-sm leading-relaxed text-gray-700"
                  >
                    <span className="mt-1 text-gray-400">•</span>
                    <span>{interpolate(b)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}

      {/* Signature Block */}
      <div className="mt-8 border-t pt-6">
        <h3 className="mb-4 text-lg font-bold text-gray-900">
          Signatures
        </h3>
        <SignatureBlock />
      </div>
    </div>
  );
}
