/* ------------------------------------------------------------------ */
/*  Shared TypeScript types for the Foot & Ankle Clinical App         */
/* ------------------------------------------------------------------ */

/* ---- Clinic Profile ---- */
export interface ClinicProfile {
  id: number;
  doctorName: string;
  qualifications: string;
  registrationNo: string;
  clinicName: string;
  address: string;
  phone: string;
  email: string;
  logoBase64: string;
}

/* ---- Patient Demographics ---- */
export type Side = "Left" | "Right" | "Bilateral";
export type Sex = "Male" | "Female" | "Other";

export interface PatientDemographics {
  patientName: string;
  age: string;
  sex: Sex;
  uhid: string;
  phone: string;
  side: Side;
  date: string;
}

/* ---- Exam Data ---- */
export interface ExamChunk {
  heading: string;
  text: string;
  tokens: number;
}

export interface ExamRawFile {
  source: string;
  format: string;
  tokens: number;
  chunks: ExamChunk[];
}

export interface ExamTreeNode {
  id: string;
  label: string;
  children: ExamTreeNode[];
  items: ExamFieldItem[];
}

export interface ExamFieldItem {
  id: string;
  label: string;
  hint: string;
  normalRange?: string;
}

export type ExamData = Record<string, string>;

/* ---- Consent Data ---- */
export interface ConsentRawFile {
  source: string;
  format: string;
  tokens: number;
  chunks: ConsentChunk[];
}

export interface ConsentChunk {
  heading: string;
  text: string;
  tokens: number;
}

export interface ConsentSection {
  type: string;
  title: string;
  content: string;
  bullets: string[];
}

export interface ConsentProcedure {
  fileName: string;
  procedureName: string;
  sections: ConsentSection[];
  rawText: string;
}

export type ConsentAcknowledgments = Record<string, boolean>;

/* ---- Signatures ---- */
export interface SignatureData {
  dataUrl: string;
  name: string;
  relationship?: string;
  timestamp: string;
}

export interface Signatures {
  patient?: SignatureData;
  witness?: SignatureData;
  surgeon?: SignatureData;
}

/* ---- Patient Case (IndexedDB record) ---- */
export interface PatientCase {
  id?: number;
  createdAt: string;
  updatedAt: string;
  patientName: string;
  age: string;
  sex: Sex;
  uhid: string;
  phone: string;
  side: Side;
  examData: ExamData;
  consentProcedure: string;
  consentAcknowledgments: ConsentAcknowledgments;
  signatures: Signatures;
}
