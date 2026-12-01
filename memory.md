# Project Memory & Conventions — Foot & Ankle Clinic

## Core Constraints (Non-Negotiable)
1. **100% Local-First / Zero Backend:** All patient records, clinic profiles, and signatures must remain strictly in browser IndexedDB (Dexie). No external database, auth server, or external API calls.
2. **Strict Verbatim Rule:** Never rewrite, summarize, or alter clinical terminology or legal consent wording from the JSON files in `src/data/consents/`. Render all consent clauses verbatim.
3. **Medical Terminology:** Always use **"Calcaneum"** (not "Calaneus") for the bone name in filenames and UI procedure labels.

## Technical Decisions & Gotchas
- **Next.js 16 `ssr: false`:** `src/app/page.tsx` must remain a `"use client"` component because Next.js 16 disallows `next/dynamic(..., { ssr: false })` inside Server Components.
- **No Duplicate Local State for Patient/Doctor:** `activeCase` and `clinicProfile` in `src/lib/store.ts` are the single source of truth. Consent, Exam, and Print components read directly from Zustand.
- **Consent JSON Escaping:** In the `.docx`-exported JSONs, `JSON.parse()` produces single-backslash escapes: `\.`, `\(`, `\)`, `\-`, `\_`. `unescapeConsentText()` in `src/lib/consentParser.ts` handles all 5.
- **Consent Section Splitting:** `parseBodySections()` only treats standalone `__Heading:__` lines as section headers—never inline `__Label:__` inside `•` bullets.
- **ESLint `react-hooks/set-state-in-effect`:** Next.js 16 ESLint rules disallow synchronous `setState` inside `useEffect`. Use `useSyncExternalStore` for client-mount checks (`AppShell.tsx`) and `useLiveQuery` from `dexie-react-hooks` for Dexie queries (`SavedCasesDrawer.tsx`).
- **Tailwind CSS v4:** Uses `@import "tailwindcss";` and `@theme inline` in `src/app/globals.css`. Print rules use `@page { size: A4; margin: 12mm; }`.
- **File Renames Done:**
  - `Calaneus malunion.json` → `Calcaneum malunion.json`
  - `Morton’s Neuroma Excision.json` (curly apostrophe) → `Mortons Neuroma Excision.json`
