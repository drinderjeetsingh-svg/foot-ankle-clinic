"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/db";
import type { ClinicProfile } from "@/lib/types";

export default function Letterhead() {
  const [profile, setProfile] = useState<ClinicProfile | null>(null);

  useEffect(() => {
    db.clinicProfile.toArray().then((profiles) => {
      if (profiles.length > 0) setProfile(profiles[0]);
    });
  }, []);

  if (!profile) return null;

  return (
    <div className="mb-4 border-b-2 border-gray-800 pb-3">
      <div className="flex items-start gap-4">
        {profile.logoBase64 && (
          <img
            src={profile.logoBase64}
            alt="Clinic Logo"
            className="h-16 w-16 object-contain"
          />
        )}
        <div className="flex-1">
          <h1 className="text-lg font-bold text-gray-900">
            {profile.clinicName || "Foot & Ankle Clinic"}
          </h1>
          {profile.address && (
            <p className="text-xs text-gray-600">{profile.address}</p>
          )}
          <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-600">
            {profile.phone && <span>Ph: {profile.phone}</span>}
            {profile.email && <span>Email: {profile.email}</span>}
          </div>
        </div>
        <div className="text-right text-xs text-gray-700">
          <p className="font-semibold">{profile.doctorName}</p>
          {profile.qualifications && <p>{profile.qualifications}</p>}
          {profile.registrationNo && <p>Reg: {profile.registrationNo}</p>}
        </div>
      </div>
    </div>
  );
}

export function PrintFooter({
  patientName,
  uhid,
  date,
}: {
  patientName: string;
  uhid: string;
  date: string;
}) {
  return (
    <div className="mt-auto border-t pt-2 text-[9px] text-gray-400 flex justify-between">
      <span>
        {patientName && `Patient: ${patientName}`}
        {uhid && ` | UHID: ${uhid}`}
      </span>
      <span>{date && `Date: ${date}`}</span>
    </div>
  );
}
