/* Adds the shared text settings to every book as it opens,
   so a newly uploaded .html file needs no extra code. */
const TAG = '<script src="../fonts.js"></script>';
const BOOKS = new URL('books/', self.registration.scope).pathname;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const name = new URL(e.request.url).pathname;
  if (e.request.mode !== 'navigate' || !name.startsWith(BOOKS) || !/^[^/]+\.html?$/i.test(name.slice(BOOKS.length))) return;
  e.respondWith(addTools(e.request));
});

async function addTools(request) {
  const res = await fetch(request);
  if (!res.ok || !/text\/html/i.test(res.headers.get('content-type') || '')) return res;
  const html = await res.text();
  const head = /<head(\s[^>]*)?>/i;
  const out = html.includes('../fonts.js') ? html
    : head.test(html) ? html.replace(head, m => m + TAG)
    : html + TAG;
  return new Response(out, { status: res.status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}
