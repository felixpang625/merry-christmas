# A Little Christmas

A small interactive Christmas card — one snowy scene, five ornaments, a gift under the tree, and a wish on the star.

No build step, no dependencies, no tracking. It's plain HTML, CSS and JavaScript.

## The flow

1. **Come in** — the scene fades up and a music-box lullaby starts (synthesised in the browser, so there are no audio files).
2. **Five ornaments** — tap each one to light it and open a short note. They stay lit.
3. **The gift** — unlocks once all five are lit. Opening it reveals a letter that types itself out; tap the letter to read it all at once.
4. **The star** — wakes after the letter is read. Making a wish brings out the aurora and a few shooting stars.

Snow respects `prefers-reduced-motion`, everything is keyboard-navigable, and there's a sound toggle top-right.

## Make it yours

Everything personal lives at the top of `app.js`, in the `CONFIG` block:

```js
her: "you",       // her name
from: "Felix",    // signature
ornaments: [...], // the five notes: title, text, icon, tone, photo
letter: {...},    // salutation, body paragraphs, sign-off
wish: {...},      // the line after the wish
```

You can also personalise without editing anything by adding `?to=Name` to the URL — the header and the letter salutation pick it up:

```
https://your-site.example/?to=Chloe
```

### Photos

Drop an image into `assets/` and point at it from one of the ornaments:

```js
{
  icon: "heart",
  tone: "berry",
  title: "The way you laugh",
  text: "...",
  photo: "assets/us.jpg",
  caption: "that weekend in December"
}
```

It renders as a polaroid inside the note. If the file is missing, the figure simply doesn't appear.

### Icons and tones

`icon`: `heart`, `snowflake`, `star`, `moon`, `sparkle`
`tone`: `berry`, `pearl`, `gold`, `ice`, `rose`

## Running it locally

Any static server works:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

Opening `index.html` directly from disk works too, except the font loading is nicer over HTTP.

## Deploying

It's a static site — drop the folder anywhere:

- **Netlify** — <https://app.netlify.com/drop>, drag the folder in. Instant URL.
- **GitHub Pages** — public repos only on the free plan. Settings → Pages → deploy from `main` / root. Add `?to=Name` to the URL when you share it.
- **Vercel / Cloudflare Pages** — point at the repo, no build command, output directory `/`.

## Files

```
index.html      markup and inline SVG (cottage, ground, forest)
styles.css      palette, layout, motion
app.js          CONFIG, interactions, snow, music
assets/tree.svg the tree illustration (self-contained)
```
