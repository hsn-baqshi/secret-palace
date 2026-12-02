const { test, expect } = require("@playwright/test");

async function home(page) {
  await page.goto("/?fast=1", { waitUntil: "networkidle" });
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator(".room-door")).toHaveCount(4);
}

async function startRoom(page, room, level = 0) {
  await page.locator(".room-door").nth(room).click();
  await expect(page.locator(".level-stop")).toHaveCount(6);
  await page.locator(".level-stop").nth(level).click();
  await expect(page.locator("#game-screen")).toBeVisible();
  await expect(page.locator("#snap-row")).toBeVisible();
}

async function takeSnap(page) {
  await page.getByRole("button", { name: /SNAP/ }).click();
  await expect(page.locator("#game-screen")).toHaveAttribute("data-phase", "answer");
}

async function solveRound(page, expectedRound) {
  await expect(page.locator("#game-screen")).toHaveAttribute("data-round", String(expectedRound));
  await expect(page.locator("#snap-row")).toBeVisible();
  await takeSnap(page);
  const kind = await page.locator("#game-screen").getAttribute("data-kind");
  if (kind === "hall") {
    await expect(page.locator("#game-stage .scene-piece[role=button]")).not.toHaveCount(0);
    const index = await page.locator("#game-screen").getAttribute("data-answer");
    const answer = page.locator(`#game-stage .scene-piece[data-index="${index}"]`);
    expect(await answer.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest(".scene-piece") === node;
    })).toBe(true);
    await answer.click();
  } else if (kind === "atelier") {
    await expect(page.locator(".atelier-choice")).toHaveCount(3);
    await page.locator('.atelier-choice[data-correct="true"]').click();
  } else if (kind === "gallery") {
    await page.waitForSelector(".tray-piece");
    while (await page.locator(".tray-piece:not(.placed)").count()) {
      await page.locator(".tray-piece:not(.placed)").first().click();
      const index = await page.locator(".tray-piece.selected:not(.placed)").getAttribute("data-item");
      await page.locator(`.shelf-slot[data-slot="${index}"]`).click();
      await expect(page.locator(`.shelf-slot[data-slot="${index}"]`)).toHaveClass(/placed/);
      await page.waitForTimeout(60);
    }
  } else {
    await expect(page.locator(".moonbeam-photo.is-dark")).toBeVisible();
    await page.locator(".missing-target").click();
  }
  await page.waitForFunction((round) => Number(document.querySelector("#game-screen").dataset.round) > round || !document.querySelector("#room-celebration").hidden, expectedRound);
}

async function completeRoom(page, room, level = 0) {
  await startRoom(page, room, level);
  for (let round = 0; round < 3; round++) await solveRound(page, round);
  await expect(page.locator("#room-celebration")).toBeVisible();
  await expect(page.locator("#celebration-stars svg")).toHaveCount(3);
}

test("the moving palace has four real rooms and six photographs in each", async ({ page }) => {
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await home(page);
  await expect(page).toHaveTitle("Princess Poppy's Secret Palace");
  await expect(page.locator("body")).toHaveAttribute("data-room", "exterior");
  await expect(page.locator(".world")).toHaveCSS("animation-name", "breathing-world");
  await page.locator("#adventure-button").click();
  await expect(page.locator(".level-stop")).toHaveCount(6);
  expect(await page.locator(".level-stop:disabled").count()).toBe(0);
  expect(errors).toEqual([]);
});

test("four different rooms restore their environment and save album photos", async ({ page }) => {
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await home(page);
  for (let room = 0; room < 4; room++) {
    await completeRoom(page, room);
    await expect(page.locator("body")).toHaveAttribute("data-restoring", "true");
    await expect(page.locator("#stars-count")).toHaveText(String(room + 1));
    await page.locator("#celebration-home").click();
    await expect(page.locator(".room-door")).toHaveCount(4);
  }
  await page.locator("#album-button").click();
  await expect(page.locator(".album-photo:not(.locked)")).toHaveCount(4);
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#album-button").click();
  await expect(page.locator(".album-photo:not(.locked)")).toHaveCount(4);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("poppy-secret-palace-v1")).stars)).toBe(4);
  expect(errors).toEqual([]);
});

