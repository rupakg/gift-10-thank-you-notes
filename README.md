# Thank-You Notes (Gift 10)

![Thank-You Notes preview](og/og.png)

Pick who the note is for, a tone and the kind of gift you received, and get a thank-you note that sounds like you. Add a name, what the gift was and one detail of your own, copy the note, and send it. Free, MIT licensed, provided as-is.

Part of the Playing Santa: Gifts Unwrapped series. Find every gift at the [Gifting Apps Hub](https://playing-santa-hub.vercel.app/).

Try it: [Thank-You Notes](https://gift-10-thank-you-notes.vercel.app/)

**Your inputs stay on this device, in your browser, and are never sent anywhere.** The app remembers what you last typed (relationship, tone, gift type, occasion, names, gift and detail) so it is there next time, and one button, **Clear saved inputs**, removes it. The note itself is never saved. No accounts, ads, tracking or network calls; the app works offline after the first visit.

## How to use

1. Under **Who is it for?**, choose Grandparent, Aunt or uncle, Parent, Friend, Colleague, or Teacher or mentor.
2. Under **What tone?**, choose **Warm** (a short heartfelt note), **Short and simple** (three or four lines) or **Playful** (light and a little funny).
3. Under **What kind of gift was it?**, pick the closest match: a thoughtful gift, gift card or money, something handmade or homemade, an experience or tickets, clothing or an accessory, a book, food or drink, or your time, help or hospitality.
4. Type **Their name** and **Your name**. If you leave a name blank, the note shows [Name] or [Your name] so you can see what is left to fill in.
5. Optional: in **What was it?** write the gift in a few words, such as "the blue scarf". In **One detail, in your own words**, write one specific sentence, such as how you used the gift. A real detail is what makes the note sound like you.
6. Read **Your note**. Press **Write another version** for a different wording; every change you make to the fields updates the note at once.
7. Press **Copy note** and paste it into a card, a message or an email. If your browser blocks copying, the note appears in a box, already selected, to copy by hand.
8. Read it aloud once and change anything that does not sound like you.

## Stack

Next.js (static export), React and TypeScript from the series template, with the shared Playing Santa tokens and footer. No backend, no database, no third-party scripts, no API keys. The notes come from a small engine (`lib/engine.mjs`) that assembles a salutation, an opener, a line for the gift type, a line for the relationship, a closing and a sign-off from the wording in `lib/content.mjs`. The same input and version number always give the same note, and no random numbers are used. A service worker (`public/sw.js`) keeps the page for offline use. Motion uses transform and opacity only and is off under reduced motion. The envelope is original inline SVG.

## Run it

```
npm install
npm run dev -- -p 9010        # then open http://localhost:9010
npm run build                 # static export to out/
cd out && python3 -m http.server 9010   # serve the built site, then open http://localhost:9010
npm test                      # note engine and wording tests (node:test, Node 20+)
npm run lint
npm run check                 # repo check: LICENSE, README, disclaimer, no third-party scripts, key scan
node scripts/audit.mjs        # wording audit over every combination and version
node scripts/spot-check.mjs   # prints 10 sample notes
```

## Files

- `lib/content.mjs` all note wording as plain data; `lib/engine.mjs` the pure note engine (no DOM)
- `components/NoteMaker.tsx` the form and the note; `components/Envelope.tsx` the art; `components/RegisterSW.tsx` and `public/sw.js` offline support
- `lib/series-config.*`, `app/tokens/`, `scripts/check-repo.mjs` come from the Next.js template (do not edit)
- `og/og.png` original Open Graph image (1200 x 630); its OG tags point at https://gift-10-thank-you-notes.vercel.app/

## Attributions

All graphics (envelope, Open Graph image) are original inline SVG; no third-party fonts, images or code. System fonts only.

## License

MIT, see `LICENSE`. Hosting: Vercel (`*.vercel.app`); `vercel.json` sets a Content-Security-Policy limited to self (inline scripts are allowed because Next.js emits them).
