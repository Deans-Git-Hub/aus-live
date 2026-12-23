/* Runway 18L/36R: everything painted on it and lit along it, inside the slice.

   WHERE THINGS ARE. Every position below is in the runway's own frame, measured from ref/aerial.jpg with the
   scripts in tools-runway/ (edges.js fits the centerline through the two white side stripes; rectify.js and
   profile.js read marking edges in meters):
       s  meters south of the threshold along the centerline (the threshold is the north edge of the white bar)
       t  meters east of the centerline
   Everything is built inside one group placed at the threshold and turned to the runway's heading, so local
   x = t, local z = s, y up. The centerline in the photograph is x = 2893.01 + 0.02246 * y (pixels) and the
   threshold is row 793.15; the map's centerline (data.runways[0]) agrees with it to about 0.3 m.

   WHAT THE STANDARDS SAY, and what the photograph says where they differ (feet are the FAA's own units):
     AC 150/5340-1M Change 1 (markings), figures A-1, A-6, A-9
       threshold bar 10 ft           photo: 9 ft (2.75 m)
       12 threshold stripes 150 ft long starting 20 ft in, 5.75 ft wide on an 11.5 ft pitch
                                     photo: same count, length and pitch; the white is 5.2 ft (1.6 m) wide
       letter 210 to 270 ft, numerals 290 to 350 ft, 60 ft tall, shapes from figure A-6    photo: same
       centerline 3 ft wide, 120 ft stripes and 80 ft gaps from 390 ft                      photo: same
       touchdown zone bars 75 ft by 6 ft, 5 ft apart, inner edge 36 ft out, first group at 520 ft   photo: same
       aiming point 150 ft by 30 ft, inner edges 72 ft apart, from 1,020 ft                 photo: same
       side stripes 3 ft wide, outer edges 150 ft apart                                     photo: same
       chevrons 45 degrees, points 50 ft from the threshold then every 100 ft, 3 ft wide minimum
                                     photo: same layout; the yellow is 4.75 ft (1.45 m) wide and runs to the
                                     pad edge. The blast pad is 400 ft long and 174 ft wide.
       black borders on light concrete: all of the white and the chevrons are outlined in the photograph
     AC 150/5340-30J (lighting): edge lights 2 to 10 ft outside the edge and no more than 200 ft apart, white
       toward arrivals and yellow toward traffic rolling out in the last 2,000 ft; end lights red, four each
       side on 10 ft centers; centerline lights every 50 ft, red toward traffic from the south in its last
       1,000 ft; touchdown zone rows of three every 100 ft, 36, 41 and 46 ft out; a green threshold bar with
       an approach light system. The photograph shows an ALSF-2 pattern north of the threshold (a centerline
       bar of five and red side rows of three every 100 ft, a full bar at 500 ft), flush in the blast pad and
       raised on concrete strips beyond it.
     AC 150/5340-18H (signs): distance remaining sign size 4 (48 inch face) 50 to 75 ft from the edge;
       holding position signs size 3 (30 inch face) with the taxiway's location sign outboard, showing only
       the takeoff runway at a runway end.

   Words: touchdown, arrival, wheels. Units: meters unless a name ends in Ft. */
