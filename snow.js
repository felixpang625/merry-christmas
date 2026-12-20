/* pixelfx weather snow, overlaid on the full world. */
import {
  createFrame,
  clearFrame,
  createFx,
  composite,
} from "./vendor/pixelfx/core/index.js";
import * as snow from "./vendor/pixelfx/fx/weather/snow.js";

const WIDTH = 384;
const HEIGHT = 209;

const frame = createFrame(WIDTH, HEIGHT);
const fx = createFx(snow, {
  x: 192,
  y: 199,
  palette: ["#0a1526", "#122a40", "#8fb0c0", "#8fb0c0", "#c5d4dc", "#e7eef2", "#f7efe0", "#f7efe0"],
});
const overlay = new Uint8ClampedArray(WIDTH * HEIGHT * 4);

let lastTs = 0;

function paint(ctx, reduced, ts) {
  if (reduced) {
    lastTs = 0;
  } else {
    if (!lastTs) lastTs = ts || performance.now();
    const now = ts || performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    fx.update(dt);
  }

  clearFrame(frame);
  fx.draw(frame);
  composite(frame, overlay, null);

  const imageData = ctx.getImageData(0, 0, WIDTH, HEIGHT);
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
}

window.MerrySnow = {
  paint,
  ready: true,
};
window.dispatchEvent(new Event("merry-snow-ready"));
