import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  compose, cleanName, cleanThing, cleanDetail, pickIndex, variantCount, wordCount, LIMITS, NAME_PLACEHOLDER, YOU_PLACEHOLDER,
  RELATIONSHIPS, TONES, GIFT_TYPES, OCCASIONS,
} from "../lib/engine.mjs";
import * as content from "../lib/content.mjs";
import { audit, auditLines, repeatedPhrases, repeatedBigrams, loveEcho, thanksAcrossParagraphs, sameOpeners, bodySentences, THANKS, GIFT_WORD, WE, ONCE_ONLY, ALLOWED_WE_LINES } from "../scripts/audit.mjs";

const base = { rel: "friend", tone: "warm", type: "item", name: "Sam", you: "Alex" };

test("scope: 10 relationships, 3 tones, 8 gift types", () => {
  assert.equal(RELATIONSHIPS.length, 10);
  assert.equal(TONES.length, 3);
  assert.equal(GIFT_TYPES.length, 8);
});

// Hand-verified: these notes were read line by line against content.mjs (seed 0: salutation 0, opener 4, then the listed lines).
test("worked example 1: grandparent, short, food", () => {
  const r = compose({ rel: "grandparent", tone: "brief", type: "food", name: "Nana", you: "Eli", thing: "the cookies" }, 0);
  assert.equal(r.text, "Hi Nana,\n\nI was touched by the cookies. A real treat.\n\nI cannot wait to see you.\n\nWarmly,\nEli");
});
test("worked example 2: friend, short, item with a lamp", () => {
  const r = compose({ rel: "friend", tone: "brief", type: "item", name: "Alex", you: "Taylor", thing: "the desk lamp" }, 0);
  assert.equal(r.text, "Hi Alex,\n\nI was touched by the desk lamp. It was a thoughtful pick.\n\nLet us catch up soon.\n\nYour friend,\nTaylor");
});
test("worked example 3: the detail sentence replaces the gift line in the short tone and is cleaned", () => {
  const r = compose({ rel: "friend", tone: "brief", type: "item", name: "Alex", you: "Taylor", thing: "desk lamp", detail: "it lights up my whole desk" }, 0);
  assert.match(r.text, /I was touched by the desk lamp\. It lights up my whole desk\./);
  assert.doesNotMatch(r.text, /thoughtful pick/);
});

test("cleanThing adds an article only when needed", () => {
  assert.equal(cleanThing("blue scarf", "item"), "the blue scarf");
  assert.equal(cleanThing("a cookbook", "book"), "a cookbook");
  assert.equal(cleanThing("Your kindness.", "help"), "Your kindness");
  assert.equal(cleanThing("two mugs", "item"), "two mugs");
  assert.equal(cleanThing("   ", "book"), "the book");
  assert.equal(cleanThing("", "handmade"), "what you made for me");
  assert.equal(Array.from(cleanThing("x".repeat(200), "item")).length <= LIMITS.thing + 4, true);
  assert.throws(() => cleanThing("x", "nope"));
});
test("cleanDetail capitalizes and ends with punctuation; caps length", () => {
  assert.equal(cleanDetail("i wore it today"), "I wore it today.");
  assert.equal(cleanDetail("What a surprise!"), "What a surprise!");
  assert.equal(cleanDetail("   "), "");
  assert.ok(Array.from(cleanDetail("a".repeat(500))).length <= LIMITS.detail + 1);
});
test("cleanName falls back to the placeholder and strips control characters", () => {
  assert.equal(cleanName("  "), NAME_PLACEHOLDER);
  assert.equal(cleanName("Grandma\n\tRosa\u202e"), "Grandma Rosa");
  assert.equal(cleanName(undefined, YOU_PLACEHOLDER), YOU_PLACEHOLDER);
  assert.equal(Array.from(cleanName("n".repeat(100))).length, LIMITS.name);
});
test("blank names show visible placeholders and set hasPlaceholder", () => {
  const r = compose({ ...base, name: "", you: "" });
  assert.ok(r.text.includes("[Name]") && r.text.includes("[Your name]"));
  assert.equal(r.hasPlaceholder, true);
  assert.equal(compose(base).hasPlaceholder, false);
});
test("typed text is never expanded as a placeholder", () => {
  const r = compose({ ...base, name: "{you}", you: "$& {thing}", thing: "{name}" });
  assert.ok(r.text.includes("{you}"));
  assert.ok(r.text.includes("$& {thing}"));
  assert.ok(r.text.includes("{name}"));
});

