/* pixelfx star-iris, played when entering or leaving the cabin. */
import {
  createFrame,
  clearFrame,
  createFx,
  composite,
} from "./vendor/pixelfx/core/index.js";
import * as starIris from "./vendor/pixelfx/fx/transitions/star-iris.js";
import { setScreen } from "./vendor/pixelfx/fx/transitions/_lib.js";

const CLOSE = 0.98;

let frame = null;
let overlay = null;
let fx = null;
let lastTs = 0;
let playing = false;
let covered = false;
let onCovered = null;
let onDone = null;

function ensure(width, height) {
  if (frame && frame.w === width && frame.h === height) return;
  setScreen(width, height);
  frame = createFrame(width, height);
  overlay = new Uint8ClampedArray(width * height * 4);
}

function centerFocus(width, height) {
  if (fx) fx.options.focus = [Math.round(width / 2), Math.round(height / 2)];
}

function play(opts) {
  playing = true;
  covered = false;
  lastTs = 0;
  onCovered = opts.onCovered || null;
  onDone = opts.onDone || null;
  ensure(opts.width, opts.height);
  fx = createFx(starIris, {
    x: 0,
    y: 0,
    focus: [Math.round(opts.width / 2), Math.round(opts.height / 2)],
  });
}

function step(ts) {
  if (!playing || !fx) return;
  if (!lastTs) lastTs = ts || performance.now();
  const now = ts || performance.now();
  const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
  lastTs = now;
  fx.update(dt);
  if (!covered && fx.t >= CLOSE) {
    covered = true;
    if (onCovered) onCovered();
  }
}

function paint(ctx) {
  if (!playing || !fx || !frame) return;
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  ensure(width, height);
  centerFocus(width, height);

  clearFrame(frame);
  fx.draw(frame);
  composite(frame, overlay, null);

  const imageData = ctx.getImageData(0, 0, width, height);
  const pixels = imageData.data;
  for (let i = 0; i < overlay.length; i += 4) {
    const a = overlay[i + 3];
    if (!a) continue;
    if (a === 255) {
      pixels[i] = overlay[i];
      pixels[i + 1] = overlay[i + 1];
      pixels[i + 2] = overlay[i + 2];
    } else {
      const k = a / 255;
      pixels[i] = Math.round(overlay[i] * k + pixels[i] * (1 - k));
      pixels[i + 1] = Math.round(overlay[i + 1] * k + pixels[i + 1] * (1 - k));
      pixels[i + 2] = Math.round(overlay[i + 2] * k + pixels[i + 2] * (1 - k));
    }
  }
  ctx.putImageData(imageData, 0, 0);

  if (fx.done()) {
    playing = false;
    fx = null;
    const done = onDone;
    onCovered = null;
    onDone = null;
    if (done) done();
  }
}

window.MerryIris = {
  play,
  step,
  paint,
  get playing() {
    return playing;
  },
  ready: true,
};
window.dispatchEvent(new Event("merry-iris-ready"));
