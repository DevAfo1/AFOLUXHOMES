/** Rewrite a property description. Uses the server AI when a key is set, else a light local rewriter. */

const SYNONYM_SETS: string[][][] = [
  [
    ["spacious", "roomy"],
    ["beautiful", "attractive"],
    ["modern", "contemporary"],
    ["perfect", "ideal"],
    ["amazing", "impressive"],
    ["big", "large"],
    ["located", "situated"],
    ["features", "offers"],
    ["has", "offers"],
    ["close to", "near"],
    ["nearby", "close by"],
    ["secure", "safe"],
    ["quiet", "calm"],
    ["wonderful", "excellent"],
    ["lovely", "pleasant"],
    ["newly built", "new"],
    ["plenty of", "ample"],
    ["walking distance to", "a short walk from"],
  ],
  [
    ["spacious", "generous"],
    ["beautiful", "lovely"],
    ["modern", "up-to-date"],
    ["perfect", "great"],
    ["amazing", "wonderful"],
    ["big", "wide"],
    ["located", "set"],
    ["features", "comes with"],
    ["has", "comes with"],
    ["close to", "a few minutes from"],
    ["nearby", "around the corner"],
    ["secure", "well secured"],
    ["quiet", "peaceful"],
    ["wonderful", "delightful"],
    ["lovely", "charming"],
    ["newly built", "freshly built"],
    ["plenty of", "lots of"],
    ["walking distance to", "within walking distance of"],
  ],
  [
    ["spacious", "large"],
    ["beautiful", "well kept"],
    ["modern", "stylish"],
    ["perfect", "suitable"],
    ["amazing", "superb"],
    ["big", "spacious"],
    ["located", "found"],
    ["features", "includes"],
    ["has", "includes"],
    ["close to", "near to"],
    ["nearby", "close to hand"],
    ["secure", "sheltered"],
    ["quiet", "tranquil"],
    ["wonderful", "great"],
    ["lovely", "nice"],
    ["newly built", "recently built"],
    ["plenty of", "enough"],
    ["walking distance to", "easy walking distance from"],
  ],
];

const FILLERS = /\b(very|really|quite|actually|basically|truly|just)\s+/gi;
const OPENERS: [RegExp, string][] = [
  [/^the property\b/i, "This home"],
  [/^this property\b/i, "This home"],
  [/^the house\b/i, "This home"],
  [/^the apartment\b/i, "This apartment"],
  [/^the building\b/i, "This building"],
];

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function localRephrase(input: string, variant = 0): string {
  const text = input.replace(/\s+/g, " ").trim();
  if (!text) return "";
  const set = SYNONYM_SETS[variant % SYNONYM_SETS.length];
  let out = text;

  for (const [from, to] of set) {
    const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${escaped}\\b`, "gi");
    out = out.replace(re, (match) => {
      if (match[0] === match[0].toUpperCase() && match[0] !== match[0].toLowerCase()) {
        return capitalize(to);
      }
      return to;
    });
  }

  out = out.replace(FILLERS, "");
  for (const [re, rep] of OPENERS) {
    if (re.test(out)) {
      out = out.replace(re, rep);
      break;
    }
  }

  out = out
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => capitalize(sentence.trim()))
    .filter(Boolean)
    .join(" ");

  if (!/[.!?]$/.test(out)) out += ".";

  if (out.toLowerCase() === text.toLowerCase()) {
    if (variant % 2 === 0) {
      out = `Now available: ${out.charAt(0).toLowerCase()}${out.slice(1)}`;
    } else {
      const sentences = out.split(/(?<=[.!?])\s+/).filter(Boolean);
      if (sentences.length > 1) {
        out = [...sentences.slice(1), sentences[0]].join(" ");
      } else {
        out = `Here is what you should know. ${out}`;
      }
    }
  }
  return out;
}

/** Ask the server AI to rephrase. Falls back to the local rewriter when no key is set. */
export async function suggestDescription(text: string, variant = 0): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";
  try {
    const response = await fetch("/api/rephrase", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean, variant }),
    });
    if (response.ok) {
      const data = (await response.json()) as { suggestion?: string };
      if (typeof data.suggestion === "string" && data.suggestion.trim()) {
        return data.suggestion.trim();
      }
    }
  } catch {
    // Server AI not reachable (for example local dev). Use the local rewriter.
  }
  return localRephrase(clean, variant);
}
