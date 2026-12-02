"use strict";
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const FAST = new URLSearchParams(location.search).has("fast");
  const wait = (ms) => sleep(FAST ? Math.min(32, ms) : ms);
  const SAVE_KEY = "poppy-secret-palace-v1";
  const icon = (name) => `<svg viewBox="${name === "crown" ? "0 0 76 52" : name === "camera" ? "0 0 80 58" : name === "magic" ? "0 0 70 70" : name === "bow" ? "0 0 70 48" : name === "door" ? "0 0 64 84" : name === "book" ? "0 0 64 54" : name === "star" ? "0 0 40 40" : "0 0 48 48"}"><use href="#i-${name}"></use></svg>`;
  const soundIcons = `<svg viewBox="0 0 48 48"><use href="#i-${PoppyAudio.enabled ? "sound" : "mute"}"></use></svg>`;

  const OBJECTS = [
    { id: "crown", name: "a diamond crown", kind: "crown", color: "#dab553" },
    { id: "rose", name: "the pink rose", kind: "rose", color: "#db759f" },
    { id: "shoe", name: "a glass slipper", kind: "shoe", color: "#71b3d6" },
    { id: "key", name: "the golden key", kind: "key", color: "#d9b359" },
    { id: "bow", name: "a rainbow bow", kind: "bow", color: "#b284cf" },
    { id: "hat", name: "the purple party hat", kind: "hat", color: "#9977c4" },
    { id: "teacup", name: "the royal teacup", kind: "teacup", color: "#b6c4de" },
    { id: "clock", name: "a tiny golden clock", kind: "clock", color: "#c39456" },
    { id: "music", name: "a magic music box", kind: "music", color: "#d591a4" },
    { id: "perfume", name: "a sparkly perfume", kind: "perfume", color: "#91c4c1" },
    { id: "star", name: "a wishing star", kind: "star", color: "#e3be55" },
    { id: "gift", name: "a little present", kind: "gift", color: "#d978b0" },
    { id: "swan", name: "the pearl swan", kind: "swan", color: "#d4d3e3" },
    { id: "apple", name: "the ruby apple", kind: "apple", color: "#cf6790" },
    { id: "shell", name: "a pearly shell", kind: "shell", color: "#aeb1d8" },
    { id: "diamond", name: "the pink diamond", kind: "star", color: "#da8eae" },
  ];
  const getObject = (id) => OBJECTS.find((item) => item.id === id);
  const ROOMS = [
    { id: "hall", name: "Hall of Wonders", subtitle: "Catch one tiny magical change.", caption: "Something sparkled differently!", key: "hall-watch", prompt: "hall-question", bg: "palace-hall-wide.png", phase: "SNAP THE ROOM", photo: "The Great Hall" },
    { id: "atelier", name: "The Royal Atelier", subtitle: "Remember a princess portrait exactly.", caption: "An exact royal portrait!", key: "atelier-look", prompt: "atelier-question", bg: "atelier-studio.png", phase: "SNAP THE PORTRAIT", photo: "Princess Poppy" },
    { id: "gallery", name: "Treasure Gallery", subtitle: "Put every memory back in its place.", caption: "Every treasure is home!", key: "gallery-look", prompt: "gallery-question", bg: "treasure-gallery.png", phase: "SNAP THE DISPLAY", photo: "The Royal Treasures" },
    { id: "moon", name: "Moonbeam Garden", subtitle: "Find what your mind photo remembers.", caption: "A moonlit memory!", key: "moon-look", prompt: "moon-question", bg: "moon-garden.png", phase: "SNAP THE GARDEN", photo: "The Secret Garden" },
  ];

  const WORDS = Object.fromEntries(OBJECTS.map((object) => [object.id, {
    word: object.id === "shoe" ? "slipper" : object.id === "music" ? "music box" : object.id === "gift" ? "present" : object.id,
    phrase: object.name,
  }]));
  Object.assign(WORDS, {
    poppy: { word: "Poppy", phrase: "Princess Poppy" },
    cat: { word: "cat", phrase: "a soft little cat" },
    duck: { word: "duck", phrase: "a yellow duck" },
    bird: { word: "bird", phrase: "a little bird" },
    sheep: { word: "sheep", phrase: "a fluffy sheep" },
    unicorn: { word: "unicorn", phrase: "a rainbow unicorn" },
  });

  const STORIES = [
    { id: "hall-0", title: "The Royal Cat", text: "Poppy’s cat wears a crown. “Hello, royal cat!” says Poppy.", actors: ["animal-cat.png", "crown.png", "friend-princess.png"], words: ["cat", "crown"] },
    { id: "hall-1", title: "The Singing Key", text: "The swan finds a golden key. It opens a little music box. What a lovely song!", actors: ["swan.png", "key.png", "music.png"], words: ["swan", "key", "music"] },
    { id: "hall-2", title: "A Rose for Poppy", text: "A little bird gives Poppy a pink rose. “Thank you, little bird!” she says.", actors: ["animal-bird.png", "rose.png", "friend-princess.png"], words: ["bird", "rose"] },
    { id: "atelier-0", title: "The Bow Party", text: "Poppy and the duck put on rainbow bows. What a pretty party!", actors: ["animal-duck.png", "bow.png", "friend-princess.png"], words: ["duck", "bow"] },
    { id: "atelier-1", title: "Clip-Clop, Little Sheep", text: "The fluffy sheep finds a glass slipper. “Clip-clop!” says the sheep.", actors: ["animal-sheep.png", "shoe.png"], words: ["sheep", "shoe"] },
    { id: "atelier-2", title: "Poppy’s Soft Cat", text: "Poppy brushes her soft little cat. “You are sweet,” she says.", actors: ["friend-princess.png", "animal-cat.png"], words: ["poppy", "cat"] },
    { id: "gallery-0", title: "Unicorn Tea", text: "The unicorn pours tea. One cup for Poppy, and one cup for her friend.", actors: ["friend-unicorn.png", "teacup.png", "friend-princess.png"], words: ["unicorn", "teacup"] },
    { id: "gallery-1", title: "A Sparkly Surprise", text: "The cat opens a little present. Inside is a sparkling pink diamond!", actors: ["animal-cat.png", "gift.png", "diamond.png"], words: ["gift", "diamond"] },
    { id: "gallery-2", title: "Time to Dance", text: "The duck finds a tiny clock. “Time to dance!” says the duck.", actors: ["animal-duck.png", "clock.png", "music.png"], words: ["duck", "clock"] },
    { id: "moon-0", title: "The Unicorn’s Wish", text: "The unicorn follows a wishing star. It wishes for moonlit flowers.", actors: ["friend-unicorn.png", "star.png", "rose.png"], words: ["unicorn", "star"] },
    { id: "moon-1", title: "Good Night, Friends", text: "The swan and the fluffy sheep rest under the moon. Good night, little friends.", actors: ["swan.png", "animal-sheep.png"], words: ["swan", "sheep"] },
    { id: "moon-2", title: "A Forever Memory", text: "Poppy and the animals make a rainbow wish. “We will remember this magic forever!”", actors: ["friend-princess.png", "animal-cat.png", "friend-unicorn.png"], words: ["poppy", "unicorn"] },
  ];

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (data?.version === 1) return { stars: 0, completed: {}, album: [], secret: false, ...data };
    } catch { /* Use a fresh album. */ }
    return { version: 1, stars: 0, completed: {}, album: [], secret: false };
  }
  let save = load();
  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* Play without storage. */ }
  }
  function random(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  let attempt = 0;
  function shuffle(array, rng = Math.random) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function narrate(key) {
    if (!key) return Promise.resolve();
    const keys = Array.isArray(key) ? key : [key];
    const text = keys.map((k) => NARRATION_TEXT[k]).filter(Boolean).join(" ");
    if (text) $("#announcer").textContent = text;
    return PoppyAudio.narrate(keys, FAST ? 30 : undefined);
  }

  const NARRATION_TEXT = {
    welcome: "Welcome to your secret palace. Take pictures with your eyes and become a Memory Detective.",
    "hall-watch": "Look at the magic room. Remember every treasure. Tap a picture to hear its English word. When you are ready, press snap.",
    "hall-question": "One little thing changed. Touch the treasure that is different.",
    "hall-missing": "One treasure flew away. Where did it go? Touch its empty place.",
    "atelier-look": "Take a photo of Poppy's portrait. Look at her crown, her jewel, and her little friend. Tap Poppy or her friend to hear an English word. Press snap when you are ready.",
    "atelier-question": "Which portrait looks exactly like your photo?",
    "gallery-look": "Remember where every treasure lives. Tap a picture to hear its English word. Press snap to hide the display.",
    "gallery-question": "Drag each treasure back to the place you remember. Or tap a treasure, then a place.",
    album: "Tap an unlocked picture to open a little English story.",
    "moon-look": "Remember the treasures in the secret garden. Tap a picture to hear its English word. One will disappear. Press snap when you have the picture.",
    "moon-question": "Move the moonbeam around the garden. Touch the empty place you remember.",
    "memory-missing": "One treasure flew away. Where did it go? Touch its empty place.",
    correct: "You caught it! Your mind photo was perfect.",
    "try-again": "Good try. Let your eyes take another look.",
    "room-restored": "You restored the magic! The palace is sparkling because of you.",
    "secret-unlocked": "You did it! A secret rainbow door has appeared. Your memory made the whole palace shine.",
    "secret-welcome": "Welcome to the secret Rainbow Room. You are a true Memory Detective.",
    "hint-hall": "Look for the gentle golden sparkle. Something is different there.",
    "hint-missing": "The golden sparkle shows the empty place.",
    "hint-atelier": "Look at the crown, the jewel, and the little animal friend.",
    "hint-gallery": "The golden spaces still remember what belongs there.",
    "hint-moon": "Move your moonbeam slowly. The empty place is waiting for you.",
    "memory-saved": "A sparkling new photo is in your Memory Album.",
    "hall-photo": "The Great Hall is dancing again.",
    "atelier-photo": "The atelier is full of twirling ribbons.",
    "gallery-photo": "The treasure gallery is singing again.",
    "moon-photo": "The moon garden is blooming with starlight.",
  };

  OBJECTS.forEach((object) => { NARRATION_TEXT[`object-${object.id}`] = `You remembered ${object.name}!`; });
  Object.entries(WORDS).forEach(([id, copy]) => { NARRATION_TEXT[`word-${id}`] = `${copy.word}. ${copy.phrase}. Can you say ${copy.word}?`; });
  STORIES.forEach((story) => { NARRATION_TEXT[`story-${story.id}`] = story.text; });

  function makeHall(level, round, seed) {
    const rng = random(seed + 5273 + round * 131 + level * 733);
    const count = Math.min(10, 4 + level);
    const slots = shuffle([[15,29],[35,23],[55,28],[77,26],[26,62],[49,70],[72,66],[88,54],[13,54],[61,48]], rng).slice(0, count);
    const objects = shuffle(OBJECTS, rng).slice(0, count);
    const mode = level >= 5 && (round + level) % 3 === 2 ? "missing" : "change";
    const targetIndex = Math.floor(rng() * count);
    const types = ["move", "swap", "size"];
    if (level >= 3) types.push("vanish");
    if (level >= 5) types.push("spin");
    const change = types[Math.floor(rng() * types.length)];
    let swapIndex = -1;
    if (change === "swap") swapIndex = (targetIndex + 1 + Math.floor(rng() * (count - 1))) % count;
    return { kind: "hall", mode, pieces: objects.map((object, i) => ({ object, x: slots[i][0], y: slots[i][1], size: 15 + rng() * 2, angle: Math.round(rng() * 18 - 9) })), targetIndex, swapIndex, change };
  }

  function makeAtelier(level, round, seed) {
    const rng = random(seed + 9137 + round * 139 + level * 811);
    const answerStyle = Math.floor(rng() * 4);
    const choices = [answerStyle];
    while (choices.length < 3) {
      const style = Math.floor(rng() * 4);
      if (!choices.includes(style)) choices.push(style);
    }
    return { kind: "atelier", portraitAsset: "princess-memory-portrait.png", answerStyle, choices };
  }

  function makeGallery(level, round, seed) {
    const rng = random(seed + 3127 + round * 149 + level * 877);
    const count = Math.min(9, 4 + level);
    return { kind: "gallery", items: shuffle(OBJECTS, rng).slice(0, count), columns: count === 9 ? 5 : 4 };
  }

  function makeMoon(level, round, seed) {
    const rng = random(seed + 7789 + round * 163 + level * 887);
    const count = Math.min(10, 4 + level);
    const objects = shuffle(OBJECTS, rng).slice(0, count);
    const positions = shuffle([[15,29],[35,23],[55,28],[77,26],[26,62],[49,70],[72,66],[88,54],[13,54],[61,48]], rng).slice(0, count);
    const targetIndex = Math.floor(rng() * count);
    const gems = objects.map((object, i) => ({ ...object, src: `${object.id}.png`, icon: object.kind, x: positions[i][0], y: positions[i][1], size: 16 + rng() * 3, angle: Math.round(rng() * 20 - 10), missing: i === targetIndex }));
    return { kind: "moon", gems, targetIndex };
  }

  let currentRoom = ROOMS[0];
  let currentLevel = 0;
  let currentRound = null;
  let roundIndex = 0;
  let rounds = [];
  let accepting = false;
  let playing = false;
  let locked = false;
  let runToken = 0;
  let hintTimeout = null;
  let lastFocus = null;

  function clearHints() { if (hintTimeout) clearTimeout(hintTimeout); hintTimeout = null; }
  function showScreen(id) {
    $$(".screen").forEach((screen) => { screen.hidden = screen.id !== id; });
    $("#home-button").hidden = id === "home-screen";
    $("#fairy-guide").hidden = id === "game-screen" || id === "album-screen";
    $("#fairy-speech").hidden = true;
    hideWord();
    $("#story-viewer").hidden = true;
    document.body.dataset.game = id === "game-screen" ? "true" : "false";
  }
  function setRoom(roomId) {
    const room = ROOMS.find((entry) => entry.id === roomId);
    const id = room?.id || (roomId === "exterior" || roomId === "rainbow" ? roomId : "hall");
    document.body.dataset.room = id;
    document.body.dataset.restored = room && save.completed[`${room.id}-5`] ? "true" : "false";
    document.body.dataset.restoring = "false";
    updateHud();
  }
  function travelTo(roomId, callback) {
    const token = runToken;
    const travel = $("#travel");
    travel.classList.remove("playing");
    void travel.offsetWidth;
    travel.classList.add("playing");
    setTimeout(() => { if (token === runToken) callback?.(); }, FAST ? 20 : 430);
    return new Promise((resolve) => {
      setTimeout(() => {
        travel.classList.remove("playing");
        if (token === runToken) setRoom(roomId);
        resolve();
      }, FAST ? 80 : 1350);
    });
  }
  function updateHud() {
    $("#stars-count").textContent = save.stars;
    $("#album-count").textContent = `${Math.min(save.album.length, 12)}/12`;
    $("#album-progress").textContent = `${save.album.length} photo${save.album.length === 1 ? "" : "s"}`;
    const next = nextLevel();
    $("#adventure-title").textContent = next ? (save.stars ? "Continue your adventure" : "Open the magic doors") : "Explore your sparkling palace";
    $("#adventure-subtitle").textContent = next ? `${ROOMS[next.room].name} · Photo ${next.level + 1}` : "The secret Rainbow Room is open";
  }
  function nextLevel() {
    for (let r = 0; r < ROOMS.length; r++) for (let l = 0; l < 6; l++) if (!save.completed[`${ROOMS[r].id}-${l}`]) return { room: r, level: l };
    return null;
  }
  function totalRoomStars(room) {
    return Array.from({ length: 6 }, (_, i) => save.completed[`${room.id}-${i}`] ? 1 : 0).reduce((a, b) => a + b, 0);
  }
  function burst(x = innerWidth / 2, y = innerHeight / 2, count = 22) {
    const colors = ["#fff3a0", "#f5b1d0", "#c7adf0", "#fffdf0", "#a6e5ce"];
    for (let i = 0; i < count; i++) {
      const particle = document.createElement("i");
      particle.className = "sparkle-particle";
      const angle = Math.PI * 2 * i / count;
      const radius = 45 + Math.random() * 110;
      particle.style.left = `${x + (Math.random() - .5) * 28}px`;
      particle.style.top = `${y + (Math.random() - .5) * 20}px`;
      particle.style.setProperty("--dx", `${Math.cos(angle) * radius}px`);
      particle.style.setProperty("--dy", `${Math.sin(angle) * radius - 25}px`);
      particle.style.setProperty("--color", colors[i % colors.length]);
      particle.style.setProperty("--delay", `${Math.random() * 120}ms`);
      $("#effects-layer").append(particle);
      setTimeout(() => particle.remove(), 1200);
    }
  }
  function confetti(count = 55) {
    const colors = ["#f5aac9", "#ffe18b", "#b9b0e7", "#a6ddc7", "#fff9e1"];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("i");
      piece.className = "confetti-piece";
      piece.style.setProperty("--x", `${Math.random() * 100}%`);
      piece.style.setProperty("--w", `${6 + Math.random() * 7}px`);
      piece.style.setProperty("--angle", `${Math.random() * 180}deg`);
      piece.style.setProperty("--color", colors[i % colors.length]);
      piece.style.setProperty("--fall", `${2 + Math.random() * 2.6}s`);
      piece.style.setProperty("--drift", `${(Math.random() - .5) * 170}px`);
      piece.style.animationDelay = `${Math.random() * .7}s`;
      $("#effects-layer").append(piece);
      setTimeout(() => piece.remove(), 5800);
    }
  }
  function fairy(text, key) {
    const speech = $("#fairy-speech");
    speech.textContent = text;
    speech.hidden = false;
    narrate(key);
    clearTimeout(fairy.timer);
    fairy.timer = setTimeout(() => { speech.hidden = true; }, FAST ? 500 : 6500);
  }
  function setInstruction(text) { $("#instruction").innerHTML = text; }
  function setSnap(visible, label) {
    $("#snap-row").hidden = !visible;
    if (label) $("#snap-button strong").textContent = label;
  }
  function setHintVisible(visible) { $("#fairy-hint").hidden = !visible; }

  let lastWord = null;
  let wordTimer = null;
  function hideWord() {
    $("#word-magic").hidden = true;
    $$(".word-speaking").forEach((node) => node.classList.remove("word-speaking"));
  }
  function scheduleWordHide() {
    clearTimeout(wordTimer);
    const word = lastWord;
    wordTimer = setTimeout(() => { if (lastWord === word) hideWord(); }, FAST ? 2200 : 6000);
  }
  function speakWord(id, target) {
    const copy = WORDS[id];
    if (!copy || !playing || $("#game-screen").dataset.phase !== "study") return;
    lastWord = id;
    $$(".word-speaking").forEach((node) => node.classList.remove("word-speaking"));
    target?.classList.add("word-speaking");
    const image = target?.tagName === "IMG" ? target : $("img", target);
    $("#word-image").src = image?.src || `assets/${id}.png`;
    $("#word-name").textContent = copy.word;
    $("#word-phrase").textContent = copy.phrase;
    $("#word-magic").hidden = false;
    $("#word-magic").classList.remove("word-pop");
    void $("#word-magic").offsetWidth;
    $("#word-magic").classList.add("word-pop");
    PoppyAudio.ensureContext();
    narrate(`word-${id}`);
    const point = target?.getBoundingClientRect();
    if (point) burst(point.x + point.width / 2, point.y + point.height / 2, 9);
    scheduleWordHide();
  }
  function activateWordMagic() {
    $$('[data-word]', $("#game-stage")).forEach((node) => {
      const copy = WORDS[node.dataset.word];
      if (!copy) return;
      node.setAttribute("role", "button");
      node.tabIndex = 0;
      node.setAttribute("aria-label", `Hear the English word: ${copy.word}`);
      node.addEventListener("click", () => speakWord(node.dataset.word, node));
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); speakWord(node.dataset.word, node); }
      });
    });
  }

  function renderRoomPath() {
    $("#room-path").innerHTML = ROOMS.map((room, i) => {
      const count = totalRoomStars(room);
      return `<button class="room-door" type="button" data-room-index="${i}" aria-label="${room.name}, ${count} of 6 photos solved">
        <span class="room-door-art"><span class="room-door-icon">${icon(i === 0 ? "magic" : i === 1 ? "crown" : i === 2 ? "star" : "moon")}</span></span>
        <span class="room-door-copy"><strong>${room.name}</strong><small>${count === 6 ? "Magic restored!" : room.subtitle}</small></span>
        <span class="room-door-stars"><i style="width:${count / 6 * 100}%"></i></span>
      </button>`;
    }).join("");
    $$(".room-door").forEach((button) => button.addEventListener("click", () => openLevels(Number(button.dataset.roomIndex))));
    if (save.secret) {
      const secret = document.createElement("button");
      secret.className = "secret-button home-secret";
      secret.type = "button";
      secret.innerHTML = `${icon("door")} Secret Rainbow Room`;
      secret.addEventListener("click", openSecret);
      $(".home-foot").append(secret);
    }
  }
  function openHome() {
    runToken++;
    $("#home-screen").classList.remove("is-finale");
    $(".home-hero").hidden = false;
    $("#adventure-button").hidden = false;
    $(".home-foot").hidden = false;
    $("#room-path").hidden = false;
    locked = false; playing = false; accepting = false;
    clearHints();
    PoppyAudio.stop();
    document.body.dataset.restoring = "false";
    $("#round-reward").hidden = true;
    $("#room-celebration").hidden = true;
    $$(".home-secret").forEach((node) => node.remove());
    setRoom("exterior");
    showScreen("home-screen");
    renderRoomPath();
    updateHud();
  }
  function openLevels(index) {
    runToken++;
    clearHints(); PoppyAudio.stop();
    currentRoom = ROOMS[index];
    setRoom(currentRoom.id);
    $("#level-room-title").textContent = currentRoom.name;
    $("#level-room-subtitle").textContent = currentRoom.subtitle;
    $("#level-map").innerHTML = Array.from({ length: 6 }, (_, level) => {
      const done = !!save.completed[`${currentRoom.id}-${level}`];
      const next = !done && (level === 0 || save.completed[`${currentRoom.id}-${level - 1}`]);
      return `<button class="level-stop ${done ? "done" : next ? "next" : ""}" type="button" data-level="${level}" aria-label="${currentRoom.name}, photo ${level + 1}${done ? ", solved" : ""}">
        <small>${done ? "SAVED" : "PHOTO"}</small><strong>${level + 1}</strong><span class="level-stars">${done ? `${icon("star")}${icon("star")}${icon("star")}` : icon("camera")}</span>
      </button>`;
    }).join("");
    $$(".level-stop").forEach((button) => button.addEventListener("click", () => startLevel(Number(button.dataset.level))));
    showScreen("levels-screen");
    prepareRoom();
  }

  function prepareRoom() {
    $("#home-screen").classList.remove("is-finale");
    $(".home-hero").hidden = false;
    $("#adventure-button").hidden = false;
    $(".home-foot").hidden = false;
    $("#room-path").hidden = false;
    return travelTo(currentRoom.id, () => setRoom(currentRoom.id));
  }

  async function startLevel(level) {
    runToken++;
    const token = runToken;
    clearHints(); PoppyAudio.stop();
    currentLevel = Math.max(0, Math.min(5, level));
    currentRound = null; roundIndex = 0; accepting = false; locked = false; playing = true;
    attempt++;
    rounds = Array.from({ length: 3 }, (_, round) => createRound(currentRoom.id, currentLevel, round, attempt));
    $("#round-reward").hidden = true;
    $("#room-celebration").hidden = true;
    document.body.dataset.restoring = "false";
    setRoom(currentRoom.id);
    showScreen("game-screen");
    $("#room-prefix").textContent = `Memory Detective · Photo ${currentLevel + 1}`;
    $("#activity-title").textContent = currentRoom.name;
    $("#game-stage").innerHTML = "";
    $("#target-card").hidden = true;
    setSnap(false); setHintVisible(false);
    updateDots();
    await prepareRoom(currentRoom.bg);
    if (token === runToken) runRound(token);
  }
  function createRound(roomId, level, round, seed) {
    return roomId === "hall" ? makeHall(level, round, seed) : roomId === "atelier" ? makeAtelier(level, round, seed) : roomId === "gallery" ? makeGallery(level, round, seed) : makeMoon(level, round, seed);
  }
  function updateDots() {
    $("#round-dots").innerHTML = Array.from({ length: 3 }, (_, i) => `<span class="${i < roundIndex ? "done" : i === roundIndex ? "current" : ""}">${i < roundIndex ? icon("camera") : ""}</span>`).join("");
    $("#round-dots").setAttribute("aria-label", `${roundIndex} of 3 memories solved`);
  }
  async function runRound(token = runToken) {
    if (token !== runToken) return;
    currentRound = rounds[roundIndex];
    $("#game-screen").dataset.kind = currentRound.kind;
    $("#game-screen").dataset.round = String(roundIndex);
    $("#game-screen").dataset.level = String(currentLevel);
    $("#game-screen").dataset.phase = "study";
    delete $("#game-screen").dataset.answer;
    locked = false; accepting = false;
    $("#round-reward").hidden = true;
    $("#target-card").hidden = true;
    setHintVisible(false);
    updateDots();
    const room = currentRoom;
    setInstruction(`<strong>Look closely.</strong> Tap a picture to hear English!`);
    setSnap(true, "SNAP!");
    PoppyAudio.sfx("sparkle");
    if (currentRound.kind === "hall") renderHall(currentRound);
    else if (currentRound.kind === "atelier") renderAtelierLook(currentRound);
    else if (currentRound.kind === "gallery") renderGalleryLook(currentRound);
    else renderMoonLook(currentRound);
    activateWordMagic();
    $("#snap-button").onclick = () => snap(token);
    await narrate(room.key);
    if (token !== runToken || accepting || locked) return;
    if (currentLevel === 0 && roundIndex === 0) {
      hintTimeout = setTimeout(() => { if (!accepting && !locked && token === runToken) $("#snap-button").classList.add("help-hint"); }, FAST ? 500 : 3500);
    }
  }

  function pieceNode(piece, index, className = "scene-piece") {
    const size = piece.size || 16;
    const angle = Math.abs(piece.angle || 0);
    const padding = (Math.abs(Math.sin(angle * Math.PI / 180)) + Math.abs(Math.cos(angle * Math.PI / 180)) - 1) * size / 2;
    const margin = size / 2 + padding + 1.5;
    const x = Math.max(margin, Math.min(100 - margin, piece.x));
    return `<div class="${className}${piece.gone ? " is-gone" : ""}" data-index="${index}" data-id="${piece.object.id}" data-word="${piece.object.id}" style="--x:${x}%;--y:${piece.y}%;--size:${piece.size || 16}%;--angle:${piece.angle || 0}deg;--scale:${piece.scale || 1};--tint:${piece.tint || "#fff0dd"}"><img src="${assetFor(piece.object)}" alt="" draggable="false">${piece.extras || ""}</div>`;
  }
  function assetFor(piece) {
    if (piece.asset) return `assets/${piece.asset}`;
    if (piece.src) return piece.src.startsWith("assets/") ? piece.src : `assets/${piece.src}`;
    return `assets/${piece.id}.png`;
  }
  function makePhoto(pieces, className = "") {
    return `<div class="photo-scene ${className}">${pieces.map((piece, i) => pieceNode(piece, i)).join("")}</div>`;
  }
  function sceneDom(pieces, className = "") {
    return `<div class="photo-scene ${className}"><span class="snap-corner">${icon("camera")}YOUR MIND PHOTO</span>${pieces.map((piece, i) => pieceNode(piece, i)).join("")}</div>`;
  }
  function changedHall(round) {
    const pieces = round.pieces.map((piece) => ({ ...piece }));
    const target = pieces[round.targetIndex];
    if (round.mode === "missing" || round.change === "vanish") target.gone = true;
    else if (round.change === "move") {
      target.x = Math.min(87, target.x + (target.x > 50 ? -14 : 14));
      target.y = target.y > 50 ? target.y - 8 : target.y + 8;
    } else if (round.change === "size") target.scale = (round.targetIndex + round.pieces.length) % 2 ? .8 : 1.4;
    else if (round.change === "spin") target.angle = 150;
    else if (round.change === "swap") {
      const other = pieces[round.swapIndex];
      const { x, y } = target;
      target.x = other.x; target.y = other.y; other.x = x; other.y = y;
    }
    return pieces;
  }
  function hallPhoto(pieces, className = "") {
    return makePhoto(pieces.map((piece) => piece.gone ? { ...piece, extras: `<span class="empty-sparkle">${icon("magic")}</span>`, tint: "rgba(255,241,232,.15)" } : piece), className).replaceAll('alt=""', 'alt=""');
  }
  function renderHall(round) {
    $("#game-stage").innerHTML = `${sceneDom(round.pieces, "hall-photo")}<div class="photo-think-label">${icon("magic")}Tap a treasure<br>hear its word</div>`;
  }
  function renderHallQuestion(round) {
    const changed = changedHall(round);
    const missing = round.mode === "missing" || round.change === "vanish";
    $("#game-screen").dataset.answer = String(round.targetIndex);
    const label = missing ? "One treasure flew away. Touch its empty place!" : "One little thing changed. <strong>What is different?</strong>";
    setInstruction(label);
    $("#game-stage").innerHTML = sceneDom(changed, "hall-photo is-changed");
    // A moved or enlarged treasure may overlap a neighbour; keep its answer area reachable.
    $(`.scene-piece[data-index="${round.targetIndex}"]`, $("#game-stage")).style.zIndex = "20";
    $$(".scene-piece", $("#game-stage")).forEach((node, i) => {
      node.setAttribute("role", "button");
      node.tabIndex = 0;
      node.setAttribute("aria-label", `Treasure ${i + 1}`);
      if (changed[i].gone) { node.classList.add("is-gone", "missing-target"); node.style.pointerEvents = "auto"; }
      node.addEventListener("click", (event) => answerHall(i, event));
      node.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); node.click(); } });
    });
    $("#game-screen").dataset.phase = "answer";
    accepting = true;
    setHintVisible(true);
    narrate(missing ? "memory-missing" : "hall-question");
  }
  function answerHall(index, event) {
    if (!accepting || locked) return;
    if (index !== currentRound.targetIndex && !(currentRound.change === "swap" && index === currentRound.swapIndex)) {
      gentleWrong(event.currentTarget, currentRound.mode === "missing" || currentRound.change === "vanish" ? "hall-missing" : "hall-question");
      return;
    }
    accepting = false; locked = true;
    const node = event.currentTarget;
    node.classList.add("is-answer");
    const piece = currentRound.pieces[currentRound.targetIndex];
    if (currentRound.pieces[index].gone || currentRound.mode === "missing" || currentRound.change === "vanish") {
      node.classList.remove("is-gone");
      node.style.opacity = "1";
      node.style.background = "#fff0dd";
      $("img", node).style.opacity = "1";
    }
    const rect = node.getBoundingClientRect();
    burst(rect.x + rect.width / 2, rect.y + rect.height / 2, 30);
    PoppyAudio.sfx("correct");
    narrate(["correct", `object-${piece.object.id}`]);
    locked = false;
    finishRound(() => {
      const before = makePhoto(currentRound.pieces);
      const after = makePhoto(changedHall(currentRound));
      return `<div class="comparison-photo" style="--polaroid-angle:-4deg">${before}<small>Your mind photo</small></div><div class="comparison-photo" style="--polaroid-angle:4deg">${after}<small>Pippa's magic</small></div>`;
    }, `You spotted ${piece.object.name}!`);
  }

  const DRESS_STYLES = [
    { frame: "#e3a0ba", paper: "#f8ddea", brooch: "heart", friend: "animal-cat.png", word: "cat" },
    { frame: "#ac92cf", paper: "#e6dcf5", brooch: "star", friend: "animal-duck.png", word: "duck" },
    { frame: "#89c7b8", paper: "#d8f0e6", brooch: "bow", friend: "animal-bird.png", word: "bird" },
    { frame: "#d3a760", paper: "#fff0c9", brooch: "moon", friend: "animal-sheep.png", word: "sheep" },
  ];
  function makePortrait(style, round = currentRound) {
    const look = DRESS_STYLES[style % DRESS_STYLES.length];
    return `<div class="atelier-frame" style="--frame:${look.frame};--paper:${look.paper}">
      <span class="atelier-crown">${icon("crown")}</span><img src="assets/${round.portraitAsset}" alt="" draggable="false" data-word="poppy">
      <span class="atelier-brooch">${icon(look.brooch)}</span><img class="atelier-friend" src="assets/${look.friend}" alt="" data-word="${look.word}"><span class="atelier-shine"></span>
    </div>`;
  }
  function renderAtelierLook(round) {
    $("#game-stage").innerHTML = `<div class="atelier-look">${makePortrait(round.answerStyle, round)}<div class="photo-think-label">${icon("camera")}Tap Poppy<br> or her friend</div></div>`;
  }
  function renderAtelierQuestion(round) {
    setInstruction("Which portrait is <strong>exactly</strong> like your photo?");
    const order = shuffle([0, 1, 2].map((i) => round.choices[i]));
    $("#game-stage").innerHTML = `<div class="atelier-choices">${order.map((style, i) => `<button class="atelier-choice" type="button" data-style="${style}" data-correct="${style === round.answerStyle}" style="--card-angle:${[-4, 2, -1][i]}deg"><span class="visually-hidden">Royal portrait ${i + 1}</span>${makePortrait(style, round)}</button>`).join("")}</div>`;
    $$(".atelier-choice").forEach((button) => button.addEventListener("click", () => {
      if (!accepting || locked) return;
      if (Number(button.dataset.style) !== currentRound.answerStyle) return gentleWrong(button, "atelier-question");
      accepting = false; locked = true;
      button.classList.add("correct");
      const rect = button.getBoundingClientRect(); burst(rect.x + rect.width / 2, rect.y + rect.height / 2, 32);
      PoppyAudio.sfx("correct"); narrate("correct"); locked = false;
      finishRound(() => `<div class="reward-portrait">${makePortrait(currentRound.answerStyle)}</div>`, "Every little detail matches!");
    }));
    $("#game-screen").dataset.phase = "answer";
    accepting = true; setHintVisible(true); narrate("atelier-question");
  }

  function renderGalleryLook(round) {
    $("#game-stage").innerHTML = `<div class="display-board ${round.items.length > 4 ? "is-multi" : ""}"><div class="shelf-grid" style="grid-template-columns:repeat(${round.columns},1fr)">${round.items.map((item, i) => `<div class="shelf-slot" data-slot="${i}" data-word="${item.id}"><img src="${assetFor(item)}" alt=""></div>`).join("")}</div></div><div class="photo-think-label">${icon("magic")}Tap a treasure<br>hear its word</div>`;
  }
  function renderGalleryQuestion(round) {
    setInstruction("Put every treasure back. <strong>Drag or tap, tap!</strong>");
    const trayItems = round.items.map((_, i) => i).sort(() => Math.random() - .5);
    $("#game-stage").innerHTML = `<div class="display-board ${round.items.length > 4 ? "is-multi" : ""}"><div class="shelf-grid" style="grid-template-columns:repeat(${round.columns},1fr)">${round.items.map((_, i) => `<button class="shelf-slot" type="button" data-slot="${i}" data-correct="${i === 0}" aria-label="Empty memory place ${i + 1}"></button>`).join("")}</div></div><div class="treasure-tray ${round.items.length > 4 ? "is-multi" : ""}">${trayItems.map((i) => `<button class="tray-piece" type="button" data-item="${i}" aria-label="${round.items[i].name}"><img src="${assetFor(round.items[i])}" alt="" draggable="false"></button>`).join("")}</div>`;
    let selected = null;
    let dragging = null;
    const selectPiece = (button) => {
      if (locked || !accepting || button.classList.contains("placed")) return;
      selected?.classList.remove("selected");
      selected = button; button.classList.add("selected"); PoppyAudio.sfx("tap");
    };
    const place = async (slot, button) => {
      if (!button || button.classList.contains("placed") || locked || !accepting) return;
      const token = runToken;
      const round = currentRound;
      const itemIndex = Number(button.dataset.item);
      const slotIndex = Number(slot.dataset.slot);
      if (itemIndex !== slotIndex) { gentleWrong(slot, "gallery-question", false); return; }
      const item = currentRound.items[itemIndex];
      slot.classList.add("placed");
      slot.innerHTML = `<img src="${assetFor(item)}" alt=""><span class="slot-check">${icon("camera")}</span>`;
      button.classList.add("placed"); button.classList.remove("selected"); button.disabled = true;
      if (selected === button) selected = null;
      const rect = slot.getBoundingClientRect(); burst(rect.x + rect.width / 2, rect.y + rect.height / 2, 13);
      PoppyAudio.sfx("sparkle");
      await wait(280);
      if (token !== runToken || !playing || round !== currentRound) return;
      locked = false;
      if ($$(".shelf-slot.placed", $("#game-stage")).length === currentRound.items.length) {
        accepting = false; PoppyAudio.sfx("correct"); narrate("correct");
        finishRound(() => `<div class="comparison-photo" style="--polaroid-angle:-3deg">${renderStaticDisplay(currentRound)}</div><div class="comparison-photo" style="--polaroid-angle:3deg">${renderStaticDisplay(currentRound, true)}<small>Every treasure remembered!</small></div>`, "The royal display is perfect!");
      }
    };
    $$(".tray-piece").forEach((button) => {
      button.addEventListener("click", () => selectPiece(button));
      button.addEventListener("pointerdown", (event) => {
        if (!accepting || locked || button.classList.contains("placed")) return;
        dragging = { button, pointerId: event.pointerId, ghost: null, moved: false, x: event.clientX, y: event.clientY };
        button.setPointerCapture(event.pointerId);
      });
      button.addEventListener("pointermove", (event) => {
        if (!dragging || dragging.button !== button) return;
        if (!dragging.moved && Math.hypot(event.clientX - dragging.x, event.clientY - dragging.y) < 8) return;
        dragging.moved = true;
        if (!dragging.ghost) {
          dragging.ghost = document.createElement("img"); dragging.ghost.className = "drag-ghost"; dragging.ghost.src = assetFor(currentRound.items[Number(button.dataset.item)]); document.body.append(dragging.ghost);
        }
        dragging.ghost.style.left = `${event.clientX}px`; dragging.ghost.style.top = `${event.clientY}px`;
        $$(".drop-active").forEach((node) => node.classList.remove("drop-active"));
        document.elementFromPoint(event.clientX, event.clientY)?.closest(".shelf-slot")?.classList.add("drop-active");
      });
      const drop = (event) => {
        if (!dragging || dragging.button !== button) return;
        const wasMoved = dragging.moved;
        const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest(".shelf-slot");
        dragging.ghost?.remove(); dragging = null;
        $$(".drop-active").forEach((node) => node.classList.remove("drop-active"));
        if (wasMoved && slot) {
          selectPiece(button);
          place(slot, button);
        }
      };
      button.addEventListener("pointerup", drop);
      button.addEventListener("pointercancel", () => { dragging?.ghost?.remove(); dragging = null; });
    });
    $$(".shelf-slot").forEach((slot) => slot.addEventListener("click", () => {
      if (!selected) {
        setInstruction("First tap a treasure, then tap its special place!");
        $$(".tray-piece").forEach((piece) => piece.classList.add("help-hint"));
        setTimeout(() => $$(".tray-piece").forEach((piece) => piece.classList.remove("help-hint")), 1500);
        return;
      }
      place(slot, selected);
    }));
    $("#game-screen").dataset.phase = "answer";
    accepting = true; setHintVisible(true); narrate("gallery-question");
  }
  function renderStaticDisplay(round, sparkle = false) {
    return `<div class="display-board ${sparkle ? "is-answer" : ""} ${round.items.length > 4 ? "is-multi" : ""}"><div class="shelf-grid" style="grid-template-columns:repeat(${round.columns},1fr)">${round.items.map((item) => `<div class="shelf-slot placed"><img src="${assetFor(item)}" alt=""></div>`).join("")}</div></div>`;
  }

  function renderGem(gem, className = "") {
    return `<span class="gem-piece ${className}" style="--angle:${gem.angle || 0}deg;--gem-color:${gem.color}"><img src="${assetFor(gem)}" alt="" draggable="false"></span>`;
  }
  function moonPhoto(round, className = "", found = false) {
    return `<div class="photo-scene moonbeam-photo ${className}">${round.gems.map((gem) => `<div class="scene-piece" data-id="${gem.id}" data-word="${gem.id}" style="--x:${gem.x}%;--y:${gem.y}%;--size:${gem.size}%">${renderGem(gem, found && gem.missing ? "is-answer" : "")}</div>`).join("")}</div>`;
  }
  function renderMoonLook(round) {
    $("#game-stage").innerHTML = `${moonPhoto(round)}<div class="photo-think-label">${icon("magic")}Tap a treasure<br>hear its word</div>`;
  }
  function renderMoonQuestion(round) {
    setInstruction("Move your moonbeam. <strong>Find the missing treasure!</strong>");
    const target = round.gems.find((gem) => gem.missing);
    $("#game-stage").innerHTML = `<div class="photo-scene moonbeam-photo is-dark" style="--beam-x:50%;--beam-y:50%">${round.gems.filter((gem) => !gem.missing).map((gem) => `<div class="scene-piece" style="--x:${gem.x}%;--y:${gem.y}%;--size:${gem.size}%">${renderGem(gem)}</div>`).join("")}<div class="beam-shade"></div><div class="beam-ring"></div><button class="scene-piece missing-target" type="button" data-id="${target.id}" aria-label="The missing treasure's place" style="--x:${target.x}%;--y:${target.y}%;--size:${target.size}%;background:rgba(255,241,200,.03);border-color:rgba(255,240,185,.15);box-shadow:none"></button></div>`;
    $("#target-card").innerHTML = `<img src="${assetFor(target)}" alt=""><span>FIND THE</span><strong>${target.name.replace(/^(a|the) /, "")}</strong>`;
    $("#target-card").hidden = false;
    const scene = $(".moonbeam-photo");
    scene.style.touchAction = "none";
    const move = (event) => {
      if (!accepting) return;
      const rect = scene.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100));
      const y = Math.max(0, Math.min(100, (event.clientY - rect.top) / rect.height * 100));
      scene.style.setProperty("--beam-x", `${x}%`); scene.style.setProperty("--beam-y", `${y}%`);
    };
    scene.addEventListener("pointermove", move);
    scene.addEventListener("pointerdown", move);
    $(".missing-target", scene).addEventListener("click", (event) => {
      if (!accepting || locked) return;
      accepting = false;
      event.currentTarget.innerHTML = renderGem(target);
      event.currentTarget.classList.add("is-answer");
      event.currentTarget.style.background = "transparent";
      scene.classList.add("found");
      burst(event.clientX || innerWidth / 2, event.clientY || innerHeight / 2, 28);
      PoppyAudio.sfx("correct"); narrate(["correct", `object-${target.id}`]);
      finishRound(() => `<div class="comparison-photo" style="--polaroid-angle:-4deg">${moonPhoto(round)}<small>Your mind photo</small></div><div class="comparison-photo" style="--polaroid-angle:4deg">${moonPhoto(round, "", true)}<small>Found by moonlight!</small></div>`, `You found ${target.name}!`);
    });
    $("#game-screen").dataset.phase = "answer";
    accepting = true; setHintVisible(true); narrate("moon-question");
  }

  function snap(token) {
    if (token !== runToken || !playing || accepting || locked || !currentRound) return;
    locked = true; clearHints(); hideWord();
    $("#snap-button").classList.remove("help-hint");
    setSnap(false);
    PoppyAudio.sfx("snap");
    const flash = $("#camera-flash"); flash.classList.remove("snap"); void flash.offsetWidth; flash.classList.add("snap");
    const stage = $("#game-stage"); stage.classList.add("photo-snapped");
    burst(innerWidth / 2, innerHeight * .48, 20);
    setTimeout(() => {
      stage.classList.remove("photo-snapped");
      if (token !== runToken) return;
      locked = false;
      if (currentRound.kind === "hall") renderHallQuestion(currentRound);
      else if (currentRound.kind === "atelier") renderAtelierQuestion(currentRound);
      else if (currentRound.kind === "gallery") renderGalleryQuestion(currentRound);
      else renderMoonQuestion(currentRound);
    }, FAST ? 40 : 650);
  }
  async function gentleWrong(element, promptKey, reset = true) {
    if (locked) return;
    const token = runToken;
    const round = currentRound;
    locked = true;
    element.classList.remove("answer-wrong"); void element.offsetWidth; element.classList.add("answer-wrong");
    PoppyAudio.sfx("oops");
    setInstruction("Good try! <strong>Look once more.</strong>");
    narrate("try-again");
    await wait(900);
    if (!playing || token !== runToken || round !== currentRound) { locked = false; return; }
    if (reset) {
      $("#game-screen").dataset.phase = "study";
      $("#target-card").hidden = true;
      setHintVisible(false);
      setSnap(true, "SNAP AGAIN");
      if (currentRound.kind === "hall") renderHall(currentRound);
      else if (currentRound.kind === "atelier") renderAtelierLook(currentRound);
      else if (currentRound.kind === "gallery") renderGalleryLook(currentRound);
      else renderMoonLook(currentRound);
      activateWordMagic();
      accepting = false; locked = false;
      await narrate(currentRoom.key);
    } else {
      setInstruction("Try another special place. <strong>You can do it!</strong>");
      locked = false;
    }
  }
  async function finishRound(content, caption) {
    if (!playing) return;
    const token = runToken;
    accepting = false;
    setHintVisible(false);
    $("#target-card").hidden = true;
    await wait(650);
    if (token !== runToken || !playing) return;
    $("#round-reward").hidden = false;
    $("#reward-content").innerHTML = content();
    $("#reward-caption").textContent = caption;
    PoppyAudio.sfx("correct");
    const rect = $("#reward-caption").getBoundingClientRect(); burst(innerWidth / 2, rect.y, 36);
    await wait(1800);
    if (token !== runToken || !playing) return;
    $("#round-reward").hidden = true;
    roundIndex++;
    updateDots();
    if (roundIndex < rounds.length) runRound(token);
    else celebrateLevel();
  }
  function celebrateLevel() {
    playing = false; accepting = false; locked = false;
    const key = `${currentRoom.id}-${currentLevel}`;
    const first = !save.completed[key];
    if (first) {
      save.stars++;
      save.completed[key] = Date.now();
      const photoId = `${currentRoom.id}-${Math.floor(currentLevel / 2)}`;
      if (!save.album.includes(photoId)) save.album.push(photoId);
      if (Object.keys(save.completed).length >= 24) save.secret = true;
      persist();
    }
    updateHud();
    document.body.dataset.restored = "true";
    document.body.dataset.restoring = "true";
    $("#celebration-title").textContent = `${currentRoom.name} is sparkling!`;
    $("#celebration-text").textContent = first ? `${currentRoom.caption} A glittering photo flew into your album.` : "You caught that memory again. Your palace loves your visit!";
    $("#celebration-stars").innerHTML = `${icon("star")}${icon("star")}${icon("star")}`;
    const secretNow = save.secret && (key === "moon-5" || !localStorage.getItem("secret-palace-seen"));
    if (secretNow) {
      try { localStorage.setItem("secret-palace-seen", "1"); } catch { /* Optional flag. */ }
    }
    $("#secret-unlock").hidden = !secretNow;
    $("#secret-button").hidden = !save.secret;
    $("#next-button-title").textContent = currentLevel < 5 ? "The next magic doorway" : "Walk into another room";
    $("#next-button-subtitle").textContent = currentLevel < 5 ? `Photo ${currentLevel + 2} is waiting` : "Choose your next palace adventure";
    $("#room-celebration").hidden = false;
    setHintVisible(false);
    confetti(70);
    narrate(secretNow ? ["room-restored", "secret-unlocked"] : "room-restored");
    burst(innerWidth * .65, innerHeight * .45, 60);
  }
  function openAlbum() {
    runToken++; PoppyAudio.stop(); clearHints();
    setRoom("exterior");
    $("#album-grid").innerHTML = STORIES.map((story, index) => {
      const unlocked = save.album.includes(story.id);
      const room = ROOMS.find((entry) => entry.id === story.id.split("-")[0]);
      return `<button class="album-photo ${unlocked ? "" : "locked"}" type="button" data-story="${story.id}" ${unlocked ? "" : "disabled"} aria-label="${unlocked ? `Open the story: ${story.title}` : "A locked story memory"}" style="--angle:${(index % 2 ? 1 : -1) * (index % 3 + 1)}deg"><img src="assets/${room.bg}" alt=""><strong>${unlocked ? story.title : "A secret story"}</strong><small>${unlocked ? "Listen & learn" : "Keep remembering"}</small></button>`;
    }).join("");
    $$(".album-photo:not(.locked)").forEach((button) => button.addEventListener("click", () => openStory(button.dataset.story)));
    showScreen("album-screen");
    narrate("album");
  }
  let activeStory = null;
  function openStory(id) {
    const story = STORIES.find((entry) => entry.id === id);
    if (!story || !save.album.includes(id)) return;
    activeStory = story;
    lastFocus = document.activeElement;
    runToken++;
    PoppyAudio.stopNarration();
    setRoom(story.id.split("-")[0]);
    $("#story-title").textContent = story.title;
    $("#story-text").textContent = story.text;
    $("#story-actors").innerHTML = story.actors.map((asset, index) => `<img src="assets/${asset}" alt="" style="--actor-order:${index}">`).join("");
    $("#story-words").innerHTML = story.words.map((word) => `<button type="button" data-story-word="${word}" aria-label="Hear the word ${WORDS[word].word}">${icon("sound")}<span>${WORDS[word].word}</span></button>`).join("");
    $$("[data-story-word]").forEach((button) => button.addEventListener("click", () => {
      button.classList.remove("word-pop"); void button.offsetWidth; button.classList.add("word-pop");
      narrate(`word-${button.dataset.storyWord}`);
    }));
    $("#story-viewer").hidden = false;
    $("#story-close").focus({ preventScroll: true });
    burst(innerWidth / 2, innerHeight * .3, 28);
    narrate(`story-${story.id}`);
  }
  function closeStory() {
    if ($("#story-viewer").hidden) return;
    runToken++;
    activeStory = null;
    PoppyAudio.stopNarration();
    $("#story-viewer").hidden = true;
    setRoom("exterior");
    lastFocus?.focus({ preventScroll: true });
    lastFocus = null;
  }
  function openSecret() {
    runToken++;
    PoppyAudio.stop();
    $("#room-celebration").hidden = true;
    setRoom("exterior");
    setRoom("rainbow");
    showScreen("home-screen");
    $("#home-screen").classList.add("is-finale");
    $(".home-hero").hidden = true;
    $("#adventure-button").hidden = true;
    $(".home-foot").hidden = true;
    $("#room-path").innerHTML = `<div class="rainbow-finale"><div class="rainbow-arch"></div><span class="finale-crown">${icon("crown")}</span><h2>You remembered a whole world.</h2><p>Princess Poppy made you the Royal Memory Detective!</p><span class="finale-keepsake">24 magical memories · 12 English stories · Forever yours</span><div class="finale-friends"><img src="assets/friend-princess.png" alt="Princess Poppy"><img src="assets/friend-unicorn.png" alt="Poppy's unicorn"></div><button class="adventure-button" id="finale-play" type="button"><span class="camera-seal">${icon("magic")}</span><span><strong>Make more magic</strong><small>Your palace is always changing</small></span></button></div>`;
    $("#finale-play").addEventListener("click", openHome);
    confetti(100); narrate("secret-welcome");
    document.body.dataset.restored = "true";
  }
  function fairyHint() {
    if (!accepting || !currentRound) return;
    PoppyAudio.sfx("sparkle");
    if (currentRound.kind === "hall") {
      const node = $(`.scene-piece[data-index="${currentRound.targetIndex}"]`, $("#game-stage"));
      node?.classList.add("answer-hint");
      narrate(currentRound.mode === "missing" || currentRound.change === "vanish" ? "hint-missing" : "hint-hall");
    } else if (currentRound.kind === "atelier") {
      $(`.atelier-choice[data-correct="true"]`)?.classList.add("answer-hint");
      narrate("hint-atelier");
    } else if (currentRound.kind === "gallery") {
      let placedIndex = 0;
      currentRound.items.forEach((_, i) => { if (!$(`.shelf-slot[data-slot="${i}"]`)?.classList.contains("placed")) placedIndex = i; });
      $(`.tray-piece[data-item="${placedIndex}"]`)?.classList.add("answer-hint");
      $(`.shelf-slot[data-slot="${placedIndex}"]`)?.classList.add("selected-home");
      narrate("hint-gallery");
    } else {
      $(".missing-target")?.classList.add("answer-hint");
      narrate("hint-moon");
    }
  }

  // Motion is part of the world, not just decoration on a results screen.
  for (let i = 0; i < 44; i++) {
    const star = document.createElement("i");
    star.style.setProperty("--x", `${Math.random() * 100}%`); star.style.setProperty("--y", `${Math.random() * 96}%`);
    star.style.setProperty("--s", `${1 + Math.random() * 3}px`); star.style.setProperty("--t", `${1.8 + Math.random() * 3}s`); star.style.setProperty("--delay", `${-Math.random() * 5}s`);
    star.style.setProperty("--c", i % 4 === 0 ? "#ffe6ac" : "#fffde8");
    $("#world-twinkles").append(star);
  }
  for (let i = 0; i < 15; i++) {
    const petal = document.createElement("i");
    petal.style.setProperty("--x", `${Math.random() * 100}%`); petal.style.setProperty("--t", `${10 + Math.random() * 15}s`); petal.style.setProperty("--delay", `${-Math.random() * 18}s`);
    if (i % 3 === 0) petal.style.background = "linear-gradient(#fff6c9,#ddcbab)";
    $("#world-petals").append(petal);
  }
  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("is-backgrounded", document.hidden);
    if (document.hidden) PoppyAudio.stopMusic();
    else if (PoppyAudio.enabled && PoppyAudio.unlocked) PoppyAudio.startMusic();
  });
  $("#adventure-button").addEventListener("click", () => {
    PoppyAudio.ensureContext();
    const next = nextLevel();
    if (next) openLevels(next.room); else openSecret();
  });
  $("#home-button").addEventListener("click", openHome);
  $("#album-button").addEventListener("click", openAlbum);
  $("#album-back").addEventListener("click", openHome);
  $("#word-magic").addEventListener("click", () => speakWord(lastWord, $(".word-speaking")));
  $("#story-close").addEventListener("click", closeStory);
  $("#story-viewer").addEventListener("click", (event) => { if (event.target === $("#story-viewer")) closeStory(); });
  $("#story-listen").addEventListener("click", () => { if (activeStory) narrate(`story-${activeStory.id}`); });
  $("#next-level-button").addEventListener("click", () => {
    $("#room-celebration").hidden = true;
    if (currentLevel < 5) startLevel(currentLevel + 1);
    else openLevels((ROOMS.indexOf(currentRoom) + 1) % ROOMS.length);
  });
  $("#celebration-home").addEventListener("click", openHome);
  $("#secret-button").addEventListener("click", openSecret);
  $("#fairy-hint").addEventListener("click", fairyHint);
  $("#fairy-guide").addEventListener("click", () => fairy("Take a picture with your eyes. You do not have to hurry!", "welcome"));
  $("#fairy-speech").addEventListener("click", () => { $("#fairy-speech").hidden = true; });
  $("#sound-button").innerHTML = soundIcons;
  $("#sound-button").addEventListener("click", () => {
    PoppyAudio.setEnabled(!PoppyAudio.enabled);
    $("#sound-button").innerHTML = `<svg viewBox="0 0 48 48"><use href="#i-${PoppyAudio.enabled ? "sound" : "mute"}"></use></svg>`;
    $("#sound-button").setAttribute("aria-label", PoppyAudio.enabled ? "Sound on" : "Sound off");
    PoppyAudio.sfx("tap");
  });
  document.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) PoppyAudio.sfx("tap");
  }, { passive: true });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") { if (!$("#story-viewer").hidden) closeStory(); else openHome(); } });

  $("#narration-data").remove();
  openHome();
})();
