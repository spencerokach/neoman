/* NEOMAN ADMIN — promotions, looks, the Neoman Edit, settings */
(function () {
  const { $, $$, esc, KES, slug, clone, toast, fail, S, dmy } = AD;
  const opt = (L, v) => L.map(x => { const [val, lab] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(val)}" ${String(v) === String(val) ? "selected" : ""}>${esc(lab)}</option>`; }).join("");
  const today = () => AD.todayKey();
  const plStatus = x => { if (!x || x.on === false) return ["Off", ""]; if (x.start && today() < x.start) return ["Scheduled", "warn"]; if (x.end && today() > x.end) return ["Ended", "bad"]; return ["Live", "ok"]; };
  const linkTargets = () => [["new-arrivals", "New Arrivals"], ["sale", "Sale"], ...AD.cats().map(c => [c.key, c.label]), ["fit-yourself", "Fit Yourself"], ["image-consulting", "Image Consulting"], ["edit", "The Neoman Edit"], ["visit", "Visit Neoman"], ["account", "Sign in / Join"], ["app", "The Neoman App"]];
  async function upField(input, folder) { const f = input.files && input.files[0]; if (!f) return null; toast("Uploading…"); try { const u = await NM.upload(f, folder); toast("Photo added. Save to keep it."); return u; } catch (e) { fail(e, "upload"); return null; } }

  /* =============== PROMOTIONS =============== */
  AD.register("promos", "Promotions", async pane => {
    const P = clone(S.kv.site || {}); P.announce = P.announce || { on: false, messages: [] }; P.popup = P.popup || { on: false }; P.banners = P.banners || []; if (!Array.isArray(P.slides)) P.slides = clone(SITE.slides || []);
    const draw = () => {
      const a = P.announce, p = P.popup, [ps, pc] = plStatus(p);
      pane.innerHTML = `<div class="stack" style="max-width:900px">
        <div class="card pad stack"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h2 style="font-size:22px">Announcement bar</h2><p class="hint">The thin bar at the very top of every page. Messages rotate every few seconds.</p></div><label class="chk"><input type="checkbox" id="an_on" ${a.on ? "checked" : ""}> Show my messages</label></div>
          ${(a.messages.length ? a.messages : [""]).map((m, i) => `<div style="display:flex;gap:8px"><input class="inp" data-am="${i}" value="${esc(m)}" placeholder="e.g. Free alterations on suits this December" maxlength="90"><button class="btn sm ghost" data-rm-am="${i}">×</button></div>`).join("")}
          <button class="btn sm ghost" id="anAdd" style="align-self:flex-start">+ Add message</button><p class="hint">When off, the bar shows the boutique address, WhatsApp number and the Fit Yourself and booking reminders.</p></div>

        <div class="card pad stack"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h2 style="font-size:22px">Pop-up <span class="tag ${pc}">${ps}</span></h2><p class="hint">Shows once per visit, a few seconds after someone arrives.</p></div><label class="chk"><input type="checkbox" id="pp_on" ${p.on ? "checked" : ""}> Turn on</label></div>
          <div class="g2"><div class="f"><label for="pp_e">Small heading</label><input id="pp_e" value="${esc(p.eyebrow || "")}" placeholder="e.g. Festive season"></div><div class="f"><label for="pp_h">Headline</label><input id="pp_h" value="${esc(p.headline || "")}" placeholder="e.g. Book your wedding fitting"></div></div>
          <div class="f"><label for="pp_t">Text</label><textarea id="pp_t" rows="2">${esc(p.text || "")}</textarea></div>
          <div class="g4"><div class="f"><label for="pp_c">Button text</label><input id="pp_c" value="${esc(p.cta || "")}" placeholder="e.g. Book now"></div><div class="f"><label for="pp_l">Button goes to</label><select id="pp_l">${opt(linkTargets(), p.link || "new-arrivals")}</select></div><div class="f"><label for="pp_s">From</label><input type="date" id="pp_s" value="${esc(p.start || "")}"></div><div class="f"><label for="pp_x">Until</label><input type="date" id="pp_x" value="${esc(p.end || "")}"></div></div>
          <div class="g2"><div class="f"><label>Photo (optional)</label><div style="display:flex;gap:8px;align-items:center">${p.image ? `<img src="${esc(p.image)}" alt="" style="height:54px;border-radius:6px">` : ""}<label class="btn sm ghost" style="cursor:pointer">${p.image ? "Change" : "Upload"}<input type="file" accept="image/*" id="pp_img" hidden></label>${p.image ? `<button class="btn sm ghost" id="pp_noimg">Remove</button>` : ""}</div></div><div class="f"><label for="pp_d">Seconds before it shows</label><input id="pp_d" inputmode="numeric" value="${esc(p.delay || 4)}"></div></div></div>

        <div class="card pad stack"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h2 style="font-size:22px">Home page slides</h2><p class="hint">The large rotating banner at the top of the home page, in this order. With no live slides, the home page shows the standard Neoman campaign.</p></div><button class="btn sm ghost" id="slAdd">+ Add slide</button></div>
          ${P.slides.length ? P.slides.map((b, i) => { const [s, c] = plStatus(b); return `<div class="li" style="padding-inline:0"><div><h3>${i + 1}. ${esc(b.headline || "Untitled")} <span class="tag ${c}">${s}</span></h3><div class="sub">${esc(b.cta || "")}${b.start || b.end ? ` · ${b.start ? dmy(b.start) : "now"} to ${b.end ? dmy(b.end) : "no end"}` : ""}${b.image ? " · photo" : ""}</div></div><div class="acts"><button class="btn sm ghost" data-us="${i}" ${i ? "" : "disabled"} aria-label="Move up">↑</button><button class="btn sm ghost" data-es="${i}">Edit</button><button class="btn sm ghost" data-ds="${i}">Remove</button></div></div>`; }).join("") : `<p class="hint">No slides. The home page shows the standard campaign.</p>`}</div>

        <div class="card pad stack"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h2 style="font-size:22px">Banners</h2><p class="hint">Promotional tiles on the home page and between products on collection pages.</p></div><button class="btn sm ghost" id="bnAdd">+ Add banner</button></div>
          ${P.banners.length ? P.banners.map((b, i) => { const [s, c] = plStatus(b); return `<div class="li" style="padding-inline:0"><div><h3>${esc(b.headline || "Untitled")} <span class="tag ${c}">${s}</span></h3><div class="sub">${esc({ home: "Home page", all: "Home and every collection", collections: "New Arrivals, Sale and every collection" }[b.target] || "Collection: " + AD.catLabel(String(b.target).replace("cat:", "")))}${b.start || b.end ? ` · ${b.start ? dmy(b.start) : "now"} to ${b.end ? dmy(b.end) : "no end"}` : ""}</div></div><div class="acts"><button class="btn sm ghost" data-eb="${i}">Edit</button><button class="btn sm ghost" data-db="${i}">Remove</button></div></div>`; }).join("") : `<p class="hint">No banners yet.</p>`}</div>

        <div class="card pad stack"><h2 style="font-size:22px">Home page “In focus”</h2><div class="f"><label for="fo">Featured piece</label><select id="fo">${opt(S.items.filter(x => x.active !== false).map(x => [x.id, `${x.name} (${x.id})`]), P.focus || "")}</select></div></div>
        <div><button class="btn brass" id="prS">Save promotions</button></div></div>`;
    };
    const read = () => {
      P.announce = { on: $("#an_on").checked, messages: $$("[data-am]", pane).map(i => i.value.trim()).filter(Boolean) };
      Object.assign(P.popup, { on: $("#pp_on").checked, eyebrow: $("#pp_e").value.trim(), headline: $("#pp_h").value.trim(), text: $("#pp_t").value.trim(), cta: $("#pp_c").value.trim(), link: $("#pp_l").value, start: $("#pp_s").value, end: $("#pp_x").value, delay: Math.max(1, parseInt($("#pp_d").value, 10) || 4) });
      P.focus = $("#fo").value;
    };
    draw();
    pane.onclick = async e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.id === "anAdd") { read(); P.announce.messages.push(""); draw(); }
      if (t.dataset.rmAm != null) { read(); P.announce.messages.splice(+t.dataset.rmAm, 1); draw(); }
      if (t.id === "pp_noimg") { read(); P.popup.image = ""; draw(); }
      if (t.id === "slAdd") { read(); editBanner(-1, "slides"); }
      if (t.dataset.es != null) { read(); editBanner(+t.dataset.es, "slides"); }
      if (t.dataset.ds != null) { read(); P.slides.splice(+t.dataset.ds, 1); draw(); toast("Slide removed. Save promotions to publish."); }
      if (t.dataset.us != null) { read(); const i = +t.dataset.us; [P.slides[i - 1], P.slides[i]] = [P.slides[i], P.slides[i - 1]]; draw(); }
      if (t.id === "bnAdd") { read(); editBanner(-1); }
      if (t.dataset.eb != null) { read(); editBanner(+t.dataset.eb); }
      if (t.dataset.db != null) { read(); P.banners.splice(+t.dataset.db, 1); draw(); toast("Banner removed. Save promotions to publish."); }
      if (t.id === "prS") { read(); if (P.popup.on && !P.popup.headline) { toast("Give the pop-up a headline, or turn it off"); return; } P.popup.id = P.popup.id || "p" + Date.now().toString(36); try { await AD.saveKv("site", P); toast("Promotions saved"); draw(); } catch (er) { fail(er); } }
    };
    pane.onchange = async e => { if (e.target.id === "pp_img") { read(); const u = await upField(e.target, "promotions"); if (u) { P.popup.image = u; draw(); } } };
    function editBanner(i, kind) {
      const SL = kind === "slides", LIST = SL ? P.slides : P.banners, noun = SL ? "slide" : "banner";
      const b = i >= 0 ? clone(LIST[i]) : { id: (SL ? "s" : "b") + Date.now().toString(36), on: true, eyebrow: "", headline: "", text: "", cta: "Discover", link: "new-arrivals", image: "", scene: SL ? "hero" : "", target: "home", position: 5, start: "", end: "" };
      const scenes = [["", SL ? "Standard campaign" : "None (plain espresso)"], ["hero", "Suit beneath lit arches"], ["campaign", "Campaign look"], ["boutique", "Boutique front"], ["interior", "Boutique interior"], ["swatches", "Fabric swatches"], ...AD.cats().map(c => ["tile:" + c.key, c.label + " still life"])];
      const tg = [["home", "Home page"], ["collections", "New Arrivals, Sale and every collection"], ["all", "Home and every collection"], ...AD.cats().map(c => ["cat:" + c.key, "Only " + c.label])];
      AD.openDrawer(i >= 0 ? "Edit " + noun : "New " + noun, `<label class="chk"><input type="checkbox" id="b_on" ${b.on !== false ? "checked" : ""}> Show this ${noun}</label>
        <div class="g2"><div class="f"><label for="b_e">Small heading</label><input id="b_e" value="${esc(b.eyebrow)}"></div><div class="f"><label for="b_h">Headline</label><input id="b_h" value="${esc(b.headline)}"></div></div>
        <div class="f"><label for="b_t">Text</label><textarea id="b_t" rows="2">${esc(b.text)}</textarea></div>
        <div class="g2"><div class="f"><label for="b_c">Link text</label><input id="b_c" value="${esc(b.cta)}"></div><div class="f"><label for="b_l">Goes to</label><select id="b_l">${opt(linkTargets(), b.link)}</select></div></div>
        ${SL ? "" : `<div class="g2"><div class="f"><label for="b_g">Where it shows</label><select id="b_g">${opt(tg, b.target)}</select></div><div class="f"><label for="b_p">Position in a collection</label><input id="b_p" inputmode="numeric" value="${b.position || 5}"><span class="hint">After this many products.</span></div></div>`}
        <div class="g2"><div class="f"><label for="b_s">From</label><input type="date" id="b_s" value="${esc(b.start)}"></div><div class="f"><label for="b_x">Until</label><input type="date" id="b_x" value="${esc(b.end)}"></div></div>
        <div class="f"><label>Photo (optional)</label><div style="display:flex;gap:8px;align-items:center" id="b_imgbox">${b.image ? `<img src="${esc(b.image)}" alt="" style="height:60px;border-radius:6px">` : ""}<label class="btn sm ghost" style="cursor:pointer">${b.image ? "Change" : "Upload"}<input type="file" accept="image/*" id="b_img" hidden></label></div><span class="hint">A photo always takes the place of the illustration. ${SL ? "Use a wide landscape photo, at least 1600 pixels across." : ""}</span></div>
        <div class="f"><label for="b_sc">Illustration when there's no photo</label><select id="b_sc">${opt(scenes, b.scene || "")}</select></div>`,
        `<span class="sp"></span><button class="btn ghost" id="bC">Cancel</button><button class="btn brass" id="bS">Keep ${noun}</button>`, (bd, ft) => {
          $("#b_img").onchange = async e => { const u = await upField(e.target, "promotions"); if (u) { b.image = u; $("#b_imgbox img") ? $("#b_imgbox img").src = u : $("#b_imgbox").insertAdjacentHTML("afterbegin", `<img src="${esc(u)}" alt="" style="height:60px;border-radius:6px">`); } };
          $("#bC", ft).onclick = AD.closeDrawer;
          $("#bS", ft).onclick = () => {
            Object.assign(b, { on: $("#b_on").checked, eyebrow: $("#b_e").value.trim(), headline: $("#b_h").value.trim(), text: $("#b_t").value.trim(), cta: $("#b_c").value.trim(), link: $("#b_l").value, scene: $("#b_sc").value, start: $("#b_s").value, end: $("#b_x").value });
            if (!SL) Object.assign(b, { target: $("#b_g").value, position: Math.max(1, parseInt($("#b_p").value, 10) || 5) });
            if (!b.headline) { toast("Add a headline"); return; }
            if (i >= 0) LIST[i] = b; else LIST.push(b); AD.closeDrawer(); draw(); toast((SL ? "Slide" : "Banner") + " kept. Save promotions to publish.");
          };
        });
    }
  });

  /* =============== LOOKS (Fit Yourself ready-made looks) =============== */
  AD.register("looks", "Looks", async pane => {
    let L = clone(Array.isArray(S.kv.looks) && S.kv.looks.length ? S.kv.looks : AD.DEFAULT_LOOKS);
    const prods = S.items.filter(p => p.active !== false && p.art && p.art.kind && (p.colours || []).length).map(NM.fromRow);
    const slot = p => ({ suit: "jacket", overshirt: "jacket", trucker: "jacket", trousers: "bottom", jeans: "bottom" })[p.art.kind] || "top";
    const pick = a => { if (!a || a === "match") return null; const p = prods.find(x => x.ref === a[0]); return p ? { p, colour: p.colours[a[1]] || p.colours[0] } : null; };
    const svg = l => { try { const j = pick(l.jacket), suit = j && j.p.art.kind === "suit", top = pick(l.top), bot = l.bottom === "match" && suit ? "match" : pick(l.bottom === "match" ? null : l.bottom); if (!top || !bot) return `<div class="empty" style="font-size:12px;padding:20px 6px">Choose a top and trousers</div>`; return Art.outfit({ jacket: j, top, bottom: bot, tie: l.tie || "auto", shoes: l.shoes || "#1b1614", skin: "#5A3825" }); } catch (e) { return ""; } };
    const draw = () => {
      pane.innerHTML = `<div class="card pad stack" style="max-width:980px"><div><h2 style="font-size:24px">Fit Yourself looks</h2><p class="hint">Ready-made outfits customers can start from on the Fit Yourself page, in this order. Only products with a garment shape (set in the product editor) can be used.</p></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px">${L.map((l, i) => `<div class="card" style="padding:12px;display:flex;flex-direction:column;gap:8px;align-items:center"><div class="look-prev">${svg(l)}</div><b>${esc(l.name || "Untitled")}</b><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center"><button class="btn sm ghost" data-el="${i}">Edit</button><button class="btn sm ghost" data-ul="${i}" ${i ? "" : "disabled"}>←</button><button class="btn sm ghost" data-dl="${i}">Remove</button></div></div>`).join("")}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="lkAdd">+ New look</button><span style="flex:1"></span><button class="btn brass" id="lkS">Save looks</button></div></div>`;
    };
    draw();
    pane.onclick = async e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.id === "lkAdd") editLook(-1);
      if (t.dataset.el != null) editLook(+t.dataset.el);
      if (t.dataset.ul != null) { const i = +t.dataset.ul; [L[i - 1], L[i]] = [L[i], L[i - 1]]; draw(); }
      if (t.dataset.dl != null) { L.splice(+t.dataset.dl, 1); draw(); }
      if (t.id === "lkS") { try { await AD.saveKv("looks", L); toast("Looks saved"); } catch (er) { fail(er); } }
    };
    function editLook(i) {
      const l = i >= 0 ? clone(L[i]) : { name: "", jacket: null, top: null, bottom: null, tie: "auto", shoes: "#1b1614" };
      const sel = (id, sl, cur, extra) => `<select id="${id}" class="inp">${extra || ""}${prods.filter(p => slot(p) === sl).map(p => `<option value="${esc(p.ref)}" ${cur && cur[0] === p.ref ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>`;
      const colSel = (id, cur) => { const p = cur && cur !== "match" ? prods.find(x => x.ref === cur[0]) : null; return `<select id="${id}" class="inp" ${p ? "" : "disabled"}>${p ? p.colours.map((c, k) => `<option value="${k}" ${cur[1] === k ? "selected" : ""}>${esc(c.name)}</option>`).join("") : "<option>—</option>"}</select>`; };
      const body = () => `<div class="twocol"><div class="stack"><div class="f"><label for="lk_n">Name</label><input id="lk_n" value="${esc(l.name)}" placeholder="e.g. Graduation day"></div>
          <div class="g2"><div class="f"><label>Jacket</label>${sel("lk_j", "jacket", l.jacket, `<option value="">No jacket</option>`)}</div><div class="f"><label>Colour</label>${colSel("lk_jc", l.jacket)}</div></div>
          <div class="g2"><div class="f"><label>Shirt or top</label>${sel("lk_t", "top", l.top)}</div><div class="f"><label>Colour</label>${colSel("lk_tc", l.top)}</div></div>
          <div class="g2"><div class="f"><label>Trousers</label>${sel("lk_b", "bottom", l.bottom === "match" ? null : l.bottom, `<option value="match" ${l.bottom === "match" ? "selected" : ""}>Matching suit trousers</option>`)}</div><div class="f"><label>Colour</label>${colSel("lk_bc", l.bottom)}</div></div>
          <div class="g2"><div class="f"><label for="lk_tie">Tie</label><select id="lk_tie" class="inp">${opt([["auto", "As styled on the suit"], ["none", "No tie"], ["#6d1f24", "Burgundy"], ["#1f2a44", "Navy"], ["#3a3b3e", "Charcoal"], ["bow", "Black bow tie"]], l.tie || "auto")}</select></div><div class="f"><label for="lk_sh">Shoes</label><select id="lk_sh" class="inp">${opt([["#1b1614", "Black"], ["#5a3a24", "Brown"], ["#ece8e0", "White trainers"]], l.shoes || "#1b1614")}</select></div></div></div>
        <div class="look-prev" id="lkPrev" style="width:200px;justify-self:center"></div></div><p class="err" id="lkE"></p>`;
      AD.openDrawer(i >= 0 ? "Edit look" : "New look", body(), `<span class="sp"></span><button class="btn ghost" id="lkC">Cancel</button><button class="btn brass" id="lkK">Keep look</button>`, (bd, ft) => {
        const read = () => { l.name = $("#lk_n").value.trim(); const j = $("#lk_j").value; l.jacket = j ? [j, +($("#lk_jc").value) || 0] : null; l.top = $("#lk_t").value ? [$("#lk_t").value, +($("#lk_tc").value) || 0] : null; const b = $("#lk_b").value; l.bottom = b === "match" ? "match" : b ? [b, +($("#lk_bc").value) || 0] : null; l.tie = $("#lk_tie").value; l.shoes = $("#lk_sh").value; };
        const prev = () => { $("#lkPrev").innerHTML = svg(l); };
        if (!l.top) { read(); }
        prev();
        bd.onchange = e => { const was = { j: l.jacket && l.jacket[0], t: l.top && l.top[0], b: l.bottom && l.bottom[0] }; read(); if (["lk_j", "lk_t", "lk_b"].includes(e.target.id)) { if (l.jacket && l.jacket[0] !== was.j) l.jacket[1] = 0; if (l.top && l.top[0] !== was.t) l.top[1] = 0; if (l.bottom && l.bottom !== "match" && l.bottom[0] !== was.b) l.bottom[1] = 0; const n = $("#lk_n").value; bd.innerHTML = body(); $("#lk_n").value = n; } prev(); };
        $("#lkC", ft).onclick = AD.closeDrawer;
        $("#lkK", ft).onclick = () => { read(); if (!l.name) { $("#lkE").textContent = "Name the look."; return; } if (l.bottom === "match" && !(pick(l.jacket) && pick(l.jacket).p.art.kind === "suit")) { $("#lkE").textContent = "Matching trousers need a suit jacket. Choose trousers instead."; return; } if (i >= 0) L[i] = l; else L.push(l); AD.closeDrawer(); draw(); toast("Look kept. Save looks to publish."); };
      });
    }
  });

  /* =============== THE NEOMAN EDIT =============== */
  const SCENES = [["", "Choose an illustration"], ["edit-lapel", "Suit lapel"], ["edit-shirts", "Folded shirts"], ["edit-evening", "Evening suit"], ["edit-oxford", "Oxford shirt"], ["edit-weekend", "Weekend wear"], ["edit-fit", "Tape measure"], ["campaign", "Two suits"], ["interior", "Boutique interior"], ["swatches", "Fabric swatches"]];
  let ARTS = null;
  AD.register("edit", "Neoman Edit", async pane => {
    let L = await NM.articles(true);
    if (!L || (!L.length && S.mode !== "live")) L = ARTICLES.map(NM.articleFromSeed);
    ARTS = L.sort((a, b) => (b.featured - a.featured) || (a.sort || 0) - (b.sort || 0));
    pane.innerHTML = `${S.mode === "live" && !ARTS.length ? `<div class="card setup"><h2 style="font-size:20px">Load the starter articles</h2><p class="hint">Copy the six Neoman Edit articles into the database so you can edit them here.</p><div><button class="btn brass" id="aImp">Import articles</button></div></div>` : ""}
      <div class="toolbar"><input type="search" id="aQ" placeholder="Search articles"><button class="btn brass" id="aNew">+ New article</button></div>
      <p class="hint" style="margin:-4px 0 12px">Articles marked ★ show first and on the home page (the first three). Drafts are only visible here.</p><div class="card" id="aList"></div>`;
    const list = () => { const q = ($("#aQ").value || "").toLowerCase(); const V = ARTS.filter(a => !q || [a.title, a.topic, a.dek].join(" ").toLowerCase().includes(q)); $("#aList").innerHTML = V.length ? V.map(a => `<div class="li" data-a="${esc(a.id)}" style="cursor:pointer"><div><h3>${a.featured ? "★ " : ""}${esc(a.title)} <span class="tag ${a.status === "published" ? "ok" : ""}">${a.status}</span></h3><div class="sub">${esc(a.topic)} · ${a.minutes} min read${a.published_at ? " · " + dmy(a.published_at) : ""}</div><div class="sub">${esc(a.dek)}</div></div><div class="acts"><button class="btn sm ghost">Edit</button></div></div>`).join("") : `<div class="empty">No articles yet.</div>`; };
    list();
    $("#aQ").oninput = list; $("#aNew").onclick = () => editArticle(null);
    $("#aList").onclick = e => { const r = e.target.closest("[data-a]"); if (r) editArticle(ARTS.find(a => a.id === r.dataset.a)); };
    const imp = $("#aImp"); if (imp) imp.onclick = async () => { imp.disabled = true; try { for (const a of ARTICLES.map(NM.articleFromSeed)) await NM.saveArticle(a); toast("Articles imported"); AD.refresh(); } catch (e) { imp.disabled = false; fail(e, "import"); } };
  });
  function editArticle(a) {
    const A = a ? clone(a) : { id: "", title: "", topic: "Styling", minutes: 3, dek: "", cover: "", scene: "edit-lapel", body: "", products: [], status: "draft", featured: false, sort: (ARTS || []).length };
    const isNew = !a;
    const topics = [...new Set((ARTS || []).map(x => x.topic).concat(["Suits", "Workwear", "Occasions", "Styling", "Casualwear", "Fit guide"]))];
    AD.openDrawer(isNew ? "New article" : "Edit article", `<div class="f"><label for="ar_t">Title</label><input id="ar_t" value="${esc(A.title)}"></div>
      <div class="g3"><div class="f"><label for="ar_tp">Topic</label><input id="ar_tp" value="${esc(A.topic)}" list="tps"><datalist id="tps">${topics.map(t => `<option value="${esc(t)}">`).join("")}</datalist></div><div class="f"><label for="ar_m">Minutes to read</label><input id="ar_m" inputmode="numeric" value="${A.minutes}"></div><label class="chk" style="align-self:end"><input type="checkbox" id="ar_f" ${A.featured ? "checked" : ""}> ★ Feature on home page</label></div>
      <div class="f"><label for="ar_d">Summary</label><textarea id="ar_d" rows="2">${esc(A.dek)}</textarea></div>
      <div class="g2"><div class="f"><label>Cover photo</label><div style="display:flex;gap:8px;align-items:center" id="ar_cv">${A.cover ? `<img src="${esc(A.cover)}" alt="" style="height:60px;border-radius:6px">` : ""}<label class="btn sm ghost" style="cursor:pointer">${A.cover ? "Change" : "Upload"}<input type="file" accept="image/*" id="ar_img" hidden></label>${A.cover ? `<button class="btn sm ghost" id="ar_noimg" type="button">Remove</button>` : ""}</div></div>
        <div class="f"><label for="ar_sc">Or an illustration</label><select id="ar_sc">${opt(SCENES, A.scene || "")}</select></div></div>
      <div class="f"><label for="ar_b">Article</label><textarea id="ar_b" rows="16" style="font-size:15px;line-height:1.6">${esc(NM.bodyToText(A.body))}</textarea><span class="hint">Leave a blank line between paragraphs. <span class="kbd">## </span>heading · <span class="kbd">- </span>bullet · <span class="kbd">**bold**</span> · <span class="kbd">[text](#suits)</span> link</span></div>
      <div class="sec"><h3>Shop the story</h3><div class="chips" id="ar_pc"></div><select class="inp" id="ar_pa"><option value="">+ Add a product…</option>${S.items.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.id)})</option>`).join("")}</select></div>
      <details><summary class="lbl" style="cursor:pointer">Preview</summary><div id="ar_pv" style="max-width:62ch;font-size:16px;line-height:1.7;padding-top:10px"></div></details><p class="err" id="ar_e"></p>`,
      `${isNew ? "" : `<button class="btn ghost" id="arDel" style="color:var(--bad)">Delete</button>`}<span class="sp"></span><button class="btn ghost" id="arDraft">Save draft</button><button class="btn brass" id="arPub">${A.status === "published" ? "Update" : "Publish"}</button>`, (bd, ft) => {
        const drawP = () => { $("#ar_pc").innerHTML = (A.products || []).map((r, i) => `<span class="chip">${esc((AD.prodByRef(r) || { name: r }).name)}<button type="button" data-rp="${i}">×</button></span>`).join("") || `<span class="hint">None</span>`; };
        drawP();
        $("#ar_pa").onchange = e => { if (e.target.value && !A.products.includes(e.target.value)) { A.products.push(e.target.value); drawP(); } e.target.value = ""; };
        $("#ar_pc").onclick = e => { const b = e.target.closest("[data-rp]"); if (b) { A.products.splice(+b.dataset.rp, 1); drawP(); } };
        $("#ar_img").onchange = async e => { const u = await upField(e.target, "articles"); if (u) { A.cover = u; $("#ar_cv").insertAdjacentHTML("afterbegin", `<img src="${esc(u)}" alt="" style="height:60px;border-radius:6px">`); } };
        const ni = $("#ar_noimg"); if (ni) ni.onclick = () => { A.cover = ""; ni.previousElementSibling.previousElementSibling && ni.previousElementSibling.previousElementSibling.remove(); ni.remove(); };
        bd.querySelector("details").ontoggle = () => { $("#ar_pv").innerHTML = nmMarkdown($("#ar_b").value); };
        const save = async status => {
          A.title = $("#ar_t").value.trim(); A.topic = $("#ar_tp").value.trim(); A.minutes = Math.max(1, parseInt($("#ar_m").value, 10) || 3); A.featured = $("#ar_f").checked; A.dek = $("#ar_d").value.trim(); A.scene = $("#ar_sc").value; A.body = $("#ar_b").value; A.status = status;
          if (!A.title) { $("#ar_e").textContent = "Add a title."; return; }
          if (status === "published" && A.body.trim().length < 40) { $("#ar_e").textContent = "The article is too short to publish."; return; }
          if (!A.id) { let id = slug(A.title) || "article"; while ((ARTS || []).some(x => x.id === id)) id += "-2"; A.id = id; }
          try { const r = await NM.saveArticle(A); const i = ARTS.findIndex(x => x.id === r.id); if (i >= 0) ARTS[i] = r; else ARTS.push(r); if (S.mode !== "live") await NM.seedDemoArticles(ARTS); AD.closeDrawer(); toast(status === "published" ? "Published" : "Draft saved"); AD.refresh(); } catch (e) { fail(e); }
        };
        $("#arDraft", ft).onclick = () => save("draft"); $("#arPub", ft).onclick = () => save("published");
        const del = $("#arDel", ft); if (del) del.onclick = async () => { if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = "Tap again to delete"; return; } try { await NM.deleteArticle(A.id); ARTS = ARTS.filter(x => x.id !== A.id); if (S.mode !== "live") await NM.seedDemoArticles(ARTS); AD.closeDrawer(); toast("Article deleted"); AD.refresh(); } catch (e) { fail(e, "delete"); } };
      });
  }

  /* =============== SETTINGS =============== */
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  AD.register("settings", "Settings", async pane => {
    const ST = clone(S.kv.store), BK = clone(S.kv.booking), CO = clone(S.kv.consulting), PG = clone(S.kv.pages);
    let subs = []; try { subs = await NM.subscribers(); } catch (e) { }
    const draw = () => {
      pane.innerHTML = `<div class="stack" style="max-width:900px">
      <div class="card pad stack"><h2 style="font-size:22px">Boutique details</h2>
        <div class="g3"><div class="f"><label for="s_b">Building and floor</label><input id="s_b" value="${esc(ST.address.building)}"></div><div class="f"><label for="s_st">Street</label><input id="s_st" value="${esc(ST.address.street)}"></div><div class="f"><label for="s_c">City</label><input id="s_c" value="${esc(ST.address.city)}"></div></div>
        <div class="g3"><div class="f"><label for="s_wa">WhatsApp (international)</label><input id="s_wa" value="${esc(ST.whatsappNumber || "")}" placeholder="254708666444"></div><div class="f"><label for="s_wd">WhatsApp as shown</label><input id="s_wd" value="${esc(ST.whatsappDisplay || "")}" placeholder="0708 666 444"></div><div class="f"><label for="s_ph">Telephone</label><input id="s_ph" value="${esc(ST.phone || "")}" placeholder="Blank = to be confirmed"></div></div>
        <div class="g3"><div class="f"><label for="s_em">Email</label><input id="s_em" value="${esc(ST.email || "")}"></div><div class="f"><label for="s_ig">Instagram</label><input id="s_ig" value="${esc(ST.instagram || "")}" placeholder="neomanstyles"></div><div class="f"><label for="s_map">Google Maps link</label><input id="s_map" value="${esc(ST.mapPinUrl || "")}" placeholder="Paste the share link"></div></div>
        <div class="sec"><h3>Opening hours</h3>${(ST.openingHours && ST.openingHours.length ? ST.openingHours : [["", ""]]).map((h, i) => `<div class="g3" data-oh="${i}"><input class="inp" data-k="0" value="${esc(h[0])}" placeholder="e.g. Monday – Friday"><input class="inp" data-k="1" value="${esc(h[1])}" placeholder="e.g. 10:00 – 19:00"><button class="btn sm ghost" data-rh="${i}" style="justify-self:start">Remove</button></div>`).join("")}<button class="btn sm ghost" id="ohAdd" style="align-self:flex-start">+ Add row</button><p class="hint">Leave blank to show “to be confirmed”.</p></div>
        <div class="sec"><h3>Preview notices</h3><label class="chk"><input type="checkbox" id="s_demo" ${ST.demoMode !== false ? "checked" : ""}> Show “sample products / demo price” notices on the website</label><p class="hint">Turn this off once real products, prices and photos are in.</p></div>
        <div class="sec"><h3>The Neoman app</h3><div class="g2"><div class="f"><label for="s_ios">App Store link</label><input id="s_ios" value="${esc(ST.appStoreUrl || "")}" placeholder="Blank = Coming soon"></div><div class="f"><label for="s_and">Google Play link</label><input id="s_and" value="${esc(ST.playStoreUrl || "")}" placeholder="Blank = Coming soon"></div></div></div>
        <div><button class="btn brass" id="sS">Save boutique details</button></div></div>

      <div class="card pad stack"><h2 style="font-size:22px">Booking times</h2><p class="hint">What customers can choose when they book a fitting or consultation on the website.</p>
        <div class="f"><span class="lbl">Closed on</span><div class="chips">${DAYS.map((d, i) => `<label class="chk" style="margin-right:10px"><input type="checkbox" data-cd="${i}" ${BK.bookingClosedWeekdays.includes(i) ? "checked" : ""}> ${d}</label>`).join("")}</div></div>
        <div class="f"><label for="bk_sl">Time slots (comma separated, 24-hour)</label><input id="bk_sl" value="${esc(BK.bookingSlots.join(", "))}"></div>
        <div class="g3"><div class="f"><label for="bk_da">Days ahead customers can book</label><input id="bk_da" inputmode="numeric" value="${BK.bookingDaysAhead}"></div><div class="f"><label for="bk_fc">Fittings per slot</label><input id="bk_fc" inputmode="numeric" value="${BK.fittingCapacity}"></div><div class="f"><label for="bk_cc">Consultations per slot</label><input id="bk_cc" inputmode="numeric" value="${BK.consultCapacity}"></div></div>
        <div><button class="btn brass" id="bkS">Save booking times</button></div></div>

      <div class="card pad stack"><h2 style="font-size:22px">Image consulting</h2>
        <div class="f"><label for="co_f">Fees line</label><input id="co_f" value="${esc(CO.fees || "")}" placeholder="e.g. Sessions from KES 10,000. Blank = confirmed when we reply."></div>
        <div class="g3">${["boutique", "home", "office"].map(k => `<div class="f"><label>${esc(CO.locations[k].label)} note</label><input data-ln="${k}" value="${esc(CO.locations[k].note)}"></div>`).join("")}</div>
        ${CO.sessions.map((s, i) => `<div class="sec" data-ss="${i}"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><h3>${esc(s.name || "New session")}</h3><button class="btn sm ghost" data-rss="${i}">Remove</button></div>
          <div class="f"><label>Name</label><input data-k="name" value="${esc(s.name)}"></div><div class="f"><label>Summary</label><textarea data-k="summary" rows="2">${esc(s.summary)}</textarea></div>
          <div class="f"><label>What it covers (one per line)</label><textarea data-k="covers" rows="4">${esc((s.covers || []).join("\n"))}</textarea></div>
          <div class="chips">${["boutique", "home", "office"].map(w => `<label class="chk" style="margin-right:12px"><input type="checkbox" data-w="${w}" ${s.where.includes(w) ? "checked" : ""}> ${esc(CO.locations[w].label)}</label>`).join("")}</div></div>`).join("")}
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" id="ssAdd">+ Add session</button><span style="flex:1"></span><button class="btn brass" id="coS">Save consulting</button></div></div>

      <div class="card pad stack"><h2 style="font-size:22px">Policy pages</h2>
        ${["privacy", "returns"].map(k => `<div class="sec"><div class="g2"><div class="f"><label>Page title</label><input data-pt="${k}" value="${esc(PG[k].title)}"></div><div class="f"><label>Last updated</label><input data-pu="${k}" value="${esc(PG[k].updated || "")}" placeholder="e.g. December 2026"></div></div><div class="f"><label>Text</label><textarea data-pb="${k}" rows="10">${esc(PG[k].body)}</textarea></div><p class="hint">Shown at /#${k}. Same formatting as articles.</p></div>`).join("")}
        <div><button class="btn brass" id="pgS">Save policy pages</button></div></div>

      <div class="card pad stack"><h2 style="font-size:22px">Sign-ups</h2><p class="hint">${subs.filter(s => s.source === "newsletter").length} newsletter sign-ups · ${subs.filter(s => s.source === "app").length} waiting for the app.</p><div><button class="btn ghost" id="subCsv" ${subs.length ? "" : "disabled"}>Export CSV</button></div></div>
      </div>`;
    };
    const readStore = () => {
      ST.address = { building: $("#s_b").value.trim(), street: $("#s_st").value.trim(), city: $("#s_c").value.trim() };
      ST.whatsappNumber = $("#s_wa").value.replace(/\D/g, "") || null; ST.whatsappDisplay = $("#s_wd").value.trim(); ST.phone = $("#s_ph").value.trim() || null; ST.email = $("#s_em").value.trim() || null;
      ST.instagram = $("#s_ig").value.trim().replace(/^@/, "") || null; ST.mapPinUrl = $("#s_map").value.trim() || null; ST.demoMode = $("#s_demo").checked;
      ST.appStoreUrl = $("#s_ios").value.trim() || null; ST.playStoreUrl = $("#s_and").value.trim() || null;
      const oh = $$("[data-oh]", pane).map(r => [$('[data-k="0"]', r).value.trim(), $('[data-k="1"]', r).value.trim()]).filter(r => r[0] || r[1]); ST.openingHours = oh.length ? oh : null;
    };
    const readCo = () => {
      CO.fees = $("#co_f").value.trim() || null; $$("[data-ln]", pane).forEach(i => CO.locations[i.dataset.ln].note = i.value.trim());
      CO.sessions = $$("[data-ss]", pane).map(sec => ({ id: CO.sessions[+sec.dataset.ss].id || slug($('[data-k="name"]', sec).value), name: $('[data-k="name"]', sec).value.trim(), summary: $('[data-k="summary"]', sec).value.trim(), covers: $('[data-k="covers"]', sec).value.split("\n").map(x => x.trim()).filter(Boolean), where: $$("[data-w]", sec).filter(c => c.checked).map(c => c.dataset.w) }));
    };
    const readRest = () => {
      BK.bookingSlots = $("#bk_sl").value.split(",").map(x => x.trim()).filter(Boolean); BK.bookingClosedWeekdays = $$("[data-cd]", pane).filter(c => c.checked).map(c => +c.dataset.cd);
      BK.bookingDaysAhead = parseInt($("#bk_da").value, 10) || BK.bookingDaysAhead; BK.fittingCapacity = parseInt($("#bk_fc").value, 10) || BK.fittingCapacity; BK.consultCapacity = parseInt($("#bk_cc").value, 10) || BK.consultCapacity;
      ["privacy", "returns"].forEach(k => { PG[k] = { title: $(`[data-pt="${k}"]`).value.trim(), updated: $(`[data-pu="${k}"]`).value.trim(), body: $(`[data-pb="${k}"]`).value }; });
    };
    draw();
    pane.onclick = async e => {
      const t = e.target.closest("button"); if (!t) return;
      if (["ohAdd", "ssAdd"].includes(t.id) || t.dataset.rh != null || t.dataset.rss != null) { readStore(); readCo(); readRest(); }
      if (t.id === "ohAdd") { readStore(); ST.openingHours = (ST.openingHours || []).concat([["", ""]]); draw(); }
      if (t.dataset.rh != null) { readStore(); (ST.openingHours || []).splice(+t.dataset.rh, 1); draw(); }
      if (t.id === "sS") { readStore(); if (ST.whatsappNumber && !/^254[17]\d{8}$/.test(ST.whatsappNumber)) { toast("WhatsApp should look like 254708666444"); return; } try { await AD.saveKv("store", ST); toast("Boutique details saved"); } catch (er) { fail(er); } }
      if (t.id === "bkS") {
        const slots = $("#bk_sl").value.split(",").map(x => x.trim()).filter(Boolean).map(x => /^\d{1,2}$/.test(x) ? x.padStart(2, "0") + ":00" : x);
        if (!slots.length || slots.some(x => !/^\d{2}:\d{2}$/.test(x))) { toast("Write times like 10:00, 11:30, 14:00"); return; }
        Object.assign(BK, { bookingSlots: slots.sort(), bookingClosedWeekdays: $$("[data-cd]", pane).filter(c => c.checked).map(c => +c.dataset.cd), bookingDaysAhead: Math.min(90, Math.max(1, parseInt($("#bk_da").value, 10) || 21)), fittingCapacity: Math.max(1, parseInt($("#bk_fc").value, 10) || 1), consultCapacity: Math.max(1, parseInt($("#bk_cc").value, 10) || 1) });
        try { await AD.saveKv("booking", BK); toast("Booking times saved"); draw(); } catch (er) { fail(er); }
      }
      if (t.id === "ssAdd") { readCo(); CO.sessions.push({ id: "s" + Date.now().toString(36), name: "", summary: "", covers: [], where: ["boutique"] }); draw(); }
      if (t.dataset.rss != null) { readCo(); CO.sessions.splice(+t.dataset.rss, 1); draw(); }
      if (t.id === "coS") { readCo(); if (!CO.sessions.length || CO.sessions.some(s => !s.name || !s.where.length)) { toast("Each session needs a name and at least one place"); return; } try { await AD.saveKv("consulting", CO); toast("Consulting saved"); } catch (er) { fail(er); } }
      if (t.id === "pgS") { ["privacy", "returns"].forEach(k => { PG[k] = { title: $(`[data-pt="${k}"]`).value.trim(), updated: $(`[data-pu="${k}"]`).value.trim(), body: $(`[data-pb="${k}"]`).value }; }); try { await AD.saveKv("pages", PG); toast("Policy pages saved"); } catch (er) { fail(er); } }
      if (t.id === "subCsv") { const csv = ["contact,list,signed_up"].concat(subs.map(s => `"${s.contact}",${s.source},${s.created_at}`)).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `neoman-signups-${AD.todayKey()}.csv`; a.click(); }
    };
  });
})();
