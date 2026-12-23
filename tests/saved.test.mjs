import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STORAGE_KEY, DEFAULTS, sanitize, isDefault, loadInputs, saveInputs, clearInputs } from "../lib/saved.mjs";
import { LIMITS } from "../lib/engine.mjs";

const fake = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m }; };
const filled = { rel: "boss", tone: "playful", type: "book", occasion: "diwali", name: "Ms. Chen", you: "Luis", thing: "the atlas", detail: "I read it on the train." };

test("round trip keeps every field", () => {
  const s = fake();
  assert.equal(saveInputs(s, filled), true);
  assert.deepEqual(loadInputs(s), filled);
});
test("nothing saved means null", () => { assert.equal(loadInputs(fake()), null); });
test("saving the defaults removes the entry (there is nothing worth keeping)", () => {
  const s = fake();
  saveInputs(s, filled);
  assert.ok(s._m.has(STORAGE_KEY));
  saveInputs(s, DEFAULTS);
  assert.ok(!s._m.has(STORAGE_KEY));
  assert.equal(isDefault(DEFAULTS), true);
  assert.equal(isDefault(filled), false);
});
test("clearInputs removes the saved entry", () => {
  const s = fake();
  saveInputs(s, filled);
  assert.equal(clearInputs(s), true);
  assert.equal(loadInputs(s), null);
});
test("damaged data is ignored, never thrown", () => {
  for (const bad of ["{not json", "null", "[]", "42", '"x"', '{"v":2,"fields":{}}', '{"v":1}', ""]) {
    const r = loadInputs(fake({ [STORAGE_KEY]: bad }));
    assert.ok(r === null || isDefault(r), bad);
  }
});
test("unknown ids and wrong types fall back to the defaults field by field", () => {
  const r = sanitize({ rel: "stranger", tone: 7, type: null, occasion: "festivus", name: 5, you: ["x"], thing: {}, detail: "ok" });
  assert.deepEqual(r, { ...DEFAULTS, detail: "ok" });
  assert.deepEqual(sanitize(undefined), { ...DEFAULTS });
});
test("saved text is capped and control characters removed", () => {
  const r = sanitize({ name: "a".repeat(500), detail: "x\u0000y\u202ez" , thing: "t".repeat(500), you: "y".repeat(500) });
  assert.equal(Array.from(r.name).length, LIMITS.name);
  assert.equal(Array.from(r.thing).length, LIMITS.thing);
  assert.equal(r.detail, "x y z");
});
test("storage that throws or is missing never breaks anything", () => {
  const boom = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("quota"); }, removeItem() { throw new Error("blocked"); } };
  assert.equal(loadInputs(boom), null);
  assert.equal(saveInputs(boom, filled), false);
  assert.equal(clearInputs(boom), false);
  assert.equal(loadInputs(null), null);
  assert.equal(saveInputs(null, filled), false);
  assert.equal(clearInputs(undefined), true);
});
test("the note text is never part of what is saved", () => {
  const s = fake();
  saveInputs(s, { ...filled, note: "SECRET NOTE", draft: "edited text", text: "x" });
  const raw = s._m.get(STORAGE_KEY);
  assert.doesNotMatch(raw, /SECRET|edited text|"note"|"draft"|"text"/);
  assert.deepEqual(Object.keys(JSON.parse(raw).fields).sort(), Object.keys(DEFAULTS).sort());
});
test("the app stores inputs only through lib/saved.mjs, under one key, and says so in plain words", () => {
  const ui = readFileSync(new URL("../components/NoteMaker.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(ui, /localStorage|sessionStorage|document\.cookie|indexedDB/);
  assert.match(ui, /Clear saved inputs/);
  assert.match(ui, /stay on this device/);
});