test("same input and seed give the same note; different seeds differ", () => {
  assert.equal(compose(base, 3).text, compose(base, 3).text);
  const seen = new Set();
  for (let s = 0; s < 8; s++) seen.add(compose(base, s).text);
  assert.ok(seen.size >= 7, `only ${seen.size} different notes in 8 versions`);
});
test("neighboring versions never repeat a line from the same pool", () => {
  for (let s = 1; s < 40; s++) {
    for (const kind of ["sal", "open", "gift", "rel", "close", "sign"]) {
      const a = compose(base, s - 1).picks[kind], b = compose(base, s).picks[kind];
      assert.notEqual(a, b, `${kind} repeated at seed ${s}`);
    }
  }
});
test("pickIndex stays in range and handles a pool of one", () => {
  for (let n = 2; n <= 6; n++) for (let s = 0; s < 30; s++) { const i = pickIndex("k", n, s); assert.ok(i >= 0 && i < n); }
  assert.equal(pickIndex("k", 1, 9), 0);
});
test("unknown ids are refused", () => {
  assert.throws(() => compose({ ...base, rel: "stranger" }));
  assert.throws(() => compose({ ...base, tone: "angry" }));
  assert.throws(() => compose({ ...base, type: "car" }));
});

test("all 240 combinations: no leftover braces, sensible length, sentence-final punctuation", () => {
  let n = 0;
  for (const r of RELATIONSHIPS) for (const t of TONES) for (const g of GIFT_TYPES) {
    for (let s = 0; s < 6; s++) for (const o of OCCASIONS) {
      if (o.id !== "none" && s > 2) continue;
      const { text } = compose({ rel: r.id, tone: t.id, type: g.id, occasion: o.id, name: "Sam", you: "Alex" }, s);
      n++;
      assert.doesNotMatch(text, /[{}]|undefined|NaN|\[object/, `${r.id}/${t.id}/${g.id}/${o.id}/${s}`);
      const w = wordCount(text);
      const [lo, hi] = t.id === "brief" ? [10, 40] : [30, 110];
      assert.ok(w >= lo && w <= hi, `${r.id}/${t.id}/${g.id}/${o.id}/${s}: ${w} words`);
      const body = text.split("\n\n").slice(1, -1);
      for (const p of body) assert.match(p, /[.!?]$/);
      assert.ok(text.endsWith("\nAlex"));
    }
  }
  assert.equal(n, 240 * (6 + 11 * 3));
});
test("wording audit: no stem repeats too often and no sentence repeats", () => {
  const { problems, notes } = audit(8, 2);
  assert.equal(notes, 240 * (8 + 11 * 2));
  assert.deepEqual(problems, []);
});

test("variety: every combination can make at least 100 different notes", () => {
  for (const r of RELATIONSHIPS) for (const t of TONES) for (const g of GIFT_TYPES) {
    assert.ok(variantCount({ rel: r.id, tone: t.id, type: g.id }) >= 100, `${r.id}/${t.id}/${g.id}`);
  }
});
test("relationship lines and closings are unique to their relationship", () => {
  for (const table of [content.RELATIONSHIP_LINES, content.CLOSINGS]) {
    const owner = new Map();
    for (const [rel, tones] of Object.entries(table)) for (const lines of Object.values(tones)) for (const line of lines) {
      assert.ok(!owner.has(line) || owner.get(line) === rel, `shared line: ${line}`);
      owner.set(line, rel);
    }
  }
});
test("no two notes for different relationships share their relationship or closing sentence", () => {
  const rels = RELATIONSHIPS.map((r) => r.id);
  for (const tone of ["warm", "playful"]) {
    const a = compose({ ...base, rel: rels[0], tone }, 0).paragraphs[2];
    for (const other of rels.slice(1)) assert.notEqual(a, compose({ ...base, rel: other, tone }, 0).paragraphs[2]);
  }
});
test("every pool has its minimum size and every line is a clean US English sentence", () => {
  const lines = [];
  const walk = (o) => { if (Array.isArray(o)) o.forEach((x) => (typeof x === "string" ? lines.push(x) : walk(x))); else if (o && typeof o === "object") Object.values(o).forEach(walk); };
  walk([content.SALUTATIONS, content.OPENERS, content.GIFT_LINES, content.RELATIONSHIP_LINES, content.CLOSINGS, content.SIGNOFFS]);
  assert.ok(lines.length >= 200, `only ${lines.length} lines`);
  const british = /\b(colour|favourite|grey|centre|behaviour|organis|realis|recognis|honour|neighbour|cosy|programme|cheque|whilst|learnt|travell|labour)/i;
  for (const l of lines) { assert.doesNotMatch(l, british, l); assert.doesNotMatch(l, /\u2014|\u2013/, l); }
  for (const tones of Object.values(content.GIFT_LINES)) { assert.equal(tones.warm.length, 3); assert.equal(tones.playful.length, 3); assert.equal(tones.brief.length, 2); }
});
test("{thing} is never the subject of a verb and never followed by a pronoun (it can be plural)", () => {
  const all = [...Object.values(content.OPENERS).flat()];
  for (const o of all) if (o.includes("{thing}")) assert.match(o, /(for \{thing\}[.,;]|with \{thing\}\.|touched by \{thing\}\.)/, o);
  const text = JSON.stringify([content.GIFT_LINES, content.RELATIONSHIP_LINES, content.CLOSINGS, content.SIGNOFFS]);
  assert.doesNotMatch(text, /\{thing\}/);
});

test("source has no network calls, no innerHTML, no third-party scripts", () => {
  const files = [];
  const walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = `${dir}/${e.name}`; if (e.isDirectory()) walk(p); else if (/\.(tsx?|mjs|js)$/.test(e.name)) files.push(p); } };
  for (const d of ["../app", "../components", "../lib", "../public"]) { try { walk(new URL(d, import.meta.url).pathname); } catch { /* folder may not exist */ } }
  for (const f of files.filter((x) => !x.includes("/tokens/") && !x.endsWith("/sw.js"))) {
    const src = readFileSync(f, "utf8");
    assert.doesNotMatch(src, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|innerHTML|dangerouslySetInnerHTML|<script/, f);
  }
});

