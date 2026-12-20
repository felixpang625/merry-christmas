/* ============================================================
   A little Christmas — interactions
   ------------------------------------------------------------
   EDIT ME: everything personal lives in CONFIG below.
   - her / from      → names (or share the link with ?to=Name)
   - ornaments[]     → the five notes (title, text, icon, colour)
   - letter          → the letter under the tree
   - wish            → the line after the wish
   Photos: drop a file in assets/ and set photo: "assets/your.jpg"
   ============================================================ */

const CONFIG = {
  her: "you",
  from: "Felix",
  brand: "Christmas, for you",
  noteSign: "— always, F.",

  ornaments: [
    {
      icon: "heart",
      tone: "berry",
      title: "The way you laugh",
      text: "You have this laugh that arrives a second before the joke lands — like you've already decided the world is funny. It's the sound I look for in a room.",
      photo: null,
      caption: ""
    },
    {
      icon: "snowflake",
      tone: "pearl",
      title: "The way you listen",
      text: "You listen with your whole face. People end up telling you things they didn't plan to, and you keep them safe. I notice it every single time.",
      photo: null,
      caption: ""
    },
    {
      icon: "star",
      tone: "gold",
      title: "Ordinary days",
      text: "Groceries. Bad television. Waiting for a bus in the cold. You make the in-between parts of life feel like the good part.",
      photo: null,
      caption: ""
    },
    {
      icon: "moon",
      tone: "ice",
      title: "The late ones",
      text: "The 1am conversations, when the day has finally gone quiet and we say the things we actually mean. Those are my favourite hours of the year.",
      photo: null,
      caption: ""
    },
    {
      icon: "sparkle",
      tone: "rose",
      title: "The way you take care",
      text: "You remember the small things — the drink order, the bad week, the thing I mentioned exactly once. Being looked after by you is a very specific kind of luck.",
      photo: null,
      caption: ""
    }
  ],

  letter: {
    eyebrow: "something under the tree",
    salutation: "My dearest,",
    body: [
      "I kept trying to write this in a card and it kept feeling too small. So I made you a little corner of the internet instead — a tree, some snow, and five things I don't say out loud often enough.",
      "Every ornament up there is a reason. Not the big, obvious ones. The small ones. The way you go quiet when you're concentrating. The way you send me something you saw and thought I'd like. The way a Tuesday stops being ordinary when you're in it.",
      "This year had a lot of noise in it. You were the part that felt like quiet.",
      "Thank you for being the warmest thing in my year. Whatever next year turns out to be, I hope it has you in it."
    ],
    sign: "Merry Christmas.\n— Felix"
  },

  wish: {
    title: "Wish made.",
    text: "I already know what I wished for. It's you, obviously — same as every year."
  },

  hints: {
    start: "Five ornaments. Take your time.",
    progress: (n, total) => `${n} of ${total} lit`,
    gift: "One more thing, under the tree.",
    star: "The star's awake. Make a wish.",
    done: "Merry Christmas ♡"
  }
};

/* ============================================================
   Everything below is machinery.
   ============================================================ */

