// Wording audit over every combination and the first 12 versions of each. Run: node scripts/audit.mjs
// Flags notes that repeat a stem too often (grateful x3 reads like a template) or repeat a whole sentence.
import { compose, RELATIONSHIPS, TONES, GIFT_TYPES, OCCASIONS, wordCount } from "../lib/engine.mjs";
import { OCCASION_LINES, OCCASION_BY_RELATIONSHIP, SEASONAL_OCCASIONS, SEASONAL_WORDS } from "../lib/content.mjs";

// Occasion lines are shared by people who may not be part of the event, so they may not say we, us or our.
// Add a line here (exact text) only after deciding that every relationship it can reach can say it.
export const ALLOWED_WE_LINES = [];
export const WE = /\b(we|we're|we've|us|our|ours|ourselves)\b/i;

// Words that make a joke or an image. One use per note is a joke; two is a tic.
// Everyday phrases that may appear twice in a note (an opener and a closing both say "thank you for", and so on).
export const BOILERPLATE = new Set(["thank you for", "looking forward to", "look forward to", "wishing you a", "or at least", "i would like",
  "me thank you", "to me thank", "you for being", "the kind of", "one of the", "the rest of", "and a very", "rest assured i", "assured i will", "and i hope",
  "not saying you", "saying you are"]);
export const ONCE_ONLY = /\b(credit|snacks?|coffee|dessert|trophy|medal|couch|casserole|latke|tassel|cookies?|parade|donuts?|hugs?)\b/gi;
const STOP = new Set("i you and the a an to of it is am are my me your that for in will with be so as at on or but not this we our us can do have has had was were".split(" "));