test("service worker only touches same-origin GET requests", () => {
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(sw, /req\.method !== "GET" \|\| new URL\(req\.url\)\.origin !== self\.location\.origin/);
  assert.doesNotMatch(sw, /https?:\/\//);
});

test("sister, brother, boss and in-laws have their own lines, greetings, closings and sign-offs", () => {
  for (const rel of ["sister", "brother", "boss", "inlaws"]) {
    for (const tone of ["warm", "playful"]) {
      assert.equal(content.RELATIONSHIP_LINES[rel][tone].length, 3, `${rel}/${tone} lines`);
      assert.equal(content.CLOSINGS[rel][tone].length, 3, `${rel}/${tone} closings`);
    }
    assert.equal(content.CLOSINGS[rel].brief.length, 2);
    for (const tone of ["warm", "brief", "playful"]) {
      assert.equal(content.SALUTATION_OVERRIDES[rel][tone].length, 3, `${rel}/${tone} greetings`);
      assert.equal(content.SIGNOFFS[rel][tone].length, 2);
    }
  }
});

test("occasion: None changes nothing, a real occasion adds one line after the opener", () => {
  for (const tone of ["warm", "brief", "playful"]) {
    for (let s = 0; s < 4; s++) {
      assert.equal(compose({ ...base, tone, occasion: "none" }, s).text, compose({ ...base, tone }, s).text);
    }
  }
  const plain = compose({ ...base, tone: "warm" }, 0);
  const wed = compose({ ...base, tone: "warm", occasion: "wedding" }, 0);
  assert.ok(wed.text.length > plain.text.length);
  const line = content.OCCASION_LINES.wedding.warm[wed.picks.occ];
  assert.ok(wed.paragraphs[1].includes(line));
  assert.ok(wed.paragraphs[1].indexOf(line) > wed.paragraphs[1].indexOf("."), "the occasion line comes after the opener");
  assert.equal(wed.text.replace(line + " ", ""), plain.text, "everything else in the note is unchanged by the occasion");
});
test("occasion: determinism, no repeat between versions, unknown ids refused", () => {
  const i = { ...base, tone: "playful", occasion: "diwali" };
  assert.equal(compose(i, 2).text, compose(i, 2).text);
  for (let s = 1; s < 20; s++) assert.notEqual(compose(i, s - 1).picks.occ, compose(i, s).picks.occ);
  assert.throws(() => compose({ ...base, occasion: "festivus" }));
});
test("occasion: 12 options, every real one has 3 warm, 3 playful and 2 short lines, all unique", () => {
  assert.equal(OCCASIONS.length, 12);
  assert.equal(OCCASIONS[0].id, "none");
  const seen = new Set();
  for (const o of OCCASIONS.slice(1)) {
    const l = content.OCCASION_LINES[o.id];
    assert.equal(l.warm.length, 3); assert.equal(l.playful.length, 3); assert.equal(l.brief.length, 2);
    for (const line of [...l.warm, ...l.playful, ...l.brief]) { assert.ok(!seen.has(line), line); seen.add(line); }
  }
});
test("occasion: the festival lines name the right festival and stay sincere", () => {
  const re = { hanukkah: /Hanukkah/, kwanzaa: /Kwanzaa/, diwali: /Diwali|festival|lights/i };
  for (const [id, rx] of Object.entries(re)) {
    for (const tone of ["warm", "brief", "playful"]) assert.ok(content.OCCASION_LINES[id][tone].some((l) => rx.test(l)), `${id}/${tone}`);
    for (const l of Object.values(content.OCCASION_LINES[id]).flat()) assert.doesNotMatch(l, /miracle|pagan|cult|exotic|whatever/i, l);
  }
});
test("occasion: variants rise when an occasion is chosen", () => {
  const a = variantCount({ ...base });
  assert.equal(variantCount({ ...base, occasion: "holiday" }), a * 3);
  // a birthday drops the season closings, so one closing fewer: 2 of 3 closings, times 3 occasion lines
  assert.equal(variantCount({ ...base, occasion: "birthday" }), (a / 3) * 2 * 3);
});

test("web app manifest: complete, tokens colors, relative start for the static export, icons exist, worker precaches it", async () => {
  const { existsSync } = await import("node:fs");
  const dir = new URL("../public/", import.meta.url);
  const m = JSON.parse(readFileSync(new URL("manifest.webmanifest", dir), "utf8"));
  const cfg = JSON.parse(readFileSync(new URL("../lib/series-config.json", import.meta.url), "utf8"));
  const gift = cfg.gifts.find((g) => g.n === 10);
  assert.equal(m.name, gift.name);
  assert.equal(m.theme_color, gift.accent);
  assert.equal(m.background_color, "#FBF6EE"); // warm skin bg token
  assert.equal(m.display, "standalone");
  assert.equal(m.start_url, "./");
  assert.equal(m.scope, "./");
  for (const size of ["192x192", "512x512"]) for (const purpose of ["any", "maskable"]) {
    const icon = m.icons.find((i) => i.sizes === size && i.purpose === purpose);
    assert.ok(icon, `${size} ${purpose}`);
    assert.ok(existsSync(new URL(icon.src, dir)), icon.src);
  }
  const sw = readFileSync(new URL("sw.js", dir), "utf8");
  assert.match(sw, /"\/manifest\.webmanifest"/);
  const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /manifest: "\/manifest\.webmanifest"/);
});

