/* =====================================================================
   NEOMAN DATA LAYER — shared by the website (index.html) and the admin.
   Live mode: Supabase (config.json). Demo mode: this browser's storage,
   so staff can try the admin and see changes on the site on one device.
   ===================================================================== */
const NM = (function () {
  let sb = null, mode = "demo";
  const P = "nm_";
  const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(P + k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  const wr = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(36).slice(2));
  const now = () => new Date().toISOString();
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  async function sha(s) { try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); } catch (e) { return "x" + s.length; } }
  const code = (pfx) => { const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let r = ""; for (let i = 0; i < 5; i++) r += a[Math.floor(Math.random() * a.length)]; return pfx + "-" + r; };

  /* ---------- config + client ---------- */
  const SUPA_SRC = ["/vendor/supabase.js", "vendor/supabase.js", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"];
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  async function loadSupabase() { if (window.supabase && window.supabase.createClient) return true; for (const src of SUPA_SRC) { try { await loadScript(src); if (window.supabase && window.supabase.createClient) return true; } catch (e) { } } return false; }
  async function config() { for (const u of ["/config.json", "config.json"]) { try { const r = await fetch(u, { cache: "no-store" }); if (r.ok) return await r.json(); } catch (e) { } } return {}; }

  /* ---------- product rows <-> site objects ---------- */
  function fromRow(r) {
    return {
      ref: r.id, name: r.name, category: r.category, type: r.type || "", fit: r.fit || "", collar: r.collar || "",
      price: r.price == null || r.price === "" ? null : Number(r.price),
      salePrice: r.sale_price == null || r.sale_price === "" ? null : Number(r.sale_price),
      stock: r.stock == null || r.stock === "" ? null : Number(r.stock),
      colours: r.colours || [], sizes: r.sizes || [], unavailable: r.unavailable || [], sizeUnit: r.size_unit || "",
      availability: r.availability || "", art: r.art || { kind: "shirt" }, images: r.images || [],
      description: r.description || "", details: r.details || [], composition: r.composition || "", care: r.care || "",
      look: r.look || [], isNew: !!r.is_new, badge: r.badge || "", active: r.active !== false, featured: r.sort || 0, sort: r.sort || 0
    };
  }
  function toRow(p, i) {
    return {
      id: p.ref, name: p.name, category: p.category, type: p.type || "", fit: p.fit || "", collar: p.collar || "",
      price: p.price == null ? null : p.price, sale_price: p.salePrice == null ? null : p.salePrice,
      stock: p.stock == null ? null : p.stock, colours: p.colours || [], sizes: p.sizes || [], unavailable: p.unavailable || [],
      size_unit: p.sizeUnit || "", availability: p.availability || "", art: p.art || null, images: p.images || [],
      description: p.description || "", details: p.details || [], composition: p.composition || "", care: p.care || "",
      look: p.look || [], is_new: !!p.isNew, badge: p.badge || "", active: p.active !== false,
      sort: p.sort != null ? p.sort : (p.featured != null ? (p.featured + (i || 0) * 0) : 0)
    };
  }
  // Article body: the starter articles use a list of blocks; the database uses simple text.
  function bodyToText(body) {
    if (typeof body === "string") return body;
    return (body || []).map(([t, v]) => t === "h" ? "## " + v : t === "list" ? v.map(x => "- " + x).join("\n") : v).join("\n\n");
  }
  function articleFromSeed(a, i) {
    return { id: a.slug, title: a.title, topic: a.topic, minutes: a.minutes, dek: a.dek, cover: "", scene: a.scene || "", body: bodyToText(a.body), products: a.products || [], status: "published", featured: i < 3, sort: i, published_at: now() };
  }

  /* ---------- loyalty maths ---------- */
  const DEFAULT_LOYALTY = { programme: "Neoman Circle", kes_per_point: 100, point_value_kes: 1, welcome_points: 200, tiers: [{ name: "Essential", min: 0, multiplier: 1 }, { name: "Signature", min: 1500, multiplier: 1.25 }, { name: "Distinct", min: 5000, multiplier: 1.5 }] };
  function tierFor(lifetime, S) { const t = [...(S.tiers || [])].sort((a, b) => a.min - b.min); let cur = t[0] || { name: "Member", min: 0, multiplier: 1 }, next = null; for (const x of t) { if (lifetime >= x.min) cur = x; else { next = x; break; } } return { tier: cur, next }; }
  function summary(ledger, S) { S = S || DEFAULT_LOYALTY; const balance = ledger.reduce((t, r) => t + r.points, 0); const lifetime = ledger.filter(r => r.points > 0 && r.reason !== "adjust").reduce((t, r) => t + r.points, 0); const { tier, next } = tierFor(lifetime, S); return { balance, lifetime, tier, next, toNext: next ? Math.max(0, next.min - lifetime) : 0, value: balance * (S.point_value_kes || 0) }; }
  function pointsFor(amount, lifetime, S) { S = S || DEFAULT_LOYALTY; const { tier } = tierFor(lifetime, S); return Math.floor((Number(amount) || 0) / (S.kes_per_point || 100) * (tier.multiplier || 1)); }

  const api = {
    DEFAULT_LOYALTY, summary, pointsFor, tierFor, fromRow, toRow, bodyToText, articleFromSeed, uid, code,
    get mode() { return mode; }, get client() { return sb; },
    /* Start: reads config.json; connects if keys are present. */
    async start(opts = {}) {
      const cfg = await config();
      if (cfg && cfg.supabaseUrl && cfg.supabaseAnonKey) {
        if (!(await loadSupabase())) { mode = "offline"; return { mode, cfg }; }
        sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, storageKey: "nm-auth" } });
        mode = "live";
      }
      return { mode, cfg };
    },

    /* ---------- products ---------- */
    async products(all) {
      if (mode === "live") { let q = sb.from("products").select("*").order("sort", { ascending: true }); if (!all) q = q.eq("active", true); return ok(await q); }
      return rd("demo_products", null);   // null = use the starter catalogue
    },
    async saveProduct(row) {
      row = { ...row, updated_at: now() };
      if (mode === "live") { const d = ok(await sb.from("products").upsert(row).select()); return d[0] || row; }
      const L = rd("demo_products", []); const i = L.findIndex(x => x.id === row.id); if (i >= 0) L[i] = row; else L.push(row);
      if (!wr("demo_products", L)) throw new Error("This browser is out of space for demo photos. Remove some photos or connect the database."); return row;
    },
    async patchProduct(id, f) {
      f = { ...f, updated_at: now() };
      if (mode === "live") { ok(await sb.from("products").update(f).eq("id", id)); return; }
      const L = rd("demo_products", []); const p = L.find(x => x.id === id); if (p) Object.assign(p, f); wr("demo_products", L);
    },
    async deleteProduct(id) {
      if (mode === "live") { ok(await sb.from("products").delete().eq("id", id)); return; }
      wr("demo_products", rd("demo_products", []).filter(x => x.id !== id));
    },
    async seedDemoProducts(rows) { if (!wr("demo_products", rows)) throw new Error("Couldn't save in this browser."); },
    async upload(file, folder) {
      const blob = await resize(file, mode === "live" ? 1400 : 700, mode === "live" ? .84 : .72);
      if (mode === "live") {
        const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        ok(await sb.storage.from("product-images").upload(path, blob, { contentType: "image/jpeg", upsert: false }));
        return sb.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      }
      return await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
    },

    /* ---------- settings (key/value) ---------- */
    async kv(key, def) {
      if (mode === "live") { try { const d = ok(await sb.from("settings").select("value").eq("key", key).maybeSingle()); return d && d.value != null ? d.value : def; } catch (e) { return def; } }
      return rd("kv_" + key, def);
    },
    async allKv() {
      if (mode === "live") { try { const d = ok(await sb.from("settings").select("key,value")); const o = {}; (d || []).forEach(r => o[r.key] = r.value); return o; } catch (e) { return {}; } }
      const o = {}; try { Object.keys(localStorage).filter(k => k.startsWith(P + "kv_")).forEach(k => o[k.slice(P.length + 3)] = JSON.parse(localStorage.getItem(k))); } catch (e) { } return o;
    },
    async saveKv(key, value) {
      if (mode === "live") { ok(await sb.from("settings").upsert({ key, value })); return; }
      if (!wr("kv_" + key, value)) throw new Error("Couldn't save in this browser.");
    },
    async loyalty() { return { ...DEFAULT_LOYALTY, ...(await this.kv("loyalty", {})) }; },

    /* ---------- articles ---------- */
    async articles(all) {
      if (mode === "live") { let q = sb.from("articles").select("*").order("sort", { ascending: true }); if (!all) q = q.eq("status", "published"); return ok(await q); }
      const d = rd("demo_articles", null); if (!d) return null; return all ? d : d.filter(a => a.status === "published");
    },
    async saveArticle(a) {
      a = { ...a, updated_at: now() }; if (a.status === "published" && !a.published_at) a.published_at = now();
      if (mode === "live") { const d = ok(await sb.from("articles").upsert(a).select()); return d[0] || a; }
      const L = rd("demo_articles", []); const i = L.findIndex(x => x.id === a.id); if (i >= 0) L[i] = a; else L.push(a); wr("demo_articles", L); return a;
    },
    async deleteArticle(id) { if (mode === "live") { ok(await sb.from("articles").delete().eq("id", id)); return; } wr("demo_articles", rd("demo_articles", []).filter(x => x.id !== id)); },
    async seedDemoArticles(L) { wr("demo_articles", L); },

    /* ---------- bookings ---------- */
    async createBooking(b) {
      const row = { ref: code("NB"), kind: b.kind, session: b.session || "", location: b.location || "boutique", address: b.address || "", day: b.day, slot: b.slot, customer_id: await this.customerId(), name: b.name || "", phone: b.phone || "", email: b.email || "", notes: b.notes || "", items: b.items || [], status: "requested", staff_note: "" };
      if (mode === "live") { ok(await sb.from("bookings").insert(row)); return row.ref; }
      const L = rd("demo_bookings", []); L.push({ ...row, id: uid(), created_at: now(), updated_at: now() }); wr("demo_bookings", L); return row.ref;
    },
    async bookedSlots(from, to) {
      if (mode === "live") { try { return ok(await sb.rpc("booked_slots", { from_day: from, to_day: to })) || []; } catch (e) { return []; } }
      const M = {}; rd("demo_bookings", []).filter(b => b.day >= from && b.day <= to && ["requested", "confirmed"].includes(b.status)).forEach(b => { const k = [b.day, b.slot, b.kind, b.location].join("|"); M[k] = (M[k] || 0) + 1; });
      return Object.entries(M).map(([k, n]) => { const [day, slot, kind, location] = k.split("|"); return { day, slot, kind, location, n }; });
    },
    async bookings() { if (mode === "live") return ok(await sb.from("bookings").select("*").order("day", { ascending: true }).order("slot", { ascending: true }).limit(2000)); return rd("demo_bookings", []).sort((a, b) => (a.day + a.slot).localeCompare(b.day + b.slot)); },
    async staffBooking(b) {
      const row = { ref: code("NB"), kind: b.kind, session: b.session || "", location: b.location || "boutique", address: b.address || "", day: b.day, slot: b.slot, customer_id: b.customer_id || null, name: b.name || "", phone: b.phone || "", email: b.email || "", notes: b.notes || "", items: b.items || [], status: b.status || "confirmed", staff_note: b.staff_note || "" };
      if (mode === "live") return ok(await sb.from("bookings").insert(row).select().single());
      const r = { ...row, id: uid(), created_at: now(), updated_at: now() }; const L = rd("demo_bookings", []); L.push(r); wr("demo_bookings", L); return r;
    },
    async updateBooking(id, f) { f = { ...f, updated_at: now() }; if (mode === "live") { ok(await sb.from("bookings").update(f).eq("id", id)); return; } const L = rd("demo_bookings", []); Object.assign(L.find(x => x.id === id) || {}, f); wr("demo_bookings", L); },

    /* ---------- enquiries ---------- */
    async createEnquiry(e) {
      const row = { ref: code("NQ"), kind: e.kind || "general", customer_id: await this.customerId(), name: e.name || "", contact: e.contact || "", method: e.method || "whatsapp", intent: e.intent || "", message: e.message || "", items: e.items || [], status: "new", staff_note: "" };
      if (mode === "live") { ok(await sb.from("enquiries").insert(row)); return row.ref; }
      const L = rd("demo_enquiries", []); L.push({ ...row, id: uid(), created_at: now(), updated_at: now() }); wr("demo_enquiries", L); return row.ref;
    },
    async enquiries() { if (mode === "live") return ok(await sb.from("enquiries").select("*").order("created_at", { ascending: false }).limit(1000)); return rd("demo_enquiries", []).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async updateEnquiry(id, f) { f = { ...f, updated_at: now() }; if (mode === "live") { ok(await sb.from("enquiries").update(f).eq("id", id)); return; } const L = rd("demo_enquiries", []); Object.assign(L.find(x => x.id === id) || {}, f); wr("demo_enquiries", L); },

    /* ---------- subscribers ---------- */
    async subscribe(contact, source) {
      if (mode === "live") { const { error } = await sb.from("subscribers").insert({ contact, source }); if (error && !/duplicate|unique/i.test(error.message)) throw error; return; }
      const L = rd("demo_subscribers", []); if (!L.some(x => x.contact === contact && x.source === source)) L.push({ contact, source, created_at: now() }); wr("demo_subscribers", L);
    },
    async subscribers() { if (mode === "live") return ok(await sb.from("subscribers").select("*").order("created_at", { ascending: false })); return rd("demo_subscribers", []); },

    /* ---------- customer accounts ---------- */
    async signUp(f) {
      const meta = { full_name: f.full_name, phone: f.phone, birthday: f.birthday || "", marketing_whatsapp: !!f.marketing_whatsapp, marketing_email: !!f.marketing_email, consent: !!f.consent };
      if (mode === "live") { const d = ok(await sb.auth.signUp({ email: f.email, password: f.password, options: { data: meta, emailRedirectTo: location.origin + "/#account" } })); return { needsConfirm: !d.session }; }
      const cs = rd("demo_customers", []); if (cs.some(c => c.email.toLowerCase() === f.email.toLowerCase())) throw new Error("An account with that email already exists. Sign in instead.");
      const id = uid(); cs.push({ id, full_name: f.full_name, phone: f.phone, email: f.email, birthday: f.birthday || null, town: "", occupation: "", sizes: {}, measurements: {}, fit_preference: "", heard_from: "", marketing_whatsapp: !!f.marketing_whatsapp, marketing_email: !!f.marketing_email, consent_at: f.consent ? now() : null, deletion_requested: false, created_at: now(), updated_at: now(), _pw: await sha(f.password) }); wr("demo_customers", cs);
      const S = await this.loyalty(); if (S.welcome_points > 0) { const L = rd("demo_ledger", []); L.push({ id: uid(), customer_id: id, points: S.welcome_points, reason: "welcome", order_id: null, note: "Welcome bonus", created_at: now() }); wr("demo_ledger", L); }
      wr("demo_me", id); return { needsConfirm: false };
    },
    async signIn(email, pw) {
      if (mode === "live") { ok(await sb.auth.signInWithPassword({ email, password: pw })); return; }
      const c = rd("demo_customers", []).find(x => x.email.toLowerCase() === email.toLowerCase()); if (!c || c._pw !== await sha(pw)) throw new Error("That email and password don't match. Check them and try again."); wr("demo_me", c.id);
    },
    async resetPassword(email) { if (mode === "live") { ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/#account" })); return; } throw new Error("Password reset emails work once the database is connected."); },
    async signOut() { if (mode === "live") { await sb.auth.signOut(); return; } try { localStorage.removeItem(P + "demo_me"); } catch (e) { } },
    async userId() { if (mode === "live") { const { data } = await sb.auth.getSession(); return data.session ? data.session.user.id : null; } const id = rd("demo_me", null); return id && rd("demo_customers", []).some(c => c.id === id) ? id : null; },
    /* id to link a booking/enquiry to: only when a customer profile exists (staff accounts have none) */
    async customerId() { const id = await this.userId(); if (!id) return null; if (mode !== "live") return id; try { const { data } = await sb.from("customers").select("id").eq("id", id).maybeSingle(); return data ? id : null; } catch (e) { return null; } },
    async me() { const id = await this.userId(); if (!id) return null; if (mode === "live") return ok(await sb.from("customers").select("*").eq("id", id).maybeSingle()); const c = rd("demo_customers", []).find(x => x.id === id); if (!c) return null; const { _pw, ...rest } = c; return rest; },
    async updateMe(p) {
      const id = await this.userId(); if (!id) throw new Error("Please sign in again.");
      const allowed = ["full_name", "phone", "birthday", "town", "occupation", "sizes", "measurements", "fit_preference", "heard_from", "marketing_whatsapp", "marketing_email", "deletion_requested"]; const f = {}; allowed.forEach(k => { if (k in p) f[k] = p[k]; }); f.updated_at = now(); if (f.birthday === "") f.birthday = null;
      if (mode === "live") { ok(await sb.from("customers").update(f).eq("id", id)); return; } const cs = rd("demo_customers", []); Object.assign(cs.find(x => x.id === id), f); wr("demo_customers", cs);
    },
    async myLedger() { const id = await this.userId(); if (!id) return []; if (mode === "live") return ok(await sb.from("loyalty_ledger").select("*").eq("customer_id", id).order("created_at", { ascending: false })); return rd("demo_ledger", []).filter(r => r.customer_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async mine(table) { const id = await this.userId(); if (!id) return []; if (mode === "live") return ok(await sb.from(table).select("*").eq("customer_id", id).order("created_at", { ascending: false })); return rd("demo_" + table, []).filter(r => r.customer_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)); },

    /* ---------- staff: orders, customers, points ---------- */
    async orders() { if (mode === "live") return ok(await sb.from("orders").select("*").order("created_at", { ascending: false }).limit(1000)); return rd("demo_orders", []).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    /* website order sent to WhatsApp: recorded as "new" for staff to confirm */
    async createOrder(o) {
      const row = { ref: o.ref || code("NM"), customer_id: await this.customerId(), name: o.name || "", phone: o.phone || "", delivery: o.delivery || "", location: o.location || "", note: o.note || "", items: o.items || [], subtotal: o.subtotal || 0, status: "sent", channel: "website" };
      if (mode === "live") { ok(await sb.from("orders").insert(row)); return row.ref; }
      const L = rd("demo_orders", []); L.push({ ...row, amount_paid: null, id: uid(), created_at: now(), updated_at: now() }); wr("demo_orders", L); return row.ref;
    },
    orderRef() { return code("NM"); },
    async staffOrder(o) {
      const row = { ref: code("NM"), customer_id: o.customer_id || null, name: o.name || "", phone: o.phone || "", delivery: o.delivery || "", location: o.location || "", note: o.note || "", items: o.items || [], subtotal: o.subtotal || 0, status: o.status || "sent", channel: o.channel || "whatsapp", amount_paid: o.amount_paid == null ? null : o.amount_paid };
      if (mode === "live") return ok(await sb.from("orders").insert(row).select().single());
      const r = { ...row, id: uid(), created_at: now(), updated_at: now() }; const L = rd("demo_orders", []); L.push(r); wr("demo_orders", L); return r;
    },
    async updateOrder(id, f) { f = { ...f, updated_at: now() }; if (mode === "live") { ok(await sb.from("orders").update(f).eq("id", id)); return; } const L = rd("demo_orders", []); Object.assign(L.find(o => o.id === id) || {}, f); wr("demo_orders", L); },
    async customers() { if (mode === "live") return ok(await sb.from("customers").select("*").order("created_at", { ascending: false }).limit(5000)); return rd("demo_customers", []).map(({ _pw, ...c }) => c).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async updateCustomer(id, f) { f = { ...f, updated_at: now() }; if (mode === "live") { ok(await sb.from("customers").update(f).eq("id", id)); return; } const L = rd("demo_customers", []); Object.assign(L.find(c => c.id === id) || {}, f); wr("demo_customers", L); },
    async ledger() { if (mode === "live") return ok(await sb.from("loyalty_ledger").select("*").order("created_at", { ascending: false }).limit(10000)); return rd("demo_ledger", []).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async addPoints(customerId, points, reason, note, orderId) {
      const row = { customer_id: customerId, points: Math.round(points), reason, note: note || "", order_id: orderId || null };
      if (mode === "live") { ok(await sb.from("loyalty_ledger").insert(row)); return; }
      const L = rd("demo_ledger", []); if (reason === "earn" && orderId && L.some(r => r.order_id === orderId && r.reason === "earn")) return; L.push({ ...row, id: uid(), created_at: now() }); wr("demo_ledger", L);
    },
    async note(id) { if (mode === "live") { const d = ok(await sb.from("customer_notes").select("notes").eq("customer_id", id).maybeSingle()); return d ? d.notes : ""; } return rd("demo_notes", {})[id] || ""; },
    async saveNote(id, t) { if (mode === "live") { ok(await sb.from("customer_notes").upsert({ customer_id: id, notes: t, updated_at: now() })); return; } const n = rd("demo_notes", {}); n[id] = t; wr("demo_notes", n); },
    async isStaff() { if (mode !== "live") return true; const { data, error } = await sb.rpc("is_staff"); if (error) throw error; return !!data; },
    resetDemo() { try { Object.keys(localStorage).filter(k => k.startsWith(P + "demo_") || k.startsWith(P + "kv_")).forEach(k => localStorage.removeItem(k)); } catch (e) { } }
  };

  function resize(file, max, q) { return new Promise((res, rej) => { const img = new Image(); const u = URL.createObjectURL(file); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? res(b) : rej(new Error("Could not read that photo")), "image/jpeg", q); }; img.onerror = () => rej(new Error("That file isn't a photo we can read. Use JPG or PNG.")); img.src = u; }); }

  return api;
})();

/* Simple article formatting: ## heading, - bullet, > tip, **bold**, [text](link) */
function nmMarkdown(src) {
  const e = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const il = t => e(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|#[\w-]+)\)/g, (m, a, u) => `<a href="${u}"${u[0] === "#" ? "" : ' target="_blank" rel="noopener"'}>${a}</a>`);
  const out = [];
  for (const b of String(src || "").replace(/\r/g, "").split(/\n\s*\n/)) {
    const lines = b.split("\n").map(l => l.trimEnd()).filter(l => l.trim()); if (!lines.length) continue;
    let para = [], list = [];
    const flush = () => { if (para.length) { out.push("<p>" + il(para.join(" ")) + "</p>"); para = []; } };
    const flushL = () => { if (list.length) { out.push("<ul>" + list.map(x => "<li>" + il(x) + "</li>").join("") + "</ul>"); list = []; } };
    for (const l of lines) {
      if (/^#{2,3} /.test(l)) { flush(); flushL(); out.push("<h2>" + il(l.replace(/^#{2,3} /, "")) + "</h2>"); }
      else if (/^> /.test(l)) { flush(); flushL(); out.push('<p class="tip">' + il(l.slice(2)) + "</p>"); }
      else if (/^\s*[-*] /.test(l)) { flush(); list.push(l.replace(/^\s*[-*] /, "")); }
      else { flushL(); para.push(l.trim()); }
    }
    flush(); flushL();
  }
  return out.join("\n");
}
