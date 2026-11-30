"use client";

import { useState, useEffect, useCallback } from "react";
import { db } from "@/lib/db";
import { useAppStore } from "@/lib/store";
import type { PatientCase } from "@/lib/types";
import { X, Trash2, Download, Upload, AlertTriangle } from "lucide-react";

export default function SavedCasesDrawer() {
  const { showSavedCases, setShowSavedCases, setDemographics, setExamData, setSelectedProcedure, setActiveCaseId, setSignature } = useAppStore();
  const [cases, setCases] = useState<PatientCase[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const loadCases = useCallback(async () => {
    const all = await db.cases.orderBy("updatedAt").reverse().toArray();
    setCases(all);
  }, []);

  useEffect(() => {
    if (showSavedCases) loadCases();
  }, [showSavedCases, loadCases]);

  const handleLoadCase = useCallback(
    (c: PatientCase) => {
      setDemographics({
        patientName: c.patientName,
        age: c.age,
        sex: c.sex,
        uhid: c.uhid,
        phone: c.phone,
        side: c.side,
        date: c.updatedAt.split("T")[0],
      });
      setExamData(c.examData || {});
      setSelectedProcedure(c.consentProcedure || "");
      setActiveCaseId(c.id ?? null);
      if (c.signatures?.patient) setSignature("patient", c.signatures.patient);
      if (c.signatures?.witness) setSignature("witness", c.signatures.witness);
      if (c.signatures?.surgeon) setSignature("surgeon", c.signatures.surgeon);
      setShowSavedCases(false);
    },
    [setDemographics, setExamData, setSelectedProcedure, setActiveCaseId, setSignature, setShowSavedCases],
  );

  const handleDelete = useCallback(
    async (id: number) => {
      await db.cases.delete(id);
      loadCases();
    },
    [loadCases],
  );

  const handleExportAll = useCallback(async () => {
    const allCases = await db.cases.toArray();
    const profiles = await db.clinicProfile.toArray();
    const data = { clinicProfile: profiles[0] || null, cases: allCases };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `foot-ankle-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const data = JSON.parse(reader.result as string);
          if (data.clinicProfile) {
            const existing = await db.clinicProfile.toArray();
            if (existing.length > 0) {
              await db.clinicProfile.update(existing[0].id!, data.clinicProfile);
            } else {
              await db.clinicProfile.add(data.clinicProfile);
            }
          }
          if (data.cases && Array.isArray(data.cases)) {
            for (const c of data.cases) {
              const { id: _, ...rest } = c;
              void _;
              await db.cases.add(rest);
            }
          }
          loadCases();
          alert("Backup imported successfully!");
        } catch {
          alert("Invalid backup file.");
        }
      };
      reader.readAsText(file);
    },
    [loadCases],
  );

  const handleClearAll = useCallback(async () => {
    await db.cases.clear();
    await db.clinicProfile.clear();
    setConfirmClear(false);
    loadCases();
    alert("All local data cleared.");
  }, [loadCases]);

  if (!showSavedCases) return null;

  return (
    <div className="fixed inset-0 z-40 flex print:hidden">
      {/* Backdrop */}
      <div
        className="flex-1 bg-black/30"
        onClick={() => setShowSavedCases(false)}
      />
      {/* Drawer */}
      <div className="flex w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-lg font-semibold text-gray-900">Saved Cases</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="rounded-lg px-2 py-1 text-xs font-medium text-gray-500 hover:bg-gray-100"
            >
              Settings
            </button>
            <button
              onClick={() => setShowSavedCases(false)}
              className="rounded-lg p-1 hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="border-b bg-gray-50 p-4 space-y-2">
            <button
              onClick={handleExportAll}
              className="flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white"
            >
              <Download className="h-4 w-4" />
              Export All Data (JSON)
            </button>
            <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white">
              <Upload className="h-4 w-4" />
              Import Backup (JSON)
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImport}
              />
            </label>
            {!confirmClear ? (
              <button
                onClick={() => setConfirmClear(true)}
                className="flex w-full items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Clear All Local Data
              </button>
            ) : (
              <div className="rounded-lg border border-red-300 bg-red-50 p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-red-700">
                  <AlertTriangle className="h-4 w-4" />
                  This will permanently delete all saved cases and your clinic profile.
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={handleClearAll}
                    className="rounded bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
                  >
                    Confirm Delete
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="rounded bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cases List */}
        <div className="flex-1 overflow-y-auto">
          {cases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <p className="text-sm">No saved cases yet</p>
            </div>
          ) : (
            <div className="divide-y">
              {cases.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                >
                  <button
                    onClick={() => handleLoadCase(c)}
                    className="flex-1 text-left"
                  >
                    <div className="text-sm font-medium text-gray-900">
                      {c.patientName || "Unnamed Patient"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {c.uhid && `UHID: ${c.uhid} · `}
                      {c.side} · {c.age}{c.sex ? `/${c.sex[0]}` : ""}
                      {c.consentProcedure && ` · ${c.consentProcedure}`}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      {new Date(c.updatedAt).toLocaleString()}
                    </div>
                  </button>
                  <button
                    onClick={() => c.id !== undefined && handleDelete(c.id)}
                    className="ml-2 rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
