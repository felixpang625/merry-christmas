/* Pixel world. Plate + sprites, integer scale, no anti-aliasing. */
(function (global) {
  const WIDTH = 384;
  const HEIGHT = 209;

  const PALETTE = [
    "#0a1526",
    "#122a40",
    "#e7eef2",
    "#c5d4dc",
    "#14342a",
    "#1f5a44",
    "#6b4a32",
    "#4a3224",
    "#8f2b26",
    "#c4483a",
    "#f7efe0",
    "#f2c879",
    "#c99a4a",
    "#e8b892",
    "#5a3a28",
    "#3a241c",
    "#b4582f",
    "#8fb0c0",
  ];

  const SMOKE_FRAMES = 8;
  const SMOKE_W = 40;
  const SMOKE_H = 48;
  const SMOKE_X = 81;
  const SMOKE_Y = 0;

  const CHAR_PALETTE = [
    "#3a241c",
    "#f7efe0",
    "#8f2b26",
    "#c4483a",
    "#e8b892",
    "#c98f68",
    "#5a3a28",
    "#4a3224",
    "#f2c879",
    "#c99a4a",
    "#122a40",
    "#e7eef2",
    "#b4582f",
    "#6b4a32",
  ];

  function layoutFor(mode) {
    if (mode === "landscape") {
      return {
        her: { x: 150, y: 132 },
        him: { x: 188, y: 130 },
        door: { x: 66, y: 100, w: 16, h: 28 },
        envelope: { x: 268, y: 162, w: 18, h: 20 },
        ornaments: [
          [164, 97],
          [183, 84],
          [205, 50],
        ],
      };
    }
    return {
      her: { x: 148, y: 132 },
      him: { x: 186, y: 130 },
      door: { x: 66, y: 100, w: 16, h: 28 },
      envelope: { x: 268, y: 162, w: 18, h: 20 },
      ornaments: [
        [164, 97],
        [183, 84],
        [205, 50],
      ],
    };
  }

  function hitboxes(mode) {
    const L = layoutFor(mode);
    return [
      {
        id: "door",
        label: "Years",
        name: "Cabin door, open Years",
        x: L.door.x,
        y: L.door.y,
        w: L.door.w,
        h: L.door.h,
        action: "years",
      },
      {
        id: "ornament-0",
        label: "2026",
        name: "Tree ornament 1, open 2026 note",
        x: L.ornaments[0][0] - 4,
        y: L.ornaments[0][1] - 4,
        w: 10,
        h: 10,
        action: "ornament",
        index: 0,
      },
      {
        id: "ornament-1",
        label: "2026",
        name: "Tree ornament 2, open 2026 note",
        x: L.ornaments[1][0] - 4,
        y: L.ornaments[1][1] - 4,
        w: 10,
        h: 10,
        action: "ornament",
        index: 1,
      },
      {
        id: "ornament-2",
        label: "2026",
        name: "Tree ornament 3, open 2026 note",
        x: L.ornaments[2][0] - 4,
        y: L.ornaments[2][1] - 4,
        w: 10,
        h: 10,
        action: "ornament",
        index: 2,
      },
      {
        id: "envelope",
        label: "Giving",
        name: "Envelope, open Giving",
        x: L.envelope.x,
        y: L.envelope.y,
        w: L.envelope.w,
        h: L.envelope.h,
        action: "giving",
      },
      {
        id: "us",
        label: "Us",
        name: "The two of us, since 25 December 2023",
        x: L.her.x,
        y: L.her.y,
        w: L.him.x + 40 - L.her.x,
        h: 64,
        action: "whisper",
      },
    ];
  }

  function loadImage(src) {
    const img = new Image();
    img.src = src;
    return img;
  }

  function createRenderer(canvas) {
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.imageSmoothingEnabled = false;
    const plate = loadImage("assets/plate.png?v=c4");
    const smoke = loadImage("assets/smoke.png");
    const her = loadImage("assets/her.png");
    const him = loadImage("assets/him.png");
    const listeners = [];

    function ready() {
      return (
        plate.complete &&
        smoke.complete &&
        her.complete &&
        him.complete &&
        plate.naturalWidth > 0 &&
        smoke.naturalWidth > 0
      );
    }

    function notify() {
      if (!ready()) return;
      listeners.forEach((fn) => fn());
    }

    plate.addEventListener("load", notify);
    smoke.addEventListener("load", notify);
    her.addEventListener("load", notify);
    him.addEventListener("load", notify);

    return {
      draw(mode, frame, reduced) {
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = PALETTE[0];
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        if (plate.complete && plate.naturalWidth) {
          ctx.drawImage(plate, 0, 0, WIDTH, HEIGHT);
        }
        if (smoke.complete && smoke.naturalWidth) {
          const index = reduced ? 0 : ((frame % SMOKE_FRAMES) + SMOKE_FRAMES) % SMOKE_FRAMES;
          ctx.drawImage(
            smoke,
            index * SMOKE_W,
            0,
            SMOKE_W,
            SMOKE_H,
            SMOKE_X,
            SMOKE_Y,
            SMOKE_W,
            SMOKE_H
          );
        }
        const L = layoutFor(mode);
        if (her.complete && her.naturalWidth) ctx.drawImage(her, L.her.x, L.her.y);
        if (him.complete && him.naturalWidth) ctx.drawImage(him, L.him.x, L.him.y);
        if (global.MerrySnow) {
          global.MerrySnow.paint(ctx, reduced, global.performance.now());
        }
      },
      onReady(fn) {
        listeners.push(fn);
        if (ready()) fn();
      },
      sprites: { her, him },
      ctx,
    };
  }

  global.World = {
    WIDTH,
    HEIGHT,
    PALETTE,
    CHAR_PALETTE,
    SPRITE_W: 40,
    SPRITE_H: 64,
    SMOKE_FRAMES,
    SMOKE_W,
    SMOKE_H,
    SMOKE_X,
    SMOKE_Y,
    layoutFor,
    hitboxes,
    createRenderer,
  };
})(window);
