// Increment for each release so a partial download never replaces a working game.
const prefix = 'naturegame-' + self.registration.scope + '-'
const version = prefix + '3.1.0'
const files = ['index.html', 'game.js', 'orbit.css', 'space.png', 'galaxy.webp',
  'horizon.webp', 'decks.txt', 'cross.txt', 'missions.txt']
const urls = files.map(file => new URL(file, self.registration.scope).href)

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version)
    await cache.addAll(urls.map(url => new Request(url, {cache:'reload'})))
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  const key = url.href === self.registration.scope ? urls[0] : url.href
  if (!urls.includes(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    const saved = await cache.match(key)
    if (saved) return saved
    const response = await fetch(event.request)
    if (response.ok) await cache.put(key, response.clone()).catch(() => {})
    return response
  })())
})
