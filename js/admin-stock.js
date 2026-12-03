/* NEOMAN ADMIN — stock, product editor, categories */
(function () {
  const { $, $$, esc, KES, slug, clone, toast, fail, S } = AD;
  const tracked = p => p.stock !== null && p.stock !== undefined && p.stock !== "";
  const priced = p => p.price !== null && p.price !== undefined && p.price !== "";
  const VIEW = { q: "", cat: "", f: "" };
  const PATTERNS = [["solid", "Plain"], ["pinstripe", "Pinstripe"], ["windowpane", "Windowpane check"], ["herringbone", "Herringbone"], ["stripe", "Stripe"], ["check", "Small check"], ["oxford", "Oxford weave"], ["twill", "Twill"], ["denim", "Denim"], ["knit", "Knit"]];
  const KINDS = [["", "No illustration (photos only)"], ["suit", "Suit / jacket"], ["shirt", "Shirt"], ["polo", "Polo"], ["knit", "Knit / sweater"], ["camp", "Short-sleeve shirt"], ["overshirt", "Overshirt (worn open)"], ["trucker", "Denim jacket (worn open)"], ["trousers", "Trousers / chinos"], ["jeans", "Jeans"]];
  const SIZESETS = [["Suits 38R–48R", ["38R", "40R", "42R", "44R", "46R", "48R"], ""], ["Collar 15–17.5", ["15", "15.5", "16", "16.5", "17", "17.5"], "collar (in)"], ["S–XXL", ["S", "M", "L", "XL", "XXL"], ""], ["Waist 30–40", ["30", "32", "34", "36", "38", "40"], "waist (in)"], ["One size", ["One size"], ""]];
  const SHADES = [["Navy", "#1f2a44"], ["Charcoal", "#34363a"], ["Black", "#141414"], ["Mid grey", "#6b6c6e"], ["Stone", "#b9ab92"], ["Sand", "#c7b597"], ["Tobacco", "#5a4232"], ["Olive", "#5f6247"], ["Light blue", "#7f9cbf"], ["White", "#f6f5f1"], ["Sky", "#bcd0e6"], ["Pale pink", "#ecd6d3"], ["Burgundy", "#6d1f24"], ["Camel", "#b48a5a"], ["Rust", "#9c5a3c"], ["Indigo", "#2b3d63"]];

  /* =============== STOCK LIST =============== */
  AD.register("stock", "Stock", async pane => { await AD.loadItems(); drawStock(pane); });
  function drawStock(pane) {
    const I = S.items, low = I.filter(p => tracked(p) && p.stock > 0 && p.stock <= 2).length, out = I.filter(p => tracked(p) && p.stock <= 0).length, np = I.filter(p => !priced(p)).length, hid = I.filter(p => p.active === false).length, units = I.reduce((t, p) => t + (tracked(p) ? Math.max(0, +p.stock) : 0), 0);
    const st = [["", "Products", I.length, ""], ["", "Units counted", units, ""], ["low", "Low (1–2)", low, "warn"], ["out", "Sold out", out, "bad"], ["noprice", "No price", np, "warn"], ["hidden", "Hidden", hid, ""]];
    pane.innerHTML = `<div class="stats">${st.map(([f, l, v, c]) => `<button class="stat ${v ? c : ""}" data-f="${f}" aria-pressed="${!!f && VIEW.f === f}"><b>${v}</b><span>${l}</span></button>`).join("")}</div>
      <div class="toolbar"><input type="search" id="sq" placeholder="Search name, reference, type or colour" aria-label="Search stock" value="${esc(VIEW.q)}">
        <select id="sc" aria-label="Category"><option value="">All categories</option>${AD.cats().map(c => `<option value="${esc(c.key)}" ${VIEW.cat === c.key ? "selected" : ""}>${esc(c.label)}</option>`).join("")}<option value="@new" ${VIEW.cat === "@new" ? "selected" : ""}>New arrivals</option><option value="@sale" ${VIEW.cat === "@sale" ? "selected" : ""}>On sale</option></select>
        <button class="btn brass" id="addP">+ Add product</button></div>
      <p class="hint" style="margin:-4px 0 12px">Tap − or + when a piece sells or arrives. Leave stock blank on a product to stop counting it. Changes show on the website straight away.</p>
      <div class="card rows" id="plist"></div>`;
    const list = () => {
      const q = VIEW.q.toLowerCase();
      const L = S.items.filter(p => (!VIEW.cat || (VIEW.cat === "@new" ? p.is_new : VIEW.cat === "@sale" ? (p.sale_price != null && p.sale_price < p.price) : p.category === VIEW.cat))
        && (!q || [p.name, p.id, p.type, p.fit, (p.colours || []).map(c => c.name).join(" ")].join(" ").toLowerCase().includes(q))
        && (VIEW.f !== "low" || (tracked(p) && p.stock > 0 && p.stock <= 2)) && (VIEW.f !== "out" || (tracked(p) && p.stock <= 0)) && (VIEW.f !== "noprice" || !priced(p)) && (VIEW.f !== "hidden" || p.active === false));
      $("#plist").innerHTML = `<div class="r head"><span></span><span>Product</span><span class="c3">Price</span><span class="c4">Stock</span><span></span></div>` + (L.length ? L.map(p => {
        const sale = p.sale_price != null && p.price != null && p.sale_price < p.price;
        return `<div class="r ${p.active === false ? "off" : ""}" data-id="${esc(p.id)}"><div class="th">${AD.thumb(p)}</div>
          <div><h3>${esc(p.name)}</h3><div class="sub">${esc(p.id)} · ${esc(AD.catLabel(p.category))}${p.type ? " · " + esc(p.type) : ""}${p.active === false ? " · <b>Hidden</b>" : ""}</div>
            <div class="chips" style="margin-top:4px">${p.is_new ? `<span class="tag brass">New</span>` : ""}${sale ? `<span class="tag bad">Sale</span>` : ""}${(p.images || []).length ? `<span class="tag">${p.images.length} photo${p.images.length > 1 ? "s" : ""}</span>` : `<span class="tag">Illustration</span>`}</div></div>
          <div class="c3 num">${priced(p) ? (sale ? `${KES(p.sale_price)} <s class="sub">${KES(p.price)}</s>` : KES(p.price)) : `<span class="tag warn">No price</span>`}</div>
          <div class="c4">${tracked(p) ? `<span class="qty"><button data-q="-1" aria-label="One sold">−</button><b>${p.stock}</b><button data-q="1" aria-label="One more in stock">+</button></span> ${p.stock <= 0 ? `<span class="tag bad">Sold out</span>` : p.stock <= 2 ? `<span class="tag warn">Low</span>` : ""}` : `<span class="sub">Not counted</span>`}</div>
          <div style="text-align:right"><button class="btn sm ghost" data-edit>Edit</button></div></div>`;
      }).join("") : `<div class="empty">No products match. <button class="btn sm ghost" id="clrF">Clear filters</button></div>`);
    };
    list();
    $("#sq").oninput = e => { VIEW.q = e.target.value; list(); };
    $("#sc").onchange = e => { VIEW.cat = e.target.value; list(); };
    $("#addP").onclick = () => editProduct(null);
    pane.querySelector(".stats").onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; VIEW.f = VIEW.f === b.dataset.f ? "" : b.dataset.f; drawStock(pane); };
    $("#plist").onclick = async e => {
      if (e.target.closest("#clrF")) { VIEW.q = ""; VIEW.cat = ""; VIEW.f = ""; drawStock(pane); return; }
      const row = e.target.closest("[data-id]"); if (!row) return; const p = AD.prodByRef(row.dataset.id);
      const q = e.target.closest("[data-q]");
      if (q) { const n = Math.max(0, Number(p.stock) + Number(q.dataset.q)); try { await NM.patchProduct(p.id, { stock: n }); p.stock = n; list(); toast(`${p.name}: ${n} in stock`); } catch (er) { fail(er); } return; }
      if (e.target.closest("[data-edit]") || e.target.closest(".th") || e.target.closest("h3")) editProduct(p);
    };
  }

  /* =============== PRODUCT EDITOR =============== */
  let E = null, EC = -1;
  function nextRef(cat) {
    const c = AD.cats().find(x => x.key === cat) || { prefix: "XX" };
    const pre = `NM-${(c.prefix || "XX").toUpperCase()}-`;
    const nums = S.items.filter(p => p.id.startsWith(pre)).map(p => parseInt(p.id.slice(pre.length), 10)).filter(n => !isNaN(n));
    const base = { SU: 100, SH: 200, CW: 300, DN: 400 }[c.prefix] || 500;
    return pre + String(nums.length ? Math.max(...nums) + 1 : base + 1);
  }
  function blank() { const cat = (AD.cats()[0] || { key: "suits" }).key; return { id: "", name: "", category: cat, type: "", fit: "", collar: "", price: null, sale_price: null, stock: 1, colours: [], sizes: [], unavailable: [], size_unit: "", availability: "", art: { kind: "shirt" }, images: [], description: "", details: [], composition: "", care: "", look: [], is_new: true, badge: "", active: true, sort: S.items.length }; }
  function editProduct(p) {
    E = clone(p || blank()); E._new = !p; if (E._new) E.id = nextRef(E.category); if (!E.art) E.art = { kind: "" }; EC = -1;
    AD.openDrawer(p ? "Edit product" : "Add product", form(), foot(), mount);
  }
  const opt = (L, v) => L.map(x => { const [val, lab] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(val)}" ${String(v) === String(val) ? "selected" : ""}>${esc(lab)}</option>`; }).join("");
  function form() {
    const a = E.art || {};
    return `<div class="g2"><div class="f"><label for="p_name">Name</label><input id="p_name" value="${esc(E.name)}" placeholder="e.g. The Ngong Two-Piece"></div>
      <div class="f"><label for="p_ref">Reference</label><input id="p_ref" value="${esc(E.id)}" ${E._new ? "" : "readonly"}><span class="hint">${E._new ? "Made from the category. You can change it now; it's fixed after saving." : "Fixed. Used in enquiries and share links."}</span></div></div>
      <div class="g4"><div class="f"><label for="p_cat">Category</label><select id="p_cat">${opt(AD.cats().map(c => [c.key, c.label]), E.category)}</select></div>
        <div class="f"><label for="p_type">Type</label><input id="p_type" value="${esc(E.type)}" placeholder="Two-piece, Formal, Polo…" list="types"><datalist id="types">${[...new Set(S.items.map(p => p.type).filter(Boolean))].map(t => `<option value="${esc(t)}">`).join("")}</datalist></div>
        <div class="f"><label for="p_fit">Fit</label><input id="p_fit" value="${esc(E.fit)}" list="fits"><datalist id="fits">${["Slim", "Tailored", "Regular", "Relaxed", "Straight", "Tapered"].map(t => `<option value="${t}">`).join("")}</datalist></div>
        <div class="f"><label for="p_collar">Collar (shirts)</label><input id="p_collar" value="${esc(E.collar)}" placeholder="Spread, Button-down…"></div></div>
      <div class="g4"><div class="f"><label for="p_price">Price (KES)</label><input id="p_price" inputmode="numeric" value="${E.price == null ? "" : E.price}" placeholder="Blank = on request"></div>
        <div class="f"><label for="p_sale">Sale price</label><input id="p_sale" inputmode="numeric" value="${E.sale_price == null ? "" : E.sale_price}" placeholder="Optional"></div>
        <div class="f"><label for="p_stock">In stock</label><input id="p_stock" inputmode="numeric" value="${E.stock == null ? "" : E.stock}" placeholder="Blank = not counted"></div>
        <div class="f"><label for="p_badge">Badge</label><input id="p_badge" value="${esc(E.badge)}" placeholder="e.g. Limited"></div></div>
      <div class="chips"><label class="chk"><input type="checkbox" id="p_new" ${E.is_new ? "checked" : ""}> New arrival</label><label class="chk" style="margin-left:14px"><input type="checkbox" id="p_on" ${E.active !== false ? "checked" : ""}> Show on the website</label></div>
      <div class="f"><label for="p_desc">Description</label><textarea id="p_desc" rows="3">${esc(E.description)}</textarea></div>
      <div class="g3"><div class="f"><label for="p_det">Details (one per line)</label><textarea id="p_det" rows="4">${esc((E.details || []).join("\n"))}</textarea></div>
        <div class="f"><label for="p_comp">Composition</label><textarea id="p_comp" rows="4">${esc(E.composition)}</textarea></div>
        <div class="f"><label for="p_care">Care</label><textarea id="p_care" rows="4">${esc(E.care)}</textarea></div></div>
      <div class="f"><label for="p_avail">Availability note (optional)</label><input id="p_avail" value="${esc(E.availability)}" placeholder="e.g. Limited sizes, Arriving soon. Blank = worked out from stock."></div>

      <div class="sec"><h3>Colours</h3><div class="chips" id="colChips"></div>
        <div class="g4" style="align-items:end"><div class="f"><label for="c_name">Colour name</label><input id="c_name" placeholder="e.g. Navy" list="shades"><datalist id="shades">${SHADES.map(s => `<option value="${s[0]}">`).join("")}</datalist></div>
          <div class="f"><label for="c_hex">Shade</label><input type="color" id="c_hex" value="#1f2a44"></div>
          <div class="f"><label for="c_pat">Fabric look</label><select id="c_pat">${opt(PATTERNS, "solid")}</select></div>
          <div class="f"><label for="c_line">Pattern colour</label><input type="color" id="c_line" value="#9a9a9e"></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="c_add">Add colour</button><span id="c_edit" hidden><button type="button" class="btn sm ghost" id="c_up">Move earlier</button> <button type="button" class="btn sm ghost" id="c_cancel">Done</button></span></div></div>

      <div class="sec"><h3>Sizes</h3><p class="hint" style="margin-top:-6px">Tap a size to mark it out of stock (crossed out on the website). × removes it.</p><div class="chips" id="sizeChips"></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${SIZESETS.map((s, i) => `<button type="button" class="btn sm ghost" data-set="${i}">${s[0]}</button>`).join("")}</div>
        <div class="g3" style="align-items:end"><div class="f"><label for="s_add">Add a size</label><input id="s_add" placeholder="e.g. 50R"></div><button type="button" class="btn sm ghost" id="s_btn" style="justify-self:start">Add size</button>
          <div class="f"><label for="p_unit">Size note</label><input id="p_unit" value="${esc(E.size_unit)}" placeholder="e.g. collar (in)"></div></div></div>

      <div class="sec"><h3>Photos</h3><p class="hint" style="margin-top:-6px">Add photos of the real piece. Choose which colour each photo shows. Without photos, the website shows the illustration below.</p>
        <div class="photos" id="phBox"></div><input type="file" id="phIn" accept="image/*" multiple hidden></div>

      <div class="sec"><h3>Illustration and Fit Yourself</h3>
        <div class="prev"><div class="art" id="artPrev"></div><div class="stack">
          <div class="f"><label for="a_kind">Garment shape</label><select id="a_kind">${opt(KINDS, a.kind || "")}</select><span class="hint">Used when there are no photos, and to dress the Fit Yourself mannequin.</span></div>
          <div id="artOpts"></div></div></div></div>

      <div class="sec"><h3>Complete the look</h3><p class="hint" style="margin-top:-6px">Pieces shown under “Complete the look” on this product.</p><div class="chips" id="lookChips"></div>
        <select id="lookAdd" class="inp"><option value="">+ Add a piece…</option>${S.items.filter(x => x.id !== E.id).map(x => `<option value="${esc(x.id)}">${esc(x.name)} (${esc(x.id)})</option>`).join("")}</select></div>
      <p class="err" id="pErr"></p>`;
  }
  function foot() { return `${E._new ? "" : `<button class="btn ghost danger-t" id="pDel" style="color:var(--bad)">Delete</button>`}<span class="sp"></span><button class="btn ghost" id="pCancel">Cancel</button><button class="btn brass" id="pSave">Save product</button>`; }
  function readBasics() {
    const g = id => $("#" + id), num = v => v.trim() === "" ? null : Math.round(Number(v.replace(/[^\d.]/g, "")));
    E.name = g("p_name").value.trim(); if (E._new) E.id = g("p_ref").value.trim().toUpperCase().replace(/\s+/g, "-");
    E.category = g("p_cat").value; E.type = g("p_type").value.trim(); E.fit = g("p_fit").value.trim(); E.collar = g("p_collar").value.trim();
    E.price = num(g("p_price").value); E.sale_price = num(g("p_sale").value); E.stock = g("p_stock").value.trim() === "" ? null : Math.max(0, parseInt(g("p_stock").value, 10) || 0);
    E.badge = g("p_badge").value.trim(); E.is_new = g("p_new").checked; E.active = g("p_on").checked;
    E.description = g("p_desc").value.trim(); E.details = g("p_det").value.split("\n").map(s => s.trim()).filter(Boolean);
    E.composition = g("p_comp").value.trim(); E.care = g("p_care").value.trim(); E.availability = g("p_avail").value.trim(); E.size_unit = g("p_unit").value.trim();
  }
  function mount(body, ft) {
    const drawCols = () => {
      $("#colChips").innerHTML = E.colours.length ? E.colours.map((c, i) => `<span class="chip ${EC === i ? "on" : ""}"><button type="button" class="cb" data-ec="${i}"><i style="background:${esc(c.hex)}"></i>${esc(c.name)} <span class="sub">${esc((PATTERNS.find(x => x[0] === (c.pattern || "solid")) || ["", ""])[1])}</span></button><button type="button" data-rc="${i}" aria-label="Remove ${esc(c.name)}">×</button></span>`).join("") : `<span class="hint">No colours yet. Add at least one.</span>`;
      $("#c_add").textContent = EC >= 0 ? "Update colour" : "Add colour"; $("#c_edit").hidden = EC < 0; drawArt(); drawPhotos();
    };
    const drawSizes = () => { $("#sizeChips").innerHTML = E.sizes.length ? E.sizes.map((s, i) => `<span class="chip ${(E.unavailable || []).includes(s) ? "na" : ""}"><button type="button" class="cb" data-ts="${i}" title="Tap to mark in or out of stock">${esc(s)}</button><button type="button" data-rs="${i}" aria-label="Remove ${esc(s)}">×</button></span>`).join("") : `<span class="hint">No sizes yet.</span>`; };
    const drawLook = () => { $("#lookChips").innerHTML = (E.look || []).map((r, i) => { const x = AD.prodByRef(r); return `<span class="chip">${esc(x ? x.name : r)}<button type="button" data-rl="${i}" aria-label="Remove">×</button></span>`; }).join("") || `<span class="hint">None. The website shows other pieces from the same category.</span>`; };
    const drawPhotos = () => {
      $("#phBox").innerHTML = E.images.map((im, i) => `<div class="ph"><img src="${esc(im.url)}" alt=""><select data-pc="${i}" aria-label="Colour shown"><option value="">Any colour</option>${E.colours.map(c => `<option ${im.colour === c.name ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select><div class="pa"><button type="button" data-pm="${i}" aria-label="Move earlier">←</button><button type="button" data-pd="${i}" aria-label="Remove photo">Remove</button></div></div>`).join("") + `<label class="drop" for="phIn" id="phDrop"><span><b>+ Add photos</b><br>Tap or drop JPG/PNG</span></label>`;
    };
    const drawArt = () => {
      const k = $("#a_kind").value; E.art = E.art || {}; E.art.kind = k;
      const a = E.art, box = $("#artOpts");
      if (k === "suit") box.innerHTML = `<div class="g2"><div class="f"><label for="a_tie">Tie</label><select id="a_tie">${opt([["", "No tie (open collar)"], ["#6d1f24", "Burgundy"], ["#1f2a44", "Navy"], ["#2b3f6b", "Blue"], ["#0d0d0d", "Black"], ["bow", "Black bow tie"]], a.noTie ? "" : a.bow ? "bow" : (a.tie || "#6d1f24"))}</select></div>
          <div class="chips" style="align-content:end"><label class="chk"><input type="checkbox" id="a_wc" ${a.waistcoat ? "checked" : ""}> Waistcoat</label><label class="chk"><input type="checkbox" id="a_peak" ${a.peak ? "checked" : ""}> Peak lapel</label><label class="chk"><input type="checkbox" id="a_satin" ${a.satin ? "checked" : ""}> Satin lapel</label><label class="chk"><input type="checkbox" id="a_sq" ${a.square ? "checked" : ""}> Pocket square</label></div></div>`;
      else if (k === "shirt") box.innerHTML = `<div class="g2"><div class="f"><label for="a_col">Collar shape</label><select id="a_col">${opt([["spread", "Spread"], ["cutaway", "Cutaway"], ["buttondown", "Button-down"], ["point", "Point"]], a.collar || "spread")}</select></div><label class="chk" style="align-self:end"><input type="checkbox" id="a_dc" ${a.double ? "checked" : ""}> Double cuffs</label></div>`;
      else if (k === "trousers") box.innerHTML = `<div class="chips"><label class="chk"><input type="checkbox" id="a_pl" ${a.pleats ? "checked" : ""}> Front pleats</label><label class="chk"><input type="checkbox" id="a_dr" ${a.drawcord ? "checked" : ""}> Drawcord waist</label></div>`;
      else if (k === "jeans") box.innerHTML = `<label class="chk"><input type="checkbox" id="a_fd" ${a.fade ? "checked" : ""}> Faded wash</label>`;
      else box.innerHTML = k ? "" : `<p class="hint">Without a shape, the product needs photos and won't appear in Fit Yourself.</p>`;
      readArt(); previewArt();
    };
    const readArt = () => {
      const a = E.art, k = a.kind, c = id => { const el = $("#" + id); return el ? el.checked : false; };
      if (k === "suit") { const t = $("#a_tie").value; a.noTie = !t; a.bow = t === "bow"; a.tie = t === "bow" ? "#0d0d0d" : (t || a.tie || "#6d1f24"); a.waistcoat = c("a_wc"); a.peak = c("a_peak"); a.satin = c("a_satin"); a.square = c("a_sq"); }
      if (k === "shirt") { a.collar = $("#a_col").value; a.double = c("a_dc"); }
      if (k === "trousers") { a.pleats = c("a_pl"); a.drawcord = c("a_dr"); }
      if (k === "jeans") a.fade = c("a_fd");
    };
    const previewArt = () => { const p = NM.fromRow(E), box = $("#artPrev"); try { box.innerHTML = p.art.kind && p.colours.length ? Art.product(p, p.colours[Math.max(0, EC)] || p.colours[0], "front") : `<div class="empty" style="padding:20px 8px;font-size:12.5px">${p.art.kind ? "Add a colour to preview" : "Photos only"}</div>`; } catch (e) { box.innerHTML = ""; } };
    const colMode = i => { EC = i; const c = E.colours[i]; if (c) { $("#c_name").value = c.name; $("#c_hex").value = /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#888888"; $("#c_pat").value = c.pattern || "solid"; $("#c_line").value = /^#[0-9a-f]{6}$/i.test(c.line || "") ? c.line : "#9a9a9e"; } else { $("#c_name").value = ""; } drawCols(); };
    drawCols(); drawSizes(); drawLook(); drawPhotos(); drawArt();
    $("#c_name").addEventListener("change", e => { const s = SHADES.find(x => x[0].toLowerCase() === e.target.value.trim().toLowerCase()); if (s) $("#c_hex").value = s[1]; });
    $("#a_kind").onchange = drawArt;
    $("#p_cat").onchange = e => { if (E._new) $("#p_ref").value = nextRef(e.target.value); };
    body.addEventListener("change", e => { if (/^a_/.test(e.target.id) && e.target.id !== "a_kind") { readArt(); previewArt(); } const pc = e.target.closest("[data-pc]"); if (pc) E.images[+pc.dataset.pc].colour = pc.value; });
    $("#c_add").onclick = () => {
      const name = $("#c_name").value.trim(); if (!name) { $("#c_name").focus(); toast("Type a colour name"); return; }
      const c = { name, hex: $("#c_hex").value, pattern: $("#c_pat").value }; if (c.pattern !== "solid") c.line = $("#c_line").value;
      if (EC >= 0) { const old = E.colours[EC].name; E.colours[EC] = c; E.images.forEach(im => { if (im.colour === old) im.colour = name; }); EC = -1; $("#c_name").value = ""; }
      else { if (E.colours.some(x => x.name.toLowerCase() === name.toLowerCase())) { toast("That colour is already added"); return; } E.colours.push(c); $("#c_name").value = ""; }
      drawCols();
    };
    $("#c_cancel").onclick = () => { EC = -1; $("#c_name").value = ""; drawCols(); };
    $("#c_up").onclick = () => { if (EC > 0) { [E.colours[EC - 1], E.colours[EC]] = [E.colours[EC], E.colours[EC - 1]]; EC--; drawCols(); } };
    $("#s_btn").onclick = () => { const v = $("#s_add").value.trim(); if (!v) return; if (!E.sizes.includes(v)) E.sizes.push(v); $("#s_add").value = ""; drawSizes(); };
    $("#s_add").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("#s_btn").click(); } };
    $("#lookAdd").onchange = e => { const v = e.target.value; if (v && !(E.look || []).includes(v)) { E.look = (E.look || []).concat(v); drawLook(); } e.target.value = ""; };
    $("#phIn").onchange = e => addFiles(e.target.files);
    const drop = () => $("#phDrop");
    body.addEventListener("dragover", e => { if (e.target.closest("#phBox")) { e.preventDefault(); drop().style.borderColor = "var(--brass)"; } });
    body.addEventListener("drop", e => { if (e.target.closest("#phBox")) { e.preventDefault(); addFiles(e.dataTransfer.files); } });
    async function addFiles(files) {
      const L = [...files].filter(f => /^image\//.test(f.type)); if (!L.length) return;
      const ref = (E.id || "new").toLowerCase(), dc = EC >= 0 ? E.colours[EC].name : (E.colours.length === 1 ? E.colours[0].name : "");
      for (const f of L) { toast(`Uploading ${f.name}…`); try { const url = await NM.upload(f, `products/${ref}`); E.images.push({ url, colour: dc }); drawPhotos(); } catch (er) { fail(er, "upload " + f.name); } }
      toast("Photos added. Save the product to keep them."); $("#phIn").value = "";
    }
    body.addEventListener("click", e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.ec != null) colMode(EC === +t.dataset.ec ? -1 : +t.dataset.ec);
      if (t.dataset.rc != null) { const nm = E.colours[+t.dataset.rc].name; E.colours.splice(+t.dataset.rc, 1); E.images.forEach(im => { if (im.colour === nm) im.colour = ""; }); EC = -1; drawCols(); }
      if (t.dataset.ts != null) { const s = E.sizes[+t.dataset.ts]; E.unavailable = E.unavailable || []; E.unavailable = E.unavailable.includes(s) ? E.unavailable.filter(x => x !== s) : E.unavailable.concat(s); drawSizes(); }
      if (t.dataset.rs != null) { const s = E.sizes[+t.dataset.rs]; E.sizes.splice(+t.dataset.rs, 1); E.unavailable = (E.unavailable || []).filter(x => x !== s); drawSizes(); }
      if (t.dataset.set != null) { const st = SIZESETS[+t.dataset.set]; st[1].forEach(s => { if (!E.sizes.includes(s)) E.sizes.push(s); }); if (st[2] && !$("#p_unit").value) $("#p_unit").value = st[2]; drawSizes(); }
      if (t.dataset.rl != null) { E.look.splice(+t.dataset.rl, 1); drawLook(); }
      if (t.dataset.pd != null) { E.images.splice(+t.dataset.pd, 1); drawPhotos(); }
      if (t.dataset.pm != null) { const i = +t.dataset.pm; if (i > 0) { [E.images[i - 1], E.images[i]] = [E.images[i], E.images[i - 1]]; drawPhotos(); } }
    });
    $("#pCancel", ft).onclick = AD.closeDrawer;
    $("#pSave", ft).onclick = save;
    const del = $("#pDel", ft); if (del) del.onclick = async () => {
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = "Tap again to delete for good"; return; }
      try { await NM.deleteProduct(E.id); S.items = S.items.filter(x => x.id !== E.id); AD.closeDrawer(); toast("Product deleted"); AD.refresh(); } catch (er) { fail(er, "delete"); }
    };
  }
  async function save() {
    readBasics(); const err = m => { $("#pErr").textContent = m; $("#pErr").scrollIntoView({ block: "nearest" }); };
    if (!E.name) return err("Give the product a name.");
    if (!/^[A-Z0-9][A-Z0-9-]{2,30}$/.test(E.id)) return err("The reference can use letters, numbers and dashes, like NM-SU-120.");
    if (E._new && AD.prodByRef(E.id)) return err(`${E.id} is already used. Choose another reference.`);
    if (!E.colours.length) return err("Add at least one colour.");
    if (!E.sizes.length) return err("Add at least one size (use One size if it has none).");
    if (E.sale_price != null && E.price != null && E.sale_price >= E.price) return err("The sale price must be lower than the price.");
    const row = { ...E }; delete row._new; if (!row.art || !row.art.kind) row.art = null;
    $("#pSave").disabled = true;
    try { const saved = await NM.saveProduct(row); const i = S.items.findIndex(x => x.id === row.id); if (i >= 0) S.items[i] = saved; else S.items.push(saved); AD.closeDrawer(); toast(`${row.name} saved`); AD.refresh(); }
    catch (er) { $("#pSave").disabled = false; fail(er); }
  }
  AD.editProduct = editProduct;

  /* =============== CATEGORIES =============== */
  AD.register("cats", "Categories", async pane => {
    let C = clone(AD.cats());
    const draw = () => {
      pane.innerHTML = `<div class="card pad stack" style="max-width:900px"><div><h2 style="font-size:24px">Categories</h2><p class="hint">These are the collections in the website menu, in this order. Each has its own page with an introduction.</p></div>
        ${C.map((c, i) => { const n = S.items.filter(p => p.category === c.key).length; return `<div class="sec" data-i="${i}"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3>${esc(c.label || "New category")} <span class="sub">· ${n} product${n === 1 ? "" : "s"}${c.hidden ? " · hidden from menu" : ""}</span></h3>
          <span style="display:flex;gap:6px"><button class="btn sm ghost" data-up="${i}" ${i ? "" : "disabled"}>Move up</button><button class="btn sm ghost" data-del="${i}">Remove</button></span></div>
          <div class="g4"><div class="f"><label>Menu name</label><input data-k="label" value="${esc(c.label)}"></div><div class="f"><label>Page heading</label><input data-k="title" value="${esc(c.title || "")}"></div><div class="f"><label>Web address</label><input data-k="key" value="${esc(c.key)}" ${n ? "readonly title='In use by products'" : ""}><span class="hint">neoman…/#${esc(c.key)}</span></div><div class="f"><label>Reference code</label><input data-k="prefix" value="${esc(c.prefix || "")}" maxlength="3"><span class="hint">NM-${esc(c.prefix || "XX")}-101</span></div></div>
          <div class="f"><label>Introduction</label><textarea data-k="intro" rows="2">${esc(c.intro || "")}</textarea></div>
          <div class="g2"><div class="f"><label>Search description</label><input data-k="seo" value="${esc(c.seo || "")}"></div><div class="f"><label>Tile photo (home page)</label><div style="display:flex;gap:8px;align-items:center">${c.image ? `<img src="${esc(c.image)}" alt="" style="width:44px;height:54px;object-fit:cover;border-radius:6px">` : ""}<label class="btn sm ghost" style="cursor:pointer">${c.image ? "Change" : "Upload"}<input type="file" accept="image/*" data-img="${i}" hidden></label>${c.image ? `<button class="btn sm ghost" data-noimg="${i}">Remove</button>` : ""}</div></div></div>
          <label class="chk"><input type="checkbox" data-k="hidden" ${c.hidden ? "checked" : ""}> Hide from the website menu</label><div class="err" data-msg="${i}"></div></div>`; }).join("")}
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="cAdd">+ Add category</button><span style="flex:1"></span><button class="btn brass" id="cSave">Save categories</button></div></div>`;
    };
    const read = () => $$("[data-i]", pane).forEach(sec => { const c = C[+sec.dataset.i]; $$("[data-k]", sec).forEach(el => { c[el.dataset.k] = el.type === "checkbox" ? el.checked : el.value.trim(); }); c.key = slug(c.key || c.label); c.prefix = (c.prefix || "").toUpperCase().replace(/[^A-Z]/g, ""); });
    draw();
    pane.onclick = async e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.id === "cAdd") { read(); C.push({ key: "", label: "", title: "", intro: "", seo: "", prefix: "", image: "" }); draw(); $$("[data-i]", pane).pop().querySelector("input").focus(); }
      if (t.dataset.up) { read(); const i = +t.dataset.up; [C[i - 1], C[i]] = [C[i], C[i - 1]]; draw(); }
      if (t.dataset.del) { read(); const i = +t.dataset.del, c = C[i], n = S.items.filter(p => p.category === c.key).length; if (n) { $(`[data-msg="${i}"]`).textContent = `${n} products use this category. Move them to another category in Stock first, or tick “Hide from the website menu”.`; return; } C.splice(i, 1); draw(); }
      if (t.dataset.noimg) { read(); C[+t.dataset.noimg].image = ""; draw(); }
      if (t.id === "cSave") {
        read(); const keys = C.map(c => c.key);
        if (C.some(c => !c.label || !c.key)) { toast("Every category needs a menu name"); return; }
        if (new Set(keys).size !== keys.length) { toast("Two categories have the same web address"); return; }
        if (keys.some(k => ["new-arrivals", "sale", "edit", "visit", "contact", "account", "app", "privacy", "returns", "home", "our-story", "fit-yourself", "image-consulting"].includes(k))) { toast("That web address is used by another page. Choose another."); return; }
        try { await AD.saveKv("catalogue", { cats: C }); toast("Categories saved"); } catch (er) { fail(er); }
      }
    };
    pane.onchange = async e => {
      const f = e.target.closest("[data-img]"); if (!f || !f.files[0]) return; read();
      try { toast("Uploading…"); C[+f.dataset.img].image = await NM.upload(f.files[0], "categories"); draw(); toast("Photo added. Save categories to keep it."); } catch (er) { fail(er, "upload"); }
    };
  });
})();