// ---- Regression tests for the gate findings of 2026-12-23 (wording that did not fit the relationship or the occasion) ----
const notesFor = (input, versions = 8) => Array.from({ length: versions }, (_, s) => compose({ name: "Sam", you: "Alex", ...input }, s).text);

test("occasion lines never say we, us or our (the writer may not be the host, the parent or the couple)", () => {
  assert.deepEqual(auditLines(), []);
  assert.equal(ALLOWED_WE_LINES.length, 0);
  for (const tones of Object.values(content.OCCASION_LINES)) for (const lines of Object.values(tones)) for (const l of lines) assert.doesNotMatch(l, WE, l);
  for (const rels of Object.values(content.OCCASION_BY_RELATIONSHIP)) for (const tones of Object.values(rels)) for (const lines of Object.values(tones)) for (const l of lines) assert.doesNotMatch(l, WE, l);
});
test("the audit's own detectors catch planted problems", () => {
  assert.match("Celebrating with us was a joy", WE);
  assert.match("We made it another year", WE);
  assert.doesNotMatch("Your gift made the wedding brighter.", WE);
  assert.ok(repeatedPhrases("I take all the credit. I think of you often. I will think of you daily.").includes("think of you"));
  assert.deepEqual(repeatedPhrases("Thank you for the lamp. Thank you for everything."), []); // everyday phrase allowed
  assert.equal((("I plan to take full credit. I am taking all the credit.").match(ONCE_ONLY) || []).length, 2);
});
test("guests and distant relationships get no attendance claims for weddings, babies, anniversaries and housewarmings", () => {
  const banned = /\b(with us|celebrate with|our |we |us\b|guest experience|our new|made it another year)/i;
  for (const occasion of ["wedding", "newbaby", "anniversary", "housewarming"]) {
    for (const rel of ["boss", "teacher", "colleague", "grandparent", "sister", "brother", "friend", "auntuncle", "parent"]) {
      for (const tone of ["warm", "brief", "playful"]) for (const type of ["item", "experience", "card"]) {
        for (const n of notesFor({ rel, tone, type, occasion })) {
          // the word "we" may only come from a closing the writer chose to keep, never from an occasion line
          const occLines = [...(content.OCCASION_LINES[occasion][tone])];
          for (const l of occLines) if (n.includes(l)) assert.doesNotMatch(l, banned, `${rel}/${tone}/${type}/${occasion}`);
          assert.doesNotMatch(n, /with us|celebrate with us|guest experience|made it another year|our new family|our little one/i, `${rel}/${tone}/${type}/${occasion}: ${n}`);
        }
      }
    }
  }
});
test("in-laws and a wedding use the in-laws wording", () => {
  const n = notesFor({ rel: "inlaws", tone: "warm", type: "item", occasion: "wedding" }, 6).join("\n");
  assert.match(n, /family/);
  const lines = content.OCCASION_BY_RELATIONSHIP.wedding.inlaws;
  for (const tone of ["warm", "playful", "brief"]) assert.ok(lines[tone].length >= 2);
  const c = compose({ ...base, rel: "inlaws", tone: "warm", occasion: "wedding" }, 0);
  assert.ok(lines.warm.includes(content.OCCASION_LINES.wedding.warm[0]) === false);
  assert.ok(lines.warm.some((l) => c.text.includes(l)));
});
test("season and break closings stay out of non-holiday occasions and stay in for holiday ones and for no occasion", () => {
  for (const occasion of ["birthday", "wedding", "graduation", "newbaby", "anniversary", "housewarming", "justbecause"]) {
    for (const rel of RELATIONSHIPS.map((r) => r.id)) for (const tone of ["warm", "brief", "playful"]) {
      for (const n of notesFor({ rel, tone, type: "item", occasion }, 6)) {
        assert.doesNotMatch(n, content.SEASONAL_WORDS, `${rel}/${tone}/${occasion}: ${n}`);
      }
    }
  }
  // boss, new baby, short note must not end with a break wish (the gate example)
  for (const n of notesFor({ rel: "boss", tone: "brief", type: "item", occasion: "newbaby" }, 10)) assert.doesNotMatch(n, /break|season/i);
  // holiday-style occasions and None keep the full closing pools
  const full = content.CLOSINGS.colleague.warm;
  const seasonal = full.filter((l) => content.SEASONAL_WORDS.test(l));
  assert.ok(seasonal.length > 0);
  const seen = new Set();
  for (let s = 0; s < 12; s++) { const r = compose({ ...base, rel: "colleague", tone: "warm", occasion: "none" }, s); seen.add(content.CLOSINGS.colleague.warm[r.picks.close]); }
  assert.equal(seen.size, full.length, "None still uses every closing");
  const seen2 = new Set();
  for (let s = 0; s < 12; s++) { const r = compose({ ...base, rel: "colleague", tone: "warm", occasion: "holiday" }, s); seen2.add(content.CLOSINGS.colleague.warm[r.picks.close]); }
  assert.equal(seen2.size, full.length, "a holiday keeps every closing");
});
test("None is byte-identical to leaving the occasion out, for every relationship, tone and version", () => {
  for (const r of RELATIONSHIPS) for (const tone of ["warm", "brief", "playful"]) for (let s = 0; s < 4; s++) {
    assert.equal(compose({ ...base, rel: r.id, tone, occasion: "none" }, s).text, compose({ ...base, rel: r.id, tone }, s).text);
  }
});
test("no note repeats a joke word, a phrase or a stem (friend, Diwali, playful, every gift type)", () => {
  for (const type of GIFT_TYPES.map((g) => g.id)) for (const n of notesFor({ rel: "friend", tone: "playful", type, occasion: "diwali" }, 6)) {
    assert.deepEqual(repeatedPhrases(n), [], n);
    assert.ok(((n.match(/\bcredit\b/gi)) || []).length <= 1, n);
  }
});

