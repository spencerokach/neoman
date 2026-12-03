// Product share page: gives WhatsApp (and other apps) the product photo, name and
// price for the link preview, then sends people on to the product on the site.
const CFG = require("../config.json");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function findProduct(id) {
  if (!(CFG.supabaseUrl && CFG.supabaseAnonKey)) return null;
  try {
    const r = await fetch(`${CFG.supabaseUrl}/rest/v1/products?id=eq.${encodeURIComponent(id)}&select=id,name,description,images,price,sale_price,active&limit=1`, {
      headers: { apikey: CFG.supabaseAnonKey, Authorization: `Bearer ${CFG.supabaseAnonKey}` }
    });
    if (r.ok) { const d = await r.json(); if (d && d[0]) return d[0]; }
  } catch (e) { }
  return null;
}

module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || "").toUpperCase().slice(0, 60);
  const colour = String((req.query && req.query.c) || "").slice(0, 60);
  const host = req.headers["x-forwarded-host"] || req.headers.host || "neomanstyles.vercel.app";
  const origin = `https://${host}`;
  const p = id ? await findProduct(id) : null;
  const target = id ? `/#p-${encodeURIComponent(id.toLowerCase())}` : "/#new-arrivals";
  let title = id ? `${id} | Neoman` : "Neoman", desc = "Contemporary menswear. Considered style. Prestige Plaza, Ngong Road, Nairobi.", img = `${origin}/images/brand/logo-colour.png`;
  if (p) {
    title = p.name + (colour ? ` · ${colour}` : "") + " | Neoman";
    const n = p.sale_price != null && p.sale_price < p.price ? p.sale_price : p.price;
    desc = (Number(n) > 0 ? `KES ${Number(n).toLocaleString("en-KE")} · ` : "") + (String(p.description || "").slice(0, 150) || desc);
    const ims = Array.isArray(p.images) ? p.images : [];
    const pick = (colour && ims.find(i => i && i.colour === colour)) || ims[0];
    if (pick && pick.url) img = /^https?:/i.test(pick.url) ? pick.url : `${origin}/${String(pick.url).replace(/^\/+/, "")}`;
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
  res.status(200).send(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Neoman">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:url" content="${esc(origin + req.url)}">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
</head><body style="font-family:Arial,sans-serif;padding:2rem">
<p><a href="${esc(target)}">Open ${esc(title)}</a></p>
<script>location.replace(${JSON.stringify(target)})</script>
</body></html>`);
};
