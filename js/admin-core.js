/* NEOMAN ADMIN — core: sign-in, tabs, drawer, settings, Today dashboard */
const AD = (function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KES = n => "KES " + Number(n || 0).toLocaleString("en-KE");
  const slug = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  const clone = o => JSON.parse(JSON.stringify(o));
  const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const addDays = (k, n) => { const d = new Date(k + "T12:00:00"); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const dmy = s => s ? new Date(String(s).length === 10 ? s + "T12:00:00" : s).toLocaleDateString("en-GB", { weekday: String(s).length === 10 ? "short" : undefined, day: "numeric", month: "short", year: "numeric" }) : "";
  const dt = s => s ? new Date(s).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  const telIntl = p => { const d = String(p || "").replace(/\D/g, ""); return d.startsWith("254") ? d : d.startsWith("0") ? "254" + d.slice(1) : d.length === 9 ? "254" + d : d; };
  const wa = (phone, text) => `https://wa.me/${telIntl(phone)}?text=${encodeURIComponent(text || "")}`;
  let toastT; const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2800); };
  const fail = (e, what) => { console.error(e); toast(`Couldn't ${what || "save"}: ${(e && (e.message || e.error_description)) || e}`); };

  /* ---------- defaults for settings (from the starter content) ---------- */
  const PFX = { suits: "SU", shirts: "SH", casualwear: "CW", denim: "DN" };
  const DEFAULT_LOOKS = [
    { name: "Boardroom", jacket: ["NM-SU-102", 0], top: ["NM-SH-201", 1], bottom: "match", tie: "#1f2a44", shoes: "#1b1614" },
    { name: "Wedding guest", jacket: ["NM-SU-105", 0], top: ["NM-SH-205", 0], bottom: "match", tie: "#1f2a44", shoes: "#5a3a24" },
    { name: "Black tie", jacket: ["NM-SU-106", 0], top: ["NM-SH-206", 0], bottom: "match", tie: "bow", shoes: "#1b1614" },
    { name: "Smart Friday", jacket: ["NM-SU-103", 0], top: ["NM-CW-302", 1], bottom: ["NM-DN-401", 0], tie: "none", shoes: "#5a3a24" },
    { name: "Weekend", jacket: ["NM-CW-303", 0], top: ["NM-CW-302", 0], bottom: ["NM-DN-403", 0], tie: "none", shoes: "#ece8e0" }
  ];
  function defaults() {
    return {
      catalogue: { cats: Object.entries(CATEGORIES).map(([k, c]) => ({ key: k, label: c.label, title: c.title, intro: c.intro, seo: c.seo, prefix: PFX[k] || k.slice(0, 2).toUpperCase(), image: "" })) },
      store: { address: clone(CONFIG.address), whatsappNumber: CONFIG.whatsappNumber, whatsappDisplay: CONFIG.whatsappDisplay, phone: CONFIG.phone || "", email: CONFIG.email || "", openingHours: CONFIG.openingHours || [], mapPinUrl: CONFIG.mapPinUrl || "", instagram: CONFIG.instagram || "", demoMode: true, appStoreUrl: CONFIG.appStoreUrl || "", playStoreUrl: CONFIG.playStoreUrl || "" },
      booking: { bookingDaysAhead: CONFIG.bookingDaysAhead, bookingClosedWeekdays: CONFIG.bookingClosedWeekdays.slice(), bookingSlots: CONFIG.bookingSlots.slice(), fittingCapacity: CONFIG.fittingCapacity || 2, consultCapacity: CONFIG.consultCapacity || 1 },
      consulting: clone(CONSULTING),
      site: clone(SITE),
      looks: clone(DEFAULT_LOOKS),
      pages: clone(PAGES),
      loyalty: clone(NM.DEFAULT_LOYALTY)
    };
  }

  const S = { mode: "demo", items: [], kv: {}, bookings: [], enquiries: [], orders: [], customers: [], ledger: [], tab: "today", tabs: [] };

  /* ---------- products ---------- */
  async function loadItems() {
    const rows = await NM.products(true);
    if (Array.isArray(rows) && (rows.length || S.mode === "live")) S.items = rows;
    else { S.items = PRODUCTS.map((p, i) => ({ ...NM.toRow(p), sort: i })); if (S.mode !== "live") await NM.seedDemoProducts(S.items); }
    S.items.sort((a, b) => (a.sort || 0) - (b.sort || 0));
  }
  async function loadKv() {
    const live = await NM.allKv(), d = defaults();
    S.kv = {}; Object.keys(d).forEach(k => S.kv[k] = live[k] != null ? (Array.isArray(d[k]) ? live[k] : { ...d[k], ...live[k] }) : d[k]);
    if (live.looks) S.kv.looks = live.looks;
  }
  async function saveKv(key, value) { await NM.saveKv(key, value); S.kv[key] = value; }
  const cats = () => (S.kv.catalogue && S.kv.catalogue.cats) || [];
  const catLabel = k => (cats().find(c => c.key === k) || { label: k }).label;
  const prodByRef = r => S.items.find(p => p.id === r);
  const thumb = row => { const p = NM.fromRow(row); const im = (p.images || []).find(i => i && i.url); if (im) return `<img src="${esc(im.url)}" alt="" loading="lazy">`; try { return p.colours.length && p.art && p.art.kind ? Art.product(p, p.colours[0], "front") : ""; } catch (e) { return ""; } };

  /* ---------- drawer ---------- */
  let onClose = null;
  function openDrawer(title, body, foot, mount, close) {
    $("#drTitle").textContent = title; $("#drBody").innerHTML = body; $("#drFoot").innerHTML = foot || "";
    $("#drawer").hidden = false; $("#scrim").hidden = false; document.body.style.overflow = "hidden"; onClose = close || null;
    $("#drBody").scrollTop = 0; mount && mount($("#drBody"), $("#drFoot"));
    setTimeout(() => { const f = $("#drBody input, #drBody select, #drBody textarea"); f && f.focus({ preventScroll: true }); }, 60);
  }
  function closeDrawer() { if ($("#drawer").hidden) return; $("#drawer").hidden = true; $("#scrim").hidden = true; document.body.style.overflow = ""; const c = onClose; onClose = null; c && c(); }

  /* ---------- tabs ---------- */
  function register(id, label, draw, badge) { S.tabs.push({ id, label, draw, badge }); }
  function drawTabs() {
    $("#tabs").innerHTML = S.tabs.map(t => { const n = t.badge ? t.badge() : 0; return `<button role="tab" data-tab="${t.id}" aria-selected="${t.id === S.tab}">${t.label}${n ? `<span class="n">${n}</span>` : ""}</button>`; }).join("");
  }
  async function show(id) {
    S.tab = id; try { localStorage.setItem("nm-admin-tab", id); } catch (e) { }
    drawTabs(); const t = S.tabs.find(x => x.id === id) || S.tabs[0];
    $("#pane").innerHTML = `<p class="hint">Loading…</p>`;
    try { await t.draw($("#pane")); } catch (e) { console.error(e); $("#pane").innerHTML = `<div class="card empty">Couldn't load this section: ${esc(e.message || e)}. If the database is connected, run the latest supabase-setup.sql.</div>`; }
  }
  const refresh = () => show(S.tab);

  /* ---------- operational data ---------- */
  async function loadOps(which) {
    const want = which || ["bookings", "enquiries", "orders", "customers", "ledger"];
    const fns = { bookings: () => NM.bookings(), enquiries: () => NM.enquiries(), orders: () => NM.orders(), customers: () => NM.customers(), ledger: () => NM.ledger() };
    await Promise.all(want.map(async k => { try { S[k] = await fns[k](); } catch (e) { S[k] = []; console.warn(k, e); } }));
  }
  const custById = id => S.customers.find(c => c.id === id);
  const custByPhone = ph => { const t = telIntl(ph); return t ? S.customers.find(c => telIntl(c.phone) === t) : null; };

  /* ---------- Today ---------- */
  register("today", "Today", async pane => {
    await loadOps();
    const t = todayKey(), wk = addDays(t, 7);
    const todays = S.bookings.filter(b => b.day === t && b.status !== "cancelled");
    const pending = S.bookings.filter(b => b.status === "requested" && b.day >= t);
    const upcoming = S.bookings.filter(b => b.day > t && b.day <= wk && ["requested", "confirmed"].includes(b.status));
    const newQ = S.enquiries.filter(q => q.status === "new");
    const unpaid = S.orders.filter(o => ["sent", "confirmed"].includes(o.status));
    const low = S.items.filter(p => p.stock != null && p.stock !== "" && Number(p.stock) <= 2);
    const md = t.slice(5), mdW = addDays(t, 6).slice(5);
    const bdays = S.customers.filter(c => c.birthday && (md <= mdW ? c.birthday.slice(5) >= md && c.birthday.slice(5) <= mdW : c.birthday.slice(5) >= md || c.birthday.slice(5) <= mdW));
    const tile = (n, l, cls, tab) => `<button class="stat ${n ? cls : ""}" data-go="${tab}"><b>${n}</b><span>${l}</span></button>`;
    pane.innerHTML = `<div class="stats">${tile(todays.length, "Bookings today", "ok", "bookings")}${tile(pending.length, "Awaiting confirmation", "warn", "bookings")}${tile(upcoming.length, "Next 7 days", "", "bookings")}${tile(newQ.length, "New enquiries", "warn", "enquiries")}${tile(unpaid.length, "Orders not paid", "warn", "orders")}${tile(low.length, "Low or sold out", "bad", "stock")}</div>
      <div class="twocol">
        <div class="stack">
          <div class="card"><div class="day-h">Today · ${dmy(t)}</div>${todays.length ? todays.sort((a, b) => a.slot.localeCompare(b.slot)).map(bookingRow).join("") : `<div class="empty">No bookings today.</div>`}</div>
          <div class="card"><div class="day-h">Requests awaiting confirmation</div>${pending.length ? pending.slice(0, 12).map(bookingRow).join("") : `<div class="empty">Nothing waiting. New requests from the website appear here.</div>`}</div>
        </div>
        <div class="stack">
          <div class="card"><div class="day-h">New enquiries</div>${newQ.length ? newQ.slice(0, 8).map(q => `<div class="li"><div><h3>${esc(q.name || "Customer")} <span class="tag">${esc(q.kind)}</span></h3><div class="sub">${esc(q.items && q.items.length ? q.items.map(i => i.name + (i.size ? " · " + i.size : "")).join(", ") : (q.message || "").slice(0, 80))}</div><div class="sub">${dt(q.created_at)} · ${esc(q.contact)}</div></div><div class="acts"><button class="btn sm ghost" data-go="enquiries">Open</button></div></div>`).join("") : `<div class="empty">No new enquiries.</div>`}</div>
          <div class="card"><div class="day-h">Low stock</div>${low.length ? low.slice(0, 10).map(p => `<div class="li"><div><h3>${esc(p.name)}</h3><div class="sub">${esc(p.id)} · ${esc(catLabel(p.category))}</div></div><span class="tag ${Number(p.stock) <= 0 ? "bad" : "warn"}">${Number(p.stock) <= 0 ? "Sold out" : p.stock + " left"}</span></div>`).join("") : `<div class="empty">Stock levels look fine.</div>`}</div>
          <div class="card"><div class="day-h">Birthdays this week</div>${bdays.length ? bdays.map(c => `<div class="li"><div><h3>${esc(c.full_name)}</h3><div class="sub">${new Date("2000-" + c.birthday.slice(5) + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" })}${c.marketing_whatsapp ? " · WhatsApp opt-in" : ""}</div></div>${c.phone ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="${wa(c.phone, `Happy birthday, ${(c.full_name || "").split(" ")[0]}! Warm wishes from all of us at Neoman.`)}">WhatsApp</a>` : ""}</div>`).join("") : `<div class="empty">No member birthdays in the next 7 days.</div>`}</div>
        </div>
      </div>`;
    pane.onclick = e => { const g = e.target.closest("[data-go]"); if (g) show(g.dataset.go); const b = e.target.closest("[data-bk]"); if (b) AD.bookingAction(b.dataset.bk, b.dataset.act); };
  });
  function bookingRow(b) {
    const s = b.kind === "consult" ? ((S.kv.consulting.sessions || []).find(x => x.id === b.session) || {}).name || "Consultation" : "Fitting";
    const st = { requested: "warn", confirmed: "ok", completed: "", cancelled: "bad", no_show: "bad" }[b.status];
    return `<div class="li"><div><h3><span class="num">${esc(b.slot)}</span> · ${esc(b.name)} <span class="tag ${st}">${esc(b.status.replace("_", " "))}</span></h3>
      <div class="sub">${dmy(b.day)} · ${esc(s)} · ${b.location === "boutique" ? "Boutique" : b.location === "home" ? "Home: " + esc(b.address) : "Office: " + esc(b.address)}</div>
      ${b.items && b.items.length ? `<div class="sub">Try: ${esc(b.items.map(i => i.name + (i.colour ? ", " + i.colour : "") + (i.size ? ", " + i.size : "")).join(" · "))}</div>` : ""}</div>
      <div class="acts">${b.status === "requested" ? `<button class="btn sm" data-bk="${b.id}" data-act="confirm">Confirm</button>` : ""}${b.status === "confirmed" ? `<button class="btn sm ghost" data-bk="${b.id}" data-act="completed">Done</button>` : ""}<a class="btn sm ghost" target="_blank" rel="noopener" href="${wa(b.phone, bookingMsg(b))}">WhatsApp</a></div></div>`;
  }
  function bookingMsg(b) {
    const first = (b.name || "").split(" ")[0];
    const what = b.kind === "consult" ? "image consultation" : "fitting at Neoman";
    const where = b.location === "boutique" ? `at ${S.kv.store.address.building}, ${S.kv.store.address.street}` : `at ${b.address}`;
    return `Hello ${first}, this is Neoman. Your ${what} is confirmed for ${dmy(b.day)} at ${b.slot}, ${where}. Ref ${b.ref}. See you then.`;
  }

  /* ---------- starter import ---------- */
  async function importStarter() {
    const btn = $("#importBtn"), prog = $("#impProg"), bar = $("#impProg i"), msg = $("#impMsg");
    btn.disabled = true; prog.hidden = false;
    try {
      const rows = PRODUCTS.map((p, i) => ({ ...NM.toRow(p), sort: i }));
      for (let i = 0; i < rows.length; i++) { await NM.saveProduct(rows[i]); bar.style.width = Math.round((i + 1) / (rows.length + 14) * 100) + "%"; msg.textContent = `Product ${i + 1} of ${rows.length}`; }
      const arts = ARTICLES.map(NM.articleFromSeed);
      for (let i = 0; i < arts.length; i++) { await NM.saveArticle(arts[i]); bar.style.width = Math.round((rows.length + i + 1) / (rows.length + 14) * 100) + "%"; msg.textContent = `Article ${i + 1} of ${arts.length}`; }
      const d = defaults(), live = await NM.allKv();
      for (const k of Object.keys(d)) if (live[k] == null) await NM.saveKv(k, d[k]);
      bar.style.width = "100%"; msg.textContent = "Done."; toast("Starter content imported");
      $("#importCard").hidden = true; await loadItems(); await loadKv(); refresh();
    } catch (e) { btn.disabled = false; fail(e, "import"); msg.textContent = "Import stopped. Fix the problem and tap Import again; finished items are kept."; }
  }

  /* ---------- boot + sign-in ---------- */
  function theme() {
    const k = "nm-admin-theme"; let t = null; try { t = localStorage.getItem(k); } catch (e) { }
    const apply = v => { if (v) document.documentElement.setAttribute("data-theme", v); else document.documentElement.removeAttribute("data-theme"); };
    apply(t);
    $("#themeT").onclick = () => { const dark = document.documentElement.getAttribute("data-theme") === "dark" || (!document.documentElement.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches); const v = dark ? "light" : "dark"; apply(v); try { localStorage.setItem(k, v); } catch (e) { } };
  }
  async function enter() {
    $("#loginView").hidden = true; $("#appView").hidden = false;
    await Promise.all([loadItems(), loadKv()]);
    if (S.mode === "live" && !S.items.length) $("#importCard").hidden = false;
    loadOps(["bookings", "enquiries", "orders"]).then(drawTabs);
    let t = "today"; try { t = localStorage.getItem("nm-admin-tab") || "today"; } catch (e) { }
    show(S.tabs.some(x => x.id === t) ? t : "today");
  }
  async function afterLogin() {
    let ok = false, err = null; try { ok = await NM.isStaff(); } catch (e) { err = e; }
    if (!ok) { $("#loginView").hidden = false; $("#appView").hidden = true; $("#lgErr").textContent = err ? "Couldn't check staff access: " + err.message + ". Has supabase-setup.sql been run?" : "This account isn't on the Neoman staff list. Ask the owner to add your email."; await NM.signOut(); return; }
    $("#signOut").hidden = false; enter();
  }
  async function boot() {
    theme();
    $("#drClose").onclick = closeDrawer; $("#scrim").onclick = closeDrawer;
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });
    $("#tabs").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) show(b.dataset.tab); };
    $("#importBtn").onclick = importStarter;
    $("#resetDemo").onclick = () => { if ($("#resetDemo").dataset.sure) { NM.resetDemo(); location.reload(); } else { $("#resetDemo").dataset.sure = 1; $("#resetDemo").textContent = "Tap again to erase demo changes"; } };
    const st = await NM.start(); S.mode = st.mode;
    $("#modePill").textContent = S.mode === "live" ? "Live" : S.mode === "offline" ? "Offline" : "Demo"; $("#modePill").classList.toggle("live", S.mode === "live");
    if (S.mode === "offline") { $("#offBanner").hidden = false; return; }
    if (S.mode !== "live") { $("#demoBanner").hidden = false; enter(); return; }
    const { data } = await NM.client.auth.getSession();
    if (data && data.session) return afterLogin();
    $("#loginView").hidden = false;
    $("#loginForm").onsubmit = async e => {
      e.preventDefault(); const em = $("#lgEmail").value.trim(), pw = $("#lgPass").value;
      if (!em || !pw) { $("#lgErr").textContent = "Enter your email and password."; return; }
      $("#lgBtn").disabled = true; $("#lgErr").textContent = "";
      const { error } = await NM.client.auth.signInWithPassword({ email: em, password: pw }); $("#lgBtn").disabled = false;
      if (error) { $("#lgErr").textContent = /invalid/i.test(error.message) ? "That email and password don't match. Check them and try again." : /fetch|network/i.test(error.message) ? "Can't reach the database. Check your internet connection and try again." : error.message; return; }
      afterLogin();
    };
    $("#signOut").onclick = async () => { await NM.signOut(); location.reload(); };
  }

  return { $, $$, esc, KES, slug, clone, todayKey, addDays, dmy, dt, wa, telIntl, toast, fail, S, register, show, refresh, drawTabs, openDrawer, closeDrawer, loadItems, loadKv, saveKv, loadOps, cats, catLabel, prodByRef, thumb, custById, custByPhone, bookingRow, bookingMsg, DEFAULT_LOOKS, defaults, boot };
})();
