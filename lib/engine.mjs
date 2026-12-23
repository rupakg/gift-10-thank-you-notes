// Pure note engine: no DOM, no network, no Math.random. Same input and seed always give the same note.
// Version 0 is the first note; "Another version" asks for seed + 1. Each pool changes on every step, so two
// neighboring versions never repeat a line from the same pool.
import {
  RELATIONSHIPS, TONES, GIFT_TYPES, OCCASIONS, OCCASION_LINES, OCCASION_BY_RELATIONSHIP, SEASONAL_OCCASIONS, SEASONAL_WORDS, SALUTATIONS, SALUTATION_OVERRIDES, OPENERS, GIFT_LINES, RELATIONSHIP_LINES, CLOSINGS, SIGNOFFS,
} from "./content.mjs";

export const LIMITS = { name: 40, thing: 60, detail: 200 };
export const NAME_PLACEHOLDER = "[Name]";
export const YOU_PLACEHOLDER = "[Your name]";

const clean = (s) => String(s ?? "").replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim();
const clip = (s, n) => Array.from(s).slice(0, n).join("").trim();

export function cleanName(raw, placeholder = NAME_PLACEHOLDER) {
  const v = clip(clean(raw), LIMITS.name);
  return v || placeholder;
}

const ARTICLE = /^(a|an|the|your|my|our|this|that|these|those|some|any|one|two|three|four|five|six|seven|eight|nine|ten|\d+)\b/i;

// "blue scarf" becomes "the blue scarf"; "a cookbook" and "your kindness" stay as typed. Empty uses the type default.
export function cleanThing(raw, typeId) {
  const type = GIFT_TYPES.find((t) => t.id === typeId);
  if (!type) throw new Error(`Unknown gift type: ${typeId}`);
  let v = clip(clean(raw), LIMITS.thing).replace(/[.!?]+$/, "").trim();
  if (!v) return type.thing;
  return ARTICLE.test(v) ? v : `the ${v}`;
}

// The detail is the author's own sentence: capitalize it and make sure it ends with punctuation.
export function cleanDetail(raw) {
  let v = clip(clean(raw), LIMITS.detail);
  if (!v) return "";
  v = v.charAt(0).toUpperCase() + v.slice(1);
  return /[.!?]$/.test(v) ? v : `${v}.`;
}

function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
function mix(x) {
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

/** Index into a pool for a given seed. Never equals the index for seed - 1 (when the pool has 2+ lines). */
export function pickIndex(poolKey, n, seed) {
  if (n <= 1) return 0;
  const base = hash32(poolKey);
  let prev = -1;
  let idx = 0;
  for (let s = 0; s <= seed; s++) {
    idx = mix(base ^ Math.imul(s + 1, 0x9e3779b1)) % n;
    if (idx === prev) idx = (idx + 1) % n;
    prev = idx;
  }
  return idx;
}

function pool(kind, input) {
  const { rel, tone, type } = input;
  switch (kind) {
    case "sal": return SALUTATION_OVERRIDES[rel]?.[tone] ?? SALUTATIONS[tone];
    case "open": return OPENERS[tone];
    case "gift": return GIFT_LINES[type][tone];
    case "rel": return RELATIONSHIP_LINES[rel]?.[tone] ?? [];
    case "occ": return OCCASION_BY_RELATIONSHIP[input.occasion]?.[rel]?.[tone] ?? OCCASION_LINES[input.occasion]?.[tone] ?? [];
    case "close": {
      const all = CLOSINGS[rel][tone];
      // A wedding, a baby or a birthday is not a season or a break: leave those closings out. No occasion: unchanged.
      return hasOccasion(input) && !SEASONAL_OCCASIONS.includes(input.occasion) ? all.filter((l) => !SEASONAL_WORDS.test(l)) : all;
    }
    case "sign": return SIGNOFFS[rel][tone];
    default: throw new Error(kind);
  }
}

function validate(input) {
  if (!RELATIONSHIPS.some((r) => r.id === input.rel)) throw new Error(`Unknown relationship: ${input.rel}`);
  if (!TONES.some((t) => t.id === input.tone)) throw new Error(`Unknown tone: ${input.tone}`);
  if (!GIFT_TYPES.some((t) => t.id === input.type)) throw new Error(`Unknown gift type: ${input.type}`);
  if (input.occasion && !OCCASIONS.some((o) => o.id === input.occasion)) throw new Error(`Unknown occasion: ${input.occasion}`);
}

const hasOccasion = (input) => !!input.occasion && input.occasion !== "none";

function usedKinds(input) {
  const base = input.tone === "brief" ? ["sal", "open", "gift", "close", "sign"] : ["sal", "open", "gift", "rel", "close", "sign"];
  return hasOccasion(input) ? [...base, "occ"] : base;
}

/** How many different notes one combination can make (before the optional detail). */
export function variantCount(input) {
  validate(input);
  return usedKinds(input).reduce((n, k) => n * pool(k, input).length, 1);
}

/**
 * @param {{rel:string,tone:string,type:string,occasion?:string,name?:string,you?:string,thing?:string,detail?:string}} input
 * @param {number} seed 0 for the first version
 * @returns {{text:string, paragraphs:string[], picks:Record<string,number>, hasPlaceholder:boolean}}
 */
export function compose(input, seed = 0) {
  validate(input);
  const s = Math.max(0, Math.floor(seed) || 0);
  const vars = {
    name: cleanName(input.name, NAME_PLACEHOLDER),
    you: cleanName(input.you, YOU_PLACEHOLDER),
    thing: cleanThing(input.thing, input.type),
  };
  const detail = cleanDetail(input.detail);
  const picks = {};
  const line = (kind) => {
    const p = pool(kind, input);
    const key = `${kind}|${kind === "gift" ? input.type : kind === "occ" ? input.occasion + (OCCASION_BY_RELATIONSHIP[input.occasion]?.[input.rel] ? `:${input.rel}` : "") : kind === "open" || (kind === "sal" && !SALUTATION_OVERRIDES[input.rel]) ? "" : input.rel}|${input.tone}`;
    const i = pickIndex(key, p.length, s);
    picks[kind] = i;
    // One pass, so text the person typed is never expanded as a placeholder.
    return p[i].replace(/\{(name|thing|you)\}/g, (_, k) => vars[k]);
  };
  const sal = line("sal");
  const open = line("open");
  const gift = line("gift");
  const rel = input.tone === "brief" ? "" : line("rel");
  const occ = hasOccasion(input) ? line("occ") : "";
  const close = line("close");
  const sign = line("sign");

  let body;
  if (input.tone === "brief") {
    body = [[open, occ, detail || gift].filter(Boolean).join(" "), close];
  } else {
    body = [[open, occ, gift, detail].filter(Boolean).join(" "), `${rel} ${close}`];
  }
  const paragraphs = [sal, ...body, `${sign}\n${vars.you}`];
  const text = paragraphs.join("\n\n");
  return { text, paragraphs, picks, hasPlaceholder: text.includes(NAME_PLACEHOLDER) || text.includes(YOU_PLACEHOLDER) };
}

export function wordCount(text) {
  return (String(text).match(/\S+/g) || []).length;
}

export { RELATIONSHIPS, TONES, GIFT_TYPES, OCCASIONS };
