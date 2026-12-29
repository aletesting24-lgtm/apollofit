const CACHE = "apollofit-shell-v28";
const FILES = ["/", "/app-config.js", "/apollo-runtime.js", "/workout-library.js", "/workout-model.mjs", "/workout-generator.mjs", "/exercise-guidance.mjs", "/nutrition-diary.js", "/nutrition.mjs", "/form-progress.js", "/form-progress.mjs", "/mobile.css", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];
const SUPABASE_LIBRARY = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.90.1/dist/umd/supabase.js";
const SUPABASE_INTEGRITY = "sha384-A96WC0YlXhym5v/O6jMcQqnXprquR8locjmdIeVbVZ/tg/yqXGcljOIlxs5TUVKG";
FILES.push("/?app=proteine","/app-entry.js","/app-shell.js","/home.js","/guided-training.js","/coach-today.js","/protein-scanner.js","/protein-tracker.js","/proteine.webmanifest");

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES);
    const library = await fetch(SUPABASE_LIBRARY, { mode: "cors", cache: "reload", integrity: SUPABASE_INTEGRITY }).catch(() => null);
    if (library?.ok) await cache.put(SUPABASE_LIBRARY, library);
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("apollofit-shell-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  const cachedAsset = request.url === SUPABASE_LIBRARY
    || (url.origin === self.location.origin && FILES.includes(url.pathname + url.search));
  if (request.method !== "GET" || !cachedAsset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      const stored = await cache.match(request);
      if (stored) return stored;
      throw error;
    }
  })());
});
