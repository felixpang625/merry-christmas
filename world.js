/* Pixel world. Native resolution, integer scale, no anti-aliasing. */
(function (global) {
  const WIDTH = 192;
  const HEIGHT = 144;

  const PALETTE = [
    "#0a1526",
    "#122a40",
    "#cfe3ea",
    "#8fb0c0",
    "#14342a",
    "#1f5a44",
    "#b4582f",
    "#8f2b26",
    "#c4483a",
    "#f7efe0",
    "#f2c879",
    "#c99a4a",
    "#e8b892",
    "#c98f68",
    "#5a3a28",
    "#17120f",
    "#2a2a33",
    "#6b4a32",
    "#4a3224",
  ];

  const C = {
    NIGHT: 0,
    NIGHT2: 1,
    SNOW: 2,
    SNOWSH: 3,
    PINE: 4,
    PINEL: 5,
    EMBER: 6,
    RED: 7,
    REDL: 8,
    CREAM: 9,
    GOLD: 10,
    GOLDD: 11,
    SKIN: 12,
    SKIN2: 13,
    HAIRW: 14,
    HAIRB: 15,
    GLASS: 16,
    WOOD: 17,
    WOODD: 18,
  };

  const CHAR = {
    ".": -1,
    n: C.NIGHT,
    N: C.NIGHT2,
    s: C.SNOW,
    h: C.SNOWSH,
    p: C.PINE,
    P: C.PINEL,
    e: C.EMBER,
    r: C.RED,
    R: C.REDL,
    c: C.CREAM,
    g: C.GOLD,
    G: C.GOLDD,
    k: C.SKIN,
    K: C.SKIN2,
    w: C.HAIRW,
    b: C.HAIRB,
    d: C.GLASS,
    o: C.WOOD,
    O: C.WOODD,
  };

  function parseSprite(rows) {
    const h = rows.length;
    const w = rows[0].length;
    const data = new Int8Array(w * h);
    for (let y = 0; y < h; y++) {
      if (rows[y].length !== w) {
        throw new Error("sprite row width mismatch");
      }
      for (let x = 0; x < w; x++) {
        const mapped = CHAR[rows[y][x]];
        data[y * w + x] = mapped === undefined ? -1 : mapped;
      }
    }
    return { w, h, data };
  }

  const HER = [
    parseSprite([
      "....................",
      "........cccc........",
      ".......cRRRRc.......",
      "......cRRRRRRc......",
      "......cRRrrRRc......",
      ".....ccwwwwwwcc.....",
      "....cwwwwwwwwwwc....",
      "...wwwwwwwwwwwwww...",
      "...wwwwwwwwwwwwww...",
      "...wwwwwwwwwwwwwwk..",
      "...wwwwwwwwwwwwwkk..",
      "....wwwwwwwwwwwwk...",
      "....wwwwwwwwwwww....",
      ".....wwwwwwwwww.....",
      ".....wwwwwwwwww.....",
      "......wwwwwwww......",
      "......wwwwwwww......",
      ".....ccwwwwwwcc.....",
      "....cRRwwwwwwRRc....",
      "...cRRRwwwwwwRRRc...",
      "...cRRrwwwwwwrRRc...",
      "...cRrrwwwwwwrrRc...",
      "...cRrrwwwwwwrrRck..",
      "...crrrrwwwwrrrrc.k.",
      "..crrrrrrwwrrrrrrc..",
      "..crrrrrrrrrrrrrrc..",
      ".crrrrrrrrrrrrrrrrc.",
      ".crrrrrrrrrrrrrrrrc.",
      "crrrrrrrrrrrrrrrrrrc",
      "cccccccccccccccccccc",
      "cccccccccccccccccccc",
      ".bbbb........bbbb...",
      ".bbbb........bbbb...",
      "..bb..........bb....",
    ]),
    parseSprite([
      "....................",
      "........cccc........",
      ".......cRRRRc.......",
      "......cRRRRRRc......",
      "......cRRrrRRc......",
      ".....ccwwwwwwcc.....",
      "....cwwwwwwwwwwc....",
      "...wwwwwwwwwwwwww...",
      "...wwwwwwwwwwwwww...",
      "...wwwwwwwwwwwwwwk..",
      "...wwwwwwwwwwwwwkk..",
      "....wwwwwwwwwwwwk...",
      "....wwwwwwwwwwww....",
      ".....wwwwwwwwww.....",
      ".....wwwwwwwwww.....",
      "......wwwwwwww......",
      "......wwwwwwww......",
      ".....ccwwwwwwcc.....",
      "....cRRwwwwwwRRc....",
      "...cRRRwwwwwwRRRc...",
      "...cRRrwwwwwwrRRc...",
      "...cRrrwwwwwwrrRc...",
      "...cRrrwwwwwwrrRck..",
      "...crrrrwwwwrrrrc.k.",
      "..crrrrrrwwrrrrrrc..",
      ".crrrrrrrrrrrrrrrrc.",
      ".crrrrrrrrrrrrrrrrc.",
      "crrrrrrrrrrrrrrrrrrc",
      "crrrrrrrrrrrrrrrrrrc",
      "cccccccccccccccccccc",
      ".cccccccccccccccccc.",
      ".bbbb........bbbb...",
      ".bbbb........bbbb...",
      "..bb..........bb....",
    ]),
  ];

  const HIM = [
    parseSprite([
      "......................",
      ".........ccccc........",
      "........cRRRRRc.......",
      ".......cRRRRRRRc......",
      "......cRRRRRRRRRc.....",
      ".....cRRRRRRRRRRRcc...",
      "......cRRRRRRRRc.ccc..",
      ".......ccbbbbbbcc.....",
      "......ddbbbbbbbbdd....",
      "......dkddkbbbbbbd....",
      "......dkkddbbbbbd.....",
      ".......kKbbbbbbd......",
      "......ccccccccccc.....",
      ".....cRRRRRRRRRRRc....",
      "....cRRRRRRRRRRRRRc...",
      "....cRRrrrrrrrRRRRc...",
      "...k.crrrrrrrrrrrrc...",
      "..kk.crrrrrrrrrrrrc...",
      "...k.crrrrrrrrrrrrc...",
      ".....crrrrrrrrrrrrc...",
      ".....cbbbbbbbbbbbbc...",
      ".....cbbbbGGbbbbbbc...",
      ".....crrrrrrrrrrrrc...",
      "......crrrrrrrrrrc....",
      "......crrr....rrrc....",
      "......crrr....rrrc....",
      "......crrr....rrrc....",
      "......cbbb....bbbc....",
      "......cbbb....bbbc....",
      "......dbbb....bbbd....",
      ".......ddd....ddd.....",
      "......................",
    ]),
    parseSprite([
      "......................",
      ".........ccccc........",
      "........cRRRRRc.......",
      ".......cRRRRRRRc......",
      "......cRRRRRRRRRc.....",
      ".....cRRRRRRRRRRRc....",
      "......cRRRRRRRRc.cccc.",
      ".......ccbbbbbbcc.....",
      "......ddbbbbbbbbdd....",
      "......dkddkbbbbbbd....",
      "......dkkddbbbbbd.....",
      ".......kKbbbbbbd......",
      "......ccccccccccc.....",
      ".....cRRRRRRRRRRRc....",
      "....cRRRRRRRRRRRRRc...",
      "....cRRrrrrrrrRRRRc...",
      "...k.crrrrrrrrrrrrc...",
      "..kk.crrrrrrrrrrrrc...",
      "...k.crrrrrrrrrrrrc...",
      ".....crrrrrrrrrrrrc...",
      ".....cbbbbbbbbbbbbc...",
      ".....cbbbbGGbbbbbbc...",
      ".....crrrrrrrrrrrrc...",
      "......crrrrrrrrrrc....",
      "......crrr....rrrc....",
      "......crrr....rrrc....",
      "......crrr....rrrc....",
      "......cbbb....bbbc....",
      "......cbbb....bbbc....",
      "......dbbb....bbbd....",
      ".......ddd....ddd.....",
      "......................",
    ]),
  ];

  const SMOKE = [
    [
      "...hh.....",
      "..hsssh...",
      ".hsssssh..",
      ".sssssssh.",
      "..hssssh..",
      "...hsssh..",
      "....hssh..",
      ".....hh...",
      "....hh....",
      "...hh.....",
      "..hh......",
      ".hh.......",
    ],
    [
      "....hh....",
      "...hsssh..",
      "..hsssssh.",
      ".hssssssh.",
      "..hssssh..",
      "...hsssh..",
      "....hssh..",
      ".....hh...",
      "....hh....",
      "...hh.....",
      "..hh......",
      ".hh.......",
    ],
  ];

  const STAR = [
    "...g...",
    "..gGg..",
    "gggGggg",
    ".gGGGg.",
    "..g.g..",
    ".g...g.",
  ];

  const STARS = [
    [8, 10], [22, 6], [36, 14], [51, 4], [70, 9], [88, 5], [110, 12],
    [128, 7], [146, 15], [164, 6], [180, 11], [14, 24], [42, 20],
    [96, 18], [154, 22], [176, 28], [6, 36], [186, 34], [30, 32],
    [120, 26], [60, 16], [140, 30], [18, 16], [102, 8], [172, 18],
    [4, 18], [190, 8], [84, 22], [48, 28], [160, 36], [26, 8], [118, 4],
  ];

  const SNOW = new Int16Array(48 * 2);
  for (let i = 0; i < 48; i++) {
    SNOW[i * 2] = (i * 37 + 11) % WIDTH;
    SNOW[i * 2 + 1] = (i * 19 + 5) % 88;
  }

  const ISLAND_BLOBS = [
    [96, 108, 86, 18], [50, 110, 34, 13], [144, 112, 34, 12],
    [72, 100, 28, 9], [122, 102, 26, 9], [96, 116, 68, 9],
    [28, 116, 14, 7], [166, 118, 14, 6], [110, 96, 20, 6],
  ];

  function idx(x, y) {
    return y * WIDTH + x;
  }

  function pset(buf, x, y, c) {
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return;
    buf[idx(x, y)] = c;
  }

  function fillRect(buf, x, y, w, h, c) {
    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) pset(buf, x + xx, y + yy, c);
    }
  }

  function fillEllipse(buf, cx, cy, rx, ry, c) {
    const rx2 = rx * rx;
    const ry2 = ry * ry;
    const lim = rx2 * ry2;
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) {
        if (x * x * ry2 + y * y * rx2 <= lim) pset(buf, cx + x, cy + y, c);
      }
    }
  }

  function fillPoly(buf, pts, c) {
    let miny = pts[0][1];
    let maxy = pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (pts[i][1] < miny) miny = pts[i][1];
      if (pts[i][1] > maxy) maxy = pts[i][1];
    }
    miny = Math.floor(miny);
    maxy = Math.ceil(maxy);
    const n = pts.length;
    for (let y = miny; y <= maxy; y++) {
      const xs = [];
      for (let i = 0; i < n; i++) {
        const x1 = pts[i][0];
        const y1 = pts[i][1];
        const x2 = pts[(i + 1) % n][0];
        const y2 = pts[(i + 1) % n][1];
        if (y1 === y2) continue;
        const ymin = y1 < y2 ? y1 : y2;
        const ymax = y1 < y2 ? y2 : y1;
        if (y < ymin || y > ymax) continue;
        if (y === ymax && y !== maxy) continue;
        xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length - 1; i += 2) {
        let x0 = Math.round(xs[i]);
        let x1 = Math.round(xs[i + 1]);
        if (x1 < x0) {
          const t = x0;
          x0 = x1;
          x1 = t;
        }
        for (let x = x0; x <= x1; x++) pset(buf, x, y, c);
      }
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      pset(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  function blit(buf, sprite, x, y) {
    for (let yy = 0; yy < sprite.h; yy++) {
      for (let xx = 0; xx < sprite.w; xx++) {
        const c = sprite.data[yy * sprite.w + xx];
        if (c >= 0) pset(buf, x + xx, y + yy, c);
      }
    }
  }

  function blitRows(buf, rows, x, y) {
    for (let yy = 0; yy < rows.length; yy++) {
      for (let xx = 0; xx < rows[yy].length; xx++) {
        const mapped = CHAR[rows[yy][xx]];
        if (mapped >= 0) pset(buf, x + xx, y + yy, mapped);
      }
    }
  }

  function layoutFor(mode) {
    if (mode === "landscape") {
      return {
        cabin: { x: 0, y: 0 },
        tree: { x: 68, y: 4 },
        her: { x: 72, y: 80 },
        him: { x: 92, y: 78 },
        gift: { x: 138, y: 100 },
        envelope: { x: 158, y: 110 },
        moon: { x: 48, y: 8 },
        door: { x: 12, y: 86, w: 7, h: 16 },
      };
    }
    return {
      cabin: { x: 0, y: 0 },
      tree: { x: 66, y: 4 },
      her: { x: 70, y: 80 },
      him: { x: 90, y: 78 },
      gift: { x: 136, y: 100 },
      envelope: { x: 156, y: 110 },
      moon: { x: 46, y: 8 },
      door: { x: 12, y: 86, w: 7, h: 16 },
    };
  }

  function treeOrnaments(L) {
    const cx = L.tree.x + 22;
    return [
      [cx - 11, L.tree.y + 32],
      [cx + 9, L.tree.y + 40],
      [cx - 7, L.tree.y + 50],
    ];
  }

  function hitboxes(mode) {
    const L = layoutFor(mode);
    const ornaments = treeOrnaments(L);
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
        x: ornaments[0][0] - 2,
        y: ornaments[0][1] - 2,
        w: 8,
        h: 8,
        action: "ornament",
        index: 0,
      },
      {
        id: "ornament-1",
        label: "2026",
        name: "Tree ornament 2, open 2026 note",
        x: ornaments[1][0] - 2,
        y: ornaments[1][1] - 2,
        w: 8,
        h: 8,
        action: "ornament",
        index: 1,
      },
      {
        id: "ornament-2",
        label: "2026",
        name: "Tree ornament 3, open 2026 note",
        x: ornaments[2][0] - 2,
        y: ornaments[2][1] - 2,
        w: 8,
        h: 8,
        action: "ornament",
        index: 2,
      },
      {
        id: "envelope",
        label: "Giving",
        name: "Envelope, open Giving",
        x: L.envelope.x,
        y: L.envelope.y,
        w: 18,
        h: 13,
        action: "giving",
      },
      {
        id: "us",
        label: "Us",
        name: "The two of us, since 25 December 2023",
        x: L.her.x,
        y: L.her.y,
        w: L.him.x + 22 - L.her.x,
        h: 36,
        action: "whisper",
      },
    ];
  }

  function drawSky(buf, frame, reduced) {
    buf.fill(C.NIGHT);
    for (let i = 0; i < STARS.length; i++) {
      const twinkle = !reduced && ((frame + i) & 8) === 0 && i % 5 === 0;
      pset(buf, STARS[i][0], STARS[i][1], twinkle ? C.GOLD : C.CREAM);
    }
  }

  function drawMoon(buf, x, y) {
    fillEllipse(buf, x + 6, y + 6, 6, 6, C.GOLD);
    fillEllipse(buf, x + 9, y + 5, 5, 5, C.NIGHT);
    pset(buf, x + 3, y + 4, C.GOLDD);
    pset(buf, x + 4, y + 8, C.GOLDD);
    pset(buf, x + 2, y + 6, C.GOLD);
  }

  function drawSnowfall(buf, frame, reduced) {
    if (reduced) return;
    const drift = frame & 1;
    for (let i = 0; i < 48; i++) {
      const x = (SNOW[i * 2] + drift) % WIDTH;
      const y = (SNOW[i * 2 + 1] + ((frame >> 1) + i) % 88) % 88;
      pset(buf, x, y, i % 3 === 0 ? C.SNOWSH : C.SNOW);
    }
  }

  function inIsland(x, y) {
    for (let i = 0; i < ISLAND_BLOBS.length; i++) {
      const cx = ISLAND_BLOBS[i][0];
      const cy = ISLAND_BLOBS[i][1];
      const rx = ISLAND_BLOBS[i][2];
      const ry = ISLAND_BLOBS[i][3];
      if ((x - cx) * (x - cx) * ry * ry + (y - cy) * (y - cy) * rx * rx <= rx * rx * ry * ry) {
        return true;
      }
    }
    return false;
  }

  function drawIsland(buf) {
    const mask = new Uint8Array(WIDTH * HEIGHT);
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        if (inIsland(x, y)) mask[idx(x, y)] = 1;
      }
    }
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        if (!mask[idx(x, y)]) continue;
        let depth = 0;
        for (let d = 1; d < 8; d++) {
          if (y + d >= HEIGHT || !mask[idx(x, y + d)]) break;
          depth += 1;
        }
        if (depth <= 1) pset(buf, x, y, C.WOODD);
        else if (depth <= 5) pset(buf, x, y, (x + y) % 5 ? C.WOOD : C.WOODD);
        else if (depth === 6) pset(buf, x, y, C.SNOWSH);
        else {
          const edgeL = x === 0 || !mask[idx(x - 1, y)];
          const edgeR = x === WIDTH - 1 || !mask[idx(x + 1, y)];
          if (edgeL) pset(buf, x, y, C.CREAM);
          else if (edgeR) pset(buf, x, y, C.SNOWSH);
          else pset(buf, x, y, C.SNOW);
        }
      }
    }
    fillEllipse(buf, 64, 104, 16, 4, C.CREAM);
    fillEllipse(buf, 130, 110, 14, 4, C.CREAM);
    fillEllipse(buf, 100, 100, 12, 3, C.CREAM);
  }

  function drawCabin(buf, frame, reduced) {
    // Walls first, then a closed roof mass so the two faces meet the eaves.
    fillPoly(buf, [[8, 78], [24, 86], [24, 104], [8, 96]], C.WOODD);
    fillPoly(buf, [[24, 86], [56, 70], [56, 88], [24, 104]], C.WOOD);
    fillPoly(buf, [[8, 78], [24, 86], [16, 68]], C.WOODD);
    line(buf, 24, 78, 24, 104, C.HAIRB);
    line(buf, 8, 96, 24, 104, C.HAIRB);
    line(buf, 24, 104, 56, 88, C.WOODD);

    fillPoly(buf, [[4, 76], [16, 64], [32, 50], [48, 58], [62, 70], [46, 86], [22, 86]], C.SNOW);
    fillPoly(buf, [[16, 64], [32, 50], [32, 74], [22, 86], [4, 76]], C.CREAM);
    fillPoly(buf, [[32, 50], [48, 58], [62, 70], [46, 86], [32, 74]], C.SNOW);
    fillPoly(buf, [[48, 58], [62, 70], [60, 74], [46, 86]], C.SNOWSH);
    fillPoly(buf, [[22, 86], [32, 74], [46, 86], [32, 90]], C.SNOW);
    line(buf, 4, 76, 22, 86, C.CREAM);
    line(buf, 22, 86, 46, 86, C.SNOW);
    line(buf, 46, 86, 62, 70, C.SNOWSH);
    line(buf, 16, 64, 32, 50, C.CREAM);
    line(buf, 32, 50, 48, 58, C.SNOW);
    line(buf, 32, 50, 32, 74, C.SNOWSH);

    fillRect(buf, 14, 70, 5, 5, C.WOOD);
    fillRect(buf, 15, 71, 3, 3, C.GOLD);
    pset(buf, 16, 72, C.EMBER);

    fillRect(buf, 12, 86, 7, 16, C.EMBER);
    fillRect(buf, 13, 87, 5, 14, C.GOLD);
    pset(buf, 17, 95, C.WOODD);
    pset(buf, 11, 101, C.GOLDD);
    pset(buf, 19, 102, C.GOLDD);

    fillRect(buf, 30, 86, 7, 7, C.WOODD);
    fillRect(buf, 31, 87, 5, 5, C.GOLD);
    pset(buf, 32, 88, C.EMBER);
    pset(buf, 34, 89, C.CREAM);
    fillRect(buf, 42, 80, 7, 7, C.WOODD);
    fillRect(buf, 43, 81, 5, 5, C.GOLD);
    pset(buf, 44, 82, C.EMBER);
    pset(buf, 46, 83, C.CREAM);

    fillRect(buf, 16, 46, 6, 12, C.WOODD);
    fillRect(buf, 15, 45, 8, 2, C.WOOD);
    fillRect(buf, 17, 48, 2, 8, C.WOOD);
    blitRows(buf, SMOKE[reduced ? 0 : (frame >> 1) & 1], 12, 32);
    fillEllipse(buf, 32, 106, 24, 3, C.SNOWSH);
  }

  function drawTree(buf, L, frame, reduced) {
    const x = L.tree.x;
    const y = L.tree.y;
    const cx = x + 22;
    fillRect(buf, cx - 2, y + 62, 5, 12, C.WOODD);
    fillRect(buf, cx - 1, y + 62, 2, 12, C.WOOD);

    const clusters = [
      [cx, y + 14, 6, 6],
      [cx - 4, y + 20, 6, 5],
      [cx + 5, y + 21, 6, 5],
      [cx, y + 24, 11, 7],
      [cx - 8, y + 30, 7, 6],
      [cx + 8, y + 31, 7, 6],
      [cx, y + 34, 13, 7],
      [cx - 11, y + 40, 8, 6],
      [cx + 11, y + 41, 8, 6],
      [cx - 2, y + 44, 14, 8],
      [cx - 13, y + 50, 8, 6],
      [cx + 13, y + 51, 8, 6],
      [cx - 5, y + 54, 13, 7],
      [cx + 6, y + 55, 12, 6],
      [cx, y + 58, 10, 5],
    ];
    for (let i = 0; i < clusters.length; i++) {
      const bx = clusters[i][0];
      const by = clusters[i][1];
      const rx = clusters[i][2];
      const ry = clusters[i][3];
      const rx2 = rx * rx;
      const ry2 = ry * ry;
      const lim = rx2 * ry2;
      for (let yy = -ry; yy <= ry; yy++) {
        for (let xx = -rx; xx <= rx; xx++) {
          const d = xx * xx * ry2 + yy * yy * rx2;
          if (d > lim) continue;
          const px = bx + xx;
          const py = by + yy;
          if (d > lim * 0.7 && ((px * 3 + py * 5) % 4) === 0) continue;
          let col = C.PINE;
          if (xx < -Math.floor(rx / 3)) col = C.PINEL;
          else if (xx > Math.floor(rx / 3)) col = C.PINE;
          else col = yy < -1 ? C.PINEL : C.PINE;
          pset(buf, px, py, col);
        }
      }
    }

    blitRows(buf, STAR, cx - 3, y + 1);

    const lights = [
      [cx - 3, y + 18], [cx + 4, y + 20], [cx - 7, y + 27], [cx + 7, y + 29],
      [cx - 10, y + 37], [cx + 9, y + 39], [cx - 6, y + 46], [cx + 6, y + 48],
      [cx + 1, y + 33], [cx - 2, y + 42], [cx - 12, y + 48], [cx + 12, y + 46],
      [cx - 8, y + 54], [cx + 8, y + 55],
    ];
    for (let i = 0; i < lights.length; i++) {
      const on = reduced || ((frame + i) & 2) === 0;
      pset(buf, lights[i][0], lights[i][1], on ? C.GOLD : C.GOLDD);
      pset(buf, lights[i][0] + 1, lights[i][1], on ? C.CREAM : C.GOLD);
      pset(buf, lights[i][0], lights[i][1] + 1, C.GOLDD);
    }

    const ornaments = treeOrnaments(L);
    const cols = [C.RED, C.REDL, C.RED];
    for (let i = 0; i < ornaments.length; i++) {
      fillRect(buf, ornaments[i][0], ornaments[i][1], 3, 3, cols[i]);
      pset(buf, ornaments[i][0] + 1, ornaments[i][1], C.REDL);
      pset(buf, ornaments[i][0] + 1, ornaments[i][1] - 1, C.GOLDD);
    }
  }

  function drawGift(buf, x, y) {
    fillPoly(buf, [[x + 2, y + 6], [x + 10, y + 2], [x + 18, y + 6], [x + 10, y + 10]], C.GOLDD);
    fillPoly(buf, [[x + 2, y + 6], [x + 10, y + 10], [x + 10, y + 18], [x + 2, y + 14]], C.WOODD);
    fillPoly(buf, [[x + 10, y + 10], [x + 18, y + 6], [x + 18, y + 14], [x + 10, y + 18]], C.WOOD);
    line(buf, x + 10, y + 3, x + 10, y + 17, C.RED);
    line(buf, x + 11, y + 3, x + 11, y + 17, C.REDL);
    line(buf, x + 4, y + 8, x + 16, y + 8, C.RED);
    fillRect(buf, x + 8, y + 1, 5, 3, C.REDL);
    pset(buf, x + 7, y + 2, C.RED);
    pset(buf, x + 13, y + 2, C.RED);
  }

  function drawEnvelope(buf, x, y) {
    fillPoly(buf, [[x, y + 4], [x + 9, y], [x + 18, y + 4], [x + 9, y + 8]], C.CREAM);
    fillPoly(buf, [[x, y + 4], [x + 9, y + 8], [x + 9, y + 13], [x, y + 9]], C.SNOW);
    fillPoly(buf, [[x + 9, y + 8], [x + 18, y + 4], [x + 18, y + 9], [x + 9, y + 13]], C.SNOWSH);
    line(buf, x + 1, y + 4, x + 9, y + 8, C.SNOWSH);
    line(buf, x + 17, y + 4, x + 9, y + 8, C.GOLDD);
  }

  function bobFor(frame, offset) {
    const t = (frame + offset) % 8;
    if (t < 2) return 0;
    if (t < 4) return 1;
    if (t < 6) return 2;
    return 1;
  }

  function drawPair(buf, L, frame, reduced) {
    const herBob = reduced ? 0 : bobFor(frame, 0);
    const himBob = reduced ? 0 : bobFor(frame, 4);
    const hem = reduced ? 0 : ((frame + 3) >> 1) & 1;
    const pom = reduced ? 0 : (frame >> 1) & 1;
    fillEllipse(buf, L.her.x + 12, L.her.y + 36, 11, 3, C.SNOWSH);
    fillEllipse(buf, L.him.x + 12, L.him.y + 36, 12, 3, C.SNOWSH);
    blit(buf, HER[hem], L.her.x, L.her.y + herBob);
    blit(buf, HIM[pom], L.him.x, L.him.y + himBob);
    const handY = L.her.y + 22 + ((herBob + himBob) >> 1);
    const handX = L.her.x + 19;
    pset(buf, handX, handY, C.SKIN);
    pset(buf, handX + 1, handY, C.SKIN2);
    pset(buf, handX + 2, handY, C.SKIN);
    pset(buf, handX + 1, handY + 1, C.SKIN2);
  }

  function drawWorld(buf, mode, frame, reduced) {
    const L = layoutFor(mode);
    drawSky(buf, frame, reduced);
    drawMoon(buf, L.moon.x, L.moon.y);
    drawSnowfall(buf, frame, reduced);
    drawIsland(buf);
    drawCabin(buf, frame, reduced);
    drawTree(buf, L, frame, reduced);
    drawGift(buf, L.gift.x, L.gift.y);
    drawEnvelope(buf, L.envelope.x, L.envelope.y);
    drawPair(buf, L, frame, reduced);
  }

  const RGB = PALETTE.map((hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ]);

  function paint(ctx, buf, image) {
    const data = image.data;
    for (let i = 0, p = 0; i < buf.length; i++, p += 4) {
      const rgb = RGB[buf[i]];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }

  function createRenderer(canvas) {
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.imageSmoothingEnabled = false;
    const buf = new Uint8Array(WIDTH * HEIGHT);
    const image = ctx.createImageData(WIDTH, HEIGHT);
    return {
      draw(mode, frame, reduced) {
        drawWorld(buf, mode, frame, reduced);
        paint(ctx, buf, image);
      },
      ctx,
    };
  }

  global.World = {
    WIDTH,
    HEIGHT,
    PALETTE,
    layoutFor,
    hitboxes,
    createRenderer,
  };
})(window);
