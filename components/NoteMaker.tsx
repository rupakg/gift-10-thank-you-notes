"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { loadInputs, saveInputs, clearInputs, getStorage, isDefault, DEFAULTS } from "../lib/saved.mjs";
import { compose, wordCount, LIMITS, RELATIONSHIPS, TONES, GIFT_TYPES, OCCASIONS } from "../lib/engine.mjs";

type Fields = { rel: string; tone: string; type: string; occasion: string; name: string; you: string; thing: string; detail: string };

const START: Fields = { ...DEFAULTS };

function Chips({ legend, name, options, value, onChange }: {
  legend: string; name: string; value: string; onChange: (v: string) => void;
  options: { id: string; label: string; hint?: string }[];
}) {
  return (
    <fieldset className="field chips">
      <legend>{legend}</legend>
      <div className="chip-row">
        {options.map((o) => (
          <label key={o.id} className="chip">
            <input type="radio" className="visually-hidden" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function NoteMaker() {
  const [f, setF] = useState<Fields>(START);
  const [seed, setSeed] = useState(0);
  const [status, setStatus] = useState("");
  const [fallback, setFallback] = useState(false);
  // The edited text, or null while the note is still the generated one. Fields never overwrite it.
  const [draft, setDraft] = useState<string | null>(null);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  // Saved inputs: restored once on load, then written after every change. "ready" stops the first render from wiping them.
  const [ready, setReady] = useState(false);
  const [canSave, setCanSave] = useState(true);
  const [restored, setRestored] = useState(false);
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const set = (k: keyof Fields) => (v: string) => { setF((p) => ({ ...p, [k]: v })); setStatus(""); setFallback(false); setConfirmReplace(false); };

  useEffect(() => {
    const storage = getStorage();
    setCanSave(storage !== null);
    const saved = loadInputs(storage);
    if (saved) { setF(saved); setRestored(true); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const storage = getStorage();
    setCanSave(storage !== null && saveInputs(storage, f));
  }, [f, ready]);

  function clearSaved() {
    clearInputs(getStorage());
    setF({ ...DEFAULTS });
    setDraft(null); setConfirmReplace(false); setSeed(0); setFallback(false); setRestored(false);
    setStatus("Saved inputs cleared and the form reset.");
  }

  const note = useMemo(() => compose(f, seed), [f, seed]);
  const nameExample = (RELATIONSHIPS.find((r) => r.id === f.rel) as { nameExample?: string } | undefined)?.nameExample ?? "Grandma Rosa";
  const tone = TONES.find((t) => t.id === f.tone);
  const dirty = draft !== null && draft !== note.text;
  const text = draft ?? note.text;

  // Grow the text box to fit the note (no inner scrollbar).
  useEffect(() => {
    const el = editor.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [text]);

  function another() {
    if (dirty && !confirmReplace) { setConfirmReplace(true); return; }
    setDraft(null); setConfirmReplace(false); setSeed((s) => s + 1); setStatus(""); setFallback(false);
  }
  function reset() { setDraft(null); setConfirmReplace(false); setStatus("Back to the generated note."); setFallback(false); }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Note copied. Paste it into a card, a message or an email.");
      setFallback(false);
    } catch {
      setFallback(true);
      setStatus("Your browser blocked copying. The note is selected below; copy it by hand.");
      setTimeout(() => { fallbackRef.current?.focus(); fallbackRef.current?.select(); }, 0);
    }
  }

  // Phones and tablets get the share sheet (text only; a url can make some sheets drop the text).
  // Desktop share sheets are unreliable with text, so the note is copied to paste instead.
  async function share() {
    const touch = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "A thank-you note", text });
        setStatus("Shared.");
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") { setStatus("Sharing canceled."); return; }
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setFallback(false);
      setStatus("Note copied. Paste it into a message, an email or a card.");
    } catch {
      setFallback(true);
      setStatus("Your browser blocked copying. The note is selected below; copy it by hand.");
      setTimeout(() => { fallbackRef.current?.focus(); fallbackRef.current?.select(); }, 0);
    }
  }

  return (
    <div className="maker">
      <div className="bezel">
        <form className="card form" onSubmit={(e) => e.preventDefault()} aria-labelledby="form-title">
          <h2 id="form-title">Tell us about the gift</h2>
          <Chips legend="Who is it for?" name="rel" options={RELATIONSHIPS} value={f.rel} onChange={set("rel")} />
          <Chips legend="What tone?" name="tone" options={TONES} value={f.tone} onChange={set("tone")} />
          <div className="field">
            <label htmlFor="type">What kind of gift was it?</label>
            <select id="type" value={f.type} onChange={(e) => set("type")(e.target.value)}>
              {GIFT_TYPES.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="occasion">What was the occasion? <span className="opt">(optional)</span></label>
            <select id="occasion" aria-describedby="occasion-help" value={f.occasion} onChange={(e) => set("occasion")(e.target.value)}>
              {OCCASIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
            <p id="occasion-help" className="help">Choose the event the gift was for. The extra line is written so it fits whoever gave the gift, whether or not they were there.</p>
          </div>
          <div className="pair">
            <div className="field">
              <label htmlFor="name">Their name</label>
              <input id="name" type="text" autoComplete="off" maxLength={LIMITS.name} placeholder={nameExample} value={f.name} onChange={(e) => set("name")(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="you">Your name</label>
              <input id="you" type="text" autoComplete="off" maxLength={LIMITS.name} placeholder="Maya" value={f.you} onChange={(e) => set("you")(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="thing">What was it? <span className="opt">(optional)</span></label>
            <input id="thing" type="text" autoComplete="off" maxLength={LIMITS.thing} placeholder="the blue scarf" value={f.thing} onChange={(e) => set("thing")(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="detail">One detail, in your own words <span className="opt">(optional)</span></label>
            <textarea id="detail" rows={3} maxLength={LIMITS.detail} aria-describedby="detail-help" placeholder="I wore it to the party and three people asked where you bought it." value={f.detail} onChange={(e) => set("detail")(e.target.value)} />
            <p id="detail-help" className="help">A specific detail is what makes a note sound like you. {Array.from(f.detail).length} of {LIMITS.detail} characters.</p>
          </div>
        </form>
      </div>

      <aside className="saved-panel" aria-label="Saved inputs">
        <div className="saved-bar">
          <p className="help" id="saved-note">
            {canSave
              ? <>Your inputs stay on this device, in this browser, so they are here next time. They are never sent anywhere. {restored && "Restored from your last visit. "}</>
              : <>Saving is turned off in this browser (private mode, for example), so your inputs will be gone when you close the page. They are never sent anywhere.</>}
          </p>
          <button type="button" className="btn btn--ghost btn--small" onClick={clearSaved} aria-describedby="saved-note">Clear saved inputs</button>
        </div>
      </aside>

      <section className="bezel" aria-labelledby="note-title">
        <div className="card note-card">
          <div className="note-head">
            <h2 id="note-title">Your note</h2>
            <p className="meta">{tone?.label} &middot; {wordCount(text)} words &middot; {dirty ? "edited" : `version ${seed + 1}`}</p>
          </div>
          <div className="letter-wrap fx-fade-rise" key={seed}>
            <label htmlFor="note-text" className="visually-hidden">Your note. You can edit it here.</label>
            <textarea id="note-text" ref={editor} className="letter" spellCheck rows={8} value={text} onChange={(e) => { setDraft(e.target.value); setConfirmReplace(false); setStatus(""); setFallback(false); }} />
          </div>
          {dirty && (
            <div className="edited" role="group" aria-label="You edited this note">
              <p className="help">You edited this note. Changing the fields above will not change it, and Copy uses your text.</p>
              <button type="button" className="btn btn--ghost btn--small" onClick={reset}>Reset to generated note</button>
            </div>
          )}
          {confirmReplace && (
            <div className="edited" role="alertdialog" aria-label="Replace your edits?">
              <p className="help"><strong>Replace your edits with a new version?</strong> Your changes will be lost.</p>
              <div className="actions">
                <button type="button" className="btn btn--small" onClick={another}>Replace my edits</button>
                <button type="button" className="btn btn--ghost btn--small" onClick={() => setConfirmReplace(false)}>Keep my edits</button>
              </div>
            </div>
          )}
          {note.hasPlaceholder && !dirty && <p className="help">Text in [brackets] is a field you left blank. Fill in the names above before you send it.</p>}
          <div className="actions">
            <button type="button" className="btn" onClick={copy}>Copy note</button>
            <button type="button" className="btn btn--ghost" onClick={share}>Share note</button>
            <button type="button" className="btn btn--ghost" onClick={another}>Write another version</button>
          </div>
          <p className="status" role="status" aria-live="polite">{status}</p>
          {fallback && <textarea ref={fallbackRef} className="fallback" readOnly rows={8} aria-label="Note text to copy" value={text} />}
          <p className="help">Your note is never saved or sent anywhere. Edit it right in the box, and read it aloud once.</p>
        </div>
      </section>
    </div>
  );
}
