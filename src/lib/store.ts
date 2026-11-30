import { create } from "zustand";
import type {
  PatientDemographics,
  ExamData,
  ConsentAcknowledgments,
  Signatures,
  Side,
  Sex,
} from "./types";

interface AppState {
  /* ---- active tab ---- */
  activeTab: "exam" | "consent";
  setActiveTab: (tab: "exam" | "consent") => void;

  /* ---- modals / drawers ---- */
  showClinicSetup: boolean;
  setShowClinicSetup: (v: boolean) => void;
  showSavedCases: boolean;
  setShowSavedCases: (v: boolean) => void;

  /* ---- patient demographics ---- */
  demographics: PatientDemographics;
  setDemographics: (d: Partial<PatientDemographics>) => void;
  resetDemographics: () => void;

  /* ---- exam data ---- */
  examData: ExamData;
  setExamField: (key: string, value: string) => void;
  setExamData: (data: ExamData) => void;
  resetExamData: () => void;

  /* ---- consent data ---- */
  selectedProcedure: string;
  setSelectedProcedure: (p: string) => void;
  consentAcknowledgments: ConsentAcknowledgments;
  setAcknowledgment: (key: string, value: boolean) => void;
  resetConsentData: () => void;

  /* ---- signatures ---- */
  signatures: Signatures;
  setSignature: (
    who: "patient" | "witness" | "surgeon",
    data: Signatures["patient"],
  ) => void;
  resetSignatures: () => void;

  /* ---- active case id (for update vs insert) ---- */
  activeCaseId: number | null;
  setActiveCaseId: (id: number | null) => void;

  /* ---- full reset ---- */
  resetAll: () => void;
}

const defaultDemographics: PatientDemographics = {
  patientName: "",
  age: "",
  sex: "Male" as Sex,
  uhid: "",
  phone: "",
  side: "Right" as Side,
  date: new Date().toISOString().split("T")[0],
};

export const useAppStore = create<AppState>((set) => ({
  activeTab: "exam",
  setActiveTab: (tab) => set({ activeTab: tab }),

  showClinicSetup: false,
  setShowClinicSetup: (v) => set({ showClinicSetup: v }),
  showSavedCases: false,
  setShowSavedCases: (v) => set({ showSavedCases: v }),

  demographics: { ...defaultDemographics },
  setDemographics: (d) =>
    set((s) => ({ demographics: { ...s.demographics, ...d } })),
  resetDemographics: () => set({ demographics: { ...defaultDemographics } }),

  examData: {},
  setExamField: (key, value) =>
    set((s) => ({ examData: { ...s.examData, [key]: value } })),
  setExamData: (data) => set({ examData: data }),
  resetExamData: () => set({ examData: {} }),

  selectedProcedure: "",
  setSelectedProcedure: (p) => set({ selectedProcedure: p }),
  consentAcknowledgments: {},
  setAcknowledgment: (key, value) =>
    set((s) => ({
      consentAcknowledgments: { ...s.consentAcknowledgments, [key]: value },
    })),
  resetConsentData: () =>
    set({ selectedProcedure: "", consentAcknowledgments: {} }),

  signatures: {},
  setSignature: (who, data) =>
    set((s) => ({ signatures: { ...s.signatures, [who]: data } })),
  resetSignatures: () => set({ signatures: {} }),

  activeCaseId: null,
  setActiveCaseId: (id) => set({ activeCaseId: id }),

  resetAll: () =>
    set({
      activeTab: "exam",
      demographics: { ...defaultDemographics },
      examData: {},
      selectedProcedure: "",
      consentAcknowledgments: {},
      signatures: {},
      activeCaseId: null,
    }),
}));
