// Saving the last inputs on this device (localStorage). Pure helpers: pass in a storage-like object.
// Only the form fields are saved. The note itself, edited or not, is never saved.
// Every function is safe when storage is missing, full, blocked (private mode) or holds damaged data.
import { RELATIONSHIPS, TONES, GIFT_TYPES, OCCASIONS, LIMITS } from "./engine.mjs";

/** @typedef {{rel:string,tone:string,type:string,occasion:string,name:string,you:string,thing:string,detail:string}} Fields */

export const STORAGE_KEY = "thank-you-notes.inputs.v1";

/** @type {Fields} */
export const DEFAULTS = Object.freeze({ rel: "friend", tone: "warm", type: "item", occasion: "none", name: "", you: "", thing: "", detail: "" });

const oneOf = (list, v, fallback) => (typeof v === "string" && list.some((x) => x.id === v) ? v : fallback);
const text = (v, max) => (typeof v === "string" ? Array.from(v.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, " ")).slice(0, max).join("") : "");

/**
 * Turns anything into a complete, valid set of fields. Unknown or damaged values fall back to the defaults.
 * @param {unknown} raw
 * @returns {Fields}
 */
export function sanitize(raw) {
  const o = /** @type {Record<string, unknown>} */ (raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {});
  return {
    rel: oneOf(RELATIONSHIPS, o.rel, DEFAULTS.rel),
    tone: oneOf(TONES, o.tone, DEFAULTS.tone),
    type: oneOf(GIFT_TYPES, o.type, DEFAULTS.type),
    occasion: oneOf(OCCASIONS, o.occasion, DEFAULTS.occasion),
    name: text(o.name, LIMITS.name),
    you: text(o.you, LIMITS.name),
    thing: text(o.thing, LIMITS.thing),
    detail: text(o.detail, LIMITS.detail),
  };
}

/** @param {unknown} fields */
export function isDefault(fields) {
  const f = sanitize(fields);
  return Object.keys(DEFAULTS).every((k) => f[k] === DEFAULTS[k]);
}

/** @returns {Fields|null} saved fields, or null when nothing usable is saved. */
export function loadInputs(/** @type {any} */ storage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.v !== 1) return null;
    return sanitize(data.fields);
  } catch {
    return null;
  }
}

/** @returns {boolean} true when the fields were written. Saving the defaults removes the entry instead. */
export function saveInputs(/** @type {any} */ storage, /** @type {unknown} */ fields) {
  try {
    if (!storage) return false;
    if (isDefault(fields)) { storage.removeItem(STORAGE_KEY); return true; }
    storage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, fields: sanitize(fields) }));
    return true;
  } catch {
    return false;
  }
}

export function clearInputs(/** @type {any} */ storage) {
  try { storage?.removeItem(STORAGE_KEY); return true; } catch { return false; }
}

/** The storage object, or null when the browser blocks it. */
export function getStorage() {
  try {
    const s = window.localStorage;
    const k = "__tyn_probe__";
    s.setItem(k, "1"); s.removeItem(k);
    return s;
  } catch {
    return null;
  }
}
