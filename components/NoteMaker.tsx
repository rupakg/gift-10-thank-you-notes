"use client";

import { useMemo, useRef, useState } from "react";
import { compose, wordCount, LIMITS, RELATIONSHIPS, TONES, GIFT_TYPES } from "../lib/engine.mjs";

type Fields = { rel: string; tone: string; type: string; name: string; you: string; thing: string; detail: string };

const START: Fields = { rel: "friend", tone: "warm", type: "item", name: "", you: "", thing: "", detail: "" };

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
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const set = (k: keyof Fields) => (v: string) => { setF((p) => ({ ...p, [k]: v })); setStatus(""); setFallback(false); };

  const note = useMemo(() => compose(f, seed), [f, seed]);
  const tone = TONES.find((t) => t.id === f.tone);

  async function copy() {
    try {
      await navigator.clipboard.writeText(note.text);
      setStatus("Note copied. Paste it into a card, a message or an email.");
      setFallback(false);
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
          <div className="pair">
            <div className="field">
              <label htmlFor="name">Their name</label>
              <input id="name" type="text" autoComplete="off" maxLength={LIMITS.name} placeholder="Grandma Rosa" value={f.name} onChange={(e) => set("name")(e.target.value)} />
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

      <section className="bezel" aria-labelledby="note-title">
        <div className="card note-card">
          <div className="note-head">
            <h2 id="note-title">Your note</h2>
            <p className="meta">{tone?.label} &middot; {wordCount(note.text)} words &middot; version {seed + 1}</p>
          </div>
          <div className="letter fx-fade-rise" key={seed}>
            {note.paragraphs.map((p, i) => <p key={i} className={i === 0 ? "salutation" : i === note.paragraphs.length - 1 ? "signoff" : undefined}>{p}</p>)}
          </div>
          {note.hasPlaceholder && <p className="help">Text in [brackets] is a field you left blank. Fill in the names above before you send it.</p>}
          <div className="actions">
            <button type="button" className="btn" onClick={copy}>Copy note</button>
            <button type="button" className="btn btn--ghost" onClick={() => { setSeed((s) => s + 1); setStatus(""); setFallback(false); }}>Write another version</button>
          </div>
          <p className="status" role="status" aria-live="polite">{status}</p>
          {fallback && <textarea ref={fallbackRef} className="fallback" readOnly rows={8} aria-label="Note text to copy" value={note.text} />}
          <p className="help">Nothing you type leaves your browser. Read the note aloud once and change anything that does not sound like you.</p>
        </div>
      </section>
    </div>
  );
}