// ---- Minor wording fixes from the second gate run (2026-12-23) ----
test("occasion lines never say gift, so they fit help, an experience, food or a handmade item", () => {
  const all = [];
  const walk = (o) => { if (Array.isArray(o)) o.forEach((x) => (typeof x === "string" ? all.push(x) : walk(x))); else if (o && typeof o === "object") Object.values(o).forEach(walk); };
  walk([content.OCCASION_LINES, content.OCCASION_BY_RELATIONSHIP]);
  assert.ok(all.length > 100);
  for (const l of all) assert.doesNotMatch(l, GIFT_WORD, l);
  for (const type of ["help", "experience", "food", "handmade"]) for (const occasion of ["wedding", "housewarming", "graduation", "justbecause"]) {
    for (const n of notesFor({ rel: "friend", tone: "playful", type, occasion }, 6)) assert.doesNotMatch(n.split("\n\n")[1].replace(/[^.!?]*\bthank you for[^.!?]*[.!?]/i, ""), /your gift/i, n);
  }
});
test("a short note never says thanks twice", () => {
  for (const r of RELATIONSHIPS) for (const g of GIFT_TYPES) for (const o of OCCASIONS) for (let s = 0; s < 5; s++) {
    const { text } = compose({ rel: r.id, tone: "brief", type: g.id, occasion: o.id, name: "Sam", you: "Alex" }, s);
    assert.ok((text.match(THANKS) || []).length <= 1, text);
  }
  assert.ok(("Thank you for your gift. You chose well. Thank you for believing in me.".match(THANKS) || []).length === 2); // the detector sees the old problem
});
test("no note opens two sentences with the same two words", () => {
  assert.deepEqual(sameOpeners("Hi,\n\nI am so grateful for the lamp. I am so lucky to know you.\n\nLove,\nA"), ["i am"]);
  assert.deepEqual(sameOpeners("Hi,\n\nI am so grateful for the lamp. You are so kind to me.\n\nLove,\nA"), []);
  assert.deepEqual(bodySentences("Hi,\n\nOne two three four. Five six seven eight.\n\nLove,\nA"), ["One two three four.", "Five six seven eight."]);
  for (const r of RELATIONSHIPS) for (const tone of ["warm", "playful", "brief"]) for (const g of GIFT_TYPES) for (let s = 0; s < 6; s++) {
    assert.deepEqual(sameOpeners(compose({ rel: r.id, tone, type: g.id, name: "Sam", you: "Alex" }, s).text), [], `${r.id}/${tone}/${g.id}/${s}`);
  }
});
test("openers read naturally for every gift type, named or not, singular or plural", () => {
  const things = ["", "the blue scarf", "two mugs", "the socks", "what you made"];
  for (const tone of ["warm", "brief", "playful"]) for (const g of GIFT_TYPES) for (const thing of things) for (let s = 0; s < 5; s++) {
    const { paragraphs } = compose({ ...base, tone, type: g.id, thing }, s);
    const first = paragraphs[1].split(/(?<=[.!?])\s/)[0];
    assert.doesNotMatch(first, /^Receiving/);
    assert.doesNotMatch(paragraphs[1], /\b(is|are|was|were) (a|an|the) (thank|week)/i);
  }
  const help = compose({ ...base, tone: "warm", type: "help" }, 0);
  for (let s = 0; s < 10; s++) assert.doesNotMatch(compose({ ...base, tone: "warm", type: "help" }, s).text, /Receiving your time/);
  assert.ok(help.text.length > 0);
  assert.ok(content.OPENERS.warm.includes("You made my week with {thing}."));
});
test("the teacher joke no longer repeats itself", () => {
  const all = JSON.stringify(content.RELATIONSHIP_LINES.teacher);
  assert.doesNotMatch(all, /for good, and mostly for good/);
  assert.match(all, /wisely/);
});
test("boss and colleague anniversaries fit a wedding and a work anniversary, and name neither", () => {
  const wrong = /\b(married|marriage|spouse|husband|wife|partner|wedding|years together|honeymoon|career|job|promotion|company|team|office|work|hired|employer|boss)\b/i;
  for (const rel of ["boss", "colleague"]) {
    const set = content.OCCASION_BY_RELATIONSHIP.anniversary[rel];
    for (const tone of ["warm", "playful", "brief"]) {
      assert.ok(set[tone].length >= 2);
      for (const l of set[tone]) { assert.doesNotMatch(l, wrong, l); assert.doesNotMatch(l, WE, l); }
    }
    for (const tone of ["warm", "playful", "brief"]) for (let s = 0; s < 6; s++) {
      const { paragraphs } = compose({ ...base, rel, tone, occasion: "anniversary" }, s);
      assert.ok(set[tone].some((l) => paragraphs[1].includes(l)), `${rel}/${tone}/${s}`);
    }
  }
  // other relationships keep the standard anniversary lines
  assert.ok(!("friend" in content.OCCASION_BY_RELATIONSHIP.anniversary));
});

