"use client";

import { useAppStore } from "@/lib/store";
import type { Side, Sex } from "@/lib/types";

export default function PatientBanner() {
  const { demographics, setDemographics, resetAll } = useAppStore();

  return (
    <div className="sticky top-0 z-30 border-b bg-white print:hidden">
      <div className="mx-auto max-w-7xl px-3 py-2">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          <BannerField
            label="Patient Name"
            value={demographics.patientName}
            onChange={(v) => setDemographics({ patientName: v })}
            className="col-span-2 sm:col-span-2"
            placeholder="Full name"
          />
          <BannerField
            label="Age"
            value={demographics.age}
            onChange={(v) => setDemographics({ age: v })}
            placeholder="e.g. 45"
            className="col-span-1"
          />
          <div className="col-span-1">
            <label className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-gray-500">
              Sex
            </label>
            <select
              value={demographics.sex}
              onChange={(e) => setDemographics({ sex: e.target.value as Sex })}
              className="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <BannerField
            label="UHID/OPD No."
            value={demographics.uhid}
            onChange={(v) => setDemographics({ uhid: v })}
            placeholder="UHID"
          />
          <BannerField
            label="Phone"
            value={demographics.phone}
            onChange={(v) => setDemographics({ phone: v })}
            placeholder="+91..."
          />
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-gray-500">
              Side
            </label>
            <select
              value={demographics.side}
              onChange={(e) => setDemographics({ side: e.target.value as Side })}
              className="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="Left">Left</option>
              <option value="Right">Right</option>
              <option value="Bilateral">Bilateral</option>
            </select>
          </div>
          <div>
            <label className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-gray-500">
              Date
            </label>
            <input
              type="date"
              value={demographics.date}
              onChange={(e) => setDemographics({ date: e.target.value })}
              className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
        {/* Quick Actions row */}
        <div className="mt-2 flex items-center gap-2 border-t pt-2">
          <button
            onClick={resetAll}
            className="rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
          >
            New Patient
          </button>
        </div>
      </div>
    </div>
  );
}

function BannerField({
  label,
  value,
  onChange,
  placeholder,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-0.5 block text-[10px] font-medium uppercase tracking-wide text-gray-500">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
}
