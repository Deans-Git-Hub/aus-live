/* An example design, to show the kit's conventions: not on the field (it is not in list.js). Open it with
   cars/index.html?also=_example.js&id=_example. A generic sedan of round numbers, not measured. */
(function () {
  const AUS = (window.AUS = window.AUS || {});
  const L = 4.85, W = 1.84, H = 1.44, WB = 2.82, R = 0.345, TRACK = 1.58;
  AUS.carDesigns._example = {
    name: 'Example sedan', class: 'sedan', share: 0,
    dims: { L, W, H, wheelbase: WB, track: TRACK, tire: 2 * R, ground: 0.14 },
    build(b) {
      // the lower body: rear bumper to front bumper, widest about 0.6 m up, the hood and trunk as its top
      // The bottom edge (y0) rises over each wheel and comes down again: that is the wheel arch. Seven rings per arch
      // keep it round; yw stays above y0 there so the section stays a section.
      const arch = (xw, top) => [[-0.45, 0.2], [-0.38, 0.44], [-0.26, top - 0.08], [0, top], [0.26, top - 0.08], [0.38, 0.44], [0.45, 0.2]].map(([dx, y]) => [xw + dx, y]);
      const bottom = [[-2.42, 0.32], [-2.3, 0.24], [-1.9, 0.2], ...arch(-WB / 2, 0.74), [-0.5, 0.18], [0.5, 0.18], ...arch(WB / 2, 0.74), [1.9, 0.21], [2.25, 0.25], [2.43, 0.33]];
      const lerp = (tab, x) => { for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [x0, v0] = tab[i - 1], [x1, v1] = tab[i]; return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0); } return tab[tab.length - 1][1]; };
      const top = [[-2.42, 0.80], [-2.3, 0.98], [-1.9, 1.0], [-1.3, 0.99], [-0.5, 0.97], [0.5, 0.95], [1.3, 0.90], [1.9, 0.84], [2.25, 0.76], [2.43, 0.66]];
      const half = [[-2.42, 0.80], [-2.3, 0.89], [-1.9, 0.91], [-1.3, 0.92], [1.3, 0.92], [1.9, 0.89], [2.25, 0.84], [2.43, 0.74]];
      const body = bottom.map(([x, y0]) => { const y1 = lerp(top, x); return { x, y0, y1, w: lerp(half, x), yw: Math.max(y0 + 0.06, Math.min(0.6, (y0 + y1) / 2 + 0.1)), e: 5 }; });
      b.shell(body, { sides: 10, caps: true, tile: (x, y, side, i, k) => (k < 3 ? 'paintLow' : 'paint') });
      for (const x of [WB / 2, -WB / 2]) b.wheelWell(x, R + 0.06, 0.9, 0.35);
      // the greenhouse: it sits on the beltline at 0.95 m; its first and last rings close to a line, which makes the
      // windshield and the rear window. Glass on the sides between the pillars, paint on the roof and the pillars.
      const gh = [
        { x: -1.80, y1: 0.96 }, { x: -1.55, y1: 1.12 }, { x: -1.15, y1: 1.33 }, { x: -0.80, y1: 1.43 },
        { x: -0.20, y1: 1.44 }, { x: 0.25, y1: 1.41 }, { x: 0.65, y1: 1.23 }, { x: 1.05, y1: 0.96 },
      ].map((r) => Object.assign({ y0: 0.95, yw: 0.951, w: 0.80, wt: 0.62, e: 3.5 }, r));
      b.shell(gh, { sides: 8, tile: (x, y, side, i, k) => {
        if (k >= 6) return 'paint';                               // the roof
        if (i === gh.length - 2) return 'glassF';                 // the windshield
        if (i === 0) return 'glass';                              // the rear window
        if (Math.abs(x - 0.62) < 0.12 || Math.abs(x + 0.15) < 0.07 || Math.abs(x + 1.2) < 0.15) return 'paint';   // A, B and C pillars
        return 'glass';
      } });
      // wheels, lights, mirrors, the plate
      for (const x of [WB / 2, -WB / 2]) for (const z of [1, -1]) b.carWheel(x, z * (TRACK / 2 + 0.11), R, 0.225, 'rim5');
      const hw = AUS.carKit.halfWidth;
      for (const s of [1, -1]) {
        b.shellPatch(body, 10, 2.12, 2.4, 5, 7, 'head', s);              // a headlight laid on the curved nose
        b.shellPatch(body, 10, -2.4, -2.2, 6, 8, 'tail', s);             // a tail light wrapping the corner
        b.shellPatch(body, 10, -0.75, 0.55, 5.5, 5.6, 'under', s, { nk: 1, nx: 2 });   // a door seam line... (thin)
        b.mirror(0.72, 1.02, hw(body, 0.72, 0.97), s);                    // a door mirror
      }
      b.decal('grille', 2.435, 0.48, 0, 0.9, 0.18, 'f'); b.decal('plate', -2.425, 0.62, 0, 0.32, 0.16, 'b');
    },
    low(b) {
      // far away: a side outline pushed across, a narrower glasshouse on it, four plain wheels
      b.prism([[-2.42, 0.3], [2.43, 0.3], [2.43, 0.66], [1.9, 0.86], [0.9, 0.95], [-1.8, 0.98], [-2.42, 0.86]], -0.9, 0.9, '#ffffff', 'paint', [['under']]);   // one entry per edge: a tile, nothing for the default, or null to leave that face out
      b.prism([[-1.8, 0.96], [1.05, 0.96], [0.3, 1.42], [-0.9, 1.43]], -0.72, 0.72, '#ffffff', 'glass', [null, ['glassF'], ['paint'], ['glass']]);
      for (const x of [WB / 2, -WB / 2]) for (const z of [1, -1]) b.carWheel(x, z * (TRACK / 2 + 0.11), R, 0.225, 'rim5', 6);
    },
  };
})();
