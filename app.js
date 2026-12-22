(function () {
  const content = window.CONTENT;
  const canvas = document.getElementById("world");
  const stage = document.getElementById("stage");
  const hotspotRoot = document.getElementById("hotspots");
  const speech = document.getElementById("speech");
  const speechFrame = document.getElementById("speech-frame");
  const speechText = document.getElementById("speech-text");
  const debugReadout = document.getElementById("debug-readout");
  const scrim = document.getElementById("scrim");
  const soundToggle = document.getElementById("sound-toggle");
  const theme = document.getElementById("theme");
  const params = new URLSearchParams(location.search);
  const debug = params.get("debug") === "1";
  const debugSprites = params.get("debug") === "4x";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const rooms = {
    years: document.getElementById("room-years"),
    letter: document.getElementById("room-letter"),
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
    place: "outside",
    input: "pointer",
    iris: false,
    talk: -1,
    yearPage: "mine",
    nicoleDraft: null,
  };

  const NICOLE_STORE = "merry-christmas-nicole";
  const ASK_STORE = "merry-christmas-ask";
  const SYNC_URL = "https://merry-christmas-sync.aboard-fibula.workers.dev";
  let shared = { years: {}, ask: { answer: "", noBecameYes: false } };

  const SPEECH_W = 94;
  const SPEECH_H = 67;
  const SPEECH_TIP = {
    him: { x: 72, y: 66 },
    her: { x: 21, y: 66 },
  };
  const HEAD = {
    her: 18,
    him: 23,
  };

  function markPointerInput() {
    state.input = "pointer";
    document.body.classList.add("pointer-input");
  }

  function markKeyboardInput() {
    state.input = "keyboard";
    document.body.classList.remove("pointer-input");
  }

  function focusHotspot(el) {
    if (state.input !== "keyboard") return;
    if (el && typeof el.focus === "function") el.focus();
  }

  function sceneSize() {
    if (state.place === "inside") {
      return { width: window.World.INSIDE_WIDTH, height: window.World.INSIDE_HEIGHT };
    }
    return { width: window.World.WIDTH, height: window.World.HEIGHT };
  }

  let lastTick = 0;
  let raf = 0;

  let panX = 0;
  let panY = 0;
  let drag = null;
  let suppressClick = false;

  function layoutMode() {
    return window.innerWidth > window.innerHeight ? "landscape" : "portrait";
  }

  function pickScale() {
    const size = sceneSize();
    const maxW = Math.max(1, window.innerWidth);
    const maxH = Math.max(1, window.innerHeight);
    return Math.max(maxW / size.width, maxH / size.height);
  }

  function clampPan() {
    const size = sceneSize();
    const cssW = size.width * state.scale;
    const cssH = size.height * state.scale;
    const maxX = Math.max(0, (cssW - window.innerWidth) / 2);
    const maxY = Math.max(0, (cssH - window.innerHeight) / 2);
    panX = Math.min(maxX, Math.max(-maxX, panX));
    panY = Math.min(maxY, Math.max(-maxY, panY));
  }

  function applyPan() {
    clampPan();
    stage.style.transform = "translate(calc(-50% + " + panX + "px), calc(-50% + " + panY + "px))";
  }

  function applyScale() {
    state.mode = layoutMode();
    state.scale = pickScale();
    const size = sceneSize();
    if (canvas.width !== size.width || canvas.height !== size.height) {
      canvas.width = size.width;
      canvas.height = size.height;
    }
    const cssW = size.width * state.scale;
    const cssH = size.height * state.scale;
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    stage.style.width = cssW + "px";
    stage.style.height = cssH + "px";
    document.body.classList.toggle("inside", state.place === "inside");
    applyPan();
    placeHotspots();
    placeSpeech();
    if (debug || debugSprites) {
      document.body.classList.add("debug");
      debugReadout.hidden = false;
      debugReadout.textContent =
        state.place + " " + size.width + "x" + size.height +
        "  scale " + state.scale.toFixed(2) +
        "  canvas " + cssW + "x" + cssH +
        "  chars " + (window.World.SPRITE_H * state.scale) + "px";
    }
    if (debugSprites) drawSpriteGrid();
  }

  function placeHotspots() {
    const boxes = window.World.hitboxes(state.mode, state.place);
    hotspotRoot.replaceChildren();
    boxes.forEach((box) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = box.action === "year" ? "hotspot hotspot-book" : "hotspot";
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
    const boxes = window.World.hitboxes(state.mode, state.place);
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
    if (state.iris) return;
    if (box.action === "enter") enterCabin(btn);
    else if (box.action === "leave") leaveCabinRoom(btn);
    else if (box.action === "year") openYear(box.index, btn);
    else if (box.action === "giving") openRoom("letter", btn);
    else if (box.action === "whisper") advanceTalk();
  }

  function setPlace(place) {
    state.place = place;
    panX = 0;
    panY = 0;
    applyScale();
  }

  function finishIris(focusBtn) {
    state.iris = false;
    document.body.classList.remove("iris");
    draw();
    focusHotspot(focusBtn);
  }

  function playIris(onCovered, onDone) {
    state.iris = true;
    document.body.classList.add("iris");
    window.MerryIris.play({
      width: canvas.width,
      height: canvas.height,
      onCovered: onCovered,
      onDone: onDone,
    });
  }

  function enterCabin(trigger) {
    if (state.iris) return;
    closeTalk();
    closeRooms(false);
    state.trigger = trigger || document.activeElement;
    const book = () => hotspotRoot.querySelector('[data-hotspot="book-2023"]');
    if (reducedMotion.matches || !window.MerryIris || !window.MerryIris.ready) {
      setPlace("inside");
      draw();
      focusHotspot(book());
      return;
    }
    playIris(
      () => setPlace("inside"),
      () => finishIris(book())
    );
  }

  function leaveCabinRoom(trigger) {
    if (state.iris) return;
    closeRooms(false);
    const door = () => hotspotRoot.querySelector('[data-hotspot="door"]');
    if (reducedMotion.matches || !window.MerryIris || !window.MerryIris.ready) {
      setPlace("outside");
      draw();
      if (door()) focusHotspot(door());
      else focusHotspot(trigger);
      return;
    }
    playIris(
      () => setPlace("outside"),
      () => finishIris(door() || trigger)
    );
  }

  function openYear(index, trigger) {
    state.yearIndex = index;
    state.yearPage = "mine";
    state.nicoleDraft = null;
    loadShared().then(() => {
      openRoom("years", trigger);
    });
  }

  function talkLines() {
    return Array.isArray(content.talk) ? content.talk : [];
  }

  function closeTalk() {
    state.talk = -1;
    speech.hidden = true;
    speechText.textContent = "";
  }

  function speechScale() {
    const maxW = Math.max(SPEECH_W * 2, Math.min(340, window.innerWidth - 16));
    return Math.max(2, Math.floor(maxW / SPEECH_W));
  }

  function placeSpeech() {
    if (state.talk < 0 || state.place !== "outside") {
      speech.hidden = true;
      return;
    }
    const line = talkLines()[state.talk];
    if (!line) {
      closeTalk();
      return;
    }
    const layout = window.World.layoutFor(state.mode);
    const sprite = line.who === "her" ? layout.her : layout.him;
    const tip = SPEECH_TIP[line.who] || SPEECH_TIP.him;
    const scale = speechScale();
    const width = SPEECH_W * scale;
    const height = SPEECH_H * scale;
    const headX = (sprite.x + (HEAD[line.who] || 20)) * state.scale;
    const headY = sprite.y * state.scale;
    let left = headX - tip.x * scale;
    let top = headY - tip.y * scale - 4 * scale;
    const stageRect = stage.getBoundingClientRect();
    const minLeft = 8 - stageRect.left;
    const maxLeft = window.innerWidth - width - 8 - stageRect.left;
    const minTop = 8 - stageRect.top;
    left = Math.min(maxLeft, Math.max(minLeft, left));
    top = Math.max(minTop, top);
    speech.style.width = width + "px";
    speech.style.height = height + "px";
    speech.style.left = left + "px";
    speech.style.top = top + "px";
    speechText.style.fontSize = Math.max(12, 4 * scale) + "px";
    speech.hidden = false;
  }

  function advanceTalk() {
    const lines = talkLines();
    if (!lines.length) return;
    if (state.talk >= lines.length - 1) {
      closeTalk();
      return;
    }
    state.talk += 1;
    const line = lines[state.talk];
    speechFrame.src = line.who === "her" ? "assets/speech-left.png?v=c1" : "assets/speech.png?v=c1";
    speechText.textContent = line.text;
    placeSpeech();
  }

  function draw() {
    if (window.MerryIris) window.MerryIris.step(globalThis.performance.now());
    renderer.draw(state.mode, state.frame, reducedMotion.matches, state.place);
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
    window.World.hitboxes(state.mode, state.place).forEach((box) => {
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
    closeTalk();
    closeRooms(false);
    const room = rooms[name];
    state.openRoom = name;
    state.trigger = trigger || document.activeElement;
    room.hidden = false;
    scrim.hidden = false;
    if (name === "years") renderYearCard();
    if (name === "letter") renderLetter();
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
    if (restoreFocus) focusHotspot(trigger);
  }

  function fallbackSvg() {
    return '<svg class="photo-fallback" viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" fill="#efe2cc"/><rect x="18" y="40" width="36" height="28" fill="#6b4a32"/><polygon points="16,40 36,22 56,40" fill="#cfe3ea"/><polygon points="70,62 86,28 102,62" fill="#14342a"/><circle cx="96" cy="22" r="8" fill="#f2c879"/></svg>';
  }

  function nicoleKey(year) {
    return String(year);
  }

  function readNicoleStore() {
    try {
      const raw = window.localStorage.getItem(NICOLE_STORE);
      return raw ? JSON.parse(raw) : {};
    } catch (err) {
      return {};
    }
  }

  function writeNicoleStore(store) {
    window.localStorage.setItem(NICOLE_STORE, JSON.stringify(store));
  }

  function savedNicole(year) {
    const remote = shared.years && shared.years[nicoleKey(year)];
    if (remote) return { image: remote.image || "", text: remote.text || "" };
    const store = readNicoleStore();
    return store[nicoleKey(year)] || { image: "", text: "" };
  }

  async function loadShared() {
    try {
      const res = await fetch(SYNC_URL + "/", { cache: "no-store" });
      if (!res.ok) throw new Error("load");
      const data = await res.json();
      shared = {
        years: data.years && typeof data.years === "object" ? data.years : {},
        ask: data.ask && typeof data.ask === "object" ? data.ask : { answer: "", noBecameYes: false },
      };
      writeNicoleStore(shared.years);
      writeAskStore(shared.ask);
    } catch (err) {
      shared = {
        years: readNicoleStore(),
        ask: readAskStore(),
      };
    }
  }

  async function saveSharedYear(year, data) {
    const store = readNicoleStore();
    store[nicoleKey(year)] = { image: data.image || "", text: data.text || "" };
    writeNicoleStore(store);
    shared.years[nicoleKey(year)] = store[nicoleKey(year)];
    const res = await fetch(SYNC_URL + "/years/" + year, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(store[nicoleKey(year)]),
    });
    if (!res.ok) throw new Error("save");
    const next = await res.json();
    if (next && next.years) shared = next;
  }

  async function saveSharedAsk(data) {
    writeAskStore(data);
    shared.ask = data;
    const res = await fetch(SYNC_URL + "/ask", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("save");
    const next = await res.json();
    if (next && next.ask) shared = next;
  }

  function nicoleDraftDirty(year) {
    const draft = state.nicoleDraft;
    if (!draft || draft.year !== year) return false;
    const saved = savedNicole(year);
    return draft.text !== (saved.text || "") || draft.image !== (saved.image || "");
  }

  async function refreshSharedView() {
    if (state.openRoom !== "years") return;
    const year = content.years[state.yearIndex];
    const typing = document.activeElement && document.activeElement.classList.contains("year-note");
    if (typing || nicoleDraftDirty(year.year)) {
      await loadShared();
      return;
    }
    const before = JSON.stringify({
      year: savedNicole(year.year),
      ask: shared.ask,
    });
    await loadShared();
    const after = JSON.stringify({
      year: savedNicole(year.year),
      ask: shared.ask,
    });
    if (before === after) return;
    state.nicoleDraft = null;
    renderYearCard();
  }

  function currentNicoleDraft(year) {
    if (state.nicoleDraft && state.nicoleDraft.year === year) return state.nicoleDraft;
    const saved = savedNicole(year);
    state.nicoleDraft = { year: year, image: saved.image || "", text: saved.text || "" };
    return state.nicoleDraft;
  }

  function pixelateImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const width = 160;
        const height = Math.max(1, Math.round(img.height * width / img.width));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("image"));
      };
      img.src = url;
    });
  }

  function setYearPage(page) {
    state.yearPage = page;
    if (page === "nicole") {
      loadShared().then(() => {
        state.nicoleDraft = null;
        renderYearCard();
      });
      return;
    }
    renderYearCard();
  }

  function renderYearCard() {
    const year = content.years[state.yearIndex];
    const card = document.getElementById("year-card");
    const next = document.getElementById("year-page-next");
    const prev = document.getElementById("year-page-prev");
    card.replaceChildren();
    next.hidden = state.yearPage !== "mine";
    prev.hidden = state.yearPage !== "nicole";
    document.querySelector("#room-years .year-copy").classList.toggle(
      "has-ask",
      state.yearPage === "mine" && !!year.ask
    );
    if (state.yearPage === "nicole") {
      renderNicoleCard(year, card);
      return;
    }
    document.getElementById("years-title").textContent = String(year.year);
    if (year.photo) {
      const slot = document.createElement("div");
      slot.className = "photo-slot";
      const img = document.createElement("img");
      img.alt = year.photoAlt;
      img.src = year.photo;
      img.addEventListener("error", () => {
        slot.innerHTML = fallbackSvg();
      });
      slot.appendChild(img);
      card.appendChild(slot);
    }
    if (year.memory && year.memory.indexOf("[TODO:") !== 0) {
      const memory = document.createElement("p");
      memory.textContent = year.memory;
      card.appendChild(memory);
    }
    if (year.giftGiven && year.giftGiven.indexOf("[TODO:") !== 0) {
      const gift = document.createElement("p");
      gift.textContent = "What I gave her: " + year.giftGiven;
      card.appendChild(gift);
    }
    if (year.herReaction && year.herReaction.indexOf("[TODO:") !== 0) {
      const reaction = document.createElement("p");
      reaction.textContent = year.herReaction;
      card.appendChild(reaction);
    }
    if (year.place && year.place.indexOf("[TODO:") !== 0) {
      const place = document.createElement("p");
      place.className = "meta";
      place.textContent = "Where we were: " + year.place;
      card.appendChild(place);
    }
    if (year.ask) renderYearAsk(card, year);
  }

  function readAskStore() {
    if (shared.ask && (shared.ask.answer || shared.ask.noBecameYes)) return shared.ask;
    try {
      const raw = window.localStorage.getItem(ASK_STORE);
      return raw ? JSON.parse(raw) : {};
    } catch (err) {
      return {};
    }
  }

  function writeAskStore(store) {
    window.localStorage.setItem(ASK_STORE, JSON.stringify(store));
  }

  function renderYearAsk(card, year) {
    const saved = readAskStore();
    const wrap = document.createElement("div");
    wrap.className = "year-ask";
    const prompt = document.createElement("p");
    prompt.className = "year-ask-prompt";
    prompt.id = "year-ask-prompt";
    prompt.textContent = year.ask;
    wrap.appendChild(prompt);
    const choices = document.createElement("div");
    choices.className = "year-ask-choices";
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-labelledby", "year-ask-prompt");
    const yes = makeAskChoice("yes", "Yes");
    const no = makeAskChoice("no", "No");
    const yesInput = yes.querySelector("input");
    const noInput = no.querySelector("input");
    const noText = no.querySelector(".year-ask-choice-text");
    let noLocked = !!saved.noBecameYes;
    const showYes = () => {
      noText.textContent = "Yes";
    };
    const showNo = () => {
      if (!noLocked) noText.textContent = "No";
    };
    const lockNoAsYes = () => {
      noLocked = true;
      noText.textContent = "Yes";
    };
    const unlockNo = () => {
      noLocked = false;
      if (no.matches(":hover") || no.contains(document.activeElement)) noText.textContent = "Yes";
      else noText.textContent = "No";
    };
    no.addEventListener("pointerenter", showYes);
    no.addEventListener("pointerleave", showNo);
    no.addEventListener("pointerdown", showYes);
    no.addEventListener("focusin", showYes);
    no.addEventListener("focusout", showNo);
    const boxes = [yesInput, noInput];
    boxes.forEach((box) => {
      box.addEventListener("change", () => {
        if (box.checked) {
          boxes.forEach((other) => {
            if (other !== box) other.checked = false;
          });
        }
        if (box === noInput) {
          if (noInput.checked) lockNoAsYes();
          else unlockNo();
        }
      });
    });
    if (saved.answer === "yes") {
      if (noLocked) {
        noText.textContent = "Yes";
        noInput.checked = true;
      } else {
        yesInput.checked = true;
      }
    }
    choices.appendChild(yes);
    choices.appendChild(no);
    wrap.appendChild(choices);
    const save = document.createElement("button");
    save.type = "button";
    save.className = "year-save year-ask-save";
    save.textContent = "Save";
    const status = document.createElement("p");
    status.className = "year-save-status";
    status.setAttribute("role", "status");
    save.addEventListener("click", () => {
      save.disabled = true;
      status.textContent = "Saving";
      const answered = yesInput.checked || noInput.checked;
      saveSharedAsk({
        answer: answered ? "yes" : "",
        noBecameYes: noInput.checked,
      }).then(() => {
        status.textContent = "Saved";
      }).catch(() => {
        status.textContent = "Could not save";
      }).then(() => {
        save.disabled = false;
      });
    });
    wrap.appendChild(save);
    wrap.appendChild(status);
    card.appendChild(wrap);
  }

  function makeAskChoice(value, label) {
    const choice = document.createElement("label");
    choice.className = "year-ask-choice year-ask-" + value;
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "year-ask";
    input.value = value;
    const text = document.createElement("span");
    text.className = "year-ask-choice-text";
    text.textContent = label;
    choice.appendChild(input);
    choice.appendChild(text);
    return choice;
  }

  function renderNicoleCard(year, card) {
    const draft = currentNicoleDraft(year.year);
    document.getElementById("years-title").textContent = year.year + " - Nicole";
    const picker = document.createElement("label");
    picker.className = "year-add-image";
    const slot = document.createElement("div");
    slot.className = "photo-slot";
    if (draft.image) {
      const img = document.createElement("img");
      img.alt = "Nicole's photo for " + year.year;
      img.src = draft.image;
      slot.appendChild(img);
    } else {
      slot.innerHTML = fallbackSvg();
    }
    const addLabel = document.createElement("span");
    addLabel.className = "year-add-label";
    addLabel.textContent = draft.image ? "Change image" : "Add image";
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.hidden = true;
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      pixelateImage(file).then((dataUrl) => {
        draft.image = dataUrl;
        renderYearCard();
      }).catch(() => {
        addLabel.textContent = "Could not add that image";
      });
    });
    picker.appendChild(slot);
    picker.appendChild(addLabel);
    picker.appendChild(input);
    card.appendChild(picker);
    if (draft.image) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "year-remove-image";
      remove.textContent = "Remove image";
      remove.addEventListener("click", () => {
        const note = card.querySelector(".year-note");
        if (note) draft.text = note.value;
        draft.image = "";
        renderYearCard();
      });
      card.appendChild(remove);
    }
    const note = document.createElement("textarea");
    note.className = "year-note";
    note.rows = 1;
    note.value = draft.text;
    note.setAttribute("aria-label", "Nicole's note for " + year.year);
    note.placeholder = "Add text";
    const fitNote = () => {
      note.style.height = "auto";
      note.style.height = note.scrollHeight + "px";
    };
    note.addEventListener("input", () => {
      draft.text = note.value;
      fitNote();
    });
    card.appendChild(note);
    fitNote();
    const save = document.createElement("button");
    save.type = "button";
    save.className = "year-save";
    save.textContent = "Save";
    const status = document.createElement("p");
    status.className = "year-save-status";
    status.setAttribute("role", "status");
    save.addEventListener("click", () => {
      draft.text = note.value;
      save.disabled = true;
      status.textContent = "Saving";
      saveSharedYear(year.year, { image: draft.image, text: draft.text }).then(() => {
        status.textContent = "Saved";
      }).catch(() => {
        status.textContent = "Could not save";
      }).then(() => {
        save.disabled = false;
      });
    });
    card.appendChild(save);
    card.appendChild(status);
  }

  function stepYear(delta) {
    const count = content.years.length;
    state.yearIndex = (state.yearIndex + delta + count) % count;
    state.yearPage = "mine";
    state.nicoleDraft = null;
    renderYearCard();
  }

  function renderLetter() {
    document.getElementById("letter-title").textContent = content.letter.title;
    const body = document.getElementById("letter-body");
    const paragraphs = Array.isArray(content.letter.body) ? content.letter.body : [content.letter.body];
    body.replaceChildren();
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      body.appendChild(p);
    });
  }

  function onKey(event) {
    if (event.key === "Escape" && state.openRoom) {
      event.preventDefault();
      closeRooms(true);
      return;
    }
    if (event.key === "Escape" && state.talk >= 0) {
      event.preventDefault();
      closeTalk();
      return;
    }
    if (event.key === "Escape" && state.place === "inside") {
      event.preventDefault();
      if (!state.iris) leaveCabinRoom();
      return;
    }
    if (!state.openRoom) return;
    const typing = event.target && event.target.closest && event.target.closest("textarea, input");
    if (typing && event.key !== "Tab" && event.key !== "Escape") return;
    if (state.openRoom === "years" && event.key === "ArrowRight" && state.yearPage === "mine") {
      event.preventDefault();
      setYearPage("nicole");
    }
    if (state.openRoom === "years" && event.key === "ArrowLeft" && state.yearPage === "nicole") {
      event.preventDefault();
      setYearPage("mine");
    }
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
    if (event.target.closest(".year-note")) {
      touchX = null;
      return;
    }
    touchX = event.changedTouches[0].clientX;
  }, { passive: true });
  rooms.years.addEventListener("touchend", (event) => {
    if (touchX == null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) {
      if (state.yearPage === "mine" && dx < 0) setYearPage("nicole");
      else if (state.yearPage === "nicole" && dx > 0) setYearPage("mine");
    }
    touchX = null;
  }, { passive: true });

  stage.addEventListener("pointerdown", (event) => {
    if (state.openRoom || state.iris) return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      panX: panX,
      panY: panY,
      moved: false,
    };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && (dx * dx + dy * dy) < 36) return;
    drag.moved = true;
    stage.classList.add("is-panning");
    panX = drag.panX + dx;
    panY = drag.panY + dy;
    applyPan();
    placeSpeech();
  });
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    suppressClick = drag.moved;
    drag = null;
    stage.classList.remove("is-panning");
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  stage.addEventListener("click", (event) => {
    if (state.openRoom || state.iris) return;
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    if (state.talk >= 0) {
      advanceTalk();
      return;
    }
    const box = nearestHotspot(event.clientX, event.clientY);
    if (!box) return;
    const btn = hotspotRoot.querySelector('[data-hotspot="' + box.id + '"]');
    onHotspot(box, btn);
  });
  document.getElementById("year-page-next").addEventListener("click", () => {
    setYearPage("nicole");
  });
  document.getElementById("year-page-prev").addEventListener("click", () => {
    setYearPage("mine");
  });
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeRooms(true));
  });
  scrim.addEventListener("click", () => closeRooms(true));
  rooms.letter.addEventListener("click", (event) => {
    if (event.target === rooms.letter) closeRooms(true);
  });
  rooms.years.addEventListener("click", (event) => {
    if (event.target === rooms.years) closeRooms(true);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab" || event.key === "Enter" || event.key === " " || event.key.indexOf("Arrow") === 0) {
      markKeyboardInput();
    }
    onKey(event);
  });
  document.addEventListener("pointerdown", markPointerInput, true);
  markPointerInput();

  function setSound(on) {
    state.soundOn = on;
    soundToggle.setAttribute("aria-pressed", on ? "true" : "false");
    soundToggle.textContent = on ? "Sound on" : "Sound off";
    theme.loop = true;
    if (on) {
      const play = theme.play();
      if (play && play.catch) {
        play.catch(() => setSound(false));
      }
    } else {
      theme.pause();
    }
  }

  soundToggle.addEventListener("click", () => {
    setSound(!state.soundOn);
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
  window.addEventListener("merry-fire-ready", () => {
    draw();
  });
  window.addEventListener("merry-iris-ready", () => {
    draw();
  });
  renderer.onReady(() => {
    draw();
    if (debugSprites) drawSpriteGrid();
  });
  loadShared();
  window.setInterval(() => {
    refreshSharedView();
  }, 4000);
})();
