/* KBO Taramandal: drawing, controls and tour. Uses astro.js (positions) and content.js (words). */
{
  const $ = id => document.getElementById(id), { R, vec, dot, unit, mul } = Astro, DAY = 86400000, IST = 19800000;
  const cv = $('sky'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const KEY = 'kbo-sky';
  const S = { t: Date.now(), live: true, az: 180, alt: 41, fov: 78, city: 'Lucknow', lang: 'hl', lines: true, names: true, red: false, voice: true, vhl: '', ven: '' };
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k of ['city', 'lang', 'lines', 'names', 'red', 'voice', 'vhl', 'ven']) if (typeof o[k] === typeof S[k]) S[k] = o[k]; } catch { }
  if (!UI[S.lang]) S.lang = 'hl';
  const save = () => { try { const { city, lang, lines, names, red, voice, vhl, ven } = S; localStorage.setItem(KEY, JSON.stringify({ city, lang, lines, names, red, voice, vhl, ven })); } catch { } };
  const T = k => UI[S.lang][k];
  let geo = null;                                      // visitor's own place: kept in memory only, never saved or sent
  const place = () => geo || CITIES.find(c => c[0] === S.city) || CITIES[0], spotName = () => geo ? T('mine') : S.city;

  /* ---------- time, always IST ---------- */
  const ist = ms => new Date(ms + IST), pad = n => String(n).padStart(2, '0');
  const noon = ms => { const d = ms + IST - DAY / 2; return Math.floor(d / DAY) * DAY + DAY / 2 - IST; };   // the noon that starts this night
  const clock = ms => { const d = ist(ms), h = d.getUTCHours(); return `${h % 12 || 12}:${pad(d.getUTCMinutes())} ${h < 12 ? 'AM' : 'PM'}`; };
  const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateTxt = ms => { const d = ist(ms); return `${DN[d.getUTCDay()]} ${d.getUTCDate()} ${MN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
  const sunAlt = t => { const [, la, lo] = place(); return Astro.altaz(mul(Astro.horizon(t, la, lo), Astro.bodies(t, la, lo, 'sun').sun.v)).alt; };

  /* ---------- sky data ---------- */
  let D = null, stars = [], buckets = [], lines = {}, cons = [], mw = [], deep = [], epoch = 1e9, P;
  const COL = [[-.1, '#a9c4ff'], [.15, '#cfdcff'], [.4, '#f6f5ff'], [.7, '#fff2de'], [1.1, '#ffdcae'], [1.5, '#ffc187'], [9, '#ff9f66']];
  function load(d) {
    D = d;
    stars = d.stars.map(s => ({ j: vec(s[0] * R, s[1] * R), mag: s[2], c: COL.findIndex(c => s[3] <= c[0]), name: s[4] || '', des: s[5] || '', con: s[6] || '', kind: 'star' }));
    for (const s of stars) { const [k, n] = s.name ? [s.name, s.name] : ['', s.des ? `${s.des} ${conName(s.con)}` : '']; s.key = k; s.en = n; s.hi = STAR[k]?.[0] || ''; }
    buckets = COL.map((_, i) => stars.filter(s => s.c === i));
    for (const k in d.lines) lines[k] = d.lines[k].map(l => l.map(p => ({ j: vec(p[0] * R, p[1] * R) })));
    const seen = {}; cons = d.cons.filter(c => !seen[c[0]] && (seen[c[0]] = 1)).map(c => ({ key: c[0], en: c[1], hi: CON_HI[c[0]] || '', rank: c[4], j: vec(c[2] * R, c[3] * R), kind: 'con' }));
    mw = d.mw.map(m => ({ j: vec(m[0] * R, m[1] * R), l: m[2] }));
    deep = DEEP.map(m => ({ key: m[0], en: m[1], hi: m[2], j: vec(m[3] * R, m[4] * R), ly: m[5], r: m[6], kind: 'deep' }));
  }
  const conName = k => D.cons.find(c => c[0] === k)?.[1] || k;
  function turnTo(t) {                                  // move J2000 places to the equator of date
    const c = Astro.centTT(t); if (Math.abs(c - epoch) < .001) return; epoch = c; P = Astro.precession(c);
    for (const o of [...stars, ...cons, ...mw, ...deep, ...Object.values(lines).flat(2)]) o.v = mul(P, o.j);
  }

  /* ---------- state of the sky at S.t ---------- */
  let aim = null, H, B, sunH = -90, W = 1, HH = 1, cx = 0, cy = 0, k = 1, V;
  function calc() {
    const [, la, lo] = place(); turnTo(S.t); H = Astro.horizon(S.t, la, lo);
    const b = Astro.bodies(S.t, la, lo); B = {};
    for (const n in b) B[n] = { ...b[n], key: n, kind: n === 'sun' || n === 'moon' ? n : 'planet', hi: PLANET[n][0], en: PLANET[n][1] };
    sunH = Astro.altaz(mul(H, B.sun.v)).alt;
  }
  const where = o => Astro.altaz(mul(H, o.v));
  const vecAt = o => o.j || !B[o.key] ? () => o.v : t => { const [, la, lo] = place(); return Astro.bodies(t, la, lo, o.key)[o.key].v; };
  const find = key => B[key] || deep.find(d => d.key === key) || cons.find(c => c.key === key) || stars.find(s => s.key === key);
  const label = o => S.lang === 'hl' && o.hi && o.kind !== 'star' ? o.hi : o.en;
  const full = o => !o.hi || o.hi === o.en ? o.en : S.lang === 'hl' ? `${o.hi} (${o.en})` : `${o.en} (${o.hi})`;

  /* ---------- view: stereographic, x right, y up ---------- */
  function setView() {
    k = Math.min(W, Math.max(320, bottom - top)) / (4 * Math.tan(S.fov * R / 4)); if (aim?.V) { V = aim.V; return; }
    const a = S.az * R, h = S.alt * R, ca = Math.cos(a), sa = Math.sin(a), ch = Math.cos(h), sh = Math.sin(h);
    V = [[-sa, ca, 0], [-sh * ca, -sh * sa, ch], [ch * ca, ch * sa, sh]];
  }
  const pj = h => { const z = 1 + dot(V[2], h), q = 2 * k / Math.max(z, 1e-4); return [cx + q * dot(V[0], h), cy - q * dot(V[1], h), z]; };
  const hv = (az, alt) => [Math.cos(alt * R) * Math.cos(az * R), Math.cos(alt * R) * Math.sin(az * R), Math.sin(alt * R)];
  let top = 64, bottom = 600;
  function layout() {
    const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); W = r.width; HH = r.height;
    if (cv.width !== Math.round(W * q) || cv.height !== Math.round(HH * q)) { cv.width = Math.round(W * q); cv.height = Math.round(HH * q); }
    g.setTransform(q, 0, 0, q, 0, 0);
    let b = HH; for (const e of $('low').children) if (e.offsetHeight && getComputedStyle(e).position !== 'fixed') b = Math.min(b, e.getBoundingClientRect().top);
    bottom = Math.max(b, top + 120); cx = W / 2; cy = (top + bottom) / 2; ask();
  }

  /* ---------- city skyline on the horizon: [azimuth, height] in degrees ---------- */
  const land = [], lights = [];
  {
    let a = 0, s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, put = (...p) => p.forEach(([x, y]) => land.push([a + x, y]));
    const minar = h => { put([0, .5], [.1, h * .6], [-.05, h * .62], [-.05, h * .66], [.12, h * .68], [.14, h * .88], [.05, h * .9], [.3, h * 1.05], [.4, h * 1.18], [.5, h * 1.05], [.75, h * .9], [.66, h * .88], [.68, h * .68], [.85, h * .66], [.85, h * .62], [.7, h * .6], [.8, .5]); a += .8; };
    const dome = (w, h) => { const p = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; p.push([w / 2 + u * w / 2 * 1.04, h * .45 + h * .5 * Math.pow(1 - u * u, .55)]); } p.splice(8, 0, [w / 2 - .06, h * 1.0], [w / 2, h * 1.25], [w / 2 + .06, h * 1.0]); put([0, .5], [0, h * .45], ...p, [w, h * .45], [w, .5]); a += w; };
    const house = () => { const w = 1 + rnd() * 2, h = .7 + rnd() * 1.1; put([0, h], [w * .2, h], [w * .2, h + .35], [w * .45, h + .35], [w * .45, h], [w, h]); for (let i = 0; i < 2; i++) if (rnd() > .5) lights.push([a + rnd() * w, h * (.25 + rnd() * .5)]); a += w; };
    const tree = () => { const w = 1.4 + rnd() * 1.6, h = 1 + rnd() * 1; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; put([w / 2 + u * w / 2, .5 + h * Math.sqrt(1 - u * u) + (i % 2 ? .1 : 0)]); } a += w; };
    while (a < 356) { const n = rnd(); if (n < .06 && a < 340) { minar(3); put([.6, .6]); a += .6; dome(1.6, 1.9); dome(3, 3); dome(1.6, 1.9); put([.6, .6]); a += .6; minar(3); } else if (n < .6) house(); else tree(); }
    put([0, .6]); a = 360;
  }

  /* ---------- drawing ---------- */
  const mix = (a, b, u) => a.map((x, i) => Math.round(x + (b[i] - x) * clamp(u, 0, 1))), rgb = a => `rgb(${a})`;
  const SKY = [[-18, [4, 5, 16], [22, 22, 50], [58, 34, 40]], [-10, [8, 12, 38], [38, 40, 84], [140, 66, 48]], [-4, [22, 40, 92], [92, 92, 140], [255, 130, 62]], [4, [44, 104, 176], [120, 170, 214], [255, 206, 150]], [14, [38, 110, 196], [112, 176, 230], [196, 222, 240]]];
  const skyAt = i => { let n = 0; while (n < SKY.length - 2 && sunH > SKY[n + 1][0]) n++; const a = SKY[n], b = SKY[n + 1]; return mix(a[i], b[i], (sunH - a[0]) / (b[0] - a[0])); };
  const limit = () => sunH > -3 ? -3 : sunH > -8 ? -3 + (-3 - sunH) * 1 : sunH > -16 ? 2 + (-8 - sunH) * .53 : 6.3;
  const glow = {}; const sprite = c => glow[c] ||= (() => { const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, c); q.addColorStop(.18, c + '88'); q.addColorStop(.5, c + '1c'); q.addColorStop(1, c + '00'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return e; })();
  const spot = (x, y, r, c, a = 1) => { g.globalAlpha = a; g.drawImage(sprite(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
  let hits = [], boxes = [], sel = null, lit = [];
  function text(s, x, y, o = {}) {
    g.font = `${o.w || 600} ${o.s || 13}px Inter,system-ui,sans-serif`; const w = g.measureText(s).width, h = (o.s || 13) + 4, l = o.mid ? x - w / 2 : x;
    if (!o.force && boxes.some(b => l < b[2] && l + w > b[0] && y - h / 2 < b[3] && y + h / 2 > b[1])) return false;
    boxes.push([l - 3, y - h / 2, l + w + 3, y + h / 2]); g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#04050ecc'; g.strokeText(s, l, y); g.fillStyle = o.c || '#f8f6f0'; g.fillText(s, l, y); return true;
  }
  const on = (x, y, m = 30) => x > -m && y > -m && x < W + m && y < HH + m;

  function draw() {
    setView(); hits = []; boxes = [[0, 0, Math.min(W, 270), 66], [W - (W > 480 ? 260 : 116), 0, W, 62]]; const lim = limit(), zoom = clamp(78 / S.fov, .7, 6), M = [0, 1, 2].map(i => [0, 1, 2].map(j => V[i][0] * H[0][j] + V[i][1] * H[1][j] + V[i][2] * H[2][j])), up = H[2];
    const at = v => { const z = 1 + dot(M[2], v), q = 2 * k / Math.max(z, 1e-4); return [cx + q * dot(M[0], v), cy - q * dot(M[1], v), z]; };
    // sky
    const p0 = pj(hv(S.az, 0)), p9 = pj(hv(S.az, 70)), q = g.createLinearGradient(p9[0], p9[1], p0[0], p0[1]);
    q.addColorStop(0, rgb(skyAt(1))); q.addColorStop(.62, rgb(skyAt(2))); q.addColorStop(1, rgb(skyAt(3))); g.fillStyle = q; g.fillRect(0, 0, W, HH);
    // Milky Way
    const mwA = clamp((lim - 4.6) / 1.7, 0, 1); if (mwA) { g.globalCompositeOperation = 'lighter'; const r = 2 * k * .062; for (const m of mw) { if (dot(up, m.v) < -.05) continue; const p = at(m.v); if (p[2] > .3 && on(p[0], p[1], r * 2)) { const s = r * 2 / p[2]; g.globalAlpha = mwA * m.l * .045; g.drawImage(sprite('#b9b4e6'), p[0] - s, p[1] - s, s * 2, s * 2); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    // constellation figures
    const lA = clamp((lim - 1.5) / 3, 0, 1);
    if (lA) for (const c in lines) {
      const hot = lit.includes(c); if (!S.lines && !hot) continue;
      g.beginPath(); for (const l of lines[c]) { let pen = false; for (const pt of l) { const p = at(pt.v); if (p[2] < .25) { pen = false; continue; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } }
      g.strokeStyle = hot ? '#ff8a3d' : '#8f9ad6'; g.globalAlpha = lA * (hot ? .95 : .34); g.lineWidth = hot ? 2.2 : 1; g.stroke(); g.globalAlpha = 1;
    }
    // stars
    const cut = Math.min(lim, 4.9 + Math.log2(zoom) * 1.3 + (W > 700 ? .5 : 0)), grow = Math.pow(zoom, .35), named = [];
    buckets.forEach((b, i) => {
      g.fillStyle = COL[i][1]; for (const s of b) {
        if (s.mag > cut) break; if (dot(up, s.v) < 0) continue; const p = at(s.v); if (p[2] < .25 || !on(p[0], p[1])) continue;
        const r = clamp((cut + .9 - s.mag) * .5, .45, 3.6) * grow; if (s.mag < 2.2) spot(p[0], p[1], r * 5.5, COL[i][1], .75);
        g.globalAlpha = clamp((cut + .6 - s.mag) * .5, .25, 1); g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.globalAlpha = 1;
        if (s.en) { hits.push([p[0], p[1], s, 18 - s.mag]); if (s.name && dot(up, s.v) > .07) named.push([p, s, r]); }
      }
    });
    if (lim > 4) for (const d of deep) { if (dot(up, d.v) < 0) continue; const p = at(d.v); if (p[2] < .25 || !on(p[0], p[1])) continue; spot(p[0], p[1], d.r * 2.4 * grow, '#c9d4ff', .55); hits.push([p[0], p[1], d, 22]); if (S.names && zoom > (d.key === 'pleiades' ? .8 : 1.5)) named.push([p, d, 6]); }
    // Sun, planets, Moon
    const body = [];
    for (const n of ['sun', ...Astro.PLANETS, 'moon']) {
      const o = B[n], h = dot(up, o.v); if (h < -.01) continue; const p = at(o.v); if (p[2] < .25 || !on(p[0], p[1], 60)) continue;
      if (o.kind === 'planet' && o.mag > lim + 1.2) continue; let r = 6;
      if (n === 'sun') { r = 15 * grow; spot(p[0], p[1], r * 6, '#ffe2a8'); g.fillStyle = '#fff7dc'; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); }
      else if (n === 'moon') r = moonAt(p, o, at, Math.max(13 * grow, 2 * k * .0045));
      else { const c = { venus: '#fffbe8', jupiter: '#ffe9c9', mars: '#ff9b6b', saturn: '#f6dfa6', mercury: '#e9e2d8' }[n]; r = clamp(3.8 - o.mag * .5, 2.6, 5.4) * grow; spot(p[0], p[1], r * 5, c, .85); g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); }
      hits.push([p[0], p[1], o, 40]); body.push([p, o, r]);
    }
    // ground
    g.beginPath(); if (S.alt > -2.5) g.rect(0, 0, W, HH); land.forEach((l, i) => { const p = pj(hv(l[0], l[1])); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath();
    g.fillStyle = sunH > 0 ? '#2a2723' : sunH > -10 ? '#141216' : '#09090d'; g.fill('evenodd');
    if (sunH < -4) for (const l of lights) { const p = pj(hv(l[0], l[1])); if (p[2] > .3 && on(p[0], p[1])) { const s = clamp(k * .004, 1, 4); g.fillStyle = '#ffb25c'; g.fillRect(p[0], p[1], s, s * 1.3); } }
    for (let i = 0; i < 8; i++) { const p = pj(hv(i * 45, -3.2)); if (p[2] > .4 && on(p[0], p[1], 0)) text(DIRS[S.lang][i], p[0], p[1], { mid: 1, s: i % 2 ? 13 : 16, w: 700, c: i % 2 ? '#c9c6bf' : '#ff8a3d', force: 1 }); }
    const sh = g.createLinearGradient(0, 0, 0, 84); sh.addColorStop(0, '#05060fd9'); sh.addColorStop(1, '#05060f00'); g.fillStyle = sh; g.fillRect(0, 0, W, 84);
    // selection ring and names
    if (sel?.v && dot(up, sel.v) > -.02) { const p = at(sel.v); if (p[2] > .25) { g.strokeStyle = '#ff4a12'; g.lineWidth = 2.5; g.beginPath(); g.arc(p[0], p[1], sel.kind === 'con' ? 34 : sel.kind === 'moon' ? Math.max(13 * grow, 2 * k * .0045) + 9 : 18, 0, 7); g.stroke(); } }
    for (const [p, o, r] of body) text(label(o), p[0] + r + 7, p[1], { s: 14, w: 700, c: '#ffd9b8', force: p[1] > 66 });
    if (sel?.v && sel.kind !== 'con' && !B[sel.key] && dot(up, sel.v) > 0) { const p = at(sel.v); if (p[2] > .25) text(full(sel), p[0] + 24, p[1], { s: 14, w: 700, force: 1 }); }
    if (S.names) {
      for (const [p, s, r] of named.sort((a, b) => (a[1].mag ?? 1) - (b[1].mag ?? 1))) if (s !== sel && (s.kind === 'deep' || s.mag < 1.35 + (zoom - .7) * 1.4)) text(S.lang === 'hl' && s.hi ? s.hi : s.en, p[0] + r + 6, p[1], { s: 13, w: 400, c: '#e2e2ee' });
      if (lA > .3) for (const c of cons) { if (c.rank > (zoom < .9 ? 1 : zoom < 1.6 ? 2 : 3) && !lit.includes(c.key)) continue; if (dot(up, c.v) < .1) continue; const p = at(c.v); if (p[2] > .25 && on(p[0], p[1], 0) && text(label(c), p[0], p[1], { mid: 1, s: 14, c: lit.includes(c.key) ? '#ffb07a' : '#a7afe0' })) hits.push([p[0], p[1], c, 12]); }
    }
    if (S.red) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff3a22'; g.fillRect(0, 0, W, HH); g.globalCompositeOperation = 'source-over'; }
  }
  function moonAt(p, o, at, r) {
    const s = B.sun.v, d = dot(s, o.v), w = unit([0, 1, 2].map(i => s[i] - d * o.v[i])), n = at(unit([0, 1, 2].map(i => o.v[i] + w[i] * .01))), a = Math.atan2(n[1] - p[1], n[0] - p[0]), f = o.lit, b = r * (1 - 2 * f);
    if (sunH < 0) spot(p[0], p[1], r * 5, '#e8e6ff', .15 + f * .45);
    g.save(); g.translate(p[0], p[1]); g.rotate(a); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = sunH > -4 ? '#8fb2d6' : '#2b2d42'; g.fill(); g.clip();
    g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(b), r, 0, Math.PI / 2, -Math.PI / 2, b > 0); g.fillStyle = '#f7f3e6'; g.fill(); g.clip();
    g.fillStyle = '#cfc9ba'; for (const [x, y, q] of [[-.3, -.35, .27], [.12, -.42, .2], [.38, -.12, .2], [-.45, .1, .24], [.05, .1, .13], [-.12, .5, .13], [.5, .28, .1]]) { g.beginPath(); g.arc(x * r, y * r, q * r, 0, 7); g.fill(); }
    g.restore(); return r;
  }

  /* ---------- loop: draws only when something changed ---------- */
  let dirty = false, run = false, fly = null, last = 0, lastUI = 0;
  const ask = () => { if (!dirty) { dirty = true; requestAnimationFrame(frame); } };
  function frame(now) {
    dirty = false; if (!D) return; const dt = Math.min(60, now - last); last = now;
    if (run) { S.t += dt * 600; calc(); if (now - lastUI > 120) { lastUI = now; ui(); } }
    if (fly) { const u = clamp((now - fly.t0) / fly.ms, 0, 1), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; S.az = (fly.a[0] + fly.d * e + 360) % 360; S.alt = fly.a[1] + (fly.b[1] - fly.a[1]) * e; S.fov = fly.a[2] + (fly.b[2] - fly.a[2]) * e + Math.sin(Math.PI * u) * Math.min(18, Math.abs(fly.d) * .12); if (u >= 1) fly = null; }
    draw(); if (run || fly) ask();
  }
  function flyTo(az, alt, fov = S.fov) {
    setAim(false); alt = clamp(alt, 10, 85); const d = ((az - S.az + 540) % 360) - 180; if (calm.matches) { Object.assign(S, { az: (az + 360) % 360, alt, fov }); fly = null; return ask(); }
    fly = { a: [S.az, S.alt, S.fov], b: [az, alt, fov], d, t0: performance.now(), ms: 900 + Math.min(1100, Math.abs(d) * 9) }; last = performance.now(); ask();
  }

  /* ---------- compass: the phone's back points at the sky ---------- */
  function aimAt(e) {
    if (!aim || e.beta == null || e.alpha == null) return;
    const head = e.webkitCompassHeading; let al = e.alpha;
    if (head != null && head >= 0) {                      // iPhone: alpha starts anywhere, so tie it to the compass while the phone is held low
      if (Math.abs(e.beta) < 70) { const o = ((360 - head - al) % 360 + 540) % 360 - 180; aim.off = aim.off == null ? o : aim.off + ((o - aim.off + 540) % 360 - 180) * .15; }
      if (aim.off == null) return; al += aim.off;
    } else if (!(e.type === 'deviceorientationabsolute' || e.absolute)) return;
    const a = al * R, b = e.beta * R, c = e.gamma * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    // device axes as [north, east, up]
    const x = [cc * sa + ca * sb * sc, ca * cc - sa * sb * sc, -cb * sc], y = [ca * cb, -cb * sa, sb], z = [sa * sc - ca * sb * cc, ca * sc + sa * sb * cc, cb * cc];
    const t = (screen.orientation?.angle ?? window.orientation ?? 0) * R, ct = Math.cos(t), st = Math.sin(t);
    const N = [x.map((v, i) => ct * v - st * y[i]), x.map((v, i) => st * v + ct * y[i]), z.map(v => -v)];
    if (aim.V) { const f = aim.V.map((r, i) => r.map((v, j) => v + (N[i][j] - v) * .25)), l = unit(f[2]), d = dot(f[0], l), rt = unit(f[0].map((v, i) => v - l[i] * d)); aim.V = [rt, [l[1] * rt[2] - l[2] * rt[1], l[2] * rt[0] - l[0] * rt[2], l[0] * rt[1] - l[1] * rt[0]].map(v => -v), l]; if (dot(aim.V[1], f[1]) < 0) aim.V[1] = aim.V[1].map(v => -v); }
    else { aim.V = N; clearTimeout(aim.wait); }
    const p = Astro.altaz(aim.V[2]); S.az = p.az; S.alt = p.alt; ask();
  }
  const EV = ['deviceorientationabsolute', 'deviceorientation'];
  async function setAim(v) {
    if (!v) { if (aim) { clearTimeout(aim.wait); for (const n of EV) removeEventListener(n, aimAt); aim = null; S.alt = clamp(S.alt, 8, 88); } }
    else {
      try { if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') throw 0; } catch { return say(T('aimNo')); }
      pick(null); fly = null; aim = { V: null, off: null }; S.fov = 60; for (const n of EV) addEventListener(n, aimAt); say(T('aimOn')); aim.wait = setTimeout(() => { if (aim && !aim.V) { setAim(false); say(T('aimNo')); } }, 8000);
    }
    $('bAim').setAttribute('aria-pressed', !!aim); ask();
  }

  /* ---------- panels ---------- */
  let msgT; const say = s => { $('msg').textContent = s; $('msg').hidden = !s; clearTimeout(msgT); if (s) msgT = setTimeout(() => say(''), 5000); layout(); };
  const face = (az, l = S.lang) => DIRS[l][Math.round(az / 45) % 8];
  const fists = alt => Math.max(1, Math.round(alt / 10));
  function ui() {
    $('when').textContent = `${dateTxt(S.t)}, ${clock(S.t)} IST${S.live ? ' · ' + T('live') : ''}`; $('where').textContent = spotName() + (sunH > -3 ? ' · ' + T('day') : '');
    const n = noon(S.t); $('tm').value = Math.round((S.t - n) / 60000); $('tm').setAttribute('aria-valuetext', clock(S.t)); const d = ist(n); $('date').value = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
    const id = n + spotName() + place()[1]; if (ui.id !== id) { ui.id = id; const c = []; for (let i = 0; i <= 24; i++) { const a = sunAlt(n + i * 3600000); c.push(rgb(a > 0 ? [104, 160, 210] : mix([232, 122, 62], [34, 36, 78], -a / 15)) + ' ' + (i / 24 * 100).toFixed(1) + '%'); } $('tm').style.setProperty('--trk', `linear-gradient(90deg,${c})`); }
    if (sel && !$('card').hidden) card();
  }
  function distTxt(o) {
    if (o.km) return `${(o.km / 1e5).toFixed(2)} ${T('lakh')}`; if (o.au) return `${(o.au * Astro.AU / 1e7).toFixed(1)} ${T('cr')}`;
    const l = o.ly || STAR[o.key]?.[1]; return l ? `${S.lang === 'en' && l === '25 lakh' ? '2.5 million' : l} ${T('ly')}` : '';
  }
  const phase = o => PHASE[S.lang][Math.round(o.age / 45) % 8];
  function facts(o) {
    const w = where(o), [, la, lo] = place(), r = Astro.riseSet(vecAt(o), noon(S.t), la, lo, o.kind === 'sun' || o.kind === 'moon' ? -.833 : -.567), f = [];
    if (w.alt > 0) f.push([T('dir'), face(w.az)], [T('height'), `${Math.round(w.alt)}° · ${fists(w.alt)} ${T('fist')}`]);
    if (o.kind !== 'con') { if (r.alwaysUp) f.push([T('rise'), T('allUp')]); else if (!r.neverUp) { if (r.rise) f.push([T('rise'), clock(r.rise)]); if (r.set) f.push([T('set'), clock(r.set)]); } }
    const d = distTxt(o); if (d) f.push([T('dist'), d]); if (o.kind === 'star' || o.kind === 'planet') f.push([T('mag'), o.mag.toFixed(1)]);
    return { w, r, f };
  }
  const tourText = o => TOUR.find(t => (t.ref || t.at) === o.key || (o.name && t.at === o.name));
  function moonWords(l) {
    const m = B.moon, p = Math.round(m.lit * 100), big = m.lit > .75;
    if (l === 'en') return `${PHASE.en[Math.round(m.age / 45) % 8]}, ${p}% lit. ${big ? 'Its light hides the faint stars tonight.' : 'With less moonlight, more stars will show.'} The dark patches are old plains of frozen lava.`;
    if (l === 'v') return `चाँद ${p} प्रतिशत रोशन है। ${big ? 'चाँदनी तेज़ है, इसलिए हल्के तारे नहीं दिखेंगे।' : 'चाँदनी कम है, इसलिए ज़्यादा तारे दिखेंगे।'} इस पर दिखने वाले गहरे धब्बे पुराने जमे हुए लावा के मैदान हैं।`;
    return `${phase(m)}, ${p}% roshan. ${big ? 'Chaandni tez hai, isliye halke taare nahi dikhenge.' : 'Chaandni kam hai, isliye zyada taare dikhenge.'} Iske gehre dhabbe purane jame hue lava ke maidan hain.`;
  }
  function card() {
    const o = sel, { w, r, f } = facts(o), t = tourText(o), z = o.kind === 'planet' ? conName(Astro.zodiac(o.lon)) : '', c = z ? CON_HI[Astro.zodiac(o.lon)] : '';
    $('cN').textContent = full(o);
    $('cK').textContent = o.kind === 'moon' ? `${phase(o)}, ${Math.round(o.lit * 100)}% ${T('lit')}` : o.kind === 'planet' ? (S.lang === 'hl' ? `${T('planet')}, ${c || z} rashi ki taraf` : `${T('planet')}, near ${z}`) : o.kind === 'deep' ? T('cat') : o.kind === 'star' ? `${T('star')}, ${S.lang === 'hl' && CON_HI[o.con] ? CON_HI[o.con] : conName(o.con)}` : T(o.kind);
    const s = w.alt <= 0 ? (r.neverUp ? T('never') : T('below')) : o.kind === 'moon' ? moonWords(S.lang) : t ? t[S.lang] : ''; $('cS').textContent = s; $('cS').hidden = !s;
    $('cF').innerHTML = ''; for (const [a, b] of f) { const e = document.createElement('div'), x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; e.append(x, y); $('cF').append(e); }
    $('cGo').hidden = w.alt > 0 || !r.rise || o.kind === 'sun';
  }
  function pick(o, move) {
    if (tour) endTour(); sel = o; lit = !o ? [] : o.kind === 'con' ? [o.key] : o.kind === 'star' && o.con ? [o.con] : []; $('card').hidden = !o; if (o) card(); layout();
    if (o && move) { const w = where(o); if (w.alt > 0) flyTo(w.az, w.alt, Math.min(S.fov, o.kind === 'con' ? 60 : 50)); }
  }
  const setTime = (t, live = false) => { S.t = clamp(t, Date.UTC(1950, 0, 2), Date.UTC(2049, 11, 31)); S.live = live; calc(); ui(); ask(); };
  const play = v => { run = v; $('bPlay').setAttribute('aria-pressed', v); $('bPlay').textContent = T(v ? 'pause' : 'play'); if (v) { S.live = false; last = performance.now(); ask(); } else ui(); };

  /* ---------- tour ---------- */
  let tour = null, timer = 0, speech = null;
  function stops() {
    const up = TOUR.map(t => ({ ...t, o: find(t.ref || t.at) })).filter(t => { const w = where(t.o); t.w = w; return w.alt >= t.min && !(t.o.kind === 'planet' && t.o.mag > 2) && t.w.alt > 0; });
    const own = up.filter(t => B[t.o.key]).sort((a, b) => a.o.mag - b.o.mag), rest = up.filter(t => !B[t.o.key]).slice(0, 10 - own.length).sort((a, b) => a.w.az - b.w.az);
    return [...own, ...rest];
  }
  function startTour() {
    play(false); say(''); if (sunH > -8) { const n = noon(S.t); let t = n + 8 * 3600000; setTime(t); if (sunH > -8) setTime(t + 3600000); }
    S.live = false; pick(null); const l = stops(); tour = { l, i: 0, hold: false }; $('dock').hidden = true; $('tour').hidden = false; shut(); step(0);
  }
  const hush = () => { clearTimeout(timer); speech = null; try { speechSynthesis.cancel(); } catch { } };
  function step(i) {
    hush(); if (i >= tour.l.length) { endTour(); say(T('done')); return; }
    tour.i = i = Math.max(0, i); const s = tour.l[i], o = s.o; sel = o; lit = s.con || []; const w = where(o);
    $('tN').textContent = full(o); $('tW').textContent = `${i + 1}/${tour.l.length} · ${face(w.az)}, ${Math.round(w.alt)}° (${fists(w.alt)} ${T('fist')})`; $('tS').textContent = o.kind === 'moon' ? moonWords(S.lang) : s[S.lang];
    $('bar').firstChild.style.width = (i + 1) / tour.l.length * 100 + '%'; $('tP').disabled = !i; layout(); flyTo(w.az, w.alt, s.fov); if (!tour.hold) talk(s, w);
  }
  // voices for the current language, most natural first
  const rank = v => (/natural|neural|premium|online/i.test(v.name) ? 0 : /enhanced|siri/i.test(v.name) ? 1 : /google/i.test(v.name) ? 2 : 3) + (/^(hi|en).in/i.test(v.lang) ? 0 : 4);
  const voices = () => { try { return speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(S.lang === 'hl' ? 'hi' : 'en')).sort((a, b) => rank(a) - rank(b)); } catch { return []; } };
  const myVoice = () => { const l = voices(); return l.find(v => v.name === S['v' + S.lang]) || l[0]; };
  function voiceList() {
    const l = voices(), e = $('vPick'); e.innerHTML = ''; e.add(new Option(l.length ? T('auto') : T('noVoice'), '')); for (const v of l) e.add(new Option(v.name, v.name));
    e.value = l.some(v => v.name === S['v' + S.lang]) ? S['v' + S.lang] : ''; e.disabled = $('vTest').disabled = !l.length;
  }
  // speak one sentence at a time: natural pauses, and long passages are not cut off
  function read(words, voice, done, fail) {
    const l = words.match(/[^।.?!]+[।.?!]*/g).map(x => x.trim()).filter(x => /[\p{L}\p{N}]/u.test(x)), me = speech = {}; let n = 0;
    const go = () => {
      if (speech !== me) return; if (n >= l.length) return done(); const u = me.u = new SpeechSynthesisUtterance(l[n]); u.voice = voice; u.lang = voice.lang; u.rate = .88;
      const wait = ms => { clearTimeout(timer); timer = setTimeout(() => { if (speech === me) fail(); }, ms); };
      u.onstart = () => wait(30000); u.onend = () => { if (speech !== me) return; clearTimeout(timer); n++; timer = setTimeout(go, 320); }; u.onerror = () => { if (speech === me) fail(); };
      wait(6000); try { speechSynthesis.speak(u); } catch { fail(); }
    }; go();
  }
  const numHi = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ'];
  function talk(s, w) {
    const me = tour, i = tour.i, next = () => { if (tour === me && tour.i === i && !tour.hold) step(i + 1); }, slow = 5000 + $('tS').textContent.length * 62;
    const hl = S.lang === 'hl', o = s.o, v = S.voice && myVoice();
    if (!v) { if (S.voice && !talk.told) { talk.told = 1; say(T('noVoice')); } timer = setTimeout(next, slow); return; }
    const n = Math.min(9, fists(w.alt)), words = hl ? `${PLANET[o.key] ? PLANET[o.key][2] + '। ' : ''}${face(w.az, 'v')} दिशा में देखिए, लगभग ${numHi[n]} मुट्ठी ऊपर। ${o.kind === 'moon' ? moonWords('v') : s.v}` : `${o.en}. Look ${face(w.az, 'en')}, about ${n} ${n > 1 ? 'fists' : 'fist'} up. ${o.kind === 'moon' ? moonWords('en') : s.en}`;
    read(words.replace(/(\d)\.(\d)/g, '$1 point $2'), v, () => { timer = setTimeout(next, 1400); }, () => { speech = null; timer = setTimeout(next, slow); });
  }
  function hold(v) { tour.hold = v; $('tH').textContent = T(v ? 'resume' : 'hold'); if (v) hush(); else talk(tour.l[tour.i], where(tour.l[tour.i].o)); }
  function endTour() { hush(); tour = null; sel = null; lit = []; $('tour').hidden = true; $('dock').hidden = false; $('tH').textContent = T('hold'); flyTo(S.az, S.alt, 78); layout(); ui(); }

  /* ---------- search ---------- */
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
  function results() {
    const q = plain($('q').value.trim()), all = [...Object.values(B), ...deep, ...cons, ...stars.filter(s => s.name)], box = $('res'); box.innerHTML = '';
    const l = q ? all.map(o => { const a = plain(o.en), b = plain(o.hi || ''); return [o, a.startsWith(q) || b.startsWith(q) ? 0 : a.includes(q) || b.includes(q) ? 1 : 9]; }).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1]).map(x => x[0]).slice(0, 12) : stops().map(s => s.o);
    $('resT').textContent = q ? (l.length ? '' : T('none')) : T('upNow');
    for (const o of l) { const b = document.createElement('button'), n = document.createElement('b'), m = document.createElement('span'), w = where(o); n.textContent = full(o); m.textContent = w.alt > 0 ? `${face(w.az)}, ${Math.round(w.alt)}°` : T('below'); b.append(n, m); b.onclick = () => { shut(); pick(o, true); }; box.append(b); }
  }
  const PAN = [['bSearch', 'pSearch'], ['bOpts', 'pOpts']], shut = () => PAN.forEach(([b, p]) => { $(p).hidden = true; $(b).setAttribute('aria-expanded', false); });
  for (const [b, p] of PAN) $(b).onclick = () => { const o = $(p).hidden; shut(); if (o) { $(p).hidden = false; $(b).setAttribute('aria-expanded', true); if (p === 'pSearch') { $('q').value = ''; results(); $('q').focus(); } } };
  $('q').oninput = results;

  function words() {
    document.documentElement.lang = S.lang === 'hl' ? 'hi-Latn' : 'en'; document.documentElement.classList.toggle('red', S.red);
    for (const e of document.querySelectorAll('[data-t]')) e.textContent = T(e.dataset.t); $('bPlay').textContent = T(run ? 'pause' : 'play');
    for (const [i, t] of [['cX', 'close'], ['tX', 'end'], ['tm', 'time'], ['bSearch', 'search'], ['bOpts', 'opts']]) $(i).setAttribute('aria-label', T(t));
    $('lhl').setAttribute('aria-pressed', S.lang === 'hl'); $('len').setAttribute('aria-pressed', S.lang === 'en');
    $('oLines').checked = S.lines; $('oNames').checked = S.names; $('oRed').checked = S.red; $('oVoice').checked = S.voice; const own = $('city').querySelector('[value=""]'); if (own) own.textContent = T('mine'); $('city').value = geo ? '' : S.city;
    voiceList(); if (tour) step(tour.i); ui(); layout();
  }

  /* ---------- hands ---------- */
  const pts = new Map(); let moved = 0, pinch = 0;
  const pan = (dx, dy) => { setAim(false); const s = 1 / (k * R); S.az = (S.az - dx * s / Math.max(.25, Math.cos(S.alt * R)) + 360) % 360; S.alt = clamp(S.alt + dy * s, 8, 88); fly = null; ask(); };
  const zoomBy = f => { S.fov = clamp(S.fov * f, 12, 120); fly = null; ask(); };
  const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; if (pts.size === 2) { pinch = gap(); moved = 99; } shut(); });
  cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved > 5) pan(dx, dy); } else if (pts.size === 2) { const n = gap(); if (n > 5) zoomBy(pinch / n); pinch = n; } });
  const lift = e => { if (!pts.delete(e.pointerId)) return; if (e.type === 'pointerup' && moved <= 5) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bs = 1e9; for (const [a, b, o, w] of hits) { const d = Math.hypot(a - x, b - y); if (d < (o.kind === 'con' ? 34 : 28) && d - w < bs) { bs = d - w; best = o; } } pick(best); } };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(clamp(e.deltaY, -120, 120) * .0016)); }, { passive: false });
  cv.addEventListener('keydown', e => { const m = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (m) { e.preventDefault(); pan(...m); } else if (e.key === '+' || e.key === '=') zoomBy(.85); else if (e.key === '-') zoomBy(1.18); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('pSearch').hidden || !$('pOpts').hidden) shut(); else if (tour) endTour(); else pick(null); } });

  $('tm').oninput = e => { play(false); setTime(noon(S.t) + e.target.value * 60000); };
  $('bAim').hidden = !('DeviceOrientationEvent' in window && matchMedia('(pointer:coarse)').matches); $('bAim').onclick = () => setAim(!aim);
  $('bNow').onclick = () => { play(false); setTime(Date.now(), true); }; $('bPlay').onclick = () => play(!run); $('bTour').onclick = startTour;
  $('tP').onclick = () => step(tour.i - 1); $('tNx').onclick = () => step(tour.i + 1); $('tH').onclick = () => hold(!tour.hold); $('tX').onclick = endTour; $('cX').onclick = () => pick(null);
  $('cGo').onclick = () => { const o = sel, { r } = facts(o); if (!r.rise) return; const later = r.set > r.rise ? Math.min(5400000, (r.set - r.rise) / 2) : 5400000; setTime(r.rise + later); pick(find(o.key) || o, true); };
  $('date').onchange = e => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(e.target.value); if (m) { play(false); setTime(Date.UTC(+m[1], m[2] - 1, +m[3], 12) - IST + (S.t - noon(S.t))); } };
  for (const c of CITIES) $('city').add(new Option(c[0], c[0]));
  const moveTo = () => { if (tour) endTour(); calc(); ui(); ask(); };
  $('city').onchange = e => { if (!e.target.value) return; geo = null; $('city').querySelector('[value=""]')?.remove(); S.city = e.target.value; save(); moveTo(); };
  $('bGeo').onclick = () => {
    if (!navigator.geolocation) return say(T('geoNo')); say(T('geoWait'));
    navigator.geolocation.getCurrentPosition(p => { geo = ['', p.coords.latitude, p.coords.longitude]; $('city').querySelector('[value=""]')?.remove(); $('city').add(new Option(T('mine'), ''), 0); $('city').value = ''; moveTo(); shut(); say(T('mine')); }, () => say(T('geoNo')), { timeout: 15000, maximumAge: 600000 });
  };
  $('lhl').onclick = () => { S.lang = 'hl'; save(); words(); }; $('len').onclick = () => { S.lang = 'en'; save(); words(); };
  for (const [i, n] of [['oLines', 'lines'], ['oNames', 'names'], ['oRed', 'red'], ['oVoice', 'voice']]) $(i).onchange = e => { S[n] = e.target.checked; save(); if (n === 'voice') { if (tour && !tour.hold) { hush(); talk(tour.l[tour.i], where(tour.l[tour.i].o)); } } else { document.documentElement.classList.toggle('red', S.red); ask(); } };

  $('vPick').onchange = e => { S['v' + S.lang] = e.target.value; save(); $('vTest').click(); };
  $('vTest').onclick = () => { if (tour) return; hush(); const v = myVoice(), t = TOUR.find(x => x.at === 'Polaris'); if (v) read(S.lang === 'hl' ? t.v : t.en, v, () => { speech = null; }, () => { speech = null; }); };
  try { speechSynthesis.addEventListener('voiceschanged', voiceList); } catch { }

  function start() {
    calc();
    if (S.live && sunH > -8) { const d = ist(Date.now()); S.t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 20) - IST; S.live = false; calc(); }   // opened by day: show tonight, 8 PM
    const o = where(find('Ori')); if (o.alt > 15) S.az = o.az;
    if (innerWidth < 600) S.fov = 70; words(); say(T('drag'));
    setInterval(() => { if (S.live && !document.hidden) setTime(Date.now(), true); }, 20000);
    new ResizeObserver(layout).observe(document.body); document.fonts?.ready.then(ask); try { speechSynthesis.getVoices(); } catch { }
    addEventListener('pagehide', hush); if (location.hash === '#test') window.sky = { S, setTime, pick, find, where, stops, startTour, step };   // for local checks only
  }
  fetch('sky-data.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => { load(d); start(); })
    .catch(e => { console.error(e); $('msg').hidden = false; $('msg').textContent = 'Taaron ka data load nahi hua. Page refresh karo.'; });
}
