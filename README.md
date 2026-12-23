# Thank-You Notes (Gift 10)

![Thank-You Notes preview](og/og.png)

Pick who the note is for (ten relationships), a tone, the kind of gift and, if you like, the occasion, and get a thank-you note that sounds like you. Add a name, what the gift was and one detail of your own, edit the note in place, then copy or share it. Free, MIT licensed, provided as-is.

Part of the Playing Santa: Gifts Unwrapped series. Find every gift at the [Gifting Apps Hub](https://playing-santa-hub.vercel.app/).

Try it: [Thank-You Notes](https://gift-10-thank-you-notes.vercel.app/)

**Your inputs stay on this device, in your browser, and are never sent anywhere.** The app remembers what you last typed (relationship, tone, gift type, occasion, names, gift and detail) so it is there next time, and one button, **Clear saved inputs**, removes it. The note itself is never saved. No accounts, ads, tracking or network calls; the app works offline after the first visit.

## How to use

1. Under **Who is it for?**, choose Grandparent, Parent, Sister, Brother, In-laws, Aunt or uncle, Friend, Colleague, Boss, or Teacher or mentor.
2. Under **What tone?**, choose **Warm** (a short heartfelt note), **Short and simple** (three or four lines) or **Playful** (light and a little funny).
3. Under **What kind of gift was it?**, pick the closest match: a thoughtful gift, gift card or money, something handmade or homemade, an experience or tickets, clothing or an accessory, a book, food or drink, or your time, help or hospitality.
4. Optional: under **What was the occasion?**, pick Birthday, Holiday or Christmas, Hanukkah, Kwanzaa, Diwali or Festival of Lights, Wedding, Graduation, New baby, Anniversary, Housewarming or Just because. Choose the event the gift was for; the extra line is written to fit whoever gave the gift. **None** leaves the occasion out.
5. Type **Their name** and **Your name**. If you leave a name blank, the note shows [Name] or [Your name] so you can see what is left to fill in.
6. Optional: in **What was it?** write the gift in a few words, such as "the blue scarf". In **One detail, in your own words**, write one specific sentence, such as how you used the gift. A real detail is what makes the note sound like you.
7. Read **Your note**. Press **Write another version** for a different wording. Changing the fields updates the note at once.
8. Click into the note to edit it. Once you have edited it, changing the fields no longer changes your text. **Reset to generated note** brings the generated note back, and **Write another version** asks before it replaces your edits.
9. Press **Copy note** and paste it into a card, a message or an email. **Share note** opens the share sheet on a phone or tablet (text only), and copies the note on a computer. If your browser blocks copying, the note appears in a box, already selected, to copy by hand.
10. Your inputs are remembered on this device for next time. **Clear saved inputs** removes them and resets the form. The note itself is never saved.
11. To install the app, use your browser's Install or Add to Home Screen option.

## Stack

Next.js (static export), React and TypeScript from the series template, with the shared Playing Santa tokens and footer. No backend, no database, no third-party scripts, no API keys. The notes come from a small engine (`lib/engine.mjs`) that assembles a salutation, an opener, an optional occasion line, a line for the gift type, a line for the relationship, a closing and a sign-off from the wording in `lib/content.mjs`. The same input and version number always give the same note, and no random numbers are used. Your last inputs are saved in `localStorage` (one key, `thank-you-notes.inputs.v1`, written by `lib/saved.mjs`) and can be cleared with one button. A web app manifest (`public/manifest.webmanifest`) makes the app installable, and a service worker (`public/sw.js`) keeps the page for offline use. Motion uses transform and opacity only and is off under reduced motion. The envelope is original inline SVG.

## Run it

```
npm install
npm run dev -- -p 9010        # then open http://localhost:9010
npm run build                 # static export to out/
cd out && python3 -m http.server 9010   # serve the built site, then open http://localhost:9010
npm test                      # note engine and wording tests (node:test, Node 20+)
npm run lint
npm run check                 # repo check: LICENSE, README, disclaimer, no third-party scripts, key scan
node scripts/audit.mjs        # wording audit over every relationship, tone, gift type, occasion and version
npm run browser-check         # optional: drives headless Chrome against out/ (run npm run build first)
node scripts/spot-check.mjs   # prints 10 sample notes
node scripts/spot-check-occasions.mjs   # prints 24 notes for event occasions across the relationships
node scripts/spot-check-fixes.mjs   # prints 21 notes for the cases fixed after review
node scripts/spot-check-ab.mjs   # prints 18 notes for short notes with love twice, warm friend closings and playful colleague notes
```

## Files

- `lib/content.mjs` all note wording as plain data; `lib/engine.mjs` the pure note engine (no DOM)
- `lib/saved.mjs` saving and clearing the last inputs (pure, safe when storage is blocked)
- `components/NoteMaker.tsx` the form, the editable note, copy and share; `components/Envelope.tsx` the art; `components/RegisterSW.tsx` and `public/sw.js` offline support
- `public/manifest.webmanifest` and `public/icons/` the install icons (192 and 512 px, plain and maskable)
- `lib/series-config.*`, `app/tokens/`, `scripts/check-repo.mjs` come from the Next.js template (do not edit)
- `og/og.png` original Open Graph image (1200 x 630); its OG tags point at https://gift-10-thank-you-notes.vercel.app/

## Attributions

All graphics (envelope, Open Graph image) are original inline SVG; no third-party fonts, images or code. System fonts only.

## License

MIT, see `LICENSE`. Hosting: Vercel (`*.vercel.app`); `vercel.json` sets a Content-Security-Policy limited to self (inline scripts are allowed because Next.js emits them).