test("a wrong magical change lets the child study and snap again", async ({ page }) => {
  await home(page); await startRoom(page, 0);
  await takeSnap(page);
  const target = Number(await page.locator("#game-screen").getAttribute("data-answer"));
  const choices = await page.locator("#game-stage .scene-piece[role=button]").count();
  await page.locator(`#game-stage .scene-piece[data-index="${(target + 2) % choices}"]`).click();
  await expect(page.locator("#instruction")).toContainText("Good try");
  await page.waitForFunction(() => !document.querySelector("#snap-row").hidden);
  await expect(page.locator(".photo-think-label")).toBeVisible();
  await takeSnap(page);
  await page.locator(`#game-stage .scene-piece[data-index="${target}"]`).click();
  await page.waitForFunction(() => document.querySelector("#game-screen").dataset.round === "1");
});

test("gallery supports real pointer dragging as well as tap-tap", async ({ page }) => {
  await home(page); await startRoom(page, 2);
  await takeSnap(page);
  await expect(page.locator(".tray-piece")).toHaveCount(4);
  const item = page.locator(".tray-piece").first();
  const index = await item.getAttribute("data-item");
  const slot = page.locator(`.shelf-slot[data-slot="${index}"]`);
  const from = await item.boundingBox(); const to = await slot.boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 25, from.y - 20, { steps: 5 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 14 });
  await expect(page.locator(".drag-ghost")).toBeVisible();
  await page.mouse.up();
  await expect(slot).toHaveClass(/placed/);
  await expect(page.locator(".drag-ghost")).toHaveCount(0);
  await page.locator(".tray-piece:not(.placed)").first().click();
  const next = await page.locator(".tray-piece.selected").getAttribute("data-item");
  await page.locator(`.shelf-slot[data-slot="${next}"]`).click();
  await expect(page.locator(`.shelf-slot[data-slot="${next}"]`)).toHaveClass(/placed/);
});

test("the moonbeam follows a touch and finds the remembered space", async ({ page }) => {
  await home(page); await startRoom(page, 3);
  await takeSnap(page);
  const scene = page.locator(".moonbeam-photo.is-dark");
  await expect(scene).toBeVisible();
  const box = await scene.boundingBox();
  await page.touchscreen.tap(box.x + 40, box.y + 45);
  const before = await scene.evaluate((node) => node.style.getPropertyValue("--beam-x"));
  expect(before).not.toBe("50%");
  await page.locator("#target-card img").waitFor({ state: "visible" });
  await expect.poll(() => page.locator("#target-card img").evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  await page.locator(".missing-target").click();
  await expect(scene).toHaveClass(/found/);
});

test("fairy hints help without answering, and leaving cancels an old retry", async ({ page }) => {
  await home(page); await startRoom(page, 1);
  await takeSnap(page);
  await page.locator("#fairy-hint").click();
  await expect(page.locator(".atelier-choice.answer-hint")).toHaveCount(1);
  await page.locator('.atelier-choice[data-correct="false"]').first().click();
  await page.locator("#home-button").click();
  await startRoom(page, 3);
  await page.waitForTimeout(1000);
  await expect(page.locator("#game-screen")).toHaveAttribute("data-kind", "moon");
  await expect(page.locator("#snap-row")).toBeVisible();
  await expect(page.locator(".atelier-choice")).toHaveCount(0);
});

test("all 24 photographs unlock the secret Rainbow Room and all 12 album pages", async ({ page }) => {
  test.setTimeout(300000);
  await home(page);
  for (let room = 0; room < 4; room++) {
    for (let level = 0; level < 6; level++) {
      await completeRoom(page, room, level);
      await page.locator("#celebration-home").click();
    }
  }
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("poppy-secret-palace-v1")).secret)).toBe(true);
  await expect(page.locator(".home-secret")).toBeVisible();
  await page.locator("#album-button").click();
  await expect(page.locator(".album-photo:not(.locked)")).toHaveCount(12);
  await page.locator("#album-back").click();
  await page.locator(".home-secret").click();
  await expect(page.locator(".rainbow-finale")).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-room", "rainbow");
});

