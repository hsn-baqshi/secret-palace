const CACHE_NAME = "secret-palace-v1";
const GAME_FILES = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/audio.js",
  "./js/main.js",
  "./manifest.webmanifest",
  "./narration.json",
  "./assets/audio/music-academy.mp3",
  "./assets/animal-bird.png",
  "./assets/animal-cat.png",
  "./assets/animal-duck.png",
  "./assets/animal-frog.png",
  "./assets/animal-horse.png",
  "./assets/animal-owl.png",
  "./assets/animal-sheep.png",
  "./assets/apple-touch-icon.png",
  "./assets/apple.png",
  "./assets/atelier-studio.png",
  "./assets/bow.png",
  "./assets/clock.png",
  "./assets/crown.png",
  "./assets/diamond.png",
  "./assets/fairy-camera-guide.png",
  "./assets/friend-princess.png",
  "./assets/friend-unicorn.png",
  "./assets/gift.png",
  "./assets/hat.png",
  "./assets/icon.png",
  "./assets/item-shell.png",
  "./assets/key.png",
  "./assets/letter-apple.png",
  "./assets/letter-butterfly.png",
  "./assets/letter-castle.png",
  "./assets/letter-flower.png",
  "./assets/letter-garden.png",
  "./assets/letter-icecream.png",
  "./assets/letter-jellyfish.png",
  "./assets/letter-kite.png",
  "./assets/letter-moon.png",
  "./assets/letter-nest.png",
  "./assets/letter-rainbow.png",
  "./assets/letter-sun.png",
  "./assets/letter-whale.png",
  "./assets/moon-garden.png",
  "./assets/music.png",
  "./assets/palace-exterior-wide.png",
  "./assets/palace-hall-wide.png",
  "./assets/perfume.png",
  "./assets/princess-memory-portrait.png",
  "./assets/rose.png",
  "./assets/shell.png",
  "./assets/shoe.png",
  "./assets/star.png",
  "./assets/swan.png",
  "./assets/teacup.png",
  "./assets/treasure-gallery.png",
  "./assets/treasures-accessories.png",
  "./assets/treasures-garden.png",
  "./assets/treasures-keepsakes.png",
  "./assets/treasures-royal.png",
  "./assets/audio/album.mp3",
  "./assets/audio/atelier-look.mp3",
  "./assets/audio/atelier-photo.mp3",
  "./assets/audio/atelier-question.mp3",
  "./assets/audio/correct.mp3",
  "./assets/audio/gallery-look.mp3",
  "./assets/audio/gallery-photo.mp3",
  "./assets/audio/gallery-question.mp3",
  "./assets/audio/hall-missing.mp3",
  "./assets/audio/hall-photo.mp3",
  "./assets/audio/hall-question.mp3",
  "./assets/audio/hall-watch.mp3",
  "./assets/audio/hint-atelier.mp3",
  "./assets/audio/hint-gallery.mp3",
  "./assets/audio/hint-hall.mp3",
  "./assets/audio/hint-missing.mp3",
  "./assets/audio/hint-moon.mp3",
  "./assets/audio/memory-missing.mp3",
  "./assets/audio/memory-saved.mp3",
  "./assets/audio/moon-look.mp3",
  "./assets/audio/moon-photo.mp3",
  "./assets/audio/moon-question.mp3",
  "./assets/audio/object-apple.mp3",
  "./assets/audio/object-bow.mp3",
  "./assets/audio/object-clock.mp3",
  "./assets/audio/object-crown.mp3",
  "./assets/audio/object-diamond.mp3",
  "./assets/audio/object-gift.mp3",
  "./assets/audio/object-hat.mp3",
  "./assets/audio/object-key.mp3",
  "./assets/audio/object-music.mp3",
  "./assets/audio/object-perfume.mp3",
  "./assets/audio/object-rose.mp3",
  "./assets/audio/object-shell.mp3",
  "./assets/audio/object-shoe.mp3",
  "./assets/audio/object-star.mp3",
  "./assets/audio/object-swan.mp3",
  "./assets/audio/object-teacup.mp3",
  "./assets/audio/room-restored.mp3",
  "./assets/audio/secret-unlocked.mp3",
  "./assets/audio/secret-welcome.mp3",
  "./assets/audio/secret.mp3",
  "./assets/audio/story-atelier-0.mp3",
  "./assets/audio/story-atelier-1.mp3",
  "./assets/audio/story-atelier-2.mp3",
  "./assets/audio/story-gallery-0.mp3",
  "./assets/audio/story-gallery-1.mp3",
  "./assets/audio/story-gallery-2.mp3",
  "./assets/audio/story-hall-0.mp3",
  "./assets/audio/story-hall-1.mp3",
  "./assets/audio/story-hall-2.mp3",
  "./assets/audio/story-moon-0.mp3",
  "./assets/audio/story-moon-1.mp3",
  "./assets/audio/story-moon-2.mp3",
  "./assets/audio/try-again.mp3",
  "./assets/audio/welcome.mp3",
  "./assets/audio/word-apple.mp3",
  "./assets/audio/word-bird.mp3",
  "./assets/audio/word-bow.mp3",
  "./assets/audio/word-cat.mp3",
  "./assets/audio/word-clock.mp3",
  "./assets/audio/word-crown.mp3",
  "./assets/audio/word-diamond.mp3",
  "./assets/audio/word-duck.mp3",
  "./assets/audio/word-gift.mp3",
  "./assets/audio/word-hat.mp3",
  "./assets/audio/word-key.mp3",
  "./assets/audio/word-music.mp3",
  "./assets/audio/word-perfume.mp3",
  "./assets/audio/word-poppy.mp3",
  "./assets/audio/word-rose.mp3",
  "./assets/audio/word-sheep.mp3",
  "./assets/audio/word-shell.mp3",
  "./assets/audio/word-shoe.mp3",
  "./assets/audio/word-star.mp3",
  "./assets/audio/word-swan.mp3",
  "./assets/audio/word-teacup.mp3",
  "./assets/audio/word-unicorn.mp3"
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
