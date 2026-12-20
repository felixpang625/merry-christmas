# Checkpoint A playbook

## Frame

Definition of done (falsifiable). A static server of this repo is checkpoint A complete only if all of these hold:

1. `GET /`, `/styles.css`, `/app.js`, `/content.js`, `/world.js` return 200. The browser console shows zero errors and zero 404s.
2. The landing canvas draws a night island with cabin, pine, two characters, gift, and envelope. The canvas backing store is the world size. CSS size is an integer multiple. `image-rendering` is `pixelated`.
3. Four labelled hotspot buttons (door, three ornaments as one group of three, envelope, characters) plus Years and Giving nav are present on first load. Each opens its surface. Nothing is gated.
4. Years shows four year objects and four cards. Giving shows two envelopes. Every personal line is a `[TODO: ...]` placeholder.
5. Escape closes a room and returns focus to the trigger. Rooms are `role="dialog"` with a focus trap.
6. At 390x844 and 1440x900 the star, cabin door, envelope, and characters stay fully on screen.
7. `?debug=1` outlines every hitbox and prints world and canvas scale.
8. `prefers-reduced-motion: reduce` draws one static frame. Rooms stay reachable.
9. Sound starts off. No autoplay. No backend, analytics, cookies, or third-party scripts except Google Fonts.

Scope. Replace the painterly card with a pixel-world skeleton. About eight source files. One session. Stop for review. Checkpoint B is out of scope.

Rigor. High. The old site is replaced in place. The gift is private and mobile-first. Gates are a static QA script, a real browser at two sizes, debug hitboxes, and reduced motion. Architect arena skipped: the brief already fixes composition, palette, rooms, and the content model.

## Units, riskiest first

1. Capture the old-site baseline and run the new QA script against it (expect fail).
2. `content.js` placeholders and `world.js` palette, buffer, integer scale.
3. Draw the world. Confirm crisp pixels at 390 and 1440.
4. Hitboxes in world coordinates, transparent buttons, `?debug=1`.
5. Years and Giving rooms, ornament notes, whisper, Escape, focus trap.
6. Reduced motion, sound stub, README.
7. Full predicate check on the real page. Stop.

No fan-out. `index.html`, `styles.css`, `app.js`, `world.js`, and `content.js` share one layout contract.
