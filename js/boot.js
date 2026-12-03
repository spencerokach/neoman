/* Loads live data (products, articles, settings) before the site draws.
   Falls back to the starter content in js/data.js if the database isn't
   connected or can't be reached. */
(async function () {
  const within = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
  try {
    await within(NM.start(), 6000);
    const [rows, kv, arts] = await within(Promise.all([
      NM.products(false).catch(() => null), NM.allKv().catch(() => ({})), NM.articles(false).catch(() => null)
    ]), 8000);
    applyLive(rows, kv || {}, arts);
  } catch (e) { console.warn("Neoman: showing starter content.", e && e.message); }
  document.documentElement.classList.remove("nm-loading");
  window.startNeoman();
})();

function applyLive(rows, kv, arts) {
  if (Array.isArray(rows) && rows.length) {
    const L = rows.filter(r => r.active !== false).map(NM.fromRow);
    PRODUCTS.length = 0; L.forEach(p => PRODUCTS.push(p));
  }
  if (kv.store) { const s = kv.store; Object.assign(CONFIG, s, { address: { ...CONFIG.address, ...(s.address || {}) } }); }
  if (kv.booking) Object.assign(CONFIG, kv.booking);
  if (kv.catalogue && Array.isArray(kv.catalogue.cats) && kv.catalogue.cats.length) {
    Object.keys(CATEGORIES).forEach(k => delete CATEGORIES[k]);
    kv.catalogue.cats.filter(c => c && c.key && c.hidden !== true).forEach(c => {
      CATEGORIES[c.key] = { label: c.label || c.key, title: c.title || c.label || c.key, intro: c.intro || "", seo: c.seo || "", route: c.key, image: c.image || "", prefix: c.prefix || "" };
    });
  }
  if (kv.consulting) Object.assign(CONSULTING, kv.consulting);
  if (kv.site) SITE = { ...SITE, ...kv.site };
  if (Array.isArray(kv.looks)) LOOKS = kv.looks;
  if (kv.pages) Object.keys(kv.pages).forEach(k => { PAGES[k] = { ...(PAGES[k] || {}), ...kv.pages[k] }; });
  if (kv.sizeguides) Object.assign(SIZE_GUIDES, kv.sizeguides);
  if (Array.isArray(arts) && arts.length) {
    ARTICLES.length = 0;
    arts.forEach(a => ARTICLES.push({ slug: a.id, title: a.title, topic: a.topic, minutes: a.minutes, dek: a.dek, scene: a.scene, cover: a.cover, body: a.body, products: a.products || [] }));
  }
}
