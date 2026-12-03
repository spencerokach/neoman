/* NEOMAN ADMIN — bookings, enquiries, orders, customers, rewards */
(function () {
  const { $, $$, esc, KES, clone, toast, fail, S, dmy, dt, wa, todayKey, addDays } = AD;
  const sessName = id => ((S.kv.consulting.sessions || []).find(x => x.id === id) || {}).name || "Consultation";
  const locTxt = b => b.location === "boutique" ? "At the boutique" : (b.location === "home" ? "Home" : "Office") + (b.address ? ": " + b.address : "");

  /* =============== BOOKINGS =============== */
  const BV = { view: "upcoming", status: "", kind: "", q: "" };
  AD.register("bookings", "Bookings", async pane => { await AD.loadOps(["bookings", "customers"]); drawBookings(pane); }, () => S.bookings.filter(b => b.status === "requested").length);
  function drawBookings(pane) {
    const t = todayKey();
    pane.innerHTML = `<div class="toolbar"><select id="bView" aria-label="Which bookings">${[["upcoming", "Today and upcoming"], ["today", "Today"], ["week", "Next 7 days"], ["past", "Past"], ["all", "All"]].map(([v, l]) => `<option value="${v}" ${BV.view === v ? "selected" : ""}>${l}</option>`).join("")}</select>
      <select id="bStatus" aria-label="Status"><option value="">Any status</option>${["requested", "confirmed", "completed", "cancelled", "no_show"].map(v => `<option value="${v}" ${BV.status === v ? "selected" : ""}>${v.replace("_", " ")}</option>`).join("")}</select>
      <select id="bKind" aria-label="Type"><option value="">Fittings and consultations</option><option value="fitting" ${BV.kind === "fitting" ? "selected" : ""}>Fittings</option><option value="consult" ${BV.kind === "consult" ? "selected" : ""}>Consultations</option></select>
      <input type="search" id="bQ" placeholder="Search name, phone or reference" value="${esc(BV.q)}"><button class="btn brass" id="bNew">+ New booking</button></div>
      <p class="hint" style="margin:-4px 0 12px">Requests from the website arrive as <b>requested</b>. Confirm them, then send the customer the confirmation on WhatsApp. Times and days are set in Settings.</p>
      <div class="card" id="bList"></div>`;
    const list = () => {
      const q = BV.q.toLowerCase(), wk = addDays(t, 7);
      const L = S.bookings.filter(b => (BV.view === "all" || (BV.view === "upcoming" && b.day >= t) || (BV.view === "today" && b.day === t) || (BV.view === "week" && b.day >= t && b.day <= wk) || (BV.view === "past" && b.day < t))
        && (!BV.status || b.status === BV.status) && (!BV.kind || b.kind === BV.kind) && (!q || [b.name, b.phone, b.ref, b.email].join(" ").toLowerCase().includes(q)));
      if (BV.view === "past") L.reverse();
      let last = ""; $("#bList").innerHTML = L.length ? L.map(b => { const h = b.day !== last ? `<div class="day-h">${dmy(b.day)}${b.day === t ? " · Today" : ""}</div>` : ""; last = b.day; return h + bookingItem(b); }).join("") : `<div class="empty">No bookings here yet.</div>`;
    };
    list();
    $("#bView").onchange = e => { BV.view = e.target.value; list(); }; $("#bStatus").onchange = e => { BV.status = e.target.value; list(); };
    $("#bKind").onchange = e => { BV.kind = e.target.value; list(); }; $("#bQ").oninput = e => { BV.q = e.target.value; list(); };
    $("#bNew").onclick = () => newBooking();
    $("#bList").onclick = e => { const b = e.target.closest("[data-bk]"); if (b) AD.bookingAction(b.dataset.bk, b.dataset.act); };
    $("#bList").onchange = e => { const s = e.target.closest("[data-bs]"); if (s) AD.bookingAction(s.dataset.bs, s.value); };
  }
  function bookingItem(b) {
    const c = b.customer_id ? AD.custById(b.customer_id) : AD.custByPhone(b.phone);
    const sz = c && c.sizes && Object.keys(c.sizes).length ? Object.entries(c.sizes).map(([k, v]) => `${k} ${v}`).join(" · ") : "";
    const st = { requested: "warn", confirmed: "ok", completed: "", cancelled: "bad", no_show: "bad" }[b.status];
    return `<div class="li"><div><h3><span class="num">${esc(b.slot)}</span> · ${esc(b.name || "Customer")} <span class="tag ${st}">${esc(b.status.replace("_", " "))}</span> ${c ? `<span class="tag brass">Member</span>` : ""}</h3>
      <div class="sub">${b.kind === "consult" ? esc(sessName(b.session)) : "Boutique fitting"} · ${esc(locTxt(b))} · Ref ${esc(b.ref)}</div>
      <div class="sub">${esc(b.phone)}${b.email ? " · " + esc(b.email) : ""}</div>
      ${b.items && b.items.length ? `<div class="sub">To try: ${esc(b.items.map(i => i.name + (i.colour ? ", " + i.colour : "") + (i.size ? ", size " + i.size : "")).join(" · "))}</div>` : ""}
      ${sz ? `<div class="sub">Saved sizes: ${esc(sz)}</div>` : ""}${b.notes ? `<div class="sub">“${esc(b.notes)}”</div>` : ""}${b.staff_note ? `<div class="sub"><b>Staff note:</b> ${esc(b.staff_note)}</div>` : ""}</div>
      <div class="acts">${b.status === "requested" ? `<button class="btn sm" data-bk="${b.id}" data-act="confirm">Confirm</button>` : ""}
        <a class="btn sm ghost" target="_blank" rel="noopener" href="${wa(b.phone, AD.bookingMsg(b))}">WhatsApp</a>
        <select class="sel-s" data-bs="${b.id}" aria-label="Change status">${["requested", "confirmed", "completed", "no_show", "cancelled"].map(v => `<option value="${v}" ${b.status === v ? "selected" : ""}>${{ requested: "Requested", confirmed: "Confirmed", completed: "Completed", no_show: "Didn't come", cancelled: "Cancelled" }[v]}</option>`).join("")}</select>
        <button class="btn sm ghost" data-bk="${b.id}" data-act="note">Note</button>${c ? `<button class="btn sm ghost" data-bk="${b.id}" data-act="profile">Profile</button>` : ""}</div></div>`;
  }
  AD.bookingAction = async (id, act) => {
    const b = S.bookings.find(x => x.id === id); if (!b) return;
    if (act === "profile") { const c = b.customer_id ? AD.custById(b.customer_id) : AD.custByPhone(b.phone); if (c) openCustomer(c.id); return; }
    if (act === "note") {
      AD.openDrawer("Staff note", `<p class="hint">${esc(b.name)} · ${dmy(b.day)} ${esc(b.slot)} · Ref ${esc(b.ref)}</p><div class="f"><label for="bn">Note (staff only)</label><textarea id="bn" rows="5">${esc(b.staff_note || "")}</textarea></div>`, `<span class="sp"></span><button class="btn ghost" id="bnC">Cancel</button><button class="btn brass" id="bnS">Save note</button>`,
        (bd, ft) => { $("#bnC", ft).onclick = AD.closeDrawer; $("#bnS", ft).onclick = async () => { try { const v = $("#bn").value.trim(); await NM.updateBooking(id, { staff_note: v }); b.staff_note = v; AD.closeDrawer(); toast("Note saved"); AD.refresh(); } catch (e) { fail(e); } }; });
      return;
    }
    const status = act === "confirm" ? "confirmed" : act;
    try { await NM.updateBooking(id, { status }); b.status = status; toast(status === "confirmed" ? "Confirmed. Send the WhatsApp confirmation next." : "Booking updated"); AD.drawTabs(); AD.refresh(); } catch (e) { fail(e); }
  };
  function newBooking() {
    const B = S.kv.booking, C = S.kv.consulting;
    AD.openDrawer("New booking", `<p class="hint">For bookings made by phone, WhatsApp or in person.</p>
      <div class="g2"><div class="f"><label for="nb_k">Type</label><select id="nb_k"><option value="fitting">Boutique fitting</option>${(C.sessions || []).map(s => `<option value="consult:${esc(s.id)}">${esc(s.name)}</option>`).join("")}</select></div>
        <div class="f"><label for="nb_l">Where</label><select id="nb_l"><option value="boutique">At the boutique</option><option value="home">At their home</option><option value="office">At their office</option></select></div></div>
      <div class="f" id="nb_af" hidden><label for="nb_a">Address</label><input id="nb_a"></div>
      <div class="g2"><div class="f"><label for="nb_d">Date</label><input type="date" id="nb_d" value="${todayKey()}"></div><div class="f"><label for="nb_t">Time</label><select id="nb_t">${(B.bookingSlots || []).map(s => `<option>${esc(s)}</option>`).join("")}</select></div></div>
      <div class="f"><label for="nb_c">Existing customer (optional)</label><select id="nb_c"><option value="">Not a member / new customer</option>${S.customers.map(c => `<option value="${c.id}">${esc(c.full_name)} · ${esc(c.phone)}</option>`).join("")}</select></div>
      <div class="g2"><div class="f"><label for="nb_n">Name</label><input id="nb_n"></div><div class="f"><label for="nb_p">Mobile</label><input id="nb_p" type="tel"></div></div>
      <div class="f"><label for="nb_no">Notes</label><textarea id="nb_no" rows="3"></textarea></div><p class="err" id="nb_e"></p>`,
      `<span class="sp"></span><button class="btn ghost" id="nbC">Cancel</button><button class="btn brass" id="nbS">Save booking</button>`, (bd, ft) => {
        $("#nb_l").onchange = e => $("#nb_af").hidden = e.target.value === "boutique";
        $("#nb_c").onchange = e => { const c = AD.custById(e.target.value); if (c) { $("#nb_n").value = c.full_name; $("#nb_p").value = c.phone; } };
        $("#nbC", ft).onclick = AD.closeDrawer;
        $("#nbS", ft).onclick = async () => {
          const k = $("#nb_k").value, consult = k.startsWith("consult:"), name = $("#nb_n").value.trim(), phone = $("#nb_p").value.trim();
          if (!name || !phone) { $("#nb_e").textContent = "Add the customer's name and mobile number."; return; }
          if (!consult && $("#nb_l").value !== "boutique") { $("#nb_e").textContent = "Fittings are at the boutique. Choose a consultation for home or office visits."; return; }
          try { const r = await NM.staffBooking({ kind: consult ? "consult" : "fitting", session: consult ? k.slice(8) : "", location: $("#nb_l").value, address: $("#nb_a").value.trim(), day: $("#nb_d").value, slot: $("#nb_t").value, customer_id: $("#nb_c").value || null, name, phone, notes: $("#nb_no").value.trim(), status: "confirmed" }); S.bookings.push(r); AD.closeDrawer(); toast("Booking saved"); AD.refresh(); } catch (e) { fail(e); }
        };
      });
  }

  /* =============== ENQUIRIES =============== */
  const QV = { status: "new", q: "" };
  AD.register("enquiries", "Enquiries", async pane => { await AD.loadOps(["enquiries", "customers"]); drawEnquiries(pane); }, () => S.enquiries.filter(q => q.status === "new").length);
  function drawEnquiries(pane) {
    pane.innerHTML = `<div class="toolbar"><select id="qS" aria-label="Status"><option value="">All enquiries</option>${[["new", "New"], ["replied", "Replied"], ["closed", "Closed"]].map(([v, l]) => `<option value="${v}" ${QV.status === v ? "selected" : ""}>${l}</option>`).join("")}</select><input type="search" id="qQ" placeholder="Search name, contact, product or reference" value="${esc(QV.q)}"></div>
      <p class="hint" style="margin:-4px 0 12px">Questions from product pages, Fit Yourself and the contact form. Reply on the customer's chosen channel, then mark it replied.</p><div class="card" id="qList"></div>`;
    const list = () => {
      const q = QV.q.toLowerCase();
      const L = S.enquiries.filter(x => (!QV.status || x.status === QV.status) && (!q || [x.name, x.contact, x.ref, x.message, (x.items || []).map(i => i.name + " " + i.ref).join(" ")].join(" ").toLowerCase().includes(q)));
      $("#qList").innerHTML = L.length ? L.map(x => {
        const isEm = x.method === "email", st = { new: "warn", replied: "ok", closed: "" }[x.status];
        const reply = `Hello ${(x.name || "").split(" ")[0]}, thank you for your enquiry to Neoman${x.items && x.items.length ? " about the " + x.items.map(i => i.name).join(" and ") : ""}. `;
        return `<div class="li"><div><h3>${esc(x.name || "Customer")} <span class="tag ${st}">${esc(x.status)}</span> <span class="tag">${{ product: "Product", look: "Fit Yourself look", general: "General" }[x.kind] || x.kind}</span></h3>
          <div class="sub">${dt(x.created_at)} · Ref ${esc(x.ref)} · Reply by ${esc({ whatsapp: "WhatsApp", call: "phone call", email: "email" }[x.method] || x.method)}: <b>${esc(x.contact)}</b></div>
          ${x.items && x.items.length ? `<div class="sub">${esc(x.items.map(i => `${i.name} (${i.ref})${i.colour ? ", " + i.colour : ""}${i.size ? ", size " + i.size : ""}${i.price ? ", " + KES(i.price) : ""}`).join(" · "))}</div>` : ""}
          ${x.intent ? `<div class="sub">Wants to: ${esc({ visit: "visit the boutique", delivery: "ask about delivery", info: "ask a question" }[x.intent] || x.intent)}</div>` : ""}
          ${x.message ? `<p style="margin:6px 0 0">“${esc(x.message)}”</p>` : ""}${x.staff_note ? `<div class="sub"><b>Staff note:</b> ${esc(x.staff_note)}</div>` : ""}</div>
          <div class="acts">${!isEm ? `<a class="btn sm" target="_blank" rel="noopener" href="${wa(x.contact, reply)}">WhatsApp</a>` : `<span class="btn sm ghost" style="user-select:all">${esc(x.contact)}</span>`}
            ${x.status !== "replied" ? `<button class="btn sm ghost" data-q="${x.id}" data-a="replied">Mark replied</button>` : ""}${x.status !== "closed" ? `<button class="btn sm ghost" data-q="${x.id}" data-a="closed">Close</button>` : `<button class="btn sm ghost" data-q="${x.id}" data-a="new">Reopen</button>`}
            ${x.items && x.items.length ? `<button class="btn sm ghost" data-q="${x.id}" data-a="order">Make order</button>` : ""}<button class="btn sm ghost" data-q="${x.id}" data-a="note">Note</button></div></div>`;
      }).join("") : `<div class="empty">${QV.status === "new" ? "No new enquiries." : "Nothing here."}</div>`;
    };
    list();
    $("#qS").onchange = e => { QV.status = e.target.value; list(); }; $("#qQ").oninput = e => { QV.q = e.target.value; list(); };
    $("#qList").onclick = async e => {
      const b = e.target.closest("[data-q]"); if (!b) return; const x = S.enquiries.find(y => y.id === b.dataset.q), a = b.dataset.a;
      if (a === "order") { AD.show("orders").then(() => openNewOrder({ name: x.name, phone: x.method === "email" ? "" : x.contact, customer_id: x.customer_id, items: x.items.map(i => ({ ref: i.ref, name: i.name, colour: i.colour || "", size: i.size || "", qty: 1, price: Number(i.price) || 0 })), note: "From enquiry " + x.ref, channel: x.method === "whatsapp" ? "whatsapp" : "other" })); return; }
      if (a === "note") { AD.openDrawer("Staff note", `<div class="f"><label for="qn">Note (staff only)</label><textarea id="qn" rows="5">${esc(x.staff_note || "")}</textarea></div>`, `<span class="sp"></span><button class="btn brass" id="qnS">Save note</button>`, (bd, ft) => { $("#qnS", ft).onclick = async () => { try { const v = $("#qn").value.trim(); await NM.updateEnquiry(x.id, { staff_note: v }); x.staff_note = v; AD.closeDrawer(); list(); } catch (er) { fail(er); } }; }); return; }
      try { await NM.updateEnquiry(x.id, { status: a }); x.status = a; list(); AD.drawTabs(); } catch (er) { fail(er); }
    };
  }

  /* =============== ORDERS =============== */
  const OV = { status: "", ch: "", q: "" };
  const CH = [["website", "Website"], ["whatsapp", "WhatsApp"], ["walkin", "Walk-in"], ["phone", "Phone"], ["instagram", "Instagram"], ["booking", "Fitting / consultation"], ["other", "Other"]];
  AD.register("orders", "Orders", async pane => { await AD.loadOps(["orders", "customers", "ledger"]); S.loyalty = await NM.loyalty(); drawOrders(pane); }, () => S.orders.filter(o => o.status === "sent").length);
  function drawOrders(pane) {
    const m = new Date().toISOString().slice(0, 7), paid = S.orders.filter(o => o.status === "paid" && String(o.updated_at || o.created_at).slice(0, 7) === m);
    const rev = paid.reduce((t, o) => t + Number(o.amount_paid || o.subtotal || 0), 0);
    pane.innerHTML = `<div class="stats"><div class="stat ok"><b class="num">${KES(rev).replace("KES ", "")}</b><span>Paid this month (KES)</span></div><div class="stat"><b>${paid.length}</b><span>Sales this month</span></div><div class="stat ${S.orders.filter(o => ["sent", "confirmed"].includes(o.status)).length ? "warn" : ""}"><b>${S.orders.filter(o => ["sent", "confirmed"].includes(o.status)).length}</b><span>Not yet paid</span></div></div>
      <div class="toolbar"><input type="search" id="oQ" placeholder="Search reference, name or phone" value="${esc(OV.q)}"><select id="oS" aria-label="Status"><option value="">All orders</option>${[["sent", "New"], ["confirmed", "Confirmed"], ["paid", "Paid"], ["cancelled", "Cancelled"]].map(([v, l]) => `<option value="${v}" ${OV.status === v ? "selected" : ""}>${l}</option>`).join("")}</select><select id="oC" aria-label="Channel"><option value="">All channels</option>${CH.map(([v, l]) => `<option value="${v}" ${OV.ch === v ? "selected" : ""}>${l}</option>`).join("")}</select><button class="btn brass" id="oNew">+ New order</button></div>
      <p class="hint" style="margin:-4px 0 12px">Record sales from the boutique, WhatsApp, phone or Instagram. <b>Mark paid</b> adds ${esc(S.loyalty.programme)} points to the customer (if they're a member) and takes the items out of stock.</p>
      <div class="card" id="oList"></div>`;
    const list = () => {
      const q = OV.q.toLowerCase();
      const L = S.orders.filter(o => (!OV.status || o.status === OV.status) && (!OV.ch || o.channel === OV.ch) && (!q || [o.ref, o.name, o.phone].join(" ").toLowerCase().includes(q)));
      $("#oList").innerHTML = L.length ? L.map(o => {
        const c = o.customer_id ? AD.custById(o.customer_id) : null, st = { sent: "warn", confirmed: "", paid: "ok", cancelled: "bad" }[o.status];
        return `<div class="li"><div><h3>${esc(o.ref)} · ${esc(o.name || "Walk-in customer")} <span class="tag ${st}">${{ sent: "new", confirmed: "confirmed", paid: "paid", cancelled: "cancelled" }[o.status]}</span> <span class="tag">${esc((CH.find(x => x[0] === o.channel) || ["", o.channel])[1])}</span>${c ? ` <span class="tag brass">Member</span>` : ""}</h3>
          <div class="sub">${dt(o.created_at)}${o.phone ? " · " + esc(o.phone) : ""}${o.delivery ? " · " + esc(o.delivery) + (o.location ? ": " + esc(o.location) : "") : ""}</div>
          <div class="sub">${esc((o.items || []).map(i => `${i.qty > 1 ? i.qty + " × " : ""}${i.name}${i.colour ? ", " + i.colour : ""}${i.size ? ", " + i.size : ""}`).join(" · "))}</div>
          <div class="sub num">Total ${KES(o.subtotal)}${o.amount_paid != null ? ` · Paid ${KES(o.amount_paid)}` : ""}</div>${o.note ? `<div class="sub">${esc(o.note)}</div>` : ""}</div>
          <div class="acts">${["sent", "confirmed"].includes(o.status) ? `<button class="btn sm" data-o="${o.id}" data-a="paid">Mark paid</button>` : ""}${o.status === "sent" ? `<button class="btn sm ghost" data-o="${o.id}" data-a="confirmed">Confirm</button>` : ""}${o.status !== "cancelled" && o.status !== "paid" ? `<button class="btn sm ghost" data-o="${o.id}" data-a="cancelled">Cancel</button>` : ""}${o.phone ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="${wa(o.phone, `Hello ${(o.name || "").split(" ")[0]}, this is Neoman about your order ${o.ref}. `)}">WhatsApp</a>` : ""}</div>
          <div class="more" id="pay-${o.id}"></div></div>`;
      }).join("") : `<div class="empty">No orders yet. Use <b>New order</b> to record a sale.</div>`;
    };
    list();
    $("#oQ").oninput = e => { OV.q = e.target.value; list(); }; $("#oS").onchange = e => { OV.status = e.target.value; list(); }; $("#oC").onchange = e => { OV.ch = e.target.value; list(); };
    $("#oNew").onclick = () => openNewOrder({});
    $("#oList").onclick = async e => {
      const b = e.target.closest("[data-o]"); if (!b) return; const o = S.orders.find(x => x.id === b.dataset.o), a = b.dataset.a;
      if (a === "paid") {
        const box = $("#pay-" + o.id); const c = o.customer_id ? AD.custById(o.customer_id) : null;
        box.innerHTML = `<div class="g3" style="align-items:end;margin-top:8px"><div class="f"><label for="amt-${o.id}">Amount paid (KES)</label><input id="amt-${o.id}" inputmode="numeric" value="${o.subtotal}"></div><button class="btn brass sm" data-o="${o.id}" data-a="paynow" style="justify-self:start">Confirm payment</button><span class="hint">${c ? "Points go to " + esc(c.full_name) + "." : "Not linked to a member, so no points."}</span></div>`; return;
      }
      if (a === "paynow") { const amt = Math.round(Number($("#amt-" + o.id).value.replace(/[^\d.]/g, "")) || 0); await markPaid(o, amt); list(); return; }
      try { await NM.updateOrder(o.id, { status: a }); o.status = a; list(); AD.drawTabs(); toast("Order updated"); } catch (er) { fail(er); }
    };
  }
  async function markPaid(o, amt) {
    try {
      await NM.updateOrder(o.id, { status: "paid", amount_paid: amt }); o.status = "paid"; o.amount_paid = amt;
      let msg = "Marked paid";
      if (o.customer_id) { const life = NM.summary(S.ledger.filter(r => r.customer_id === o.customer_id), S.loyalty).lifetime; const pts = NM.pointsFor(amt, life, S.loyalty); if (pts > 0) { await NM.addPoints(o.customer_id, pts, "earn", "Purchase " + o.ref, o.id); S.ledger = await NM.ledger(); msg += ` · ${pts} points added`; } }
      for (const it of o.items || []) { const p = AD.prodByRef(it.ref); if (p && p.stock != null && p.stock !== "") { const n = Math.max(0, Number(p.stock) - (Number(it.qty) || 1)); await NM.patchProduct(p.id, { stock: n }); p.stock = n; } }
      toast(msg + " · stock updated"); AD.drawTabs();
    } catch (e) { fail(e); }
  }
  function openNewOrder(pre) {
    const NO = { name: pre.name || "", phone: pre.phone || "", customer_id: pre.customer_id || "", channel: pre.channel || "walkin", items: pre.items || [], note: pre.note || "" };
    const prodOpts = S.items.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.id)})</option>`).join("");
    const draw = () => {
      const sub = NO.items.reduce((t, i) => t + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
      $("#noItems").innerHTML = NO.items.length ? `<div class="tw"><table><thead><tr><th>Piece</th><th>Colour</th><th>Size</th><th>Qty</th><th>Price</th><th></th></tr></thead><tbody>${NO.items.map((i, k) => { const p = AD.prodByRef(i.ref) || { colours: [], sizes: [] }; return `<tr><td>${esc(i.name)}<div class="sub">${esc(i.ref)}</div></td>
        <td><select class="sel-s" data-ik="${k}" data-f="colour">${(p.colours || []).map(c => `<option ${c.name === i.colour ? "selected" : ""}>${esc(c.name)}</option>`).join("") || `<option>${esc(i.colour)}</option>`}</select></td>
        <td><select class="sel-s" data-ik="${k}" data-f="size"><option value="">—</option>${(p.sizes || []).map(s => `<option ${s === i.size ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></td>
        <td><input class="inp" style="width:60px" data-ik="${k}" data-f="qty" inputmode="numeric" value="${i.qty || 1}"></td><td><input class="inp" style="width:100px" data-ik="${k}" data-f="price" inputmode="numeric" value="${i.price || 0}"></td><td><button class="btn sm ghost" data-rm="${k}">×</button></td></tr>`; }).join("")}</tbody></table></div><p class="num" style="text-align:right;font-weight:600">Total ${KES(sub)}</p>` : `<p class="hint">No pieces added yet.</p>`;
    };
    AD.openDrawer("New order", `<div class="g2"><div class="f"><label for="no_ch">Where it came from</label><select id="no_ch">${CH.map(([v, l]) => `<option value="${v}" ${NO.channel === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="f"><label for="no_c">Member</label><select id="no_c"><option value="">Not a member</option>${S.customers.map(c => `<option value="${c.id}" ${NO.customer_id === c.id ? "selected" : ""}>${esc(c.full_name)} · ${esc(c.phone)}</option>`).join("")}</select></div></div>
      <div class="g2"><div class="f"><label for="no_n">Customer name</label><input id="no_n" value="${esc(NO.name)}"></div><div class="f"><label for="no_p">Mobile</label><input id="no_p" type="tel" value="${esc(NO.phone)}"></div></div>
      <div class="sec"><h3>Pieces</h3><select id="no_add" class="inp"><option value="">+ Add a piece…</option>${prodOpts}</select><div id="noItems"></div></div>
      <div class="f"><label for="no_note">Note</label><input id="no_note" value="${esc(NO.note)}" placeholder="e.g. Alterations to collect Friday"></div><p class="err" id="noE"></p>`,
      `<span class="sp"></span><button class="btn ghost" id="noC">Cancel</button><button class="btn ghost" id="noSave">Save as unpaid</button><button class="btn brass" id="noPaid">Save and mark paid</button>`, (bd, ft) => {
        draw();
        $("#no_c").onchange = e => { const c = AD.custById(e.target.value); NO.customer_id = e.target.value; if (c) { $("#no_n").value = c.full_name; $("#no_p").value = c.phone; } };
        $("#no_add").onchange = e => { const p = AD.prodByRef(e.target.value); if (p) { NO.items.push({ ref: p.id, name: p.name, colour: (p.colours[0] || {}).name || "", size: "", qty: 1, price: Number(p.sale_price != null && p.sale_price < p.price ? p.sale_price : p.price) || 0 }); draw(); } e.target.value = ""; };
        $("#noItems").onchange = e => { const el = e.target.closest("[data-ik]"); if (!el) return; const it = NO.items[+el.dataset.ik]; it[el.dataset.f] = ["qty", "price"].includes(el.dataset.f) ? Math.max(0, Math.round(Number(el.value.replace(/[^\d.]/g, "")) || 0)) : el.value; draw(); };
        $("#noItems").onclick = e => { const r = e.target.closest("[data-rm]"); if (r) { NO.items.splice(+r.dataset.rm, 1); draw(); } };
        $("#noC", ft).onclick = AD.closeDrawer;
        const save = async paid => {
          const name = $("#no_n").value.trim(), phone = $("#no_p").value.trim();
          if (!NO.items.length) { $("#noE").textContent = "Add at least one piece."; return; }
          const sub = NO.items.reduce((t, i) => t + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
          let cid = $("#no_c").value || null; if (!cid && phone) { const c = AD.custByPhone(phone); if (c) cid = c.id; }
          try { const o = await NM.staffOrder({ name, phone, customer_id: cid, items: NO.items, subtotal: sub, channel: $("#no_ch").value, note: $("#no_note").value.trim(), status: "confirmed" }); S.orders.unshift(o); if (paid) await markPaid(o, sub); AD.closeDrawer(); toast(paid ? "Sale recorded" : "Order saved"); AD.refresh(); } catch (e) { fail(e); }
        };
        $("#noSave", ft).onclick = () => save(false); $("#noPaid", ft).onclick = () => save(true);
      });
  }

  /* =============== CUSTOMERS =============== */
  const CV = { q: "", f: "" };
  AD.register("customers", "Customers", async pane => { await AD.loadOps(["customers", "ledger", "orders", "bookings", "enquiries"]); S.loyalty = await NM.loyalty(); drawCustomers(pane); });
  function drawCustomers(pane) {
    const m = String(new Date().getMonth() + 1).padStart(2, "0"), C = S.customers;
    pane.innerHTML = `<div class="stats"><div class="stat"><b>${C.length}</b><span>Members</span></div><div class="stat"><b>${C.filter(c => c.marketing_whatsapp).length}</b><span>WhatsApp opt-in</span></div><div class="stat"><b>${C.filter(c => c.marketing_email).length}</b><span>Email opt-in</span></div><div class="stat"><b>${C.filter(c => c.birthday && c.birthday.slice(5, 7) === m).length}</b><span>Birthdays this month</span></div><div class="stat ${C.some(c => c.deletion_requested) ? "bad" : ""}"><b>${C.filter(c => c.deletion_requested).length}</b><span>Asked to delete</span></div></div>
      <div class="toolbar"><input type="search" id="cQ" placeholder="Search name, phone, email or town" value="${esc(CV.q)}"><select id="cF" aria-label="Filter"><option value="">All members</option><option value="wa" ${CV.f === "wa" ? "selected" : ""}>WhatsApp opt-in</option><option value="em" ${CV.f === "em" ? "selected" : ""}>Email opt-in</option><option value="bd" ${CV.f === "bd" ? "selected" : ""}>Birthday this month</option><option value="del" ${CV.f === "del" ? "selected" : ""}>Asked to delete</option></select><button class="btn ghost" id="cCsv">Export CSV</button></div>
      <p class="hint" style="margin:-4px 0 12px">Customers create accounts on the website. Only message people who opted in. To delete an account, remove the user in Supabase under Authentication › Users.</p>
      <div class="card" id="cList"></div>`;
    const filt = () => { const q = CV.q.toLowerCase(); return C.filter(c => (!q || [c.full_name, c.phone, c.email, c.town].join(" ").toLowerCase().includes(q)) && (CV.f !== "wa" || c.marketing_whatsapp) && (CV.f !== "em" || c.marketing_email) && (CV.f !== "bd" || (c.birthday && c.birthday.slice(5, 7) === m)) && (CV.f !== "del" || c.deletion_requested)); };
    const list = () => { const L = filt(); $("#cList").innerHTML = L.length ? L.map(c => { const s = NM.summary(S.ledger.filter(r => r.customer_id === c.id), S.loyalty); return `<div class="li" data-c="${c.id}" style="cursor:pointer"><div><h3>${esc(c.full_name || "No name")} <span class="tag brass">${esc(s.tier.name)}</span>${c.deletion_requested ? ` <span class="tag bad">Delete requested</span>` : ""}</h3><div class="sub">${esc(c.phone)} · ${esc(c.email)}${c.town ? " · " + esc(c.town) : ""}</div><div class="sub">Joined ${dmy(c.created_at)} · ${s.balance} points</div></div><div class="acts"><button class="btn sm ghost">Open</button></div></div>`; }).join("") : `<div class="empty">${C.length ? "No members match." : "No members yet. Customers join from the Sign in page on the website."}</div>`; };
    list();
    $("#cQ").oninput = e => { CV.q = e.target.value; list(); }; $("#cF").onchange = e => { CV.f = e.target.value; list(); };
    $("#cList").onclick = e => { const r = e.target.closest("[data-c]"); if (r) openCustomer(r.dataset.c); };
    $("#cCsv").onclick = () => {
      const L = filt(), cols = ["full_name", "phone", "email", "birthday", "town", "occupation", "marketing_whatsapp", "marketing_email", "created_at"];
      const csv = [cols.concat(["tier", "points", "jacket", "shirt", "waist"]).join(",")].concat(L.map(c => { const s = NM.summary(S.ledger.filter(r => r.customer_id === c.id), S.loyalty); return cols.map(k => c[k]).concat([s.tier.name, s.balance, (c.sizes || {}).jacket, (c.sizes || {}).shirt, (c.sizes || {}).waist]).map(v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(","); })).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `neoman-customers-${AD.todayKey()}.csv`; a.click(); toast(`Exported ${L.length} members`);
    };
  }
  const SZ = [["jacket", "Jacket"], ["shirt", "Shirt collar"], ["casual", "Casual tops"], ["waist", "Trouser waist"], ["leg", "Leg length"], ["shoe", "Shoe"]];
  const MS = [["chest", "Chest"], ["waist", "Waist"], ["seat", "Seat"], ["collar", "Collar"], ["sleeve", "Sleeve"], ["inseam", "Inside leg"]];
  async function openCustomer(id) {
    const c = AD.custById(id); if (!c) return;
    const led = S.ledger.filter(r => r.customer_id === id), s = NM.summary(led, S.loyalty), note = await NM.note(id).catch(() => "");
    const bk = S.bookings.filter(b => b.customer_id === id || AD.telIntl(b.phone) === AD.telIntl(c.phone)), od = S.orders.filter(o => o.customer_id === id), qs = S.enquiries.filter(q => q.customer_id === id);
    AD.openDrawer(c.full_name || "Customer", `<div class="stats"><div class="stat ok"><b>${s.balance}</b><span>Points · ${esc(s.tier.name)}</span></div><div class="stat"><b>${od.filter(o => o.status === "paid").length}</b><span>Purchases</span></div><div class="stat"><b>${bk.length}</b><span>Bookings</span></div></div>
      <div class="g2"><div><div class="lbl">Contact</div><p>${esc(c.phone)}<br>${esc(c.email)}</p></div><div><div class="lbl">Details</div><p>${c.birthday ? "Birthday " + new Date(c.birthday + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" }) + "<br>" : ""}${c.town ? esc(c.town) + "<br>" : ""}${c.occupation ? esc(c.occupation) + "<br>" : ""}${c.heard_from ? "Heard via " + esc(c.heard_from) : ""}</p></div></div>
      <p class="sub">Joined ${dmy(c.created_at)} · WhatsApp offers: ${c.marketing_whatsapp ? "yes" : "no"} · Email: ${c.marketing_email ? "yes" : "no"}${c.consent_at ? " · Privacy consent " + dmy(c.consent_at) : ""}</p>
      ${c.phone ? `<div><a class="btn sm" target="_blank" rel="noopener" href="${wa(c.phone, `Hello ${(c.full_name || "").split(" ")[0]}, this is Neoman. `)}">Message on WhatsApp</a></div>` : ""}
      <div class="sec"><h3>Sizes and measurements</h3><div class="g3">${SZ.map(([k, l]) => `<div class="f"><label>${l}</label><input data-sz="${k}" value="${esc((c.sizes || {})[k] || "")}"></div>`).join("")}</div>
        <div class="g3">${MS.map(([k, l]) => `<div class="f"><label>${l} (cm)</label><input data-ms="${k}" inputmode="decimal" value="${esc((c.measurements || {})[k] || "")}"></div>`).join("")}</div>
        <div class="f"><label for="cu_fit">Preferred fit</label><input id="cu_fit" value="${esc(c.fit_preference || "")}"></div><button class="btn sm ghost" id="cuSz" style="align-self:flex-start">Save sizes</button></div>
      <div class="sec"><h3>Style notes (staff only)</h3><textarea id="cuNote" class="inp" rows="4" placeholder="Preferences, past alterations, occasions coming up…">${esc(note)}</textarea><button class="btn sm ghost" id="cuNoteS" style="align-self:flex-start">Save notes</button></div>
      <div class="sec"><h3>Points</h3><div class="g3" style="align-items:end"><div class="f"><label for="pt_n">Points</label><input id="pt_n" inputmode="numeric" placeholder="e.g. 200"></div><div class="f"><label for="pt_r">Why</label><input id="pt_r" placeholder="e.g. Redeemed on order"></div><span style="display:flex;gap:6px"><button class="btn sm ghost" id="ptAdd">Add</button><button class="btn sm ghost" id="ptUse">Use</button></span></div>
        <div class="tw"><table><tbody>${led.map(r => `<tr><td>${dmy(r.created_at)}</td><td>${esc(r.note || r.reason)}</td><td class="num" style="text-align:right">${r.points > 0 ? "+" : ""}${r.points}</td></tr>`).join("") || `<tr><td class="sub">No points yet</td></tr>`}</tbody></table></div></div>
      <div class="sec"><h3>History</h3><div class="tw"><table><tbody>${[...bk.map(b => [b.day, `${b.kind === "consult" ? sessName(b.session) : "Fitting"} · ${b.slot} · ${b.status}`]), ...od.map(o => [String(o.created_at).slice(0, 10), `Order ${o.ref} · ${KES(o.amount_paid != null ? o.amount_paid : o.subtotal)} · ${o.status}`]), ...qs.map(q => [String(q.created_at).slice(0, 10), `Enquiry ${q.ref} · ${q.status}`])].sort((a, b) => b[0].localeCompare(a[0])).map(([d, t]) => `<tr><td>${dmy(d)}</td><td>${esc(t)}</td></tr>`).join("") || `<tr><td class="sub">Nothing yet</td></tr>`}</tbody></table></div></div>`,
      `<span class="sp"></span><button class="btn ghost" id="cuClose">Close</button>`, (bd, ft) => {
        $("#cuClose", ft).onclick = AD.closeDrawer;
        $("#cuSz").onclick = async () => { const sizes = {}, measurements = {}; $$("[data-sz]", bd).forEach(i => { if (i.value.trim()) sizes[i.dataset.sz] = i.value.trim(); }); $$("[data-ms]", bd).forEach(i => { if (i.value.trim()) measurements[i.dataset.ms] = i.value.trim(); }); try { await NM.updateCustomer(id, { sizes, measurements, fit_preference: $("#cu_fit").value.trim() }); Object.assign(c, { sizes, measurements, fit_preference: $("#cu_fit").value.trim() }); toast("Sizes saved"); } catch (e) { fail(e); } };
        $("#cuNoteS").onclick = async () => { try { await NM.saveNote(id, $("#cuNote").value); toast("Notes saved"); } catch (e) { fail(e); } };
        const pts = async sign => { const n = Math.round(Number($("#pt_n").value) || 0); if (n <= 0) { toast("Enter a number of points"); return; } if (sign < 0 && n > s.balance) { toast(`They only have ${s.balance} points`); return; } try { await NM.addPoints(id, sign * n, sign > 0 ? "adjust" : "redeem", $("#pt_r").value.trim() || (sign > 0 ? "Added by staff" : "Redeemed")); S.ledger = await NM.ledger(); toast("Points updated"); openCustomer(id); } catch (e) { fail(e); } };
        $("#ptAdd").onclick = () => pts(1); $("#ptUse").onclick = () => pts(-1);
      });
  }

  /* =============== REWARDS =============== */
  AD.register("rewards", "Rewards", async pane => {
    const L = clone(await NM.loyalty());
    const draw = () => {
      pane.innerHTML = `<div class="card pad stack" style="max-width:760px"><div><h2 style="font-size:24px">Rewards programme</h2><p class="hint">Members earn points when a sale is marked paid in Orders. Tiers are based on points earned to date.</p></div>
        <div class="g2"><div class="f"><label for="rw_n">Programme name</label><input id="rw_n" value="${esc(L.programme)}"></div><div class="f"><label for="rw_w">Welcome points</label><input id="rw_w" inputmode="numeric" value="${L.welcome_points}"></div>
          <div class="f"><label for="rw_k">KES spent for 1 point</label><input id="rw_k" inputmode="numeric" value="${L.kes_per_point}"></div><div class="f"><label for="rw_v">Value of 1 point (KES)</label><input id="rw_v" inputmode="decimal" value="${L.point_value_kes}"></div></div>
        <div class="sec"><h3>Tiers</h3>${L.tiers.map((t, i) => `<div class="g4" style="align-items:end" data-t="${i}"><div class="f"><label>Name</label><input data-k="name" value="${esc(t.name)}"></div><div class="f"><label>From points earned</label><input data-k="min" inputmode="numeric" value="${t.min}"></div><div class="f"><label>Points multiplier</label><input data-k="multiplier" inputmode="decimal" value="${t.multiplier}"></div><button class="btn sm ghost" data-rt="${i}" ${L.tiers.length < 2 ? "disabled" : ""}>Remove</button></div>`).join("")}
          <button class="btn sm ghost" id="rwT" style="align-self:flex-start">+ Add tier</button></div>
        <p class="hint">Example: a ${KES(48500)} suit earns ${Math.floor(48500 / (Number(L.kes_per_point) || 100))} points at the first tier.</p>
        <div><button class="btn brass" id="rwS">Save rewards</button></div></div>`;
    };
    const read = () => { L.programme = $("#rw_n").value.trim() || "Neoman Circle"; L.welcome_points = Math.max(0, parseInt($("#rw_w").value, 10) || 0); L.kes_per_point = Math.max(1, parseInt($("#rw_k").value, 10) || 100); L.point_value_kes = Math.max(0, Number($("#rw_v").value) || 0); L.tiers = $$("[data-t]", pane).map(r => ({ name: $('[data-k="name"]', r).value.trim(), min: Math.max(0, parseInt($('[data-k="min"]', r).value, 10) || 0), multiplier: Math.max(1, Number($('[data-k="multiplier"]', r).value) || 1) })); };
    draw();
    pane.onclick = async e => { const t = e.target.closest("button"); if (!t) return; if (t.id === "rwT") { read(); L.tiers.push({ name: "", min: 0, multiplier: 1 }); draw(); } if (t.dataset.rt) { read(); L.tiers.splice(+t.dataset.rt, 1); draw(); } if (t.id === "rwS") { read(); if (L.tiers.some(x => !x.name)) { toast("Name every tier"); return; } L.tiers.sort((a, b) => a.min - b.min); L.tiers[0].min = 0; try { await AD.saveKv("loyalty", L); toast("Rewards saved"); draw(); } catch (er) { fail(er); } } };
  });
  AD.openCustomer = openCustomer; AD.openNewOrder = openNewOrder;
})();