/** Phrases (three words in a row, not all small words) that appear twice in one note. */
export function repeatedPhrases(text) {
  const words = text.toLowerCase().replace(/[^a-z' \n-]/g, " ").split(/\s+/).filter(Boolean);
  const seen = new Map();
  const dup = [];
  for (let i = 0; i + 2 < words.length; i++) {
    const g = words.slice(i, i + 3);
    if (g.every((w) => STOP.has(w))) continue;
    const k = g.join(" ");
    if (BOILERPLATE.has(k)) continue;
    if (seen.has(k)) dup.push(k); else seen.set(k, i);
  }
  return [...new Set(dup)];
}

/** Sentences in the body of a note (not the greeting or the sign-off). */
export function bodySentences(text) {
  const paras = text.split("\n\n");
  return paras.slice(1, -1).flatMap((p) => p.split(/(?<=[.!?])\s+/)).map((x) => x.trim()).filter(Boolean);
}
/** Two sentences in one note that open with the same two words ("I am so ... I am so"). */
export function sameOpeners(text) {
  const seen = new Map();
  const dup = [];
  for (const sent of bodySentences(text)) {
    const w = sent.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
    if (w.length < 4) continue;
    const k = w.slice(0, 2).join(" ");
    if (seen.has(k)) dup.push(k); else seen.set(k, 1);
  }
  return [...new Set(dup)];
}
/** A subject and a distinctive verb ("I accept", "you deserve") used twice in one note: a repeated joke or tic. */
const BIGRAM_OK = new Set(["i appreciate", "you deserve"]);
export function repeatedBigrams(text) {
  const words = text.toLowerCase().replace(/[^a-z' \n-]/g, " ").split(/\s+/).filter(Boolean);
  const seen = new Set();
  const dup = [];
  for (let i = 0; i + 1 < words.length; i++) {
    if (!["i", "you", "we"].includes(words[i]) || words[i + 1].length < 5 || STOP.has(words[i + 1])) continue;
    const k = `${words[i]} ${words[i + 1]}`;
    if (BIGRAM_OK.has(k)) continue;
    if (seen.has(k)) dup.push(k); else seen.add(k);
  }
  return [...new Set(dup)];
}

/** A brief note says love in its last body line and again in its sign-off ("Love you." then "Love,"). */
export function loveEcho(text) {
  const paras = text.split("\n\n");
  if (paras.length < 3) return false;
  const body = paras[paras.length - 2];
  const sign = paras[paras.length - 1].split("\n")[0];
  return /\blov\w*/i.test(body) && /\blov\w*/i.test(sign);
}

/** A warm note says thank you in its opening paragraph and again in its closing paragraph. */
export function thanksAcrossParagraphs(text) {
  const paras = text.split("\n\n");
  if (paras.length < 4) return false;
  return /\bthank you\b/i.test(paras[1]) && /\bthank you\b/i.test(paras[2]);
}
export const THANKS = /\bthank\w*/gi;
export const GIFT_WORD = /\bgifts?\b/i;

/** Checks on the wording tables themselves. */
export function auditLines() {
  const problems = [];
  const lists = [];
  for (const [occ, tones] of Object.entries(OCCASION_LINES)) for (const [tone, lines] of Object.entries(tones)) lists.push([`${occ}/${tone}`, lines]);
  for (const [occ, rels] of Object.entries(OCCASION_BY_RELATIONSHIP)) for (const [rel, tones] of Object.entries(rels)) for (const [tone, lines] of Object.entries(tones)) lists.push([`${occ}/${rel}/${tone}`, lines]);
  for (const [where, lines] of lists) for (const l of lines) {
    if (WE.test(l) && !ALLOWED_WE_LINES.includes(l)) problems.push(`${where}: "we/us/our" in an occasion line: ${l}`);
    // The occasion line must fit help, an experience, food or a handmade item as well as a boxed present.
    if (GIFT_WORD.test(l)) problems.push(`${where}: the word gift in an occasion line (it may not fit the gift type): ${l}`);
  }
  return problems;
}

export const STEM_LIMITS = [
  [/\bgrat\w*/gi, 2], [/\bgenerous\w*/gi, 2], [/\bappreciat\w*/gi, 2], [/\bthought\w*/gi, 2], [/\bspecial\w*/gi, 1],
  [/\btreasure\w*/gi, 1], [/\bofficial\w*/gi, 1], [/\bfavorite\w*/gi, 2], [/\bthank\w*/gi, 3], [/\bkind\w*/gi, 2], [/\bpatien\w*/gi, 1], [/\bmean(s|t)?\b/gi, 2], [/\bcherish\w*/gi, 1],
];

export function audit(versions = 12, occasionVersions = 6) {
  const problems = [];
  const words = { warm: [], brief: [], playful: [] };
  let notes = 0;
  for (const rel of RELATIONSHIPS) for (const tone of TONES) for (const type of GIFT_TYPES) {
    for (const occ of OCCASIONS) for (let seed = 0; seed < (occ.id === "none" ? versions : occasionVersions); seed++) {
      const label = `${rel.id}/${tone.id}/${type.id}/${occ.id}/v${seed}`;
      const { text } = compose({ rel: rel.id, tone: tone.id, type: type.id, occasion: occ.id, name: "Sam", you: "Alex" }, seed);
      notes++;
      words[tone.id].push(wordCount(text));
      for (const [re, max] of STEM_LIMITS) {
        const m = text.match(re) || [];
        if (m.length > max) problems.push(`${label}: "${m.join(", ")}" x${m.length}`);
      }
      if (occ.id !== "none" && !SEASONAL_OCCASIONS.includes(occ.id) && SEASONAL_WORDS.test(text)) problems.push(`${label}: season, break or holiday wording on a ${occ.id} note`);
      const once = (text.match(ONCE_ONLY) || []).map((x) => x.toLowerCase().replace(/s$/, ""));
      if (once.length !== new Set(once).size) problems.push(`${label}: joke word used twice: ${once.join(", ")}`);
      if (tone.id === "brief" && (text.match(THANKS) || []).length > 1) problems.push(`${label}: a short note says thanks twice`);
      const so = sameOpeners(text);
      if (so.length) problems.push(`${label}: two sentences open with "${so.join('", "')}"`);
      if (tone.id === "brief" && loveEcho(text)) problems.push(`${label}: love in the last body line and in the sign-off`);
      if (tone.id === "warm" && thanksAcrossParagraphs(text)) problems.push(`${label}: thank you in the opening and again in the closing paragraph`);
      const bi = repeatedBigrams(text);
      if (bi.length) problems.push(`${label}: two-word phrase twice: ${bi.join(" | ")}`);
      const rep = repeatedPhrases(text);
      if (rep.length) problems.push(`${label}: repeated phrase: ${rep.join(" | ")}`);
      const sentences = text.split(/(?<=[.!?;])\s+/).map((x) => x.toLowerCase().trim());
      if (new Set(sentences).size !== sentences.length) problems.push(`${label}: repeated sentence`);
    }
  }
  return { notes, problems: [...auditLines(), ...problems], words };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { notes, problems, words } = audit();
  const range = (a) => `${Math.min(...a)} to ${Math.max(...a)}`;
  console.log(`${notes} notes checked (every relationship x tone x gift type x occasion); words warm ${range(words.warm)}, brief ${range(words.brief)}, playful ${range(words.playful)}`);
  console.log(problems.length ? problems.slice(0, 40).join("\n") + `\n${problems.length} problems` : "no problems");
  process.exitCode = problems.length ? 1 : 0;
}
