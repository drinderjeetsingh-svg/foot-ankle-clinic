import type { ExamRawFile, ExamTreeNode, ExamFieldItem } from "./types";

/**
 * Parse the flat exam JSON chunks into a nested tree structure for rendering.
 * Headings use `>` as a hierarchy separator.
 */
export function parseExamJson(raw: ExamRawFile): ExamTreeNode[] {
  const roots: ExamTreeNode[] = [];
  const nodeMap = new Map<string, ExamTreeNode>();

  for (const chunk of raw.chunks) {
    const parts = chunk.heading.split(" > ").map((p) => p.trim());

    // Build/find each level of the tree
    let currentPath = "";
    let parentChildren = roots;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      currentPath = currentPath ? `${currentPath} > ${part}` : part;
      const nodeId = slugify(currentPath);

      let node = nodeMap.get(currentPath);
      if (!node) {
        node = {
          id: nodeId,
          label: part,
          children: [],
          items: [],
        };
        nodeMap.set(currentPath, node);
        parentChildren.push(node);
      }

      // If this is the leaf level, add the item
      if (i === parts.length - 1) {
        const cleanText = chunk.text
          .replace(/__/g, "")
          .replace(/\\\\/g, "")
          .trim();
        // Only add as a field if the text differs meaningfully from the heading's last part
        if (cleanText && cleanText.toLowerCase() !== part.toLowerCase()) {
          const item: ExamFieldItem = {
            id: nodeId + "_field",
            label: part,
            hint: cleanText,
          };
          // Extract range if present (e.g., "0-15º")
          const rangeMatch = cleanText.match(/(\d+[\\\-–]\d+[º°]?)/);
          if (rangeMatch) {
            item.normalRange = rangeMatch[1].replace(/\\\\/g, "");
          }
          node.items.push(item);
        }
      }

      parentChildren = node.children;
    }
  }

  return roots;
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Get top-level sections for navigation
 */
export function getTopLevelSections(tree: ExamTreeNode[]): { id: string; label: string }[] {
  return tree.map((n) => ({ id: n.id, label: n.label }));
}

/**
 * Collect all field IDs from a subtree for "Mark Normal" functionality
 */
export function collectFieldIds(node: ExamTreeNode): string[] {
  const ids: string[] = [];
  for (const item of node.items) {
    ids.push(item.id);
  }
  for (const child of node.children) {
    ids.push(...collectFieldIds(child));
  }
  return ids;
}
