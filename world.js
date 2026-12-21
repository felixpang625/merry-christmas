/* Pixel world. Plate + sprites, integer scale, no anti-aliasing. */
(function (global) {
  const WIDTH = 384;
  const HEIGHT = 209;
  const INSIDE_WIDTH = 320;
  const INSIDE_HEIGHT = 190;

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
      };
    }
    return {
      her: { x: 148, y: 132 },
      him: { x: 186, y: 130 },
      door: { x: 66, y: 100, w: 16, h: 28 },
      envelope: { x: 268, y: 162, w: 18, h: 20 },
    };
  }

  function insideHitboxes() {
    return [
      {
        id: "exit",
        label: "Out",
        name: "Cabin door, go back outside",
        x: 41,
        y: 40,
        w: 29,
        h: 40,
        action: "leave",
      },
      {
        id: "book-2023",
        label: "2023",
        name: "2023 book, open that Christmas",
        x: 247,
        y: 53,
        w: 72,
        h: 24,
        action: "year",
        index: 0,
      },
      {
        id: "book-2024",
        label: "2024",
        name: "2024 book, open that Christmas",
        x: 247,
        y: 79,
        w: 72,
        h: 21,
        action: "year",
        index: 1,
      },
      {
        id: "book-2025",
        label: "2025",
        name: "2025 book, open that Christmas",
        x: 247,
        y: 102,
        w: 72,
        h: 24,
        action: "year",
        index: 2,
      },
      {
        id: "book-2026",
        label: "2026",
        name: "2026 book, open that Christmas",
        x: 247,
        y: 128,
        w: 72,
        h: 28,
        action: "year",
        index: 3,
      },
    ];
  }

  function hitboxes(mode, place) {
    if (place === "inside") return insideHitboxes();
    const L = layoutFor(mode);
    return [
      {
        id: "door",
        label: "In",
        name: "Cabin door, enter the cabin",
        x: L.door.x,
        y: L.door.y,
        w: L.door.w,
        h: L.door.h,
        action: "enter",
      },
      {
        id: "envelope",
        label: "Letter",
        name: "Envelope, open the letter",
        x: L.envelope.x,
        y: L.envelope.y,
        w: L.envelope.w,
        h: L.envelope.h,
        action: "giving",
      },
      {
        id: "us",
        label: "Us",
        name: "The two of us, start a conversation",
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
    const interior = loadImage("assets/interior.png?v=c12");
    const smoke = loadImage("assets/smoke.png");
    const her = loadImage("assets/her.png");
    const him = loadImage("assets/him.png");
    const listeners = [];

    function ready() {
      return (
        plate.complete &&
        interior.complete &&
        smoke.complete &&
        her.complete &&
        him.complete &&
        plate.naturalWidth > 0 &&
        interior.naturalWidth > 0 &&
        smoke.naturalWidth > 0
      );
    }

    function notify() {
      if (!ready()) return;
      listeners.forEach((fn) => fn());
    }

    plate.addEventListener("load", notify);
    interior.addEventListener("load", notify);
    smoke.addEventListener("load", notify);
    her.addEventListener("load", notify);
    him.addEventListener("load", notify);

    return {
      draw(mode, frame, reduced, place) {
        ctx.imageSmoothingEnabled = false;
        if (place === "inside") {
          ctx.fillStyle = "#1e1323";
          ctx.fillRect(0, 0, INSIDE_WIDTH, INSIDE_HEIGHT);
          if (interior.complete && interior.naturalWidth) {
            ctx.drawImage(interior, 0, 0, INSIDE_WIDTH, INSIDE_HEIGHT);
          }
          if (global.MerryFire) {
            global.MerryFire.paint(ctx, reduced, global.performance.now());
          }
          if (global.MerryIris) {
            global.MerryIris.paint(ctx, reduced, global.performance.now());
          }
          return;
        }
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
        if (global.MerryIris) {
          global.MerryIris.paint(ctx, reduced, global.performance.now());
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
    INSIDE_WIDTH,
    INSIDE_HEIGHT,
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
