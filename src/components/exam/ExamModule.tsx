"use client";

import { useMemo, useState } from "react";
import { parseExamJson, getTopLevelSections, collectFieldIds } from "@/lib/examParser";
import { useAppStore } from "@/lib/store";
import examRaw from "@/data/consents/Foot and Ankle Examination.json";
import type { ExamRawFile, ExamTreeNode } from "@/lib/types";
import { CheckCircle, Copy, ChevronDown, ChevronRight } from "lucide-react";

export default function ExamModule() {
  const tree = useMemo(() => parseExamJson(examRaw as ExamRawFile), []);
  const topSections = useMemo(() => getTopLevelSections(tree), [tree]);
  const [activeSection, setActiveSection] = useState(topSections[0]?.id || "");
  const [showSummary, setShowSummary] = useState(false);

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* Section Nav - left sidebar on desktop, top pills on mobile */}
      <div className="shrink-0 border-b lg:border-b-0 lg:border-r lg:w-56">
        <div className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-x-visible lg:p-3">
          {topSections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors lg:text-sm lg:text-left ${
                activeSection === s.id
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {s.label}
            </button>
          ))}
          <button
            onClick={() => setShowSummary(!showSummary)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors lg:text-sm lg:text-left ${
              showSummary
                ? "bg-green-600 text-white"
                : "bg-green-50 text-green-700 hover:bg-green-100"
            }`}
          >
            📋 Clinical Note
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto p-3 lg:p-6">
        {showSummary ? (
          <ClinicalSummary tree={tree} />
        ) : (
          tree
            .filter((n) => n.id === activeSection)
            .map((section) => (
              <ExamSectionRenderer key={section.id} node={section} depth={0} />
            ))
        )}
      </div>
    </div>
  );
}

function ExamSectionRenderer({
  node,
  depth,
}: {
  node: ExamTreeNode;
  depth: number;
}) {
  const { examData, setExamField } = useAppStore();
  const [collapsed, setCollapsed] = useState(false);

  const handleMarkNormal = () => {
    const ids = collectFieldIds(node);
    for (const id of ids) {
      if (!examData[id]) {
        setExamField(id, "Normal");
      }
    }
  };

  const hasFields = node.items.length > 0 || node.children.length > 0;

  return (
    <div className={`${depth > 0 ? "ml-3 border-l-2 border-gray-100 pl-3" : ""} mb-3`}>
      <div className="flex items-center gap-2 mb-2">
        {hasFields && (
          <button onClick={() => setCollapsed(!collapsed)} className="text-gray-400">
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        )}
        <h3
          className={`font-semibold text-gray-800 ${
            depth === 0 ? "text-base lg:text-lg" : depth === 1 ? "text-sm" : "text-xs"
          }`}
        >
          {node.label}
        </h3>
        {depth <= 1 && hasFields && (
          <button
            onClick={handleMarkNormal}
            className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700 hover:bg-green-100"
          >
            <CheckCircle className="h-3 w-3" />
            Mark Normal
          </button>
        )}
      </div>

      {!collapsed && (
        <>
          {/* Field items */}
          {node.items.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 mb-3">
              {node.items.map((item) => (
                <div key={item.id}>
                  <label className="mb-0.5 block text-xs font-medium text-gray-600">
                    {item.hint || item.label}
                    {item.normalRange && (
                      <span className="ml-1 text-gray-400">
                        ({item.normalRange})
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={examData[item.id] || ""}
                    onChange={(e) => setExamField(item.id, e.target.value)}
                    placeholder="—"
                    className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm text-gray-900 placeholder:text-gray-300 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Children */}
          {node.children.map((child) => (
            <ExamSectionRenderer key={child.id} node={child} depth={depth + 1} />
          ))}
        </>
      )}
    </div>
  );
}

function ClinicalSummary({ tree }: { tree: ExamTreeNode[] }) {
  const { examData, demographics } = useAppStore();
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => {
    const lines: string[] = [];
    lines.push("FOOT & ANKLE EXAMINATION");
    lines.push(`Patient: ${demographics.patientName || "___"}`);
    lines.push(`Age/Sex: ${demographics.age || "___"}/${demographics.sex}`);
    lines.push(`Side: ${demographics.side}`);
    lines.push(`Date: ${demographics.date}`);
    lines.push("");

    function traverse(node: ExamTreeNode, level: number) {
      const indent = "  ".repeat(level);
      const filledItems = node.items.filter((item) => examData[item.id]?.trim());
      const hasFilledChildren = node.children.some(
        (c) => hasAnyFilledData(c),
      );

      if (filledItems.length > 0 || hasFilledChildren) {
        lines.push(`${indent}${node.label}:`);
        for (const item of filledItems) {
          const val = examData[item.id];
          lines.push(`${indent}  ${item.hint || item.label}: ${val}`);
        }
        for (const child of node.children) {
          traverse(child, level + 1);
        }
      }
    }

    function hasAnyFilledData(node: ExamTreeNode): boolean {
      if (node.items.some((item) => examData[item.id]?.trim())) return true;
      return node.children.some((c) => hasAnyFilledData(c));
    }

    for (const root of tree) {
      traverse(root, 0);
    }

    return lines.join("\n");
  }, [tree, examData, demographics]);

  const handleCopy = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">
          Auto-Generated Clinical Note
        </h3>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-100"
        >
          <Copy className="h-4 w-4" />
          {copied ? "Copied!" : "Copy Summary"}
        </button>
      </div>
      <pre className="whitespace-pre-wrap rounded-lg border bg-gray-50 p-4 text-sm font-mono text-gray-800 leading-relaxed">
        {summary || "No examination data filled yet."}
      </pre>
    </div>
  );
}
