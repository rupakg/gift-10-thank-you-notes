// Prints 10 sample notes and the variety numbers used in the spot-check. Run: node scripts/spot-check.mjs
import { compose, variantCount, wordCount, RELATIONSHIPS, TONES, GIFT_TYPES, OCCASIONS } from "../lib/engine.mjs";

// [relationship, tone, gift type, occasion, their name, your name, gift name, detail]
const samples = [
  ["sister", "warm", "clothing", "birthday", "Priya", "Neha", "the green cardigan", "I wore it to dinner and got three compliments"],
  ["brother", "playful", "book", "holiday", "Marcus", "Dev", "", ""],
  ["boss", "warm", "card", "holiday", "Ms. Chen", "Luis", "", "I am putting it toward a class I have wanted to take"],
  ["inlaws", "warm", "food", "hanukkah", "Ruth and David", "Sam", "the homemade rugelach", ""],
  ["boss", "brief", "item", "none", "Priya", "Tom", "the desk plant", ""],
  ["inlaws", "playful", "experience", "anniversary", "Linda and Ray", "Jo", "the dinner reservation", ""],
  ["sister", "brief", "handmade", "newbaby", "Anita", "Rosa", "the knitted blanket", ""],
  ["friend", "playful", "item", "diwali", "Meera", "Kate", "the diya set", ""],
  ["grandparent", "warm", "card", "kwanzaa", "Grandpa Joe", "Imani", "", "I will buy new books for school"],
  ["teacher", "brief", "book", "graduation", "Mr. Alvarez", "Jordan", "", ""],
];
samples.forEach(([rel, tone, type, occasion, name, you, thing, detail], i) => {
  const r = compose({ rel, tone, type, occasion, name, you, thing, detail }, 0);
  console.log(`--- ${i + 1}. ${rel} / ${tone} / ${type} / ${occasion} (${wordCount(r.text)} words)\n${r.text}\n`);
});
let total = 0, withOcc = 0;
for (const r of RELATIONSHIPS) for (const t of TONES) for (const g of GIFT_TYPES) {
  total += variantCount({ rel: r.id, tone: t.id, type: g.id });
  for (const o of OCCASIONS.slice(1)) withOcc += variantCount({ rel: r.id, tone: t.id, type: g.id, occasion: o.id });
}
console.log(`combinations: ${RELATIONSHIPS.length} x ${TONES.length} x ${GIFT_TYPES.length} = ${RELATIONSHIPS.length * TONES.length * GIFT_TYPES.length} (x ${OCCASIONS.length} occasions); distinct notes with no occasion: ${total}; with an occasion: ${withOcc}`);
