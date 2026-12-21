/* pixelfx campfire, clipped into the cabin hearth. */
import {
  createFrame,
  clearFrame,
  createFx,
} from "./vendor/pixelfx/core/index.js";
import * as campfire from "./vendor/pixelfx/fx/fire/campfire.js";

const WIDTH = 320;
const HEIGHT = 190;
const OPEN_X0 = 130;
const OPEN_X1 = 189;
const OPEN_Y0 = 104;
const OPEN_Y1 = 145;

const frame = createFrame(WIDTH, HEIGHT);
const fx = createFx(campfire, {
  x: 158,
  y: 135,
  height: 20,
  logs: false,
  smoke: false,
  light: 0.7,
});

let lastTs = 0;
let frozen = false;

function inOpening(x, y) {
  return x >= OPEN_X0 && x <= OPEN_X1 && y >= OPEN_Y0 && y <= OPEN_Y1;
}

function paint(ctx, reduced, ts) {
  if (reduced) {
    if (!frozen) {
      fx.update(0.45);
      frozen = true;
    }
    lastTs = 0;
  } else {
    frozen = false;
    if (!lastTs) lastTs = ts || performance.now();
    const now = ts || performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    fx.update(dt);
  }

  clearFrame(frame);
  fx.draw(frame);

  const imageData = ctx.getImageData(0, 0, WIDTH, HEIGHT);
  const pixels = imageData.data;
  const color = frame.color;
  const light = frame.light;

  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const i = y * WIDTH + x;
      const j = i * 4;
      const l = light[i] & 0xffffff;
      if (l) {
        pixels[j] = Math.min(255, pixels[j] + (l & 255));
        pixels[j + 1] = Math.min(255, pixels[j + 1] + ((l >>> 8) & 255));
        pixels[j + 2] = Math.min(255, pixels[j + 2] + ((l >>> 16) & 255));
      }
      if (!inOpening(x, y)) continue;
      const c = color[i];
      const a = c >>> 24;
      if (!a) continue;
      if (a === 255) {
        pixels[j] = c & 255;
        pixels[j + 1] = (c >>> 8) & 255;
        pixels[j + 2] = (c >>> 16) & 255;
      } else {
        const k = a / 255;
        pixels[j] = Math.round((c & 255) * k + pixels[j] * (1 - k));
        pixels[j + 1] = Math.round(((c >>> 8) & 255) * k + pixels[j + 1] * (1 - k));
        pixels[j + 2] = Math.round(((c >>> 16) & 255) * k + pixels[j + 2] * (1 - k));
      }
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

window.MerryFire = {
  paint,
  ready: true,
};
window.dispatchEvent(new Event("merry-fire-ready"));
