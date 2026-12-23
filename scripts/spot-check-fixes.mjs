// Hand-picked notes for the cases fixed after the second gate run: occasion lines after non-physical gifts, short notes
// that thanked twice, repeated sentence openers, the help opener, the teacher joke and boss or colleague anniversaries.
// Run: node scripts/spot-check-fixes.mjs
import { compose, wordCount } from "../lib/engine.mjs";

const names = { boss: "Ms. Chen", colleague: "Dana", teacher: "Mr. Alvarez", grandparent: "Grandma Rosa", sister: "Priya", brother: "Marcus", inlaws: "Ruth and David", friend: "Meera", parent: "Mom" };
// [relationship, tone, gift type, occasion, gift name, seed]
const picks = [
  ["friend", "warm", "help", "housewarming", "", 0],
  ["friend", "playful", "help", "housewarming", "", 1],
  ["sister", "warm", "experience", "wedding", "", 2],
  ["grandparent", "playful", "food", "graduation", "the apple pie", 0],
  ["brother", "warm", "handmade", "justbecause", "", 1],
  ["teacher", "brief", "card", "none", "", 0],
  ["parent", "brief", "item", "none", "", 1],
  ["friend", "brief", "item", "none", "", 2],
  ["colleague", "brief", "help", "newbaby", "", 1],
  ["parent", "warm", "item", "none", "", 3],
  ["parent", "warm", "clothing", "birthday", "the sweater", 4],
  ["teacher", "playful", "item", "none", "", 0],
  ["teacher", "playful", "book", "graduation", "", 1],
  ["boss", "warm", "item", "anniversary", "the framed print", 0],
  ["boss", "playful", "card", "anniversary", "", 1],
  ["boss", "brief", "food", "anniversary", "the cookie tin", 2],
  ["colleague", "warm", "help", "anniversary", "", 2],
  ["colleague", "playful", "item", "anniversary", "the desk plant", 0],
  ["colleague", "brief", "experience", "anniversary", "", 1],
  ["sister", "playful", "item", "anniversary", "", 0],
  ["friend", "warm", "help", "none", "", 5],
];
picks.forEach(([rel, tone, type, occasion, thing, seed], i) => {
  const r = compose({ rel, tone, type, occasion, name: names[rel], you: "Alex", thing }, seed);
  console.log(`--- ${i + 1}. ${rel} / ${tone} / ${type} / ${occasion} / version ${seed + 1} (${wordCount(r.text)} words)\n${r.text}\n`);
});
