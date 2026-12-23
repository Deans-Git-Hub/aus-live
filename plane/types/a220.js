/* The Airbus A220-300 (Bombardier CS300). The side view was measured from a photograph of Delta's N328DU rolling
   out at Santa Barbara (ref-a220/c2.jpg), which is 7.6 degrees off side-on, seen from slightly behind: the scale
   (56.4 px per meter) comes from the 15.23 m wheelbase, and stations of things on the near side were corrected
   for that angle. The nose profile and flight deck glass were re-measured on a sharper true side-on photograph of
   N316DU lifting off at San Francisco (ref-a220/c1.jpg), turned back by its 4 degrees of pitch. The top view (half widths, wing and tailplane plan, engine spacing) and the lettered stations
   (nose wheel 3.40 m, engine lip 12.17 m, wing root 13.04 m, tailplane tip 37.83 m) come from the general
   dimensions figure and table in Airbus's A220 Aircraft Characteristics Publication. */
(function () {
  const A = window.Aircraft;
  const a223 = {
    name: 'Airbus A220-300', family: 'A220', registration: 'N223AU',
    length: 38.69, origin: 17.6, ground: -3.72,
    body: {
      // 3.72 m tall and 3.505 m wide; a low, pointed nose under a long sloping roof line
      top: [[0, -0.863], [0.045, -0.73], [0.177, -0.545], [0.344, -0.36], [0.516, -0.225], [0.69, -0.115], [0.864, -0.025], [1.038, 0.09], [1.379, 0.31], [1.727, 0.53], [2.076, 0.72], [2.425, 0.89], [2.777, 1.05], [3.13, 1.17], [3.485, 1.29], [3.84, 1.395], [4.197, 1.487], [4.73, 1.6], [5.38, 1.705], [5.93, 1.765], [7.03, 1.825], [7.97, 1.85], [9, 1.86], [25, 1.86], [27, 1.8], [30, 1.72], [34, 1.6], [36, 1.55], [38.69, 1.25]],
      bottom: [[0, -0.88], [0.065, -1.02], [0.222, -1.17], [0.41, -1.286], [0.784, -1.442], [1.155, -1.56], [1.52, -1.64], [1.89, -1.71], [2.25, -1.753], [2.62, -1.78], [2.98, -1.795], [4, -1.84], [5.5, -1.86], [25.5, -1.86], [26.6, -1.8], [28.5, -1.355], [30.83, -0.755], [33.51, -0.145], [36.2, 0.287], [38.34, 0.53], [38.69, 0.6]],
      half: [[0, 0.02], [0.1, 0.3], [0.24, 0.5], [0.6, 0.81], [1.0, 1.0], [1.55, 1.19], [2.1, 1.32], [2.74, 1.43], [3.93, 1.6], [5.1, 1.69], [6.3, 1.73], [7.5, 1.7525], [29.1, 1.7525], [30.5, 1.66], [32, 1.45], [33.1, 1.24], [34.8, 1.05], [36.5, 0.83], [37.7, 0.5], [38.69, 0.18]],
    },
    wing: { stations: [
      { z: 0, s: 12.9, c: 7.0, t: 0.13, y: -1.3 },
      { z: 1.75, s: 13.5, c: 6.4, t: 0.13, y: -1.15 },
      { z: 2.6, s: 14.63, c: 5.26, t: 0.125, y: -1.07 },
      { z: 6.25, s: 16.58, c: 3.31, t: 0.115, y: -0.72 },
      { z: 15.5, s: 21.53, c: 1.71, t: 0.1, y: 0.5 },
      // a short canted wingtip, swept well back
      { z: 15.9, s: 21.75, c: 1.55, t: 0.1, y: 0.56, roll: 12, camber: 0.5 },
      { z: 16.3, s: 22.1, c: 1.35, t: 0.1, y: 0.78, roll: 38, camber: 0.3 },
      { z: 16.75, s: 22.75, c: 1.05, t: 0.1, y: 1.25, roll: 50, camber: 0 },
      { z: 17.15, s: 23.4, c: 0.75, t: 0.1, y: 1.7, roll: 52, camber: 0 },
      { z: 17.5, s: 24.0, c: 0.4, t: 0.1, y: 2.05, roll: 54, camber: 0 },
    ] },
    wingPaint: { wingletFrom: 0.875, boxTo: 0.84 },
    canoes: [[4.4, 2.6], [8.2, 2.3], [12.0, 2.0]],
    stabilizer: [
      { z: 0, s: 31.97, c: 3.85, t: 0.095, y: 0.7, camber: 0 },
      { z: 5.85, s: 36.3, c: 1.45, t: 0.09, y: 1.1, camber: 0 },
      { z: 6.1, s: 36.6, c: 1.15, t: 0.09, y: 1.12, camber: 0 },
    ],
    fin: [
      { z: 0, s: 30.98, c: 4.95, t: 0.095, y: 1.8, roll: 90, camber: 0 },
      { z: 0, s: 36.0, c: 1.76, t: 0.09, y: 7.68, roll: 90, camber: 0 },
    ],
    dorsal: [
      { z: 0, s: 29.5, c: 3.5, t: 0.03, y: 1.72, roll: 90, camber: 0 },
      { z: 0, s: 30.66, c: 2.3, t: 0.045, y: 2.3, roll: 90, camber: 0 },
      { z: 0, s: 31.9, c: 1.0, t: 0.1, y: 2.9, roll: 90, camber: 0 },
    ],
    // PW1500G geared turbofans: 2.4 m cowls that look a size too big for the body; the core nozzle is in extras
    engines: [{ s: 14.48, y: -1.985, z: 5.44, d: 2.42, len: 3.66, core: false, pylon: { at: [-0.62, 1.1, 0], size: [3.0, 0.5, 0.3] } }],
    // the belly fairing runs from ahead of the wing to well behind it and is painted with the underside
    fairing: { s: 16.9, y: -1.45, scale: [6.2, 0.58, 2.05] },
    gear: [
      { s: 3.4, z: 0, top: -1.7, r: 0.34, w: 0.21, gap: 0.2, strut: 0.07 },
      { s: 18.63, z: 3.365, top: -1.2, r: 0.53, w: 0.38, gap: 0.42, strut: 0.13 },
    ],
    // tall oval windows at 0.53 m pitch; one blank and one overwing exit break the row
    windows: [
      { from: 5.93, to: 14.75, pitch: 0.533, y0: 0.27, y1: 0.69, w: 0.28 },
      { from: 16.38, to: 16.5, pitch: 0.533, y0: 0.27, y1: 0.69, w: 0.28 },
      { from: 17.29, to: 28.3, pitch: 0.543, y0: 0.27, y1: 0.69, w: 0.28 },
    ],
    // the forward door is the left (boarding) door; the service door opposite sits 0.5 m further forward and is shorter
    doors: [[4.82, 0.9, -0.5, 1.42], [29.5, 0.88, -0.57, 1.25]],
    exits: [{ s: 15.28, w: 0.58, y0: -0.1, y1: 0.99 }],
    // big flight deck glass: a windshield that wraps over the roof line and one long side window each side
    cockpit: [
      [[1.0, 'crown'], [2.3, 'crown'], [2.46, 0.78], [2.14, 0.34], [1.8, 0.25], [1.5, 0.17], [1.25, 0.1], [1.08, 0.05]],
      [[2.56, 0.79], [3.1, 0.79], [3.14, 0.26], [2.66, 0.18], [2.22, 0.33]],
    ],
    joints: [1.3, 4.0, 7.6, 11.2, 14.8, 18.4, 22, 25.6, 29.2, 32.8, 35.6],
    lights: [[0x7dffb0, 22.2, 0.55, 15.7], [0xff5a4d, 22.2, 0.55, -15.7], [0xff3b30, 14.5, 1.89, 0, 0.08], [0xff3b30, 20.5, -2.2, 0, 0.08]],
    antennas: [[8.5, 1.86, 1], [20.5, 1.86, 1], [9.5, -1.86, -1]],
    marks: { titleS: 9.15, titleY: 0.92, titleCap: 0.46, regFromTail: 11.05, regY: 0.81, bellyY: -1.45 },
    liveries: { delta: A.liveries.delta(), house: A.liveries.house() },
    extras(ctx) {
      const { THREE, add, X, mats, spec, bodyAt } = ctx;
      // the APU exhaust: the end of the tail cone is bare metal
      {
        const pos = [], idx = [], N = 6, M = 40, s0 = spec.length - 0.55, s1 = spec.length + 0.02;
        for (let i = 0; i <= N; i++) {
          const s = s0 + (s1 - s0) * i / N, b = bodyAt(Math.min(s, spec.length));
          for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI * 2; pos.push(X(s), b.c + (b.h + 0.012) * Math.sin(a), (b.w + 0.012) * Math.cos(a)); }
        }
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        add(g, mats.steel);
      }
      // core nozzle and plug behind each fan cowl, about a meter of it showing
      const turned = (pts) => { const g = new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(q[0], q[1])), 40); g.rotateZ(-Math.PI / 2); return g; };
      for (const e of spec.engines) {
        const rear = e.s + 1.2 * e.len / 3.25;
        for (const side of [1, -1]) {
          const nozzle = add(turned([[0.72, 1.2], [0.66, 0.4], [0.58, -0.4], [0.46, -0.95]]), mats.steel);
          const plug = add(turned([[0.34, -0.85], [0.2, -1.15], [0, -1.45]]), mats.steel);
          for (const m of [nozzle, plug]) m.position.set(X(rear), e.y, side * e.z);
        }
      }
      // the satellite antenna fairing on the roof
      const dome = add(new THREE.SphereGeometry(1, 28, 16), mats.white);
      dome.scale.set(1.15, 0.3, 0.55); dome.position.set(X(25.5), 1.84, 0);
    },
  };

  Object.assign(window.FLEET, { a223 });
})();
