const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const www = path.join(root, "www");
const narration = JSON.parse(fs.readFileSync(path.join(www, "narration.json"), "utf8"));
const images = fs.readdirSync(path.join(www, "assets"))
  .filter((name) => name.endsWith(".png"))
  .sort()
  .map((name) => `./assets/${name}`);
const clips = [...new Set(Object.values(narration))].sort().map((name) => `./${name}`);
const files = [...new Set([
  "./", "./index.html", "./css/style.css", "./js/audio.js", "./js/main.js",
  "./manifest.webmanifest", "./narration.json", "./assets/audio/music-academy.mp3",
  ...images, ...clips,
])];

const source = `const CACHE_NAME = "secret-palace-v1";
const GAME_FILES = [
${files.map((file) => `  "${file}"`).join(",\n")}
];

async function cacheGame() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(GAME_FILES);
}

self.addEventListener("install", (event) => {
  event.waitUntil(cacheGame().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith("secret-palace-") && name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok && new URL(event.request.url).origin === location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    }).catch(() => caches.match("./index.html"))
  );
});
`;

fs.writeFileSync(path.join(www, "sw.js"), source);
console.log(`Offline cache lists ${files.length} files.`);
