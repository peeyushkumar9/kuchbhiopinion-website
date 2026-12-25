/* KBO Taramandal: sky positions. No library. Angles in radians unless named "deg".
   Planets: JPL approximate orbital elements (Standish, valid 1800-2050).
   Moon: short lunar series (Montenbruck & Pfleger). Good to a small fraction of a degree. */
const Astro = (() => {
  const R = Math.PI / 180, TAU = 2 * Math.PI, AU = 149597870.7;
  const { sin, cos, atan2, asin, acos, sqrt, floor } = Math;
  const frac = x => x - floor(x);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => sqrt(dot(a, a));
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const unit = a => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
  const vec = (ra, dec) => [cos(dec) * cos(ra), cos(dec) * sin(ra), sin(dec)];
  const mul = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];

  const jd = ms => ms / 86400000 + 2440587.5;
  const centUT = ms => (jd(ms) - 2451545) / 36525;
  const centTT = ms => centUT(ms + 69200);          // clock time to dynamical time

  // a, e, I, L, long.peri, long.node, then their change per century
  const EL = {
    mercury: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
    earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
    mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]
  };
  const PLANETS = ['venus', 'jupiter', 'mars', 'saturn', 'mercury'];

  function helio(name, T) {                          // sun-centred, J2000 ecliptic, in AU
    const e = EL[name], g = i => e[i] + e[i + 6] * T;
    const a = g(0), ec = g(1), I = g(2) * R, peri = g(4), node = g(5) * R;
    const w = peri * R - node, M = (((g(3) - peri) % 360) * R);
    let E = M + ec * sin(M);
    for (let i = 0; i < 8; i++) E -= (E - ec * sin(E) - M) / (1 - ec * cos(E));
    const x = a * (cos(E) - ec), y = a * sqrt(1 - ec * ec) * sin(E);
    const cw = cos(w), sw = sin(w), cn = cos(node), sn = sin(node), ci = cos(I), si = sin(I);
    return [(cw * cn - sw * sn * ci) * x + (-sw * cn - cw * sn * ci) * y,
      (cw * sn + sw * cn * ci) * x + (-sw * sn + cw * cn * ci) * y, sw * si * x + cw * si * y];
  }
  const EPS0 = 23.43928 * R;
  const ecl2equ = (v, e) => [v[0], v[1] * cos(e) - v[2] * sin(e), v[1] * sin(e) + v[2] * cos(e)];

  const RING = vec(40.589 * R, 83.537 * R);

  function precession(T) {                           // J2000 to the equator of date
    const s = R / 3600, z1 = (2306.2181 * T + 0.30188 * T * T) * s, z2 = (2306.2181 * T + 1.09468 * T * T) * s,
      th = (2004.3109 * T - 0.42665 * T * T) * s;
    const a = cos(z1), b = sin(z1), c = cos(z2), d = sin(z2), e = cos(th), f = sin(th);
    return [[a * e * c - b * d, -b * e * c - a * d, -f * c], [a * e * d + b * c, -b * e * d + a * c, -f * d], [a * f, -b * f, e]];
  }

  function moon(T) {                                 // earth-centred, equator of date, km
    const AS = 206264.806, L0 = frac(0.606433 + 1336.855225 * T), l = TAU * frac(0.374897 + 1325.55241 * T),
      s = TAU * frac(0.993133 + 99.997361 * T), D = TAU * frac(0.827361 + 1236.853086 * T), F = TAU * frac(0.259086 + 1342.227825 * T);
    const dL = 22640 * sin(l) - 4586 * sin(l - 2 * D) + 2370 * sin(2 * D) + 769 * sin(2 * l) - 668 * sin(s) - 412 * sin(2 * F)
      - 212 * sin(2 * l - 2 * D) - 206 * sin(l + s - 2 * D) + 192 * sin(l + 2 * D) - 165 * sin(s - 2 * D) - 125 * sin(D)
      - 110 * sin(l + s) + 148 * sin(l - s) - 55 * sin(2 * F - 2 * D);
    const S = F + (dL + 412 * sin(2 * F) + 541 * sin(s)) / AS, h = F - 2 * D;
    const N = -526 * sin(h) + 44 * sin(l + h) - 31 * sin(h - l) - 23 * sin(s + h) + 11 * sin(h - s) - 25 * sin(F - 2 * l) + 21 * sin(F - l);
    const lon = TAU * frac(L0 + dL / 1296000), lat = (18520 * sin(S) + N) / AS;
    const dist = 385001 - 20905 * cos(l) - 3699 * cos(2 * D - l) - 2956 * cos(2 * D) - 570 * cos(2 * l) + 246 * cos(2 * l - 2 * D)
      - 205 * cos(s - 2 * D) - 171 * cos(l + 2 * D) - 152 * cos(l + s - 2 * D);
    return ecl2equ(vec(lon, lat).map(x => x * dist), EPS0 - 0.0002269 * T);
  }

  const gmst = ms => { const d = jd(ms) - 2451545; return ((280.46061837 + 360.98564736629 * d) % 360) * R; };
  // equator of date -> [north, east, up] for a place
  function horizon(ms, latDeg, lonDeg) {
    const L = gmst(ms) + lonDeg * R, p = latDeg * R, cl = cos(L), sl = sin(L), cp = cos(p), sp = sin(p);
    return [[-sp * cl, -sp * sl, cp], [-sl, cl, 0], [cp * cl, cp * sl, sp]];
  }
  const altaz = h => ({ alt: asin(Math.max(-1, Math.min(1, h[2]))) / R, az: (atan2(h[1], h[0]) / R + 360) % 360 });

  // all moving bodies, equator of date. Moon is shifted for the observer's place.
  function bodies(ms, latDeg, lonDeg, only) {
    const T = centTT(ms), P = precession(T), E = helio('earth', T), out = {}, want = n => !only || only === n;
    const eq = v => mul(P, ecl2equ(v, EPS0)), sunV = [-E[0], -E[1], -E[2]], sunR = len(E);
    if (want('sun')) out.sun = { v: unit(eq(sunV)), au: sunR, mag: -26.7, lon: (atan2(sunV[1], sunV[0]) / R + 360) % 360 };
    for (const n of PLANETS) if (want(n)) {
      let g = sub(helio(n, T), E); const T2 = T - len(g) * 0.0057755 / 36525, h = helio(n, T2); g = sub(h, E);
      const d = len(g), r = len(h), c = Math.max(-1, Math.min(1, (r * r + d * d - sunR * sunR) / (2 * r * d))), i = acos(c) / R, m = 5 * Math.log10(r * d);
      const ring = Math.abs(dot(RING, unit(ecl2equ(g, EPS0))));          // tilt of Saturn's rings
      const mag = n === 'mercury' ? -0.42 + m + 0.038 * i - 0.000273 * i * i + 0.000002 * i ** 3
        : n === 'venus' ? -4.4 + m + 0.0009 * i + 0.000239 * i * i - 0.00000065 * i ** 3
        : n === 'mars' ? -1.52 + m + 0.016 * i : n === 'jupiter' ? -9.4 + m + 0.005 * i : -8.88 + m + 0.044 * i - 2.6 * ring + 1.25 * ring * ring;
      out[n] = { v: unit(eq(g)), au: d, mag, lit: (1 + c) / 2, lon: (atan2(g[1], g[0]) / R + 360) % 360 };
    }
    if (want('moon')) {
      const g = moon(T), L = gmst(ms) + lonDeg * R, o = vec(L, latDeg * R).map(x => x * 6371), t = sub(g, o);
      const sun = unit(eq(sunV)), toSun = sub(sun.map(x => x * sunR * AU), t), c = -dot(unit(toSun), unit(t));
      const e = EPS0, ecl = v => atan2(v[1] * cos(e) + v[2] * sin(e), v[0]);
      const age = ((ecl(g) - ecl(sun)) / R + 720) % 360;     // 0 new, 90 first quarter, 180 full
      out.moon = { v: unit(t), km: len(g), mag: -12.5, lit: (1 + c) / 2, age, lon: (ecl(g) / R - 1.397 * T + 360) % 360 };
    }
    return out;
  }

  const ZOD = [[29.1, 'Psc'], [53.5, 'Ari'], [90.4, 'Tau'], [118.3, 'Gem'], [138.2, 'Cnc'], [174.2, 'Leo'], [217.8, 'Vir'], [241.1, 'Lib'],
    [248, 'Sco'], [266.6, 'Oph'], [299.7, 'Sgr'], [327.9, 'Cap'], [351.6, 'Aqr'], [361, 'Psc']];
  const zodiac = lon => ZOD.find(z => lon < z[0])[1];

  // rise and set within 24 h of `from`; vecAt(ms) gives the equator-of-date vector
  function riseSet(vecAt, from, lat, lon, h0) {
    const f = t => asin(dot(horizon(t, lat, lon)[2], vecAt(t))) / R - h0, st = 600000, o = {};
    let a = f(from), up = a > 0, always = true;
    for (let t = from; t < from + 86400000; t += st) {
      const b = f(t + st);
      if ((a > 0) !== (b > 0)) { always = false; const k = t + st * a / (a - b); if (b > 0) o.rise ??= k; else o.set ??= k; }
      a = b;
    }
    if (always) o[up ? 'alwaysUp' : 'neverUp'] = true;
    return o;
  }
  return { R, AU, vec, dot, unit, mul, precession, centTT, horizon, altaz, bodies, riseSet, zodiac, PLANETS };
})();
if (typeof module !== 'undefined') module.exports = Astro;
