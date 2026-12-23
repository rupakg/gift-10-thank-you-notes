// Hand-picked notes for the event occasions across the relationships that gave trouble at the 2026-12-23 gate.
// Run: node scripts/spot-check-occasions.mjs   (read every note; the audit cannot judge whether a line fits the person)
import { compose, wordCount } from "../lib/engine.mjs";

const names = { boss: "Ms. Chen", colleague: "Dana", teacher: "Mr. Alvarez", grandparent: "Grandma Rosa", sister: "Priya", brother: "Marcus", inlaws: "Ruth and David", friend: "Meera" };
// [relationship, tone, gift type, occasion, gift name]
const picks = [
  ["boss", "warm", "item", "wedding", "the framed print"],
  ["boss", "brief", "item", "newbaby", "the baby blanket"],
  ["boss", "playful", "card", "housewarming", ""],
  ["colleague", "playful", "card", "anniversary", ""],
  ["colleague", "warm", "food", "wedding", "the cookie tin"],
  ["colleague", "brief", "item", "housewarming", "the plant"],
  ["teacher", "warm", "book", "wedding", ""],
  ["teacher", "playful", "item", "newbaby", ""],
  ["teacher", "brief", "card", "anniversary", ""],
  ["grandparent", "warm", "handmade", "newbaby", "the knitted blanket"],
  ["grandparent", "playful", "card", "wedding", ""],
  ["grandparent", "brief", "food", "housewarming", "the apple pie"],
  ["sister", "brief", "handmade", "newbaby", "the knitted blanket"],
  ["sister", "warm", "experience", "anniversary", "the dinner reservation"],
  ["sister", "playful", "item", "housewarming", "the lamp"],
  ["brother", "playful", "experience", "wedding", "the concert tickets"],
  ["brother", "warm", "item", "newbaby", ""],
  ["brother", "brief", "card", "anniversary", ""],
  ["inlaws", "warm", "item", "wedding", "the serving dishes"],
  ["inlaws", "playful", "experience", "anniversary", "the dinner reservation"],
  ["inlaws", "brief", "food", "newbaby", "the casserole"],
  ["friend", "playful", "item", "diwali", "the diya set"],
  ["friend", "warm", "clothing", "wedding", ""],
  ["friend", "brief", "help", "housewarming", ""],
];
picks.forEach(([rel, tone, type, occasion, thing], i) => {
  const r = compose({ rel, tone, type, occasion, name: names[rel], you: "Alex", thing }, 0);
  console.log(`--- ${i + 1}. ${rel} / ${tone} / ${type} / ${occasion} (${wordCount(r.text)} words)\n${r.text}\n`);
});
