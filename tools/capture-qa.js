const { chromium } = require("@playwright/test");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  });
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(`${message.text()} ${message.location().url || ""}`); });
  page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  const shot = async (name) => {
    await page.screenshot({ path: `store-assets/screenshots/${name}.png`, animations: "disabled" });
  };
  const enter = async (room, level = 0) => {
    await page.locator(".room-door").nth(room).click();
    await page.locator(".level-stop").nth(level).click();
    await page.waitForFunction(() => document.querySelector("#game-screen").dataset.phase === "study" && !document.querySelector("#snap-row").hidden);
    await page.waitForTimeout(550);
  };
  const snap = async () => {
    await page.locator("#snap-button").click();
    await page.waitForFunction(() => document.querySelector("#game-screen").dataset.phase === "answer");
    await page.waitForTimeout(750);
  };

  await page.goto("http://127.0.0.1:8129/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    localStorage.clear();
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("secret-palace-")).map((name) => caches.delete(name)));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(450);
  await shot("final-01-palace-home");

  await enter(1);
  await shot("final-02-poppy-portrait");
  await page.locator(".atelier-frame > img:not(.atelier-friend)").click();
  await page.waitForTimeout(400);
  await shot("final-03-word-magic-poppy");
  await snap();
  await shot("final-04-atelier-choices");
  await page.locator("#home-button").click();

  await enter(0);
  await shot("final-05-hall-study");
  await page.locator("#game-stage .scene-piece").first().click();
  await page.waitForTimeout(450);
  await shot("final-06-word-magic-treasure");
  await page.locator("#home-button").click();

  await enter(3);
  await snap();
  const scene = page.locator("#game-stage .moonbeam-photo");
  const litGem = page.locator("#game-stage .scene-piece:not(.missing-target)").first();
  const gemBox = await litGem.boundingBox();
  await page.mouse.move(gemBox.x + gemBox.width / 2, gemBox.y + gemBox.height / 2);
  await page.waitForTimeout(700);
  await shot("final-07-moonbeam-search");
  await page.locator(".missing-target").click();
  await page.waitForTimeout(950);
  assert.equal(await page.locator("#target-card").isVisible(), false);
  await shot("final-08-moon-reward");
  await page.locator("#home-button").click();

  await page.setViewportSize({ width: 820, height: 1180 });
  await page.waitForTimeout(350);
  await shot("final-09-home-portrait");
  await enter(3);
  await snap();
  const portraitScene = await scene.boundingBox();
  await page.mouse.move(portraitScene.x + portraitScene.width * .3, portraitScene.y + portraitScene.height * .7);
  await page.waitForTimeout(400);
  await shot("final-10-moon-portrait");
  await page.locator("#home-button").click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(350);
  await shot("final-11-home-phone");
  await page.locator(".room-door").nth(2).click();
  await page.locator(".level-stop").nth(5).waitFor({ state: "visible" });
  await page.waitForTimeout(800);
  await shot("final-12-map-phone");
  await page.locator("#home-button").click();

  await page.evaluate(() => {
    localStorage.setItem("poppy-secret-palace-v1", JSON.stringify({
      version: 1, stars: 1, completed: { "hall-0": Date.now() }, album: ["hall-0"], secret: false,
    }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("#album-button").click();
  await page.locator('[data-story="hall-0"]').click();
  await page.waitForTimeout(1000);
  await shot("final-13-english-story");
  assert.equal(await page.locator("#story-viewer").isVisible(), true);

  const completed = {};
  const album = [];
  for (const room of ["hall", "atelier", "gallery", "moon"]) {
    for (let level = 0; level < 6; level++) completed[`${room}-${level}`] = Date.now();
    for (let memory = 0; memory < 3; memory++) album.push(`${room}-${memory}`);
  }
  await page.evaluate(({ completed, album }) => {
    localStorage.setItem("poppy-secret-palace-v1", JSON.stringify({ version: 1, stars: 24, completed, album, secret: true }));
  }, { completed, album });
  await page.reload({ waitUntil: "networkidle" });
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.locator(".home-secret").click();
  await page.waitForTimeout(650);
  await shot("final-14-rainbow-keepsake");
  assert.equal(await page.locator(".rainbow-finale").isVisible(), true);
  assert.deepEqual(errors, []);
  console.log("14 normal-speed visual QA captures saved; no browser errors.");
  await browser.close();
})().catch((error) => { console.error(error); process.exit(1); });
