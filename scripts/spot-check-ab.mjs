// Hand-picked notes for the third gate run: short notes with love in the body and the sign-off, a warm friend closing that thanked again,
// and the colleague playful "I accept" twice. Run: node scripts/spot-check-ab.mjs
import { compose, wordCount } from "../lib/engine.mjs";

const names = { parent: "Mom", brother: "Marcus", sister: "Priya", auntuncle: "Aunt Lena", grandparent: "Grandma Rosa", inlaws: "Ruth and David", friend: "Meera", colleague: "Dana" };
// [relationship, tone, gift type, occasion, version (0 is the first)]
const picks = [
  ["parent", "brief", "item", "none", 0], ["parent", "brief", "card", "birthday", 1],
  ["brother", "brief", "book", "none", 0], ["brother", "brief", "food", "holiday", 1],
  ["sister", "brief", "clothing", "none", 1],
  ["auntuncle", "brief", "experience", "none", 1], ["auntuncle", "brief", "handmade", "wedding", 0],
  ["grandparent", "brief", "food", "none", 0], ["grandparent", "brief", "item", "none", 1],
  ["inlaws", "brief", "item", "none", 1],
  ["friend", "warm", "item", "none", 2], ["friend", "warm", "help", "none", 5], ["friend", "warm", "book", "birthday", 8], ["friend", "warm", "card", "diwali", 5],
  ["inlaws", "warm", "item", "none", 3],
  ["colleague", "playful", "item", "justbecause", 0], ["colleague", "playful", "card", "none", 1], ["colleague", "playful", "food", "graduation", 2],
];
picks.forEach(([rel, tone, type, occasion, seed], i) => {
  const r = compose({ rel, tone, type, occasion, name: names[rel], you: "Alex" }, seed);
  console.log(`--- ${i + 1}. ${rel} / ${tone} / ${type} / ${occasion} / version ${seed + 1} (${wordCount(r.text)} words)\n${r.text}\n`);
});