// ---- Notes A and B from the third gate run (2026-12-23) ----
test("love echo: detectors see the old problem and no short note says love in its body line and its sign-off", () => {
  assert.equal(loveEcho("Hi Mom,\n\nThank you for your gift.\n\nLove you.\n\nLove,\nAlex"), true);
  assert.equal(loveEcho("Hi Nana,\n\nThinking of you and sending love.\n\nWith love,\nEli"), true);
  assert.equal(loveEcho("Hi Mom,\n\nLove you.\n\nAlways,\nAlex"), false);
  for (const r of RELATIONSHIPS) for (const g of GIFT_TYPES) for (const o of OCCASIONS) for (let s = 0; s < 8; s++) {
    const { text } = compose({ rel: r.id, tone: "brief", type: g.id, occasion: o.id, name: "Sam", you: "Alex" }, s);
    assert.equal(loveEcho(text), false, text);
  }
});
test("love echo: the short sign-offs for parent, brother, sister, aunt or uncle, grandparent and in-laws do not say love", () => {
  for (const rel of ["parent", "brother", "sister", "auntuncle", "grandparent", "inlaws"]) {
    for (const l of content.SIGNOFFS[rel].brief) assert.doesNotMatch(l, /lov/i, `${rel}: ${l}`);
    assert.equal(content.SIGNOFFS[rel].brief.length, 2);
  }
});
test("thanks across paragraphs: no warm note thanks in the opening and again in the closing paragraph", () => {
  assert.equal(thanksAcrossParagraphs("Dear A,\n\nThank you so much for the lamp.\n\nThank you for being you.\n\nLove,\nB"), true);
  assert.equal(thanksAcrossParagraphs("Dear A,\n\nThank you so much for the lamp.\n\nI hope to see you soon.\n\nLove,\nB"), false);
  for (const r of RELATIONSHIPS) for (const g of GIFT_TYPES) for (const o of OCCASIONS) for (let s = 0; s < 12; s++) {
    const { text } = compose({ rel: r.id, tone: "warm", type: g.id, occasion: o.id, name: "Sam", you: "Alex" }, s);
    assert.equal(thanksAcrossParagraphs(text), false, text);
  }
  assert.ok(!JSON.stringify(content.CLOSINGS.friend).includes("thank you for being you"));
});
test("a subject and a distinctive verb never repeat in one note (I accept ... I accept)", () => {
  assert.deepEqual(repeatedBigrams("I accept payment in coffee. I accept surprises."), ["i accept"]);
  assert.deepEqual(repeatedBigrams("I accept payment. You deserve it."), []);
  for (const type of GIFT_TYPES.map((g) => g.id)) for (const o of OCCASIONS) for (let s = 0; s < 12; s++) {
    const { text } = compose({ rel: "colleague", tone: "playful", type, occasion: o.id, name: "Dana", you: "Alex" }, s);
    assert.deepEqual(repeatedBigrams(text), [], text);
    assert.ok(((text.match(/\bI accept\b/g)) || []).length <= 1, text);
  }
});

test("every relationship has an example name for the Their name placeholder", () => {
  const seen = new Set();
  for (const r of content.RELATIONSHIPS) {
    assert.ok(r.nameExample && r.nameExample.length <= 20, r.id);
    seen.add(r.nameExample);
  }
  assert.equal(seen.size, content.RELATIONSHIPS.length);
});
