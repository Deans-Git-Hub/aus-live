/* The Embraer E175 with the enhanced (tall, canted) wingtips that SkyWest flies for Delta Connection, United
   Express and American Eagle. The side view was measured from a level side-on photograph of N292SY
   (ref-e175/full.jpg: scale 79.4 px per meter from the 11.40 m wheelbase). The top view (half widths, wing and
   tailplane plan) comes from the three-view in Embraer's Airport Planning Manual APM-2259, which also gave the
   wheelbase, the 4.13 m nose wheel station, the 10.58 m engine lip station, the 5.20 m track and the spans. */
(function () {
  const A = window.Aircraft;

  /* Delta Connection wears the Delta livery with a small letterspaced CONNECTION under the wordmark, offset to
     the reader's right on both sides. */
  const deltaConnection = (() => {
    const base = A.liveries.delta();
    return Object.assign({}, base, {
      label: 'Delta Connection',
      titles(p) {
        base.titles.call(this, p);
        const m = p.marks, k = m.titleCap / 0.31;
        for (const side of [1, -1]) p.text(side, p.across(side, m.titleS, 2.05 * k), m.titleY - 0.82 * k, 'CONNECTION', 0.19 * k, '#22304f', { step: 0.298 * k, weight: 500 });
      },
    });
  })();

  const e175 = {
    name: 'Embraer E175', family: 'E-Jet', registration: 'N175AU',
    length: 31.68, origin: 14.4, ground: -3.0,
    body: {
      // 3.35 m tall and 3.01 m wide; the nose tip sits low and the roof line climbs for five meters
      top: [[0, -0.87], [0.16, -0.6], [0.385, -0.38], [0.6, -0.22], [1.06, 0.09], [1.51, 0.395], [1.71, 0.54], [2.23, 0.77], [2.7, 0.98], [2.94, 1.11], [3.31, 1.26], [3.75, 1.42], [4.2, 1.535], [4.65, 1.6], [5.1, 1.64], [5.55, 1.66], [6.45, 1.675], [23.6, 1.675], [26, 1.62], [28, 1.53], [29.9, 1.41], [31.68, 1.12]],
      bottom: [[0, -0.89], [0.07, -1.05], [0.25, -1.18], [0.6, -1.27], [1.06, -1.37], [1.51, -1.43], [2.23, -1.52], [3.2, -1.6], [4.5, -1.66], [5.5, -1.675], [19, -1.675], [20.3, -1.64], [21.57, -1.54], [22.9, -1.27], [24.68, -0.89], [26.46, -0.49], [28.23, -0.07], [30, 0.35], [30.9, 0.57], [31.68, 0.66]],
      half: [[0, 0.02], [0.13, 0.28], [0.35, 0.5], [0.62, 0.68], [1.21, 0.945], [1.75, 1.1], [2.29, 1.24], [2.83, 1.32], [3.36, 1.375], [4.23, 1.45], [4.98, 1.49], [5.6, 1.505], [22.2, 1.505], [23.1, 1.47], [24.33, 1.32], [25.5, 1.2], [26.83, 0.89], [27.88, 0.67], [28.95, 0.57], [29.9, 0.46], [30.87, 0.31], [31.68, 0.19]],
    },
    wing: { stations: [
      { z: 0, s: 11.62, c: 4.9, t: 0.14, y: -0.95 },
      { z: 1.5, s: 12.33, c: 4.2, t: 0.135, y: -0.84 },
      { z: 4.65, s: 13.83, c: 2.75, t: 0.12, y: -0.6 },
      { z: 12.21, s: 17.42, c: 1.26, t: 0.1, y: -0.03 },
      // enhanced wingtip: swept back and canted up about 50 degrees, tip 4.88 m above the ground
      { z: 12.6, s: 17.62, c: 1.15, t: 0.1, y: 0.05, roll: 15, camber: 0.5 },
      { z: 12.95, s: 17.85, c: 1.05, t: 0.1, y: 0.25, roll: 38, camber: 0.3 },
      { z: 13.4, s: 18.2, c: 0.9, t: 0.1, y: 0.72, roll: 47, camber: 0 },
      { z: 13.9, s: 18.65, c: 0.68, t: 0.1, y: 1.35, roll: 50, camber: 0 },
      { z: 14.33, s: 19.03, c: 0.38, t: 0.1, y: 1.88, roll: 52, camber: 0 },
    ] },
    wingPaint: { wingletFrom: 0.84, boxTo: 0.8 },
    canoes: [[3.3, 2.2], [5.8, 1.9], [8.5, 1.6]],
    stabilizer: [
      { z: 0, s: 26.23, c: 3.61, t: 0.095, y: 0.5, camber: 0 },
      { z: 4.74, s: 29.66, c: 1.45, t: 0.09, y: 1.38, camber: 0 },
      { z: 5.0, s: 30.05, c: 1.1, t: 0.09, y: 1.43, camber: 0 },
    ],
    fin: [
      { z: 0, s: 24.92, c: 5.01, t: 0.095, y: 1.5, roll: 90, camber: 0 },
      { z: 0, s: 30.01, c: 1.14, t: 0.09, y: 6.75, roll: 90, camber: 0 },
    ],
    dorsal: [
      { z: 0, s: 23.4, c: 3.6, t: 0.03, y: 1.55, roll: 90, camber: 0 },
      { z: 0, s: 24.72, c: 2.4, t: 0.045, y: 2.1, roll: 90, camber: 0 },
      { z: 0, s: 26.03, c: 1.1, t: 0.1, y: 2.645, roll: 90, camber: 0 },
    ],
    // CF34-8E: a short fan cowl well ahead of the wing; the short core nozzle is added in extras
    engines: [{ s: 12.09, y: -1.68, z: 3.95, d: 1.62, len: 2.39, core: false, pylon: { at: [-0.8, 0.78, 0], size: [2.0, 0.42, 0.22] } }],
    gear: [
      { s: 4.13, z: 0, top: -1.45, r: 0.28, w: 0.18, gap: 0.18, strut: 0.06 },
      { s: 15.53, z: 2.6, top: -1.1, r: 0.475, w: 0.33, gap: 0.36, strut: 0.1 },
    ],
    // 20 windows a side at 0.80 m pitch, with wider gaps where the body plugs went in
    windows: [
      { from: 6.54, to: 13.9, pitch: 0.803, y0: 0.46, y1: 0.76, w: 0.27 },
      { from: 14.69, to: 18.0, pitch: 0.803, y0: 0.46, y1: 0.76, w: 0.27 },
      { from: 18.86, to: 22.17, pitch: 0.803, y0: 0.46, y1: 0.76, w: 0.27 },
    ],
    doors: [[4.72, 0.97, -0.435, 1.43], [23.02, 0.84, -0.39, 1.44]],
    exits: [],
    // a steeply raked windshield that wraps over the roof line, a narrow pillar, then one side window
    cockpit: [
      [[1.68, 'crown'], [2.36, 'crown'], [2.68, 0.91], [2.28, 0.47], [2.1, 0.47], [1.95, 0.48], [1.8, 0.5], [1.72, 0.5]],
      [[2.76, 0.92], [3.24, 0.9], [3.24, 0.445], [2.54, 0.51]],
    ],
    joints: [1.1, 3.9, 6.2, 9.4, 12.6, 15.8, 19, 22.2, 25.2, 28.4],
    lights: [[0x7dffb0, 17.9, 0.02, 12.4], [0xff5a4d, 17.9, 0.02, -12.4], [0xff3b30, 12.5, 1.7, 0, 0.07], [0xff3b30, 17.5, -1.9, 0, 0.07]],
    antennas: [[7.6, 1.675, 1], [17.2, 1.675, 1], [8.6, -1.675, -1]],
    marks: { titleS: 8.24, titleY: 0.92, titleCap: 0.31, regFromTail: 10.04, regY: 0.89, bellyY: -1.25 },
    liveries: { delta: deltaConnection, house: A.liveries.house() },
    extras(ctx) {
      const { THREE, add, X, mats, spec, bodyAt } = ctx;
      // the APU exhaust: the last meter of the tail cone is bare metal
      {
        const pos = [], idx = [], N = 8, M = 40, s0 = spec.length - 1.1, s1 = spec.length + 0.02;
        for (let i = 0; i <= N; i++) {
          const s = s0 + (s1 - s0) * i / N, b = bodyAt(Math.min(s, spec.length));
          for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI * 2; pos.push(X(s), b.c + (b.h + 0.012) * Math.sin(a), (b.w + 0.012) * Math.cos(a)); }
        }
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        add(g, mats.steel);
      }
      // the satellite antenna fairing on the roof
      const dome = add(new THREE.SphereGeometry(1, 28, 16), mats.white);
      dome.scale.set(0.95, 0.2, 0.45); dome.position.set(X(16.4), 1.67, 0);
      // the fairing where the wing meets the body: painted with the body above the cheat line, belly color below
      const F = { s: 14.6, y: -1.3, scale: [5.7, 0.56, 1.8] }, cut = Math.acos(Math.max(-1, Math.min(1, (spec.marks.bellyY - F.y) / F.scale[1])));
      for (const [from, len, mat] of [[0, cut, mats.white], [cut, Math.PI - cut, mats.belly]]) {
        const f = add(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, from, len), mat);
        f.scale.set(...F.scale); f.position.set(X(F.s), F.y, 0);
      }
      // core nozzle and plug behind each fan cowl, about 0.85 m of it showing
      for (const e of spec.engines) {
        const rear = e.s + 1.2 * e.len / 3.25;
        for (const side of [1, -1]) {
          const turned = (pts) => { const g = new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), 36); g.rotateZ(-Math.PI / 2); return g; };
          const nozzle = add(turned([[0.5, 0.9], [0.46, 0.3], [0.41, -0.35], [0.33, -0.8]]), mats.steel);
          const plug = add(turned([[0.24, -0.7], [0.14, -0.98], [0, -1.2]]), mats.steel);
          for (const m of [nozzle, plug]) m.position.set(X(rear), e.y, side * e.z);
        }
      }
    },
  };

  Object.assign(window.FLEET, { e175 });
})();
