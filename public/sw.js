const VERSION = "v1"
const PAGES = `gl-pages-${VERSION}`
const STATIC = `gl-static-${VERSION}`
const SOUND = `gl-sound-${VERSION}`
const KEEP = [PAGES, STATIC, SOUND]

self.addEventListener("install", () => self.skipWaiting())

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("gl-") && !KEEP.includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

async function cacheFirst(request, name) {
  const cache = await caches.open(name)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  if (res && res.ok) cache.put(request, res.clone()).catch(() => {})
  return res
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES)
  try {
    const res = await fetch(request)
    if (res && res.ok) cache.put(request, res.clone()).catch(() => {})
    return res
  } catch (err) {
    const hit = (await cache.match(request, { ignoreSearch: true })) || (await cache.match("/jam", { ignoreSearch: true }))
    if (hit) return hit
    throw err
  }
}

self.addEventListener("fetch", event => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)

  if (url.hostname === "gleitz.github.io") {
    event.respondWith(cacheFirst(request, SOUND))
    return
  }
  if (url.origin !== self.location.origin) return

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC))
    return
  }

  const wantsHtml = request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")
  if (wantsHtml && /^\/(jam|chord-bible|harmonica)(\/|$)/.test(url.pathname)) {
    event.respondWith(networkFirstPage(request))
  }
})
