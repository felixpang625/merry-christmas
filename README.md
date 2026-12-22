# Fourth Christmas

A private, single-page Christmas keepsake. It covers four Christmases together, starting 25 December 2023.

The site is static HTML, CSS, and JavaScript. There is no build step.

## Run it locally

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

Click the cabin door to enter the cabin. A star iris closes on the outdoor scene and opens on the room. The bookshelf holds 2023–2026. Click a year to open that Christmas in the same letter popup as the envelope. The 2026 page asks if she would like to spend Christmas together, with Yes and No boxes, then a Save button. That answer is shared across devices. The arrow on the right opens Nicole's page for that year, where she can add a photo, remove it, click Add text to type on the page, then save. Those saves are shared, so the same notes and photos show up on every device. Use the left door or Escape to go back out; the same iris plays in reverse. If the scene is larger than the screen, drag to pan.

Click the envelope to open the letter. The X on the letter, or on a year popup, returns to the scene.

Click the two of them to start a short conversation. Each click shows the next speech bubble above the speaker. A fourth click closes it. Escape also closes the bubble.

Sound stays off until Sound on is pressed. That loops the Christmas track.

Add `?debug=1` to outline every hotspot and print the world and canvas scale.

## Edit the keepsake

All personal copy lives in `content.js`. Open that file and replace every `[TODO: ...]` string.

Fields you will edit:

- `herName` and `myName`
- `years[]` memory, gift, reaction, place, and photo alt text
- `ornaments[]` titles and notes. Keep exactly three.
- `envelopes[]` labels and letter bodies
- `avatar` notes, if you want a written record of the character anchors

`firstChristmas` and `unlockDate` are already set. Change `unlockDate` only if the large envelope should open at a different instant. Keep the `+08:00` offset.

## Add photos

1. Put a JPEG or PNG in `assets/photos/`.
2. Set that year's `photo` field, for example `"assets/photos/2023.jpg"`.
3. Set `photoAlt` to a short description of the picture.

Leave `photo` as `""` until the file is in place. If the file is missing, the year card shows a drawn fallback.

## Deploy

This folder can go to GitHub Pages as-is.

1. Push `main` to `github.com/felixpang625/merry-christmas`.
2. In the repo settings, open Pages.
3. Deploy from `main` and the `/` root.

No build command is required. `.nojekyll` is already in the repo.

## Files

```
index.html          page structure
styles.css          night page and paper rooms
app.js              hotspots, rooms, envelopes, accessibility
world.js            pixel world, palette, hitboxes
assets/interior.png cabin interior plate
assets/letter.png    letter popup frame
assets/speech.png    speech bubble for the outdoor conversation
assets/speech-left.png  mirrored speech bubble for the left speaker
snow.js             pixelfx weather snow overlaid on the world
fire.js             pixelfx campfire clipped into the cabin hearth
iris.js             pixelfx star-iris when entering or leaving the cabin
content.js          names, years, notes, letters
assets/photos/      year photos
vendor/pixelfx/     vendored pixelfx core, snow, campfire, and star-iris
```