(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  /* ---------- personalisation ---------- */

  const params = new URLSearchParams(location.search);
  const toName = (params.get("to") || "").trim();
  if (toName) {
    CONFIG.her = toName;
    CONFIG.letter.salutation = `My dearest ${toName},`;
  }
  CONFIG.brand = toName ? `For ${toName}` : "Christmas, for you";

  const icons = {
    heart: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.4S3.6 15.3 3.6 9.9A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8.4 2.3c0 5.4-8.4 10.5-8.4 10.5Z"/></svg>`,
    snowflake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17"/><path d="M12 6.4 9.4 4.2M12 6.4l2.6-2.2M12 17.6l-2.6 2.2M12 17.6l2.6 2.2M6.4 9.9 3.4 9.3M6.4 14.1l-3 .6M17.6 9.9l3-.6M17.6 14.1l3 .6"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6l2.8 6 6.6.7-4.9 4.4 1.3 6.5L12 16.9l-5.8 3.3 1.3-6.5-4.9-4.4 6.6-.7z"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.4 15.2A8.8 8.8 0 0 1 9.1 3.7a9 9 0 1 0 11.3 11.5Z"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.4l1.8 5.5 5.5 1.8-5.5 1.8L12 17l-1.8-5.5L4.7 9.7l5.5-1.8z"/><path d="M18.6 15.4l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" opacity=".8"/></svg>`
  };

  const tones = {
    berry: { c1: "#ef8a72", c2: "#c8503f", c3: "#7d2a1d", ink: "rgba(255,243,236,.94)", glow: "rgba(240,120,90,.45)" },
    pearl: { c1: "#fffdf6", c2: "#eee2cb", c3: "#bfae8b", ink: "#6b5636", glow: "rgba(255,246,220,.4)" },
    gold: { c1: "#ffe8b4", c2: "#e8b95f", c3: "#a9762a", ink: "#5a3a12", glow: "rgba(255,205,110,.5)" },
    ice: { c1: "#e4f4fa", c2: "#a9cfdd", c3: "#5d8fa3", ink: "#274a58", glow: "rgba(160,215,235,.42)" },
    rose: { c1: "#f0c3ce", c2: "#c47f93", c3: "#7d4257", ink: "rgba(255,244,246,.94)", glow: "rgba(215,140,165,.42)" }
  };

  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

  /* ---------- dom refs ---------- */

  const body = document.body;
  const scene = $("#scene");
  const treeWrap = $("#treeWrap");
  const ornamentLayer = $("#ornaments");
  const starBtn = $("#star");
  const giftBtn = $("#gift");
  const hintLabel = $("#hintLabel");
  const dotsEl = $("#dots");
  const toastEl = $("#toast");
  const scrim = $("#scrim");
  const note = $("#note");
  const noteClose = $("#noteClose");
  const noteScroll = $("#noteScroll");
  const noteMotif = $("#noteMotif");
  const noteIndex = $("#noteIndex");
  const noteTitle = $("#noteTitle");
  const noteText = $("#noteText");
  const noteFigure = $("#noteFigure");
  const noteImg = $("#noteImg");
  const noteCaption = $("#noteCaption");
  const noteNext = $("#noteNext");
  const letter = $("#letter");
  const letterCard = $("#letterCard");
  const letterScroll = $("#letterScroll");
  const letterBody = $("#letterBody");
  const letterSkip = $("#letterSkip");
  const letterActions = $("#letterActions");
  const letterClose = $("#letterClose");
  const wish = $("#wish");
  const wishClose = $("#wishClose");
  const fx = $("#fx");
  const soundBtn = $("#sound");
  const soundLabel = $("[data-bind='soundLabel']");

  /* ---------- state ---------- */

  const state = {
    opened: new Set(),
    giftOpen: false,
    letterRead: false,
    wished: false,
    entered: false
  };

  let lastFocus = null;

  /* ---------- copy binding ---------- */

  function applyCopy() {
    $$("[data-bind]").forEach((el) => {
      const key = el.dataset.bind;
      if (key === "brand") el.textContent = CONFIG.brand;
      if (key === "noteSign") el.textContent = CONFIG.noteSign;
      if (key === "letterEyebrow") el.textContent = CONFIG.letter.eyebrow;
      if (key === "letterSalutation") el.textContent = CONFIG.letter.salutation;
      if (key === "wishTitle") el.textContent = CONFIG.wish.title;
      if (key === "wishText") el.textContent = CONFIG.wish.text;
    });
  }

  /* ---------- ornaments ---------- */

  const ORNAMENT_POS = [
    { x: 50, y: 26.5, s: 12.6 },
    { x: 36.5, y: 44, s: 11.6 },
    { x: 62.5, y: 50.5, s: 13.2 },
    { x: 33.5, y: 64.5, s: 11.2 },
    { x: 66, y: 70, s: 12 }
  ];

  CONFIG.ornaments.forEach((o, i) => {
    const tone = tones[o.tone] || tones.gold;
    const pos = ORNAMENT_POS[i % ORNAMENT_POS.length];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "orn";
    btn.dataset.index = String(i);
    btn.style.setProperty("--x", pos.x + "%");
    btn.style.setProperty("--y", pos.y + "%");
    btn.style.setProperty("--s", pos.s + "%");
    btn.style.setProperty("--c1", tone.c1);
    btn.style.setProperty("--c2", tone.c2);
    btn.style.setProperty("--c3", tone.c3);
    btn.style.setProperty("--ink", tone.ink);
    btn.style.setProperty("--glow", tone.glow);
    btn.style.setProperty("--idle-delay", (i * 0.55).toFixed(2) + "s");
    btn.setAttribute("aria-label", `Ornament ${i + 1}: ${o.title}`);
    btn.innerHTML = `<span class="orn__ball"><span class="orn__icon">${icons[o.icon] || icons.star}</span></span><span class="orn__ring"></span>`;
    btn.addEventListener("click", () => openNote(i, btn));
    ornamentLayer.appendChild(btn);
  });

  const ornamentEls = $$(".orn", ornamentLayer);

  /* dots */
  CONFIG.ornaments.forEach(() => {
    const dot = document.createElement("i");
    dotsEl.appendChild(dot);
  });
  const dotEls = $$("i", dotsEl);

  function updateProgress() {
    const n = state.opened.size;
    const total = CONFIG.ornaments.length;

    ornamentEls.forEach((el, i) => {
      const lit = state.opened.has(i);
      el.classList.toggle("is-lit", lit);
      el.setAttribute("aria-label", `Ornament ${i + 1}: ${CONFIG.ornaments[i].title}${lit ? " (opened)" : ""}`);
    });

    dotEls.forEach((d, i) => d.classList.toggle("is-on", i < n));

    if (n === 0) {
      hintLabel.textContent = CONFIG.hints.start;
    } else if (n < total) {
      hintLabel.textContent = CONFIG.hints.progress(n, total);
    } else if (!state.giftOpen) {
      hintLabel.textContent = CONFIG.hints.gift;
      if (!giftBtn.classList.contains("is-unlocked")) {
        giftBtn.classList.add("is-unlocked");
        giftBtn.removeAttribute("aria-disabled");
        setTimeout(() => toast("Something just appeared under the tree."), 500);
      }
    } else if (state.letterRead && !state.wished) {
      hintLabel.textContent = CONFIG.hints.star;
    } else if (state.wished) {
      hintLabel.textContent = CONFIG.hints.done;
    }
  }

  /* ---------- toast ---------- */

  let toastTimer = null;
  function toast(msg, ms = 2800) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add("is-open");
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), ms);
  }

  /* ---------- note panel ---------- */

  let activeOrnament = null;

  function openNote(index, trigger) {
    const o = CONFIG.ornaments[index];
    if (!o) return;
    lastFocus = trigger || document.activeElement;
    activeOrnament = index;

    noteMotif.innerHTML = icons[o.icon] || icons.star;
    noteIndex.textContent = `Ornament ${ROMAN[index] || index + 1} of ${ROMAN[CONFIG.ornaments.length - 1] || CONFIG.ornaments.length}`;
    noteTitle.textContent = o.title;
    noteText.textContent = o.text;

    if (o.photo) {
      noteImg.src = o.photo;
      noteImg.alt = o.caption || o.title;
      noteCaption.textContent = o.caption || "";
      noteFigure.hidden = false;
      noteImg.onerror = () => {
        noteFigure.hidden = true;
      };
    } else {
      noteFigure.hidden = true;
      noteImg.removeAttribute("src");
    }

    const nextUnopened = CONFIG.ornaments.findIndex((_, i) => !state.opened.has(i) && i !== index);
    noteNext.textContent = nextUnopened === -1 ? "Back to the tree" : "Next ornament";
    noteNext.dataset.next = String(nextUnopened);
    noteNext.hidden = false;

    noteScroll.scrollTop = 0;

    if (!state.opened.has(index)) {
      state.opened.add(index);
      updateProgress();
    }

    note.classList.add("is-open");
    note.setAttribute("aria-hidden", "false");
    scrim.classList.add("is-open");
    body.classList.add("is-locked");
    setTimeout(() => noteClose.focus({ preventScroll: true }), 80);

    if (state.opened.size === CONFIG.ornaments.length && !state.giftOpen) {
      setTimeout(() => {
        if (!note.classList.contains("is-open")) toast("Something is waiting under the tree.");
      }, 2200);
    }
  }

  function closeNote(restore = true) {
    if (!note.classList.contains("is-open")) return;
    note.classList.remove("is-open");
    note.setAttribute("aria-hidden", "true");
    scrim.classList.remove("is-open");
    body.classList.remove("is-locked");
    const el = ornamentEls[activeOrnament];
    if (restore && el) el.focus({ preventScroll: true });
    else if (restore && lastFocus) lastFocus.focus({ preventScroll: true });
  }

  noteClose.addEventListener("click", () => closeNote());
  scrim.addEventListener("click", () => {
    if (note.classList.contains("is-open")) closeNote();
  });

  noteNext.addEventListener("click", () => {
    const next = Number(noteNext.dataset.next);
    if (next === -1) {
      closeNote();
      return;
    }
    note.classList.remove("is-open");
    note.setAttribute("aria-hidden", "true");
    setTimeout(() => openNote(next, ornamentEls[next]), 260);
  });

  /* ---------- letter ---------- */

  const escapeHTML = (s) =>
    s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let typing = null;

  function openLetter() {
    if (state.giftOpen) return;
    state.giftOpen = true;
    giftBtn.classList.add("is-open");
    giftBtn.setAttribute("aria-disabled", "true");

    sparkleBurst(giftBtn, 18);

    setTimeout(() => {
      letter.classList.add("is-open");
      letter.setAttribute("aria-hidden", "false");
      body.classList.add("is-locked");
      typeLetter();
    }, 620);

    hintLabel.textContent = CONFIG.hints.progress(CONFIG.ornaments.length, CONFIG.ornaments.length);
  }

  function typeLetter() {
    clearTimeout(typing);
    letterActions.hidden = true;
    letterSkip.style.opacity = "1";
    letterSkip.hidden = false;
    letterBody.innerHTML = "";
    letterScroll.scrollTop = 0;

    const paras = CONFIG.letter.body;
    const els = paras.map((_, i) => {
      const p = document.createElement("p");
      if (i === paras.length - 1) p.style.marginBottom = "26px";
      letterBody.appendChild(p);
      return p;
    });

    const sign = document.createElement("p");
    sign.className = "letter__sign";
    sign.hidden = true;
    letterBody.appendChild(sign);

    const cursor = document.createElement("span");
    cursor.className = "letter__cursor";
    cursor.setAttribute("aria-hidden", "true");

    let p = 0;
    let i = 0;
    let done = false;
    let lastScroll = 0;
    let chars = 0;

    els[0].appendChild(cursor);

    // keep the freshly typed line in view inside the card
    const keepInView = () => {
      const now = performance.now();
      if (now - lastScroll < 320) return;
      const cardR = letterScroll.getBoundingClientRect();
      const curR = cursor.getBoundingClientRect();
      if (curR.bottom > cardR.bottom - 72 || curR.top < cardR.top + 20) {
        lastScroll = now;
        const delta = curR.bottom - (cardR.bottom - 96);
        letterScroll.scrollTo({ top: letterScroll.scrollTop + delta, behavior: "smooth" });
      }
    };

    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(typing);
      letterBody.innerHTML = paras.map((t) => `<p>${escapeHTML(t)}</p>`).join("");
      sign.innerHTML = escapeHTML(CONFIG.letter.sign).replace(/\n/g, "<br>");
      sign.hidden = false;
      letterBody.appendChild(sign);
      letterSkip.hidden = true;
      letterActions.hidden = false;
      state.letterRead = true;
      updateProgress();
      setTimeout(() => letterClose.focus({ preventScroll: true }), 120);
    };

    const step = () => {
      if (done) return;
      const text = paras[p] || "";
      if (i < text.length) {
        const ch = text[i];
        els[p].insertBefore(document.createTextNode(ch), cursor);
        i += 1;
        chars += 1;
        if (chars % 5 === 0) keepInView();
        let delay = 13 + Math.random() * 10;
        if (ch === "." || ch === "!" || ch === "?") delay = 210;
        else if (ch === ",") delay = 90;
        typing = setTimeout(step, delay);
      } else {
        p += 1;
        i = 0;
        if (p < paras.length) {
          els[p].appendChild(cursor);
          typing = setTimeout(step, 280);
        } else {
          finish();
        }
      }
    };

    step();
    letterCard.dataset.finish = "ready";
    letterCard._finish = finish;
  }

  function closeLetter() {
    letter.classList.remove("is-open");
    letter.setAttribute("aria-hidden", "true");
    body.classList.remove("is-locked");
    if (state.letterRead) {
      starBtn.classList.add("is-awake");
      updateProgress();
      setTimeout(() => toast("The star's awake. Go on."), 700);
    }
  }

  letterCard.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    if (!state.letterRead && letterCard._finish) letterCard._finish();
  });

  letterClose.addEventListener("click", closeLetter);
  letter.addEventListener("click", (e) => {
    if (e.target === letter) closeLetter();
  });

  /* ---------- gift ---------- */

  giftBtn.addEventListener("click", () => {
    if (state.giftOpen) {
      openLetterAgain();
      return;
    }
    if (state.opened.size < CONFIG.ornaments.length) {
      giftBtn.classList.remove("is-shaking");
      void giftBtn.offsetWidth;
      giftBtn.classList.add("is-shaking");
      const remaining = CONFIG.ornaments.length - state.opened.size;
      toast(remaining === 1 ? "One more ornament first." : `${remaining} more ornaments first.`);
      return;
    }
    openLetter();
  });

  function openLetterAgain() {
    letter.classList.add("is-open");
    letter.setAttribute("aria-hidden", "false");
    body.classList.add("is-locked");
    if (!state.letterRead) typeLetter();
    else letterClose.focus({ preventScroll: true });
  }

  /* ---------- star / wish ---------- */

  starBtn.addEventListener("click", () => {
    if (!state.letterRead) {
      starBtn.classList.remove("is-nudged");
      void starBtn.offsetWidth;
      starBtn.classList.add("is-nudged");
      toast(state.opened.size < CONFIG.ornaments.length ? "The star wakes once all five are lit." : "Something under the tree first.");
      return;
    }
    if (state.wished) {
      openWish();
      return;
    }
    makeWish();
  });

  function makeWish() {
    state.wished = true;
    scene.classList.add("is-wished");
    starBtn.classList.add("is-awake");
    sparkleBurst(starBtn, 30);
    shootingStars();
    updateProgress();
    setTimeout(openWish, 700);
    Music.chime();
  }

  function openWish() {
    wish.classList.add("is-open");
    wish.setAttribute("aria-hidden", "false");
    body.classList.add("is-locked");
    setTimeout(() => wishClose.focus({ preventScroll: true }), 120);
  }

  function closeWish() {
    wish.classList.remove("is-open");
    wish.setAttribute("aria-hidden", "true");
    body.classList.remove("is-locked");
    soundBtn.focus({ preventScroll: true });
    toast("Merry Christmas ♡", 3600);
  }

  wishClose.addEventListener("click", closeWish);
  wish.addEventListener("click", (e) => {
    if (e.target === wish) closeWish();
  });

  /* ---------- keyboard ---------- */

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (note.classList.contains("is-open")) closeNote();
      else if (letter.classList.contains("is-open")) closeLetter();
      else if (wish.classList.contains("is-open")) closeWish();
    }
    if (e.key === "Tab" && note.classList.contains("is-open")) {
      const focusable = $$("button, [href], input, [tabindex]:not([tabindex='-1'])", note).filter(
        (el) => !el.hidden && el.offsetParent !== null
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- fx ---------- */

  function sparkleBurst(anchor, count = 22) {
    if (reduced) return;
    const rect = anchor.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = ["#f4cf8a", "#fff6dd", "#e8b95f", "#ffd9a0"];

    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "spark";
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 150;
      const size = 3 + Math.random() * 6;
      s.style.left = cx + "px";
      s.style.top = cy + "px";
      s.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      s.style.setProperty("--dy", Math.sin(angle) * dist * 0.85 + "px");
      s.style.setProperty("--sz", size + "px");
      s.style.setProperty("--col", colors[i % colors.length]);
      s.style.setProperty("--dur", 700 + Math.random() * 500 + "ms");
      fx.appendChild(s);
      setTimeout(() => s.remove(), 1300);
    }
  }

  function shootingStars() {
    if (reduced) return;
    const spots = [
      { top: 12, left: 8, delay: 0 },
      { top: 22, left: 30, delay: 0.9 },
      { top: 8, left: 46, delay: 1.7 }
    ];
    spots.forEach((sp) => {
      const el = document.createElement("span");
      el.className = "shoot";
      el.style.setProperty("--top", sp.top + "%");
      el.style.setProperty("--left", sp.left + "%");
      el.style.setProperty("--delay", sp.delay + "s");
      fx.appendChild(el);
      setTimeout(() => el.remove(), 4200);
    });
  }

  /* ---------- snow ---------- */

  const Snow = (() => {
    const canvas = $("#snow");
    const ctx = canvas.getContext("2d", { alpha: true });
    const sprite = document.createElement("canvas");
    let flakes = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = null;
    let last = 0;
    let nx = 0;
    let ny = 0;
    let visible = true;

    function makeSprite() {
      const size = 64;
      sprite.width = size;
      sprite.height = size;
      const c = sprite.getContext("2d");
      const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.4, "rgba(255,255,255,0.9)");
      g.addColorStop(0.75, "rgba(255,255,255,0.25)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      c.fill();
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = clamp(Math.round((w * h) / 9500), 40, 190);
      flakes = Array.from({ length: count }, (_, i) => {
        const depth = 0.35 + Math.random() * 0.65;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.9 + depth * 2.6,
          vy: 10 + depth * 34,
          vx: -3 + Math.random() * 6,
          sway: 8 + Math.random() * 22,
          phase: Math.random() * Math.PI * 2,
          depth,
          alpha: 0.28 + depth * 0.55
        };
      });

      if (reduced) drawStatic();
    }

    function drawStatic() {
      ctx.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        ctx.globalAlpha = f.alpha * 0.9;
        ctx.drawImage(sprite, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      });
      ctx.globalAlpha = 1;
    }

    function frame(t) {
      if (!visible) {
        raf = null;
        return;
      }
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += dt * (0.5 + f.depth);
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.phase) * f.sway * 0.12) * dt;

        if (f.y - f.r > h) {
          f.y = -f.r * 2;
          f.x = Math.random() * w;
        }
        if (f.x < -f.r * 2) f.x = w + f.r;
        if (f.x > w + f.r * 2) f.x = -f.r;

        const px = nx * 14 * f.depth;
        const py = ny * 9 * f.depth;
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprite, f.x + px - f.r, f.y + py - f.r, f.r * 2, f.r * 2);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (reduced) return;
      if (raf === null) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    }

    function stop() {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        nx = (e.clientX / w - 0.5) * 2;
        ny = (e.clientY / h - 0.5) * 2;
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", () => {
      visible = !document.hidden;
      if (visible) start();
      else stop();
    });

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const wasRunning = raf !== null;
        stop();
        resize();
        if (wasRunning) start();
      }, 180);
    });

    makeSprite();
    resize();
    return { start, stop };
  })();

  /* ---------- star field ---------- */

  (function starField() {
    const wrap = $("#stars");
    const count = window.innerWidth < 640 ? 46 : 84;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "star-dot";
      const size = Math.random() * 1.8 + 0.8;
      s.style.width = size + "px";
      s.style.height = size + "px";
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 66 + "%";
      s.style.setProperty("--dur", (3.2 + Math.random() * 4).toFixed(2) + "s");
      s.style.setProperty("--delay", (Math.random() * 5).toFixed(2) + "s");
      s.style.opacity = String(0.25 + Math.random() * 0.6);
      frag.appendChild(s);
    }
    wrap.appendChild(frag);
  })();

  /* ---------- music ----------
     A slow music-box lullaby, synthesised. No files, no rights issues. */

  const Music = (() => {
    let ctx = null;
    let master = null;
    let wet = null;
    let timer = null;
    let nextBar = 0;
    let bar = 0;
    let playing = false;
    let started = false;
    const bpm = 74;
    const beat = 60 / bpm;

    const chords = [
      [60, 64, 67, 72], // C
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
      [55, 59, 62, 67]  // G
    ];
    const arp = [0, 2, 1, 3, 2, 1, 3, 2];
    const melody = [72, 74, 76, 79, 81, 84];

    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function impulse(seconds = 2.6, decay = 2.6) {
      const rate = ctx.sampleRate;
      const len = Math.floor(rate * seconds);
      const buf = ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
      }
      return buf;
    }

    function init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.0001;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 24;
      comp.ratio.value = 3;

      const reverb = ctx.createConvolver();
      reverb.buffer = impulse();

      wet = ctx.createGain();
      wet.gain.value = 0.42;

      wet.connect(reverb);
      reverb.connect(comp);
      master.connect(comp);
      comp.connect(ctx.destination);
      return true;
    }

    function pluck(freq, t, gain = 0.12, decay = 1.6) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);

      const o1 = ctx.createOscillator();
      o1.type = "triangle";
      o1.frequency.value = freq;

      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.value = freq * 2.002;
      const g2 = ctx.createGain();
      g2.gain.value = 0.22;

      o1.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(master);
      g.connect(wet);

      o1.start(t);
      o2.start(t);
      o1.stop(t + decay + 0.1);
      o2.stop(t + decay + 0.1);
    }

    function pad(freqs, t, dur) {
      freqs.forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.028 / (i + 1), t + 1.1);
        g.gain.linearRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        g.connect(master);
        g.connect(wet);
        o.start(t);
        o.stop(t + dur + 0.2);
      });
    }

    function scheduleBar(t0, index) {
      const chord = chords[index % chords.length];
      const swing = 0.015;

      // arpeggio
      for (let i = 0; i < 8; i++) {
        const note = chord[arp[i] % chord.length] + (i === 3 || i === 7 ? 12 : 0);
        pluck(mtof(note), t0 + i * (beat / 2) + (i % 2 ? swing : 0), 0.085, 1.3);
      }

      // sparse melody
      if (Math.random() < 0.55) {
        const m = melody[Math.floor(Math.random() * melody.length)];
        pluck(mtof(m), t0 + beat * 2 + 0.02, 0.05, 2.2);
      }
      if (Math.random() < 0.3) {
        const m = melody[Math.floor(Math.random() * melody.length)];
        pluck(mtof(m), t0 + beat * 3.5, 0.038, 2.4);
      }

      // bass + pad
      pluck(mtof(chord[0] - 12), t0, 0.1, 2.6);
      pad([mtof(chord[0] - 12), mtof(chord[0] - 5), mtof(chord[2])], t0, beat * 4);
    }

    function tick() {
      if (!playing || !ctx) return;
      while (nextBar < ctx.currentTime + 0.7) {
        scheduleBar(nextBar, bar);
        bar += 1;
        nextBar += beat * 4;
      }
    }

    function start() {
      if (!ctx && !init()) return false;
      if (ctx.state === "suspended") ctx.resume();
      if (playing) return true;
      playing = true;
      started = true;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.5, ctx.currentTime, 1.4);
      nextBar = ctx.currentTime + 0.15;
      timer = setInterval(tick, 150);
      tick();
      return true;
    }

    function stop() {
      if (!ctx) return;
      playing = false;
      clearInterval(timer);
      timer = null;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
    }

    function chime() {
      if (!ctx || !playing) return;
      const t = ctx.currentTime + 0.02;
      [84, 88, 91, 96].forEach((m, i) => pluck(mtof(m), t + i * 0.09, 0.07, 1.8));
    }

    document.addEventListener("visibilitychange", () => {
      if (!ctx || !started) return;
      if (document.hidden) {
        if (playing) {
          playing = false;
          clearInterval(timer);
          timer = null;
        }
      } else if (started && !playing) {
        playing = true;
        nextBar = ctx.currentTime + 0.2;
        timer = setInterval(tick, 150);
        tick();
      }
    });

    return { start, stop, chime, isPlaying: () => playing };
  })();

  function setSound(on) {
    const ok = on ? Music.start() : (Music.stop(), true);
    if (on && !ok) {
      soundBtn.hidden = true;
      return;
    }
    soundBtn.setAttribute("aria-pressed", String(on));
    soundBtn.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
    soundLabel.textContent = on ? "Sound on" : "Sound off";
  }

  soundBtn.addEventListener("click", () => {
    setSound(soundBtn.getAttribute("aria-pressed") !== "true");
  });

  /* ---------- entry ---------- */

  function enter() {
    if (state.entered) return;
    state.entered = true;
    const entry = $("#entry");
    entry.classList.add("is-leaving");
    body.classList.add("is-entered");
    setSound(true);
    Snow.start();
    setTimeout(() => entry.remove(), 900);
    setTimeout(() => toast("Tap an ornament to light it.", 3600), 1700);
  }

  $("#enterBtn").addEventListener("click", enter);

  /* ---------- boot ---------- */

  applyCopy();
  updateProgress();
  ornamentEls.forEach((el) => el.setAttribute("tabindex", "0"));
  giftBtn.setAttribute("aria-disabled", "true");
  giftBtn.tabIndex = 0;

  if (reduced) {
    // still let people in; nothing loops
    Snow.start();
  }

  // in case the entry overlay is dismissed by keyboard only
  $("#entry").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") enter();
  });
})();
