/* =====================================================================
   NEOMAN SAMPLE ART — illustrated product and campaign imagery.
   Placeholder art only. Replace with photography via PRODUCTS[].images
   or the SCENE_IMAGES map below.
   ===================================================================== */

// Optional: real photographs for campaign scenes, e.g. { hero: "img/hero.jpg" }
const SCENE_IMAGES = {};

const Art = (() => {
  let uidN = 0;
  const uid = () => "a" + (++uidN).toString(36);

  // ---------- colour helpers ----------
  const hexToRgb = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const rgbToHex = c => "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(A.map((v, i) => v + (B[i] - v) * t)); };
  const shade = (h, t) => t < 0 ? mix(h, "#000000", -t) : mix(h, "#ffffff", t);
  const lum = h => { const [r, g, b] = hexToRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const mirror = pts => pts.map(([x, y]) => [600 - x, y]);
  const poly = pts => pts.map(p => p.join(",")).join(" ");

  // ---------- fabric patterns ----------
  function fabric(id, c, scale = 1) {
    const base = c.hex, line = c.line || shade(base, lum(base) > .6 ? -.12 : .14);
    const t = scale !== 1 ? ` patternTransform="scale(${scale})"` : "";
    const P = (w, h, inner) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${t}><rect width="${w}" height="${h}" fill="${base}"/>${inner}</pattern>`;
    const noise = `<rect x="1" y="2" width="1" height="1" fill="${shade(base, -.08)}"/><rect x="4" y="5" width="1" height="1" fill="${shade(base, .06)}"/>`;
    switch (c.pattern) {
      case "pinstripe": return P(14, 7, `<rect x="0" width=".9" height="7" fill="${line}" opacity=".85"/>${noise}`);
      case "windowpane": return P(44, 44, `<rect width="44" height="1" fill="${line}" opacity=".7"/><rect width="1" height="44" fill="${line}" opacity=".7"/>${noise}`);
      case "herringbone": return P(12, 12, `<path d="M0 0l6 6M6 6l6-6M0 6l6 6M6 12l6-6" stroke="${line}" stroke-width="1.6" fill="none" opacity=".9"/>`);
      case "stripe": return P(9, 9, `<rect x="0" width="3.2" height="9" fill="${line}"/>`);
      case "check": return P(12, 12, `<rect width="12" height="4" fill="${line}" opacity=".45"/><rect width="4" height="12" fill="${line}" opacity=".45"/>`);
      case "oxford": return P(4, 4, `<rect width="2" height="2" fill="${shade(base, .22)}" opacity=".7"/><rect x="2" y="2" width="2" height="2" fill="${shade(base, -.06)}" opacity=".6"/>`);
      case "twill": return P(6, 6, `<path d="M0 6L6 0M-1 1L1 -1M5 7L7 5" stroke="${line}" stroke-width="1.2" opacity=".9"/>`);
      case "denim": return P(5, 5, `<path d="M0 5L5 0M-1 1L1 -1M4 6L6 4" stroke="${line}" stroke-width="1.3" opacity=".9"/><rect x="2" y="1" width="1" height="1" fill="${shade(base, .25)}" opacity=".5"/>`);
      case "knit": return P(7, 8, `<path d="M1 0v8M4.5 0v8" stroke="${shade(base, -.1)}" stroke-width="1" opacity=".7"/><path d="M0 4h7" stroke="${shade(base, .08)}" stroke-width=".6" opacity=".5"/>`);
      default: return P(6, 6, noise);
    }
  }

  // shared lighting overlay for garments (left key light)
  function lightDefs(id) {
    return `<linearGradient id="${id}L" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".32" stop-color="#fff" stop-opacity=".07"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
    <linearGradient id="${id}V" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>`;
  }

  // dress-form neck and stand (wood + brass)
  function form(id, withStand = true) {
    return `<defs><linearGradient id="${id}W" x1="0" x2="1"><stop offset="0" stop-color="#2a1f19"/><stop offset=".45" stop-color="#6b4f3c"/><stop offset="1" stop-color="#2a1f19"/></linearGradient>
      <linearGradient id="${id}B" x1="0" x2="1"><stop offset="0" stop-color="#6e5a36"/><stop offset=".5" stop-color="#c9ab73"/><stop offset="1" stop-color="#6e5a36"/></linearGradient></defs>
      ${withStand ? `<rect x="295" y="590" width="10" height="120" fill="url(#${id}B)"/><ellipse cx="300" cy="712" rx="62" ry="9" fill="#2a1f19"/><ellipse cx="300" cy="709" rx="58" ry="6" fill="url(#${id}W)"/>` : ""}
      <rect x="276" y="52" width="48" height="76" fill="url(#${id}W)"/>
      <ellipse cx="300" cy="52" rx="24" ry="7" fill="#7c5f49"/>
      <rect x="296" y="36" width="8" height="16" fill="url(#${id}B)"/><circle cx="300" cy="34" r="6" fill="url(#${id}B)"/>`;
  }

  const JACKET = "M268,118 C240,124 190,134 160,150 C140,162 136,190 134,230 L124,540 L172,550 L186,330 L192,330 L206,420 L196,602 Q250,612 300,606 Q350,612 404,602 L394,420 L408,330 L414,330 L428,550 L476,540 L466,230 C464,190 460,162 440,150 C410,134 360,124 332,118 Z";
  const SHIRT_L = "M268,116 C242,122 196,134 168,150 C150,162 146,190 144,230 L134,548 L176,554 L192,330 L198,330 L210,420 L204,598 Q300,616 396,598 L390,420 L402,330 L408,330 L424,554 L466,548 L456,230 C454,190 450,162 432,150 C404,134 358,122 332,116 Z";
  const SHIRT_S = "M268,116 C242,122 196,134 168,150 L130,304 L178,320 L200,252 L210,420 L204,598 Q300,612 396,598 L390,420 L400,252 L422,320 L470,304 L432,150 C404,134 358,122 332,116 Z";
  const SLEEVE_L = "M160,150 C140,162 136,190 134,230 L124,540 L172,550 L190,320 C186,240 176,190 160,150Z";

  // ---------- garments (600 x 750 space) ----------
  function suit(o, c, id) {
    const f = `url(#${id}F)`, dark = shade(c.hex, -.35);
    const lapL = o.peak
      ? [[282, 122], [300, 392], [238, 238], [212, 186], [244, 198], [262, 126], [276, 116]]
      : [[282, 122], [300, 388], [240, 240], [222, 206], [238, 201], [233, 189], [262, 126], [276, 116]];
    const lapFill = o.satin ? shade(c.hex, .12) : f;
    const shirtHex = o.shirt || "#f7f6f2", shirt = o.shirtFill || shirtHex;
    let v = `<polygon points="280,118 320,118 300,392" fill="${shirt}"/>`;
    if (o.waistcoat) {
      v = `<polygon points="279,118 321,118 300,392" fill="${f}"/><polygon points="279,118 321,118 300,392" fill="#000" opacity=".12"/>
        <polygon points="284,118 316,118 300,236" fill="${shirt}"/>
        ${[258, 296, 334].map(y => `<circle cx="300" cy="${y}" r="3.2" fill="${shade(c.hex, -.5)}"/>`).join("")}`;
    }
    let neck = "";
    if (!o.noTie) {
      neck = o.bow
        ? `<path d="M300,150 L278,140 L278,162 Z M300,150 L322,140 L322,162 Z" fill="${o.tie}"/><rect x="295" y="144" width="10" height="13" rx="2" fill="${shade(o.tie, .12)}"/>`
        : `<polygon points="292,146 308,146 305,166 295,166" fill="${shade(o.tie, .1)}"/><polygon points="295,166 305,166 ${o.waistcoat ? "306,236 294,236" : "311,360 300,380 289,360"}" fill="${o.tie}"/><polygon points="295,166 300,166 ${o.waistcoat ? "300,236 294,236" : "300,380 289,360"}" fill="#fff" opacity=".08"/>`;
    } else {
      neck = o.collarless ? `<path d="M280,118 Q300,150 320,118" fill="none" stroke="${shade(shirtHex, -.25)}" stroke-width="3"/>` : `<path d="M286,122 L300,160 L314,122" fill="none" stroke="${shade(shirtHex, -.18)}" stroke-width="2"/>`;
    }
    const collarTips = o.collarless ? "" : `<polygon points="276,118 300,146 290,160 270,128" fill="${shirt}"/><polygon points="324,118 300,146 310,160 330,128" fill="${shirt}"/><polygon points="276,118 300,146 290,160 270,128" fill="#000" opacity=".06"/>`;
    const buttons = o.peak ? [418] : [404, 458];
    const square = o.square ? `<polygon points="346,256 362,240 372,252 384,238 390,256" fill="#f4f1ea"/>` : "";
    return `
      <path d="${JACKET}" fill="${f}"/>
      <path d="${SLEEVE_L}" fill="#000" opacity=".16"/>
      <path d="${SLEEVE_L}" fill="#000" opacity=".16" transform="translate(600,0) scale(-1,1)"/>
      ${v}${neck}${collarTips}
      <polygon points="${poly(lapL)}" fill="${lapFill}"/><polygon points="${poly(lapL)}" fill="#fff" opacity="${o.satin ? .06 : .05}"/>
      <polygon points="${poly(mirror(lapL))}" fill="${lapFill}"/><polygon points="${poly(mirror(lapL))}" fill="#000" opacity=".1"/>
      <path d="M282,122 L300,${o.peak ? 392 : 388}" stroke="${dark}" stroke-width="1.4" opacity=".6"/>
      <path d="M318,122 L300,${o.peak ? 392 : 388}" stroke="${dark}" stroke-width="1.4" opacity=".6"/>
      <path d="M300,${o.peak ? 392 : 388} L300,560 Q292,590 262,606 M300,560 Q308,590 338,606" stroke="${dark}" stroke-width="1.6" fill="none" opacity=".8"/>
      <path d="M300,560 Q290,590 262,606 L338,606 Q310,590 300,560Z" fill="${shade(c.hex, -.45)}"/>
      <path d="M196,452 L268,450 L268,470 L196,472Z" fill="${f}" stroke="${dark}" stroke-width="1.2" opacity=".95"/>
      <path d="M332,450 L404,452 L404,472 L332,470Z" fill="${f}" stroke="${dark}" stroke-width="1.2" opacity=".95"/>
      <path d="M340,262 L392,256 L392,264 L340,270Z" fill="${dark}" opacity=".55"/>${square}
      <path d="M190,320 C186,240 176,190 160,150 M410,320 C414,240 424,190 440,150" stroke="${dark}" stroke-width="1.2" fill="none" opacity=".5"/>
      ${o.noCuff ? "" : `<path d="M124,540 L172,550 M476,540 L428,550" stroke="${shirt}" stroke-width="6" opacity=".95"/>`}
      ${[0, 1, 2, 3].map(i => `<circle cx="${148 + i * 5}" cy="${520 - i * 1}" r="2.2" fill="${dark}"/><circle cx="${452 - i * 5}" cy="${520 - i * 1}" r="2.2" fill="${dark}"/>`).join("")}
      ${buttons.map(y => `<circle cx="300" cy="${y}" r="6.5" fill="${shade(c.hex, -.55)}"/><circle cx="299" cy="${y - 1.5}" r="2" fill="#fff" opacity=".12"/>`).join("")}
      <path d="${JACKET}" fill="url(#${id}L)"/><path d="${JACKET}" fill="url(#${id}V)"/>`;
  }

  function collar(type, f, line) {
    if (type === "cutaway") return `<polygon points="268,114 299,144 252,160 246,132" fill="${f}"/><polygon points="332,114 301,144 348,160 354,132" fill="${f}"/>`;
    if (type === "point") return `<polygon points="268,114 299,146 272,184 252,140" fill="${f}"/><polygon points="332,114 301,146 328,184 348,140" fill="${f}"/>`;
    const tipL = type === "buttondown" ? `<circle cx="266" cy="166" r="2.6" fill="${line}"/><circle cx="334" cy="166" r="2.6" fill="${line}"/>` : "";
    return `<polygon points="268,114 299,144 262,174 250,138" fill="${f}"/><polygon points="332,114 301,144 338,174 350,138" fill="${f}"/>${tipL}`;
  }

  function shirt(o, c, id, kind) {
    const f = `url(#${id}F)`, line = shade(c.hex, lum(c.hex) > .6 ? -.25 : -.4);
    const short = kind === "polo" || kind === "camp";
    const body = short ? SHIRT_S : SHIRT_L;
    let top = "", extra = "";
    if (kind === "polo") {
      top = `<path d="M262,112 Q300,132 338,112 L346,150 Q300,170 254,150Z" fill="${f}"/><path d="M262,112 Q300,132 338,112 L346,150 Q300,170 254,150Z" fill="#000" opacity=".08"/>
        <path d="M268,114 L300,150 L272,176 L250,146Z M332,114 L300,150 L328,176 L350,146Z" fill="${f}"/>
        <rect x="292" y="150" width="16" height="84" fill="${f}" stroke="${line}" stroke-width="1" opacity=".95"/>
        ${[166, 192, 218].map(y => `<circle cx="300" cy="${y}" r="3.2" fill="${shade(c.hex, .25)}"/>`).join("")}
        <path d="M206,580 Q300,596 394,580 L396,600 Q300,616 204,600Z" fill="#000" opacity=".1"/>
        <path d="M130,304 L178,320 L174,334 L126,318Z M470,304 L422,320 L426,334 L474,318Z" fill="#000" opacity=".12"/>`;
    } else if (kind === "camp") {
      const L = [[280, 116], [300, 240], [256, 178], [252, 132], [266, 118]];
      top = `<polygon points="276,112 324,112 300,240" fill="${shade(c.hex, -.3)}"/>
        <polygon points="${poly(L)}" fill="${f}"/><polygon points="${poly(mirror(L))}" fill="${f}"/><polygon points="${poly(mirror(L))}" fill="#000" opacity=".1"/>
        <path d="M300,240 L300,600" stroke="${line}" stroke-width="1.2"/>${[290, 360, 430, 500, 570].map(y => `<circle cx="306" cy="${y}" r="3" fill="${shade(c.hex, .2)}"/>`).join("")}`;
    } else {
      const ctype = kind === "overshirt" || kind === "trucker" ? "point" : (o.collar || "spread");
      top = `<path d="M266,108 Q300,122 334,108 L336,124 Q300,140 264,124Z" fill="${f}"/><path d="M266,108 Q300,122 334,108 L336,124 Q300,140 264,124Z" fill="#000" opacity=".1"/>
        ${collar(ctype, f, line)}
        <path d="M268,114 L299,144 M332,114 L301,144" stroke="${line}" stroke-width="1" opacity=".6"/>
        <rect x="291" y="142" width="18" height="458" fill="${f}" stroke="${line}" stroke-width="1" opacity=".98"/>
        ${[176, 236, 296, 356, 416, 476, 536].map(y => `<circle cx="300" cy="${y}" r="${kind === "trucker" ? 4.5 : 3.2}" fill="${kind === "trucker" ? "#a5824a" : shade(c.hex, lum(c.hex) > .6 ? -.12 : .3)}"/>`).join("")}`;
      const cuffH = o.double ? 34 : 24;
      if (!short) extra += `<path d="M134,${548 - cuffH} L176,${554 - cuffH} L176,554 L134,548Z M466,${548 - cuffH} L424,${554 - cuffH} L424,554 L466,548Z" fill="#000" opacity=".08"/><path d="M134,${548 - cuffH} L176,${554 - cuffH} M466,${548 - cuffH} L424,${554 - cuffH}" stroke="${line}" stroke-width="1" opacity=".6"/>`;
      if (o.double) extra += `<circle cx="155" cy="535" r="4" fill="#b9975b"/><circle cx="445" cy="535" r="4" fill="#b9975b"/>`;
      if (kind === "overshirt" || kind === "trucker") {
        const pk = (x) => `<path d="M${x},228 h58 v58 h-58Z" fill="${f}" stroke="${line}" stroke-width="1.4"/><path d="M${x - 2},222 h62 v20 l-31,10 l-31,-10Z" fill="${f}" stroke="${line}" stroke-width="1.4"/><circle cx="${x + 29}" cy="246" r="3.5" fill="${kind === "trucker" ? "#a5824a" : line}"/>`;
        extra += pk(214) + pk(328);
      }
      if (kind === "trucker") {
        const st = "#c98a3a";
        extra += `<path d="M168,196 Q300,214 432,196" stroke="${st}" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>
          <path d="M204,548 Q300,560 396,548 L396,600 Q300,614 204,600Z" fill="#000" opacity=".1"/><path d="M204,552 Q300,564 396,552" stroke="${st}" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>
          <path d="M240,300 L240,548 M360,300 L360,548" stroke="${st}" stroke-width="1.2" stroke-dasharray="4 3" opacity=".9"/>`;
      }
      if (kind === "knit") {
        top = `<path d="M262,112 Q300,154 338,112 L346,122 Q300,172 254,122Z" fill="${f}"/><path d="M262,112 Q300,154 338,112 L346,122 Q300,172 254,122Z" fill="#000" opacity=".14"/>`;
        extra = `<path d="M206,570 Q300,586 394,570 L396,600 Q300,616 204,600Z" fill="#000" opacity=".12"/><path d="M134,522 L176,528 L176,554 L134,548Z M466,522 L424,528 L424,554 L466,548Z" fill="#000" opacity=".12"/>`;
      }
    }
    return `<path d="${body}" fill="${f}"/>
      <path d="${short ? "M168,150 L130,304 L178,320 L200,252 C196,210 186,176 168,150Z" : "M168,150 C150,162 146,190 144,230 L134,548 L176,554 L192,330 C188,250 182,190 168,150Z"}" fill="#000" opacity=".1"/>
      <path d="${short ? "M168,150 L130,304 L178,320 L200,252 C196,210 186,176 168,150Z" : "M168,150 C150,162 146,190 144,230 L134,548 L176,554 L192,330 C188,250 182,190 168,150Z"}" fill="#000" opacity=".12" transform="translate(600,0) scale(-1,1)"/>
      ${top}${extra}
      <path d="${body}" fill="url(#${id}L)"/><path d="${body}" fill="url(#${id}V)"/>`;
  }

  function trousers(o, c, id, jeans) {
    const f = `url(#${id}F)`, line = shade(c.hex, -.35);
    const shape = "M200,92 L400,92 L420,240 L398,700 L314,700 L300,330 L286,700 L202,700 L180,240 Z";
    const st = jeans ? (lum(c.hex) > .6 ? "#b59b6e" : "#c98a3a") : line;
    let d = `<path d="${shape}" fill="${f}"/>`;
    if (jeans) d += `<defs><radialGradient id="${id}fd" cx=".5" cy=".4" r=".5"><stop offset="0" stop-color="#fff" stop-opacity="${o.fade ? .22 : .08}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="244" cy="360" rx="44" ry="120" fill="url(#${id}fd)"/><ellipse cx="356" cy="360" rx="44" ry="120" fill="url(#${id}fd)"/>`;
    d += o.drawcord
      ? `<rect x="198" y="88" width="204" height="34" fill="${f}"/><path d="${[...Array(18)].map((_, i) => `M${206 + i * 11},90 v30`).join(" ")}" stroke="#000" stroke-width="1.2" opacity=".14"/><path d="M296,112 q-10,40 -18,70 M304,112 q10,40 18,70" stroke="${shade(c.hex, lum(c.hex) > .5 ? -.4 : .5)}" stroke-width="3" fill="none"/>`
      : `<rect x="198" y="88" width="204" height="26" fill="${f}"/><rect x="198" y="88" width="204" height="26" fill="#000" opacity=".1"/>
        ${[214, 252, 348, 386].map(x => `<rect x="${x}" y="84" width="8" height="34" fill="${f}" stroke="${line}" stroke-width=".8"/>`).join("")}
        <circle cx="300" cy="101" r="5" fill="${jeans ? "#a5824a" : shade(c.hex, -.45)}"/>
        <path d="M300,114 L300,290 M300,114 L320,114 L320,272 Q318,292 300,296" stroke="${st}" stroke-width="1.5" fill="none" ${jeans ? 'stroke-dasharray="4 3"' : ""}/>`;
    if (jeans) d += `<path d="M206,118 Q246,124 256,176 M394,118 Q354,124 344,176" stroke="${st}" stroke-width="1.6" fill="none" stroke-dasharray="4 3"/><path d="M362,124 h22 v22 h-22Z" fill="none" stroke="${st}" stroke-width="1.2" stroke-dasharray="3 2"/><circle cx="256" cy="176" r="3" fill="#a5824a"/><circle cx="344" cy="176" r="3" fill="#a5824a"/>
      <path d="M202,688 L286,688 M314,688 L398,688" stroke="${st}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    else if (!o.drawcord) d += `<path d="M212,116 L238,200 M388,116 L362,200" stroke="${line}" stroke-width="1.6"/>`;
    if (o.pleats) d += `<path d="M258,114 l3,46 M342,114 l-3,46" stroke="${line}" stroke-width="1.4"/>`;
    if (!jeans) d += `<path d="M244,140 L244,700 M356,140 L356,700" stroke="#fff" stroke-width="1.5" opacity=".12"/>`;
    d += `<path d="M300,330 L286,700 L202,700 L180,240 L200,92 L300,92Z" fill="#fff" opacity=".04"/><path d="M300,330 L314,700 L398,700 L420,240 L400,92 L300,92Z" fill="#000" opacity=".12"/>
      <path d="${shape}" fill="none" stroke="${line}" stroke-width="1" opacity=".4"/>`;
    return d;
  }

  // ---------- garment dispatcher ----------
  function garment(p, colour) {
    const id = uid(), k = p.art.kind;
    const defs = `<defs>${fabric(id + "F", colour)}${lightDefs(id)}</defs>`;
    if (k === "suit") return defs + form(id) + suit(p.art, colour, id);
    if (k === "trousers") return defs + trousers(p.art, colour, id, false);
    if (k === "jeans") return defs + trousers(p.art, colour, id, true);
    return defs + form(id) + shirt(p.art, colour, id, k === "shirt" ? "shirt" : k);
  }

  function studio(id, dark) {
    return dark
      ? `<defs><radialGradient id="${id}bg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#4a3a31"/><stop offset="1" stop-color="#1e1814"/></radialGradient></defs><rect width="600" height="750" fill="url(#${id}bg)"/><ellipse cx="300" cy="712" rx="170" ry="16" fill="#000" opacity=".35"/>`
      : `<defs><radialGradient id="${id}bg" cx=".5" cy=".38" r=".85"><stop offset="0" stop-color="#ece6dc"/><stop offset="1" stop-color="#d3cabd"/></radialGradient></defs><rect width="600" height="750" fill="url(#${id}bg)"/><ellipse cx="300" cy="714" rx="170" ry="16" fill="#3c2f27" opacity=".14"/>`;
  }

  // views: front | detail | cuff | fabric
  const VIEWS = {
    front: "0 0 600 750",
    detail: { suit: "190 90 220 275", shirt: "205 85 190 238", flat: "180 70 240 300" },
    cuff: { suit: "88 410 160 200", shirt: "96 420 150 188", flat: "260 520 160 200" }
  };

  function product(p, colour, view = "front", label) {
    const id = uid();
    const k = p.art.kind;
    const group = ["trousers", "jeans"].includes(k) ? "flat" : (k === "suit" ? "suit" : "shirt");
    const alt = label || `${p.name} in ${colour.name}`;
    if (view === "fabric") {
      return `<svg viewBox="0 0 600 750" role="img" aria-label="${esc(alt)}, fabric close-up" preserveAspectRatio="xMidYMid slice"><defs>${fabric(id + "F", colour, 3.2)}<radialGradient id="${id}g" cx=".3" cy=".25" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>
        <rect width="600" height="750" fill="url(#${id}F)"/><rect width="600" height="750" fill="url(#${id}g)"/>
        <path d="M0,560 Q300,520 600,600" stroke="#000" stroke-opacity=".25" stroke-width="22" fill="none" filter="blur(6px)"/>
        <path d="M0,548 Q300,508 600,588" stroke="${shade(colour.hex, lum(colour.hex) > .55 ? -.3 : .35)}" stroke-width="1.6" stroke-dasharray="7 5" fill="none" opacity=".8"/></svg>`;
    }
    const vb = view === "front" ? VIEWS.front : VIEWS[view][group];
    return `<svg viewBox="${vb}" role="img" aria-label="${esc(alt)}${view !== "front" ? ", " + view + " view" : ""}" preserveAspectRatio="xMidYMid slice">${studio(id, false)}${garment(p, colour)}</svg>`;
  }

  // ---------- scenes ----------
  function placed(p, ci, x, y, s) {
    return `<g transform="translate(${x},${y}) scale(${s})">${garment(p, p.colours[ci])}</g>`;
  }
  // Campaign scenes use the starter pieces, so they keep working whatever the live catalogue holds.
  const SCENE_SEED = PRODUCTS.slice();
  const P = ref => SCENE_SEED.find(x => x.ref === ref);

  function arches(id, W, H, n, x0, gap, aw, top, lit) {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (aw + gap), r = aw / 2;
      s += `<path d="M${x},${H * .86} L${x},${top + r} A${r},${r} 0 0 1 ${x + aw},${top + r} L${x + aw},${H * .86}Z" fill="url(#${id}${lit ? "lit" : "nic"})"/>`;
      s += `<path d="M${x},${H * .86} L${x},${top + r} A${r},${r} 0 0 1 ${x + aw},${top + r} L${x + aw},${H * .86}" fill="none" stroke="#a58a5b" stroke-opacity=".55" stroke-width="2"/>`;
    }
    return s;
  }

  function folded(x, y, w, colour, id) {
    const h = w * .32, f = `url(#${id})`;
    return `<g transform="translate(${x},${y})"><rect width="${w}" height="${h}" rx="3" fill="${f}"/><rect width="${w}" height="${h}" rx="3" fill="#000" opacity=".08"/>
      <rect y="${h - 6}" width="${w}" height="6" fill="#000" opacity=".18"/>
      <polygon points="${w / 2 - 22},0 ${w / 2},${h * .55} ${w / 2 + 22},0" fill="${f}" stroke="#000" stroke-opacity=".2"/>
      <rect x="${w / 2 - 4}" y="${h * .45}" width="8" height="${h * .55}" fill="#000" opacity=".08"/></g>`;
  }

  const SCENES = {
    hero() {
      const id = uid(), W = 1600, H = 900;
      return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated campaign scene: a navy suit on a dress form beneath lit arches">
        <defs><linearGradient id="${id}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b211c"/><stop offset="1" stop-color="#3a2d26"/></linearGradient>
        <linearGradient id="${id}lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a679"/><stop offset=".55" stop-color="#8a6747"/><stop offset="1" stop-color="#4a372b"/></linearGradient>
        <linearGradient id="${id}nic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b3a2f"/><stop offset="1" stop-color="#2a201b"/></linearGradient>
        <linearGradient id="${id}fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1e18"/><stop offset="1" stop-color="#140f0c"/></linearGradient>
        <radialGradient id="${id}spot" cx=".68" cy=".42" r=".42"><stop offset="0" stop-color="#e9cfa2" stop-opacity=".28"/><stop offset="1" stop-color="#e9cfa2" stop-opacity="0"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#${id}wall)"/>
        ${arches(id, W, H, 4, 640, 70, 190, 120, true)}
        <rect y="${H * .86}" width="${W}" height="${H * .14}" fill="url(#${id}fl)"/>
        <rect y="${H * .86}" width="${W}" height="3" fill="#a58a5b" opacity=".6"/>
        ${[...Array(9)].map((_, i) => `<line x1="${i * 200}" y1="${H * .86}" x2="${i * 200 - 140}" y2="${H}" stroke="#000" stroke-opacity=".35"/>`).join("")}
        <rect width="${W}" height="${H}" fill="url(#${id}spot)"/>
        ${placed(P("NM-SU-104"), 0, 760, 165, .9)}
        ${placed(P("NM-SU-101"), 0, 1010, 110, 1.02)}
        <ellipse cx="1316" cy="845" rx="190" ry="12" fill="#000" opacity=".4"/>
      </svg>`;
    },
    campaign() {
      const id = uid(), W = 1200, H = 900;
      return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated scene: two suits on dress forms against timber panelling">
        <defs><linearGradient id="${id}t" x1="0" x2="1"><stop offset="0" stop-color="#4b372b"/><stop offset=".5" stop-color="#5e4535"/><stop offset="1" stop-color="#3b2b22"/></linearGradient>
        <radialGradient id="${id}s" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#f3ddb3" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#${id}t)"/>
        ${[...Array(24)].map((_, i) => `<rect x="${i * 50}" y="0" width="2" height="${H * .84}" fill="#000" opacity=".22"/><rect x="${i * 50 + 2}" y="0" width="1" height="${H * .84}" fill="#d9b88a" opacity=".08"/>`).join("")}
        <rect y="${H * .84}" width="${W}" height="${H * .16}" fill="#d6cfc4"/><rect y="${H * .84}" width="${W}" height="4" fill="#a58a5b"/>
        <rect width="${W}" height="${H}" fill="url(#${id}s)"/>
        ${placed(P("NM-SU-102"), 0, 240, 120, .98)}
        ${placed(P("NM-SU-106"), 0, 560, 120, .98)}
      </svg>`;
    },
    boutique() {
      const id = uid(), W = 1200, H = 900;
      const tile = `<pattern id="${id}az" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#efe9de"/><path d="M20 4 L36 20 L20 36 L4 20Z" fill="none" stroke="#a58a5b" stroke-width="1.4" opacity=".7"/><circle cx="20" cy="20" r="4" fill="#392d27" opacity=".55"/><path d="M0 0h40v40H0z" fill="none" stroke="#d6cfc4"/></pattern>
        <pattern id="${id}cal" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#e8e2d6"/><path d="M0 15 Q15 0 30 15 T60 15" stroke="#3a3330" stroke-width="5" fill="none" opacity=".75"/></pattern>`;
      const win = (x) => `<path d="M${x},780 L${x},500 A110,110 0 0 1 ${x + 220},500 L${x + 220},780Z" fill="url(#${id}glow)"/>
        <path d="M${x},780 L${x},500 A110,110 0 0 1 ${x + 220},500 L${x + 220},780Z" fill="none" stroke="#2c2420" stroke-width="10"/>
        <path d="M${x + 110},390 L${x + 110},470 M${x},560 h220" stroke="#2c2420" stroke-width="4"/>`;
      return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Concept illustration of a Neoman boutique facade inspired by a Lisbon storefront">
        <defs>${tile}<linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7cfd6"/><stop offset="1" stop-color="#e9e1d2"/></linearGradient>
        <radialGradient id="${id}glow" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#f6dcaa"/><stop offset="1" stop-color="#b98a52"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#${id}sky)"/>
        <rect x="80" y="60" width="1040" height="760" fill="url(#${id}az)"/>
        <rect x="80" y="60" width="1040" height="40" fill="#d6cfc4"/><rect x="60" y="96" width="1080" height="10" fill="#a58a5b"/>
        ${[0, 1, 2, 3].map(i => `<rect x="${170 + i * 240}" y="140" width="120" height="150" fill="#2c2420"/><rect x="${176 + i * 240}" y="146" width="108" height="138" fill="#6f7b84"/><path d="M${150 + i * 240},300 h160" stroke="#2c2420" stroke-width="6"/>${[...Array(8)].map((_, j) => `<rect x="${154 + i * 240 + j * 20}" y="288" width="3" height="28" fill="#2c2420"/>`).join("")}`).join("")}
        <rect x="80" y="318" width="1040" height="52" fill="#392d27"/>
        <text x="600" y="353" text-anchor="middle" font-family="Jost, Arial, sans-serif" font-size="26" letter-spacing="14" fill="#e6d2a8">NEOMAN</text>
        ${win(150)}${win(830)}
        <path d="M490,780 L490,510 A110,110 0 0 1 710,510 L710,780Z" fill="#2c2420"/><path d="M510,780 L510,516 A90,90 0 0 1 690,516 L690,780Z" fill="url(#${id}glow)" opacity=".75"/><circle cx="672" cy="620" r="6" fill="#c9ab73"/>
        ${placed(P("NM-SU-101"), 0, 176, 590, .25)}${placed(P("NM-SH-205"), 0, 254, 590, .25)}
        ${placed(P("NM-SU-104"), 0, 856, 590, .25)}${placed(P("NM-CW-301"), 0, 934, 590, .25)}
        <rect y="780" width="${W}" height="120" fill="url(#${id}cal)"/>
        <rect x="70" y="776" width="1060" height="8" fill="#c8bfb0"/>
      </svg>`;
    },
    interior() {
      const id = uid(), W = 1200, H = 900;
      const cols = ["#f6f5f1", "#bcd0e6", "#ecd6d3", "#a9c2dc", "#f2ece0", "#5e7fae", "#86313a", "#d2c3a8", "#22304d", "#b48a5a", "#5f6446", "#3b3c3f"];
      let defs = "", shelves = "";
      cols.forEach((c, i) => defs += fabric(`${id}c${i}`, { hex: c, pattern: i % 4 === 3 ? "oxford" : "solid" }));
      for (let r = 0; r < 4; r++) {
        shelves += `<rect x="120" y="${170 + r * 160}" width="420" height="10" fill="#2a1f19"/>`;
        for (let k = 0; k < 3; k++) for (let s = 0; s < 3; s++) {
          const ci = (r * 3 + k + s) % cols.length;
          shelves += folded(140 + k * 135, 170 + r * 160 - 34 * (s + 1), 120, cols[ci], `${id}c${ci}`);
        }
      }
      return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated boutique interior with shelves of folded shirts and a rail of jackets">
        <defs>${defs}<linearGradient id="${id}w" x1="0" x2="1"><stop offset="0" stop-color="#d9d1c4"/><stop offset="1" stop-color="#efe9df"/></linearGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#${id}w)"/>
        <rect x="100" y="40" width="460" height="820" fill="#4a372b"/><rect x="110" y="50" width="440" height="800" fill="#5c4434"/>
        ${shelves}
        <rect x="640" y="160" width="480" height="8" fill="#a58a5b"/><rect x="640" y="160" width="8" height="700" fill="#a58a5b"/><rect x="1112" y="160" width="8" height="700" fill="#a58a5b"/>
        ${["NM-SU-101", "NM-SU-103", "NM-SU-104", "NM-SU-105"].map((r, i) => `<path d="M${720 + i * 100},164 v18" stroke="#392d27" stroke-width="3"/>${placed(P(r), 0, 650 + i * 100, 140, .24).replace("scale(.24)", "scale(.24)")}`).join("")}
        <rect y="860" width="${W}" height="40" fill="#b8ad9c"/>
      </svg>`;
    },
    tile(cat) {
      const id = uid();
      const back = `<defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cat === "suits" ? "#3a2d26" : "#e6dfd3"}"/><stop offset="1" stop-color="${cat === "suits" ? "#221a16" : "#cfc6b8"}"/></linearGradient></defs><rect width="600" height="750" fill="url(#${id}b)"/>`;
      if (cat === "suits") return `<svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated suit on a dress form">${back}<path d="M140,750 L140,250 A160,160 0 0 1 460,250 L460,750Z" fill="#5a4334" opacity=".7"/>${placed(P("NM-SU-102"), 1, 40, 40, .87)}</svg>`;
      if (cat === "shirts") {
        const list = [["#f6f5f1", "solid"], ["#bcd0e6", "solid"], ["#ecd6d3", "twill"], ["#a9c2dc", "oxford"], ["#f3f5f8", "stripe", "#5e7fae"], ["#eef2f7", "check", "#4f6f9e"]];
        let d = "", s = "";
        list.forEach((c, i) => { d += fabric(`${id}s${i}`, { hex: c[0], pattern: c[1], line: c[2] }); s += folded(150, 610 - i * 82, 300, c[0], `${id}s${i}`); });
        return `<svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated stack of folded shirts"><defs>${d}</defs>${back}<ellipse cx="300" cy="712" rx="190" ry="14" fill="#3c2f27" opacity=".16"/>${s}</svg>`;
      }
      if (cat === "casualwear") return `<svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated knitted polo and chinos">${back}${placed(P("NM-CW-304"), 0, 250, 140, .62)}${placed(P("NM-CW-301"), 0, -20, 90, .72)}</svg>`;
      return `<svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated jeans and denim jacket">${back}${placed(P("NM-DN-401"), 0, 260, 140, .62)}${placed(P("NM-DN-404"), 0, -20, 90, .72)}</svg>`;
    },
    swatches() {
      const id = uid(), W = 1200, H = 900;
      const fs = [["#1f2a44", "solid"], ["#2f3135", "pinstripe", "#9a9a9e"], ["#6b6c6e", "windowpane", "#a8a9ab"], ["#5a4232", "herringbone", "#7c614d"], ["#7f9cbf", "solid"], ["#c7b597", "twill", "#b3a081"], ["#ecd6d3", "twill", "#e2c8c4"], ["#a9c2dc", "oxford"], ["#f3f5f8", "stripe", "#5e7fae"]];
      let d = "", cards = "";
      fs.forEach((f, i) => { d += fabric(`${id}f${i}`, { hex: f[0], pattern: f[1], line: f[2] }, 1.6);
        const a = -38 + i * 9.5;
        cards += `<g transform="translate(560,760) rotate(${a})"><rect x="-70" y="-560" width="140" height="520" fill="url(#${id}f${i})"/><rect x="-70" y="-560" width="140" height="520" fill="#000" opacity=".08"/><rect x="-70" y="-100" width="140" height="60" fill="#efe9de"/><rect x="-52" y="-82" width="70" height="4" fill="#392d27" opacity=".5"/><rect x="-52" y="-70" width="44" height="3" fill="#392d27" opacity=".3"/></g>`; });
      return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated fan of suit and shirt fabric swatches on a consultation table">
        <defs>${d}<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a372b"/><stop offset="1" stop-color="#2a1f19"/></linearGradient>
        <radialGradient id="${id}l" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#f3ddb3" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs>
        <rect width="${W}" height="${H}" fill="url(#${id}t)"/>
        ${[...Array(10)].map((_, i) => `<rect y="${i * 92}" width="${W}" height="2" fill="#000" opacity=".18"/>`).join("")}
        <ellipse cx="560" cy="790" rx="330" ry="40" fill="#000" opacity=".3"/>${cards}
        <path d="M820,700 C900,640 980,690 1060,620" stroke="#e8c66a" stroke-width="22" fill="none"/>
        ${[...Array(14)].map((_, i) => { const t = i / 13, x = 820 + 240 * t, y = 700 - 80 * t + 30 * Math.sin(t * Math.PI); return `<line x1="${x}" y1="${y - 10}" x2="${x}" y2="${y - 2}" stroke="#392d27" stroke-width="2"/>`; }).join("")}
        <rect width="${W}" height="${H}" fill="url(#${id}l)"/></svg>`;
    },
    "edit-lapel"() { const p = P("NM-SU-101"); return product(p, p.colours[0], "detail", "Lapel detail of a navy suit"); },
    "edit-shirts"() { return SCENES.tile("shirts"); },
    "edit-evening"() { const id = uid(); return `<svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated evening suit with bow tie">${studio(id, true)}${garment(P("NM-SU-106"), P("NM-SU-106").colours[0])}</svg>`; },
    "edit-oxford"() { const p = P("NM-SH-203"); return product(p, p.colours[0], "front", "Light blue oxford button-down shirt"); },
    "edit-weekend"() { return SCENES.tile("casualwear"); },
    "edit-fit"() {
      const id = uid(), p = P("NM-SU-103");
      return `<svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated suit with a tape measure across the shoulders">${studio(id, false)}${garment(p, p.colours[0])}
        <path d="M150,152 Q300,96 450,152" stroke="#e8c66a" stroke-width="16" fill="none"/>${[...Array(24)].map((_, i) => { const t = i / 23, x = 150 + 300 * t, y = 152 - 4 * 56 * t * (1 - t); return `<line x1="${x}" y1="${y - 7}" x2="${x}" y2="${y - (i % 4 ? 2 : 0)}" stroke="#392d27" stroke-width="1.2"/>`; }).join("")}</svg>`;
    }
  };

  function scene(key, arg) {
    if (SCENE_IMAGES[key]) return `<img src="${SCENE_IMAGES[key]}" alt="" loading="lazy">`;
    const fn = SCENES[key];
    return fn ? fn(arg) : "";
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m])); }

  // ---------- Fit Yourself: full mannequin with adjustable skin tone ----------
  // sel = { jacket:{p,colour}|null, top:{p,colour}, bottom:{p,colour}|"match", tie:"auto"|"none"|"bow"|hex, shoes:hex, skin:hex }
  const ARM = "M166,152 C152,172 148,222 146,300 L138,548 L174,552 L188,330 C184,250 178,190 166,152Z";
  const HAND = "M137,542 C131,576 136,610 152,621 C167,628 178,610 176,580 L175,548Z";
  function outfit(sel) {
    const id = uid(), skin = sel.skin || "#5A3825";
    const hi = shade(skin, .14), lo = shade(skin, -.28);
    const top = sel.top, jk = sel.jacket;
    const tk = top.p.art.kind;
    const isSuit = jk && jk.p.art.kind === "suit";
    const tucked = tk === "shirt" || isSuit;
    let defs = `<radialGradient id="${id}bg" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#efe9df"/><stop offset="1" stop-color="#d1c8ba"/></radialGradient>
      <linearGradient id="${id}sk" x1="0" x2="1"><stop offset="0" stop-color="${lo}"/><stop offset=".45" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
      <radialGradient id="${id}hd" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${hi}"/><stop offset=".62" stop-color="${skin}"/><stop offset="1" stop-color="${lo}"/></radialGradient>
      <clipPath id="${id}open"><rect x="-10" y="-200" width="282" height="1400"/><rect x="328" y="-200" width="282" height="1400"/></clipPath>`;
    // top
    const tid = uid();
    defs += fabric(tid + "F", top.colour) + lightDefs(tid);
    const topSvg = shirt(top.p.art, top.colour, tid, tk === "shirt" ? "shirt" : tk);
    // bottom
    const bid = uid();
    let bottomSvg;
    if (sel.bottom === "match" && isSuit) {
      defs += fabric(bid + "F", jk.colour) + lightDefs(bid);
      bottomSvg = trousers({}, jk.colour, bid, false);
    } else {
      const b = sel.bottom;
      defs += fabric(bid + "F", b.colour) + lightDefs(bid);
      bottomSvg = trousers(b.p.art, b.colour, bid, b.p.art.kind === "jeans");
    }
    bottomSvg = `<g transform="translate(0,378)">${bottomSvg}</g>`;
    // jacket / outer layer
    let jacketSvg = "";
    if (jk) {
      const jid = uid();
      defs += fabric(jid + "F", jk.colour) + lightDefs(jid);
      if (isSuit) {
        const collared = ["shirt", "camp", "polo"].includes(tk);
        const formal = tk === "shirt";
        const o = { ...jk.p.art, shirt: top.colour.hex, shirtFill: `url(#${tid}F)`, collarless: !collared, noCuff: ["polo", "camp"].includes(tk), square: jk.p.art.square };
        const t = sel.tie || "auto";
        if (!formal || t === "none") { o.noTie = true; o.bow = false; }
        else if (t === "bow") { o.noTie = false; o.bow = true; o.tie = "#141414"; }
        else if (t !== "auto") { o.noTie = false; o.bow = false; o.tie = t; }
        else if (!o.tie) { o.noTie = true; }
        jacketSvg = suit(o, jk.colour, jid);
      } else {
        const k = jk.p.art.kind;
        jacketSvg = `<g clip-path="url(#${id}open)">${shirt(jk.p.art, jk.colour, jid, k)}</g>
          <path d="M272,150 L272,606 M328,150 L328,606" stroke="#000" stroke-opacity=".28" stroke-width="3"/>`;
      }
    }
    const shoe = sel.shoes || "#1b1614";
    const shoeL = `M200,1072 L290,1072 L292,1094 Q292,1106 280,1106 L172,1106 Q160,1106 165,1095 Q174,1082 200,1072Z`;
    const shoes = `<path d="${shoeL}" fill="${shoe}"/><path d="${shoeL}" fill="${shoe}" transform="translate(600,0) scale(-1,1)"/>
      <path d="M176,1090 Q200,1080 236,1078" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/><path d="M424,1090 Q400,1080 364,1078" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/>`;
    const skinSvg = `
      <path d="${ARM}" fill="url(#${id}sk)"/><path d="${ARM}" fill="url(#${id}sk)" transform="translate(600,0) scale(-1,1)"/>
      <path d="${HAND}" fill="${skin}"/><path d="${HAND}" fill="${skin}" transform="translate(600,0) scale(-1,1)"/>
      <path d="${HAND}" fill="#000" opacity=".12" transform="translate(6,4)"/>
      <rect x="276" y="-8" width="48" height="140" fill="url(#${id}sk)"/>
      <ellipse cx="247" cy="-56" rx="9" ry="17" fill="${lo}"/><ellipse cx="353" cy="-56" rx="9" ry="17" fill="${lo}"/>
      <ellipse cx="300" cy="-60" rx="54" ry="70" fill="url(#${id}hd)"/>
      <ellipse cx="300" cy="8" rx="26" ry="8" fill="${lo}" opacity=".55"/>`;
    const alt = `Mannequin wearing ${[jk && jk.p.name, top.p.name, sel.bottom === "match" ? "matching trousers" : sel.bottom.p.name].filter(Boolean).join(", ")}`;
    return `<svg viewBox="0 -150 600 1290" role="img" aria-label="${esc(alt)}" preserveAspectRatio="xMidYMid meet"><defs>${defs}</defs>
      <rect x="-200" y="-150" width="1000" height="1290" fill="url(#${id}bg)"/>
      <ellipse cx="300" cy="1110" rx="190" ry="14" fill="#3c2f27" opacity=".18"/>
      ${skinSvg}
      ${tucked ? topSvg + bottomSvg : bottomSvg + topSvg}
      ${jacketSvg}${shoes}</svg>`;
  }

  return { product, scene, outfit };
})();
