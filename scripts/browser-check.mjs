// Optional local browser check (not run in CI): serves out/ and drives headless Chrome over the DevTools protocol.
// Usage: npm run build && node --experimental-websocket scripts/browser-check.mjs [outDir]
// Checks layout at 320/375/414/768/1100, footer, note generation, copy, hostile text, offline reload, reduced motion, keyboard, print, same-origin.
import http from "node:http";
import { readFileSync, existsSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { spawn } from "node:child_process";

const CONFIG = JSON.parse(readFileSync("lib/series-config.json", "utf8"));
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const tmp = process.env.TMPDIR || "/tmp";
const out = process.argv[2] || join(tmp, "tyn-out");
mkdirSync(out, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain" };
const root = join(process.cwd(), "out");
const requests = [];
const server = http.createServer((req, res) => {
  requests.push(req.url);
  const p = normalize(decodeURIComponent(req.url.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  let file = join(root, p);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" }); res.end(readFileSync(file));
}).listen(0);
const BASE = `http://localhost:${server.address().port}/`;
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=9351", "--no-first-run", "--user-data-dir=" + join(tmp, "tyn-chrome-" + Date.now()), "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tab;
for (let i = 0; i < 50 && !tab; i++) { try { tab = (await (await fetch("http://localhost:9351/json")).json()).find((t) => t.type === "page"); } catch { await sleep(200); } }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map(); const pageErrors = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === "Runtime.exceptionThrown") pageErrors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails)); return r.result.result.value; };
const open = async (url) => { await send("Page.navigate", { url: "about:blank" }); await sleep(100); await send("Page.navigate", { url }); await sleep(900); };
const openFresh = async () => { await open(BASE); await ev("localStorage.clear()"); await open(BASE); };
const size = (w, h = 800, mobile = w < 600) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile });
const shot = async (name, full = false) => { await ev("window.scrollTo(0,0)"); await sleep(250); const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full }); writeFileSync(join(out, name + ".png"), Buffer.from(r.result.data, "base64")); };
await send("Page.enable"); await send("Runtime.enable");
let fails = 0;
const check = (ok, msg) => { console.log((ok ? "ok   " : "FAIL ") + msg); if (!ok) fails++; };

