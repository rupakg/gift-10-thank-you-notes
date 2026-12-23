// Wording audit over every combination and the first 12 versions of each. Run: node scripts/audit.mjs
// Flags notes that repeat a stem too often (grateful x3 reads like a template) or repeat a whole sentence.
import { compose, RELATIONSHIPS, TONES, GIFT_TYPES, OCCASIONS, wordCount } from "../lib/engine.mjs";

export const STEM_LIMITS = [
  [/\bgrat\w*/gi, 2], [/\bgenerous\w*/gi, 2], [/\bappreciat\w*/gi, 2], [/\bthought\w*/gi, 2], [/\bspecial\w*/gi, 1],
  [/\btreasure\w*/gi, 1], [/\bofficial\w*/gi, 1], [/\bfavorite\w*/gi, 2], [/\bthank\w*/gi, 3], [/\bkind\w*/gi, 2], [/\bpatien\w*/gi, 1], [/\bmean(s|t)?\b/gi, 2], [/\bcherish\w*/gi, 1],
];

export function audit(versions = 12, occasionVersions = 3) {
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
      const sentences = text.split(/(?<=[.!?;])\s+/).map((x) => x.toLowerCase().trim());
      if (new Set(sentences).size !== sentences.length) problems.push(`${label}: repeated sentence`);
    }
  }
  return { notes, problems, words };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { notes, problems, words } = audit();
  const range = (a) => `${Math.min(...a)} to ${Math.max(...a)}`;
  console.log(`${notes} notes checked (every relationship x tone x gift type x occasion); words warm ${range(words.warm)}, brief ${range(words.brief)}, playful ${range(words.playful)}`);
  console.log(problems.length ? problems.slice(0, 40).join("\n") + `\n${problems.length} problems` : "no problems");
  process.exitCode = problems.length ? 1 : 0;
}
