(function () {
  const content = window.CONTENT;
  const canvas = document.getElementById("world");
  const stage = document.getElementById("stage");
  const hotspotRoot = document.getElementById("hotspots");
  const whisper = document.getElementById("whisper");
  const debugReadout = document.getElementById("debug-readout");
  const scrim = document.getElementById("scrim");
  const soundToggle = document.getElementById("sound-toggle");
  const params = new URLSearchParams(location.search);
  const debug = params.get("debug") === "1";
  const debugSprites = params.get("debug") === "4x";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const rooms = {
    years: document.getElementById("room-years"),
    giving: document.getElementById("room-giving"),
    note: document.getElementById("room-note"),
  };

  const renderer = window.World.createRenderer(canvas);
  const state = {
    mode: "portrait",
    scale: 2,
    frame: 0,
    yearIndex: 0,
    openRoom: null,
    trigger: null,
    soundOn: false,
  };

  let lastTick = 0;
  let raf = 0;
  const openedKey = (id) => `merry-christmas:2026:envelope:${id}`;

  function formatFirstChristmas(iso) {
    const parts = iso.split("-");
    const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    return Number(parts[2]) + " " + months[Number(parts[1]) - 1] + " " + parts[0];
  }

  const firstChristmasLabel = formatFirstChristmas(content.firstChristmas);
  document.querySelector(".quiet-line").textContent = "Fourth Christmas · since " + firstChristmasLabel;
  whisper.textContent = "us, since " + firstChristmasLabel;

  function nowMs() {
    const override = params.get("now");
    if (override) {
      const parsed = Date.parse(override);
      if (!Number.isNaN(parsed)) return parsed;
    }
    return Date.now();
  }

  function layoutMode() {
    return window.innerWidth > window.innerHeight ? "landscape" : "portrait";
  }

  function pickScale(mode) {
    const chromeH = mode === "landscape" ? 160 : 220;
    const maxW = Math.max(1, window.innerWidth);
    const maxH = Math.max(1, window.innerHeight - chromeH);
    let scale = Math.floor(Math.min(maxW / window.World.WIDTH, maxH / window.World.HEIGHT));
    if (scale < 1) scale = 1;
    while (scale > 1 && (window.World.WIDTH * scale > window.innerWidth || window.World.HEIGHT * scale > maxH)) {
      scale -= 1;
    }
    // At 390-wide the 64px sprites must land in the 56-64px camera band.
    if (window.innerWidth <= 430) scale = 1;
    return scale;
  }

  function applyScale() {
    state.mode = layoutMode();
    state.scale = pickScale(state.mode);
    const cssW = window.World.WIDTH * state.scale;
    const cssH = window.World.HEIGHT * state.scale;
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    stage.style.width = cssW + "px";
    stage.style.height = cssH + "px";
    placeHotspots();
    if (debug || debugSprites) {
      document.body.classList.add("debug");
      debugReadout.hidden = false;
      debugReadout.textContent =
        "world " + window.World.WIDTH + "x" + window.World.HEIGHT +
        "  scale " + state.scale +
        "  canvas " + cssW + "x" + cssH +
        "  chars " + (window.World.SPRITE_H * state.scale) + "px";
    }
    if (debugSprites) drawSpriteGrid();
  }

  function placeHotspots() {
    const boxes = window.World.hitboxes(state.mode);
    hotspotRoot.replaceChildren();
    boxes.forEach((box) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hotspot";
      btn.dataset.hotspot = box.id;
      btn.setAttribute("aria-label", box.name);
      const cssW = Math.max(44, box.w * state.scale);
      const cssH = Math.max(44, box.h * state.scale);
      const left = box.x * state.scale - (cssW - box.w * state.scale) / 2;
      const top = box.y * state.scale - (cssH - box.h * state.scale) / 2;
      btn.style.left = left + "px";
      btn.style.top = top + "px";
      btn.style.width = cssW + "px";
      btn.style.height = cssH + "px";
      const label = document.createElement("span");
      label.className = "hotspot-label";
      label.textContent = box.label;
      btn.appendChild(label);
      btn.addEventListener("click", () => onHotspot(box, btn));
      hotspotRoot.appendChild(btn);
    });
  }

  function nearestHotspot(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) / state.scale;
    const y = (clientY - rect.top) / state.scale;
    const boxes = window.World.hitboxes(state.mode);
    let best = null;
    let bestDist = Infinity;
    boxes.forEach((box) => {
      const padX = Math.max(0, (44 / state.scale - box.w) / 2);
      const padY = Math.max(0, (44 / state.scale - box.h) / 2);
      const inside =
        x >= box.x - padX &&
        x <= box.x + box.w + padX &&
        y >= box.y - padY &&
        y <= box.y + box.h + padY;
      if (!inside) return;
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const dist = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (dist < bestDist) {
        bestDist = dist;
        best = box;
      }
    });
    return best;
  }

  function onHotspot(box, btn) {
    if (box.action === "years") openRoom("years", btn);
    else if (box.action === "giving") openRoom("giving", btn);
    else if (box.action === "ornament") openNote(box.index, btn);
    else if (box.action === "whisper") showWhisper();
  }

  function showWhisper() {
    whisper.hidden = false;
    window.clearTimeout(showWhisper.timer);
    showWhisper.timer = window.setTimeout(() => {
      whisper.hidden = true;
    }, 2400);
  }

  function draw() {
    renderer.draw(state.mode, state.frame, reducedMotion.matches);
    if (debug) drawDebugBoxes();
  }

  function drawSpriteGrid() {
    let panel = document.getElementById("sprite-debug");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "sprite-debug";
      panel.className = "sprite-debug";
      document.body.appendChild(panel);
    }
    panel.replaceChildren();
    ["her", "him"].forEach((name) => {
      const img = renderer.sprites[name];
      if (!img.complete || !img.naturalWidth) return;
      const wrap = document.createElement("figure");
      const canvas = document.createElement("canvas");
      const scale = 4;
      canvas.width = window.World.SPRITE_W * scale;
      canvas.height = window.World.SPRITE_H * scale;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(247,239,224,0.35)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= window.World.SPRITE_W; x++) {
        ctx.beginPath();
        ctx.moveTo(x * scale + 0.5, 0);
        ctx.lineTo(x * scale + 0.5, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y <= window.World.SPRITE_H; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * scale + 0.5);
        ctx.lineTo(canvas.width, y * scale + 0.5);
        ctx.stroke();
      }
      const caption = document.createElement("figcaption");
      caption.textContent = name + " 40x64";
      wrap.appendChild(canvas);
      wrap.appendChild(caption);
      panel.appendChild(wrap);
    });
  }

  function drawDebugBoxes() {
    const ctx = renderer.ctx;
    ctx.save();
    ctx.strokeStyle = "#f2c879";
    ctx.lineWidth = 1;
    window.World.hitboxes(state.mode).forEach((box) => {
      ctx.strokeRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1);
    });
    ctx.restore();
  }

  function loop(ts) {
    if (!reducedMotion.matches) {
      if (!lastTick) lastTick = ts;
      const delta = ts - lastTick;
      if (delta >= 100) {
        state.frame += Math.floor(delta / 100);
        lastTick = ts;
      }
      raf = window.requestAnimationFrame(loop);
    }
    draw();
  }

  function startLoop() {
    window.cancelAnimationFrame(raf);
    lastTick = 0;
    if (reducedMotion.matches) {
      state.frame = 0;
      draw();
      return;
    }
    raf = window.requestAnimationFrame(loop);
  }

  function focusables(root) {
    return Array.from(
      root.querySelectorAll('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => !el.hidden && el.offsetParent !== null);
  }

  function openRoom(name, trigger) {
    closeRooms(false);
    const room = rooms[name];
    state.openRoom = name;
    state.trigger = trigger || document.activeElement;
    room.hidden = false;
    scrim.hidden = false;
    if (name === "years") renderYears();
    if (name === "giving") renderGiving();
    const first = focusables(room)[0];
    if (first) first.focus();
  }

  function openNote(index, trigger) {
    const ornament = content.ornaments[index];
    document.getElementById("note-title").textContent = ornament.title;
    document.getElementById("note-body").textContent = ornament.note;
    openRoom("note", trigger);
  }

  function closeRooms(restoreFocus) {
    Object.keys(rooms).forEach((key) => {
      rooms[key].hidden = true;
    });
    scrim.hidden = true;
    const trigger = state.trigger;
    state.openRoom = null;
    state.trigger = null;
    if (restoreFocus && trigger && typeof trigger.focus === "function") trigger.focus();
  }

  function objectSvg(kind) {
    if (kind === 0) {
      return '<svg class="object" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="16" r="12" fill="#cfe3ea" stroke="#1c1410" stroke-width="2"/><rect x="12" y="27" width="12" height="5" fill="#6b4a32"/></svg>';
    }
    if (kind === 1) {
      return '<svg class="object" viewBox="0 0 36 36" aria-hidden="true"><rect x="6" y="4" width="24" height="28" fill="#f7efe0" stroke="#1c1410" stroke-width="2"/><rect x="9" y="7" width="18" height="16" fill="#8fb0c0"/></svg>';
    }
    if (kind === 2) {
      return '<svg class="object" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="20" r="11" fill="#8f2b26" stroke="#1c1410" stroke-width="2"/><rect x="16" y="6" width="4" height="5" fill="#c99a4a"/></svg>';
    }
    return '<svg class="object" viewBox="0 0 36 36" aria-hidden="true"><rect x="7" y="12" width="22" height="16" fill="#6b4a32" stroke="#1c1410" stroke-width="2"/><rect x="16" y="12" width="4" height="16" fill="#8f2b26"/><rect x="7" y="18" width="22" height="3" fill="#8f2b26"/></svg>';
  }

  function fallbackSvg() {
    return '<svg class="photo-fallback" viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" fill="#efe2cc"/><rect x="18" y="40" width="36" height="28" fill="#6b4a32"/><polygon points="16,40 36,22 56,40" fill="#cfe3ea"/><polygon points="70,62 86,28 102,62" fill="#14342a"/><circle cx="96" cy="22" r="8" fill="#f2c879"/></svg>';
  }

  function renderYears() {
    const shelf = document.getElementById("year-shelf");
    shelf.replaceChildren();
    content.years.forEach((year, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", index === state.yearIndex ? "true" : "false");
      btn.innerHTML = objectSvg(index) + '<span class="year-num">' + year.year + "</span>";
      btn.addEventListener("click", () => {
        state.yearIndex = index;
        renderYears();
      });
      shelf.appendChild(btn);
    });
    renderYearCard();
  }

  function renderYearCard() {
    const year = content.years[state.yearIndex];
    const card = document.getElementById("year-card");
    const still = year.state === "still being written" ? " · still being written" : "";
    card.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = String(year.year);
    card.appendChild(heading);
    if (still) {
      const stateLine = document.createElement("p");
      stateLine.className = "meta";
      stateLine.textContent = "still being written";
      card.appendChild(stateLine);
    }
    const slot = document.createElement("div");
    slot.className = "photo-slot";
    if (year.photo) {
      const img = document.createElement("img");
      img.alt = year.photoAlt;
      img.src = year.photo;
      img.addEventListener("error", () => {
        slot.innerHTML = fallbackSvg();
      });
      slot.appendChild(img);
    } else {
      slot.innerHTML = fallbackSvg();
    }
    card.appendChild(slot);
    const memory = document.createElement("p");
    memory.textContent = year.memory;
    card.appendChild(memory);
    const gift = document.createElement("p");
    gift.textContent = "What I gave her: " + year.giftGiven;
    card.appendChild(gift);
    const reaction = document.createElement("p");
    reaction.textContent = year.herReaction;
    card.appendChild(reaction);
    const place = document.createElement("p");
    place.className = "meta";
    place.textContent = "Where we were: " + year.place;
    card.appendChild(place);
  }

  function stepYear(delta) {
    const count = content.years.length;
    state.yearIndex = (state.yearIndex + delta + count) % count;
    renderYears();
  }

  function envelopeOpenDate(envelope) {
    return envelope.openDate || (envelope.id === "christmas" ? content.unlockDate : null);
  }

  function isUnlocked(envelope) {
    const openDate = envelopeOpenDate(envelope);
    if (!openDate) return true;
    return nowMs() >= Date.parse(openDate);
  }

  function countdownText(envelope) {
    const remain = Date.parse(envelopeOpenDate(envelope)) - nowMs();
    if (remain <= 0) return "ready to open";
    const hoursTotal = Math.floor(remain / 36e5);
    const days = Math.floor(hoursTotal / 24);
    const hours = hoursTotal % 24;
    return days + " days " + hours + " hours";
  }

  function renderGiving() {
    const root = document.getElementById("envelopes");
    root.replaceChildren();
    content.envelopes.forEach((envelope) => {
      const opened = localStorage.getItem(openedKey(envelope.id)) === "1";
      const unlocked = isUnlocked(envelope);
      const card = document.createElement("article");
      card.className = "envelope" + (opened ? " is-open" : "");
      const title = document.createElement("h3");
      title.textContent = envelope.label;
      card.appendChild(title);
      if (!unlocked) {
        const seal = document.createElement("p");
        seal.className = "seal";
        seal.textContent = "sealed · " + (envelope.sealText || content.herName);
        card.appendChild(seal);
        const count = document.createElement("p");
        count.className = "countdown";
        count.textContent = countdownText(envelope);
        card.appendChild(count);
      } else {
        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "envelope-open";
        openBtn.textContent = opened ? "Read again" : "Open";
        openBtn.addEventListener("click", () => openEnvelope(card, envelope, openBtn));
        card.appendChild(openBtn);
        const letter = document.createElement("div");
        letter.className = "letter";
        const body = document.createElement("p");
        body.className = "letter-body";
        body.textContent = envelope.body;
        letter.appendChild(body);
        card.appendChild(letter);
        if (opened) letter.style.display = "block";
      }
      root.appendChild(card);
    });
  }

  function openEnvelope(card, envelope, button) {
    card.classList.add("is-lifted");
    const finish = () => {
      card.classList.add("is-open");
      card.classList.remove("is-lifted");
      localStorage.setItem(openedKey(envelope.id), "1");
      button.textContent = "Read again";
      const letter = card.querySelector(".letter");
      if (letter) letter.style.display = "block";
    };
    if (reducedMotion.matches) finish();
    else window.setTimeout(finish, 180);
  }

  function onKey(event) {
    if (event.key === "Escape" && state.openRoom) {
      event.preventDefault();
      closeRooms(true);
      return;
    }
    if (!state.openRoom) return;
    if (state.openRoom === "years" && event.key === "ArrowRight") stepYear(1);
    if (state.openRoom === "years" && event.key === "ArrowLeft") stepYear(-1);
    if (event.key !== "Tab") return;
    const room = rooms[state.openRoom];
    const nodes = focusables(room);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  let touchX = null;
  rooms.years.addEventListener("touchstart", (event) => {
    touchX = event.changedTouches[0].clientX;
  }, { passive: true });
  rooms.years.addEventListener("touchend", (event) => {
    if (touchX == null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) stepYear(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  stage.addEventListener("click", (event) => {
    if (state.openRoom) return;
    const box = nearestHotspot(event.clientX, event.clientY);
    if (!box) return;
    const btn = hotspotRoot.querySelector('[data-hotspot="' + box.id + '"]');
    onHotspot(box, btn);
  });

  document.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => openRoom(btn.dataset.open, btn));
  });
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeRooms(true));
  });
  scrim.addEventListener("click", () => closeRooms(true));
  document.getElementById("year-prev").addEventListener("click", () => stepYear(-1));
  document.getElementById("year-next").addEventListener("click", () => stepYear(1));
  document.addEventListener("keydown", onKey);

  soundToggle.addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    soundToggle.setAttribute("aria-pressed", state.soundOn ? "true" : "false");
    soundToggle.textContent = state.soundOn ? "Sound on" : "Sound off";
  });

  window.addEventListener("resize", () => {
    applyScale();
    draw();
  });
  reducedMotion.addEventListener("change", startLoop);

  applyScale();
  startLoop();
  window.addEventListener("merry-snow-ready", () => {
    draw();
  });
  renderer.onReady(() => {
    draw();
    if (debugSprites) drawSpriteGrid();
  });
})();