const NOHSCROLL = `document.documentElement.scrollWidth <= window.innerWidth`;
const SMALLTAPS = `[...document.querySelectorAll("button, select, input[type=text], textarea, .chip span, a.btn, .footer-links a, .site-brand")].filter(e => e.offsetParent && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 43.5).map(e => e.id || e.className || e.tagName)`;
const noteText = () => ev(`document.getElementById("note-text").value`);
const setVal = (sel, v) => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : e.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, "value").set.call(e, ${JSON.stringify(v)}); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); })()`);
const pick = (name, value) => ev(`document.querySelector('input[name="${name}"][value="${value}"]').click()`);
const clickText = (t) => ev(`[...document.querySelectorAll("button")].find(b => b.textContent.trim() === ${JSON.stringify(t)}).click()`);

await openFresh();
check(pageErrors.length === 0, "no page errors on load " + JSON.stringify(pageErrors));
check(await ev(`document.title.includes("Thank-You Notes")`), "title");

// Layout at widths
for (const w of [320, 375, 414, 768, 1100]) {
  await size(w, 900); await openFresh();
  check(await ev(NOHSCROLL), `${w}px: no horizontal scroll`);
  check(await ev(`document.querySelectorAll('input[name="rel"]').length === 10`), `${w}px: ten relationship choices`);
  const small = await ev(SMALLTAPS); check(small.length === 0, `${w}px: tap targets >= 44px ${JSON.stringify(small)}`);
  const fs = await ev(`Math.min(...[...document.querySelectorAll("input[type=text], textarea, select")].map(t => parseFloat(getComputedStyle(t).fontSize)))`);
  check(fs >= 16, `${w}px: input font >= 16px (${fs})`);
  await pick("rel", "teacher"); await pick("tone", "playful");
  await setVal("#name", "W".repeat(40)); await setVal("#you", "Y".repeat(40));
  await setVal("#thing", "https://example.com/" + "a".repeat(40)); await setVal("#detail", "word ".repeat(40) + "Z".repeat(60));
  await sleep(150);
  check(await ev(NOHSCROLL), `${w}px: no horizontal scroll with the longest inputs`);
  check(await ev(`(() => { const r = document.getElementById("note-text").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })()`), `${w}px: note inside the screen`);
  await shot(`w${w}-long`, true);
  await openFresh(); await setVal("#name", "Grandma Rosa"); await setVal("#you", "Maya"); await sleep(150);
  await shot(`w${w}`, true);
}

// Footer
await size(375, 800); await openFresh();
check(await ev(`document.querySelector(".site-footer").textContent.includes(${JSON.stringify(CONFIG.disclaimer)})`), "footer shows the disclaimer constant");
check(await ev(`!!document.querySelector(".site-footer a[href*='opensource.org']") && document.querySelector(".badge").textContent === "Gift 10" && [...document.querySelectorAll(".site-footer a")].some(a => a.textContent === "All the gifts" && a.href === ${JSON.stringify(CONFIG.hubUrl)})`), "footer: MIT link, Gift 10 badge (no total), hub link");

// Generation
const first = await noteText();
check(first.includes("[Name]") && first.includes("[Your name]") && /in \[brackets\]/.test(await ev(`document.body.textContent`)), "blank names show bracket placeholders and a hint");
await setVal("#name", "Rosa"); await setVal("#you", "Maya");
const filled = await noteText();
check(filled.startsWith("Dear Rosa,") || /^(Hello|Hi) Rosa,/.test(filled), "their name appears in the salutation: " + filled.split("\n")[0]);
check(filled.trim().endsWith("Maya") && !filled.includes("["), "your name ends the note, no brackets left");
const seen = new Set();
for (const rel of ["grandparent", "parent", "sister", "brother", "inlaws", "auntuncle", "friend", "colleague", "boss", "teacher"]) { await pick("rel", rel); seen.add(await noteText()); }
check(seen.size === 10, "ten relationships give ten different notes");
const tones = new Set();
for (const t of ["warm", "brief", "playful"]) { await pick("tone", t); tones.add(await noteText()); }
check(tones.size === 3, "three tones give three different notes");
const types = new Set();
for (const o of await ev(`[...document.querySelectorAll("#type option")].map(o => o.value)`)) { await setVal("#type", o); types.add(await noteText()); }
check(types.size === 8, "eight gift types give eight different notes");
const occTexts = new Set();
for (const o of await ev(`[...document.querySelectorAll("#occasion option")].map(o => o.value)`)) { await setVal("#occasion", o); occTexts.add(await noteText()); }
check(occTexts.size === 12, "twelve occasions (including None) give twelve different notes");
await setVal("#occasion", "none");
check((await ev(`document.querySelector('label[for="occasion"]').textContent`)).includes("occasion") && (await ev(`document.getElementById("occasion").getAttribute("aria-describedby")`)) === "occasion-help" && (await ev(`document.getElementById("occasion-help").textContent`)).includes("event the gift was for"), "occasion select is labeled and has its hint");
await pick("tone", "warm"); await setVal("#thing", "blue scarf"); await setVal("#detail", "i wore it to the party");
const withDetail = await noteText();
check(withDetail.includes("the blue scarf") && withDetail.includes("I wore it to the party."), "gift name gets an article and the detail is capitalized and ends with a period");
const v1 = await noteText(); await clickText("Write another version"); const v2 = await noteText();
check(v1 !== v2 && (await ev(`document.querySelector(".meta").textContent`)).includes("version 2"), "another version changes the note and counts up");

// Edit in place
await send("Emulation.setFocusEmulationEnabled", { enabled: true });
await send("Browser.grantPermissions", { origin: new URL(BASE).origin, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] });
await setVal("#name", "Rosa"); await setVal("#you", "Maya"); await setVal("#detail", "");
const gen = await noteText();
check(await ev(`!!document.querySelector('label[for="note-text"]') && document.getElementById("note-text").tagName === "TEXTAREA"`), "note is a labeled text box");
await setVal("#note-text", gen + "\nP.S. See you Sunday.");
check(/edited/.test(await ev(`document.querySelector(".meta").textContent`)) && await ev(`[...document.querySelectorAll("button")].some(b => b.textContent === "Reset to generated note")`), "typing in the note marks it edited and offers Reset");
await pick("rel", "parent"); await setVal("#thing", "red mug");
check((await noteText()).endsWith("P.S. See you Sunday.") && (await noteText()).startsWith(gen.split("\n")[0]), "changing fields does not overwrite an edited note");
await clickText("Write another version");
check(await ev(`!!document.querySelector('[role=alertdialog]')`) && (await noteText()).endsWith("P.S. See you Sunday."), "another version while edited asks first and keeps the edits");
await clickText("Keep my edits");
check((await noteText()).endsWith("P.S. See you Sunday.") && await ev(`!document.querySelector('[role=alertdialog]')`), "Keep my edits closes the question");
await clickText("Write another version"); await clickText("Replace my edits");
check(!(await noteText()).includes("P.S.") && (await ev(`document.querySelector(".meta").textContent`)).includes("version 3"), "Replace my edits writes the next version");
await setVal("#note-text", "My own words."); await clickText("Copy note"); await sleep(300);
check((await ev(`navigator.clipboard.readText()`)) === "My own words.", "Copy uses the edited text");
await clickText("Reset to generated note");
check(!(await noteText()).includes("My own words") && (await ev(`document.querySelector(".meta").textContent`)).includes("version 3"), "Reset returns to the generated note");
await pick("rel", "friend"); await setVal("#thing", ""); await setVal("#detail", "");

// Share note: desktop copies, touch uses the share sheet with text only
await setVal("#note-text", "Share me, please.\nWith thanks,\nMaya"); await sleep(100);
await clickText("Share note"); await sleep(300);
check((await ev(`navigator.clipboard.readText()`)) === "Share me, please.\nWith thanks,\nMaya" && (await ev(`document.querySelector(".status").textContent`)).includes("copied"), "Share note on desktop copies the edited text and says so");
await ev(`window.__shared = null; window.__realMM = window.matchMedia; window.matchMedia = (q) => q.includes("coarse") ? { matches: true, media: q } : window.__realMM(q); navigator.share = async (d) => { window.__shared = d; };`);
await clickText("Share note"); await sleep(200);
check(await ev(`window.__shared && window.__shared.text === "Share me, please.\\nWith thanks,\\nMaya" && window.__shared.url === undefined && !!window.__shared.title`), "Share note on a touch device passes the text and no url to the share sheet");
check((await ev(`document.querySelector(".status").textContent`)) === "Shared.", "share success is announced");
await ev(`navigator.share = async () => { const e = new Error("x"); e.name = "AbortError"; throw e; }`);
await clickText("Share note"); await sleep(200);
check((await ev(`document.querySelector(".status").textContent`)) === "Sharing canceled.", "canceling the share sheet is announced and does not copy");
await ev(`navigator.share = async () => { throw new Error("fail"); }`);
await clickText("Share note"); await sleep(300);
check((await ev(`document.querySelector(".status").textContent`)).includes("copied"), "a failing share sheet falls back to copying");
await ev(`navigator.share = undefined`);
await clickText("Share note"); await sleep(300);
check((await ev(`document.querySelector(".status").textContent`)).includes("copied"), "no share support falls back to copying");
await ev(`window.matchMedia = window.__realMM`);
await clickText("Reset to generated note"); await sleep(100);

// Hostile text is inert
await setVal("#name", `<img src=x onerror="window.__pwn=1">`); await setVal("#detail", `<script>window.__pwn=1</script> {you} {name}`);
await sleep(200);
check(await ev(`!window.__pwn && !document.querySelector(".letter-wrap img, .letter-wrap script")`), "markup typed in the fields stays plain text");
check((await noteText()).includes("{you} {name}"), "typed placeholders are not expanded");
await setVal("#name", "Rosa"); await setVal("#detail", "");

// Copy
await send("Emulation.setFocusEmulationEnabled", { enabled: true });
await send("Browser.grantPermissions", { origin: new URL(BASE).origin, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] });
await sleep(200);
const shown = await noteText();
await clickText("Copy note"); await sleep(400);
const clip = await ev(`navigator.clipboard.readText()`);
check(clip === shown.replace(/\n\n/g, "\n\n") && (await ev(`document.querySelector(".status").textContent`)).includes("copied"), "Copy note puts the exact note on the clipboard and says so");
check(clip.includes("\n") && clip.endsWith("Maya"), "copied text keeps line breaks and the signature");

// Keyboard
await openFresh();
await ev(`document.querySelector('input[name="rel"]:checked').focus()`);
await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 }); await sleep(150);
check(await ev(`document.querySelector('input[name="rel"]:checked').value === "colleague"`), "arrow keys move through the relationship choices");
check(await ev(`document.getElementById("name").placeholder === "Dana"`), "Their name placeholder follows the relationship (colleague shows Dana)");
check(await ev(`(() => { const s = document.querySelector('input[name="rel"]:focus-visible + span'); return !!s && getComputedStyle(s).outlineStyle !== "none"; })()`), "focused choice shows a visible focus ring");
check(await ev(`(() => { const a = document.querySelector(".skip-link"); return !!a && a.getAttribute("href") === "#main"; })()`), "skip link present");

// Reduced motion
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }); await openFresh(); await sleep(400);
check(await ev(`document.getAnimations().filter(a => a.playState === "running").length === 0 && getComputedStyle(document.querySelector(".letter-wrap")).opacity === "1"`), "reduced motion: nothing animates, note fully visible");
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] }); await openFresh();
check(await ev(`document.getAnimations().length >= 1`), "normal motion: the page animates in");

// Print
await send("Emulation.setEmulatedMedia", { media: "print" }); await sleep(200);
check(await ev(`getComputedStyle(document.querySelector(".form")).display === "none" && getComputedStyle(document.querySelector(".actions")).display === "none" && getComputedStyle(document.getElementById("note-text")).display !== "none"`), "print shows only the note");
await send("Emulation.setEmulatedMedia", { media: "" });

// Saved inputs
const KEY = "thank-you-notes.inputs.v1";
await openFresh();
check(await ev(`localStorage.getItem(${JSON.stringify(KEY)}) === null`), "nothing is saved before anything is typed");
await pick("rel", "boss"); await pick("tone", "playful"); await setVal("#type", "book"); await setVal("#occasion", "diwali");
await setVal("#name", "Ms. Chen"); await setVal("#you", "Luis"); await setVal("#thing", "the atlas"); await setVal("#detail", "I read it on the train.");
await setVal("#note-text", "MY EDITED NOTE TEXT");
await sleep(200);
const raw = await ev(`localStorage.getItem(${JSON.stringify(KEY)})`);
check(!!raw && !raw.includes("MY EDITED NOTE") && JSON.parse(raw).fields.name === "Ms. Chen", "fields are saved and the edited note is not");
await open(BASE); await sleep(300);
check(await ev(`document.querySelector('input[name="rel"]:checked').value === "boss" && document.querySelector('input[name="tone"]:checked').value === "playful" && document.getElementById("type").value === "book" && document.getElementById("occasion").value === "diwali" && document.getElementById("name").value === "Ms. Chen" && document.getElementById("you").value === "Luis" && document.getElementById("thing").value === "the atlas" && document.getElementById("detail").value === "I read it on the train."`), "all eight fields are restored after a reload");
check((await noteText()).startsWith("Hey there, Ms. Chen") || (await noteText()).includes("Ms. Chen"), "the restored note uses the restored names");
check(!(await noteText()).includes("MY EDITED NOTE"), "the edited note is not restored");
check(await ev(`document.getElementById("saved-note").textContent.includes("stay on this device") && document.getElementById("saved-note").textContent.includes("never sent anywhere")`), "the saved-inputs notice is visible and accurate");
await clickText("Clear saved inputs"); await sleep(250);
check(await ev(`localStorage.getItem(${JSON.stringify(KEY)}) === null && document.getElementById("name").value === "" && document.querySelector('input[name="rel"]:checked').value === "friend" && document.getElementById("occasion").value === "none"`), "Clear saved inputs wipes storage and resets the form");
check((await ev(`document.querySelector(".status").textContent`)).includes("cleared"), "clearing announces itself");
await open(BASE); await sleep(250);
check(await ev(`document.getElementById("name").value === "" && localStorage.getItem(${JSON.stringify(KEY)}) === null`), "after clearing and reloading, nothing comes back");
for (const bad of ["{not json", "null", '{"v":1,"fields":{"rel":"nope","name":123,"detail":"ok"}}']) {
  await ev(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(bad)})`); await open(BASE); await sleep(250);
  check(await ev(`!!document.getElementById("note-text").value && document.querySelector('input[name="rel"]:checked').value === "friend"`), "damaged saved data is ignored: " + bad.slice(0, 20));
}
await ev(`localStorage.clear()`);
// Storage blocked (private mode): the app still works and says so
const blocker = await send("Page.addScriptToEvaluateOnNewDocument", { source: `Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });` });
await open(BASE); await sleep(300);
check(await ev(`document.getElementById("saved-note").textContent.includes("Saving is turned off") && !!document.getElementById("note-text").value`), "with storage blocked the notice says saving is off and the app still works");
await setVal("#name", "Rosa"); await sleep(150);
check((await noteText()).includes("Rosa") && pageErrors.length === 0, "typing with storage blocked works and throws nothing");
await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: blocker.result.identifier });
await openFresh();

