/* NEOMAN — site application (routing, views, interactions). Content lives in data.js; live data comes through js/store.js. */
window.startNeoman = () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const kes = n => "KES " + Number(n || 0).toLocaleString("en-KE");
  const byRef = r => PRODUCTS.find(p => p.ref === r);
  const slug = r => "p-" + r.toLowerCase();
  const catOf = k => CATEGORIES[k];
  const view = $("#view");

  /* ---------- helpers ---------- */
  function productImages(p, colour) {
    const ims = Array.isArray(p.images) ? p.images.filter(i => i && i.url) : [];
    let own = ims.filter(i => i.colour === colour.name); if (!own.length) own = ims.filter(i => !i.colour); if (!own.length && ims.length && p.colours.length <= 1) own = ims;
    if (own.length) return own.map((im, i) => `<img src="${esc(im.url)}" alt="${esc(p.name)} in ${esc(colour.name)}, image ${i + 1}" loading="lazy">`);
    return ["front", "detail", "cuff", "fabric"].map(v => Art.product(p, colour, v));
  }
  function attrLine(p) { return [p.details && p.details[0], p.fit ? p.fit + " fit" : ""].filter(Boolean).join(" · "); }
  function card(p) {
    const c = p.colours[0], ims = productImages(p, c);
    return `<a class="card" href="#${slug(p.ref)}">
      <div class="ims">${soldOut(p) ? `<span class="tag">Sold out</span>` : onSale(p) ? `<span class="tag sale">Sale</span>` : p.badge ? `<span class="tag">${esc(p.badge)}</span>` : p.isNew ? `<span class="tag">New</span>` : ""}<div>${ims[0]}</div>${ims[1] ? `<div class="alt" aria-hidden="true">${ims[1]}</div>` : ""}</div>
      <div class="meta"><div class="row top"><span class="nm">${esc(p.name)}</span><span class="pr">${priceHtml(p)}</span></div>
        <span class="attr">${esc(attrLine(p))}</span>
        <div class="sw" aria-label="${p.colours.length} colour${p.colours.length > 1 ? "s" : ""}: ${esc(p.colours.map(c => c.name).join(", "))}">${p.colours.map(c => `<span class="dot" style="background:${c.hex}"></span>`).join("")}</div>
      </div></a>`;
  }
  function crumbs(items) {
    return `<nav class="crumbs" aria-label="Breadcrumb">${items.map((it, i) => i < items.length - 1 ? `<a href="#${it[1]}">${esc(it[0])}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(it[0])}</span>`).join("")}</nav>`;
  }
  function addr(sep = "<br>") { const a = CONFIG.address; return `${esc(a.building)}${sep}${esc(a.street)}${sep}${esc(a.city)}`; }
  function waLink(text) { return CONFIG.whatsappNumber ? `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}` : null; }
  function mapsLink() { return CONFIG.mapPinUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Prestige Plaza, Ngong Road, Nairobi")}`; }
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }
  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); toast("Message copied"); }
    catch { const pre = btn.closest(".status")?.querySelector("pre"); if (pre) { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } toast("Text selected — press Ctrl+C or ⌘C to copy"); }
  }
  function carousel(items, id) {
    return `<div class="car" id="${id}"><div class="car-track" tabindex="0" aria-label="Scrollable list">${items.join("")}</div>
      <div class="car-ctl"><button class="car-b" data-dir="-1" aria-label="Previous">&#8592;</button><button class="car-b" data-dir="1" aria-label="Next">&#8594;</button></div></div>`;
  }

  function tileArt(k, c) {
    if (c.image) return `<img src="${esc(c.image)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover">`;
    if (["suits", "shirts", "casualwear", "denim"].includes(k)) return Art.scene("tile", k);
    const p = PRODUCTS.find(x => x.category === k); return p ? productImages(p, p.colours[0])[0] : "";
  }
  function artCover(a) { return a.cover ? `<img src="${esc(a.cover)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover">` : Art.scene(a.scene || "edit-lapel"); }

  /* ---------- views ---------- */
  function home() {
    const newIn = (PRODUCTS.filter(p => p.isNew).length ? PRODUCTS.filter(p => p.isNew) : PRODUCTS.slice()).sort((a, b) => a.featured - b.featured).slice(0, 8);
    const focus = byRef(SITE.focus) || byRef("NM-SU-104") || PRODUCTS[0];
    const suits = PRODUCTS.filter(p => p.category === "suits").sort((a, b) => a.featured - b.featured);
    const edit = ARTICLES.slice(0, 3);
    return {
      over: true, title: "Neoman | Suits, Shirts & Menswear in Nairobi",
      desc: "Discover suits, shirts, casualwear and denim at Neoman. Explore the collection online and visit our boutique at Prestige Plaza, Nairobi.",
      html: `
      ${heroHtml()}

      <section class="sec"><div class="wrap intro">
        <h2 class="d2">The wardrobe of a modern gentleman.</h2>
        <div class="copy"><p class="lede">Suits for the moments that count. Shirts you reach for every week. Casualwear and denim with the same attention to colour and line. Everything at Neoman is chosen to work together.</p>
        <a class="link" href="#our-story">Our approach</a></div>
      </div></section>

      <section class="sec tight" style="padding-top:0" aria-label="Collections"><div class="wrap">
        <div class="tiles">${Object.entries(CATEGORIES).map(([k, c]) => `<a class="tile" href="#${c.route}"><div class="im">${tileArt(k, c)}</div><div class="cap"><h3>${esc(c.label)}</h3><span>Discover</span></div></a>`).join("")}</div>
      </div></section>
      ${homeBanners()}

      <section class="band" aria-labelledby="h-sig">
        <div class="im">${Art.scene("campaign")}</div>
        <div class="tx">
          <p class="eyebrow">Suits</p>
          <h2 id="h-sig" class="d2">Find your signature.</h2>
          <span class="rail"></span>
          <p>Navy for the boardroom, a pinstripe for the important meeting, midnight for the evening that deserves it. Find the suit that becomes yours, then build around it.</p>
          <div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn light" href="#suits">Explore Suits</a><a class="btn line-light" href="#edit-first-suit">Your First Suit</a></div>
        </div>
      </section>

      <section class="sec"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">Just arrived</p><h2 class="d2">New arrivals</h2></div><a class="link" href="#new-arrivals">View all new arrivals</a></div>
        ${carousel(newIn.map(p => `<div class="car-item">${card(p)}</div>`), "car-new")}
      </div></section>

      ${homeFitBand()}

      ${focus ? `<section class="sec paper"><div class="wrap">
        <div class="split">${(() => { const fi = productImages(focus, focus.colours[0]); return `<a href="#${slug(focus.ref)}" class="im" aria-label="${esc(focus.name)}">${fi[0]}</a><a href="#${slug(focus.ref)}" class="im" aria-label="${esc(focus.name)}, detail" tabindex="-1">${fi[1] || fi[0]}</a>`; })()}</div>
        <div class="split-cap"><div style="display:grid;gap:10px"><p class="eyebrow">In focus</p><h2 class="d3">${esc(focus.name)}</h2><p class="muted">${esc((focus.description || "").split(". ")[0].replace(/\.$/, ""))}.</p></div><a class="link" href="#${slug(focus.ref)}">Discover the piece</a></div>
      </div></section>` : ""}

      <section class="sec dark"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">The Neoman Edit</p><h2 class="d2">Notes on dressing well</h2></div><a class="link" href="#edit">Read the Edit</a></div>
        <div class="edit-grid">${edit.map(ecard).join("")}</div>
      </div></section>

      ${homeConsultBand()}

      <section class="sec"><div class="wrap visit">
        <div class="im"><span class="concept-tag">Boutique concept</span>${Art.scene("boutique")}</div>
        <div style="display:grid;gap:22px;align-content:center">
          <p class="eyebrow">The boutique</p>
          <h2 class="d2">Discover Neoman in person.</h2>
          <p class="lede">See the collection, explore the details and try the pieces that catch your eye.</p>
          <p class="lede">Visit our boutique at Prestige Plaza, Nairobi, and find what feels right for you.</p>
          <p class="muted" style="font-size:14px">${addr(", ")}</p>
          <div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn" data-book="">Book a Fitting</button><a class="btn ghost" href="#visit">Plan Your Visit</a></div>
          <p class="muted" style="font-size:12.5px">The facade shown is a design concept, not a photograph of the Prestige Plaza boutique.</p>
        </div>
      </div></section>

      ${serviceStrip()}
      ${homeAppBand()}
      ${newsletter()}`,
      after: initSlides
    };
  }

  function serviceStrip() {
    return `<section class="sec tight stone" aria-label="How to shop"><div class="wrap"><div class="pillars">
      <div><p class="eyebrow">Ask about any piece</p><h3 class="d4">Product enquiries</h3><p class="muted">Choose a colour and size on any product, then send us the details${CONFIG.whatsappNumber ? " on WhatsApp" : ""}. We will confirm availability.</p></div>
      <div><p class="eyebrow">Prestige Plaza</p><h3 class="d4">Try it in the boutique</h3><p class="muted">See colours in natural light and try sizes side by side. ${esc(CONFIG.address.building)}, ${esc(CONFIG.address.street)}.</p><button class="link" data-book="" style="justify-self:start;margin-top:6px">Book a fitting</button></div>
      <div><p class="eyebrow">Sizing</p><h3 class="d4">Find your fit</h3><p class="muted">Every product page includes a size guide. Our fit guide explains slim, tailored and regular.</p><a class="link" href="#edit-fit" style="justify-self:start;margin-top:6px">Read the fit guide</a></div>
    </div></div></section>`;
  }

  function newsletter() {
    return `<section class="sec" aria-labelledby="h-news"><div class="wrap news">
      <div style="display:grid;gap:16px"><p class="eyebrow">Newsletter</p><h2 id="h-news" class="d2">New pieces, first.</h2><p class="lede">Occasional notes on new arrivals and the Neoman Edit. No noise.</p></div>
      <form id="news-form" novalidate>
        <label for="news-email" class="sr">Email address</label>
        <input id="news-email" name="email" type="email" autocomplete="email" placeholder="Your email address" aria-describedby="news-out">
        <button class="btn" type="submit">Sign up</button>
        <p id="news-out" class="out" role="status" aria-live="polite"></p>
      </form>
    </div></section>`;
  }

  function ecard(a) {
    return `<a class="ecard" href="#edit-${a.slug}"><div class="im">${artCover(a)}</div><div class="mt"><span>${esc(a.topic)}</span><span>${a.minutes} min read</span></div><h3>${esc(a.title)}</h3><p>${esc(a.dek)}</p></a>`;
  }

  // ---- collection state ----
  const state = { filters: {}, sort: "featured", open: false };
  function collection(key) {
    const isSale = key === "sale", isNew = key === "new-arrivals" || isSale;
    const cat = isNew ? null : catOf(key);
    const base = isSale ? PRODUCTS.filter(onSale) : key === "new-arrivals" ? PRODUCTS.filter(p => p.isNew) : PRODUCTS.filter(p => p.category === key);
    const groups = isNew
      ? [["category", "Category", p => (catOf(p.category) || { label: p.category }).label], ["type", "Type", p => p.type], ["colour", "Colour", p => p.colours.map(c => c.name)]]
      : [["type", "Type", p => p.type], ["fit", "Fit", p => p.fit], ["colour", "Colour", p => p.colours.map(c => c.name)], ["size", "Size", p => p.sizes.filter(s => !p.unavailable.includes(s))]];
    if (key === "shirts") groups.splice(2, 0, ["collar", "Collar", p => p.collar]);
    const opts = groups.map(([k, label, fn]) => {
      const vals = [...new Set(base.flatMap(p => [].concat(fn(p))))];
      if (k === "size") vals.sort((a, b) => sizeOrder(a) - sizeOrder(b));
      return { k, label, fn, vals };
    }).filter(g => g.vals.length > 1);
    const title = isSale ? "Sale" : isNew ? "New Arrivals" : (cat.title || cat.label);
    const intro = isSale ? "Selected pieces at reduced prices, while sizes last." : isNew ? "The latest pieces in the boutique, across the whole collection. Explore online, then come in to try them." : cat.intro;
    const promos = bannersFor(isNew ? "collections" : "cat:" + key);
    return {
      title: `${title} | Neoman Nairobi`, desc: isNew ? `${title} at Neoman, Prestige Plaza, Nairobi.` : cat.seo,
      html: `<section class="c-hero"><div class="wrap">${crumbs([["Home", "home"], [title]])}<div class="in"><h1 class="d1">${title}</h1><p class="lede">${intro}</p></div></div></section>
      <section class="wrap" style="padding-bottom:clamp(64px,8vw,110px)" data-coll="${key}">
        <div class="toolbar"><span class="count" id="count" aria-live="polite"></span>
          <div class="tools">
            <button class="filter-btn" id="f-toggle" aria-expanded="${state.open}" aria-controls="filters">Filter</button>
            <div class="sel"><label class="sr" for="sort">Sort by</label><select id="sort">
              ${[["featured", "Featured"], ["new", "Newest"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["name", "Name A–Z"]].map(([v, l]) => `<option value="${v}" ${state.sort === v ? "selected" : ""}>${l}</option>`).join("")}
            </select></div>
          </div></div>
        <div class="filters" id="filters" ${state.open ? "" : "hidden"}>
          ${opts.map(g => `<fieldset><legend>${g.label}</legend><div class="chips">${g.vals.map(v => {
            const hex = g.k === "colour" ? base.flatMap(p => p.colours).find(c => c.name === v)?.hex : null;
            return `<button type="button" class="chip" data-f="${g.k}" data-v="${esc(v)}" aria-pressed="${(state.filters[g.k] || []).includes(v)}">${hex ? `<span class="dot" style="background:${hex}"></span>` : ""}${esc(v)}</button>`;
          }).join("")}</div></fieldset>`).join("")}
        </div>
        <div class="active-f" id="active-f"></div>
        <div class="grid" id="grid"></div>
      </section>`,
      after() {
        const root = $("[data-coll]");
        const apply = () => {
          let list = base.filter(p => opts.every(g => {
            const sel = state.filters[g.k]; if (!sel || !sel.length) return true;
            const v = [].concat(g.fn(p)); return sel.some(s => v.includes(s));
          }));
          const s = state.sort;
          list.sort((a, b) => s === "price-asc" ? sortPrice(a) - sortPrice(b) : s === "price-desc" ? (sortPrice(b) === Infinity ? -1 : sortPrice(b)) - (sortPrice(a) === Infinity ? -1 : sortPrice(a)) : s === "name" ? a.name.localeCompare(b.name) : s === "new" ? (b.isNew - a.isNew) || a.featured - b.featured : a.featured - b.featured);
          $("#count").textContent = `${list.length} ${list.length === 1 ? "piece" : "pieces"}`;
          const act = Object.entries(state.filters).flatMap(([k, vs]) => vs.map(v => [k, v]));
          $("#active-f").innerHTML = act.length ? act.map(([k, v]) => `<button class="chip" data-rm="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(v)}">${esc(v)} <span aria-hidden="true">×</span></button>`).join("") + `<button class="link" id="clear-f" style="margin-left:8px">Clear all</button>` : "";
          const cards = list.map(card); if (!Object.keys(state.filters).some(k => state.filters[k].length)) promos.slice().sort((a, b) => (a.position || 5) - (b.position || 5)).forEach((b, i) => { if (cards.length >= 2) cards.splice(Math.min(cards.length, Math.max(1, (b.position || 5) - 1) + i), 0, `<div class="promo-cell">${banner(b)}</div>`); });
          $("#grid").innerHTML = list.length ? cards.join("") : `<div class="empty" style="grid-column:1/-1"><h2 class="d3">No pieces match these filters.</h2><p class="muted">Try removing a filter, or ask us — new stock arrives regularly and not everything is online.</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn" id="clear-f2">Clear filters</button><button class="btn ghost" data-enquire="">Ask about a piece</button></div></div>`;
        };
        root.addEventListener("click", e => {
          const chip = e.target.closest("[data-f]");
          if (chip) { const k = chip.dataset.f, v = chip.dataset.v; const arr = state.filters[k] || (state.filters[k] = []); const i = arr.indexOf(v); i > -1 ? arr.splice(i, 1) : arr.push(v); chip.setAttribute("aria-pressed", i === -1); apply(); return; }
          const rm = e.target.closest("[data-rm]");
          if (rm) { const k = rm.dataset.rm, v = rm.dataset.v; state.filters[k] = (state.filters[k] || []).filter(x => x !== v); const c = $(`[data-f="${k}"][data-v="${CSS.escape(v)}"]`); c && c.setAttribute("aria-pressed", "false"); apply(); return; }
          if (e.target.closest("#clear-f,#clear-f2")) { state.filters = {}; $$("[data-f]").forEach(c => c.setAttribute("aria-pressed", "false")); apply(); }
          if (e.target.closest("#f-toggle")) { state.open = !state.open; $("#filters").hidden = !state.open; $("#f-toggle").setAttribute("aria-expanded", state.open); }
        });
        $("#sort").addEventListener("change", e => { state.sort = e.target.value; apply(); });
        apply();
      }
    };
  }
  function sizeOrder(s) { const L = ["XS", "S", "M", "L", "XL", "XXL"]; return L.includes(s) ? 100 + L.indexOf(s) : parseFloat(s); }

  // ---- product page ----
  const pstate = {};
  function productPage(ref) {
    const p = byRef(ref); if (!p) return notFound();
    const st = pstate[ref] || (pstate[ref] = { colour: 0, size: null, img: 0 });
    const cat = catOf(p.category) || { label: p.category, route: "new-arrivals" };
    if (st.colour >= p.colours.length) st.colour = 0;
    const guideKey = p.category === "suits" ? "suits" : p.sizeUnit === "collar (in)" ? "collar" : p.sizeUnit === "waist (in)" ? "waist" : "letter";
    const availTxt = soldOut(p) ? "Sold out. Ask us about restocking or a similar piece." : (p.availability || (p.stock != null && p.stock <= 2 ? "Last few pieces" : "Available in the boutique"));
    const availCls = soldOut(p) ? "out" : /limited|last/i.test(availTxt) ? "limited" : /soon/i.test(availTxt) ? "soon" : "";
    const look = (p.look || []).map(byRef).filter(Boolean);
    const related = (look.length ? look : PRODUCTS.filter(x => x.category === p.category && x.ref !== p.ref)).slice(0, 4);
    const articles = ARTICLES.filter(a => (a.products || []).includes(p.ref)).slice(0, 2);
    return {
      title: `${p.name} | ${cat.label} | Neoman Nairobi`, desc: p.description,
      html: `<div class="wrap" style="padding-top:clamp(20px,3vw,32px)">${crumbs([["Home", "home"], [cat.label, cat.route], [p.name]])}</div>
      <section class="wrap pdp">
        <div class="gal" id="gal" aria-roledescription="carousel" aria-label="Product images"></div>
        <div class="buy">
          <div style="display:grid;gap:12px">
            <span class="ref">Ref. ${p.ref}${p.isNew ? " · New" : ""}</span>
            <h1>${esc(p.name)}</h1>
            <div class="price">${priceHtml(p, true)}${CONFIG.demoMode ? `<small>Demo price</small>` : ""}${onSale(p) ? `<small class="sale-t">Sale</small>` : ""}</div>
          </div>
          <p class="muted" style="font-size:16.5px">${esc(p.description)}</p>
          <fieldset class="opt"><legend>Colour <span id="c-name">${esc(p.colours[st.colour].name)}</span></legend>
            <div class="sw-row" role="radiogroup" aria-label="Colour">${p.colours.map((c, i) => `<button class="swb" role="radio" aria-checked="${i === st.colour}" aria-label="${esc(c.name)}" data-c="${i}" tabindex="${i === st.colour ? 0 : -1}"><span style="background:${c.hex}"></span></button>`).join("")}</div>
          </fieldset>
          <fieldset class="opt" id="size-opt"><legend>Size${p.sizeUnit ? ` <span>${esc(p.sizeUnit)}</span>` : ""}<button type="button" class="link" id="guide-btn" style="font-size:11px;padding-bottom:3px">Size guide</button></legend>
            <div class="sizes" role="radiogroup" aria-label="Size" aria-describedby="size-err">${p.sizes.map(s => { const na = p.unavailable.includes(s); return `<button class="sz" role="radio" data-s="${esc(s)}" aria-checked="${st.size === s}" ${na ? `aria-disabled="true" aria-label="${esc(s)}, unavailable"` : `aria-label="${esc(s)}"`}>${esc(s)}</button>`; }).join("")}</div>
            <p class="field-err" id="size-err" role="alert"></p>
          </fieldset>
          <div class="avail ${availCls}"><i aria-hidden="true"></i><span>${esc(availTxt)}</span>${CONFIG.demoMode ? `<span class="sample">Sample</span>` : ""}</div>
          <div style="display:grid;gap:10px">
            ${soldOut(p) ? `<button class="btn block" id="enq-btn">Ask About Restocking</button>` : `<button class="btn block" id="add-btn">Add to Order</button>`}
            <button class="btn ghost block" id="book-btn">Try It at the Boutique</button>
            <div class="pdp-links">${soldOut(p) ? "" : `<button class="link" id="enq-btn">Enquire</button>`}${p.art && p.art.kind ? `<button class="link" id="fit-btn">Style it in Fit Yourself</button>` : ""}<button class="link" id="share-btn">Share</button></div>
            <p class="muted pdp-how">Add pieces to your order and send it to us on WhatsApp. We confirm availability, sizes and delivery before you pay.</p>
          </div>
          <div class="acc">
            ${(p.details || []).length ? `<details open><summary>Details</summary><div class="body"><ul>${p.details.map(d => `<li>${esc(d)}</li>`).join("")}</ul></div></details>` : ""}
            <details><summary>Fit, composition and care</summary><div class="body">
              ${CONFIG.demoMode ? `<span class="sample" style="justify-self:start">Sample details — confirm against stock</span>` : ""}
              ${p.fit ? `<p><b style="font-weight:500;color:var(--ink)">Fit:</b> ${esc(p.fit)}. See the <a href="#edit-fit">fit guide</a>.</p>` : ""}
              ${p.composition ? `<p><b style="font-weight:500;color:var(--ink)">Composition:</b> ${esc(p.composition)}</p>` : ""}
              ${p.care ? `<p><b style="font-weight:500;color:var(--ink)">Care:</b> ${esc(p.care)}</p>` : ""}</div></details>
            <details><summary>Enquiries and visits</summary><div class="body"><p>Send an enquiry with your colour and size and we will confirm availability. You are welcome to try any piece at the boutique, ${esc(CONFIG.address.building)}, ${esc(CONFIG.address.street)}.</p></div></details>
          </div>
        </div>
      </section>
      ${related.length ? `<section class="sec paper"><div class="wrap"><div class="sec-head"><div><p class="eyebrow">Styled with</p><h2 class="d2">Complete the look</h2></div></div><div class="grid">${related.map(card).join("")}</div></div></section>` : ""}
      ${articles.length ? `<section class="sec"><div class="wrap"><div class="sec-head"><div><p class="eyebrow">The Neoman Edit</p><h2 class="d3">Read more about this piece</h2></div></div><div class="edit-grid">${articles.map(ecard).join("")}</div></div></section>` : ""}`,
      after() {
        const gal = $("#gal");
        const draw = () => {
          const c = p.colours[st.colour], ims = productImages(p, c), labels = ims[0] && ims[0].startsWith("<img") ? [] : ["Front", "Detail", "Cuff", "Fabric"];
          st.img = Math.min(st.img, ims.length - 1);
          gal.innerHTML = `<div class="thumbs" role="tablist" aria-label="Choose image">${ims.map((im, i) => `<button role="tab" aria-current="${i === st.img}" aria-selected="${i === st.img}" aria-label="${labels[i] || "Image " + (i + 1)} view" data-i="${i}">${im}</button>`).join("")}</div>
            <div class="main"><div aria-live="polite">${ims[st.img]}</div>
            <button class="nav-b prev" aria-label="Previous image">&#8592;</button><button class="nav-b next" aria-label="Next image">&#8594;</button>
            <span class="counter num">${st.img + 1} / ${ims.length}</span></div>`;
        };
        draw();
        gal.addEventListener("click", e => {
          const t = e.target.closest("[data-i]"); const n = productImages(p, p.colours[st.colour]).length;
          if (t) { st.img = +t.dataset.i; draw(); return; }
          if (e.target.closest(".prev")) { st.img = (st.img + n - 1) % n; draw(); }
          if (e.target.closest(".next")) { st.img = (st.img + 1) % n; draw(); }
        });
        let sx = null; gal.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true });
        gal.addEventListener("touchend", e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; const n = productImages(p, p.colours[st.colour]).length; if (Math.abs(dx) > 40) { st.img = (st.img + (dx < 0 ? 1 : n - 1)) % n; draw(); } sx = null; });
        const sw = $$(".swb");
        const pickC = i => { st.colour = i; sw.forEach((b, j) => { b.setAttribute("aria-checked", j === i); b.tabIndex = j === i ? 0 : -1; }); $("#c-name").textContent = p.colours[i].name; draw(); };
        sw.forEach(b => b.addEventListener("click", () => pickC(+b.dataset.c)));
        $(".sw-row").addEventListener("keydown", e => { if (!/Arrow/.test(e.key)) return; e.preventDefault(); const n = (st.colour + (/Right|Down/.test(e.key) ? 1 : -1) + p.colours.length) % p.colours.length; pickC(n); sw[n].focus(); });
        const szs = $$(".sz");
        szs.forEach(b => b.addEventListener("click", () => {
          if (b.getAttribute("aria-disabled") === "true") { $("#size-err").textContent = `${b.dataset.s} is currently unavailable. Choose another size or ask us about it.`; return; }
          st.size = b.dataset.s; szs.forEach(x => x.setAttribute("aria-checked", x === b)); $("#size-opt").classList.remove("invalid"); $("#size-err").textContent = "";
        }));
        $("#guide-btn").addEventListener("click", () => openGuide(guideKey));
        $("#book-btn").addEventListener("click", () => openBooking({ kind: "fitting", items: [{ p, colour: p.colours[st.colour], size: st.size }] }));
        const fb = $("#fit-btn"); if (fb) fb.addEventListener("click", () => { setPiece(p, st.colour); location.hash = "fit-yourself"; });
        $("#share-btn").addEventListener("click", () => shareProduct(p, p.colours[st.colour] && p.colours[st.colour].name));
        const needSize = () => { if (st.size) return false; $("#size-opt").classList.add("invalid"); $("#size-err").textContent = "Choose a size to continue."; (szs.find(x => x.getAttribute("aria-disabled") !== "true") || szs[0]).focus(); return true; };
        $("#enq-btn").addEventListener("click", () => {
          if (!soldOut(p) && needSize()) return;
          openEnquiry({ p, colour: p.colours[st.colour].name, size: st.size || "Any" });
        });
        const ab = $("#add-btn"); if (ab) ab.addEventListener("click", () => { if (needSize()) return; addedToBag(addToBag(p, p.colours[st.colour].name, st.size, 1), p.name); });
      }
    };
  }

  // ---- Edit ----
  function editIndex() {
    const [lead, ...rest] = ARTICLES; if (!lead) return notFound();
    return {
      title: "The Neoman Edit | Neoman Nairobi", desc: "Style notes from Neoman: suits, shirts, occasions and fit.",
      html: `<section class="c-hero"><div class="wrap">${crumbs([["Home", "home"], ["The Neoman Edit"]])}<div class="in"><h1 class="d1">The Neoman Edit</h1><p class="lede">Practical notes on building a wardrobe, dressing for occasions and finding the right fit.</p></div></div></section>
      <section class="sec"><div class="wrap">
        <a class="split" href="#edit-${lead.slug}" style="text-decoration:none;align-items:center"><div class="im">${artCover(lead)}</div>
          <div style="display:grid;gap:18px;padding:clamp(0px,3vw,40px)"><div class="ecard"><div class="mt"><span>${esc(lead.topic)}</span><span>${lead.minutes} min read</span></div></div><h2 class="d2">${esc(lead.title)}</h2><p class="lede">${esc(lead.dek)}</p><span class="link" style="justify-self:start">Read the article</span></div></a>
        <div class="edit-grid" style="margin-top:clamp(56px,7vw,96px)">${rest.map(ecard).join("")}</div>
      </div></section>${newsletter()}`
    };
  }
  function article(s) {
    const a = ARTICLES.find(x => x.slug === s); if (!a) return notFound();
    const prods = (a.products || []).map(byRef).filter(Boolean);
    const others = ARTICLES.filter(x => x !== a).slice(0, 3);
    const body = nmMarkdown(NM.bodyToText(a.body));
    return {
      title: `${a.title} | The Neoman Edit`, desc: a.dek,
      html: `<article class="wrap article">
        <div class="head">${crumbs([["The Neoman Edit", "edit"], [a.title]])}<p class="eyebrow">${esc(a.topic)} · ${a.minutes} min read</p><h1 class="d1" style="font-size:clamp(40px,5.6vw,76px)">${esc(a.title)}</h1><p class="lede" style="margin-inline:auto">${esc(a.dek)}</p></div>
        <div class="fig">${artCover(a)}</div>
        <div class="prose">${body}</div>
      </article>
      ${prods.length ? `<section class="sec paper"><div class="wrap"><div class="sec-head"><div><p class="eyebrow">In this article</p><h2 class="d2">Shop the story</h2></div></div><div class="grid">${prods.map(card).join("")}</div></div></section>` : ""}
      <section class="sec"><div class="wrap"><div class="sec-head"><div><p class="eyebrow">Keep reading</p><h2 class="d3">More from the Edit</h2></div><a class="link" href="#edit">All articles</a></div><div class="edit-grid">${others.map(ecard).join("")}</div></div></section>`
    };
  }

  // ---- Our Story ----
  function story() {
    return {
      title: "Our Story | Neoman Nairobi", desc: "Neoman is a Nairobi menswear boutique at Prestige Plaza with a considered approach to dressing well.",
      html: `<section class="c-hero"><div class="wrap">${crumbs([["Home", "home"], ["Our Story"]])}<div class="in"><h1 class="d1">Our Story</h1><p class="lede">Neoman is a menswear boutique at Prestige Plaza, Nairobi. We bring together suits, shirts, casualwear and denim for men who care how they show up.</p></div></div></section>
      <section class="sec"><div class="wrap intro">
        <p class="story-quote" style="grid-column:1 / span 7">Good clothes should make the day easier, not more complicated.</p>
        <div class="copy"><p class="lede">That idea shapes how we choose what to stock. Every piece should work with others in the boutique, suit the way life in Nairobi actually unfolds, and earn its place in a wardrobe by being worn often.</p></div>
      </div></section>
      <section class="band" aria-label="Inside the boutique"><div class="im">${Art.scene("interior")}</div>
        <div class="tx"><p class="eyebrow">How we work</p><h2 class="d2">Personal style, considered.</h2><span class="rail"></span>
        <p>Some customers know exactly what they want. Others arrive with an occasion and an open mind. Either way, we start with where you will wear it, how you like to feel, and what is already in your wardrobe.</p>
        <a class="btn light" href="#visit" style="justify-self:start;align-self:flex-start">Visit the Boutique</a></div></section>
      <section class="sec"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">What we dress you for</p><h2 class="d2">Work, celebration, everyday.</h2></div></div>
        <div class="pillars">
          <div><h3 class="d4">The working week</h3><p class="muted">Suits and shirts that hold their shape through long days, back-to-back meetings and the dinner that follows.</p><a class="link" href="#edit-working-week" style="justify-self:start">A working week, well dressed</a></div>
          <div><h3 class="d4">Celebrations</h3><p class="muted">Weddings, ceremonies and evenings that call for something more. Lighter suits for the afternoon, midnight for the night.</p><a class="link" href="#edit-wedding" style="justify-self:start">Dressing for a wedding</a></div>
          <div><h3 class="d4">Everyday life</h3><p class="muted">Knitwear, polos, chinos and denim with the same care for colour and fit as the tailoring.</p><a class="link" href="#edit-weekend" style="justify-self:start">The weekend wardrobe</a></div>
        </div>
      </div></section>
      <section class="sec dark"><div class="wrap intro">
        <h2 class="d2">A useful wardrobe, built over time.</h2>
        <div class="copy"><p class="lede">We would rather help you choose three pieces you wear every week than ten you rarely reach for. Start with one good suit and the shirts to go with it, then add as your plans change.</p><a class="link" href="#edit-first-suit">Your first Neoman suit</a></div>
      </div></section>
      ${serviceStrip()}`
    };
  }

  // ---- Visit & Contact ----
  function visit() {
    const hours = CONFIG.openingHours;
    const pend = t => `<span class="pending">${t}</span>`;
    return {
      title: "Visit Neoman | Prestige Plaza, Nairobi", desc: "Visit the Neoman boutique at Prestige Plaza, Ngong Road, Nairobi, or send us an enquiry.",
      html: `<section class="c-hero"><div class="wrap">${crumbs([["Home", "home"], ["Visit and Contact"]])}<div class="in"><h1 class="d1">Visit Neoman</h1><p class="lede">See the collection, explore the details and try the pieces that catch your eye. Visit our boutique at Prestige Plaza, Nairobi, and find what feels right for you.</p></div></div></section>
      <section class="sec"><div class="wrap visit">
        <div style="display:grid;gap:18px">
          <div class="im"><span class="concept-tag">Boutique concept</span>${Art.scene("boutique")}</div>
          <p class="muted" style="font-size:13px">Concept illustration inspired by a Lisbon storefront. It does not show the existing Prestige Plaza boutique.</p>
        </div>
        <div style="display:grid;gap:26px">
          <h2 class="d3">The boutique</h2>
          <dl class="dl">
            <div><dt>Address</dt><dd>${addr()}</dd></div>
            <div><dt>Opening hours</dt><dd>${hours ? hours.map(([d, t]) => `<div style="display:flex;justify-content:space-between;gap:16px;max-width:300px"><span>${esc(d)}</span><span class="num">${esc(t)}</span></div>`).join("") : pend("To be confirmed. Please enquire before visiting on public holidays.")}</dd></div>
            <div><dt>WhatsApp</dt><dd>${CONFIG.whatsappNumber ? `<span class="num" style="user-select:all">${esc(CONFIG.whatsappDisplay)}</span> <a class="link" style="margin-left:12px;font-size:11px" href="${waLink("Hello Neoman, I'd like to plan a visit.")}" target="_blank" rel="noopener">Message us</a>` : pend("To be confirmed")}</dd></div>
            <div><dt>Telephone</dt><dd>${CONFIG.phone ? `<span class="num" style="user-select:all">${esc(CONFIG.phone)}</span>` : pend("To be confirmed")}</dd></div>
            <div><dt>Email</dt><dd>${CONFIG.email ? `<span style="user-select:all">${esc(CONFIG.email)}</span>` : pend("To be confirmed")}</dd></div>
            <div><dt>Instagram</dt><dd>${CONFIG.instagram ? `<a href="https://www.instagram.com/${esc(CONFIG.instagram)}/" target="_blank" rel="noopener">@${esc(CONFIG.instagram)}</a>` : pend("To be confirmed")}</dd></div>
            <div><dt>Directions</dt><dd><a class="link" style="font-size:11px" href="${mapsLink()}" target="_blank" rel="noopener">${CONFIG.mapPinUrl ? "Open in Google Maps" : "Search Prestige Plaza on Google Maps"}</a>${CONFIG.mapPinUrl ? "" : `<p class="muted" style="font-size:13px;margin-top:8px">Exact boutique location to be added.</p>`}</dd></div>
          </dl>
          <div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn" data-book="">Book a Fitting</button><button class="btn ghost" data-book-consult="">Book a Consultation</button></div>
        </div>
      </div></section>
      <section class="sec paper" id="contact"><div class="wrap visit">
        <div style="display:grid;gap:18px;align-content:start"><p class="eyebrow">Contact</p><h2 class="d2">Send us an enquiry.</h2><p class="lede">Ask about a piece, a size, an occasion or a visit. Tell us how you would like us to reply.</p>
          ${LIVE() ? `<p class="muted" style="font-size:14px">We reply during opening hours. For a faster answer you can also message us on WhatsApp after sending.</p>` : `<p class="muted" style="font-size:14px">Demo mode: your message is kept in this browser only. Continue on WhatsApp to send it, or copy it.</p>`}</div>
        <div>${enquiryForm("c", null)}</div>
      </div></section>`,
      after() { bindEnquiry($("#form-c"), null); }
    };
  }

  function notFound() {
    return { title: "Page not found | Neoman", html: `<section class="sec"><div class="wrap" style="display:grid;gap:20px;justify-items:start"><p class="eyebrow">Not found</p><h1 class="d2">We couldn't find that page.</h1><p class="lede">It may have moved, or the piece may no longer be in the collection.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#new-arrivals">See New Arrivals</a><a class="btn ghost" href="#home">Return Home</a></div></div></section>` };
  }

  /* ---------- enquiry ---------- */
  function enquiryForm(pfx, item) {
    return `<form class="form" id="form-${pfx}" novalidate>
      ${item && item.look ? `<div style="display:grid;gap:8px">${item.look.map(x => `<div class="enq-item"><div class="th">${Art.product(x.p, x.p.colours.find(c => c.name === x.colour), "front")}</div><div><b>${esc(x.p.name)}</b><span>Ref. ${x.p.ref} · ${esc(x.colour)} · ${x.p.price == null ? "Price on request" : kes(nowPrice(x.p))}</span></div></div>`).join("")}</div>` : item ? `<div class="enq-item"><div class="th">${Art.product(item.p, item.p.colours.find(c => c.name === item.colour), "front")}</div><div><b>${esc(item.p.name)}</b><span>Ref. ${item.p.ref} · ${esc(item.colour)} · Size ${esc(item.size)} · ${item.p.price == null ? "Price on request" : kes(nowPrice(item.p))}</span></div></div>` : ""}
      <div class="f"><label for="${pfx}-name">Your name</label><input id="${pfx}-name" name="name" autocomplete="name" required value="${esc(ME ? ME.full_name : "")}"><span class="msg" aria-live="polite"></span></div>
      <div class="f"><span class="lbl" id="${pfx}-m-l">Preferred reply</span><div class="radios" role="radiogroup" aria-labelledby="${pfx}-m-l">
        ${[["whatsapp", "WhatsApp"], ["call", "Phone call"], ["email", "Email"]].map(([v, l], i) => `<label><input type="radio" name="method" value="${v}" ${i === 0 ? "checked" : ""}> ${l}</label>`).join("")}</div></div>
      <div class="f"><label for="${pfx}-contact" id="${pfx}-contact-l">Mobile number</label><input id="${pfx}-contact" name="contact" autocomplete="tel" inputmode="tel" required value="${esc(ME ? ME.phone : "")}"><span class="hint" id="${pfx}-hint">For example 07XX XXX XXX</span><span class="msg" aria-live="polite"></span></div>
      <div class="f"><span class="lbl" id="${pfx}-i-l">I'd like to</span><div class="radios" role="radiogroup" aria-labelledby="${pfx}-i-l">
        ${[["visit", "Visit the boutique"], ["delivery", "Ask about delivery"], ["info", "Ask a question"]].map(([v, l], i) => `<label><input type="radio" name="intent" value="${v}" ${i === 0 ? "checked" : ""}> ${l}</label>`).join("")}</div></div>
      <div class="f"><label for="${pfx}-msg">Message ${item ? "(optional)" : ""}</label><textarea id="${pfx}-msg" name="message" ${item ? "" : "required"} placeholder="${item ? "Anything we should know? An occasion, a date, another size to compare." : "Tell us what you are looking for."}"></textarea><span class="msg" aria-live="polite"></span></div>
      <button class="btn block" type="submit">${LIVE() ? "Send Enquiry" : item ? "Prepare My Enquiry" : "Prepare My Message"}</button>
      <div class="out" aria-live="polite"></div>
    </form>`;
  }
  function bindEnquiry(form, item) {
    const contact = form.querySelector('[name="contact"]'), lab = form.querySelector('[id$="-contact-l"]'), hint = form.querySelector('[id$="-hint"]');
    form.addEventListener("change", e => {
      if (e.target.name !== "method") return;
      const em = e.target.value === "email";
      lab.textContent = em ? "Email address" : "Mobile number"; hint.textContent = em ? "We'll reply to this address." : "For example 07XX XXX XXX";
      contact.type = em ? "email" : "tel"; contact.autocomplete = em ? "email" : "tel"; contact.inputMode = em ? "email" : "tel";
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(form), d = Object.fromEntries(fd);
      const setErr = (name, msg) => { const f = form.querySelector(`[name="${name}"]`).closest(".f"); f.classList.toggle("err", !!msg); f.querySelector(".msg").textContent = msg || ""; return !msg; };
      let ok = true, first = null;
      const chk = (n, m) => { if (!setErr(n, m) && ok) { ok = false; first = n; } };
      chk("name", d.name.trim().length < 2 ? "Enter your name." : "");
      const v = d.contact.trim();
      chk("contact", d.method === "email" ? (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter an email address, like name@example.com.") : (/^(\+?254|0)[17]\d{8}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Enter a Kenyan mobile number, like 0712 345 678."));
      if (!item) chk("message", d.message.trim().length < 5 ? "Tell us a little about what you need." : "");
      if (!ok) { form.querySelector(`[name="${first}"]`).focus(); return; }
      const intent = { visit: "I'd like to see it at the boutique.", delivery: "I'd like to ask about delivery.", info: "I have a question." }[d.intent];
      const lines = [`Hello Neoman, my name is ${d.name.trim()}.`];
      if (item && item.look) lines.push("I'm interested in this look from Fit Yourself:", ...item.look.map(x => `- ${x.p.name} (Ref. ${x.p.ref}), ${x.colour}`), "Please let me know which sizes you have.");
      else if (item) lines.push(`I'm interested in the ${item.p.name} (Ref. ${item.p.ref}), colour ${item.colour}, size ${item.size}.`);
      lines.push(intent);
      if (d.message.trim()) lines.push(d.message.trim());
      lines.push(`Please reply by ${({ whatsapp: "WhatsApp", call: "phone call", email: "email" })[d.method]}: ${v}.`);
      const text = lines.join("\n");
      const out = form.querySelector(".out"), wa = waLink(text), btn = form.querySelector('button[type="submit"]');
      const items = item && item.look ? item.look.map(x => ({ ref: x.p.ref, name: x.p.name, colour: x.colour, price: nowPrice(x.p) })) : item ? [{ ref: item.p.ref, name: item.p.name, colour: item.colour, size: item.size, price: nowPrice(item.p) }] : [];
      btn.disabled = true; out.innerHTML = `<div class="status"><p>Sending…</p></div>`;
      NM.createEnquiry({ kind: item && item.look ? "look" : item ? "product" : "general", name: d.name.trim(), contact: v, method: d.method, intent: d.intent, message: d.message.trim(), items })
        .then(refNo => {
          btn.disabled = false;
          out.innerHTML = LIVE()
            ? `<div class="status ok" tabindex="-1"><h3>Enquiry sent · Ref ${esc(refNo)}</h3><p>Thank you. We'll reply by ${({ whatsapp: "WhatsApp", call: "phone", email: "email" })[d.method]} during opening hours.${wa ? " Want a faster answer? Send it on WhatsApp too." : ""}</p>${wa ? `<div class="acts"><a class="btn ghost" href="${waLink(text + "\n(Ref " + refNo + ")")}" target="_blank" rel="noopener">Also Send on WhatsApp</a></div>` : ""}</div>`
            : `<div class="status ok" tabindex="-1"><h3>Your message is ready</h3><p>Demo mode: this enquiry is saved in this browser only, so Neoman hasn't received it.${wa ? " Continue on WhatsApp to send it, or copy it." : " Copy it to send by another channel."}</p><pre>${esc(text)}</pre><div class="acts">${wa ? `<a class="btn" href="${wa}" target="_blank" rel="noopener">Continue on WhatsApp</a>` : ""}<button type="button" class="btn ghost" data-copy>Copy Message</button></div></div>`;
          const cp = out.querySelector("[data-copy]"); if (cp) cp.addEventListener("click", ev => copy(text, ev.currentTarget));
          out.querySelector(".status").focus();
        })
        .catch(() => {
          btn.disabled = false;
          out.innerHTML = `<div class="status" tabindex="-1"><h3>Not sent</h3><p>We couldn't send your enquiry just now. Please try again${wa ? ", or send it on WhatsApp" : ""}.</p>${wa ? `<div class="acts"><a class="btn" href="${wa}" target="_blank" rel="noopener">Send on WhatsApp</a></div>` : ""}</div>`;
          out.querySelector(".status").focus();
        });
    });
  }

  /* ---------- modals ---------- */
  let lastFocus = null;
  function openModal(html, label) {
    const m = $("#modal"); lastFocus = document.activeElement;
    $("#modal-body").innerHTML = html; m.setAttribute("aria-label", label);
    m.classList.add("open"); m.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
    setTimeout(() => ($("#modal-body input,#modal-body button,#modal-body a") || $("#modal .x")).focus(), 60);
  }
  function closeModal() { const m = $("#modal"); if (!m.classList.contains("open")) return; m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); }
  function openEnquiry(item) {
    openModal(`<div style="display:grid;gap:8px"><p class="eyebrow">Enquire</p><h2 class="d3">${item && item.look ? "Enquire About This Look" : item ? "Enquire About This Piece" : "Make an Enquiry"}</h2><p class="muted" style="font-size:15px">${item && item.look ? "We'll confirm availability and sizes for each piece." : item ? "We'll confirm availability in your size and colour." : "Ask about a piece, a size or a visit."}</p></div>${enquiryForm("m", item)}`, "Enquiry");
    bindEnquiry($("#form-m"), item);
  }
  function openGuide(k) {
    const g = SIZE_GUIDES[k];
    const all = Object.entries(SIZE_GUIDES);
    openModal(`<div style="display:grid;gap:8px"><p class="eyebrow">Size guide</p><h2 class="d3">${esc(g.title)}</h2><p class="muted" style="font-size:15px">${esc(g.note)}</p>${CONFIG.demoMode ? `<span class="sample" style="justify-self:start">Sample guide — confirm against stock</span>` : ""}</div>
      <div class="tbl-wrap"><table><thead><tr>${g.head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${g.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row" style="font-size:14.5px;letter-spacing:0;text-transform:none;color:var(--ink)">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="muted" style="font-size:14px">Between sizes? Try both at the boutique, or ask us when you enquire. <a href="#edit-fit" data-close>Read the fit guide</a>.</p>
      <div class="chips" aria-label="Other guides">${all.filter(([kk]) => kk !== k).map(([kk, gg]) => `<button class="chip" data-guide="${kk}">${esc(gg.title)}</button>`).join("")}</div>`, "Size guide");
  }

  /* ---------- search ---------- */
  function openSearch() {
    openModal(`<div style="display:grid;gap:8px"><p class="eyebrow">Search</p><div class="f"><label for="q" class="sr">Search the collection</label><input id="q" type="search" placeholder="Search suits, shirts, colours…" autocomplete="off"></div>
      <div class="chips" style="margin-top:4px">${["Navy", "Pinstripe", "White shirt", "Wedding", "Jeans", "Polo"].map(t => `<button class="chip" data-q="${t}">${t}</button>`).join("")}</div></div><div id="q-out" aria-live="polite"></div>`, "Search");
    const q = $("#q"), out = $("#q-out");
    const run = () => {
      const t = q.value.trim().toLowerCase();
      if (!t) { out.innerHTML = ""; return; }
      const words = t.split(/\s+/);
      const hay = p => [p.name, p.ref, p.type, p.fit, p.collar, (catOf(p.category) || {}).label, p.description, ...p.colours.map(c => c.name + " " + (c.pattern || ""))].join(" ").toLowerCase();
      const ps = PRODUCTS.filter(p => words.every(w => hay(p).includes(w.replace(/s$/, ""))));
      const as = ARTICLES.filter(a => words.every(w => (a.title + " " + a.dek + " " + a.topic).toLowerCase().includes(w.replace(/s$/, ""))));
      out.innerHTML = (ps.length || as.length) ? `<div style="display:grid;gap:10px">${ps.slice(0, 6).map(p => `<a class="enq-item" href="#${slug(p.ref)}" data-close style="text-decoration:none"><div class="th">${productImages(p, p.colours[0])[0]}</div><div><b>${esc(p.name)}</b><span>${esc((catOf(p.category) || {}).label || "")} · ${p.price == null ? "Price on request" : kes(nowPrice(p))}</span></div></a>`).join("")}
        ${as.map(a => `<a href="#edit-${a.slug}" data-close class="link" style="justify-self:start">${esc(a.title)}</a>`).join("")}</div>`
        : `<p class="muted">No results for “${esc(q.value)}”. Try a colour, a category or an occasion.</p>`;
    };
    q.addEventListener("input", run);
    $("#modal-body").addEventListener("click", e => { const c = e.target.closest("[data-q]"); if (c) { q.value = c.dataset.q; run(); q.focus(); } });
  }

  /* =================================================================
     V2 — bookings, Fit Yourself, Image Consulting, app
     ================================================================= */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }
  };
  const isMobileNo = v => /^(\+?254|0)[17]\d{8}$/.test(v.replace(/[\s-]/g, ""));
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fmtDay = d => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  /* ---------- booking (fittings + consultations) ---------- */
  function openBooking(opts = {}) {
    const consult = opts.kind === "consult";
    const b = { date: null, time: null, session: opts.session || "style", location: opts.location || "boutique" };
    const items = opts.items || [];
    const days = [];
    const now = new Date();
    for (let i = 0; i < CONFIG.bookingDaysAhead; i++) { const d = new Date(now); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); days.push(d); }
    const sess = () => CONSULTING.sessions.find(s => s.id === b.session);
    let TAKEN = [];
    const cap = () => consult ? (CONFIG.consultCapacity || 1) : (CONFIG.fittingCapacity || 2);
    const takenAt = (day, t) => TAKEN.filter(x => x.day === day && x.slot === t && (consult ? x.kind === "consult" : (x.kind === "fitting" || x.location === "boutique"))).reduce((a, x) => a + Number(x.n || 0), 0);
    const itemsHtml = items.length ? `<div style="display:grid;gap:8px">${items.map(it => `<div class="enq-item"><div class="th">${productImages(it.p, it.colour)[0]}</div><div><b>${esc(it.p.name)}</b><span>Ref. ${it.p.ref} · ${esc(it.colour.name)}${it.size ? ` · Size ${esc(it.size)}` : ""}</span></div></div>`).join("")}</div>` : "";
    openModal(`<div style="display:grid;gap:8px"><p class="eyebrow">${consult ? "Image consulting" : "Boutique fitting"}</p>
        <h2 class="d3">${consult ? "Book a Consultation" : "Book a Fitting"}</h2>
        <p class="muted" style="font-size:15px">${consult ? "Choose a session, where you would like to meet, and a time that suits you." : `Choose a time to come in and try ${items.length ? (items.length > 1 ? "these pieces" : "this piece") : "the collection"} at ${esc(CONFIG.address.building)}. We'll have ${items.length ? "your sizes" : "a fitting room"} ready.`}</p></div>
      ${itemsHtml}
      <form class="form bk" id="bk-form" novalidate>
        ${consult ? `<fieldset class="opt"><legend>Session</legend><div class="bk-sess" role="radiogroup" aria-label="Session">${CONSULTING.sessions.map(s => `<label class="bk-card"><input type="radio" name="session" value="${s.id}" ${s.id === b.session ? "checked" : ""}><span><b>${esc(s.name)}</b><small>${esc(s.summary)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset class="opt"><legend>Where</legend><div class="radios" id="bk-loc"></div><p class="hint muted" id="bk-loc-note" style="font-size:13px"></p></fieldset>
        <div class="f" id="bk-addr-f" hidden><label for="bk-addr">Area and address</label><input id="bk-addr" name="address" autocomplete="street-address" placeholder="e.g. Kilimani, Argwings Kodhek Road, house or office name"><span class="msg" aria-live="polite"></span></div>` : ""}
        <fieldset class="opt"><legend>Date</legend>
          <div class="bk-days" role="radiogroup" aria-label="Date">${days.map((d, i) => { const closed = CONFIG.bookingClosedWeekdays.includes(d.getDay()); return `<button type="button" class="bk-day" role="radio" aria-checked="false" data-d="${i}" ${closed ? `aria-disabled="true" aria-label="${fmtDay(d)}, closed"` : `aria-label="${fmtDay(d)}"`}><small>${i === 0 ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</small><b class="num">${d.getDate()}</b><small>${closed ? "Closed" : d.toLocaleDateString("en-GB", { month: "short" })}</small></button>`; }).join("")}</div>
          <p class="field-err" id="bk-date-err" role="alert"></p></fieldset>
        <fieldset class="opt"><legend>Time <span id="bk-day-label">Choose a date first</span></legend>
          <div class="bk-slots" id="bk-slots" role="radiogroup" aria-label="Time"></div>
          <p class="field-err" id="bk-time-err" role="alert"></p></fieldset>
        <div class="f"><label for="bk-name">Your name</label><input id="bk-name" name="name" autocomplete="name"><span class="msg" aria-live="polite"></span></div>
        <div class="f"><label for="bk-phone">Mobile number</label><input id="bk-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXX"><span class="msg" aria-live="polite"></span></div>
        <div class="f"><label for="bk-email">Email (optional)</label><input id="bk-email" name="email" type="email" autocomplete="email"><span class="msg" aria-live="polite"></span></div>
        <div class="f"><label for="bk-notes">Anything we should know? (optional)</label><textarea id="bk-notes" name="notes" placeholder="${consult ? "Your work, an upcoming occasion, what you would like help with." : "Sizes to compare, an occasion, a date you are dressing for."}"></textarea></div>
        ${!ME ? `<p class="muted" style="font-size:13.5px">Have an account? <a href="#account" data-close>Sign in</a> so we can bring your saved sizes to the fitting.</p>` : ""}
        <button class="btn block" type="submit">Request ${consult ? "Consultation" : "Fitting"}</button>
        <div class="out" aria-live="polite"></div>
      </form>`, consult ? "Book a consultation" : "Book a fitting");
    const form = $("#bk-form");
    const drawLoc = () => {
      if (!consult) return;
      const s = sess(); if (!s.where.includes(b.location)) b.location = s.where[0];
      $("#bk-loc").innerHTML = s.where.map(w => `<label><input type="radio" name="location" value="${w}" ${w === b.location ? "checked" : ""}> ${esc(CONSULTING.locations[w].label)}</label>`).join("");
      $("#bk-loc-note").textContent = CONSULTING.locations[b.location].note;
      $("#bk-addr-f").hidden = b.location === "boutique";
    };
    const drawSlots = () => {
      const box = $("#bk-slots");
      if (b.date == null) { box.innerHTML = `<p class="muted" style="grid-column:1/-1;font-size:14px">Select a date to see available times.</p>`; return; }
      const d = days[b.date], today = b.date === 0;
      $("#bk-day-label").textContent = fmtDay(d);
      box.innerHTML = CONFIG.bookingSlots.map(t => {
        const hr = parseInt(t, 10);
        const past = today && hr <= new Date().getHours() + 1;
        const booked = takenAt(dayKey(d), t) >= cap();
        const off = past || booked;
        return `<button type="button" class="bk-slot" role="radio" data-t="${t}" aria-checked="${b.time === t}" ${off ? `aria-disabled="true" aria-label="${t}, ${past ? "unavailable" : "booked"}"` : ""}><span class="num">${t}</span>${off ? `<small>${past ? "Past" : "Booked"}</small>` : ""}</button>`;
      }).join("");
      if (![...box.querySelectorAll('.bk-slot:not([aria-disabled="true"])')].length) box.insertAdjacentHTML("beforeend", `<p class="muted" style="grid-column:1/-1;font-size:14px">No times left on this day. Please choose another date.</p>`);
    };
    drawLoc(); drawSlots();
    NM.bookedSlots(dayKey(days[0]), dayKey(days[days.length - 1])).then(r => { TAKEN = r || []; drawSlots(); }).catch(() => { });
    if (ME) { $("#bk-name").value = ME.full_name || ""; $("#bk-phone").value = ME.phone || ""; $("#bk-email").value = ME.email || ""; }
    form.addEventListener("change", e => {
      if (e.target.name === "session") { b.session = e.target.value; drawLoc(); }
      if (e.target.name === "location") { b.location = e.target.value; drawLoc(); b.time = null; drawSlots(); }
    });
    form.addEventListener("click", e => {
      const dBtn = e.target.closest(".bk-day");
      if (dBtn) {
        if (dBtn.getAttribute("aria-disabled") === "true") { $("#bk-date-err").textContent = "The boutique is closed on this day. Choose another date."; return; }
        b.date = +dBtn.dataset.d; b.time = null; $("#bk-date-err").textContent = "";
        $$(".bk-day", form).forEach(x => x.setAttribute("aria-checked", x === dBtn)); drawSlots(); return;
      }
      const tBtn = e.target.closest(".bk-slot");
      if (tBtn) {
        if (tBtn.getAttribute("aria-disabled") === "true") { $("#bk-time-err").textContent = "That time isn't available. Choose another."; return; }
        b.time = tBtn.dataset.t; $("#bk-time-err").textContent = "";
        $$(".bk-slot", form).forEach(x => x.setAttribute("aria-checked", x === tBtn));
      }
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      let first = null;
      const setErr = (name, msg) => { const f = form.querySelector(`[name="${name}"]`).closest(".f"); f.classList.toggle("err", !!msg); f.querySelector(".msg").textContent = msg || ""; if (msg && !first) first = form.querySelector(`[name="${name}"]`); };
      if (b.date == null) { $("#bk-date-err").textContent = "Choose a date."; first = first || $(".bk-day:not([aria-disabled='true'])", form); }
      if (!b.time) { $("#bk-time-err").textContent = b.date == null ? "Choose a date, then a time." : "Choose a time."; first = first || $(".bk-slot:not([aria-disabled='true'])", form) || $(".bk-day", form); }
      setErr("name", d.name.trim().length < 2 ? "Enter your name." : "");
      setErr("phone", isMobileNo(d.phone || "") ? "" : "Enter a Kenyan mobile number, like 0712 345 678.");
      setErr("email", d.email && !isEmail(d.email.trim()) ? "Check the email address, or leave it blank." : "");
      if (consult && b.location !== "boutique") setErr("address", (d.address || "").trim().length < 4 ? "Tell us the area and address where we should meet you." : "");
      if (first) { first.focus(); return; }
      const when = `${fmtDay(days[b.date])} at ${b.time}`;
      const lines = [];
      if (consult) {
        const s = sess();
        lines.push(`Hello Neoman, I'd like to book a ${s.name} (image consulting) ${CONSULTING.locations[b.location].label.toLowerCase()} on ${when}.`);
        if (b.location !== "boutique") lines.push(`Location: ${d.address.trim()}`);
      } else {
        lines.push(`Hello Neoman, I'd like to book a fitting at the boutique on ${when}.`);
        if (items.length) lines.push("Pieces to try:", ...items.map(it => `- ${it.p.name} (Ref. ${it.p.ref}), ${it.colour.name}${it.size ? `, size ${it.size}` : ""}`));
      }
      lines.push(`Name: ${d.name.trim()}`, `Mobile: ${d.phone.trim()}`);
      if (d.email.trim()) lines.push(`Email: ${d.email.trim()}`);
      if (d.notes.trim()) lines.push(`Notes: ${d.notes.trim()}`);
      const text = lines.join("\n"), wa = waLink(text), out = $(".out", form), btn = $('button[type="submit"]', form);
      btn.disabled = true; out.innerHTML = `<div class="status"><p>Sending your request…</p></div>`;
      NM.createBooking({ kind: consult ? "consult" : "fitting", session: consult ? b.session : "", location: consult ? b.location : "boutique", address: consult && b.location !== "boutique" ? d.address.trim() : "", day: dayKey(days[b.date]), slot: b.time, name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim(), notes: d.notes.trim(), items: items.map(it => ({ ref: it.p.ref, name: it.p.name, colour: it.colour.name, size: it.size || null })) })
        .then(refNo => {
          if (LIVE()) {
            out.innerHTML = `<div class="status ok" tabindex="-1"><h3>Request received · Ref ${esc(refNo)}</h3><p>${when}. We'll confirm the time by phone or WhatsApp. Your booking isn't final until we confirm it.</p>${wa ? `<div class="acts"><a class="btn ghost" href="${waLink(text + "\n(Ref " + refNo + ")")}" target="_blank" rel="noopener">Also Message Us on WhatsApp</a></div>` : ""}</div>`;
            form.querySelectorAll("input,textarea,.bk-day,.bk-slot").forEach(x => x.disabled = true);
          } else {
            btn.disabled = false;
            out.innerHTML = `<div class="status ok" tabindex="-1"><h3>Your request is ready</h3><p>${when}. Demo mode: this request is saved in this browser only, so nothing has been reserved.${wa ? " Send it on WhatsApp and Neoman will confirm the time." : " Copy it to send by another channel."}</p><pre>${esc(text)}</pre><div class="acts">${wa ? `<a class="btn" href="${wa}" target="_blank" rel="noopener">Continue on WhatsApp</a>` : ""}<button type="button" class="btn ghost" data-copy>Copy Request</button></div></div>`;
            $("[data-copy]", out).addEventListener("click", ev => copy(text, ev.currentTarget));
          }
          $(".status", out).focus();
        })
        .catch(() => {
          btn.disabled = false;
          out.innerHTML = `<div class="status" tabindex="-1"><h3>Not sent</h3><p>We couldn't send your request just now. Please try again${wa ? ", or send it on WhatsApp" : ""}.</p>${wa ? `<div class="acts"><a class="btn" href="${wa}" target="_blank" rel="noopener">Send on WhatsApp</a></div>` : ""}</div>`;
          $(".status", out).focus();
        });
    });
  }

  /* ---------- Fit Yourself ---------- */
  const SKINS = [["Deep", "#3B2219"], ["Rich brown", "#5A3825"], ["Brown", "#7A4E32"], ["Warm", "#9C6B47"], ["Medium", "#C08A62"], ["Light", "#E0B48F"]];
  const TIES = [["auto", "As styled"], ["none", "No tie"], ["#6d1f24", "Burgundy"], ["#1f2a44", "Navy"], ["#3a3b3e", "Charcoal"], ["bow", "Black bow tie"]];
  const SHOES = [["#1b1614", "Black"], ["#5a3a24", "Brown"], ["#ece8e0", "White trainers"]];
  const slotOf = p => ({ suit: "jacket", overshirt: "jacket", trucker: "jacket", trousers: "bottom", jeans: "bottom" })[(p.art || {}).kind] || "top";
  const fitable = p => p && p.art && p.art.kind && p.colours && p.colours.length;
  const DEFAULT_LOOKS = [
    { name: "Boardroom", jacket: ["NM-SU-102", 0], top: ["NM-SH-201", 1], bottom: "match", tie: "#1f2a44", shoes: "#1b1614" },
    { name: "Wedding guest", jacket: ["NM-SU-105", 0], top: ["NM-SH-205", 0], bottom: "match", tie: "#1f2a44", shoes: "#5a3a24" },
    { name: "Black tie", jacket: ["NM-SU-106", 0], top: ["NM-SH-206", 0], bottom: "match", tie: "bow", shoes: "#1b1614" },
    { name: "Smart Friday", jacket: ["NM-SU-103", 0], top: ["NM-CW-302", 1], bottom: ["NM-DN-401", 0], tie: "none", shoes: "#5a3a24" },
    { name: "Weekend", jacket: ["NM-CW-303", 0], top: ["NM-CW-302", 0], bottom: ["NM-DN-403", 0], tie: "none", shoes: "#ece8e0" }
  ];
  const fit = Object.assign({ jacket: ["NM-SU-101", 0], top: ["NM-SH-201", 0], bottom: "match", tie: "auto", shoes: "#1b1614", skin: "#5A3825", tab: "jacket" }, store.get("neoman-fit", {}));
  const saveFit = () => store.set("neoman-fit", fit);
  const pick = a => { if (!a || a === "match") return null; const p = byRef(a[0]); if (!fitable(p)) return null; return { p, colour: p.colours[a[1]] || p.colours[0] }; };
  const fitIsSuit = () => { const j = pick(fit.jacket); return !!(j && j.p.art.kind === "suit"); };
  const firstOf = sl => { const p = PRODUCTS.find(x => fitable(x) && slotOf(x) === sl); return p ? [p.ref, 0] : null; };
  function lookOk(l) { return l && pick(l.top) && (l.bottom === "match" ? pick(l.jacket) : pick(l.bottom)) && (!l.jacket || pick(l.jacket)); }
  const looksList = () => (Array.isArray(LOOKS) && LOOKS.length ? LOOKS : DEFAULT_LOOKS).filter(lookOk);
  function sanitizeFit() {
    if (fit.jacket && !pick(fit.jacket)) fit.jacket = null;
    if (!pick(fit.top)) fit.top = firstOf("top");
    if (fit.bottom === "match" && !fitIsSuit()) fit.bottom = firstOf("bottom");
    if (fit.bottom !== "match" && !pick(fit.bottom)) fit.bottom = fitIsSuit() ? "match" : firstOf("bottom");
  }
  function fitSel() {
    return { jacket: pick(fit.jacket), top: pick(fit.top), bottom: fit.bottom === "match" && fitIsSuit() ? "match" : pick(fit.bottom === "match" ? firstOf("bottom") : fit.bottom), tie: fit.tie, shoes: fit.shoes, skin: fit.skin };
  }
  function fitPieces() {
    const s = fitSel(), out = [];
    if (s.jacket) out.push({ slot: s.jacket.p.art.kind === "suit" ? "Suit" : "Jacket", ...s.jacket });
    out.push({ slot: "Top", ...s.top });
    if (s.bottom !== "match") out.push({ slot: "Trousers", ...s.bottom });
    return out;
  }
  function setPiece(p, ci = 0) {
    const sl = slotOf(p);
    fit[sl] = [p.ref, ci];
    if (sl === "jacket" && p.art.kind === "suit" && (fit.bottom === "match" || !fit.bottom)) fit.bottom = "match";
    if (sl === "jacket" && p.art.kind !== "suit" && fit.bottom === "match") fit.bottom = firstOf("bottom");
    fit.tab = sl; saveFit();
  }

  function lookSvg(l, skin) {
    if (!l) return "";
    const j = pick(l.jacket), suit = j && j.p.art.kind === "suit";
    return Art.outfit({ jacket: j, top: pick(l.top), bottom: l.bottom === "match" && suit ? "match" : pick(l.bottom === "match" ? firstOf("bottom") : l.bottom), tie: l.tie || "auto", shoes: l.shoes || "#1b1614", skin });
  }
  function fitPage() {
    sanitizeFit();
    if (!pick(fit.top) || !(fitSel().bottom)) return { title: "Fit Yourself | Neoman", html: `<section class="sec"><div class="wrap" style="display:grid;gap:16px;justify-items:start"><h1 class="d2">Fit Yourself</h1><p class="lede">The mannequin needs at least one shirt or top and one pair of trousers in the collection. Please check back soon.</p></div></section>` };
    const FIT_PRESETS = looksList();
    return {
      title: "Fit Yourself | Neoman Nairobi", desc: "Pair suits, shirts, casualwear and denim on the Neoman mannequin and see how a look comes together before you visit.",
      html: `<section class="c-hero"><div class="wrap">${crumbs([["Home", "home"], ["Fit Yourself"]])}<div class="in"><h1 class="d1">Fit Yourself</h1><p class="lede">Dress the mannequin. Pair a suit with a shirt, try a knit under a jacket or chinos with denim, and see how the pieces work together. When you like the look, book a fitting and we'll have it ready.</p></div></div></section>
      <section class="wrap fit" aria-label="Outfit builder">
        <div class="fit-stage">
          <div class="fit-fig" id="fit-fig" aria-live="polite"></div>
          <fieldset class="fit-skin"><legend>Skin tone</legend><div class="sw-row" role="radiogroup" aria-label="Mannequin skin tone">${SKINS.map(([n, h]) => `<button type="button" class="swb" role="radio" data-skin="${h}" aria-label="${n}" aria-checked="${fit.skin === h}"><span style="background:${h}"></span></button>`).join("")}</div></fieldset>
        </div>
        <div class="fit-panel">
          <div class="fit-presets"><span class="eyebrow">Start from a look</span><div class="chips">${FIT_PRESETS.map((l, i) => `<button type="button" class="chip" data-preset="${i}">${esc(l.name)}</button>`).join("")}</div></div>
          <div class="fit-tabs" role="tablist" aria-label="Choose what to change">${[["jacket", "Jacket"], ["top", "Shirt & top"], ["bottom", "Trousers"], ["finish", "Tie & shoes"]].map(([k, l]) => `<button type="button" role="tab" id="ft-${k}" aria-controls="fit-list" aria-selected="${fit.tab === k}" data-tab="${k}">${l}</button>`).join("")}</div>
          <div id="fit-list" role="tabpanel" class="fit-list"></div>
          <div class="fit-sum" id="fit-sum"></div>
        </div>
      </section>`,
      after() {
        const root = $(".fit");
        const drawFig = () => { $("#fit-fig").innerHTML = Art.outfit(fitSel()); };
        const drawSum = () => {
          const ps = fitPieces(), total = ps.reduce((a, x) => a + (nowPrice(x.p) || 0), 0);
          $("#fit-sum").innerHTML = `<p class="eyebrow">Your look</p>
            <ul>${ps.map(x => `<li><span><small>${x.slot}</small><a href="#${slug(x.p.ref)}">${esc(x.p.name)}</a> <span class="muted">· ${esc(x.colour.name)}</span></span><span class="num">${x.p.price == null ? "On request" : kes(nowPrice(x.p))}</span></li>`).join("")}
            ${fitSel().bottom === "match" ? `<li><span><small>Trousers</small>Matching suit trousers</span><span class="muted" style="font-size:13px">Included</span></li>` : ""}</ul>
            <div class="fit-total"><span>Total${CONFIG.demoMode ? " <small>Demo prices</small>" : ""}</span><b class="num">${kes(total)}</b></div>
            <div style="display:grid;gap:10px"><button class="btn block" id="fit-add">Add This Look to Order</button><button class="btn ghost block" id="fit-book">Book a Fitting for This Look</button><button class="link" id="fit-enq" style="justify-self:center">Enquire About This Look</button></div>
            <p class="muted" style="font-size:12.5px">Ties and shoes are shown for styling only and aren't included in the total.</p>`;
        };
        const optBtn = (p, sl) => {
          const cur = fit[sl], on = cur && cur !== "match" && cur[0] === p.ref;
          const c = on ? (p.colours[cur[1]] || p.colours[0]) : p.colours[0];
          return `<div class="fopt-w"><button type="button" class="fopt" data-ref="${p.ref}" aria-pressed="${on}"><span class="im">${Art.product(p, c, "front")}</span><span class="nm">${esc(p.name)}</span><span class="pr num">${p.price == null ? "On request" : kes(nowPrice(p))}</span></button>
            ${on && p.colours.length > 1 ? `<div class="sw-row sm" role="radiogroup" aria-label="${esc(p.name)} colour">${p.colours.map((cc, i) => `<button type="button" class="swb" role="radio" data-ref="${p.ref}" data-ci="${i}" aria-checked="${i === cur[1]}" aria-label="${esc(cc.name)}"><span style="background:${cc.hex}"></span></button>`).join("")}</div>` : ""}</div>`;
        };
        const drawList = () => {
          const box = $("#fit-list"), t = fit.tab;
          $$(".fit-tabs [data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === t));
          box.setAttribute("aria-labelledby", "ft-" + t);
          if (t === "finish") {
            box.innerHTML = `<div class="fit-fin"><fieldset><legend>Tie</legend><div class="chips">${TIES.map(([v, l]) => `<button type="button" class="chip" data-tie="${v}" aria-pressed="${fit.tie === v}">${v.startsWith("#") ? `<span class="dot" style="background:${v}"></span>` : ""}${l}</button>`).join("")}</div><p class="muted" style="font-size:13px;margin-top:10px">Ties show with a suit and a collared shirt.</p></fieldset>
              <fieldset><legend>Shoes</legend><div class="chips">${SHOES.map(([v, l]) => `<button type="button" class="chip" data-shoes="${v}" aria-pressed="${fit.shoes === v}"><span class="dot" style="background:${v}"></span>${l}</button>`).join("")}</div></fieldset></div>`;
            return;
          }
          let list = PRODUCTS.filter(p => fitable(p) && slotOf(p) === t);
          if (t === "jacket") list.sort((a, b) => (a.art.kind !== "suit") - (b.art.kind !== "suit"));
          let extra = "";
          if (t === "jacket") extra = `<div class="fopt-w"><button type="button" class="fopt none" data-none="jacket" aria-pressed="${!fit.jacket}"><span class="im"><span>No jacket</span></span><span class="nm">Shirt or top only</span><span class="pr">&nbsp;</span></button></div>`;
          if (t === "bottom" && fitIsSuit()) { const j = pick(fit.jacket); extra = `<div class="fopt-w"><button type="button" class="fopt" data-match aria-pressed="${fit.bottom === "match"}"><span class="im" style="background:${j.colour.hex}"><span style="color:#f2ece2">Matching trousers</span></span><span class="nm">From the ${esc(j.p.name)}</span><span class="pr muted">Included</span></button></div>`; }
          box.innerHTML = `<div class="fopts">${extra}${list.map(p => optBtn(p, t)).join("")}</div>`;
        };
        const refresh = (list = true) => { drawFig(); drawSum(); if (list) drawList(); };
        refresh();
        root.addEventListener("click", e => {
          const sk = e.target.closest("[data-skin]");
          if (sk) { fit.skin = sk.dataset.skin; saveFit(); $$("[data-skin]").forEach(x => x.setAttribute("aria-checked", x === sk)); drawFig(); return; }
          const tab = e.target.closest("[data-tab]"); if (tab) { fit.tab = tab.dataset.tab; saveFit(); drawList(); return; }
          const pr = e.target.closest("[data-preset]");
          if (pr) { const l = looksList()[+pr.dataset.preset]; Object.assign(fit, { jacket: l.jacket, top: l.top, bottom: l.bottom, tie: l.tie, shoes: l.shoes }); saveFit(); refresh(); toast(`${l.name} look applied`); return; }
          const sw = e.target.closest(".fopt-w .swb");
          if (sw) { const p = byRef(sw.dataset.ref), sl = slotOf(p); fit[sl] = [p.ref, +sw.dataset.ci]; saveFit(); refresh(); return; }
          const no = e.target.closest("[data-none]"); if (no) { fit.jacket = null; if (fit.bottom === "match") fit.bottom = firstOf("bottom"); saveFit(); refresh(); return; }
          if (e.target.closest("[data-match]")) { fit.bottom = "match"; saveFit(); refresh(); return; }
          const op = e.target.closest(".fopt[data-ref]");
          if (op) { const p = byRef(op.dataset.ref), sl = slotOf(p); const cur = fit[sl]; fit[sl] = [p.ref, cur && cur[0] === p.ref ? cur[1] : 0]; if (sl === "jacket") setPiece(p, fit.jacket[1]); saveFit(); refresh(); return; }
          const ti = e.target.closest("[data-tie]"); if (ti) { fit.tie = ti.dataset.tie; saveFit(); refresh(); return; }
          const sh = e.target.closest("[data-shoes]"); if (sh) { fit.shoes = sh.dataset.shoes; saveFit(); refresh(); return; }
          if (e.target.closest("#fit-add")) { const ps = fitPieces().filter(x => !soldOut(x.p)); let n = 0; ps.forEach(x => n += addToBag(x.p, x.colour.name, "", 1)); addedToBag(n, n > 1 ? `${n} pieces` : "The look"); return; }
          if (e.target.closest("#fit-book")) openBooking({ kind: "fitting", items: fitPieces().map(x => ({ p: x.p, colour: x.colour })) });
          if (e.target.closest("#fit-enq")) openEnquiry({ look: fitPieces().map(x => ({ p: x.p, colour: x.colour.name })) });
        });
        $(".fit-tabs").addEventListener("keydown", e => {
          if (!/Arrow(Left|Right)/.test(e.key)) return;
          const tabs = $$(".fit-tabs [data-tab]"), i = tabs.findIndex(t => t.dataset.tab === fit.tab), n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
          fit.tab = tabs[n].dataset.tab; saveFit(); drawList(); tabs[n].focus();
        });
      }
    };
  }

  /* ---------- Image Consulting ---------- */
  function consultingPage() {
    return {
      title: "Image Consulting | Neoman Nairobi", desc: "Book a Neoman image consultation at the boutique in Prestige Plaza, at your home or at your office in Nairobi.",
      html: `<section class="cons-hero dark"><div class="im">${Art.scene("swatches")}</div>
        <div class="wrap tx">${crumbs([["Home", "home"], ["Image Consulting"]])}<p class="eyebrow">A Neoman service</p><h1 class="d1">Image Consulting</h1>
        <p class="lede">Personal guidance on how you dress for work, occasions and everyday life. Meet a Neoman consultant at the boutique, at your home or at your office.</p>
        <div class="ctas"><button class="btn light" data-book-consult="">Book a Consultation</button><a class="btn line-light" href="#cons-sessions">See the Sessions</a></div></div></section>
      <section class="sec"><div class="wrap intro">
        <h2 class="d2">Dress for the life you lead.</h2>
        <div class="copy"><p class="lede">How you dress shapes the first impression in a meeting, on a stage or across a dinner table. A consultation gives you a clear point of view: what suits you, what your work and occasions ask of you, and how to build a wardrobe that does both without guesswork.</p></div>
      </div></section>
      <section class="sec paper" id="cons-sessions"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">Sessions</p><h2 class="d2">Choose your session</h2></div></div>
        <div class="cons-grid">${CONSULTING.sessions.map(s => `<article class="cons-card"><div style="display:grid;gap:12px"><h3 class="d4">${esc(s.name)}</h3><p class="muted">${esc(s.summary)}</p></div>
          <ul>${s.covers.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
          <p class="cons-where">${s.where.map(w => `<span>${esc(CONSULTING.locations[w].label)}</span>`).join("")}</p>
          <button class="btn ghost" data-book-consult="${s.id}">Book This Session</button></article>`).join("")}</div>
        <p class="muted" style="margin-top:28px;font-size:14px">${CONSULTING.fees ? esc(CONSULTING.fees) : "Session fees and any travel are confirmed when we reply to your request."}${CONFIG.demoMode ? ` <span class="sample">Sample session details</span>` : ""}</p>
      </div></section>
      <section class="sec"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">Where we meet</p><h2 class="d2">At the boutique, at home or at work</h2></div></div>
        <div class="pillars">
          <div><h3 class="d4">At the boutique</h3><p class="muted">Work through the collection with a consultant, try pieces as you go and see colours side by side. ${esc(CONFIG.address.building)}, ${esc(CONFIG.address.street)}.</p><button class="link" data-book-consult="style" data-loc="boutique" style="justify-self:start">Book at the boutique</button></div>
          <div><h3 class="d4">At your home</h3><p class="muted">The best place to review what you already own. We go through your wardrobe with you and leave you with a plan.</p><button class="link" data-book-consult="wardrobe" data-loc="home" style="justify-self:start">Book a home visit</button></div>
          <div><h3 class="d4">At your office</h3><p class="muted">For busy diaries and for teams. We come to you, for one person or several, between meetings.</p><button class="link" data-book-consult="executive" data-loc="office" style="justify-self:start">Book at your office</button></div>
        </div>
      </div></section>
      <section class="sec stone"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">How it works</p><h2 class="d2">From first message to finished look</h2></div></div>
        <ol class="steps">
          <li><b>Request a time</b><span>Choose a session, a place and a time that suits you.</span></li>
          <li><b>We confirm</b><span>We confirm the booking and ask a few questions about your work, your occasions and your goals.</span></li>
          <li><b>The session</b><span>A focused, private conversation with practical guidance and, where it helps, pieces to try.</span></li>
          <li><b>Your next steps</b><span>You leave with clear recommendations, and fittings can be booked for anything you choose.</span></li>
        </ol>
      </div></section>
      <section class="band" aria-label="Book a consultation"><div class="im">${Art.scene("interior")}</div>
        <div class="tx"><p class="eyebrow">Image consulting</p><h2 class="d2">Start with a conversation.</h2><span class="rail"></span>
          <p>Tell us a little about yourself and what you would like help with. We'll suggest the right session and confirm a time.</p>
          <div style="display:flex;flex-wrap:wrap;gap:12px"><button class="btn light" data-book-consult="">Book a Consultation</button><button class="btn line-light" data-enquire="">Ask a Question</button></div></div></section>`
    };
  }

  /* ---------- App ---------- */
  function storeButtons(cls = "") {
    const b = (url, small, big, soon) => url
      ? `<a class="store ${cls}" href="${esc(url)}" target="_blank" rel="noopener"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg><span><small>${small}</small><b>${big}</b></span></a>`
      : `<span class="store soon ${cls}" aria-disabled="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg><span><small>${soon}</small><b>${big}</b></span></span>`;
    return `<div class="stores">${b(CONFIG.appStoreUrl, "Download on the", "App Store", "Coming soon to the")}${b(CONFIG.playStoreUrl, "Get it on", "Google Play", "Coming soon to")}</div>`;
  }
  const appLive = () => !!(CONFIG.appStoreUrl || CONFIG.playStoreUrl);
  function phone(screen) { return `<div class="phone"><div class="ph-notch"></div><div class="ph-screen">${screen}</div></div>`; }
  function phoneHome() {
    const ps = (PRODUCTS.filter(p => p.isNew).length >= 4 ? PRODUCTS.filter(p => p.isNew) : PRODUCTS).slice(0, 4);
    return `<div class="ph-bar"><img src="${$(".hdr .logo img.c")?.getAttribute("src") || ""}" alt=""><span aria-hidden="true">⌕</span></div>
      <div class="ph-hero">${Art.scene("campaign")}<div><small>New season</small><b>Find your signature.</b></div></div>
      <div class="ph-h">New arrivals</div>
      <div class="ph-grid">${ps.map(p => `<div><div class="ph-im">${productImages(p, p.colours[0])[0]}</div><b>${esc(p.name)}</b><small class="num">${p.price == null ? "" : kes(nowPrice(p))}</small></div>`).join("")}</div>
      <div class="ph-tabs"><span class="on">Shop</span><span>Fit</span><span>Book</span><span>Saved</span></div>`;
  }
  function phoneFit() {
    return `<div class="ph-bar"><b style="font-family:var(--serif);font-weight:400;font-size:15px">Fit Yourself</b><span aria-hidden="true">♡</span></div>
      <div class="ph-fig">${lookSvg(looksList()[0], "#5A3825")}</div>
      <div class="ph-dots">${SKINS.map(s => `<i style="background:${s[1]}"></i>`).join("")}</div>
      <div class="ph-cta">Book a fitting</div>`;
  }
  function appPage() {
    return {
      title: "The Neoman App | Neoman Nairobi", desc: "The Neoman app for iPhone and Android: new arrivals, Fit Yourself, fitting bookings and enquiries in one place.",
      html: `<section class="app-hero char"><div class="wrap app-in">
          <div class="tx">${crumbs([["Home", "home"], ["The Neoman App"]])}
            <p class="eyebrow">${appLive() ? "Now available" : "Coming soon"}</p>
            <h1 class="d1">Neoman, in your pocket.</h1>
            <p class="lede">New arrivals the moment they land, Fit Yourself wherever you are, and fittings or consultations booked in a few taps.</p>
            ${storeButtons("light")}
            ${appLive() ? "" : `<form class="app-notify" id="app-notify" novalidate><label for="an-contact">Get a message when the app launches</label><div><input id="an-contact" placeholder="Email or mobile number" autocomplete="email"><button class="btn light" type="submit">Notify Me</button></div><p class="out" role="status" aria-live="polite"></p></form>`}
          </div>
          <div class="phones" aria-hidden="true">${phone(phoneFit())}${phone(phoneHome())}</div>
        </div></section>
      <section class="sec"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">What's inside</p><h2 class="d2">Everything Neoman, one tap away</h2></div></div>
        <div class="app-feats">
          <div><span class="ico">${icon("bag")}</span><h3 class="d4">New arrivals first</h3><p class="muted">See new pieces as they reach the boutique, with sizes and colours.</p></div>
          <div><span class="ico">${icon("fig")}</span><h3 class="d4">Fit Yourself</h3><p class="muted">Build looks on the mannequin, set your skin tone and save the outfits you like.</p></div>
          <div><span class="ico">${icon("cal")}</span><h3 class="d4">Fittings and consultations</h3><p class="muted">Book a fitting at Prestige Plaza or an image consultation at home or at work.</p></div>
          <div><span class="ico">${icon("chat")}</span><h3 class="d4">Enquire in one tap</h3><p class="muted">Ask about any piece with your size and colour already filled in.</p></div>
        </div>
      </div></section>
      <section class="sec paper"><div class="wrap app-band2">
        <div style="display:grid;gap:18px;align-content:center"><p class="eyebrow">Saved looks</p><h2 class="d2">Your wardrobe, remembered.</h2><p class="lede">Keep the looks you build, the pieces you're considering and your sizes in one place, ready for your next visit.</p>
          <a class="btn" href="#fit-yourself" style="justify-self:start">Try Fit Yourself Now</a></div>
        <div class="phones single" aria-hidden="true">${phone(phoneFit())}</div>
      </div></section>
      <section class="sec tight"><div class="wrap" style="display:grid;gap:18px;justify-items:center;text-align:center">
        <h2 class="d3">${appLive() ? "Download the Neoman app" : "The Neoman app is on its way"}</h2>
        ${storeButtons()}
        <p class="muted" style="font-size:13.5px">${appLive() ? "Available for iPhone and Android." : "For iPhone and Android. Until then, everything on this page works on the website."}</p>
      </div></section>`,
      after() {
        const f = $("#app-notify"); if (!f) return;
        f.addEventListener("submit", e => {
          e.preventDefault(); const inp = $("#an-contact"), out = $(".out", f), v = inp.value.trim();
          if (!isEmail(v) && !isMobileNo(v)) { out.className = "out err"; out.textContent = "Enter an email address or a Kenyan mobile number."; inp.setAttribute("aria-invalid", "true"); inp.focus(); return; }
          inp.removeAttribute("aria-invalid"); out.className = "out";
          NM.subscribe(v, "app").then(() => { out.textContent = LIVE() ? "Thank you. We'll let you know when the app launches." : "Thank you. Demo mode: saved in this browser only, so Neoman hasn't received it."; f.reset(); })
            .catch(() => { out.className = "out err"; out.textContent = "We couldn't save that just now. Please try again."; });
        });
      }
    };
  }
  function icon(n) {
    const p = { bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', fig: '<circle cx="12" cy="4.5" r="2"/><path d="M8 9h8l-1 6h-6z"/><path d="M10 15l-1 6M14 15l1 6"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M9 3v4M15 3v4"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>' }[n];
    return `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">${p}</svg>`;
  }

  /* ---------- homepage V2 sections ---------- */
  function homeFitBand() {
    const L = looksList(); if (!L.length) return "";
    const look = L[1] || L[0], look2 = L[L.length - 1] !== look ? L[L.length - 1] : null;
    return `<section class="sec stone fit-band" aria-labelledby="h-fit"><div class="wrap">
      <div class="fb-in">
        <div class="fb-figs"><div>${lookSvg(look, "#3B2219")}</div>${look2 ? `<div>${lookSvg(look2, "#9C6B47")}</div>` : ""}</div>
        <div class="fb-tx"><p class="eyebrow">New · Fit Yourself</p><h2 id="h-fit" class="d2">Dress the mannequin before you visit.</h2>
          <p class="lede">Pair any suit, shirt, knit or pair of jeans from the collection, choose the skin tone closest to yours, and see the whole look come together.</p>
          <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#fit-yourself">Start Styling</a><button class="btn ghost" data-book="">Book a Fitting</button></div></div>
      </div></div></section>`;
  }
  function homeConsultBand() {
    return `<section class="band rev" aria-labelledby="h-cons"><div class="im">${Art.scene("swatches")}</div>
      <div class="tx"><p class="eyebrow">Image consulting</p><h2 id="h-cons" class="d2">Personal style, with a guide.</h2><span class="rail"></span>
        <p>Book a one-to-one session with a Neoman consultant at the boutique, at your home or at your office. Practical guidance on colour, fit and building a wardrobe that works for your life.</p>
        <div style="display:flex;flex-wrap:wrap;gap:12px"><button class="btn light" data-book-consult="">Book a Consultation</button><a class="btn line-light" href="#image-consulting">Learn More</a></div></div></section>`;
  }
  function homeAppBand() {
    return `<section class="sec char app-band" aria-labelledby="h-app"><div class="wrap app-in">
      <div class="tx"><p class="eyebrow">${appLive() ? "The Neoman app" : "Coming soon · The Neoman app"}</p><h2 id="h-app" class="d2">Neoman, in your pocket.</h2>
        <p class="lede">New arrivals, Fit Yourself and bookings in one place, for iPhone and Android.</p>${storeButtons("light")}<a class="link" href="#app" style="justify-self:start">About the app</a></div>
      <div class="phones" aria-hidden="true">${phone(phoneHome())}</div></div></section>`;
  }


  /* =================================================================
     V3 — accounts, promotions, policy pages, sale, share links
     ================================================================= */
  const LIVE = () => NM.mode === "live";
  function priceHtml(p, big) {
    if (p.price == null) return `<span class="num">Price on request</span>`;
    if (onSale(p)) return `<span class="num sale-now">${kes(p.salePrice)}</span> <s class="num was">${kes(p.price)}</s>`;
    return `<span class="num">${kes(p.price)}</span>`;
  }
  const onSale = p => p.salePrice != null && p.price != null && p.salePrice < p.price;
  const nowPrice = p => onSale(p) ? p.salePrice : p.price;
  const soldOut = p => p.stock != null && p.stock <= 0;
  const sortPrice = p => nowPrice(p) == null ? Infinity : nowPrice(p);

  /* ---------- promotions ---------- */
  /* ---------- home hero: rotating slides set in Promotions, or the default campaign ---------- */
  const promoArt = b => b.image ? `<img src="${esc(b.image)}" alt="">` : b.scene ? (b.scene.startsWith("tile:") ? Art.scene("tile", b.scene.slice(5)) : Art.scene(b.scene)) : "";
  function heroHtml() {
    const S = (SITE.slides || []).filter(inWindow);
    if (!S.length) return `<section class="hero" aria-labelledby="h-hero">
        <div class="art">${Art.scene("hero")}</div>
        <div class="wrap">
          <p class="eyebrow">New: the October collection</p>
          <h1 id="h-hero" class="d1">A Distinct Presence.</h1>
          <p>Considered menswear for the way you live. Discover suits, shirts and everyday pieces that bring your wardrobe into focus.</p>
          <div class="ctas"><a class="btn light" href="#new-arrivals">Explore the Collection</a><a class="btn line-light" href="#visit">Visit Neoman</a></div>
        </div>
        <span class="ref">Illustrated sample imagery</span>
      </section>`;
    return `<section class="hero hero-sl" id="hero-sl" aria-roledescription="carousel" aria-label="Featured">
      ${S.map((b, i) => `<div class="sl${i ? "" : " on"}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${S.length}" ${i ? 'aria-hidden="true"' : ""}>
        <div class="art">${promoArt(b) || Art.scene("hero")}</div>
        <div class="wrap">${b.eyebrow ? `<p class="eyebrow">${esc(b.eyebrow)}</p>` : ""}
          ${i ? `<h2 class="d1">${esc(b.headline)}</h2>` : `<h1 id="h-hero" class="d1">${esc(b.headline)}</h1>`}
          ${b.text ? `<p>${esc(b.text)}</p>` : ""}
          <div class="ctas"><a class="btn light" href="${esc(promoLink(b.link))}"${/^https?:/i.test(b.link || "") ? ' target="_blank" rel="noopener"' : ""} ${i ? 'tabindex="-1"' : ""}>${esc(b.cta || "Discover")}</a><a class="btn line-light" href="#visit" ${i ? 'tabindex="-1"' : ""}>Visit Neoman</a></div></div>
      </div>`).join("")}
      ${S.length > 1 ? `<div class="sl-nav wrap"><button type="button" class="sl-arr" data-sl="-1" aria-label="Previous slide">&#8592;</button><div class="sl-dots">${S.map((b, i) => `<button type="button" data-sld="${i}" aria-label="Show slide ${i + 1}: ${esc(b.headline)}" aria-current="${!i}"></button>`).join("")}</div><button type="button" class="sl-arr" data-sl="1" aria-label="Next slide">&#8594;</button></div>` : ""}
    </section>`;
  }
  let slTimer = null;
  function initSlides() {
    clearInterval(slTimer);
    const el = $("#hero-sl"); if (!el) return;
    const sl = $$(".sl", el); if (sl.length < 2) return;
    let cur = 0, hold = false;
    const go = n => {
      cur = (n + sl.length) % sl.length;
      sl.forEach((x, i) => { const on = i === cur; x.classList.toggle("on", on); on ? x.removeAttribute("aria-hidden") : x.setAttribute("aria-hidden", "true"); $$("a,button", x).forEach(a => on ? a.removeAttribute("tabindex") : a.setAttribute("tabindex", "-1")); });
      $$("[data-sld]", el).forEach((d, i) => d.setAttribute("aria-current", i === cur));
    };
    el.addEventListener("click", e => { const a = e.target.closest("[data-sl]"), d = e.target.closest("[data-sld]"); if (a) go(cur + +a.dataset.sl); if (d) go(+d.dataset.sld); });
    el.addEventListener("mouseenter", () => hold = true); el.addEventListener("mouseleave", () => hold = false);
    el.addEventListener("focusin", () => hold = true); el.addEventListener("focusout", () => hold = false);
    let x0 = null; el.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
    el.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) slTimer = setInterval(() => { if (!document.body.contains(el)) { clearInterval(slTimer); return; } if (!hold && !document.hidden) go(cur + 1); }, 7000);
  }

  const today = () => new Date().toISOString().slice(0, 10);
  const inWindow = x => x && x.on !== false && (!x.start || today() >= x.start) && (!x.end || today() <= x.end);
  function promoLink(l) { if (!l) return "#new-arrivals"; if (/^https?:/i.test(l)) return l; return "#" + String(l).replace(/^#/, ""); }
  function banner(b) {
    const ext = /^https?:/i.test(b.link || "");
    const art = b.image ? `<img src="${esc(b.image)}" alt="" loading="lazy">` : promoArt(b);
    return `<a class="promo${art ? " has-img" : ""}" href="${esc(promoLink(b.link))}"${ext ? ' target="_blank" rel="noopener"' : ""}>
      ${art ? `<span class="promo-art">${art}</span>` : ""}
      <span class="promo-tx">${b.eyebrow ? `<span class="eyebrow">${esc(b.eyebrow)}</span>` : ""}<span class="promo-h">${esc(b.headline || "")}</span>${b.text ? `<span class="promo-p">${esc(b.text)}</span>` : ""}${b.cta ? `<span class="link">${esc(b.cta)}</span>` : ""}</span></a>`;
  }
  function bannersFor(target) {
    return (SITE.banners || []).filter(inWindow).filter(b => b.target === target || b.target === "all" || (target.startsWith("cat:") && b.target === "collections"));
  }
  function homeBanners() { const L = bannersFor("home"); return L.length ? `<section class="sec tight" style="padding-top:0"><div class="wrap promo-row">${L.slice(0, 2).map(banner).join("")}</div></section>` : ""; }
  function maybePopup() {
    const p = SITE.popup; if (!p || !inWindow(p) || !p.headline) return;
    const key = "nm-popup-" + (p.id || p.headline);
    try { if (sessionStorage.getItem(key)) return; } catch (e) { }
    setTimeout(() => {
      if ($("#modal.open")) return;
      try { sessionStorage.setItem(key, "1"); } catch (e) { }
      const ext = /^https?:/i.test(p.link || "");
      openModal(`<div class="pop">${p.image ? `<img src="${esc(p.image)}" alt="" class="pop-img">` : ""}<div style="display:grid;gap:12px">${p.eyebrow ? `<p class="eyebrow">${esc(p.eyebrow)}</p>` : ""}<h2 class="d3">${esc(p.headline)}</h2>${p.text ? `<p class="muted">${esc(p.text)}</p>` : ""}${p.cta ? `<a class="btn" href="${esc(promoLink(p.link))}" data-close${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(p.cta)}</a>` : ""}</div></div>`, p.headline);
    }, Math.max(1, Number(p.delay) || 4) * 1000);
  }

  /* ---------- sale collection ---------- */
  const hasSale = () => PRODUCTS.some(onSale);

  /* ---------- policy pages ---------- */
  function policyPage(key) {
    const pg = (PAGES || {})[key]; if (!pg) return notFound();
    return {
      title: `${pg.title} | Neoman`, desc: pg.title,
      html: `<article class="wrap article"><div class="head">${crumbs([["Home", "home"], [pg.title]])}<h1 class="d1" style="font-size:clamp(40px,5vw,68px)">${esc(pg.title)}</h1>${pg.updated ? `<p class="muted">Last updated ${esc(pg.updated)}</p>` : ""}</div>
        <div class="prose" style="margin-top:clamp(28px,4vw,48px)">${nmMarkdown(pg.body || "")}</div></article>`
    };
  }

  /* ---------- share a product ---------- */
  async function shareProduct(p, colourName) {
    const url = `${location.origin}/p/${encodeURIComponent(p.ref)}${colourName ? "?c=" + encodeURIComponent(colourName) : ""}`;
    try { await navigator.clipboard.writeText(url); toast("Link copied. Paste it into WhatsApp to share."); }
    catch { openModal(`<div style="display:grid;gap:12px"><p class="eyebrow">Share</p><h2 class="d3">${esc(p.name)}</h2><p class="muted">Copy this link to share the piece:</p><p class="share-url" style="user-select:all">${esc(url)}</p></div>`, "Share"); }
  }

  /* ---------- customer accounts ---------- */
  let ME = null, LOY = null;
  async function refreshMe() { try { ME = await NM.me(); } catch (e) { ME = null; } $$(".acct-label").forEach(el => el.textContent = ME ? (ME.full_name || "Account").split(" ")[0] : "Sign in"); return ME; }
  const SIZEF = [["jacket", "Jacket / suit size", "e.g. 42R"], ["shirt", "Shirt collar", "e.g. 16"], ["casual", "Casual tops", "e.g. L"], ["waist", "Trouser waist", "e.g. 34"], ["leg", "Trouser leg length", "e.g. 32"], ["shoe", "Shoe size", "e.g. UK 9"]];
  const MEASF = [["chest", "Chest"], ["waist", "Waist"], ["seat", "Seat / hips"], ["collar", "Collar"], ["sleeve", "Sleeve"], ["inseam", "Inside leg"]];
  const statusLbl = { requested: "Requested", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled", no_show: "Missed", new: "Received", replied: "Replied", closed: "Closed", sent: "Received", paid: "Paid" };
  const dmy = s => s ? new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

  function accountPage() {
    return {
      title: "Your Account | Neoman", desc: "Your Neoman Circle account: points, sizes, bookings and enquiries.",
      html: `<section class="c-hero"><div class="wrap">${crumbs([["Home", "home"], ["Your account"]])}<div class="in"><h1 class="d1" id="acct-h">Your account</h1><p class="lede" id="acct-lede">Loading…</p></div></div></section><section class="sec" style="padding-top:clamp(32px,4vw,56px)"><div class="wrap" id="acct"></div></section>`,
      after() { drawAccount(); }
    };
  }
  async function drawAccount(tab) {
    const box = $("#acct"); if (!box) return;
    LOY = LOY || await NM.loyalty();
    const me = await refreshMe();
    if (!me) {
      $("#acct-h").textContent = "Join " + LOY.programme;
      $("#acct-lede").textContent = "Save your sizes for fittings, keep track of bookings and enquiries, and earn points on every purchase. An account is optional: you can always enquire and book as a guest.";
      box.innerHTML = `<div class="acct-grid">
        <form class="form card-f" id="in-form" novalidate><h2 class="d3">Sign in</h2>
          <div class="f"><label for="in-email">Email</label><input id="in-email" type="email" autocomplete="email"><span class="msg"></span></div>
          <div class="f"><label for="in-pw">Password</label><input id="in-pw" type="password" autocomplete="current-password"><span class="msg"></span></div>
          <button class="btn block" type="submit">Sign In</button><button class="link" type="button" id="forgot" style="justify-self:start">Forgot your password?</button><div class="out" aria-live="polite"></div></form>
        <form class="form card-f" id="up-form" novalidate><h2 class="d3">Create an account</h2>
          <ul class="perks"><li>${LOY.welcome_points ? `${LOY.welcome_points} welcome points` : "Points"} and ${esc(LOY.programme)} tiers</li><li>Your sizes and measurements, ready for every fitting</li><li>Your bookings, enquiries and purchases in one place</li></ul>
          <div class="f"><label for="up-name">Full name</label><input id="up-name" autocomplete="name"><span class="msg"></span></div>
          <div class="f"><label for="up-phone">Mobile number</label><input id="up-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXX"><span class="msg"></span></div>
          <div class="f"><label for="up-email">Email</label><input id="up-email" type="email" autocomplete="email"><span class="msg"></span></div>
          <div class="f"><label for="up-pw">Password</label><input id="up-pw" type="password" autocomplete="new-password"><span class="hint">At least 8 characters.</span><span class="msg"></span></div>
          <div class="f"><label for="up-bday">Birthday (optional)</label><input id="up-bday" type="date"><span class="hint">For a birthday note from us.</span></div>
          <label class="chk"><input type="checkbox" id="up-wa"> Send me new arrivals and offers on WhatsApp</label>
          <label class="chk"><input type="checkbox" id="up-em"> Send me the newsletter by email</label>
          <label class="chk"><input type="checkbox" id="up-ok"> I agree to the <a href="#privacy" target="_blank">privacy notice</a></label><span class="msg err-t" id="up-ok-msg"></span>
          <button class="btn block" type="submit">Create Account</button><div class="out" aria-live="polite"></div></form>
      </div>`;
      const fe = (form, id, m) => { const f = $("#" + id, form).closest(".f"); f.classList.toggle("err", !!m); $(".msg", f).textContent = m || ""; return !m; };
      $("#in-form").addEventListener("submit", async e => {
        e.preventDefault(); const f = e.currentTarget, em = $("#in-email").value.trim(), pw = $("#in-pw").value, out = $(".out", f);
        if (!fe(f, "in-email", isEmail(em) ? "" : "Enter your email address.") | !fe(f, "in-pw", pw ? "" : "Enter your password.")) return;
        out.innerHTML = `<p class="muted">Signing in…</p>`;
        try { await NM.signIn(em, pw); toast("Signed in"); drawAccount(); } catch (err) { out.innerHTML = `<p class="err-t">${esc(/invalid/i.test(err.message) ? "That email and password don't match. Check them and try again." : /confirm/i.test(err.message) ? "Please confirm your email first: open the link we sent you." : err.message)}</p>`; }
      });
      $("#forgot").addEventListener("click", async () => {
        const em = $("#in-email").value.trim(), out = $("#in-form .out");
        if (!isEmail(em)) { fe($("#in-form"), "in-email", "Enter your email, then tap Forgot your password."); $("#in-email").focus(); return; }
        try { await NM.resetPassword(em); out.innerHTML = `<p class="muted">If ${esc(em)} has an account, a reset link is on its way.</p>`; } catch (err) { out.innerHTML = `<p class="err-t">${esc(err.message)}</p>`; }
      });
      $("#up-form").addEventListener("submit", async e => {
        e.preventDefault(); const f = e.currentTarget, out = $(".out", f);
        const d = { full_name: $("#up-name").value.trim(), phone: $("#up-phone").value.trim(), email: $("#up-email").value.trim(), password: $("#up-pw").value, birthday: $("#up-bday").value, marketing_whatsapp: $("#up-wa").checked, marketing_email: $("#up-em").checked, consent: $("#up-ok").checked };
        let ok = fe(f, "up-name", d.full_name.length < 2 ? "Enter your name." : "");
        ok = fe(f, "up-phone", isMobileNo(d.phone) ? "" : "Enter a Kenyan mobile number, like 0712 345 678.") && ok;
        ok = fe(f, "up-email", isEmail(d.email) ? "" : "Enter an email address, like name@example.com.") && ok;
        ok = fe(f, "up-pw", d.password.length >= 8 ? "" : "Use at least 8 characters.") && ok;
        $("#up-ok-msg").textContent = d.consent ? "" : "Please agree to the privacy notice to create an account."; ok = d.consent && ok;
        if (!ok) { ($(".f.err input", f) || $("#up-ok")).focus(); return; }
        out.innerHTML = `<p class="muted">Creating your account…</p>`;
        try { const r = await NM.signUp(d); if (r.needsConfirm) out.innerHTML = `<div class="status ok"><h3>Check your email</h3><p>We sent a link to ${esc(d.email)}. Open it to confirm your account, then sign in.</p></div>`; else { toast("Welcome to " + LOY.programme); drawAccount(); } }
        catch (err) { out.innerHTML = `<p class="err-t">${esc(/registered|exists/i.test(err.message) ? "An account with that email already exists. Sign in instead." : err.message)}</p>`; }
      });
      return;
    }
    const [ledger, bookings, enquiries, orders] = await Promise.all([NM.myLedger(), NM.mine("bookings").catch(() => []), NM.mine("enquiries").catch(() => []), NM.mine("orders").catch(() => [])]);
    const S = NM.summary(ledger, LOY);
    $("#acct-h").textContent = "Welcome, " + (me.full_name || "").split(" ")[0];
    $("#acct-lede").textContent = `${LOY.programme} · ${S.tier.name} member since ${dmy(me.created_at)}.`;
    const pct = S.next ? Math.min(100, Math.round((S.lifetime - S.tier.min) / (S.next.min - S.tier.min) * 100)) : 100;
    tab = tab || "overview";
    const T = [["overview", "Overview"], ["sizes", "Sizes & measurements"], ["bookings", `Bookings (${bookings.length})`], ["enquiries", `Enquiries (${enquiries.length})`], ["orders", `Purchases (${orders.length})`], ["profile", "Profile"]];
    const sz = me.sizes || {}, ms = me.measurements || {};
    const panes = {
      overview: `<div class="tier-card"><div><p class="eyebrow">${esc(LOY.programme)}</p><h2 class="d2">${esc(S.tier.name)}</h2></div><div class="tier-pts"><b class="num">${S.balance.toLocaleString("en-KE")}</b><span>points${LOY.point_value_kes ? ` · worth ${kes(S.value)}` : ""}</span></div>
          <div class="tier-bar"><i style="width:${pct}%"></i></div><p class="muted">${S.next ? `${S.toNext.toLocaleString("en-KE")} more points to reach ${esc(S.next.name)}.` : "You've reached our top tier. Thank you."} You earn ${S.tier.multiplier && S.tier.multiplier !== 1 ? S.tier.multiplier + "× " : ""}1 point for every ${kes(LOY.kes_per_point || 100)} you spend at Neoman.</p></div>
        <div class="acct-quick"><button class="btn" data-book="">Book a Fitting</button><button class="btn ghost" data-book-consult="">Book a Consultation</button><a class="btn ghost" href="#fit-yourself">Fit Yourself</a></div>
        <h3 class="d4" style="margin-top:12px">Points history</h3>${ledger.length ? `<div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Activity</th><th style="text-align:right">Points</th></tr></thead><tbody>${ledger.map(r => `<tr><td>${dmy(r.created_at)}</td><td>${esc(r.note || { welcome: "Welcome bonus", earn: "Purchase", redeem: "Redeemed", adjust: "Adjustment" }[r.reason])}</td><td class="num" style="text-align:right">${r.points > 0 ? "+" : ""}${r.points}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">No points yet. They're added when a purchase is completed in the boutique.</p>`}`,
      sizes: `<form class="form" id="sz-form" novalidate><p class="muted">Saved sizes go with your bookings, so we can have pieces ready in the fitting room. Measurements are in centimetres; leave any blank.</p>
          <fieldset class="fs"><legend>Usual sizes</legend><div class="grid2">${SIZEF.map(([k, l, ph]) => `<div class="f"><label for="sz-${k}">${l}</label><input id="sz-${k}" data-sz="${k}" value="${esc(sz[k] || "")}" placeholder="${ph}"></div>`).join("")}</div></fieldset>
          <fieldset class="fs"><legend>Measurements (cm)</legend><div class="grid3">${MEASF.map(([k, l]) => `<div class="f"><label for="ms-${k}">${l}</label><input id="ms-${k}" data-ms="${k}" inputmode="decimal" value="${esc(ms[k] || "")}"></div>`).join("")}</div></fieldset>
          <div class="f"><span class="lbl">Preferred fit</span><div class="radios">${["Slim", "Tailored", "Regular", "Not sure"].map(v => `<label><input type="radio" name="fitpref" value="${v}" ${me.fit_preference === v ? "checked" : ""}> ${v}</label>`).join("")}</div></div>
          <button class="btn" type="submit" style="justify-self:start">Save Sizes</button><div class="out" aria-live="polite"></div></form>`,
      bookings: bookings.length ? `<div class="acct-list">${bookings.map(b => `<div class="acct-row"><div><b>${b.kind === "consult" ? esc((CONSULTING.sessions.find(s => s.id === b.session) || {}).name || "Image consultation") : "Boutique fitting"}</b><span>${dmy(b.day)} at ${esc(b.slot)} · ${esc(b.location === "boutique" ? "At the boutique" : b.location === "home" ? "At your home" : "At your office")} · Ref ${esc(b.ref)}</span></div><span class="pill s-${b.status}">${statusLbl[b.status] || b.status}</span></div>`).join("")}</div>` : `<p class="muted">No bookings yet.</p><button class="btn" data-book="">Book a Fitting</button>`,
      enquiries: enquiries.length ? `<div class="acct-list">${enquiries.map(q => `<div class="acct-row"><div><b>${q.items && q.items.length ? esc(q.items.map(i => i.name).join(", ")) : "General enquiry"}</b><span>${dmy(q.created_at)} · Ref ${esc(q.ref)}</span></div><span class="pill s-${q.status}">${statusLbl[q.status] || q.status}</span></div>`).join("")}</div>` : `<p class="muted">No enquiries yet.</p>`,
      orders: orders.length ? `<div class="acct-list">${orders.map(o => `<div class="acct-row"><div><b>${esc((o.items || []).map(i => i.name).join(", ") || "Purchase")}</b><span>${dmy(o.created_at)} · Ref ${esc(o.ref)}</span></div><span class="num">${kes(Number(o.amount_paid != null ? o.amount_paid : o.subtotal) || 0)}</span><span class="pill s-${o.status}">${statusLbl[o.status] || o.status}</span></div>`).join("")}</div>` : `<p class="muted">Purchases made at the boutique under your number appear here.</p>`,
      profile: `<form class="form" id="pf-form" novalidate><div class="grid2">
          <div class="f"><label for="pf-name">Full name</label><input id="pf-name" value="${esc(me.full_name)}"><span class="msg"></span></div>
          <div class="f"><label for="pf-phone">Mobile number</label><input id="pf-phone" type="tel" value="${esc(me.phone)}"><span class="msg"></span></div>
          <div class="f"><label for="pf-bday">Birthday</label><input id="pf-bday" type="date" value="${esc(me.birthday || "")}"></div>
          <div class="f"><label for="pf-town">Town or area</label><input id="pf-town" value="${esc(me.town || "")}"></div>
          <div class="f"><label for="pf-occ">Occupation (optional)</label><input id="pf-occ" value="${esc(me.occupation || "")}"></div>
          <div class="f"><label for="pf-heard">How did you hear about us?</label><input id="pf-heard" value="${esc(me.heard_from || "")}"></div></div>
          <label class="chk"><input type="checkbox" id="pf-wa" ${me.marketing_whatsapp ? "checked" : ""}> New arrivals and offers on WhatsApp</label>
          <label class="chk"><input type="checkbox" id="pf-em" ${me.marketing_email ? "checked" : ""}> Newsletter by email</label>
          <p class="muted" style="font-size:14px">Email: ${esc(me.email)}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="submit">Save Profile</button><button class="btn ghost" type="button" id="sign-out">Sign Out</button></div><div class="out" aria-live="polite"></div>
          <div class="danger-zone"><p class="muted" style="font-size:14px">${me.deletion_requested ? "You've asked us to delete your account. We'll confirm by email." : "Want your account and details deleted?"}</p>${me.deletion_requested ? "" : `<button class="link" type="button" id="del-req">Request Account Deletion</button>`}<div id="del-confirm"></div></div></form>`
    };
    box.innerHTML = `<div class="acct-tabs" role="tablist" aria-label="Account sections">${T.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" data-acct="${k}">${l}</button>`).join("")}</div><div class="acct-pane">${panes[tab]}</div>`;
    box.querySelector(".acct-tabs").addEventListener("click", e => { const b = e.target.closest("[data-acct]"); if (b) drawAccount(b.dataset.acct); });
    const sf = $("#sz-form");
    if (sf) sf.addEventListener("submit", async e => {
      e.preventDefault(); const sizes = {}, measurements = {};
      $$("[data-sz]", sf).forEach(i => { if (i.value.trim()) sizes[i.dataset.sz] = i.value.trim(); });
      $$("[data-ms]", sf).forEach(i => { if (i.value.trim()) measurements[i.dataset.ms] = i.value.trim(); });
      const fp = (sf.querySelector('[name="fitpref"]:checked') || {}).value || "";
      try { await NM.updateMe({ sizes, measurements, fit_preference: fp }); toast("Sizes saved"); } catch (err) { $(".out", sf).innerHTML = `<p class="err-t">${esc(err.message)}</p>`; }
    });
    const pf = $("#pf-form");
    if (pf) {
      pf.addEventListener("submit", async e => {
        e.preventDefault(); const name = $("#pf-name").value.trim(), phone = $("#pf-phone").value.trim();
        if (name.length < 2) { $("#pf-name").focus(); toast("Enter your name"); return; }
        if (!isMobileNo(phone)) { $("#pf-phone").focus(); toast("Enter a Kenyan mobile number"); return; }
        try { await NM.updateMe({ full_name: name, phone, birthday: $("#pf-bday").value, town: $("#pf-town").value.trim(), occupation: $("#pf-occ").value.trim(), heard_from: $("#pf-heard").value.trim(), marketing_whatsapp: $("#pf-wa").checked, marketing_email: $("#pf-em").checked }); toast("Profile saved"); refreshMe(); }
        catch (err) { $(".out", pf).innerHTML = `<p class="err-t">${esc(err.message)}</p>`; }
      });
      $("#sign-out").addEventListener("click", async () => { await NM.signOut(); ME = null; toast("Signed out"); drawAccount(); });
      const dr = $("#del-req"); if (dr) dr.addEventListener("click", () => {
        $("#del-confirm").innerHTML = `<p style="font-size:14px">This removes your account, points and saved sizes. Your past purchase records stay with the boutique for accounting.</p><button type="button" class="btn small-d" id="del-yes">Yes, Request Deletion</button>`;
        $("#del-yes").addEventListener("click", async () => { try { await NM.updateMe({ deletion_requested: true }); toast("Deletion requested"); drawAccount("profile"); } catch (err) { toast(err.message); } });
      });
    }
  }

  /* ---------- router ---------- */
  const routes = { "": home, home, "new-arrivals": () => collection("new-arrivals"), sale: () => collection("sale"), edit: editIndex, "our-story": story, visit, contact: visit, "fit-yourself": fitPage, "image-consulting": consultingPage, app: appPage, account: accountPage, privacy: () => policyPage("privacy"), returns: () => policyPage("returns") };
  Object.keys(CATEGORIES).forEach(k => { CATEGORIES[k].route = k; if (!routes[k]) routes[k] = () => collection(k); });
  let lastRoute = null;
  function render() {
    const h = decodeURIComponent(location.hash.slice(1));
    let r;
    if (routes[h]) r = routes[h]();
    else if (h.startsWith("p-")) r = productPage(h.slice(2).toUpperCase());
    else if (h.startsWith("p/")) { location.replace("#p-" + h.slice(2).split("/")[0].toLowerCase()); return; }
    else if (h.startsWith("edit-")) r = article(h.slice(5));
    else r = notFound();
    const collKeys = ["new-arrivals", "sale", ...Object.keys(CATEGORIES)];
    if (collKeys.includes(h) && lastRoute !== h) { state.filters = {}; state.sort = "featured"; state.open = false; }
    if (collKeys.includes(h) && lastRoute !== h) r = routes[h]();
    view.innerHTML = r.html;
    document.title = r.title || "Neoman";
    const md = $('meta[name="description"]'); if (md && r.desc) md.setAttribute("content", r.desc);
    document.documentElement.classList.toggle("has-over", !!r.over);
    const navKey = h.startsWith("p-") ? byRef(decodeURIComponent(h.slice(2)).toUpperCase())?.category : h.startsWith("edit") ? "edit" : h;
    $$(".nav a, .m-nav a").forEach(a => a.getAttribute("href") === "#" + navKey ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    r.after && r.after();
    bindCommon(view);
    if (lastRoute !== null && lastRoute !== h) { window.scrollTo(0, 0); const t = $("h1", view); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }
    else if (lastRoute === null && h) window.scrollTo(0, 0);
    lastRoute = h;
    onScroll();
    closeDrawer(); closeModal(); closeMega();
  }

  function bindCommon(root) {
    const nf = $("#news-form", root);
    if (nf) nf.addEventListener("submit", e => {
      e.preventDefault(); const inp = $("#news-email", nf), out = $("#news-out", nf), v = inp.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { out.className = "out err"; out.textContent = "Enter an email address, like name@example.com."; inp.setAttribute("aria-invalid", "true"); inp.focus(); return; }
      inp.removeAttribute("aria-invalid");
      out.className = "out"; out.textContent = "Signing you up…";
      NM.subscribe(v.toLowerCase(), "newsletter").then(() => { out.textContent = LIVE() ? "Thank you. You're on the list." : "Thank you. Demo mode: saved in this browser only, so Neoman hasn't received it."; nf.reset(); })
        .catch(() => { out.className = "out err"; out.textContent = "We couldn't sign you up just now. Please try again."; });
    });
    $$(".car", root).forEach(c => {
      const tr = $(".car-track", c);
      c.addEventListener("click", e => { const b = e.target.closest(".car-b"); if (b) tr.scrollBy({ left: +b.dataset.dir * tr.clientWidth * .8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
    });
  }

  /* ---------- order list: add pieces, send the order on WhatsApp ---------- */
  const BAG_KEY = "nm_bag";
  let bag = (() => { try { return JSON.parse(localStorage.getItem(BAG_KEY)) || []; } catch (e) { return []; } })();
  const saveBag = () => { try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) { } bagCount(); };
  const cleanBag = () => { bag = bag.filter(l => byRef(l.ref)); };
  const bagN = () => bag.reduce((t, l) => t + l.q, 0);
  function bagCount() { const n = bagN(), el = $("#bag-n"); if (!el) return; el.textContent = n; el.hidden = !n; $("[data-bag]").setAttribute("aria-label", n ? `Your order, ${n} piece${n > 1 ? "s" : ""}` : "Your order"); }
  const lineColour = (p, name) => p.colours.find(c => c.name === name) || p.colours[0];
  function addToBag(p, colourName, size, q = 1) {
    if (soldOut(p)) return 0;
    const have = bag.filter(l => l.ref === p.ref).reduce((t, l) => t + l.q, 0);
    let add = q; if (p.stock != null) add = Math.min(add, Math.max(0, p.stock - have)); if (add <= 0) return 0;
    const l = bag.find(x => x.ref === p.ref && x.colour === colourName && (x.size || "") === (size || ""));
    l ? l.q += add : bag.push({ ref: p.ref, colour: colourName, size: size || "", q: add });
    saveBag(); return add;
  }
  const bagTotal = () => bag.reduce((t, l) => { const p = byRef(l.ref); return t + (p && nowPrice(p) != null ? nowPrice(p) * l.q : 0); }, 0);
  const bagUnpriced = () => bag.some(l => { const p = byRef(l.ref); return p && nowPrice(p) == null; });
  const DELIVERY = [["collect", "Collect at the boutique"], ["nairobi", "Delivery in Nairobi"], ["kenya", "Delivery elsewhere in Kenya"]];
  const ORD = { step: "list", name: "", phone: "", del: "collect", loc: "", note: "", ref: "", sent: "" };
  function orderText() {
    const D = Object.fromEntries(DELIVERY);
    let t = `Hello Neoman, I'd like to order (ref ${ORD.ref}):\n`;
    bag.forEach(l => {
      const p = byRef(l.ref); if (!p) return;
      const bits = [l.colour, l.size ? `size ${l.size}` : "size to confirm"].filter(Boolean);
      t += `\n• ${l.q} x ${p.name} (${bits.join(", ")}) · ${nowPrice(p) == null ? "price to confirm" : kes(nowPrice(p) * l.q) + (onSale(p) ? " (sale price)" : "")}\n  ${location.origin}/p/${encodeURIComponent(p.ref)}`;
    });
    const tot = bagTotal();
    t += tot ? `\n\n${bagUnpriced() ? "Subtotal for priced pieces" : "Total"}: ${kes(tot)}\n` : "\n\n";
    t += [ORD.name && `Name: ${ORD.name}`, ORD.phone && `Phone: ${ORD.phone}`, ME && ME.email && `Neoman Circle member: ${ME.email}`, D[ORD.del] + (ORD.del !== "collect" && ORD.loc ? `: ${ORD.loc}` : "")].filter(Boolean).join("\n");
    if (ORD.note) t += `\nNote: ${ORD.note}`;
    return t + "\n\nPlease confirm availability, sizes and delivery. Thank you.";
  }
  const bagEl = $("#bag");
  function openBag() { cleanBag(); saveBag(); if (ORD.step !== "sent") ORD.step = "list"; drawBag(); lastFocus = document.activeElement; closeModal(); bagEl.classList.add("open"); bagEl.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; setTimeout(() => { const f = $("#bag .x"); f && f.focus(); }, 60); }
  function closeBag() { if (!bagEl.classList.contains("open")) return; bagEl.classList.remove("open"); bagEl.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; if (ORD.step === "sent") ORD.step = "list"; lastFocus && lastFocus.focus(); }
  function drawBag() {
    const body = $("#bag-body"), foot = $("#bag-foot"), title = $("#bag-title");
    if (ORD.step === "sent") {
      title.textContent = "Order sent";
      body.innerHTML = `<div class="bag-done"><p class="eyebrow">Ref ${esc(ORD.sent)}</p><h3 class="d3">Thank you${ORD.name ? ", " + esc(ORD.name.split(" ")[0]) : ""}.</h3><p class="muted">Your order has opened in WhatsApp. Press send there if you haven't already. We'll reply to confirm availability, sizes and delivery.</p>${LAST_WA ? `<a class="btn ghost" href="${LAST_WA}" target="_blank" rel="noopener">Open WhatsApp Again</a>` : ""}</div>`;
      foot.innerHTML = `<button class="btn block" data-bag-close>Continue Browsing</button>`;
      return;
    }
    if (!bag.length) {
      title.textContent = "Your order";
      body.innerHTML = `<div class="bag-empty"><h3 class="d4">Your order is empty.</h3><p class="muted">Add pieces from any product page, or dress the mannequin in Fit Yourself and add the whole look.</p><div style="display:grid;gap:10px"><a class="btn" href="#new-arrivals" data-bag-close>Explore the Collection</a><a class="btn ghost" href="#fit-yourself" data-bag-close>Open Fit Yourself</a></div></div>`;
      foot.innerHTML = ""; return;
    }
    if (ORD.step === "list") {
      title.textContent = "Your order";
      body.innerHTML = bag.map((l, i) => {
        const p = byRef(l.ref), c = lineColour(p, l.colour), have = bag.filter(x => x.ref === l.ref).reduce((t, x) => t + x.q, 0), max = p.stock != null ? p.stock : 20;
        return `<div class="bag-line"><a class="th" href="#${slug(p.ref)}" data-bag-close>${productImages(p, c)[0]}</a><div class="bl-m"><a href="#${slug(p.ref)}" data-bag-close class="bl-n">${esc(p.name)}</a><span class="bl-s">${esc(l.colour)} · ${l.size ? "Size " + esc(l.size) : "Size to confirm"}</span>
          <div class="qty"><button type="button" data-dec="${i}" aria-label="One fewer ${esc(p.name)}">−</button><span class="num" aria-live="polite">${l.q}</span><button type="button" data-inc="${i}" aria-label="One more ${esc(p.name)}" ${have >= max ? "disabled" : ""}>+</button><button type="button" class="link bl-rm" data-rm="${i}">Remove</button></div></div>
          <span class="num bl-p">${nowPrice(p) == null ? "On request" : kes(nowPrice(p) * l.q)}</span></div>`;
      }).join("");
      const tot = bagTotal();
      foot.innerHTML = `${tot ? `<div class="bag-tot"><span>${bagUnpriced() ? "Priced pieces" : "Total"}${CONFIG.demoMode ? " <small>Demo prices</small>" : ""}</span><b class="num">${kes(tot)}</b></div>` : ""}${bagUnpriced() ? `<p class="muted bag-note">Pieces marked "on request" are priced when we reply.</p>` : ""}<p class="muted bag-note">No payment now. We confirm availability, sizes and delivery on WhatsApp first.</p><button class="btn block" id="bag-next">Continue</button>`;
      return;
    }
    // details
    title.textContent = "Send your order";
    if (ME) { ORD.name = ORD.name || ME.full_name || ""; ORD.phone = ORD.phone || ME.phone || ""; }
    body.innerHTML = `<form class="form" id="bag-form" novalidate>
      <p class="muted" style="font-size:15px">${bagN()} piece${bagN() > 1 ? "s" : ""}${bagTotal() ? " · " + kes(bagTotal()) : ""}. <button type="button" class="link" id="bag-back">Edit order</button></p>
      <div class="f"><label for="o-name">Your name</label><input id="o-name" name="name" autocomplete="name" required value="${esc(ORD.name)}"><span class="msg" aria-live="polite"></span></div>
      <div class="f"><label for="o-phone">Mobile number</label><input id="o-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required value="${esc(ORD.phone)}"><span class="hint">For example 07XX XXX XXX</span><span class="msg" aria-live="polite"></span></div>
      <div class="f"><span class="lbl" id="o-del-l">Collection or delivery</span><div class="radios" role="radiogroup" aria-labelledby="o-del-l">${DELIVERY.map(([v, l]) => `<label><input type="radio" name="del" value="${v}" ${ORD.del === v ? "checked" : ""}> ${l}</label>`).join("")}</div></div>
      <div class="f" id="o-loc-f" ${ORD.del === "collect" ? "hidden" : ""}><label for="o-loc">Delivery location</label><input id="o-loc" name="loc" autocomplete="street-address" value="${esc(ORD.loc)}" placeholder="Area, building or town"><span class="msg" aria-live="polite"></span></div>
      <div class="f"><label for="o-note">Note (optional)</label><textarea id="o-note" name="note" rows="2" placeholder="An occasion or date, alterations, a second size to compare">${esc(ORD.note)}</textarea></div>
      ${ORD.del === "collect" ? `<p class="muted bag-note">Collect at ${esc(CONFIG.address.building)}, ${esc(CONFIG.address.street)}.</p>` : ""}
    </form>`;
    foot.innerHTML = CONFIG.whatsappNumber ? `<button class="btn block wa-btn" id="bag-send" type="button">Send Order on WhatsApp</button><p class="muted bag-note">WhatsApp opens with your order written out. Press send to reach us.</p>` : `<button class="btn block" id="bag-send" type="button">Prepare My Order</button>`;
  }
  let LAST_WA = "";
  function readOrderForm() {
    const f = $("#bag-form"); if (!f) return;
    ORD.name = $("#o-name").value.trim(); ORD.phone = $("#o-phone").value.trim(); ORD.del = (f.querySelector('[name="del"]:checked') || {}).value || "collect"; ORD.loc = $("#o-loc").value.trim(); ORD.note = $("#o-note").value.trim();
  }
  function validOrder() {
    let ok = true; const set = (id, m) => { const el = $("#" + id), box = el.closest(".f"); box.classList.toggle("invalid", !!m); $(".msg", box).textContent = m || ""; if (m && ok) { el.focus(); ok = false; } };
    set("o-name", ORD.name ? "" : "Enter your name.");
    set("o-phone", /^\+?[\d\s()-]{9,}$/.test(ORD.phone) ? "" : "Enter a mobile number we can reach you on.");
    if (ORD.del !== "collect") set("o-loc", ORD.loc ? "" : "Tell us where to deliver."); else set("o-loc", "");
    return ok;
  }
  function sendOrder() {
    readOrderForm(); if (!validOrder()) return;
    if (!ORD.ref || ORD.sent === ORD.ref) ORD.ref = NM.orderRef();
    const text = orderText(), wa = waLink(text);
    if (wa) { const w = window.open(wa, "_blank"); if (w) { try { w.opener = null; } catch (e) { } } else location.href = wa; }
    const D = Object.fromEntries(DELIVERY);
    const items = bag.map(l => { const p = byRef(l.ref); return { ref: p.ref, name: p.name, colour: l.colour, size: l.size || "", qty: l.q, price: nowPrice(p) }; });
    NM.createOrder({ ref: ORD.ref, name: ORD.name, phone: ORD.phone, delivery: D[ORD.del], location: ORD.del === "collect" ? "" : ORD.loc, note: ORD.note, items, subtotal: bagTotal() }).catch(() => { });
    LAST_WA = wa || ""; ORD.sent = ORD.ref;
    if (!wa) { openModal(`<div style="display:grid;gap:12px"><p class="eyebrow">Ref ${esc(ORD.ref)}</p><h2 class="d3">Your order</h2><p class="muted">Copy this and send it to Neoman.</p><pre class="share-url" style="white-space:pre-wrap;user-select:all">${esc(text)}</pre></div>`, "Your order"); }
    bag = []; saveBag(); ORD.note = ""; ORD.step = "sent"; drawBag();
  }
  bagEl.addEventListener("click", e => {
    const t = e.target;
    if (t.closest("[data-bag-close]")) { closeBag(); return; }
    const inc = t.closest("[data-inc]"), dec = t.closest("[data-dec]"), rm = t.closest("[data-rm]");
    if (inc) { const l = bag[+inc.dataset.inc]; addToBag(byRef(l.ref), l.colour, l.size, 1); drawBag(); return; }
    if (dec) { const i = +dec.dataset.dec; bag[i].q--; if (bag[i].q <= 0) bag.splice(i, 1); saveBag(); drawBag(); return; }
    if (rm) { bag.splice(+rm.dataset.rm, 1); saveBag(); drawBag(); return; }
    if (t.closest("#bag-next")) { ORD.step = "details"; drawBag(); setTimeout(() => { const f = $("#o-name"); f && !f.value ? f.focus() : $("#bag-send").focus(); }, 30); return; }
    if (t.closest("#bag-back")) { readOrderForm(); ORD.step = "list"; drawBag(); return; }
    if (t.closest("#bag-send")) { sendOrder(); return; }
  });
  bagEl.addEventListener("input", e => { const f = e.target.closest(".f.invalid"); if (f) { f.classList.remove("invalid"); const m = $(".msg", f); if (m) m.textContent = ""; } });
  bagEl.addEventListener("change", e => { if (e.target.name === "del") { readOrderForm(); $("#o-loc-f").hidden = ORD.del === "collect"; } });
  function addedToBag(n, what) { if (!n) { toast("That's all we have in stock for this piece."); return; } openBag(); toast(`${what} added to your order`); }
  bagCount();

  /* ---------- header, drawer, mega menu ---------- */
  const hdr = $("#hdr");
  (function buildNav() {
    const cats = Object.entries(CATEGORIES);
    const main = [["new-arrivals", "New Arrivals"], ...cats.map(([k, c]) => [k, c.label, true]), ...(hasSale() ? [["sale", "Sale"]] : []), ["fit-yourself", "Fit Yourself"], ["image-consulting", "Image Consulting"], ["edit", "The Neoman Edit"]];
    $(".nav ul").innerHTML = main.map(([k, l, m]) => `<li><a href="#${k}"${m ? ` data-mega="${k}" aria-haspopup="true" aria-expanded="false"` : ""}>${esc(l)}</a></li>`).join("");
    $(".m-nav").innerHTML = main.map(([k, l]) => `<li><a href="#${k}">${esc(l)}</a></li>`).join("");
    const fc = $("#ftr-coll"); if (fc) fc.innerHTML = [["new-arrivals", "New Arrivals"], ...cats.map(([k, c]) => [k, c.label]), ...(hasSale() ? [["sale", "Sale"]] : [])].map(([k, l]) => `<li><a href="#${k}">${esc(l)}</a></li>`).join("");
  })();
  function onScroll() {
    const over = document.documentElement.classList.contains("has-over");
    const y = window.scrollY;
    hdr.classList.toggle("compact", y > 60);
    hdr.classList.toggle("over", over && y < 60 && !hdr.classList.contains("mega-open"));
    document.documentElement.style.setProperty("--hdr-h", hdr.offsetHeight + "px");
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  const drawer = $("#drawer");
  function openDrawer() { lastFocus = document.activeElement; drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); $("#menu-btn").setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; setTimeout(() => $("#drawer .x").focus(), 50); }
  function closeDrawer() { if (!drawer.classList.contains("open")) return; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); $("#menu-btn").setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); }
  $("#menu-btn").addEventListener("click", openDrawer);

  // mega menu (desktop)
  const mega = $("#mega");
  let megaT;
  function openMega(key) {
    clearTimeout(megaT);
    const c = catOf(key); if (!c) { closeMega(); return; }
    const items = PRODUCTS.filter(p => p.category === key);
    const types = [...new Set(items.map(p => p.type))];
    const feat = items.sort((a, b) => a.featured - b.featured)[0]; if (!feat) { closeMega(); return; }
    mega.innerHTML = `<div class="wrap mega-in">
      <div><p class="eyebrow">${c.label}</p><ul><li><a href="#${c.route}"><b>All ${c.label}</b></a></li>${types.map(t => `<li><a href="#${c.route}" data-type="${esc(t)}">${esc(t)}</a></li>`).join("")}</ul></div>
      <div><p class="eyebrow">Discover</p><ul><li><a href="#new-arrivals">New Arrivals</a></li><li><a href="#edit">The Neoman Edit</a></li><li><a href="#edit-fit">Fit guide</a></li><li><a href="#visit">Visit the boutique</a></li></ul></div>
      <a class="mega-feat" href="#${slug(feat.ref)}"><div class="im">${productImages(feat, feat.colours[0])[0]}</div><div><p class="eyebrow">Featured</p><span class="nm">${esc(feat.name)}</span></div></a>
      <a class="mega-feat" href="#${c.route}"><div class="im">${tileArt(key, c)}</div><div><p class="eyebrow">Collection</p><span class="nm">Explore ${c.label}</span></div></a>
    </div>`;
    mega.hidden = false; hdr.classList.add("mega-open"); onScroll();
    $$(".nav [data-mega]").forEach(a => a.setAttribute("aria-expanded", a.dataset.mega === key));
  }
  function closeMega() { mega.hidden = true; hdr.classList.remove("mega-open"); $$(".nav [data-mega]").forEach(a => a.setAttribute("aria-expanded", "false")); onScroll(); }
  $$(".nav [data-mega]").forEach(a => {
    a.addEventListener("mouseenter", () => matchMedia("(hover:hover)").matches && openMega(a.dataset.mega));
    a.addEventListener("keydown", e => { if (e.key === "ArrowDown") { e.preventDefault(); openMega(a.dataset.mega); $("a", mega).focus(); } });
  });
  $$(".nav li:not(:has([data-mega])) a").forEach(a => a.addEventListener("mouseenter", () => closeMega()));
  hdr.addEventListener("mouseleave", () => { megaT = setTimeout(closeMega, 180); });
  hdr.addEventListener("mouseenter", () => clearTimeout(megaT));
  mega.addEventListener("click", e => {
    const t = e.target.closest("[data-type]");
    if (t) { state.filters = { type: [t.dataset.type] }; state.open = true; lastRoute = t.getAttribute("href").slice(1) === lastRoute ? lastRoute : "__"; }
    if (e.target.closest("a")) setTimeout(closeMega, 0);
  });
  mega.addEventListener("focusout", e => { if (!hdr.contains(e.relatedTarget)) closeMega(); });

  // global clicks
  document.addEventListener("click", e => {
    if (e.target.closest("[data-bag]")) { e.preventDefault(); openBag(); return; }
    const enq = e.target.closest("[data-enquire]"); if (enq) { e.preventDefault(); openEnquiry(null); return; }
    const bk = e.target.closest("[data-book]"); if (bk) { e.preventDefault(); openBooking({ kind: "fitting" }); return; }
    const bc = e.target.closest("[data-book-consult]"); if (bc) { e.preventDefault(); openBooking({ kind: "consult", session: bc.dataset.bookConsult || "style", location: bc.dataset.loc || "boutique" }); return; }
    if (e.target.closest("[data-search]")) { e.preventDefault(); openSearch(); return; }
    if (e.target.closest("[data-close]") || e.target.closest("#modal .x") || e.target.classList.contains("scrim")) { if (e.target.closest("#drawer")) closeDrawer(); else closeModal(); }
    const g = e.target.closest("[data-guide]"); if (g) openGuide(g.dataset.guide);
    if (e.target.closest("#drawer a")) closeDrawer();
    if (e.target.closest("#drawer .x")) closeDrawer();
    if (e.target.closest("#preview-info")) openModal(`<div style="display:grid;gap:14px"><p class="eyebrow">Preview</p><h2 class="d3">About this preview</h2><p>Products, prices, sizes, availability, composition details and imagery on this site are illustrative samples. The garment and boutique images are drawings made for the preview, ready to be replaced with Neoman photography.</p><p class="muted">The boutique facade is a design concept, not the existing Prestige Plaza shop. Enquiry and newsletter forms work on the page but do not send or store anything until a service is connected.</p></div>`, "About this preview");
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeModal(); closeDrawer(); closeBag(); closeMega(); }
    if (e.key === "Tab") {
      const box = $("#modal.open .box") || $("#drawer.open .panel") || $("#bag.open .panel"); if (!box) return;
      const f = $$("a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex='-1'])", box).filter(x => x.offsetParent !== null);
      if (!f.length) return; const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // rotating service bar
  const msgs = SITE.announce && SITE.announce.on && (SITE.announce.messages || []).filter(Boolean).length ? SITE.announce.messages.filter(Boolean) : [
    `Visit us at ${CONFIG.address.building}, ${CONFIG.address.street}, Nairobi`,
    CONFIG.whatsappNumber ? `Enquire about any piece on WhatsApp: ${CONFIG.whatsappDisplay}` : "Enquire about any piece from its product page",
    "New: dress the mannequin in Fit Yourself",
    "Book a fitting or an image consultation online",
    appLive() ? "Get the Neoman app for iPhone and Android" : "The Neoman app is coming soon"
  ];
  let mi = 0; const ub = $("#ub-msg");
  const showMsg = () => { ub.textContent = msgs[mi]; };
  $("#ub-prev").addEventListener("click", () => { mi = (mi + msgs.length - 1) % msgs.length; showMsg(); });
  $("#ub-next").addEventListener("click", () => { mi = (mi + 1) % msgs.length; showMsg(); });
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { if (!$("#ubar").matches(":hover,:focus-within")) { mi = (mi + 1) % msgs.length; showMsg(); } }, 6000);
  showMsg();
  if (!CONFIG.demoMode) $("#preview-info").hidden = true;
  $$(".ftr-bot span")[1] && ($$(".ftr-bot span")[1].textContent = CONFIG.demoMode ? "Preview build. Products, prices and imagery are illustrative." : "");

  // footer content
  $("#ftr-visit").innerHTML = `<li>${addr()}</li>${CONFIG.whatsappNumber ? `<li>WhatsApp <span class="num">${esc(CONFIG.whatsappDisplay)}</span></li>` : ""}${CONFIG.phone ? `<li>${esc(CONFIG.phone)}</li>` : ""}${CONFIG.email ? `<li>${esc(CONFIG.email)}</li>` : ""}<li><a href="#visit">Opening hours and directions</a></li>`;
  $("#yr").textContent = new Date().getFullYear();
  $("#ftr-app").innerHTML = `<h4>The Neoman app</h4>${storeButtons("light sm")}`;

  addEventListener("hashchange", () => { closeBag(); render(); });
  refreshMe().then(() => { if (location.hash === "#account") drawAccount(); });
  render();
  maybePopup();
};
