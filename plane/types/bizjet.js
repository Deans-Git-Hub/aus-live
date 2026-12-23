/* A large-cabin business jet: the Gulfstream G550. Rear engines, a T-tail, seven oval windows a side.
   The side view was measured from a photograph of N2120 (../ref-bizjet/full.jpg). The photographer stood only
   about 44 m away, level with the nose, so the tail is seen from 30 degrees behind. Every pixel was put through
   a fitted camera before it became a station. The fit used the published wheelbase (13.72 m), wheel track
   (4.37 m) and body diameter (2.39 m), and the even spacing of the cabin windows.
   The top view (wing, tailplane, engine spacing, body width) is from the three-view drawing on Wikimedia Commons
   (../ref-bizjet/g500-3view.png), scaled to the published length and span. It is a drawing, not a measurement. */
(function () {
  const A = window.Aircraft;
  const ENGINE = { s: 20.23, y: 0.58, z: 2.28, d: 1.82, len: 4.25 };   // BR710: lip at 17.55, nozzle at 23.0
  // Seven ovals a side, 0.6 m wide and 0.47 m tall, 1.222 m apart, the first centered at station 6.3.
  const OVAL = { first: 6.3, pitch: 1.222, count: 7, y: 0.135, a: 0.3, b: 0.235 };
  /** The builder's windows are rounded rectangles. This paints the true oval over each one. */
  function ovals(livery) {
    const titles = livery.titles;
    livery.titles = function (p) {
      for (const side of [1, -1]) for (let i = 0; i < OVAL.count; i++) {
        p.onSide(side, OVAL.first + i * OVAL.pitch, OVAL.y, (c) => {
          c.fillStyle = '#c9ccd0'; c.beginPath(); c.ellipse(0, 0, OVAL.a + 0.035, OVAL.b + 0.035, 0, 0, Math.PI * 2); c.fill();   // the polished frame
          c.fillStyle = '#111820'; c.beginPath(); c.ellipse(0, 0, OVAL.a, OVAL.b, 0, 0, Math.PI * 2); c.fill();
        });
      }
      if (titles) titles.call(this, p);
    };
    return livery;
  }
  const bizjet = {
    name: 'Gulfstream G550', family: 'bizjet', registration: 'N550AU',
    length: 26.17, origin: 13.6, ground: -2.8,
    body: {
      top: [[0, -0.58], [0.06, -0.51], [0.15, -0.44], [0.33, -0.34], [0.5, -0.24], [0.68, -0.14], [0.86, -0.04], [1.04, 0.05], [1.22, 0.14], [1.4, 0.22], [1.58, 0.3], [1.76, 0.37], [1.9, 0.48], [2.09, 0.61], [2.27, 0.73], [2.45, 0.85], [2.63, 0.94], [2.82, 1.04], [3.0, 1.11], [3.19, 1.16], [3.86, 1.19], [4.6, 1.2], [18.5, 1.2], [21, 1.17], [23, 1.08], [24.5, 0.85], [25.5, 0.62], [26, 0.45], [26.17, 0.36]],
      bottom: [[0, -0.62], [0.06, -0.7], [0.15, -0.74], [0.33, -0.81], [0.5, -0.87], [0.68, -0.92], [1.04, -1.0], [1.22, -1.04], [1.4, -1.08], [1.58, -1.1], [1.94, -1.15], [2.3, -1.18], [2.67, -1.2], [17.5, -1.2], [19, -1.05], [20.5, -0.9], [22.33, -0.66], [23.12, -0.49], [24.11, -0.29], [25.12, -0.06], [26.17, 0.26]],
      half: [[0, 0.03], [0.06, 0.1], [0.33, 0.26], [0.68, 0.42], [1.04, 0.56], [1.58, 0.74], [2.09, 0.9], [2.63, 1.04], [3.19, 1.14], [3.86, 1.19], [4.6, 1.195], [18.1, 1.195], [20, 1.08], [22, 0.88], [23, 0.72], [24, 0.5], [25, 0.3], [26.17, 0.08]],
    },
    wing: { stations: [
      { z: 0, s: 10.25, c: 6.8, t: 0.12, y: -1.3 },
      { z: 1.19, s: 10.95, c: 6.11, t: 0.12, y: -1.25 },
      { z: 2.3, s: 11.6, c: 5.34, t: 0.115, y: -1.2 },
      { z: 7.5, s: 14.63, c: 3.63, t: 0.105, y: -0.98 },
      { z: 13.45, s: 18.25, c: 1.5, t: 0.1, y: -0.75 },
      // the winglet: about 1.5 m tall, leaning out a little
      { z: 13.7, s: 18.45, c: 1.32, t: 0.1, y: -0.71, roll: 28, camber: 0.5 },
      { z: 13.85, s: 18.72, c: 1.12, t: 0.1, y: -0.55, roll: 62, camber: 0.2 },
      { z: 14.05, s: 19.3, c: 0.78, t: 0.1, y: 0.05, roll: 74, camber: 0 },
      { z: 14.25, s: 19.95, c: 0.4, t: 0.1, y: 0.75, roll: 75, camber: 0 },
    ] },
    wingPaint: { flaps: [[0.1, 0.36], [0.38, 0.62]], aileron: [0.65, 0.84], spoilers: [[0.2, 0.3], [0.32, 0.44], [0.46, 0.58]], box: [0.16, 0.6], boxTo: 0.86, wingletFrom: 0.895 },
    stabilizer: [
      { z: 0, s: 24.7, c: 2.6, t: 0.09, y: 4.42, camber: 0 },
      { z: 5.4, s: 27.95, c: 1.42, t: 0.09, y: 4.3, camber: 0 },
    ],
    fin: [
      { z: 0, s: 21.29, c: 4.67, t: 0.1, y: 0.5, roll: 90, camber: 0 },
      { z: 0, s: 24.5, c: 3.0, t: 0.1, y: 4.3, roll: 90, camber: 0 },
    ],
    dorsal: [
      { z: 0, s: 20.6, c: 3.2, t: 0.03, y: 1.15, roll: 90, camber: 0 },
      { z: 0, s: 21.7, c: 2.0, t: 0.06, y: 1.6, roll: 90, camber: 0 },
      { z: 0, s: 22.6, c: 1.0, t: 0.11, y: 2.05, roll: 90, camber: 0 },
    ],
    fairing: { s: 13.6, y: -1.05, scale: [4.6, 0.68, 1.45] },
    engines: [Object.assign({ core: false, pylon: { at: [-0.2, 0, -1.0], size: [3.6, 0.3, 0.7] } }, ENGINE)],
    gear: [
      { s: 2.32, z: 0, top: -1.05, r: 0.27, w: 0.18, gap: 0.13, strut: 0.06 },
      { s: 16.05, z: 2.185, top: -1.15, r: 0.445, w: 0.28, gap: 0.24, strut: 0.09 },
    ],
    // a rounded rectangle that fits inside each oval; the liveries paint the oval itself over it
    windows: [{ from: OVAL.first - 0.22, to: OVAL.first + 6.4 * OVAL.pitch, pitch: OVAL.pitch, y0: OVAL.y - 0.18, y1: OVAL.y + 0.18, w: 0.44 }],
    doors: [[4.38, 0.93, -1.08, 0.58]],
    cockpit: [
      [[1.7, 'crown'], [2.5, 'crown'], [2.72, 0.75], [2.32, 0.4], [2.05, 0.38], [1.76, 0.37]],
      [[2.46, 0.38], [2.88, 0.75], [3.12, 0.75], [3.15, 0.36]],
    ],
    joints: [0.9, 3.6, 5.6, 9.5, 14.5, 18.2, 22.5],
    lights: [[0x7dffb0, 18.6, -0.7, 13.7], [0xff5a4d, 18.6, -0.7, -13.7], [0xff3b30, 11.5, 1.22, 0, 0.07], [0xff3b30, 13.5, -1.75, 0, 0.07]],
    antennas: [[7.2, 1.2, 1], [10.2, 1.2, 1], [6.5, -1.2, -1]],
    // the registration goes between the last window and the engine, under the window line
    marks: { titleS: 9.5, titleY: 0.55, titleCap: 0.42, regFromTail: 10.4, regY: -0.55, bellyY: -0.6 },
    liveries: {
      white: ovals({
        label: 'Private', base: '#f6f5f2', finColor: '#f6f5f2', dorsal: '#f6f5f2',
        body(p) {
          const line = (side, y, t, col) => p.region(side, [[2.6, y + t / 2], [p.tail(2.2), y + t / 2 + 0.5], [p.tail(2.2), y - t / 2 + 0.5], [2.6, y - t / 2]], col);
          for (const side of [1, -1]) { line(side, -0.18, 0.085, '#343a43'); line(side, -0.33, 0.04, '#aeb4bb'); }
        },
        titles(p) {
          for (const side of [1, -1]) p.text(side, p.tail(p.marks.regFromTail), p.marks.regY, p.spec.registration, 0.2, '#343a43', { step: 0.17 });
        },
      }),
      house: ovals(A.liveries.house()),
    },
    extras(ctx) {
      const T = ctx.THREE, e = ctx.spec.engines[0], ka = e.len / 3.25, r0 = 0.93 * e.d / 2.14;
      // the long nacelle narrows to a single nozzle behind the part the builder makes
      for (const side of [1, -1]) {
        const tail = new T.LatheGeometry([[r0, -1.2 * ka], [r0 * 0.96, -1.2 * ka - 0.35], [r0 * 0.84, -1.2 * ka - 0.8], [r0 * 0.66, -1.2 * ka - 1.2]].map((p) => new T.Vector2(p[0], p[1])), 40);
        tail.rotateZ(-Math.PI / 2);
        ctx.add(tail, ctx.mats.cowl).position.set(ctx.X(e.s), e.y, side * e.z);
        const hole = new T.CircleGeometry(r0 * 0.64, 28); hole.rotateY(-Math.PI / 2);
        ctx.add(hole, ctx.mats.dark).position.set(ctx.X(e.s) - 1.2 * ka - 1.15, e.y, side * e.z);
      }
      // the pointed fairing where the tailplane crosses the top of the fin
      const fin = ctx.spec.fin[1];
      const b = ctx.add(new T.SphereGeometry(1, 28, 16), ctx.mats.white);
      b.scale.set(2.6, 0.2, 0.27);
      b.position.set(ctx.X(fin.s + 2.25), fin.y + 0.2, 0);
    },
  };

  Object.assign(window.FLEET, { bizjet });
})();