test("portrait and short-landscape tablets keep every target inside the screen", async ({ page }) => {
  await home(page);
  for (const size of [{ width: 820, height: 1180 }, { width: 1024, height: 600 }]) {
    await page.setViewportSize(size);
    for (const selector of [".adventure-button", ".room-door", ".album-button"]) {
      const buttons = page.locator(selector);
      for (let i = 0; i < await buttons.count(); i++) expect(await buttons.nth(i).evaluate((node) => { const r = node.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })).toBe(true);
    }
    await startRoom(page, 0);
    await takeSnap(page);
    const piece = page.locator("#game-stage .scene-piece").first();
    expect(await piece.evaluate((node) => { const r = node.getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })).toBe(true);
    await page.locator("#home-button").click();
  }
});

test("the hardest answers remain reachable on a phone and short landscape tablet", async ({ page }) => {
  await home(page);
  for (const size of [{ width: 390, height: 844 }, { width: 1024, height: 600 }]) {
    await page.setViewportSize(size);
    await startRoom(page, 0, 5); await takeSnap(page);
    const hallAnswer = page.locator(`#game-stage .scene-piece[data-index="${await page.locator("#game-screen").getAttribute("data-answer")}"]`);
    const hallBox = await hallAnswer.boundingBox();
    expect(hallBox.width).toBeGreaterThanOrEqual(43);
    expect(await hallAnswer.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight && document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest(".scene-piece") === node;
    })).toBe(true);
    await page.locator("#home-button").click();

    await startRoom(page, 1, 5); await takeSnap(page);
    for (let index = 0; index < 3; index++) {
      expect(await page.locator(".atelier-choice").nth(index).evaluate((node) => {
        const box = node.getBoundingClientRect();
        return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
      })).toBe(true);
    }
    await page.locator("#home-button").click();

    await startRoom(page, 3, 5); await takeSnap(page);
    const moonAnswer = page.locator(".missing-target");
    expect(await moonAnswer.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight && document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest(".missing-target") === node;
    })).toBe(true);
    await page.locator("#home-button").click();
  }
});