(function () {
  const AUS = (window.AUS = window.AUS || {});
  AUS.pieces = AUS.pieces || {};
  const FT = 0.3048;

  AUS.pieces.runway = {
    label: 'Runway 18L',
    build(ctx) {
      const { THREE, kit, group, data } = ctx;
      const L = kit.LAYER;

      /* ---------- the runway frame ---------- */
      const CL_A = 2893.01, CL_B = 0.02246, THR_ROW = 793.15;
      const O = kit.fromAerial(CL_A + CL_B * THR_ROW, THR_ROW), P1 = kit.fromAerial(CL_A + CL_B * (THR_ROW + 1000), THR_ROW + 1000);
      const ul = Math.hypot(P1[0] - O[0], P1[1] - O[1]), ux = (P1[0] - O[0]) / ul, uz = (P1[1] - O[1]) / ul;
      const rw = new THREE.Group();
      rw.name = 'runway frame';
      rw.position.set(O[0], 0, O[1]);
      rw.rotation.y = Math.atan2(ux, uz);
      group.add(rw);
      const S_END = (data.bounds.z1 - O[1]) / uz;            // where the slice stops, about 453.6 m

      /* ---------- small helpers ---------- */
      const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
      const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
      const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
      /** One geometry from many, each with its own placement and flat color (linear rgb). */
      function bake(parts) {
        const pos = [], nor = [], col = [], uv = [];
        for (const p of parts) {
          const g = p.g.index ? p.g.toNonIndexed() : p.g.clone();
          if (p.m) g.applyMatrix4(p.m);
          const a = g.attributes.position.array, n = g.attributes.normal.array, c = p.c || [1, 1, 1], u = p.uv;
          for (let i = 0; i < a.length; i++) { pos.push(a[i]); nor.push(n[i]); }
          for (let i = 0; i < a.length / 3; i++) { col.push(c[0], c[1], c[2]); if (u) uv.push(u[0] + g.attributes.uv.getX(i) * (u[2] - u[0]), u[1] + g.attributes.uv.getY(i) * (u[3] - u[1])); else uv.push(0, 0); }
        }
        const out = new THREE.BufferGeometry();
        out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        return out;
      }
      const cyl = (rTop, rBot, y0, y1, seg = 12) => new THREE.CylinderGeometry(rTop, rBot, y1 - y0, seg).translate(0, (y0 + y1) / 2, 0);
      const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

      /** Flat paint in the runway frame: collects polygons, makes one mesh on a ground layer. */
      function paint(material, layer) {
        const pos = [], uv = [], col = [], idx = [];
        const api = {
          poly(pts) {                                         // pts: [{ t, s, u, v, c }] convex, any winding
            const b = pos.length / 3;
            for (const p of pts) { pos.push(p.t, 0, p.s); uv.push(p.u, p.v); const c = p.c || [1, 1, 1]; col.push(c[0], c[1], c[2]); }
            let area = 0;                                     // wind every polygon so its face looks up
            pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length]; area += p.t * n.s - n.t * p.s; });
            for (let i = 1; i < pts.length - 1; i++) if (area > 0) idx.push(b, b + i + 1, b + i); else idx.push(b, b + i, b + i + 1);
            return api;
          },
          /** A rectangle showing a whole texture (or the part u0..u1, v0..v1 of it). North is the top. */
          rect(t0, s0, t1, s1, o = {}) {
            const u0 = o.u0 ?? 0, u1 = o.u1 ?? 1, v0 = o.v0 ?? 1, v1 = o.v1 ?? 0, c = o.c;
            return api.poly([{ t: t0, s: s0, u: u0, v: v0, c }, { t: t1, s: s0, u: u1, v: v0, c }, { t: t1, s: s1, u: u1, v: v1, c }, { t: t0, s: s1, u: u0, v: v1, c }]);
          },
          build() {
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
            g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
            g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((v, i) => (i % 3 === 1 ? 1 : 0)), 3));
            g.setIndex(idx);
            material.side = THREE.DoubleSide;
            const m = new THREE.Mesh(g, material);
            m.position.y = kit.y(layer); m.renderOrder = layer; m.receiveShadow = true;
            rw.add(m);
            return m;
          },
        };
        return api;
      }
      const paintMat = (tex, opts) => kit.surface(tex, L.paint, Object.assign({ roughness: 0.8, vertexColors: true }, opts));

      /* ---------- how paint is painted ----------
         A canvas is laid over a rectangle of the runway frame and drawn in meters (x = t, y = s). Black borders
         go down first, then the color, then wear: tints and tire marks only where there is paint
         ('source-atop'), then grain, chips and cracks at the slab joints that take paint away
         ('destination-out') so the concrete underneath shows through. */
      const WHITE = [226, 224, 215], BLACK = [30, 30, 32], YELLOW = [222, 172, 44], RUBBER = [40, 38, 36], GREY = [112, 110, 106];
      const grain = (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const g = c.getContext('2d'), im = g.createImageData(256, 256), r = kit.rand(7);
        for (let i = 0; i < 65536; i++) { const v = r(); im.data[i * 4 + 3] = v * v * v * 255; }
        g.putImageData(im, 0, 0);
        return c;
      })();
      function sheet(t0, s0, t1, s1, k, draw) {
        const w = Math.round((t1 - t0) * k), h = Math.round((s1 - s0) * k);
        return kit.canvasTexture(w, h, (g) => {
          const q = { g, t0, s0, t1, s1, k, w, h, r: kit.rand(Math.round(Math.abs(t0 * 31 + s0 * 17 + s1 * 5)) + 3) };
          g.setTransform(k, 0, 0, k, -t0 * k, -s0 * k);
          draw(q);
        });
      }
      /** Black border then color for a list of shapes; a shape is a function that traces a path. */
      function lay(q, shapes, color, border = 0.14) {
        const g = q.g;
        g.lineJoin = 'miter';
        for (const sh of shapes) {
          g.beginPath(); sh(g);
          if (border) { g.strokeStyle = rgba(BLACK, 0.9); g.lineWidth = border * 2; g.stroke(); }
        }
        for (const sh of shapes) { g.beginPath(); sh(g); g.fillStyle = rgba(color, 1); g.fill('evenodd'); }
      }
      const R = (t0, s0, t1, s1) => (g) => g.rect(t0, s0, t1 - t0, s1 - s0);
      function blotches(q, bx, n, rad, alpha, color, stretch = 1, mode = 'source-atop') {
        const g = q.g, r = q.r;
        g.save(); g.globalCompositeOperation = mode;
        for (let i = 0; i < n; i++) {
          const x = bx[0] + r() * (bx[2] - bx[0]), y = bx[1] + r() * (bx[3] - bx[1]), rr = rad[0] + r() * (rad[1] - rad[0]);
          g.save(); g.translate(x, y); g.scale(1, stretch);
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, rr);
          gr.addColorStop(0, rgba(color, alpha * (0.45 + 0.55 * r()))); gr.addColorStop(1, rgba(color, 0));
          g.fillStyle = gr; g.fillRect(-rr, -rr, rr * 2, rr * 2);
          g.restore();
        }
        g.restore();
      }
      /** Long thin marks running along the runway, each drifting a little sideways. */
      function streaks(q, bx, n, len, wid, alpha, color, drift = 0.03, mode = 'source-atop') {
        const g = q.g, r = q.r;
        g.save(); g.globalCompositeOperation = mode; g.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const x = bx[0] + r() * (bx[2] - bx[0]), l = len[0] + r() * (len[1] - len[0]), y = bx[1] + r() * Math.max(0.1, bx[3] - bx[1] - l * 0.6) - l * 0.2, dx = (r() - 0.5) * 2 * drift * l;
          g.strokeStyle = rgba(color, alpha * (0.3 + 0.7 * r())); g.lineWidth = wid[0] + r() * (wid[1] - wid[0]);
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx * 0.3 + (r() - 0.5) * 0.25, y + l * 0.5, x + dx, y + l); g.stroke();
        }
        g.restore();
      }
      /** Paint cracked and lifted along the slab joints: 25 ft lanes, 20 ft slabs (read off the photograph). */
      function joints(q, alpha = 0.55, lanes = 25 * FT, slabs = 20 * FT) {
        const g = q.g, r = q.r;
        g.save(); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'butt';
        const line = (x0, y0, x1, y1) => {
          const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.6));
          for (let i = 0; i < n; i++) {
            if (r() < 0.12) continue;
            g.strokeStyle = `rgba(0,0,0,${alpha * (0.4 + 0.6 * r())})`; g.lineWidth = 0.025 + r() * 0.035;
            g.beginPath(); g.moveTo(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n); g.lineTo(x0 + ((x1 - x0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n); g.stroke();
          }
        };
        for (let t = Math.ceil(q.t0 / lanes) * lanes; t <= q.t1; t += lanes) line(t, q.s0, t, q.s1);
        for (let s = Math.ceil((q.s0 - 3) / slabs) * slabs + 3; s <= q.s1; s += slabs) line(q.t0, s, q.t1, s);
        g.restore();
      }
      /** Grain: pores and chips that let the concrete through, a little dirt in what is left, and a film that
          is never quite opaque. */
      function weather(q, wear = 0.3, dirt = 0.12, film = 0.06) {
        const g = q.g, r = q.r;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        const pat = g.createPattern(grain, 'repeat');
        g.globalCompositeOperation = 'source-atop'; g.globalAlpha = dirt; g.fillStyle = pat; g.fillRect(0, 0, q.w, q.h);
        g.globalCompositeOperation = 'destination-out'; g.globalAlpha = wear; g.translate(37, 91); g.fillRect(-37, -91, q.w, q.h);
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = film; g.fillStyle = '#000'; g.fillRect(0, 0, q.w, q.h);
        g.restore();
        g.save(); g.globalCompositeOperation = 'destination-out';
        const chips = Math.round(((q.t1 - q.t0) * (q.s1 - q.s0)) * 0.9 * wear / 0.3);
        for (let i = 0; i < chips; i++) {
          const x = q.t0 + r() * (q.t1 - q.t0), y = q.s0 + r() * (q.s1 - q.s0), a = 0.012 + r() * r() * r() * 0.09;
          g.fillStyle = `rgba(0,0,0,${0.3 + 0.6 * r()})`;
          g.beginPath(); g.ellipse(x, y, a, a * (0.4 + r() * 1.6), r() * 3.14, 0, 6.3); g.fill();
        }
        g.restore();
      }

      /* ---------- 1. threshold bar and the twelve threshold stripes ---------- */
      const HALF = 75 * FT;                                   // 22.86: the runway edge, and the outer edge of the side stripes
      const BAR = 2.75, STRIPE0 = 6.05, STRIPE1 = 51.6, STRIPE_W = 1.6;
      const stripeT = [];
      for (let i = 0; i < 6; i++) { stripeT.push(2.63 + i * 3.505); stripeT.unshift(-(2.63 + i * 3.505)); }
      {
        const b = [-HALF - 0.3, -0.3, HALF + 0.3, STRIPE1 + 0.3];
        const tex = sheet(b[0], b[1], b[2], b[3], 38, (q) => {
          lay(q, [R(-HALF, 0, HALF, BAR), ...stripeT.map((c) => R(c - STRIPE_W / 2, STRIPE0, c + STRIPE_W / 2, STRIPE1))], WHITE);
          // the stripes the main wheels cross are worn grey, most of all just east of the centerline, as in the photograph
          const g = q.g, r = q.r, worn = [0.04, 0.07, 0.12, 0.2, 0.3, 0.24, 0.34, 0.6, 0.4, 0.2, 0.08, 0.04];
          g.save(); g.globalCompositeOperation = 'source-atop';
          stripeT.forEach((c, i) => {
            const gr = g.createLinearGradient(0, STRIPE0, 0, STRIPE1);
            for (let j = 0; j <= 6; j++) gr.addColorStop(j / 6, rgba([96, 98, 102], worn[i] * (0.55 + 0.75 * r())));
            g.fillStyle = gr; g.fillRect(c - 1, STRIPE0 - 0.2, 2, STRIPE1 - STRIPE0 + 0.4);
          });
          g.restore();
          blotches(q, [-21, 0, 21, 52], 40, [0.6, 2.4], 0.1, [140, 132, 116], 3);
          // tire marks: thin and nearly straight from wheels rolling through, a few swept in from the taxiways
          g.save(); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round';
          for (let i = 0; i < 110; i++) {
            const t0 = (r() + r() - 1) * 15, s0 = -2 + r() * 30, len = 12 + r() * 40, lean = (r() - 0.5) * 0.16, gauge = r() < 0.5 ? 0.86 : 1.4;
            for (const off of [0, gauge]) {
              g.strokeStyle = rgba(RUBBER, 0.08 + r() * 0.3); g.lineWidth = 0.05 + r() * 0.13;
              g.beginPath(); g.moveTo(t0 + off, s0); g.quadraticCurveTo(t0 + off + lean * len * 0.3, s0 + len * 0.5, t0 + off + lean * len, s0 + len); g.stroke();
            }
          }
          for (let i = 0; i < 14; i++) {
            const side = r() < 0.75 ? -1 : 1, s0 = 2 + r() * 14, t1 = (r() - 0.5) * 8, s1 = 40 + r() * 16, gauge = 0.86 + (r() < 0.4 ? 5 : 0);
            for (const off of [0, gauge]) {
              g.strokeStyle = rgba(RUBBER, 0.1 + r() * 0.22); g.lineWidth = 0.06 + r() * 0.12;
              g.beginPath(); g.moveTo(side * (HALF + 1), s0 + off * 0.4); g.bezierCurveTo(side * 9, s0 + 3, t1 + off, s1 - 30, t1 + off, s1 + 4); g.stroke();
            }
          }
          g.restore();
          joints(q);
          weather(q, 0.3, 0.14);
        });
        paint(paintMat(tex), L.paint).rect(b[0], b[1], b[2], b[3]).build();
      }

      /* ---------- 2. the designation: L, then 18, read by an aircraft arriving from the north ----------
         Shapes are figure A-6 of the circular, in feet, x to the reader's right and y up the glyph. The reader
         faces south, so the reader's right is west (t falls as x rises) and up the glyph is down the runway. */
      const G_L = [[[0, 0], [20, 0], [20, 10], [5, 10], [5, 60], [0, 60]]];
      const G_1 = [[[2, 0], [7, 0], [7, 60], [1.6, 60], [0, 58.4], [0, 50], [2, 50]]];
      const G_8 = [[[0, 0], [20, 0], [20, 30.5], [16.5, 34], [20, 37.5], [20, 60], [0, 60], [0, 37.5], [3.5, 34], [0, 30.5]], [[5, 10], [15, 10], [15, 29], [5, 29]], [[5, 39], [15, 39], [15, 50], [5, 50]]];
      // figure A-6 dimensions the 8 from its top: bar 10, hole 11, bar 10, hole 19, bar 10, notches centered 26 down.
      // The larger hole is at the reader's bottom, which is the north end, as in the photograph.
      {
        const L0 = 63.75, N0 = 88.15, b = [-6.9, L0 - 0.5, 6.9, N0 + 60 * FT + 0.5];
        const glyph = (loops, xLeftFt, widthFt, sBottom) => (g) => {
          for (const lp of loops) { lp.forEach(([x, y], i) => { const t = -(xLeftFt + x - widthFt / 2) * FT, s = sBottom + y * FT; if (i) g.lineTo(t, s); else g.moveTo(t, s); }); g.closePath(); }
        };
        const tex = sheet(b[0], b[1], b[2], b[3], 46, (q) => {
          const shapes = [glyph(G_L, 0, 20, L0), glyph(G_1, 0, 42, N0), glyph(G_8, 22, 42, N0)];
          const g = q.g;
          g.lineJoin = 'miter';
          for (const sh of shapes) { g.beginPath(); sh(g); g.strokeStyle = rgba(BLACK, 0.9); g.lineWidth = 0.3; g.stroke(); }
          for (const sh of shapes) { g.beginPath(); sh(g); g.fillStyle = rgba(WHITE, 1); g.fill('evenodd'); }
          // the letter has gone pale grey and the numerals a darker, bluish grey with the beads showing silver
          g.save(); g.globalCompositeOperation = 'source-atop';
          g.fillStyle = rgba([120, 122, 126], 0.3); g.fillRect(b[0], b[1], 14, 20);
          const gr = g.createLinearGradient(0, N0, 0, N0 + 18.3);
          gr.addColorStop(0, rgba([70, 74, 82], 0.72)); gr.addColorStop(0.45, rgba([96, 100, 108], 0.5)); gr.addColorStop(1, rgba([66, 70, 78], 0.74));
          g.fillStyle = gr; g.fillRect(b[0], N0 - 1, 14, 21);
          for (const [c, w] of [[-3.35, 3.05], [5.1, 1.1]]) {            // each numeral keeps a paler band down its middle
            const across = g.createLinearGradient(c - w, 0, c + w, 0);
            across.addColorStop(0, rgba([214, 218, 224], 0)); across.addColorStop(0.5, rgba([214, 218, 224], 0.5)); across.addColorStop(1, rgba([214, 218, 224], 0));
            g.fillStyle = across; g.fillRect(c - w, N0 - 1, w * 2, 21);
          }
          g.restore();
          blotches(q, [b[0], b[1], b[2], b[3]], 60, [0.5, 1.8], 0.16, [196, 200, 206], 3);
          blotches(q, [b[0], b[1], b[2], b[3]], 50, [0.4, 1.5], 0.16, [58, 58, 60], 3);
          streaks(q, [b[0], b[1], b[2], b[3]], 90, [3, 16], [0.03, 0.1], 0.2, [205, 208, 214], 0.02);
          streaks(q, [b[0], b[1], b[2], b[3]], 80, [4, 24], [0.03, 0.12], 0.3, RUBBER, 0.03);
          joints(q);
          weather(q, 0.34, 0.16);
        });
        paint(paintMat(tex), L.paint).rect(b[0], b[1], b[2], b[3]).build();
      }

      /* ---------- 3. centerline ---------- */
      const CL0 = 118.55, CL_LEN = 120 * FT, CL_PITCH = 200 * FT, CL_W = 3 * FT;
      {
        const make = (rubber) => sheet(-CL_W / 2 - 0.15, 0, CL_W / 2 + 0.15, CL_LEN + 0.3, 54, (q) => {
          lay(q, [R(-CL_W / 2, 0.15, CL_W / 2, CL_LEN + 0.15)], WHITE, 0.13);
          const g = q.g;
          g.save(); g.globalCompositeOperation = 'source-atop';
          g.fillStyle = rubber ? rgba(RUBBER, 0.78) : rgba([84, 86, 90], 0.5); g.fillRect(-1, 0, 2, 40);
          g.restore();
          if (rubber) {
            streaks(q, [-0.6, 0, 0.6, 37], 80, [2, 14], [0.03, 0.12], 0.9, [22, 21, 20], 0.01);
            streaks(q, [-0.5, 0, 0.5, 37], 26, [1, 7], [0.03, 0.08], 0.3, [170, 172, 176], 0.01);
          } else {
            streaks(q, [-0.6, 0, 0.6, 37], 50, [2, 12], [0.03, 0.1], 0.5, RUBBER, 0.01);
            streaks(q, [-0.5, 0, 0.5, 37], 24, [2, 9], [0.03, 0.08], 0.3, [205, 207, 210], 0.01);
          }
          joints(q, 0.7);
          weather(q, rubber ? 0.2 : 0.34, 0.16);
        });
        const worn = paint(paintMat(make(false)), L.paint), rubbered = paint(paintMat(make(true)), L.paint);
        for (let i = 0, s = CL0; s < S_END; i++, s += CL_PITCH) {
          const s1 = Math.min(S_END, s + CL_LEN + 0.15), tint = i === 1 ? [0.74, 0.74, 0.74] : i === 2 ? [1.25, 1.25, 1.25] : [1, 1, 1];
          (i < 2 ? worn : rubbered).rect(-CL_W / 2 - 0.15, s - 0.15, CL_W / 2 + 0.15, s1, { v1: 1 - (s1 - s + 0.15) / (CL_LEN + 0.3), u0: i % 2 ? 1 : 0, u1: i % 2 ? 0 : 1, c: tint });
        }
        worn.build(); rubbered.build();
      }

      /* ---------- 4. touchdown zone bars (three a side at 520 ft) and 5. aiming point blocks ---------- */
      const TDZ_T = [39, 50, 61].map((f) => f * FT), TDZ0 = 158.5, TDZ1 = 181.1, TDZ_W = 1.75;
      {
        const tex = sheet(-TDZ_W / 2 - 0.15, 0, TDZ_W / 2 + 0.15, TDZ1 - TDZ0 + 0.3, 56, (q) => {
          lay(q, [R(-TDZ_W / 2, 0.15, TDZ_W / 2, TDZ1 - TDZ0 + 0.15)], WHITE, 0.13);
          blotches(q, [-1, 0, 1, 23], 14, [0.5, 1.6], 0.16, GREY, 3);
          streaks(q, [-1, 0, 1, 23], 26, [2, 10], [0.03, 0.1], 0.3, RUBBER, 0.02);
          joints(q, 0.5, 1e6);
          weather(q, 0.3, 0.13);
        });
        const p = paint(paintMat(tex), L.paint);
        TDZ_T.forEach((c, i) => { for (const sg of [-1, 1]) p.rect(sg * c - TDZ_W / 2 - 0.15, TDZ0 - 0.15, sg * c + TDZ_W / 2 + 0.15, TDZ1 + 0.15, { u0: sg > 0 ? 0 : 1, u1: sg > 0 ? 1 : 0, v0: i === 1 ? 0 : 1, v1: i === 1 ? 1 : 0, c: i === 0 ? [0.9, 0.9, 0.9] : [1, 1, 1] }); });
        p.build();
      }
      const AIM0 = 310.8, AIM1 = 356.5, AIM_IN = 11.06, AIM_OUT = 20.08;
      {
        const w = AIM_OUT - AIM_IN, len = AIM1 - AIM0;
        const tex = sheet(-0.15, -0.15, w + 0.15, len + 0.15, 44, (q) => {            // x = 0 is the inboard edge
          lay(q, [R(0, 0, w, len)], WHITE, 0.14);
          const g = q.g, r = q.r;
          // the block shows a faint grid in the photograph: paint thin over the grooving, and dirt in the joints
          g.save(); g.globalCompositeOperation = 'source-atop';
          for (let y = 0.7; y < len; y += 1.52) { g.fillStyle = rgba([120, 118, 112], 0.1 + r() * 0.22); g.fillRect(0, y + (r() - 0.5) * 0.1, w, 0.05 + r() * 0.08); }
          for (let x = 0.5; x < w; x += 0.76) { g.fillStyle = rgba([120, 118, 112], 0.06 + r() * 0.16); g.fillRect(x, 0, 0.04 + r() * 0.05, len); }
          for (let i = 0; i < 9; i++) { g.fillStyle = rgba([110, 108, 104], 0.08 + r() * 0.12); const y = r() * len; g.fillRect(0, y, w, 0.6 + r() * 2.2); }
          g.restore();
          // wheels: heaviest along the inboard edge, thinning outward
          streaks(q, [0, 0, 1.4, len], 34, [3, 18], [0.04, 0.14], 0.34, RUBBER, 0.01);
          streaks(q, [0, 0, 4.5, len], 30, [3, 14], [0.03, 0.1], 0.24, RUBBER, 0.015);
          streaks(q, [2, 0, w, len], 16, [2, 9], [0.03, 0.08], 0.16, RUBBER, 0.02);
          blotches(q, [0, 0, 2.5, len], 14, [0.8, 2], 0.14, GREY, 4);
          joints(q, 0.5, 25 * FT);
          weather(q, 0.28, 0.12);
        });
        const p = paint(paintMat(tex), L.paint);
        p.rect(AIM_IN - 0.15, AIM0 - 0.15, AIM_OUT + 0.15, AIM1 + 0.15);
        p.rect(-AIM_OUT - 0.15, AIM0 - 0.15, -AIM_IN + 0.15, AIM1 + 0.15, { u0: 1, u1: 0, v0: 0, v1: 1 });
        p.build();
      }

      /* ---------- 6. side stripes: 3 ft of white with a black line on the runway side ---------- */
      {
        const W = 3 * FT, B = 0.13, tile = 14;
        const tex = sheet(0, 0, W + B, tile, 60, (q) => {                              // x = 0 is the outer edge
          const g = q.g;
          g.fillStyle = rgba(BLACK, 0.88); g.fillRect(W - 0.02, 0, B + 0.02, tile);
          g.fillStyle = rgba(WHITE, 1); g.fillRect(0, 0, W, tile);
          blotches(q, [0, 1.5, W, tile - 1.5], 10, [0.3, 1.1], 0.14, GREY, 2.5);
          blotches(q, [0, 1.5, 0.3, tile - 1.5], 12, [0.2, 0.5], 0.2, [128, 116, 96], 3);
          joints(q, 0.6, 1e6, tile / 2);
          weather(q, 0.34, 0.13);
        });
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        const mat = kit.surface(tex, L.paint, { roughness: 0.8 }), c = HALF - (W + B) / 2;
        rw.add(kit.ribbon([[c, S_END], [c, BAR - 0.05]], W + B, L.paint, mat, { uv: tile }));          // east, laid northward: the texture's left is east
        rw.add(kit.ribbon([[-c, BAR - 0.05], [-c, S_END]], W + B, L.paint, mat, { uv: tile }));        // west, laid southward
      }

      /* ---------- 7. blast pad chevrons ---------- */
      const PAD_N = -400 * FT, PAD_HALF = 26.55;
      {
        const YW = 1.45, B = 0.11, WT = YW + 2 * B, tile = 9;
        const tex = sheet(0, 0, WT, tile, 64, (q) => {
          const g = q.g;
          g.fillStyle = rgba(BLACK, 0.85); g.fillRect(0, 0, WT, tile);
          g.fillStyle = rgba(YELLOW, 1); g.fillRect(B, 0, YW, tile);
          blotches(q, [B, 1, WT - B, tile - 1], 16, [0.3, 0.9], 0.2, [236, 206, 120], 2);       // sun fade
          blotches(q, [0, 1, WT, tile - 1], 10, [0.2, 0.7], 0.2, [120, 104, 70], 1.5);          // grime
          streaks(q, [0, 0.5, WT, tile - 0.5], 14, [0.5, 2.5], [0.02, 0.05], 0.3, [90, 80, 60], 0.3);
          weather(q, 0.4, 0.14, 0.05);
        });
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        const p = paint(kit.surface(tex, L.paint, { roughness: 0.82 }), L.paint), r2 = Math.SQRT2, h = WT * r2, T = PAD_HALF - 0.2, out = B * r2;
        const clip = (pts, keep, at) => { const o = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], ka = keep(a), kb = keep(b); if (ka) o.push(a); if (ka !== kb) { const f = (at - a.s) / (b.s - a.s); o.push({ t: a.t + (b.t - a.t) * f, s: at }); } }); return o; };
        const TIP = -15.45, tips = [TIP, TIP - 100 * FT, TIP - 200 * FT, TIP - 300 * FT, TIP + 100 * FT];     // the south point of each yellow V
        tips.forEach((tip, n) => {
          for (const sg of [-1, 1]) {
            let poly = [{ t: 0, s: tip + out }, { t: sg * T, s: tip + out - T }, { t: sg * T, s: tip + out - T - h }, { t: 0, s: tip + out - h }];
            poly = clip(poly, (a) => a.s >= PAD_N + 0.1, PAD_N + 0.1);
            poly = clip(poly, (a) => a.s <= -0.65, -0.65);
            if (poly.length < 3) continue;
            const off = n * 0.37 + (sg > 0 ? 0.5 : 0);
            p.poly(poly.map((a) => ({ t: a.t, s: a.s, u: (tip + out - a.s - Math.abs(a.t)) / r2 / WT, v: (Math.abs(a.t) + (tip - a.s)) / r2 / tile + off })));
          }
        });
        p.build();
      }

      /* ====================================================================================================
         LIGHTS AND SIGNS. Fixtures are real objects; each lens also gets a small glow drawn as a point so the
         light reads at a distance the way it does at dusk. A glow knows which way its fixture shines: seen
         from behind, a one-way light is dark; an edge light is white from the north and yellow from the south.
         ==================================================================================================== */
      const glows = [];                                        // { t, y, s, a (color toward the north), b (toward the south), size, beam, spill, power, papi }
      const WHT = [1.0, 0.93, 0.8], RED = [1.0, 0.1, 0.06], GRN = [0.12, 1.0, 0.42], YEL = [1.0, 0.72, 0.12], OFF = [0, 0, 0];
      const glow = (t, y, s, a, b, o = {}) => glows.push(Object.assign({ t, y, s, a, b, size: 0.9, beam: 0.25, spill: 0.14, power: 1, papi: 0 }, o));

      const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.25 });
      const lensMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });      // a lens keeps its color however bright it is
      const STEEL = lin(0x6c6f72), DARK = lin(0x3d3f42), ALU = lin(0xb4b8bb), FIX_YEL = lin(0xd9a21b), CONC = lin(0xb0aba1), ORANGE = lin(0xd9531e);
      const inst = (geo, mat, list, parent = rw) => { const im = kit.instances(geo, mat, list); parent.add(im); return im; };
      const tint = (im, cols) => { const c = new THREE.Color(); cols.forEach((v, i) => im.setColorAt(i, c.setRGB(v[0], v[1], v[2]))); im.instanceColor.needsUpdate = true; };

      /* --- flush fixtures (FAA type L-850): a 12 inch steel top, almost level with the pavement, with a small
             window for each direction it shines. Used for the centerline, the touchdown zone, the threshold bar,
             the end lights and the approach lights inside the blast pad. --- */
      const flush = [], windows = [];                          // windows: { t, s, ry, c }
      const TOP = kit.y(L.paintTop) + 0.012;                   // the fixture's top, clear of every paint layer
      const flushLight = (t, s, north, south, o = {}) => {
        flush.push({ x: t, z: s });
        if (north) windows.push({ t, s, ry: 0, c: north });
        if (south) windows.push({ t, s, ry: Math.PI, c: south });
        glow(t, TOP + 0.02, s, north || OFF, south || OFF, Object.assign({ size: 0.8, beam: 0.2, spill: 0.1 }, o));
      };

      /* centerline lights: every 50 ft, 2 ft east of the line. Toward the north they are white. Toward the
         south (traffic rolling out on 36R) the last 1,000 ft is red and the 2,000 ft before it alternates. */
      const LIGHT0 = -3.9;                                     // the row the lights are counted from: the threshold bar, read off the touchdown zone rows
      for (let k = 1, s; (s = LIGHT0 + k * 50 * FT) < S_END; k++) flushLight(0.6, s, WHT, s < 1000 * FT || k % 2 ? RED : WHT, { size: 0.75 });
      /* touchdown zone: rows of three each side every 100 ft, white, toward arrivals only */
      for (let k = 1, s; (s = LIGHT0 + k * 100 * FT) < S_END; k++) for (const sg of [-1, 1]) for (const f of [36, 41, 46]) flushLight(sg * f * FT, s, WHT, null, { size: 0.7 });
      /* runway end lights: four each side on 10 ft centers, red toward the runway (photo: outermost at 26 m) */
      for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) flushLight(sg * (17 + i * 3.02), -1.2, null, RED, { size: 0.85, power: 1.1 });
      /* threshold bar: green toward arrivals, every 5 ft, 45 ft past each runway edge. Flush where it is paved. */
      const raised = [];                                       // { t, s, h, c }: a lamp on a stake, shining north
      for (let k = -24; k <= 24; k++) {
        const t = k * 5 * FT;
        if (t > PAD_HALF + 0.4) raised.push({ t, s: -4.3, h: 0.36, c: GRN, size: 0.95 });
        else flushLight(t, -3.45, GRN, null, { size: 0.9, power: 1.15 });
      }
      /* approach lights in the blast pad, 100 ft apart: five white on the centerline (40.5 inch centers) and
         three red each side, 36, 41 and 46 ft out */
      const barOf5 = [-2, -1, 0, 1, 2].map((i) => (i * 40.5 * FT) / 12), sideOf3 = [36, 41, 46].map((f) => f * FT);
      for (const s of [-33.9, -64.3, -94.8]) {
        for (const t of barOf5) flushLight(t, s, WHT, null, { size: 1.0, power: 1.25 });
        for (const sg of [-1, 1]) for (const t of sideOf3) flushLight(sg * t, s, RED, null, { size: 0.9, power: 1.1 });
      }
      /* ...and raised on the concrete strips north of it: 400 ft, the full bar at 500 ft, and 600 ft on T bars */
      for (const t of barOf5) raised.push({ t, s: -128.1, h: 0.55, c: WHT });
      for (const sg of [-1, 1]) for (const t of sideOf3) raised.push({ t: sg * t, s: -128.1, h: 0.55, c: RED });
      for (const t of barOf5) raised.push({ t, s: -155.8, h: 0.55, c: WHT });
      for (const sg of [-1, 1]) { for (const t of sideOf3) raised.push({ t: sg * t, s: -155.8, h: 0.55, c: RED }); for (const f of [13.75, 18.75, 23.75, 28.75]) raised.push({ t: sg * f * FT, s: -155.8, h: 0.55, c: WHT }); }
      const T_BAR = 1.6, T_S = -186.2, tBars = [{ t: 0, half: 2.35 }, { t: -41 * FT, half: 1.85 }, { t: 41 * FT, half: 1.85 }];
      for (const t of barOf5) raised.push({ t, s: T_S, h: T_BAR + 0.16, c: WHT, bar: true });
      for (const sg of [-1, 1]) for (const t of sideOf3) raised.push({ t: sg * t, s: T_S, h: T_BAR + 0.16, c: RED, bar: true });

      {
        const body = bake([
          { g: cyl(0.15, 0.152, 0, TOP - 0.006, 16), c: DARK },
          { g: cyl(0.105, 0.112, TOP - 0.006, TOP, 16), c: STEEL },
          { g: box(0.2, 0.006, 0.03, 0, TOP - 0.002, 0), c: lin(0x2a2b2d) },
        ]);
        inst(body, bodyMat, flush).castShadow = false;
        const win = bake([{ g: box(0.085, 0.014, 0.028, 0, TOP + 0.006, -0.062) }]);
        tint(inst(win, lensMat, windows.map((w) => ({ x: w.t, z: w.s, ry: w.ry }))), windows.map((w) => w.c));
      }
      {
        /* a raised approach lamp: a sealed beam lamp in a holder, tipped a few degrees up, on a conduit stake */
        const tilt = M(0, 0, 0, 0.14, 0, 0);
        const head = bake([
          { g: new THREE.CylinderGeometry(0.105, 0.09, 0.15, 14).rotateX(Math.PI / 2), m: tilt, c: ALU },
          { g: new THREE.CylinderGeometry(0.118, 0.118, 0.03, 14).rotateX(Math.PI / 2).translate(0, 0, -0.07), m: tilt, c: lin(0x8d9195) },
          { g: box(0.05, 0.1, 0.05, 0, -0.13, 0.02), c: lin(0x8d9195) },
          { g: box(0.16, 0.02, 0.04, 0, -0.085, 0.02), c: lin(0x8d9195) },
        ]);
        inst(head, bodyMat, raised.map((l) => ({ x: l.t, y: l.h, z: l.s })));
        const lens = bake([{ g: new THREE.CircleGeometry(0.098, 14).rotateY(Math.PI).translate(0, 0, -0.087), m: tilt }]);
        tint(inst(lens, lensMat, raised.map((l) => ({ x: l.t, y: l.h, z: l.s }))), raised.map((l) => l.c));
        const stakes = raised.filter((l) => !l.bar);
        const stake = bake([{ g: cyl(0.024, 0.024, 0, 1, 8), c: ALU }, { g: cyl(0.04, 0.04, 0, 0.1, 8), c: FIX_YEL }, { g: cyl(0.11, 0.11, 0, 0.02, 10), c: STEEL }]);
        inst(stake, bodyMat, stakes.map((l) => ({ x: l.t, z: l.s + 0.02, sy: l.h - 0.16 })));
        for (const l of raised) glow(l.t, l.h, l.s - 0.1, l.c, OFF, { size: l.size || 1.15, beam: 0.25, spill: 0.1, power: l.c === WHT ? 1.3 : 1.15 });
      }

      /* --- runway edge lights (type L-862, 14 inches tall): the photograph shows them as dots on the shoulder
             about 1 m outside the edge. Their stations are not evenly spaced in the photograph, so each one is
             where its dot is. Where pavement joins and no dot shows, a flush fixture keeps the 200 ft rule. --- */
      const EDGE_T = 23.9;
      const edge = [...[133.3, 203.3, 264.2, 325.2, 374.0, 437.0].map((s) => [EDGE_T, s]), ...[159.5, 212.0, 264.2, 337.5, 398.7].map((s) => [-EDGE_T, s])];
      for (const [t, s] of [[EDGE_T, 72.4], [EDGE_T, 11.5], [-EDGE_T, 98.5], [-EDGE_T, 37.6]]) flushLight(t, s, WHT, YEL, { size: 0.8, spill: 0.2 });
      {
        const body = bake([
          { g: cyl(0.16, 0.17, 0, 0.035, 14), c: STEEL },
          { g: cyl(0.034, 0.034, 0.035, 0.1, 8), c: ALU },
          { g: cyl(0.028, 0.028, 0.1, 0.17, 8), c: FIX_YEL },
          { g: cyl(0.09, 0.06, 0.17, 0.235, 14), c: FIX_YEL },
          { g: cyl(0.094, 0.094, 0.235, 0.25, 14), c: ALU },
          { g: cyl(0.05, 0.078, 0.343, 0.358, 12), c: ALU },
        ]);
        inst(body, bodyMat, edge.map(([t, s]) => ({ x: t, z: s })));
        const dome = new THREE.CylinderGeometry(0.062, 0.078, 0.095, 14, 1).translate(0, 0.297, 0).toNonIndexed(), col = [];
        for (let i = 0; i < dome.attributes.position.count; i++) { const c = dome.attributes.position.getZ(i) <= 0.001 ? WHT : YEL; col.push(c[0], c[1], c[2]); }
        dome.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        inst(dome, lensMat, edge.map(([t, s]) => ({ x: t, z: s })));
        for (const [t, s] of edge) glow(t, 0.3, s, WHT, YEL, { size: 1.05, beam: 0.1, spill: 0.5 });
      }

      /* --- everything there is only one or a few of: T bars, the PAPI, signs, handholes --- */
      const solid = [], lit = [], faces = [];                 // parts for bake(): bodies, glowing lenses, sign faces
      const at = (g, c, x, y, z, ry = 0, rx = 0) => solid.push({ g, c, m: M(x, y, z, rx, ry, 0) });

      for (const b of tBars) {
        at(cyl(0.045, 0.045, 0, T_BAR, 10), FIX_YEL, b.t, 0, T_S + 0.06);
        at(cyl(0.12, 0.12, 0, 0.02, 12), STEEL, b.t, 0, T_S + 0.06);
        at(new THREE.CylinderGeometry(0.03, 0.03, b.half * 2, 8).rotateZ(Math.PI / 2), FIX_YEL, b.t, T_BAR, T_S + 0.02);
        for (const sg of [-1, 1]) at(new THREE.CylinderGeometry(0.016, 0.016, 1.0, 6).rotateZ(sg * 0.9), FIX_YEL, b.t + sg * 0.42, T_BAR - 0.32, T_S + 0.06);
      }

      /* PAPI: four boxes on legs 1,469 ft from the threshold on the east side, 9.1 m (30 ft) apart, the nearest
         18.4 m from the runway edge, with its power unit beyond. Each box is set to its own angle; from below
         that angle it shows red and from above it white, so from the ground all four are red. */
      const PAPI_S = 447.8, PAPI_T = [41.25, 50.3, 59.4, 68.5], PAPI_ANGLE = [3.5, 3 + 1 / 6, 2 + 5 / 6, 2.5];
      PAPI_T.forEach((t, i) => {
        const y = 0.62, up = 0.052;
        for (const [dx, dz] of [[-0.24, -0.34], [0.24, -0.34], [-0.24, 0.34], [0.24, 0.34]]) { at(cyl(0.02, 0.02, 0, y, 8), ALU, t + dx, 0, PAPI_S + dz); at(cyl(0.07, 0.07, 0, 0.015, 10), STEEL, t + dx, 0, PAPI_S + dz); }
        at(box(0.62, 0.03, 0.8), ALU, t, y, PAPI_S, 0, up);
        at(box(0.6, 0.25, 0.94), ORANGE, t, y + 0.14, PAPI_S, 0, up);
        at(box(0.64, 0.02, 0.98), lin(0xc24a1b), t, y + 0.275, PAPI_S, 0, up);
        at(box(0.2, 0.14, 0.12), lin(0x8f9396), t, y + 0.1, PAPI_S + 0.53, 0, up);
        at(box(0.5, 0.17, 0.02), lin(0x1b1c1e), t, y + 0.14, PAPI_S - 0.472, 0, up);
        at(box(0.66, 0.02, 0.2), lin(0xc24a1b), t, y + 0.285, PAPI_S - 0.55, 0, up);                 // the hood over the lenses
        for (const dx of [-0.24, 0.24]) at(box(0.014, 0.014, 0.68), ALU, t + dx, 0.3, PAPI_S);        // braces between the legs
        for (const dz of [-0.34, 0.34]) at(box(0.48, 0.014, 0.014), ALU, t, 0.3, PAPI_S + dz);
        at(cyl(0.02, 0.02, 0, y + 0.06, 8), lin(0x55585b), t + 0.05, 0, PAPI_S + 0.56);               // the supply conduit
        at(box(1.0, 0.05, 1.25), CONC, t, 0.025, PAPI_S);
        for (const dx of [-0.15, 0.15]) {
          lit.push({ g: new THREE.CircleGeometry(0.062, 16).rotateY(Math.PI), c: [1, 0.12, 0.08], m: M(t + dx, y + 0.165, PAPI_S - 0.486, up, 0, 0) });
          glow(t + dx, y + 0.165, PAPI_S - 0.55, WHT, OFF, { size: 1.5, beam: 0.9, spill: 0.02, power: 1.5, papi: (PAPI_ANGLE[i] * Math.PI) / 180 });
        }
      });
      at(box(0.75, 1.15, 0.4), lin(0xb7babc), 79.3, 0.9, PAPI_S + 0.3);
      at(box(0.8, 0.04, 0.46), lin(0x9a9d9f), 79.3, 1.49, PAPI_S + 0.3);
      for (const dx of [-0.28, 0.28]) at(cyl(0.03, 0.03, 0, 0.35, 8), ALU, 79.3 + dx, 0, PAPI_S + 0.3);
      at(box(1.3, 0.08, 1.0), CONC, 79.3, 0.04, PAPI_S + 0.3);

      /* signs: a lit panel in a dark housing on frangible legs, on its own small concrete pad */
      const atlas = { w: 1024, h: 512, cells: {} };
      const HOLD_L = 2.85, HOLD_H = 30 * 0.0254, LOC_L = 0.92, DIST = 48 * 0.0254;
      /* Holding position signs stand either side of each taxiway at its hold line, 86 m (280 ft) from the
         centerline. The markings piece already places the ones at (530, -166) and (358, -70) and the two on the
         painted island, so only the two it does not have are built here: north of taxiway B and north of E. */
      const holds = [                                          // s, t, the way the face looks (+1 east), the taxiway's letter, location panel at the viewer's left?
        { s: -17.4, t: -87.2, face: -1, letter: 'B', left: true },
        { s: -17.1, t: 86.7, face: 1, letter: 'E', left: false },
      ];
      const signTex = kit.canvasTexture(atlas.w, atlas.h, (g) => {
        g.fillStyle = '#101112'; g.fillRect(0, 0, atlas.w, atlas.h);
        const font = (px) => `700 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        holds.forEach((h, i) => {
          const x = (i % 2) * 512, y = Math.floor(i / 2) * 136, w = 480, hh = 128, lw = Math.round((w * LOC_L) / HOLD_L), lx = h.left ? x : x + w - lw, rx = h.left ? x + lw : x;
          g.fillStyle = '#9c1016'; g.fillRect(rx, y, w - lw, hh);
          g.font = font(96); g.lineWidth = 5; g.strokeStyle = '#111'; g.strokeText('18L', rx + (w - lw) / 2, y + hh / 2 + 5); g.fillStyle = '#f6f4ee'; g.fillText('18L', rx + (w - lw) / 2, y + hh / 2 + 5);
          g.fillStyle = '#0d0d0e'; g.fillRect(lx, y, lw, hh);
          g.strokeStyle = '#f1c21c'; g.lineWidth = 6; g.strokeRect(lx + 9, y + 9, lw - 18, hh - 18);
          g.fillStyle = '#f1c21c'; g.font = font(88); g.fillText(h.letter, lx + lw / 2, y + hh / 2 + 5);
          g.fillStyle = '#0d0d0e'; g.fillRect(h.left ? x + lw - 3 : x + w - lw - 3, y, 6, hh);
          atlas.cells['h' + i] = [x / atlas.w, 1 - (y + hh) / atlas.h, (x + w) / atlas.w, 1 - y / atlas.h];
        });
        ['8', '1'].forEach((d, i) => {
          const x = i * 200, y = 290, s = 192;
          g.fillStyle = '#0b0b0c'; g.fillRect(x, y, s, s);
          g.fillStyle = '#f4f2ec'; g.font = font(168); g.fillText(d, x + s / 2, y + s / 2 + 8);
          atlas.cells['d' + d] = [x / atlas.w, 1 - (y + s) / atlas.h, (x + s) / atlas.w, 1 - y / atlas.h];
        });
      });
      const HOUSING = lin(0x26282a);
      holds.forEach((h, i) => {
        const y0 = 42 * 0.0254 - HOLD_H, ry = h.face > 0 ? Math.PI / 2 : -Math.PI / 2;       // the panel runs along the runway and looks across it
        at(box(HOLD_L + 0.06, HOLD_H + 0.06, 0.2), HOUSING, h.t, y0 + HOLD_H / 2, h.s, ry);
        for (const d of [-1.05, 0, 1.05]) { at(cyl(0.035, 0.035, 0, y0, 8), ALU, h.t, 0, h.s + d); at(cyl(0.05, 0.05, 0.02, 0.09, 8), FIX_YEL, h.t, 0, h.s + d); }
        at(box(1.25, 0.05, 4.7), CONC, h.t, 0.025, h.s);
        faces.push({ g: new THREE.PlaneGeometry(HOLD_L, HOLD_H), m: M(h.t + h.face * 0.102, y0 + HOLD_H / 2, h.s, 0, ry, 0), uv: atlas.cells['h' + i] });
      });
      {
        const s = 1000 * FT - 0.2, t = 38.5, y0 = 60 * 0.0254 - DIST;                         // 1,000 ft from the threshold, 15.6 m (51 ft) from the edge
        at(box(DIST + 0.06, DIST + 0.06, 0.22), HOUSING, t, y0 + DIST / 2, s);
        for (const d of [-0.42, 0.42]) { at(cyl(0.04, 0.04, 0, y0, 8), ALU, t + d, 0, s); at(cyl(0.055, 0.055, 0.02, 0.1, 8), FIX_YEL, t + d, 0, s); }
        at(box(2.7, 0.05, 1.4), CONC, t, 0.025, s);
        faces.push({ g: new THREE.PlaneGeometry(DIST, DIST), m: M(t, y0 + DIST / 2, s - 0.112, 0, Math.PI, 0), uv: atlas.cells.d8 });      // looks north: 8,000 ft to go for 18L
        faces.push({ g: new THREE.PlaneGeometry(DIST, DIST), m: M(t, y0 + DIST / 2, s + 0.112, 0, 0, 0), uv: atlas.cells.d1 });            // looks south: 1,000 ft to go for 36R
      }

      /* handholes for the light circuits: lids in the blast pad beside each centerline bar, boxes along its
         west edge, and lids beside three of the edge lights, all where the photograph shows them */
      for (const s of [-98.1, -67.7, -37.25]) at(cyl(0.3, 0.3, 0, kit.y(L.paint) + 0.006, 18), DARK, 0.1, 0, s);
      for (const s of [-121.9, -98.3, -67.9, -37.5, -10.0]) { at(box(0.95, 0.12, 0.95), CONC, -29.6, 0.06, s); at(cyl(0.3, 0.3, 0.12, 0.135, 16), STEEL, -29.6, 0, s); }
      for (const [t, s] of [[24.0, 371.0], [-23.9, 266.8], [-24.0, 401.7]]) at(cyl(0.2, 0.2, 0, kit.y(L.paint) + 0.006, 14), DARK, t, 0, s);

      rw.add(kit.mesh(bake(solid), bodyMat));
      const litMesh = new THREE.Mesh(bake(lit), lensMat);
      rw.add(litMesh);
      const faceMesh = new THREE.Mesh(bake(faces), new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.45, metalness: 0, vertexColors: true }));
      faceMesh.receiveShadow = true;
      rw.add(faceMesh);

      /* --- the glows: one draw call of points --- */
      {
        const n = glows.length, pos = new Float32Array(n * 3), ca = new Float32Array(n * 3), cb = new Float32Array(n * 3), prm = new Float32Array(n * 4), pp = new Float32Array(n);
        glows.forEach((l, i) => {
          pos.set([l.t, l.y, l.s], i * 3);
          ca.set(l.a.map((v) => v * l.power), i * 3); cb.set(l.b.map((v) => v * l.power), i * 3);
          prm.set([l.size, l.beam, l.spill, 0], i * 4); pp[i] = l.papi;
        });
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('colorA', new THREE.BufferAttribute(ca, 3));
        g.setAttribute('colorB', new THREE.BufferAttribute(cb, 3));
        g.setAttribute('prm', new THREE.BufferAttribute(prm, 4));
        g.setAttribute('papi', new THREE.BufferAttribute(pp, 1));
        const mat = new THREE.ShaderMaterial({
          uniforms: { uH: { value: 900 } },
          transparent: true, depthWrite: false, fog: false, toneMapped: false,
          blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,     // the core covers what is behind it, the halo adds to it
          vertexShader: `
            attribute vec3 colorA; attribute vec3 colorB; attribute vec4 prm; attribute float papi;
            uniform float uH;
            varying vec3 vColor; varying float vGain;
            #include <common>
            #include <logdepthbuf_pars_vertex>
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              bool persp = isPerspectiveMatrix(projectionMatrix);
              vec3 toCam = persp ? normalize(cameraPosition - wp.xyz) : normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));
              vec3 north = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, -1.0));
              float c = dot(toCam, north);
              float f = max(smoothstep(prm.y - 0.3, prm.y + 0.25, c), prm.z), b = max(smoothstep(prm.y - 0.3, prm.y + 0.25, -c), prm.z);
              vec3 a = colorA;
              if (papi > 0.0) a = mix(vec3(1.0, 0.07, 0.04), vec3(1.0, 0.97, 0.9), smoothstep(papi - 0.0012, papi + 0.0012, asin(clamp(toCam.y, -1.0, 1.0)))) * length(colorA) * 0.58;
              vColor = a * f + colorB * b;
              vec4 mv = viewMatrix * wp;
              if (persp) mv.xyz *= 1.0 - min(0.5, prm.x * 0.7 / length(mv.xyz));      // drawn a little nearer, so the ground under a light does not cut its glow in half
              gl_Position = projectionMatrix * mv;
              float px = prm.x * projectionMatrix[1][1] * uH * 0.5 / gl_Position.w, least = uH / 250.0;
              vGain = clamp(px / least, 0.62, 1.0);
              gl_PointSize = clamp(px, least, uH / 14.0);
              #include <logdepthbuf_vertex>
            }`,
          fragmentShader: `
            varying vec3 vColor; varying float vGain;
            #include <common>
            #include <logdepthbuf_pars_fragment>
            void main() {
              #include <logdepthbuf_fragment>
              vec2 q = gl_PointCoord * 2.0 - 1.0;
              float d = dot(q, q);
              if (d > 1.0) discard;
              float core = exp(-d * 34.0), halo = exp(-d * 5.5) * (1.0 - d) * 0.34;
              vec3 hot = mix(vColor, vec3(1.0), core * core * 0.55);          // the very middle burns toward white
              gl_FragColor = vec4((hot * core + vColor * halo) * vGain, min(1.0, core * 1.3) * vGain * clamp(max(vColor.r, max(vColor.g, vColor.b)) * 1.6, 0.0, 1.0));
            }`,
        });
        const pts = new THREE.Points(g, mat);
        pts.renderOrder = 20;
        pts.onBeforeRender = (renderer) => { mat.uniforms.uH.value = renderer.domElement.height; };
        rw.add(pts);
      }
    },
  };
})();
