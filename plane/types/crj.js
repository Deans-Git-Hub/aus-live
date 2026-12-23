/* The Bombardier CRJ-700 and CRJ-900: two engines high on the rear body and a T-tail.
   The CRJ-700's side view was measured from a photograph of N706PS in American Eagle colors
   (../ref-crj/full.jpg). That photograph is taken from about 14 degrees behind side-on, so every pixel was put
   through a fitted camera (200 m away, level with a point 49 m behind the main wheels) before it became a station.
   The top view (wing, tailplane, body width, engine spacing) is from the drawings in Bombardier's CRJ900 Airport
   Planning Manual, CSP C-020, which shares the wing, nose and tail with the 700.
   The CRJ-900 is the same airframe with two body plugs, 2.29 m ahead of the wing and 1.57 m behind it.
   The real aircraft stands 1.6 degrees nose down. The builder stands every type level, so the ground here is a
   compromise: the nose leg is about 0.2 m longer than life and the main legs about 0.2 m shorter. */
(function () {
  const A = window.Aircraft;

  /* ---------- American Eagle, traced from the same photograph ---------- */
  function american() {
    const SILVER = '#c6cbd1', PALE = '#e3e6e9', SHADE = '#bcc1c8', RED = '#c9202c', BLUE = '#1276c9', NAVY = '#17305c', INK = '#22364f', WHITE = '#f4f5f6';
    const FONT = '"Hanken Grotesk", "Helvetica Neue", Helvetica, Arial, sans-serif';
    // the stripes of the tail carry on down the rear body, behind a line that leans back at about 45 degrees
    const BANDS = [[0.97, 1.6, PALE], [0.6, 0.97, RED], [0.2, 0.6, PALE], [-0.2, 0.2, RED], [-0.55, -0.2, PALE], [-0.92, -0.55, SHADE], [-1.6, -0.92, SILVER]];
    return {
      label: 'American Eagle', base: SILVER, dorsal: SILVER, stab: SILVER, winglet: SILVER,
      body(p) {
        const { g, W, H } = p;
        for (const [y0, y1] of [[H, H * 0.88], [0, H * 0.12]]) {   // a little shade under the belly
          const grad = g.createLinearGradient(0, y0, 0, y1);
          grad.addColorStop(0, 'rgba(120,126,134,0.45)'); grad.addColorStop(1, 'rgba(120,126,134,0)');
          g.fillStyle = grad; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
        }
        const front = (y) => p.tail(4.89) + 0.96 * y, end = p.tail(0.98);
        for (const side of [1, -1]) for (const [y0, y1, col] of BANDS) p.region(side, [[front(y0), y0], [front(y1), y1], [end, y1], [end, y0]], col);
        g.fillStyle = '#55585d'; g.fillRect(p.sx(end), 0, W - p.sx(end), H);   // the bare metal cone round the APU exhaust
      },
      titles(p) {
        const { g } = p, reg = p.spec.registration || 'N700AU';
        g.font = `500 100px ${FONT}`;
        const wide = 70 * 6.04 / g.measureText('American Eagle').width;   // the title is 6.04 m long on the real aircraft
        for (const side of [1, -1]) {
          p.text(side, 10.18, -0.47, 'American Eagle', 0.58, INK, { wide, weight: 500 });
          // the flight symbol, always on the nose side of the title: a red blade, a blue blade, a white head between
          p.onSide(side, p.across(side, 6.56, -0.43), -0.63, (c) => {
            const shape = (col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
            shape(RED, [[0.01, 0.02], [0.34, 0.02], [0.45, 0.11], [0.46, 0.29], [0.405, 0.37], [0.3, 0.35]]);
            shape(WHITE, [[0.2, 0.4], [0.28, 0.46], [0.55, 0.49], [0.53, 0.4], [0.38, 0.37]]);
            shape('#3b9be3', [[0.43, 0.49], [0.62, 0.53], [0.83, 0.8], [0.7, 0.8]]);
            shape(BLUE, [[0.43, 0.49], [0.62, 0.53], [0.7, 0.63], [0.54, 0.63]]);
          });
          p.text(side, p.tail(9.04), -0.5, reg, 0.28, INK, { step: 0.245, weight: 600 });
          // the flag ahead of the registration, its blue corner toward the nose
          p.onSide(side, p.across(side, p.tail(10.3), -0.3), -0.47, (c) => {
            for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? WHITE : '#b8303a'; c.fillRect(0, i * 0.04, 0.6, 0.04); }
            c.fillStyle = '#2b3f77'; c.fillRect(side > 0 ? 0.36 : 0, 0.12, 0.24, 0.16);
          });
        }
      },
      fin(p) {
        const le = (y) => 25.2 + (y - 0.6) * 1.03 - 0.3, te = (y) => 28.95 + (y - 0.6) * 0.6 + 0.3, split = (y) => 27.57 + (y - 1.37) * 0.7;
        const band = (col, y0, y1, a, b) => p.poly(col, [[a(y0), y0], [b(y0), y0], [b(y1), y1], [a(y1), y1]]);
        p.fill(PALE);
        band(RED, 0.66, 1.0, le, te);
        for (const y of [1.32, 2.06, 2.79]) {
          band(RED, y, y + 0.36, split, te);
          band(SHADE, y + 0.36, y + 0.54, split, te);           // each pale stripe is shaded along its top
          band(WHITE, y - 0.04, y + 0.75, le, split);
          band(BLUE, y, y + 0.31, le, split);                   // the blue field: bright where the red runs, navy between
          band(NAVY, y + 0.37, y + 0.68, le, split);
        }
        band(PALE, 3.17, 4.2, le, te);
        p.leadingEdge('#c3c8ce');
      },
    };
  }

  const crj7 = {
    name: 'Bombardier CRJ-700', family: 'CRJ', registration: 'N700AU',
    length: 29.64, origin: 15.2, ground: -2.6,
    body: {
      top: [[0, -0.67], [0.03, -0.6], [0.15, -0.49], [0.27, -0.41], [0.51, -0.26], [0.75, -0.11], [0.98, 0], [1.22, 0.12], [1.46, 0.23], [1.7, 0.33], [1.93, 0.51], [2.17, 0.67], [2.41, 0.83], [2.55, 0.88], [2.79, 1.01], [2.93, 1.05], [3.17, 1.15], [3.4, 1.23], [3.64, 1.27], [3.88, 1.31], [4.35, 1.33], [5, 1.345], [24.5, 1.345], [25.5, 1.3], [26.5, 1.15], [27.5, 0.92], [28.66, 0.57], [29.3, 0.42], [29.64, 0.31]],
      bottom: [[0, -0.71], [0.03, -0.78], [0.15, -0.88], [0.27, -0.94], [0.51, -1.02], [0.98, -1.14], [1.46, -1.22], [1.93, -1.29], [2.41, -1.32], [3.4, -1.345], [21, -1.345], [22, -1.33], [23, -1.28], [23.91, -1.2], [24.81, -1.07], [25.71, -0.94], [26.61, -0.79], [27.86, -0.46], [28.66, -0.24], [29.64, 0.15]],
      half: [[0, 0.03], [0.05, 0.1], [0.275, 0.33], [0.795, 0.61], [1.315, 0.86], [1.83, 1.04], [2.35, 1.17], [2.87, 1.26], [3.39, 1.315], [3.91, 1.345], [21.3, 1.345], [23.34, 1.3], [24.38, 1.17], [25.42, 0.97], [26.46, 0.73], [27.5, 0.52], [28.54, 0.34], [29.64, 0.12]],
    },
    wing: { stations: [
      { z: 0, s: 12.69, c: 5.57, t: 0.13, y: -1.25 },
      { z: 1.345, s: 13.45, c: 4.84, t: 0.13, y: -1.2 },
      { z: 4.72, s: 15.36, c: 3.14, t: 0.115, y: -1.08 },
      { z: 11.1, s: 18.97, c: 1.36, t: 0.1, y: -0.85 },
      // the winglet: about 1.3 m tall, leaning out some 15 degrees
      { z: 11.3, s: 19.15, c: 1.22, t: 0.1, y: -0.82, roll: 28, camber: 0.5 },
      { z: 11.42, s: 19.42, c: 1.05, t: 0.1, y: -0.68, roll: 60, camber: 0.2 },
      { z: 11.53, s: 19.95, c: 0.75, t: 0.1, y: -0.2, roll: 75, camber: 0 },
      { z: 11.62, s: 20.45, c: 0.38, t: 0.1, y: 0.47, roll: 76, camber: 0 },
    ] },
    wingPaint: { flaps: [[0.11, 0.37], [0.4, 0.66]], aileron: [0.68, 0.86], spoilers: [[0.13, 0.22], [0.24, 0.35], [0.42, 0.52], [0.54, 0.64]], box: [0.16, 0.6], boxTo: 0.86 },
    canoes: [[3.3, 1.7], [6.2, 1.5], [8.6, 1.3]],
    // the tailplane sits on top of the fin, tips drooping about 5 degrees
    stabilizer: [
      { z: 0, s: 28.45, c: 2.55, t: 0.09, y: 3.86, camber: 0 },
      { z: 4.27, s: 31.16, c: 1.22, t: 0.09, y: 3.47, camber: 0 },
    ],
    fin: [
      { z: 0, s: 25.2, c: 3.75, t: 0.11, y: 0.6, roll: 90, camber: 0 },
      { z: 0, s: 28.6, c: 2.33, t: 0.1, y: 3.9, roll: 90, camber: 0 },
    ],
    dorsal: [
      { z: 0, s: 24.5, c: 3.3, t: 0.03, y: 1.25, roll: 90, camber: 0 },
      { z: 0, s: 25.55, c: 2.0, t: 0.06, y: 1.6, roll: 90, camber: 0 },
      { z: 0, s: 26.5, c: 0.9, t: 0.12, y: 1.95, roll: 90, camber: 0 },
    ],
    fairing: { s: 17.4, y: -0.98, scale: [5.0, 0.6, 1.5] },
    // CF34-8C5: lip at 21.75, end of the cowl at 24.05, tip of the exhaust plug at 25.6
    engines: [{ s: 23.2, y: 0.63, z: 2.3, d: 1.5, len: 2.3, pylon: { at: [-0.45, 0, -0.95], size: [3.1, 0.28, 0.95] } }],
    gear: [
      { s: 2.16, z: 0, top: -1.15, r: 0.26, w: 0.17, gap: 0.125, strut: 0.055 },
      { s: 17.18, z: 2.035, top: -1.1, r: 0.457, w: 0.3, gap: 0.26, strut: 0.09 },
    ],
    windows: [{ from: 5.78, to: 20.95, pitch: 0.787, y0: 0.22, y1: 0.52, w: 0.25 }],
    doors: [[4.33, 1.06, -0.69, 1.2]],
    exits: [{ s: 15.81, w: 0.53, y0: -0.35, y1: 0.72 }],
    cockpit: [
      [[1.62, 'crown'], [2.5, 'crown'], [2.83, 0.72], [2.45, 0.33], [2.2, 0.31], [1.95, 0.3], [1.75, 0.3]],
      [[2.55, 0.35], [2.9, 0.7], [3.46, 0.67], [3.41, 0.34]],
    ],
    joints: [1.0, 4.0, 8.0, 12.0, 16.0, 20.0, 24.2],
    lights: [[0x7dffb0, 19.3, -0.78, 11.25], [0xff5a4d, 19.3, -0.78, -11.25], [0xff3b30, 12.5, 1.37, 0, 0.07], [0xff3b30, 16.5, -1.6, 0, 0.07]],
    antennas: [[7.4, 1.345, 1], [12.2, 1.345, 1], [9.2, -1.345, -1]],
    // room for a title above the windows; the registration goes just ahead of the engines
    marks: { titleS: 8.3, titleY: 0.72, titleCap: 0.34, regFromTail: 9.04, regY: -0.5, bellyY: -0.95 },
    liveries: { house: A.liveries.house(), american: american() },
    extras(ctx) {
      // the fairing where the tailplane crosses the top of the fin
      const fin = ctx.spec.fin[1];
      const b = ctx.add(new ctx.THREE.SphereGeometry(1, 28, 16), ctx.mats.white);
      b.scale.set(1.75, 0.2, 0.26);
      b.position.set(ctx.X(fin.s + 1.1), fin.y + 0.02, 0);
    },
  };

  // CRJ-900: 2.29 m longer ahead of the wing and 1.57 m longer behind it, a second exit over each wing,
  // and the taller winglet of the later aircraft, which leans out about 37 degrees (span 24.85 m)
  const crj9 = A.stretch(A.stretch(crj7, 11.5, 2.29), 21.79, 1.57);
  Object.assign(crj9, { name: 'Bombardier CRJ-900', registration: 'N900AU', joints: [1.0, 4.0, 8.0, 12.0, 16.0, 20.0, 24.0, 28.0] });
  crj9.exits.unshift({ s: crj9.exits[0].s - 1.04, w: 0.53, y0: -0.35, y1: 0.72 });
  {
    const w = crj9.wing.stations, tip = w[3];
    w.length = 4;
    w.push(
      { z: 11.32, s: tip.s + 0.2, c: 1.25, t: 0.1, y: tip.y + 0.04, roll: 22, camber: 0.5 },
      { z: 11.56, s: tip.s + 0.5, c: 1.05, t: 0.1, y: tip.y + 0.2, roll: 46, camber: 0.2 },
      { z: 12.0, s: tip.s + 1.05, c: 0.72, t: 0.1, y: tip.y + 0.74, roll: 53, camber: 0 },
      { z: 12.42, s: tip.s + 1.52, c: 0.36, t: 0.1, y: tip.y + 1.28, roll: 53, camber: 0 },
    );
    crj9.lights[0][3] = 11.4; crj9.lights[1][3] = -11.4;
  }

  Object.assign(window.FLEET, { crj7, crj9 });
})();