test("Pippa teaches repeatable English words without changing a mind photo", async ({ page }) => {
  const errors = []; page.on("pageerror", (error) => errors.push(error.message));
  await home(page); await startRoom(page, 0);
  const first = page.locator("#game-stage .scene-piece").first();
  const original = await first.getAttribute("style");
  const word = await first.getAttribute("data-word");
  await first.click();
  await expect(page.locator("#word-magic")).toBeVisible();
  await expect(page.locator("#word-name")).not.toBeEmpty();
  expect(await first.getAttribute("style")).toBe(original);
  expect((await page.request.get(`/assets/audio/word-${word}.mp3`)).ok()).toBe(true);
  await page.locator("#word-magic").click();
  await expect(page.locator("#word-magic")).toBeVisible();
  const arrangement = await page.locator("#game-stage .scene-piece").evaluateAll((nodes) => nodes.map((node) => node.dataset.id).join(","));
  await solveRound(page, 0);
  await expect(page.locator("#word-magic")).toBeHidden();
  const nextArrangement = await page.locator("#game-stage .scene-piece").evaluateAll((nodes) => nodes.map((node) => node.dataset.id).join(","));
  expect(nextArrangement).not.toBe(arrangement);
  await page.locator("#home-button").click(); await startRoom(page, 1);
  const portrait = page.locator(".atelier-frame > img:not(.atelier-friend)").first();
  const friend = page.locator(".atelier-friend").first();
  expect(await portrait.evaluate((node) => node.getBoundingClientRect().width > node.parentElement.querySelector(".atelier-friend").getBoundingClientRect().width * 2)).toBe(true);
  await portrait.click(); await expect(page.locator("#word-name")).toHaveText("Poppy");
  await expect.poll(() => page.locator("#word-image").evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  expect(await page.locator("#word-image").getAttribute("src")).toContain("princess-memory-portrait.png");
  await friend.click(); await expect(page.locator("#word-name")).not.toHaveText("Poppy");
  expect(errors).toEqual([]);
});

test("an album memory opens an animated narrated animal story with word practice", async ({ page }) => {
  await home(page); await completeRoom(page, 0);
  await page.locator("#celebration-home").click(); await page.locator("#album-button").click();
  await page.locator('[data-story="hall-0"]').click();
  await expect(page.locator("#story-viewer")).toBeVisible();
  await expect(page.locator("#story-title")).toHaveText("The Royal Cat");
  await expect(page.locator("#story-text")).toContainText("royal cat");
  await expect(page.locator("#story-actors img")).toHaveCount(3);
  await expect.poll(() => page.locator("#story-actors img").evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
  expect((await page.request.get("/assets/audio/story-hall-0.mp3")).ok()).toBe(true);
  await page.locator('[data-story-word="cat"]').click();
  await expect(page.locator("#story-viewer")).toBeVisible();
  await page.locator("#story-listen").click();
  await page.locator("#story-close").click();
  await expect(page.locator("#story-viewer")).toBeHidden();
  await expect(page.locator("#album-screen")).toBeVisible();
});

test("the nine-treasure gallery stays touch-sized on desktop, tablets and a phone", async ({ page }) => {
  await home(page);
  for (const size of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 1024, height: 600 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size);
    await startRoom(page, 2, 5); await takeSnap(page);
    await expect(page.locator(".tray-piece")).toHaveCount(9);
    for (let i = 0; i < 9; i++) {
      const box = await page.locator(".tray-piece").nth(i).boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(43);
      expect(box.height).toBeGreaterThanOrEqual(43);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(size.width + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(size.height + 1);
    }
    const tray = await page.locator(".treasure-tray").boundingBox();
    expect(tray.y + tray.height).toBeLessThanOrEqual(size.height - 10);
    await page.screenshot({ path: `store-assets/screenshots/gallery-nine-${size.width}x${size.height}.png`, animations: "disabled" });
    await page.locator("#home-button").click();
  }
});

test("Secret Palace upgrades preserve Memory Garden and other caches", async ({ page }) => {
  await home(page);
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.getRegistration().then((registration) => registration?.active?.state))).toBe("activated");
  await page.evaluate(async () => {
    const cache = await caches.open("memory-garden-qa-sentinel");
    await cache.put("/memory-garden/offline-sentinel", new Response("Memory Garden stays safe"));
    const registration = await navigator.serviceWorker.getRegistration();
    await registration.unregister();
  });
  await page.reload({ waitUntil: "networkidle" });
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.getRegistration().then((registration) => registration?.active?.state))).toBe("activated");
  const preserved = await page.evaluate(async () => {
    const cache = await caches.open("memory-garden-qa-sentinel");
    return (await cache.match("/memory-garden/offline-sentinel"))?.text();
  });
  expect(preserved).toBe("Memory Garden stays safe");
});

test("art, narration, music, and the offline PWA are bundled locally", async ({ page, context }) => {
  await home(page);
  const required = ["/assets/crown.png", "/assets/rose.png", "/assets/shoe.png", "/assets/princess-memory-portrait.png", "/assets/audio/welcome.mp3", "/assets/audio/object-diamond.mp3", "/assets/audio/word-cat.mp3", "/assets/audio/story-moon-2.mp3"];
  for (const file of required) {
    const response = await page.request.get(file);
    expect(response.ok()).toBe(true);
  }
  await page.locator("#adventure-button").click();
  await page.evaluate(async () => {
    const end = Date.now() + 45000;
    let registration;
    do { registration = await navigator.serviceWorker.getRegistration(); if (!registration?.active) await new Promise((resolve) => setTimeout(resolve, 250)); } while (!registration?.active && Date.now() < end);
  });
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.active?.state))).toBe("activated");
  const cache = await page.evaluate(async () => { const keys = await caches.keys(); return { keys, count: (await (await caches.open("secret-palace-v1")).keys()).length }; });
  expect(cache.keys).toContain("secret-palace-v1"); expect(cache.count).toBeGreaterThan(130);
  await context.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".room-door")).toHaveCount(4);
  expect(await page.locator(".world-art").evaluate((node) => getComputedStyle(node).backgroundImage)).toContain("palace-exterior-wide");
  await context.setOffline(false);
});
