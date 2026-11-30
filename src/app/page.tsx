"use client";

import dynamic from "next/dynamic";

const AppShell = dynamic(() => import("@/components/AppShell"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center">
      <div className="text-sm text-gray-400">Loading Foot & Ankle Clinic...</div>
    </div>
  ),
});

export default function Home() {
  return <AppShell />;
}
