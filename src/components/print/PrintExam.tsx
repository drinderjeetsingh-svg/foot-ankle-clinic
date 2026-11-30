"use client";

import { useMemo } from "react";
import { parseExamJson } from "@/lib/examParser";
import { useAppStore } from "@/lib/store";
import examRaw from "@/data/consents/Foot and Ankle Examination.json";
import type { ExamRawFile, ExamTreeNode } from "@/lib/types";
import Letterhead, { PrintFooter } from "./Letterhead";

export default function PrintExam() {
  const { demographics, examData } = useAppStore();
  const tree = useMemo(() => parseExamJson(examRaw as ExamRawFile), []);

  return (
    <div className="hidden print:block print-page">
      <Letterhead />

      {/* Title */}
      <h2 className="text-center text-base font-bold text-gray-900 mb-1">
        FOOT & ANKLE EXAMINATION REPORT
      </h2>

      {/* Patient Info */}
      <div className="mb-3 grid grid-cols-4 gap-2 text-xs border rounded p-2 bg-gray-50">
        <div><strong>Patient:</strong> {demographics.patientName || "—"}</div>
        <div><strong>Age/Sex:</strong> {demographics.age || "—"}/{demographics.sex}</div>
        <div><strong>UHID:</strong> {demographics.uhid || "—"}</div>
        <div><strong>Side:</strong> {demographics.side}</div>
        <div><strong>Phone:</strong> {demographics.phone || "—"}</div>
        <div><strong>Date:</strong> {demographics.date || "—"}</div>
      </div>

      {/* Findings */}
      {tree.map((section) => (
        <PrintExamSection
          key={section.id}
          node={section}
          examData={examData}
          depth={0}
        />
      ))}

      <PrintFooter
        patientName={demographics.patientName}
        uhid={demographics.uhid}
        date={demographics.date}
      />
    </div>
  );
}

function PrintExamSection({
  node,
  examData,
  depth,
}: {
  node: ExamTreeNode;
  examData: Record<string, string>;
  depth: number;
}) {
  const hasData = hasAnyFilledData(node, examData);
  if (!hasData) return null;

  return (
    <div className={`${depth === 0 ? "mb-2" : "ml-3"} break-inside-avoid`}>
      <h3
        className={`font-bold text-gray-800 ${
          depth === 0 ? "text-xs uppercase border-b border-gray-300 pb-0.5 mb-1" : "text-[11px]"
        }`}
      >
        {node.label}
      </h3>

      {node.items.length > 0 && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[10px]">
          {node.items
            .filter((item) => examData[item.id]?.trim())
            .map((item) => (
              <div key={item.id} className="flex gap-1">
                <span className="text-gray-600">{item.hint || item.label}:</span>
                <span className="font-medium text-gray-900">
                  {examData[item.id]}
                </span>
              </div>
            ))}
        </div>
      )}

      {node.children.map((child) => (
        <PrintExamSection
          key={child.id}
          node={child}
          examData={examData}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}

function hasAnyFilledData(
  node: ExamTreeNode,
  examData: Record<string, string>,
): boolean {
  if (node.items.some((item) => examData[item.id]?.trim())) return true;
  return node.children.some((c) => hasAnyFilledData(c, examData));
}
