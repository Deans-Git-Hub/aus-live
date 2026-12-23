/* The Cessna 208B Grand Caravan in its cargo form, the Super Cargomaster that FedEx's feeder airlines fly.
   Side view measured from a near side-on photograph of N844FE (ref-c208/full.jpg, leveled as level.png):
   scale from the 4.05 m wheelbase, cross-checked against the 12.67 m length and 4.7 m height. Plan view (wing,
   tailplane, body widths, strut and wheel positions) from the three-view drawing ref-c208/threeview.png, scaled
   to the published 15.87 m span.

   Unlike the jets in this folder it has a high wing braced by one strut a side, a single turboprop in the nose,
   three fixed legs and a cargo pod under the belly. The builder knows none of those, so they are made in extras:
   the propeller, pod, struts, sprung legs, exhaust, leading edge boots, and a reshaping of the body's sections
   from ellipses to the Caravan's slab sides. */
(function () {
  const A = window.Aircraft;
  const PURPLE = '#4d148c', ORANGE = '#ff6200', WHITE = '#f4f4f1', INK = '#2c2850';
  const HUB_Y = -0.134, PROP_S = 0.43, PROP_R = 1.345, THRUST = -5 * Math.PI / 180;   // hub height, station of the blades, 106 inch propeller, and the thrust line's nose-down tilt as it stands on its wheels
  const GROUND = -1.79, R_MAIN = 0.325, R_NOSE = 0.275;
  const SANS = '"Helvetica Neue", Helvetica, Arial, "Hanken Grotesk", sans-serif';

  const WING = [
    { z: 0, s: 4.1, c: 2.1, t: 0.174, y: 0.685 },        // 3 degrees of dihedral, no sweep to speak of
    { z: 7.75, s: 4.44, c: 1.28, t: 0.12, y: 1.09 },
    { z: 7.935, s: 4.62, c: 0.95, t: 0.1, y: 1.1 },      // rounded tip
  ];
  const STAB = [
    { z: 0, s: 11.0, c: 1.42, t: 0.09, y: 0.57, camber: 0 },
    { z: 3.05, s: 11.32, c: 0.88, t: 0.09, y: 0.57, camber: 0 },
    { z: 3.125, s: 11.42, c: 0.68, t: 0.08, y: 0.57, camber: 0 },
  ];
  const FIN = [
    { z: 0, s: 10.82, c: 1.8, t: 0.09, y: 0.6, roll: 90, camber: 0 },
    { z: 0, s: 12.18, c: 0.53, t: 0.09, y: 2.91, roll: 90, camber: 0 },
  ];

  /* ---------- paint shared by both liveries: door outlines, and glass up to the windshield's center post ---------- */
  function details(p) {
    const { g } = p;
    for (const side of [1, -1]) {
      const line = (pts, close) => {
        g.beginPath();
        pts.forEach((a, i) => { const b = pts[i + 1] || (close ? pts[0] : null); if (!b) return; for (let k = 0; k <= 12; k++) { const s = a[0] + (b[0] - a[0]) * k / 12, y = a[1] + (b[1] - a[1]) * k / 12; (i || k) ? g.lineTo(p.sx(s), p.vy(side, s, y)) : g.moveTo(p.sx(s), p.vy(side, s, y)); } });
        g.stroke();
      };
      g.fillStyle = '#111820';   // the builder's panes stop short of the crown; carry the glass up to the post
      g.fillRect(p.sx(2.44), Math.min(p.ay(side, 86), p.ay(side, 89.55)), p.sx(3.17) - p.sx(2.44), Math.abs(p.ay(side, 89.55) - p.ay(side, 86)));
      g.strokeStyle = 'rgba(70,76,86,0.6)'; g.lineWidth = 2; g.lineJoin = 'round';
      line([[2.99, -0.57], [2.99, 0.17], [3.5, 0.64], [3.94, 0.64], [3.94, -0.57]], true);   // crew door, both sides
      if (side < 0) {   // the cargo door is on the left only, in two halves
        line([[6.93, -0.61], [6.93, 0.73], [8.19, 0.73], [8.19, -0.61]], true);
        line([[6.93, 0.03], [8.19, 0.03]]);
      }
    }
  }
  const withDetails = (livery, more) => Object.assign({}, livery, more, { titles(p) { if (livery.titles) livery.titles.call(this, p); details(p); } });

  /* ---------- FedEx Feeder, traced from the photographs of N844FE and N879FE ---------- */
  /** The FedEx wordmark with its middle at x = 0 and its baseline at y = 0, in a context scaled to meters, y up. */
  function wordmark(g, cap, first, second) {
    const k = cap / 71.6;   // cap height of a 100px Helvetica
    g.save(); g.scale(k * 0.93, -k);
    g.font = `700 100px ${SANS}`; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = 5;
    const parts = [['F', first], ['e', first], ['d', first], ['E', second], ['x', second]];
    const widths = parts.map(([ch]) => g.measureText(ch).width * 0.87);   // the letters of the mark nearly touch
    let x = -widths.reduce((a, b) => a + b, 0) / 2;
    parts.forEach(([ch, col], i) => { g.fillStyle = g.strokeStyle = col; g.fillText(ch, x, 0); g.strokeText(ch, x, 0); x += widths[i]; });
    g.restore();
    return widths.reduce((a, b) => a + b, 0) * k * 0.93;   // its width in meters
  }
  const fedex = withDetails({
    label: 'FedEx Feeder', base: WHITE, finColor: PURPLE, dorsal: WHITE, stab: '#efeeea',
    body(p) {
      for (const side of [1, -1]) {
        // the purple tail: everything behind a line that climbs from the keel to the foot of the fin
        p.region(side, [[9.2, -3], [9.22, -0.5], [9.61, -0.115], [10.1, 0.3], [10.54, 0.67], [10.9, 3], [12.67, 3], [12.67, -3]], PURPLE);
        p.region(side, [[0.73, 0.1], [0.88, 0.1], [0.98, -0.33], [0.83, -0.33]], '#e2391f');   // the red band behind the propeller
      }
    },
    titles(p) {
      for (const side of [1, -1]) {
        let w = 2;
        p.onSide(side, 5.81, -0.14, (g) => { w = wordmark(g, 0.585, PURPLE, ORANGE); });
        p.onSide(side, p.across(side, 5.81, w / 2), -0.43, (g) => {   // "Feeder" sits under the Ex, flush right
          g.scale(0.22 / 71.4 * 0.88, -0.22 / 71.4);
          g.font = `400 100px ${SANS}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillStyle = INK;
          g.fillText('Feeder', 0, 0);
        });
        // word by word, so the line stays level along the swelling cowl
        for (const [word, dx] of [['The', -0.66], ['World', -0.2], ['On', 0.225], ['Time', 0.615]]) p.text(side, p.across(side, 1.915, dx), -0.21, word, 0.127, INK, { italic: true, weight: 400, font: SANS });
        p.text(side, 9.05, 0.127, p.spec.registration || 'N208AU', 0.29, INK, { font: SANS });
      }
    },
    /* The fin's canvas runs up the fin in x and round the section in y, so the title is copied onto it point by
       point from a flat drawing. The first half of the canvas is the left side of the fin. */
    fin(p) {
      p.fill(PURPLE);
      const { g, W, H } = p, N = 44;
      const FX = Array.from({ length: N + 1 }, (_, i) => (1 + Math.cos(i / N * 2 * Math.PI)) / 2);
      const around = (xc) => {   // how far round the section a chord fraction falls, as the builder's mesh has it
        const b = Math.acos(2 * xc - 1) / (2 * Math.PI) * N, j = Math.max(0, Math.min(Math.floor(b), N / 2 - 1));
        return (j + (FX[j] - xc) / (FX[j] - FX[j + 1])) / N;
      };
      const y0 = FIN[0].y, y1 = FIN[1].y, cap = 0.285, sMid = 12.1, base = 1.324;
      const flat = document.createElement('canvas');
      flat.width = 640; flat.height = 160;
      const f = flat.getContext('2d');
      f.translate(320, 130); f.scale(1, -1);   // wordmark() draws with y up
      wordmark(f, 100, '#ffffff', ORANGE);
      const px = cap / 100;   // meters per pixel of the drawing
      const data = f.getImageData(0, 0, 640, 160).data;
      for (const left of [true, false]) {
        for (let j = 0; j < 160; j++) for (let i = 0; i < 640; i++) {
          const a = data[(j * 640 + i) * 4 + 3];
          if (a < 24) continue;
          const dx = (i - 320) * px, hgt = base + (130 - j) * px;
          const s = left ? sMid + dx : sMid - dx;   // on the left side the nose is to the reader's left
          const cell = (ss, hh) => { const hf = (hh - y0) / (y1 - y0), xc = (ss - (FIN[0].s + (FIN[1].s - FIN[0].s) * hf)) / (FIN[0].c + (FIN[1].c - FIN[0].c) * hf), v = around(Math.max(0, Math.min(1, xc))); return [hf * W, H * (1 - (left ? v : 1 - v))]; };
          const [xa, ya] = cell(s - px * 0.6, hgt - px * 0.6), [xb, yb] = cell(s + px * 0.6, hgt + px * 0.6);
          g.fillStyle = `rgba(${data[(j * 640 + i) * 4]},${data[(j * 640 + i) * 4 + 1]},${data[(j * 640 + i) * 4 + 2]},${a / 255})`;
          g.fillRect(Math.min(xa, xb), Math.min(ya, yb), Math.abs(xb - xa), Math.abs(yb - ya));
        }
      }
    },
  }, {});

  /* ---------- everything the builder does not know ---------- */
  function extras(ctx) {
    const { THREE, group, add, X, mats, surface, bodyAt } = ctx;
    const lerp = (a, b, t) => a + (b - a) * t;
    const ramp = (pts) => (x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
    const greyPaint = mats.paint('#cfd2d5'), boot = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.7, metalness: 0.1, side: THREE.DoubleSide });

    /** A skin through rows of points. Closed rows wrap round; open rows make a strip. */
    function skin(rows, closed, capEnds) {
      const n = rows.length, m = rows[0].length, pos = [], idx = [];
      for (const row of rows) for (const q of row) pos.push(q[0], q[1], q[2]);
      const last = closed ? m : m - 1;
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < last; j++) {
        const a = i * m + j, b = (i + 1) * m + j, c = (i + 1) * m + (j + 1) % m, d = i * m + (j + 1) % m;
        idx.push(a, d, b, b, d, c);
      }
      if (capEnds) for (const i of [0, n - 1]) {
        const row = rows[i], ci = pos.length / 3, mid = row.reduce((s, q) => [s[0] + q[0] / m, s[1] + q[1] / m, s[2] + q[2] / m], [0, 0, 0]);
        pos.push(...mid);
        for (let j = 0; j < m; j++) idx.push(i * m + j, i * m + (j + 1) % m, ci);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    }
    const ball = (s, y, z, size, mat) => { const m = add(new THREE.SphereGeometry(1, 28, 18), mat); m.scale.set(...size); m.position.set(X(s), y, z); return m; };
    const rod = (a, b, r, mat) => add(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(X(a[0]), a[1], a[2]), new THREE.Vector3(X(b[0]), b[1], b[2])), 1, r, 10), mat);

    /* The body. The builder lofts ellipses; the Caravan is slab sided with a flat roof and floor, leaning in a
       little toward the roof. Heights are kept, so everything painted on the body stays where it was measured. */
    const body = group.children.find((m) => m.material === mats.body);
    if (body) {
      const squareTop = ramp([[0.6, 1], [1.0, 0.85], [2.4, 0.75], [3.3, 0.6], [3.7, 0.55], [7.5, 0.55], [9.5, 0.7], [12.67, 0.9]]);
      const squareBot = ramp([[0.6, 1], [1.2, 0.75], [2.5, 0.6], [3.0, 0.5], [7.5, 0.5], [9.5, 0.65], [12.67, 0.9]]);
      const lean = ramp([[2.4, 0], [3.3, 0.1], [7.5, 0.1], [10, 0]]);
      const g = body.geometry, pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const s = ctx.spec.origin - pos.getX(i), b = bodyAt(s), up = (pos.getY(i) - b.c) / b.h, c = Math.max(-1, Math.min(1, pos.getZ(i) / b.w));
        pos.setZ(i, b.w * Math.sign(c) * Math.pow(Math.abs(c), up > 0 ? squareTop(s) : squareBot(s)) * (1 - lean(s) * Math.max(0, up)));
      }
      pos.needsUpdate = true;
      g.computeVertexNormals();
      let m = 1;
      while (m < pos.count && pos.getX(m) === pos.getX(0)) m++;   // points in one section; its first and last coincide
      const nr = g.attributes.normal;
      for (let a = 0; a + m - 1 < pos.count; a += m) {
        const b = a + m - 1, x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), z = nr.getZ(a) + nr.getZ(b), l = Math.hypot(x, y, z) || 1;
        nr.setXYZ(a, x / l, y / l, z / l); nr.setXYZ(b, x / l, y / l, z / l);
      }
    }

    /* The cargo pod: a long shallow box under the belly with a blunt front and a tail that fairs up into the keel. */
    {
      const FRONT = 2.54, FLAT = 2.95, END = 9.2;
      const keel = A.curve([[FLAT, -1.268], [6.56, -1.268], [6.79, -1.25], [7.02, -1.215], [7.25, -1.157], [7.48, -1.11], [7.72, -1.066], [7.95, -1.02], [8.18, -0.963], [8.41, -0.905], [8.64, -0.848], [8.99, -0.7], [END, -0.53]]);
      const widthAft = A.curve([[6.6, 0.68], [7.6, 0.62], [8.6, 0.46], [END, 0.28]]);
      const rows = [];
      for (let i = 0; i <= 70; i++) {
        const t = i / 70, s = i < 14 ? FRONT + (FLAT - FRONT) * (1 - Math.cos(t * 5 * Math.PI / 2)) : lerp(FLAT, END, (i - 14) / 56);
        const nose = s < FLAT ? Math.pow(1 - Math.pow((FLAT - s) / (FLAT - FRONT), 3), 1 / 3) : 1;
        const top = Math.max(-0.5, bodyAt(s).c - bodyAt(s).h + 0.25), bottom = s < FLAT ? -0.72 - 0.548 * nose : keel(s);
        const w = (s < FLAT ? 0.68 * (0.55 + 0.45 * nose) : s > 6.6 ? widthAft(s) : 0.68), yc = (top + bottom) / 2, hh = Math.max(0.01, (top - bottom) / 2), row = [];
        for (let j = 0; j < 36; j++) {
          const a = j / 36 * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
          row.push([X(s), yc + hh * Math.sign(sa) * Math.pow(Math.abs(sa), 0.55), w * Math.sign(ca) * Math.pow(Math.abs(ca), 0.55)]);
        }
        rows.push(row);
      }
      add(skin(rows, true, true), mats.belly);
    }

    /* Wing struts, one a side, from low on the body up to the wing at about a third of the span. */
    for (const side of [1, -1]) {
      const roll = Math.atan2(1.3, 2.55) * 180 / Math.PI;
      add(surface([{ z: 0.75, s: 4.4, c: 0.3, t: 0.3, y: -0.52, roll, camber: 0 }, { z: 3.3, s: 4.4, c: 0.3, t: 0.3, y: 0.78, roll, camber: 0 }], side, true), mats.white);
      ball(4.56, -0.5, side * 0.86, [0.34, 0.075, 0.1], mats.white);        // fairing at its foot
      ball(4.15, 0.69, side * 0.8, [0.55, 0.16, 0.22], mats.white);         // the cuff where the wing's leading edge meets the cabin
      ball(5.56, -0.66, side * 0.8, [0.52, 0.085, 0.2], mats.white);        // fairing where the main leg leaves the body
      // sprung steel main leg: out of the body, then down to the wheel
      const path = new THREE.CatmullRomCurve3([[0.7, -0.67], [1.05, -0.74], [1.38, -1.02], [1.6, -1.33], [1.68, GROUND + R_MAIN]].map(([z, y]) => new THREE.Vector3(X(5.24), y, side * z)));
      add(new THREE.TubeGeometry(path, 24, 0.045, 12), greyPaint);
      rod([5.24, GROUND + R_MAIN, side * 1.6], [5.24, GROUND + R_MAIN, side * 1.78], 0.035, mats.strut);
    }

    /* Nose leg: a fork over the wheel, the strut up into the cowl, and the drag spring back to the firewall. */
    {
      const ax = GROUND + R_NOSE, topY = ax + R_NOSE + 0.05;
      for (const z of [-0.13, 0.13]) rod([1.19, ax, z], [1.17, topY, z], 0.022, greyPaint);
      rod([1.17, topY, -0.14], [1.17, topY, 0.14], 0.03, greyPaint);
      rod([1.19, ax, -0.14], [1.19, ax, 0.14], 0.02, mats.strut);
      rod([1.17, topY, 0], [1.14, -0.9, 0], 0.038, mats.strut);
      rod([1.19, topY - 0.02, 0], [1.85, -0.9, 0], 0.022, greyPaint);
    }

    /* The exhaust: the PT6 turns its gas out through one big stack low on the right of the cowl. */
    {
      const path = [[1.1, -0.72, 0.33, 0.06], [1.35, -0.79, 0.38, 0.085], [1.6, -0.84, 0.43, 0.1], [2.1, -0.9, 0.5, 0.12], [2.42, -0.91, 0.56, 0.125]];
      const rows = path.map(([s, y, z, r]) => Array.from({ length: 20 }, (_, j) => { const a = j / 20 * 2 * Math.PI; return [X(s), y + r * Math.sin(a), z + r * 1.2 * Math.cos(a)]; }));
      add(skin(rows, true, false), mats.steel);
      const end = path[path.length - 1], mouth = new THREE.CircleGeometry(1, 20);
      mouth.rotateY(-Math.PI / 2);
      const hole = add(mouth, mats.dark);
      hole.scale.set(1, end[3] * 0.9, end[3] * 1.08); hole.position.set(X(end[0]) + 0.02, end[1], end[2]); hole.castShadow = false;
    }

    /* Black de-ice boots on the leading edges, laid just proud of the sections the builder lofts. */
    {
      const yt = (x) => 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
      const FOIL = [];
      for (let i = 19; i <= 25; i++) { const x = (1 + Math.cos(i / 44 * 2 * Math.PI)) / 2; FOIL.push([x, (i <= 22 ? 1 : -1) * yt(x), 0.25 * x * (1 - x)]); }
      const KEYS = ['z', 's', 'c', 't', 'y', 'roll', 'camber'], DEF = { z: 0, s: 0, c: 1, t: 0.1, y: 0, roll: 0, camber: 1 };
      const mix = (a, b, t) => { const o = {}; for (const k of KEYS) { const va = a[k] === undefined ? DEF[k] : a[k], vb = b[k] === undefined ? DEF[k] : b[k]; o[k] = va + (vb - va) * t; } return o; };
      const bootOn = (stations, key, from, to, side) => {
        const subs = [];
        stations.forEach((a, i) => { const b = stations[i + 1]; if (!b) { subs.push(mix(a, a, 0)); return; } for (let k = 0; k < 6; k++) subs.push(mix(a, b, k / 6)); });
        const at = (v) => { for (let i = 0; i < subs.length - 1; i++) if (v >= subs[i][key] && v <= subs[i + 1][key]) return mix(subs[i], subs[i + 1], (v - subs[i][key]) / (subs[i + 1][key] - subs[i][key])); return subs[subs.length - 1]; };
        const list = [at(from), ...subs.filter((st) => st[key] > from + 1e-6 && st[key] < to - 1e-6), at(to)];
        const rows = list.map((st) => {
          const r = st.roll * Math.PI / 180, cr = Math.cos(r), sr = Math.sin(r);
          return FOIL.map(([xc, t, cam]) => { const off = (t * st.t + cam * st.t * st.camber) * st.c * 1.035; return [X(st.s) - xc * st.c + 0.004, st.y + off * cr, side * (st.z - off * sr)]; });
        });
        add(skin(rows, false, false), boot);
      };
      for (const side of [1, -1]) { bootOn(WING, 'z', 1.08, 7.7, side); bootOn(STAB, 'z', 0.32, 2.98, side); }
      bootOn(FIN, 'y', 1.36, 2.74, 1);
    }

    /* The propeller: a polished spinner and three blades, feathered when parked as a stopped PT6 leaves them.
       In flight the blades go to a working pitch and fade behind a faint disc. */
    const mount = new THREE.Group(), hub = new THREE.Group();
    mount.position.set(X(PROP_S), HUB_Y, 0);
    mount.rotation.z = THRUST;
    mount.add(hub); group.add(mount);
    const spinnerG = new THREE.LatheGeometry([[0, 0], [0.028, -0.018], [0.075, -0.08], [0.14, -0.2], [0.195, -0.35], [0.224, -0.47], [0.232, -0.525], [0.2, -0.545], [0, -0.545]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
    spinnerG.rotateZ(-Math.PI / 2);
    const spinner = add(spinnerG, mats.chrome, hub);
    spinner.position.x = PROP_S;   // its tip is the nose tip, station 0
    const bladeMap = (() => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 8;
      const g = c.getContext('2d');
      g.fillStyle = '#17181a'; g.fillRect(0, 0, 256, 8);
      g.fillStyle = '#e9e9e6'; g.fillRect(256 * 0.845, 0, 256 * 0.045, 8); g.fillRect(256 * 0.925, 0, 256 * 0.045, 8);   // two white bands near the tip
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const solid = new THREE.MeshStandardMaterial({ map: bladeMap, roughness: 0.5, metalness: 0.25 });
    const ghost = new THREE.MeshStandardMaterial({ map: bladeMap, roughness: 0.5, metalness: 0.25, transparent: true, opacity: 0.3, depthWrite: false });
    const chord = A.curve([[0, 0.1], [0.15, 0.125], [0.4, 0.185], [0.65, 0.215], [0.85, 0.195], [0.95, 0.14], [1, 0.05]]);
    const bladeG = (() => {
      const R0 = 0.17, n = 26, m = 14, rows = [], uv = [];
      for (let i = 0; i <= n; i++) {
        const f = i / n, r = R0 + (PROP_R - R0) * f, c = chord(f), th = lerp(0.075, 0.012, Math.pow(f, 0.6)), tw = (1 - f) * 0.42, row = [];
        for (let j = 0; j < m; j++) {
          const a = j / m * 2 * Math.PI, x = th / 2 * Math.sin(a), z = c / 2 * Math.cos(a);
          row.push([x * Math.cos(tw) + z * Math.sin(tw), r, -x * Math.sin(tw) + z * Math.cos(tw)]);
          uv.push(f, j / m);
        }
        rows.push(row);
      }
      const geo = skin(rows, true, true);
      uv.push(0, 0, 1, 0);
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      return geo;
    })();
    const PARKED = 1.5, WORKING = 0.5, pivots = [], blades = [];
    for (let b = 0; b < 3; b++) {
      const arm = new THREE.Group(), pivot = new THREE.Group();
      arm.rotation.x = (30 + b * 120) * Math.PI / 180;
      pivot.rotation.y = PARKED;
      arm.add(pivot); hub.add(arm);
      blades.push(add(bladeG, solid, pivot)); pivots.push(pivot);
    }
    const discG = new THREE.CircleGeometry(PROP_R, 72);
    discG.rotateY(Math.PI / 2);
    const disc = new THREE.Mesh(discG, new THREE.MeshBasicMaterial({
      map: (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const g = c.getContext('2d'), grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
        for (const [at, col] of [[0, 'rgba(40,42,46,0)'], [0.16, 'rgba(40,42,46,0)'], [0.3, 'rgba(40,42,46,0.16)'], [0.8, 'rgba(40,42,46,0.1)'], [0.84, 'rgba(235,235,232,0.2)'], [0.89, 'rgba(60,62,66,0.1)'], [0.92, 'rgba(235,235,232,0.2)'], [0.97, 'rgba(60,62,66,0.08)'], [1, 'rgba(40,42,46,0)']]) grad.addColorStop(at, col);
        g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      })(), transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }));
    disc.visible = false;
    hub.add(disc);
    let turning = false, lastTurn = -1e9;
    const setTurning = (on) => {
      if (on === turning) return;
      turning = on; disc.visible = on;
      blades.forEach((b) => { b.material = on ? ghost : solid; b.castShadow = !on; });
      pivots.forEach((q) => { q.rotation.y = on ? WORKING : PARKED; });
    };
    spinner.onBeforeRender = () => { if (turning && performance.now() - lastTurn > 400) setTurning(false); };   // back on the ramp
    return { spin(dt) { lastTurn = performance.now(); setTurning(true); hub.rotation.x += dt * 38; } };
  }

  const c208 = {
    name: 'Cessna 208B Super Cargomaster', family: 'c208', registration: 'N208AU',
    length: 12.67, origin: 5.5, ground: GROUND,
    body: {
      // stations 0 to 0.47 lie inside the spinner (made in extras); the cowl's face is at 0.53
      top: [[0, -0.162], [0.47, -0.116], [0.535, 0.1], [0.6, 0.128], [0.8, 0.185], [1.0, 0.229], [1.35, 0.275], [1.69, 0.31], [2.04, 0.332], [2.37, 0.344], [2.42, 0.36], [2.76, 0.65], [3.15, 0.79], [3.43, 0.86], [4.0, 0.88], [6.0, 0.86], [7.0, 0.83], [8.3, 0.79], [9.1, 0.75], [9.7, 0.71], [10.5, 0.67], [11.1, 0.64], [12.0, 0.6], [12.67, 0.56]],
      bottom: [[0, -0.182], [0.47, -0.136], [0.535, -0.38], [0.6, -0.42], [0.7, -0.49], [0.81, -0.56], [1.0, -0.76], [1.16, -0.9], [1.4, -0.93], [2.5, -0.93], [3.0, -0.84], [3.6, -0.8], [6.0, -0.8], [7.0, -0.75], [8.3, -0.67], [9.2, -0.535], [9.68, -0.415], [10.03, -0.355], [10.38, -0.305], [10.73, -0.23], [11.07, -0.16], [11.42, -0.09], [11.77, -0.023], [12.115, 0.08], [12.46, 0.24], [12.67, 0.42]],
      half: [[0, 0.01], [0.47, 0.01], [0.535, 0.3], [0.6, 0.4], [0.7, 0.49], [0.88, 0.57], [1.18, 0.685], [1.69, 0.78], [2.2, 0.83], [2.72, 0.866], [3.48, 0.89], [4.0, 0.9], [6.5, 0.9], [7.8, 0.82], [9.1, 0.65], [10.4, 0.45], [11.65, 0.2], [12.4, 0.09], [12.67, 0.06]],
    },
    wing: { stations: WING },
    wingPaint: { box: [0.3, 0.3], boxTo: 0.06, flaps: [[0.115, 0.73]], aileron: [0.74, 0.985], spoilers: [], wingletFrom: 1, base: '#efeeea' },
    stabilizer: STAB,
    fin: FIN,
    dorsal: [   // the long fillet ahead of the fin
      { z: 0, s: 8.87, c: 2.5, t: 0.02, y: 0.7, roll: 90, camber: 0 },
      { z: 0, s: 10.11, c: 1.45, t: 0.035, y: 1.03, roll: 90, camber: 0 },
      { z: 0, s: 11.25, c: 0.5, t: 0.08, y: 1.33, roll: 90, camber: 0 },
    ],
    // the foot of the fin's leading edge, which the tail color runs down to
    surfaces: [{ material: 'accent', mirror: false, stations: [{ z: 0, s: 10.5, c: 0.75, t: 0.16, y: 0.62, roll: 90, camber: 0 }, { z: 0, s: 11.2, c: 0.16, t: 0.3, y: 1.3, roll: 90, camber: 0 }] }],
    engines: [],   // one PT6A turboprop in the nose: the body's nose is its cowl
    // three fixed legs with one wheel each. The builder draws the wheels; the legs are in extras.
    gear: [
      { s: 1.19, z: 0, top: GROUND + R_NOSE + 0.002, r: R_NOSE, w: 0.19, gap: 0, strut: 0.02, fixed: true },
      { s: 5.24, z: 1.78, top: GROUND + R_MAIN + 0.002, r: R_MAIN, w: 0.22, gap: 0, strut: 0.02, fixed: true },
    ],
    windows: [],   // the cargo version has no cabin windows
    doors: [], exits: [],
    // each half of the wraparound windshield, then the crew door window
    cockpit: [
      [[2.44, 'crown'], [3.17, 'crown'], [3.35, 0.73], [3.455, 0.6], [2.95, 0.16], [2.66, 0.22], [2.55, 0.27], [2.46, 0.32]],
      [[3.3, 0.2], [3.65, 0.53], [3.86, 0.47], [3.87, 0.16], [3.31, 0.14]],
    ],
    joints: [2.33, 6.6, 8.5],
    lights: [[0x7dffb0, 4.95, 1.1, 7.94, 0.045], [0xff5a4d, 4.95, 1.1, -7.94, 0.045], [0xff3b30, 12.35, 2.95, 0, 0.05]],
    antennas: [[4.6, 0.93, 1], [4.95, 0.93, 1]],
    marks: { titleS: 5.8, titleY: -0.1, titleCap: 0.3, regFromTail: 3.62, regY: 0.127, bellyY: -0.62 },
    liveries: { fedex, house: withDetails(A.liveries.house(), { stab: '#efeeea' }) },
    extras,
  };

  Object.assign(window.FLEET, { c208 });
})();
