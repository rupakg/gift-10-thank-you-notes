// Prints 10 sample notes and the variety numbers used in the spot-check. Run: node scripts/spot-check.mjs
import { compose, variantCount, wordCount, RELATIONSHIPS, TONES, GIFT_TYPES } from "../lib/engine.mjs";

const samples = [
  ["grandparent", "warm", "handmade", "Grandma Rosa", "Maya", "the blue scarf", "I wore it to the party and three people asked where you bought it"],
  ["colleague", "brief", "card", "Dana", "Chris", "", ""],
  ["friend", "playful", "food", "Priya", "Sam", "the spiced almonds", ""],
  ["teacher", "warm", "book", "Mr. Alvarez", "Jordan", "", "I finished the first chapter on the bus"],
  ["parent", "playful", "clothing", "Mom", "Lee", "", ""],
  ["auntuncle", "warm", "experience", "Uncle Joe", "Nia", "the concert tickets", ""],
  ["friend", "brief", "item", "Alex", "Taylor", "the desk lamp", ""],
  ["colleague", "playful", "help", "Sofia", "Ben", "", ""],
  ["grandparent", "brief", "food", "Nana", "Eli", "the cookies", ""],
  ["teacher", "playful", "item", "Ms. Okafor", "Kai", "", ""],
];
samples.forEach(([rel, tone, type, name, you, thing, detail], i) => {
  const r = compose({ rel, tone, type, name, you, thing, detail }, 0);
  console.log(`--- ${i + 1}. ${rel} / ${tone} / ${type} (${wordCount(r.text)} words)\n${r.text}\n`);
});
let total = 0;
for (const r of RELATIONSHIPS) for (const t of TONES) for (const g of GIFT_TYPES) total += variantCount({ rel: r.id, tone: t.id, type: g.id });
console.log(`combinations: ${RELATIONSHIPS.length * TONES.length * GIFT_TYPES.length}; distinct notes before the optional detail: ${total}`);
