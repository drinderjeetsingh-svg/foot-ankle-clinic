import type { ConsentRawFile, ConsentSection, ConsentProcedure } from "./types";

/**
 * Parse a consent JSON file into structured sections.
 * All consent files share the same structure:
 *   - chunks[].heading is always "General"
 *   - chunks[].text contains the full consent document as markdown-ish text
 *
 * We identify sections by bold headings (__Title__) and structure bullets.
 */
export function parseConsentJson(
  raw: ConsentRawFile,
  fileName: string,
): ConsentProcedure {
  // Merge all chunk texts
  const fullText = raw.chunks.map((c) => c.text).join("\n\n");

  // Clean the text: remove excessive escaping from the JSON
  const cleaned = fullText
    .replace(/\\\\\./g, ".")
    .replace(/\\\\\(/g, "(")
    .replace(/\\\\\)/g, ")")
    .replace(/\\\\-/g, "-")
    .replace(/\\\\_/g, "_")
    .replace(/\\\\/g, "");

  // Extract the procedure name from the first bold title
  const titleMatch = cleaned.match(/__([^_]+(?:Surgery|Procedure|Repair|Fusion|Arthroscopy|Arthroplasty|Reconstruction|Correction|Recession|Excision|Osteotomy|Release|Transfer|Dislocation|Lengthening|Fracture|Injury|Defects|Grafts|Flaps|Arthrodesis)[^_]*)__/i);
  let procedureName = titleMatch
    ? titleMatch[1].trim()
    : fileName.replace(".json", "").replace(/_/g, " ");

  // If we got a "Consent Form" suffix, clean it
  procedureName = procedureName.replace(/\s*Consent Form\s*/i, "").trim();

  // Parse sections
  const sections = parseSections(cleaned);

  return {
    fileName,
    procedureName,
    sections,
    rawText: cleaned,
  };
}

function parseSections(text: string): ConsentSection[] {
  const sections: ConsentSection[] = [];

  // Split by bold section headings
  const sectionRegex = /__([^_]+)__\s*:?\s*/g;
  const matches: { title: string; start: number; end: number }[] = [];
  let m: RegExpExecArray | null;

  while ((m = sectionRegex.exec(text)) !== null) {
    const title = m[1].trim();
    // Skip inline bold items within bullet lists (they start with bullet markers)
    if (matches.length > 0) {
      matches[matches.length - 1].end = m.index;
    }
    matches.push({ title, start: m.index + m[0].length, end: text.length });
  }

  for (const match of matches) {
    const content = text.slice(match.start, match.end).trim();
    const type = classifySection(match.title);

    // Extract bullets
    const bullets: string[] = [];
    const bulletRegex = /•\s*([\s\S]*?)(?=(?:•|\n\n|$))/g;
    let bm: RegExpExecArray | null;
    while ((bm = bulletRegex.exec(content)) !== null) {
      const bullet = bm[1]
        .replace(/__([^_]+)__/g, "$1")
        .replace(/\n/g, " ")
        .trim();
      if (bullet) bullets.push(bullet);
    }

    // Get non-bullet content
    const plainContent = content
      .replace(/•\s*[\s\S]*?(?=(?:•|\n\n|$))/g, "")
      .replace(/__([^_]+)__/g, "$1")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (type !== "skip") {
      sections.push({
        type,
        title: match.title,
        content: plainContent,
        bullets,
      });
    }
  }

  return sections;
}

function classifySection(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("consent form") || lower.includes("foot & ankle unit"))
    return "skip";
  if (lower.includes("patient information")) return "patient-info";
  if (lower === "purpose" || lower.includes("purpose")) return "purpose";
  if (lower.includes("potential benefits")) return "benefits";
  if (lower.includes("potential risks")) return "risks";
  if (lower.includes("anesthetic risks")) return "anesthetic-risks";
  if (lower.includes("alternatives")) return "alternatives";
  if (lower.includes("additional procedures")) return "additional";
  if (lower.includes("imaging consent")) return "imaging";
  if (lower.includes("use of images")) return "images-use";
  if (lower.includes("understanding and consent")) return "understanding";
  if (lower.includes("patient consent")) return "patient-consent";
  if (lower.includes("surgeon declaration")) return "surgeon-declaration";
  if (lower.includes("witness")) return "witness";
  if (lower.includes("patient name") || lower.includes("age/sex") || lower.includes("cr number")) return "skip";
  return "general";
}

/**
 * Interpolate patient details into consent text
 */
export function interpolateConsent(
  text: string,
  vars: Record<string, string>,
): string {
  let result = text;
  // Replace blank placeholders with actual values
  result = result.replace(
    /Dr\.\s*_{10,}/g,
    `Dr. ${vars.doctorName || "___________"}`,
  );
  // Replace generic blank lines after labels
  for (const [key, value] of Object.entries(vars)) {
    if (value) {
      const patterns: Record<string, RegExp> = {
        patientName: /Patient Name:\s*_{5,}/g,
        ageSex: /Age\/Sex:\s*_{5,}/g,
        crNumber: /CR Number:\s*_{5,}/g,
        date: /Date:\s*_{5,}/g,
        surgeonName: /Surgeon's Name:\s*_{5,}/g,
        witnessName: /Witness Name:\s*_{5,}/g,
      };
      if (patterns[key]) {
        const label = key === "ageSex" ? "Age/Sex" : key === "crNumber" ? "CR Number" : key === "surgeonName" ? "Surgeon's Name" : key === "witnessName" ? "Witness Name" : key === "patientName" ? "Patient Name" : key === "date" ? "Date" : key;
        result = result.replace(patterns[key], `${label}: ${value}`);
      }
    }
  }
  return result;
}
