/* Two Boeing wide-bodies, each measured from its own photograph.

   Neither photograph is a true side view taken from far away, so stations and heights were not read with one
   pixels-per-meter figure. Each picture was fitted with a camera (where it stood, how far away, where it was
   pointed), and every pixel was turned into a station and a height through that camera. The fits were checked
   against published figures that were not used to make them.

   Boeing 767-300 freighter: ref-b767/full.jpg, N643AZ of Amazon Prime Air at Seattle, a converted 767-300ER
   with blended winglets, photographed from about 158 m away and ahead of the nose (100 mm lens, from the
   picture's own data). Checks: wheelbase 22.79 m read against 22.76 published, height 15.77 against 15.85,
   overall length 55.05 against 54.94, and the 22 inch pitch of the plugged cabin windows along the body.

   Boeing 777-200ER: ref-b777/full.jpg, PH-BQB of KLM at Amsterdam, photographed from about 87 m away, level
   with the wing. Checks: wheelbase 25.81 m against 25.88, fin height 9.2 against 9.24, and the 21 inch window
   pitch. The picture shows the aircraft sitting a little nose-down; the model sits level. */
(function () {
  const A = window.Aircraft;

  /* ---------- Amazon Prime Air, traced from N643AZ (left side) and N307AZ (right side) ---------- */
  function primeair() {
    const WHITE = '#f4f4f2', BLUE = '#1a7cc4', TITLE = '#1683d8', INK = '#2b3a4c';
    // where the white ends: up from the keel ahead of the wing, along the lower body, then up to the fin
    const WHITE_EDGE = [[15.36, -9], [15.4, -2.65], [16.26, -2.26], [17.34, -1.93], [19.0, -1.675], [22, -1.55], [26, -1.33], [30, -0.98], [33, -0.63], [35, -0.48],
      [37.19, -0.31], [38.35, 0.07], [39.2, 0.46], [39.8, 0.75], [40.3, 0.95], [41.15, 1.42], [41.95, 1.92], [42.65, 2.38], [43.02, 9]];
    // where the blue band gives way to the dark rear body
    const INK_EDGE = [[34.29, -9], [34.72, -2.44], [35.76, -2.03], [36.85, -1.56], [37.95, -1.09], [39.05, -0.59], [40.14, -0.06], [41.05, 0.47], [41.95, 0.97],
      [42.75, 1.47], [43.45, 1.97], [43.95, 2.37], [44.25, 9]];
    const REF = [{ y: 1.6, s: 43.14, c: 8.12 }, { y: 11.17, s: 52.81, c: 2.24 }];   // the 767 fin the smile was traced on
    return {
      label: 'Prime Air', base: WHITE, dorsal: INK, belly: BLUE, winglet: WHITE,
      // both faces of the winglet: white, then a blue band and the dark color toward the base and trailing edge.
      // Each is the height at which its edge crosses the leading edge and the trailing edge.
      wingletBands: [{ color: BLUE, le: 1.1, te: 3.2 }, { color: INK, le: 0.9, te: 2.05 }],
      body(p) {
        const k = p.L / 53.67;   // traced on the 767-300; a stretch moves the edges with the body
        const fit = (pts) => pts.map(([s, y]) => [s * k, y]);
        for (const side of [1, -1]) {
          p.region(side, fit(WHITE_EDGE).concat([[p.L, 9], [p.L, -9]]), BLUE);
          p.region(side, fit(INK_EDGE).concat([[p.L, 9], [p.L, -9]]), INK);
        }
      },
      titles(p) {
        const g = p.g;
        for (const side of [1, -1]) {
          // "Prime Air": letters 2.0 m tall on the photograph, which is 2.2 m round the curve of the body
          p.text(side, 13.44, -0.13, 'Prime Air', 2.2, TITLE, { italic: true, weight: 600, wide: 2.3, bold: 8 });
          p.text(side, p.tail(9.79), -0.43, p.spec.registration || 'N767AU', 0.34, '#d9dbdc', { step: 0.27 });
        }
        // main-deck cargo door, left side only: a painted outline, hinged near the crown
        const x0 = p.sx(10.1), x1 = p.sx(13.65), yA = p.vy(-1, 12, 2.55), yB = p.vy(-1, 12, -0.46);
        g.strokeStyle = 'rgba(70,76,86,0.6)'; g.lineWidth = 2;
        g.beginPath(); g.roundRect(x0, Math.min(yA, yB), x1 - x0, Math.abs(yA - yB), 10); g.stroke();
      },
      fin(p) {
        p.fill(INK);
        // The smile: a crescent with the arrow head at the viewer's right-hand end, so the right side is the
        // left side mirrored about the middle of the smile. The two sides are the two halves of the texture.
        const lower = [[46.23, 4.11], [46.96, 3.67], [47.96, 3.25], [48.96, 3.08], [49.96, 3.22], [50.75, 3.55], [51.2, 3.875]];
        const upper = [[50.98, 3.96], [50.34, 3.8], [49.64, 3.63], [48.96, 3.52], [48.16, 3.55], [47.26, 3.73], [46.56, 3.95]];
        const arrow = [[50.58, 4.14], [51.69, 4.25], [51.33, 3.34], [51.15, 3.56], [51.23, 3.96]];
        const { g, W, H } = p;
        for (const half of [0, 1]) {   // 0: the half shown on the left side, 1: the right side
          const flip = (pts) => (half ? pts.map(([s, y]) => [97.92 - s, y]) : pts);
          g.save(); g.beginPath(); g.rect(0, half ? 0 : H / 2, W, H / 2); g.clip();
          p.poly('#eceded', flip(lower.concat(upper)), REF);
          p.poly('#eceded', flip(arrow), REF);
          g.restore();
        }
        p.leadingEdge('#d5d8db');
      },
    };
  }

  const b763f = {
    name: 'Boeing 767-300 freighter', family: '767', registration: 'N767AU',
    length: 53.67, origin: 24.0, ground: -4.6,
    body: {
      top: [[0, -0.33], [0.06, -0.13], [0.17, 0.04], [0.33, 0.2], [0.49, 0.34], [0.68, 0.465], [0.84, 0.535], [0.97, 0.62], [1.23, 0.76], [1.64, 1.21], [1.84, 1.34],
        [2.28, 1.545], [2.72, 1.74], [3.16, 1.92], [3.6, 2.09], [4.04, 2.24], [4.49, 2.37], [4.93, 2.49], [5.26, 2.57], [5.8, 2.63], [6.35, 2.66], [7.45, 2.69], [8.6, 2.705],
        [42, 2.705], [44.2, 2.67], [46.2, 2.55], [48.2, 2.31], [50.1, 1.96], [51.28, 1.65], [52.5, 1.24], [53.67, 0.78]],
      bottom: [[0, -0.37], [0.06, -0.62], [0.18, -0.78], [0.36, -0.93], [0.58, -1.08], [0.79, -1.21], [0.99, -1.325], [1.23, -1.45], [1.6, -1.61], [1.97, -1.76], [2.33, -1.9],
        [2.7, -2.02], [3.06, -2.13], [3.43, -2.23], [3.65, -2.29], [4.9, -2.58], [5.26, -2.62], [5.8, -2.67], [6.7, -2.705], [38.1, -2.705], [39.15, -2.69], [40.37, -2.6],
        [41.6, -2.43], [42.8, -2.17], [44.0, -1.91], [45.21, -1.64], [46.45, -1.385], [47.68, -1.15], [48.9, -0.91], [50.1, -0.67], [51.33, -0.41], [52.57, -0.11], [53.18, 0.07], [53.67, 0.13]],
      // plan: the published 5.03 m width, with the nose and tail in proportion to the 737's
      half: [[0, 0.03], [0.16, 0.36], [0.39, 0.6], [0.66, 0.83], [1.0, 1.07], [1.35, 1.27], [1.9, 1.54], [3.17, 1.98], [4.42, 2.27], [5.8, 2.44], [7.4, 2.515],
        [38, 2.515], [41, 2.42], [44, 2.12], [47, 1.62], [50, 1.02], [52.5, 0.52], [53.67, 0.3]],
    },
    // leading edge from the wing root and wingtip on the photograph; chords from the published area and taper
    wing: { stations: [
      { z: 0, s: 18.15, c: 11.5, t: 0.13, y: -1.3 },
      { z: 2.5, s: 19.71, c: 10.0, t: 0.125, y: -1.15 },
      { z: 7.9, s: 23.07, c: 6.7, t: 0.112, y: -0.62 },
      { z: 15.5, s: 27.81, c: 4.54, t: 0.105, y: 0.1 },
      { z: 23.4, s: 32.73, c: 2.3, t: 0.1, y: 0.85 },
      // blended winglet, a little over 3 m tall, rolling up from flat to nearly vertical
      { z: 24.2, s: 33.35, c: 2.1, t: 0.1, y: 0.98, roll: 10 },
      { z: 24.75, s: 33.9, c: 1.95, t: 0.1, y: 1.22, roll: 30, camber: 0.5 },
      { z: 25.1, s: 34.5, c: 1.75, t: 0.1, y: 1.65, roll: 55, camber: 0.3 },
      { z: 25.28, s: 35.1, c: 1.5, t: 0.1, y: 2.25, roll: 72, camber: 0 },
      { z: 25.38, s: 35.85, c: 1.2, t: 0.1, y: 3.0, roll: 80, camber: 0 },
      { z: 25.43, s: 36.5, c: 0.92, t: 0.1, y: 3.65, roll: 83, camber: 0 },
      { z: 25.45, s: 37.05, c: 0.7, t: 0.1, y: 4.18, roll: 84, camber: 0 },
    ] },
    wingPaint: { wingletFrom: 0.85, boxTo: 0.82 },
    canoes: [[5.6, 4.6], [10.8, 3.8], [14.9, 3.3], [18.8, 2.9]],
    stabilizer: [
      { z: 0, s: 45.0, c: 7.35, t: 0.095, y: 0.42, camber: 0 },
      { z: 9.31, s: 52.6, c: 1.39, t: 0.09, y: 1.63, camber: 0 },
    ],
    fin: [
      { z: 0, s: 43.14, c: 8.12, t: 0.095, y: 1.6, roll: 90, camber: 0 },
      { z: 0, s: 52.81, c: 2.24, t: 0.09, y: 11.17, roll: 90, camber: 0 },
    ],
    fairing: { s: 23.8, y: -2.15, scale: [7.0, 0.75, 3.0] },
    engines: [{ s: 21.05, y: -2.2, z: 7.75, d: 2.75, len: 4.0 }],   // CF6-80C2: lip at 18.53, cowl ends at 22.53
    gear: [
      { s: 4.49, z: 0, top: -2.4, r: 0.47, w: 0.33, gap: 0.3, strut: 0.1 },
      { s: 27.29, z: 4.65, top: -1.0, r: 0.585, w: 0.45, gap: 0.57, strut: 0.17, axles: 2, axleGap: 1.42 },
    ],
    windows: [],   // a freighter: the cabin windows are plugged
    doors: [[5.15, 1.12, -0.41, 1.55]],
    exits: [],
    cockpit: [
      [[1.23, 'crown'], [1.64, 'crown'], [2.1, 1.25], [1.77, 0.76], [1.7, 0.76], [1.6, 0.76], [1.5, 0.76], [1.4, 0.76], [1.3, 0.76]],
      [[2.15, 1.24], [2.55, 1.24], [2.38, 0.62], [1.84, 0.77]],
      [[2.66, 1.23], [2.97, 1.2], [2.99, 0.69], [2.47, 0.6]],
    ],
    joints: [0.9, 7.4, 13.9, 20.2, 26.6, 33, 39.4, 45.6],
    lights: [[0x7dffb0, 33.2, 0.95, 23.5], [0xff5a4d, 33.2, 0.95, -23.5], [0xff3b30, 21.5, 2.74, 0, 0.1], [0xff3b30, 27.5, -2.95, 0, 0.1]],
    antennas: [[14.8, 2.705, 1], [36.8, 2.705, 1], [10.5, -2.705, -1]],
    marks: { titleS: 11.7, titleY: 1.2, titleCap: 0.675, regFromTail: 11.6, regY: 1.16, bellyY: -2.05 },
    liveries: { primeair: primeair(), house: A.liveries.house() },
    /* Paint on the winglets, which the wing texture cannot carry: thin skins a centimeter or two off the
       surface, from a slanting edge back to the trailing edge, for liveries that ask for them. */
    extras(ctx) {
      const bands = ctx.livery.wingletBands;
      if (!bands) return {};
      const { THREE, X } = ctx, val = (o, k, d) => (o[k] === undefined ? d : o[k]);
      const given = ctx.spec.wing.stations.filter((st) => (st.roll || 0) > 0), secs = [];
      given.forEach((a, i) => {   // sections between the given ones, as the builder makes them
        const b = given[i + 1];
        for (let k = 0; k < (b ? 6 : 1); k++) {
          const mix = (key, d) => val(a, key, d) + (b ? (val(b, key, d) - val(a, key, d)) * k / 6 : 0);
          secs.push({ z: mix('z', 0), s: mix('s', 0), c: mix('c', 1), t: mix('t', 0.1), y: mix('y', 0), roll: mix('roll', 0), camber: mix('camber', 1) });
        }
      });
      const yt = (x) => 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4), N = 10;
      bands.forEach((band, n) => {
        const mat = ctx.mats.paint(band.color), lift = 0.012 + 0.008 * n;
        for (const side of [1, -1]) for (const face of [1, -1]) {
          const pos = [], idx = [];
          for (const st of secs) {
            const x0 = Math.min(1, Math.max(0, (st.y - band.le) / (band.te - band.le))), r = st.roll * Math.PI / 180;
            for (let j = 0; j <= N; j++) {
              const x = x0 + (1 - x0) * j / N, off = (face * yt(x) * st.t + 0.25 * x * (1 - x) * st.t * st.camber) * st.c + face * lift;
              pos.push(X(st.s) - x * st.c, st.y + off * Math.cos(r), side * (st.z - off * Math.sin(r)));
            }
          }
          for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
          ctx.add(g, mat);
        }
      });
      return {};
    },
  };

  /* ---------- KLM, traced from PH-BQB as it was painted in 2013 (the straight dark line) ---------- */
  function klm() {
    const WHITE = '#f3f3f0', BLUE = '#009bdc', DARK = '#0b2a5b', GREY = '#c9cbca';
    const LINE_TOP = A.curve([[0, -0.4], [2, -0.45], [50, -0.45], [52.5, -0.53], [55.55, -0.43], [57.6, -0.3], [59.7, -0.09], [62.78, 0.6]]);
    const LINE_BOT = A.curve([[0, -0.64], [2, -0.67], [50, -0.67], [52.5, -0.69], [55.55, -0.58], [57.6, -0.43], [59.7, -0.19], [62.78, 0.5]]);
    /* The KLM mark in units of its letter height, x from the left edge of the K, y up from the baseline:
       three letters, the bar, four dots and the cross of the crown. Returned as polygons. */
    function mark() {
      const polys = [], box = (x0, y0, x1, y1) => polys.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      box(0, 0, 0.38, 1);                                                                       // K
      polys.push([[0.38, 0.36], [0.86, 1], [1.3, 1], [0.66, 0.2]]);
      polys.push([[0.5, 0.56], [0.84, 0], [1.32, 0], [0.8, 0.82]]);
      box(1.36, 0, 1.74, 1); box(1.36, 0, 2.34, 0.3);                                           // L
      box(2.52, 0, 2.9, 1); box(3.78, 0, 4.16, 1);                                              // M
      polys.push([[2.52, 1], [2.94, 1], [3.34, 0.36], [3.74, 1], [4.16, 1], [3.5, 0], [3.18, 0]]);
      box(1.34, 1.3, 2.88, 1.55);                                                               // crown: bar
      for (const cx of [1.31, 1.843, 2.377, 2.91]) polys.push(Array.from({ length: 16 }, (_, i) => [cx + 0.216 * Math.cos(i * Math.PI / 8), 1.84 + 0.216 * Math.sin(i * Math.PI / 8)]));
      box(2.045, 2.07, 2.175, 2.45); box(1.92, 2.2, 2.3, 2.32);                                // cross
      return polys;
    }
    const MARK = mark(), MID = 2.08;
    const REF = [{ y: 1.9, s: 50.14, c: 8.69 }, { y: 12.35, s: 60.3, c: 2.41 }];   // the 777-200 fin the tail mark was traced on
    return {
      label: 'KLM', base: WHITE, dorsal: WHITE, belly: GREY,
      body(p) {
        const { g, W, H } = p, k = p.L / 62.78;
        g.fillStyle = BLUE; g.fillRect(0, 0, W, H);
        for (const side of [1, -1]) {
          p.below(side, (s) => LINE_TOP(s / k), 0, p.L, DARK);
          p.below(side, (s) => LINE_BOT(s / k), 0, p.L, GREY);
        }
      },
      titles(p) {
        const g = p.g;
        for (const side of [1, -1]) {
          // the white mark on the forward body: letters 0.62 m tall on the photograph, 0.645 m round the curve
          p.onSide(side, 11.5, 0.93, (c) => {
            const h = 0.645;
            c.fillStyle = '#ffffff';
            for (const poly of MARK) { c.beginPath(); poly.forEach(([x, y], i) => (i ? c.lineTo((x - MID) * h, y * h) : c.moveTo((x - MID) * h, y * h))); c.closePath(); c.fill(); }
          });
          p.text(side, 11.45, -1.12, 'Royal Dutch Airlines', 0.19, '#1d2b4a', { weight: 600, wide: 0.225 });
          p.text(side, p.across(side, p.tail(17.83), 0), 0.95, p.spec.registration || 'PH-BQZ', 0.4, '#ffffff', { step: 0.45 });
          // the Dutch and European flags aft of the registration
          const flag = (from, bands) => bands.forEach((col, i) => {
            const a = p.tail(from), b = p.tail(from - 0.62), y1 = 1.36 - i * 0.43 / bands.length, y0 = 1.36 - (i + 1) * 0.43 / bands.length;
            p.region(side, [[a, y0], [b, y0], [b, y1], [a, y1]], col);
          });
          flag(16.17, ['#ae1c28', '#ffffff', '#21468b']);
          flag(15.21, ['#003399']);
          p.onSide(side, p.tail(14.9), 1.145, (c) => { c.strokeStyle = '#ffcc00'; c.lineWidth = 0.035; c.setLineDash([0.035, 0.04]); c.beginPath(); c.arc(0, 0, 0.125, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); });
          // the doors are outlined in white on the blue
          g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 3;
          for (const [s, w, y0, y1] of p.spec.doors || []) {
            const yA = p.vy(side, s + w / 2, y1), yB = p.vy(side, s + w / 2, y0);
            g.beginPath(); g.roundRect(p.sx(s), Math.min(yA, yB), p.sx(w), Math.abs(yA - yB), 8); g.stroke();
          }
        }
      },
      fin(p) {
        p.fill(WHITE);
        const { g, W, H } = p, h = 1.25, s0 = 57.23, y0 = 4.86;
        for (const half of [0, 1]) {   // 0: the half shown on the left side, where the letters run aft; 1: the right side
          g.save(); g.beginPath(); g.rect(0, half ? 0 : H / 2, W, H / 2); g.clip();
          for (const poly of MARK) p.poly(BLUE, poly.map(([x, y]) => [s0 + (half ? -1 : 1) * (x - MID) * h, y0 + y * h]), REF);
          g.restore();
        }
      },
    };
  }

  const b772 = {
    name: 'Boeing 777-200ER', family: '777', registration: 'PH-BQZ',
    length: 62.78, origin: 29.0, ground: -5.5,
    body: {
      top: [[0, -0.5], [0.07, -0.36], [0.2, -0.1], [0.38, 0.12], [0.64, 0.34], [0.9, 0.49], [1.07, 0.56], [2.02, 1.105], [2.37, 1.3], [2.8, 1.5], [3.23, 1.68], [3.66, 1.85],
        [4.09, 2.0], [4.53, 2.13], [4.96, 2.26], [5.39, 2.37], [5.82, 2.47], [6.26, 2.56], [6.69, 2.65], [7.12, 2.72], [7.56, 2.79], [7.99, 2.86], [9.64, 2.93], [11.39, 3.04],
        [13.14, 3.08], [14.9, 3.1], [48, 3.1], [51, 3.06], [54, 2.9], [57, 2.62], [59, 2.37], [61, 1.95], [62.78, 1.5]],
      bottom: [[0, -0.56], [0.06, -0.8], [0.18, -1.02], [0.39, -1.2], [0.69, -1.38], [1.03, -1.54], [1.45, -1.71], [1.87, -1.865], [2.3, -2.0], [2.72, -2.13], [3.15, -2.26],
        [3.57, -2.36], [4.0, -2.46], [4.21, -2.52], [6.92, -2.92], [8.65, -3.0], [11.26, -3.06], [14.76, -3.09], [16, -3.1], [42, -3.1], [43.8, -3.08], [45.7, -2.97], [47.6, -2.73],
        [50.45, -2.14], [53.3, -1.54], [56.2, -0.94], [58.15, -0.42], [61.07, 0.145], [62.78, 0.635]],
      // plan: the published 6.20 m circle; the nose is as wide as it is tall, the tail narrows to a vertical blade
      half: [[0, 0.03], [0.07, 0.24], [0.2, 0.47], [0.38, 0.67], [0.64, 0.87], [1.03, 1.05], [1.45, 1.25], [2.02, 1.51], [2.8, 1.83], [3.66, 2.12], [4.53, 2.35], [5.82, 2.62],
        [6.92, 2.81], [8.65, 2.95], [11.3, 3.05], [13.5, 3.1], [46.5, 3.1], [50, 2.95], [53, 2.5], [56, 1.82], [59, 1.02], [61, 0.48], [62.2, 0.18], [62.78, 0.06]],
    },
    // plan from the published span, area, taper and sweep, placed on the measured wingtip and main wheels
    wing: { stations: [
      { z: 0, s: 18.86, c: 15.5, t: 0.13, y: -1.75 },
      { z: 3.1, s: 21.03, c: 13.4, t: 0.125, y: -1.5 },
      { z: 9.75, s: 25.69, c: 8.89, t: 0.11, y: -0.78 },
      { z: 20, s: 32.87, c: 5.39, t: 0.1, y: 0.25 },
      { z: 30.0, s: 39.88, c: 1.98, t: 0.095, y: 1.22 },
      { z: 30.47, s: 40.45, c: 1.35, t: 0.09, y: 1.27 },
    ] },
    wingPaint: { wingletFrom: 1, boxTo: 0.9, flaps: [[0.1, 0.3], [0.34, 0.62]], aileron: [0.66, 0.86] },
    canoes: [[6.2, 5.6], [13.4, 4.4], [18.6, 3.8], [23.6, 3.2]],
    stabilizer: [
      { z: 0, s: 52.4, c: 7.6, t: 0.095, y: 0.9, camber: 0 },
      { z: 10.7, s: 61.4, c: 2.18, t: 0.09, y: 1.95, camber: 0 },
    ],
    fin: [
      { z: 0, s: 50.14, c: 8.69, t: 0.095, y: 1.9, roll: 90, camber: 0 },
      { z: 0, s: 60.3, c: 2.41, t: 0.09, y: 12.35, roll: 90, camber: 0 },
    ],
    dorsal: [
      { z: 0, s: 49.9, c: 4.0, t: 0.03, y: 2.95, roll: 90, camber: 0 },
      { z: 0, s: 50.75, c: 3.0, t: 0.05, y: 3.15, roll: 90, camber: 0 },
      { z: 0, s: 51.6, c: 1.5, t: 0.09, y: 3.45, roll: 90, camber: 0 },
    ],
    fairing: { s: 28.5, y: -2.4, scale: [9.5, 0.9, 3.75] },
    // GE90-94B: lip at 20.93, cowl ends at 25.74. The cowl is so large that it sits close under the wing, so the
    // pylon is a low box from the top of the cowl to the underside of the wing.
    engines: [{ s: 23.96, y: -2.6, z: 9.6, d: 3.9, len: 4.81, pylon: { at: [-1.5, 1.55, 0], size: [6.0, 0.6, 0.36], tilt: -0.04 } }],
    gear: [
      { s: 5.93, z: 0, top: -2.7, r: 0.53, w: 0.4, gap: 0.37, strut: 0.12 },
      { s: 31.74, z: 5.49, top: -1.3, r: 0.66, w: 0.5, gap: 0.7, strut: 0.2, axles: 3, axleGap: 1.45 },
    ],
    windows: [
      { from: 8.75, to: 15.0, pitch: 0.5334, y0: 0.33, y1: 0.72, w: 0.24 },
      { from: 15.68, to: 16.1, pitch: 0.5334, y0: 0.33, y1: 0.72, w: 0.24 },
      { from: 20.03, to: 22.95, pitch: 0.5334, y0: 0.33, y1: 0.72, w: 0.24 },
      { from: 23.77, to: 28.3, pitch: 0.5334, y0: 0.33, y1: 0.72, w: 0.24 },
      { from: 29.1, to: 36.5, pitch: 0.5334, y0: 0.33, y1: 0.72, w: 0.24 },
      { from: 38.55, to: 48.45, pitch: 0.5334, y0: 0.33, y1: 0.72, w: 0.24 },
    ],
    doors: [[6.3, 1.26, -0.54, 1.51], [16.64, 1.24, -0.52, 1.54], [36.7, 1.2, -0.52, 1.5], [49.02, 1.08, -0.5, 1.51]],
    exits: [],
    cockpit: [
      [[1.07, 'crown'], [2.02, 'crown'], [2.21, 1.04], [2.05, 0.63], [1.9, 0.6], [1.7, 0.58], [1.5, 0.57], [1.3, 0.56], [1.15, 0.56]],
      [[2.24, 1.04], [2.73, 1.07], [2.63, 0.45], [2.08, 0.63]],
      [[2.82, 1.04], [3.23, 1.01], [3.24, 0.52], [2.72, 0.42]],
    ],
    joints: [1.0, 6.2, 12.5, 19, 25.5, 32, 38.5, 45, 51.5, 57],
    lights: [[0x7dffb0, 40.6, 1.3, 30.4], [0xff5a4d, 40.6, 1.3, -30.4], [0xff3b30, 22, 3.14, 0, 0.1], [0xff3b30, 33, -3.42, 0, 0.1]],
    antennas: [[10, 3.1, 1], [36, 3.1, 1], [14, -3.1, -1]],
    marks: { titleS: 13.4, titleY: 1.39, titleCap: 0.77, regFromTail: 13.25, regY: 1.33, bellyY: -2.35 },
    liveries: { klm: klm(), house: A.liveries.house() },
  };

  Object.assign(window.FLEET, { b763f, b772 });
})();