// Manifest
check(await ev(`!!document.querySelector('link[rel="manifest"]')`), "manifest is linked in the page");
const mani = await ev(`fetch(document.querySelector('link[rel="manifest"]').href).then(r => r.json())`);
check(mani.name === "Thank-You Notes" && mani.display === "standalone" && mani.icons.length === 4, "manifest loads with name, display and four icons");
const iconsOk = await ev(`Promise.all(${JSON.stringify(mani.icons.map((i) => i.src))}.map(s => fetch(new URL(s, document.querySelector('link[rel="manifest"]').href)).then(r => r.ok && r.headers.get("content-type") === "image/png")))`);
check(iconsOk.every(Boolean), "all four manifest icons load as PNG");
check(await ev(`document.querySelector('meta[name="theme-color"]')?.content.toLowerCase() === "#2e6a4f"`), "theme color meta matches the accent");

// Offline reload
await openFresh(); await sleep(1200);
const swState = await ev(`navigator.serviceWorker.getRegistration().then(r => !!(r && r.active))`);
check(swState, "service worker is active");
await sleep(800);
await sleep(500);
await send("Network.enable"); await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
await send("Page.navigate", { url: BASE }); await sleep(1500);
check(await ev(`!!document.getElementById("note-text") && document.getElementById("note-text").value.length > 50`), "offline reload still shows the app and a note");
await pick("rel", "colleague"); const off = await noteText();
check(off.length > 50 && /\n/.test(off), "offline: the notes still generate");
check(await ev(`fetch("/manifest.webmanifest").then(r => r.ok)`), "offline: the manifest is served from the cache");
await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

const external = requests.filter((u) => /^https?:\/\//.test(u));
check(external.length === 0, "all requests are same-origin " + JSON.stringify(external));
check(pageErrors.length === 0, "no page errors at the end " + JSON.stringify(pageErrors));
console.log(fails ? `${fails} FAILED` : "all checks passed", "screenshots:", out);
chrome.kill(); server.close();
process.exit(fails ? 1 : 0);
