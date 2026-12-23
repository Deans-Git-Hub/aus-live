/* The Barbara Jordan Terminal inside the slice: from the west edge (x = -300) to the east end of the concourse.

   WHAT IS HERE, west to east
     - the glass drum of the east infill (cut by the slice edge), the old concourse wing that bends southwest,
       and the old concourse arm with its lower bay, mechanical penthouse and the apron level gate 13 building
     - the nine gate expansion that opened in 2019: a concourse level podium with gate blocks north and south,
       a tall glazed hall above it, and one long roof whose louvered canopy overhangs on all four sides, held by
       pairs of raking struts. The east end has a glass box at concourse level with the open terrace on top.

   WHERE THE NUMBERS COME FROM (see ref/terminal and tools-terminal)
     Plan: ref/aerial.jpg, read with tools-terminal/grid.js. The expansion is turned 1.17 degrees from the grid
     (east end north), so it is built in its own frame: origin EXT_O at the middle of the hall roof, u east
     along the building, v south across it. Hall roof 153.4 x 28.3 m, canopy 168.2 x 42.7 m, structural bay
     12.19 m (40 ft, from the strut pairs seen through the canopy), canopy rafters 2.6 m apart.
     The map outline (data.terminal) matches the photograph for the old building and is used there. For the
     expansion it sits about 5 m west and 3 m south of the photograph; the photograph wins.
     Heights: sun elevation about 45 degrees at azimuth 174, worked out from the A321 parked south of the
     concourse in the aerial (tailplane tip 5.5 m up throws a 5.8 m shadow, wingtip 4.6 m throws 4.3 m) and
     the direction of the roof floodlight shadows. Canopy edge shadow 20.6 m long: canopy edge about 19 m,
     cross checked against Boeing 737 fins (12.5 m) in a ground photograph. Gate blocks 13.8 m, old concourse
     roof 16 m, penthouse 5 m above it, roof floodlights 9 m, drum 17.5 m.
     Facades: the architect's photographs (ref/terminal/web/g1.jpg from the east, g2.jpg at dusk from the
     northeast) and Wikimedia Commons "Austin-Bergstrom International Airport tarmac December 2024".
     Glass module 1.524 m (5 ft), an eighth of the bay.

   THE BRIDGE DOORS
     The concourse floor is FLOOR = 4.2 m above the apron (derived, not published: read off the architect's
     photograph from the east, and the same figure the bridges piece got for the rotunda floors from shadows). Every gate
     with a bridge gets a portal on the wall where its bridge leaves. Where the map's bridge end stands clear
     of the wall there is a short fixed link out to it. AUS.terminal = { floor, doors: [{ ref, p [x, z],
     wall [x, z], out [x, z], y }] } tells the bridges piece where each one is: p is where the link ends. */
(function () {
  const AUS = (window.AUS = window.AUS || {});
  AUS.pieces = AUS.pieces || {};
  const FLOOR = 4.2;
  const X_CUT = -300;
  const EXT_O = [-97.2, -35.45], EXT_TH = (1.17 * Math.PI) / 180;
  const BAY = 12.192, MOD = 1.524;
  /* the expansion, in its own frame (u east, v south) */
  const HALL = { u0: -76.7, u1: 76.7, v: 14.15, sill: 10.8, head: 19.3, top: 20.9, deck: 20.5 };
  const CAN = { u0: -84.5, u1: 83.7, v: 21.35, yIn: 19.95, drop: 1.4 };
  const POD = { u0: -84.5, u1: 85.5, v: 20.3, top: 10.5, soffit: 3.4 };
  const NODE_H = 13.8, NODE_N = -28.0, NODE_S = 27.5;
  const N_NODES = [[-61.7, -48.3], [-0.7, 12.5], [35.4, 77.2]];
  const S_NODES = [[-35.7, -22.8], [12.7, 25.9], [37.0, 78.0]];

  AUS.pieces.terminal = { label: 'Terminal', build };

  function build(ctx) {
    const { THREE, kit, group } = ctx;
    const D = ctx.data;
    const rnd = kit.rand(20190227);
    const C0 = Math.cos(EXT_TH), S0 = Math.sin(EXT_TH);
    const E = (u, v) => [EXT_O[0] + u * C0 + v * S0, EXT_O[1] - u * S0 + v * C0];

    /* ------------------------------------------------------------------ textures */
    const speck = (g, w, h, n, a, light) => { for (let i = 0; i < n; i++) { const c = light ? 255 : 0; g.fillStyle = `rgba(${c},${c},${c},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } };
    const streak = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h * 0.6, l = h * (0.08 + rnd() * 0.5), gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(58,52,44,${a * rnd()})`); gr.addColorStop(1, 'rgba(58,52,44,0)'); g.fillStyle = gr; g.fillRect(x, y, 2 + rnd() * 7, l); } };
    const T = {};
    T.panel = kit.canvasTexture(512, 512, (g, w, h) => {      // metal and stone faced panels, 1.524 x 0.762 m
      g.fillStyle = '#cbc6ba'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const k = 196 + Math.floor(rnd() * 14); g.fillStyle = `rgb(${k + 6},${k + 2},${k - 8})`; g.fillRect(c * 256 + 2, r * 128 + 2, 252, 124); }
      speck(g, w, h, 2600, 0.05); streak(g, w, h, 26, 0.07);
      g.fillStyle = 'rgba(70,66,58,0.75)';
      for (let r = 0; r < 4; r++) g.fillRect(0, r * 128, w, 2);
      for (let c = 0; c < 2; c++) g.fillRect(c * 256, 0, 2, h);
      g.fillStyle = 'rgba(255,255,255,0.25)';
      for (let r = 0; r < 4; r++) g.fillRect(0, r * 128 + 2, w, 1);
    }, { repeat: [1, 1] });
    T.cmu = kit.canvasTexture(512, 512, (g, w, h) => {        // split face block, 0.4 x 0.2 m, buff
      g.fillStyle = '#8f8676'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const k = rnd() * 22; g.fillStyle = `rgb(${172 + k},${160 + k},${138 + k})`; g.fillRect(c * 128 + (r % 2) * 64 + 2, r * 64 + 2, 124, 60); }
      speck(g, w, h, 5000, 0.1); speck(g, w, h, 1500, 0.1, true); streak(g, w, h, 18, 0.12);
    }, { repeat: [1, 1] });
    T.conc = kit.canvasTexture(512, 512, (g, w, h) => {       // precast and cast concrete of the old building, 6 m tile
      g.fillStyle = '#a9a69d'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const k = 160 + Math.floor(rnd() * 14); g.fillStyle = `rgb(${k + 6},${k + 4},${k - 3})`; g.fillRect(c * 256 + 1, r * 128 + 1, 254, 126); }
      speck(g, w, h, 5200, 0.07); streak(g, w, h, 46, 0.13);
      g.fillStyle = 'rgba(52,50,46,0.6)';
      for (let r = 0; r < 4; r++) g.fillRect(0, r * 128, w, 2);
      for (let c = 0; c < 2; c++) g.fillRect(c * 256, 0, 2, h);
      g.fillStyle = 'rgba(40,38,34,0.5)';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.beginPath(); g.arc(c * 128 + 40, r * 128 + 40, 2.2, 0, 7); g.fill(); g.beginPath(); g.arc(c * 128 + 100, r * 128 + 96, 2.2, 0, 7); g.fill(); }
    }, { repeat: [1, 1] });
    T.roof = kit.canvasTexture(512, 512, (g, w, h) => {       // single ply membrane, 8 m tile, sheets 2 m wide
      g.fillStyle = '#b6b3aa'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h, r = 12 + rnd() * 60, gr = g.createRadialGradient(x, y, 0, x, y, r); const d = rnd() < 0.6; gr.addColorStop(0, d ? `rgba(92,88,80,${0.05 + rnd() * 0.1})` : `rgba(240,238,232,${0.06 + rnd() * 0.1})`); gr.addColorStop(1, 'rgba(120,116,108,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      speck(g, w, h, 3800, 0.07);
      for (let c = 0; c < 4; c++) { g.fillStyle = 'rgba(88,84,76,0.32)'; g.fillRect(c * 128, 0, 1.5, h); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(c * 128 + 2, 0, 1, h); }
      g.fillStyle = 'rgba(88,84,76,0.2)'; g.fillRect(0, 300, w, 1.5);
    }, { repeat: [1, 1] });
    T.seam = kit.canvasTexture(256, 256, (g, w, h) => {       // standing seam and ribbed metal, 2.4 m tile, ribs 0.4 m
      g.fillStyle = '#878c8d'; g.fillRect(0, 0, w, h);
      for (let c = 0; c < 6; c++) { const x = c * (w / 6); g.fillStyle = 'rgba(30,38,46,0.5)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(225,235,242,0.5)'; g.fillRect(x + 2, 0, 2, h); g.fillStyle = `rgba(0,0,0,${rnd() * 0.07})`; g.fillRect(x + 4, 0, w / 6 - 4, h); }
      speck(g, w, h, 900, 0.06); streak(g, w, h, 10, 0.1);
    }, { repeat: [1, 1] });
    T.louver = kit.canvasTexture(64, 64, (g, w, h) => {       // horizontal louver blades, 0.6 m tile
      g.fillStyle = '#23262a'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 8; r++) { const gr = g.createLinearGradient(0, r * 8, 0, r * 8 + 8); gr.addColorStop(0, '#8a8d8c'); gr.addColorStop(0.45, '#55595b'); gr.addColorStop(0.5, '#141618'); gr.addColorStop(1, '#1b1d20'); g.fillStyle = gr; g.fillRect(0, r * 8, w, 8); }
      g.fillStyle = '#6b6e6e'; g.fillRect(0, 0, 2, h);
    }, { repeat: [1, 1] });
    T.deck = kit.canvasTexture(256, 256, (g, w, h) => {       // ipe boards of the terrace, 2 m tile
      for (let r = 0; r < 16; r++) { const k = rnd() * 26; g.fillStyle = `rgb(${128 + k},${98 + k * 0.8},${72 + k * 0.6})`; g.fillRect(0, r * 16, w, 15); g.fillStyle = '#3a2c20'; g.fillRect(0, r * 16 + 15, w, 1); g.fillRect(rnd() * w, r * 16, 1.5, 15); }
      speck(g, w, h, 1200, 0.1);
    }, { repeat: [1, 1] });
    T.equip = kit.canvasTexture(256, 256, (g, w, h) => {      // painted sheet metal casings, 2 m tile
      g.fillStyle = '#b3b6b4'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(60,62,62,0.6)'; g.lineWidth = 1.5;
      for (let c = 0; c < 2; c++) g.strokeRect(c * 128 + 3, 3, 122, 250);
      for (let r = 0; r < 7; r++) { g.fillStyle = r % 2 ? '#3c4042' : '#8d9190'; g.fillRect(140, 150 + r * 12, 100, 6); }
      g.fillStyle = '#5a5e5e'; g.fillRect(58, 110, 8, 30); g.fillRect(20, 20, 30, 16);
      speck(g, w, h, 900, 0.08); streak(g, w, h, 8, 0.2);
    }, { repeat: [1, 1] });
    T.plant = kit.canvasTexture(64, 64, (g, w, h) => { g.fillStyle = '#3c5a2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgb(${40 + rnd() * 50},${70 + rnd() * 70},${30 + rnd() * 30})`; g.fillRect(rnd() * w, rnd() * h, 3, 3); } }, { repeat: [1, 1] });
    /* glass of the hall: one tile is a 12.19 m bay by 8.5 m (sill 10.8 to head 19.3), eight panes across */
    const HG = { w: 1024, h: 512, rows: [10.8, 13.4, 13.9, 15.8, 17.6, 19.3] };
    const hy = (y) => ((HALL.head - y) / (HALL.head - HALL.sill)) * HG.h;
    T.hallMap = kit.canvasTexture(HG.w, HG.h, (g, w, h) => {
      for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
        const k = rnd() * 20, y0 = hy(HG.rows[r + 1]), y1 = hy(HG.rows[r]);
        g.fillStyle = r === 1 ? `rgb(${150 + k * 0.4},${156 + k * 0.4},${150 + k * 0.4})` : `rgb(${44 + k},${66 + k},${78 + k})`;
        g.fillRect(c * 128, y0, 128, y1 - y0);
      }
    }, { repeat: [1, 1] });
    T.hallGlow = kit.canvasTexture(HG.w, HG.h, (g, w, h) => {  // the lit hall: timber ceiling, steel trusses, the mezzanine
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      let gr = g.createLinearGradient(0, 0, 0, hy(13.9));
      gr.addColorStop(0, 'rgb(255,188,112)'); gr.addColorStop(0.5, 'rgb(226,150,78)'); gr.addColorStop(1, 'rgb(150,96,52)');
      g.fillStyle = gr; g.fillRect(0, 0, w, hy(13.9));
      g.strokeStyle = 'rgba(46,30,16,0.85)'; g.lineWidth = 5;                       // truss chords and web
      g.beginPath(); g.moveTo(0, hy(18.9)); g.lineTo(w, hy(18.9)); g.moveTo(0, hy(16.7)); g.lineTo(w, hy(16.7)); g.stroke();
      g.lineWidth = 4; g.beginPath();
      for (let c = 0; c < 8; c++) { g.moveTo(c * 128, hy(16.7)); g.lineTo(c * 128 + 64, hy(18.9)); g.lineTo(c * 128 + 128, hy(16.7)); }
      g.stroke();
      for (let c = 0; c < 16; c++) { g.fillStyle = 'rgba(255,236,200,0.95)'; g.fillRect(c * 64 + 26, hy(18.6), 12, 5); }   // pendant lights
      gr = g.createLinearGradient(0, hy(13.4), 0, hy(10.8));
      gr.addColorStop(0, 'rgb(170,118,70)'); gr.addColorStop(1, 'rgb(96,66,40)');
      g.fillStyle = gr; g.fillRect(0, hy(13.4), w, hy(10.8) - hy(13.4));
      for (let c = 0; c < 22; c++) { g.fillStyle = 'rgba(255,226,180,0.8)'; g.fillRect(c * 47 + rnd() * 10, hy(13.1), 9, 4); }
      g.fillStyle = 'rgba(30,20,12,0.8)';
      for (let i = 0; i < 16; i++) { const x = rnd() * w, s = 0.8 + rnd() * 0.3; g.fillRect(x, hy(10.8) - 92 * s, 15 * s, 92 * s); g.beginPath(); g.arc(x + 7.5 * s, hy(10.8) - 101 * s, 8.5 * s, 0, 7); g.fill(); }
      g.fillRect(0, hy(11.9), w, 3);                                               // mezzanine rail
      g.fillStyle = 'rgba(20,14,8,0.9)'; g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); g.fillRect(506, hy(13.9), 12, h);
      g.fillStyle = '#000'; g.fillRect(0, hy(13.9), w, hy(13.4) - hy(13.9));
    }, { repeat: [1, 1] });
    const paneNormals = (cols, rows) => (g, w, h) => {         // each pane leans a hair its own way, so reflections break pane by pane
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { g.fillStyle = `rgb(${Math.round(128 + (rnd() - 0.5) * 16)},${Math.round(128 + (rnd() - 0.5) * 16)},255)`; g.fillRect((c * w) / cols, (r * h) / rows, w / cols + 1, h / rows + 1); }
    };
    T.hallNorm = kit.canvasTexture(256, 160, paneNormals(8, 5), { repeat: [1, 1], srgb: false });
    /* glass of the concourse level: one tile is 6.096 m by 8 m (y = 3.4 to 11.4), four panes across */
    const by = (y) => ((11.4 - y) / 8) * 512;
    const BROWS = [3.4, 4.2, 5.7, 7.2, 8.7, 9.7, 11.4];
    T.boxMap = kit.canvasTexture(512, 512, (g, w, h) => {
      for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) {
        const k = rnd() * 18, y0 = by(BROWS[r + 1]), y1 = by(BROWS[r]);
        g.fillStyle = r === 0 || r === 5 ? `rgb(${62 + k * 0.4},${90 + k * 0.4},${88 + k * 0.4})` : `rgb(${38 + k},${64 + k},${70 + k})`;
        g.fillRect(c * 128, y0, 128, y1 - y0);
      }
    }, { repeat: [1, 1] });
    T.boxGlow = kit.canvasTexture(512, 512, (g, w, h) => {     // hold rooms: back wall, ceiling lights, seats and people
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      const top = by(9.7), bot = by(4.2);
      const gr = g.createLinearGradient(0, top, 0, bot);
      gr.addColorStop(0, 'rgb(214,160,98)'); gr.addColorStop(0.35, 'rgb(150,106,64)'); gr.addColorStop(1, 'rgb(120,88,58)');
      g.fillStyle = gr; g.fillRect(0, top, w, bot - top);
      g.fillStyle = 'rgba(206,150,90,0.55)'; g.fillRect(150, by(8.3), 150, bot - by(8.3));       // timber wall
      g.fillStyle = 'rgba(226,222,210,0.45)'; g.fillRect(330, by(7.7), 120, bot - by(7.7));
      g.fillStyle = 'rgba(120,170,230,0.9)'; g.fillRect(372, by(6.8), 40, 26);                       // a gate screen
      for (let c = 0; c < 9; c++) { g.fillStyle = 'rgba(255,238,206,0.95)'; g.fillRect(c * 57 + 16, by(9.35), 14, 5); }
      g.fillStyle = 'rgba(24,18,12,0.85)';
      for (let c = 0; c < 9; c++) g.fillRect(40 + c * 30, bot - 50, 24, 50);                          // a row of seats
      for (let i = 0; i < 6; i++) { const x = 60 + rnd() * 400; g.fillRect(x, bot - 100, 15, 100); g.beginPath(); g.arc(x + 7.5, bot - 109, 8.5, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(16,12,8,0.9)'; g.fillRect(0, top, 12, bot - top);
    }, { repeat: [1, 1] });
    T.boxNorm = kit.canvasTexture(128, 192, paneNormals(4, 6), { repeat: [1, 1], srgb: false });
    /* the hall roof, painted once: 153.4 x 28.3 m, north at the top */
    T.roofMain = kit.canvasTexture(2048, 384, (g, w, h) => {
      const ux = (u) => ((u - HALL.u0) / (HALL.u1 - HALL.u0)) * w, vy = (v) => ((v + HALL.v) / (2 * HALL.v)) * h;
      g.fillStyle = '#bab7ae'; g.fillRect(0, 0, w, h);
      let gr = g.createLinearGradient(0, vy(-6.5), 0, vy(6));
      gr.addColorStop(0, 'rgba(116,112,104,0)'); gr.addColorStop(0.2, 'rgba(116,112,104,0.3)'); gr.addColorStop(0.8, 'rgba(116,112,104,0.3)'); gr.addColorStop(1, 'rgba(116,112,104,0)');
      g.fillStyle = gr; g.fillRect(0, vy(-6.5), w, vy(6) - vy(-6.5));
      for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 46; gr = g.createRadialGradient(x, y, 0, x, y, r); const d = rnd() < 0.62; gr.addColorStop(0, d ? `rgba(84,80,72,${0.05 + rnd() * 0.12})` : `rgba(244,242,236,${0.08 + rnd() * 0.12})`); gr.addColorStop(1, 'rgba(120,116,108,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (let u = HALL.u0; u < HALL.u1; u += 3.05) { g.fillStyle = 'rgba(80,76,68,0.28)'; g.fillRect(ux(u), 0, 1.2, h); g.fillStyle = `rgba(70,66,58,${rnd() * 0.1})`; g.fillRect(ux(u), 0, ux(3.05) - ux(0), h); }
      g.lineCap = 'round';
      for (const sgn of [-1, 1]) {                                                    // cricket lines zigzag between the drains
        g.strokeStyle = 'rgba(70,64,56,0.34)'; g.lineWidth = 5; g.beginPath();
        for (let k = -7, i = 0; k <= 7; k++, i++) { const u = 0.4 + BAY * k, v = sgn * (i % 2 ? 9.4 : 13.5); if (i) g.lineTo(ux(u), vy(v)); else g.moveTo(ux(u), vy(v)); }
        g.stroke();
        for (let k = -7; k <= 7; k++) { const x = ux(0.4 + BAY * k), y = vy(sgn * 11.8); gr = g.createRadialGradient(x, y, 0, x, y, 26); gr.addColorStop(0, 'rgba(60,54,46,0.4)'); gr.addColorStop(1, 'rgba(60,54,46,0)'); g.fillStyle = gr; g.fillRect(x - 26, y - 26, 52, 52); }
      }
      for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, l = 30 + rnd() * 120; gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(66,60,52,${rnd() * 0.22})`); gr.addColorStop(1, 'rgba(66,60,52,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + rnd() * 9, l); }
      speck(g, w, h, 9000, 0.06);
    });
    /* doors and openings of the apron level: roll up door, pair of doors, louver, the lit way into a bridge */
    T.doors = kit.canvasTexture(1024, 256, (g) => {
      g.fillStyle = '#6f7375'; g.fillRect(0, 0, 256, 256);
      for (let r = 0; r < 21; r++) { const gr = g.createLinearGradient(0, 8 + r * 11, 0, 19 + r * 11); gr.addColorStop(0, '#b4b8b8'); gr.addColorStop(0.8, '#8c9092'); gr.addColorStop(1, '#4a4e50'); g.fillStyle = gr; g.fillRect(10, 8 + r * 11, 236, 11); }
      g.fillStyle = '#d6b22a'; g.fillRect(10, 236, 236, 12); g.fillStyle = '#3a3d3f'; g.fillRect(0, 0, 10, 256); g.fillRect(246, 0, 10, 256); g.fillRect(0, 0, 256, 8);
      for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(40,36,30,${rnd() * 0.25})`; g.fillRect(10 + rnd() * 230, 60 + rnd() * 180, 4 + rnd() * 20, 2 + rnd() * 3); }
      g.fillStyle = '#4c5154'; g.fillRect(256, 0, 256, 256);
      for (const x of [268, 388]) { g.fillStyle = '#7f8c96'; g.fillRect(x, 12, 112, 244); g.fillStyle = '#1d2226'; g.fillRect(x + 66, 40, 30, 70); g.fillStyle = '#9aa4aa'; g.fillRect(x + 4, 214, 104, 36); g.fillStyle = '#c9ccce'; g.fillRect(x === 268 ? x + 96 : x + 8, 130, 8, 22); }
      g.fillStyle = '#2a2d30'; g.fillRect(512, 0, 256, 256);
      for (let r = 0; r < 16; r++) { const gr = g.createLinearGradient(0, r * 16, 0, r * 16 + 16); gr.addColorStop(0, '#8e9292'); gr.addColorStop(0.5, '#565a5c'); gr.addColorStop(0.55, '#141618'); gr.addColorStop(1, '#202326'); g.fillStyle = gr; g.fillRect(524, r * 16, 232, 16); }
      g.fillStyle = '#74787a'; g.fillRect(512, 0, 12, 256); g.fillRect(756, 0, 12, 256); g.fillRect(512, 0, 256, 6); g.fillRect(512, 250, 256, 6);
      g.fillStyle = '#17191c'; g.fillRect(768, 0, 256, 256);
      const gr = g.createLinearGradient(0, 20, 0, 256); gr.addColorStop(0, '#6a543a'); gr.addColorStop(0.3, '#30281f'); gr.addColorStop(1, '#1c1814');
      g.fillStyle = gr; g.fillRect(800, 18, 192, 238); g.fillStyle = '#8f9496'; g.fillRect(790, 10, 212, 8); g.fillRect(790, 10, 10, 246); g.fillRect(992, 10, 10, 246);
      g.fillStyle = 'rgba(255,224,170,0.85)'; g.fillRect(830, 26, 132, 7);
    });
    T.doorGlow = kit.canvasTexture(1024, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 256); const gr = g.createLinearGradient(0, 20, 0, 256); gr.addColorStop(0, '#b08a58'); gr.addColorStop(0.35, '#3a2c1c'); gr.addColorStop(1, '#120e0a'); g.fillStyle = gr; g.fillRect(800, 18, 192, 238); g.fillStyle = '#fff0cc'; g.fillRect(830, 26, 132, 7); });
    T.signs = kit.canvasTexture(512, 512, (g) => {             // gate numbers, 1 to 16, white on blue as at AUS
      for (let n = 1; n <= 16; n++) { const x = ((n - 1) % 4) * 128, y = Math.floor((n - 1) / 4) * 128; g.fillStyle = '#eef2f6'; g.fillRect(x, y, 128, 128); g.fillStyle = '#1d5fb4'; g.fillRect(x + 7, y + 7, 114, 114); g.fillStyle = '#fff'; g.font = '700 86px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x + 64, y + 69); }
    });

    /* ------------------------------------------------------------------ materials, one mesh each */
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const M = {
      panel: std({ map: T.panel, roughness: 0.62, metalness: 0.05 }),
      cmu: std({ map: T.cmu, roughness: 0.95 }),
      conc: std({ map: T.conc, roughness: 0.92 }),
      roof: std({ map: T.roof, roughness: 0.9 }),
      roofMain: std({ map: T.roofMain, roughness: 0.9 }),
      seam: std({ map: T.seam, roughness: 0.55, metalness: 0.2 }),
      cmuD: std({ map: T.cmu, color: 0x6c6c6c, roughness: 0.95 }),                  // block in the deep shade under the east end
      shade: std({ color: 0x4e5153, roughness: 0.9 }),
      louver: std({ map: T.louver, roughness: 0.6, metalness: 0.4 }),
      deck: std({ map: T.deck, roughness: 0.8 }),
      equip: std({ map: T.equip, roughness: 0.55, metalness: 0.35 }),
      plant: std({ map: T.plant, roughness: 1 }),
      hall: std({ map: T.hallMap, emissive: 0xffffff, emissiveMap: T.hallGlow, emissiveIntensity: 0.2, normalMap: T.hallNorm, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.06, metalness: 0.9, envMapIntensity: 1.25 }),
      box: std({ map: T.boxMap, emissive: 0xffffff, emissiveMap: T.boxGlow, emissiveIntensity: 0.14, normalMap: T.boxNorm, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.07, metalness: 0.9, envMapIntensity: 1.25 }),
      metal: std({ color: 0xd9dad6, roughness: 0.42, metalness: 0.55 }),              // mullions, copings, fascias
      steel: std({ color: 0xb9b19c, roughness: 0.5, metalness: 0.35 }),               // struts, canopy steel, in the warm gray of the photographs
      blade: std({ color: 0x96938a, roughness: 0.55, metalness: 0.4 }),
      dark: std({ color: 0x24272b, roughness: 0.7, metalness: 0.3 }),
      paver: std({ color: 0x5d5f60, roughness: 0.95 }),
      galv: std({ color: 0x9da3a6, roughness: 0.5, metalness: 0.7 }),
      door: std({ map: T.doors, emissive: 0xffffff, emissiveMap: T.doorGlow, emissiveIntensity: 0.55, roughness: 0.6, metalness: 0.3 }),
      sign: std({ map: T.signs, emissive: 0xffffff, emissiveMap: T.signs, emissiveIntensity: 0.45, roughness: 0.5 }),
      glow: std({ color: 0xfff1d0, emissive: 0xffe2a8, emissiveIntensity: 2.2, roughness: 0.4 }),
      yellow: kit.mats.yellow,
      screen: std({ color: 0x9cc0c6, transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0.6, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 }),
    };
    const TS = { panel: [3.048, 3.048], cmu: [1.6, 1.6], cmuD: [1.6, 1.6], conc: [6, 6], roof: [8, 8], seam: [2.4, 2.4], louver: [0.6, 0.6], deck: [2, 2], equip: [2, 2], plant: [1, 1] };

    /* ------------------------------------------------------------------ geometry batches */
    let F = { c: 1, s: 0, ox: 0, oz: 0 };                       // the frame things are being drawn in
    const frame = (ox = 0, oz = 0, th = 0) => { F = { c: Math.cos(th), s: Math.sin(th), ox, oz }; };
    const ext = () => frame(EXT_O[0], EXT_O[1], EXT_TH);
    const B = {};
    const bat = (name) => B[name] || (B[name] = { p: [], n: [], t: [], i: [], k: 0 });
    const vtx = (b, x, y, z, nx, ny, nz, u, v) => { b.p.push(F.ox + x * F.c + z * F.s, y, F.oz - x * F.s + z * F.c); b.n.push(nx * F.c + nz * F.s, ny, -nx * F.s + nz * F.c); b.t.push(u, v); return b.k++; };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    /** a quad, counterclockwise seen from its front. uv [u0, v0, u1, v1] runs from the first corner to the third. */
    function quad(name, a, b, c, d, uv, away) {
      let n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]]);
      if (away && n[0] * (a[0] - away[0]) + n[1] * (a[1] - away[1]) + n[2] * (a[2] - away[2]) < 0) { const t = b; b = d; d = t; n = [-n[0], -n[1], -n[2]]; }
      n = unit(n);
      const [u0, v0, u1, v1] = uv || [0, 0, 1, 1], bb = bat(name);
      const k = vtx(bb, a[0], a[1], a[2], n[0], n[1], n[2], u0, v0);
      vtx(bb, b[0], b[1], b[2], n[0], n[1], n[2], u1, v0); vtx(bb, c[0], c[1], c[2], n[0], n[1], n[2], u1, v1); vtx(bb, d[0], d[1], d[2], n[0], n[1], n[2], u0, v1);
      bb.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    /** a wall from (x0, z0) to (x1, z1); its face is on the right hand of that walk */
    function wall(name, x0, z0, x1, z1, y0, y1, o = {}) {
      const L = Math.hypot(x1 - x0, z1 - z0) || 1, [tu, tv] = TS[name] || [1, 1], u0 = o.u0 || 0;
      const uv = o.uv || [u0 / tu, y0 / tv, (u0 + L) / tu, y1 / tv], off = o.off || 0, ox = (-(z1 - z0) / L) * off, oz = ((x1 - x0) / L) * off;
      quad(name, [x0 + ox, y0, z0 + oz], [x1 + ox, y0, z1 + oz], [x1 + ox, y1, z1 + oz], [x0 + ox, y1, z0 + oz], uv);
    }
    function flat(name, x0, x1, z0, z1, y, down) {
      const [tu, tv] = TS[name] || [1, 1], uv = [x0 / tu, -z1 / tv, x1 / tu, -z0 / tv];
      if (down) quad(name, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], uv); else quad(name, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], uv);
    }
    function box(name, x0, x1, y0, y1, z0, z1, o = {}) {
      wall(name, x0, z0, x0, z1, y0, y1); wall(name, x0, z1, x1, z1, y0, y1); wall(name, x1, z1, x1, z0, y0, y1); wall(name, x1, z0, x0, z0, y0, y1);
      if (!o.noTop) flat(o.top || name, x0, x1, z0, z1, y1);
      if (o.bottom) flat(o.bottom === true ? name : o.bottom, x0, x1, z0, z1, y0, true);
    }
    /** a bar of w by h between two points; h runs along `up` (as near as the bar's direction allows) */
    function prism(name, P, Q, w, h, up) {
      const dir = unit([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      const s = unit(cross(dir, up || (Math.abs(dir[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]))), t = cross(s, dir);
      const c = (base, i, j) => [base[0] + (s[0] * i * w) / 2 + (t[0] * j * h) / 2, base[1] + (s[1] * i * w) / 2 + (t[1] * j * h) / 2, base[2] + (s[2] * i * w) / 2 + (t[2] * j * h) / 2];
      const mid = lerp3(P, Q, 0.5), L = Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]), [tu, tv] = TS[name] || [1, 1];
      for (const [i, j, i2, j2] of [[1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]]) quad(name, c(P, i, j), c(Q, i, j), c(Q, i2, j2), c(P, i2, j2), [0, 0, L / tu, (i === i2 ? h : w) / tv], mid);
      quad(name, c(P, -1, -1), c(P, 1, -1), c(P, 1, 1), c(P, -1, 1), [0, 0, w / tu, h / tv], mid);
      quad(name, c(Q, -1, -1), c(Q, 1, -1), c(Q, 1, 1), c(Q, -1, 1), [0, 0, w / tu, h / tv], mid);
    }
    function tube(name, P, Q, r, n = 8, r2) {
      const b = bat(name), dir = unit([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      const s = unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), t = cross(s, dir), base = b.k, rq = r2 === undefined ? r : r2;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), nx = s[0] * ca + t[0] * sa, ny = s[1] * ca + t[1] * sa, nz = s[2] * ca + t[2] * sa;
        vtx(b, P[0] + nx * r, P[1] + ny * r, P[2] + nz * r, nx, ny, nz, i / n, 0); vtx(b, Q[0] + nx * rq, Q[1] + ny * rq, Q[2] + nz * rq, nx, ny, nz, i / n, 1);
      }
      for (let i = 0; i < n; i++) { const a = base + i * 2; b.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const disc = (name, x, y, z, r, n = 10) => { const b = bat(name), k = vtx(b, x, y, z, 0, 1, 0, 0.5, 0.5); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; vtx(b, x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0, 1, 0, 0.5, 0.5); } for (let i = 0; i < n; i++) b.i.push(k, k + 2 + i, k + 1 + i); };
    /** a flat polygon of [x, z] points facing up (or down) */
    function poly(name, pts, y, down) {
      const b = bat(name), [tu, tv] = TS[name] || [1, 1], base = b.k;
      const tris = THREE.ShapeUtils.triangulateShape(pts.map((p) => new THREE.Vector2(p[0], p[1])), []);
      for (const p of pts) vtx(b, p[0], y, p[1], 0, down ? -1 : 1, 0, p[0] / tu, -p[1] / tv);
      for (const [i, j, k] of tris) { const up = (pts[j][1] - pts[i][1]) * (pts[k][0] - pts[i][0]) - (pts[j][0] - pts[i][0]) * (pts[k][1] - pts[i][1]) > 0; if (up !== !!down) b.i.push(base + i, base + j, base + k); else b.i.push(base + i, base + k, base + j); }
    }
    /** walls all round a polygon, faces outward. fn(a, b, run) may draw one edge itself and return true. */
    function ring(name, pts, y0, y1, fn, inward) {
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const P = (area > 0) !== !!inward ? pts.slice().reverse() : pts;
      let run = 0;
      P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if (!fn || !fn(p, q, run)) wall(name, p[0], p[1], q[0], q[1], y0, y1, { u0: run }); run += kit.dist(p, q); });
      return P;
    }
    /** draw a facade in its own frame: x runs along it from P0, y is up, z is out of the wall. Points are world [x, z]. */
    const faces = [];
    function facade(P0, P1, fn, kind) {
      const dx = P1[0] - P0[0], dz = P1[1] - P0[1], L = Math.hypot(dx, dz), keep = F;
      F = { c: dx / L, s: -dz / L, ox: P0[0], oz: P0[1] };
      if (fn) fn(L);
      F = keep;
      if (kind) faces.push({ a: P0, b: P1, L, n: [-dz / L, dx / L], t: [dx / L, dz / L], kind });
    }
    const at = (P, n) => { F = { c: n[1], s: n[0], ox: P[0], oz: P[1] }; };      // a frame at P whose z points along n

    /* glazing on the facade being drawn: the glass, its mullions every MOD or so, and transoms at `rows` */
    function glazing(name, x0, x1, y0, y1, o = {}) {
      const z = o.z || 0, u0 = o.u0 === undefined ? x0 : o.u0;
      const uv = name === 'hall' ? [u0 / BAY, (y0 - HALL.sill) / 8.5, (u0 + x1 - x0) / BAY, (y1 - HALL.sill) / 8.5] : [u0 / 6.096, o.v ? o.v[0] : (y0 - 3.4) / 8, (u0 + x1 - x0) / 6.096, o.v ? o.v[1] : (y1 - 3.4) / 8];
      wall(name, x0, z, x1, z, y0, y1, { uv });
      const mm = o.frame || 'metal', d = o.depth || 0.16;
      const xs = [x0, x1];
      for (let x = x0 + (Math.ceil(u0 / MOD - 0.2) * MOD - u0); x < x1 - 0.3; x += MOD) if (x > x0 + 0.3) xs.push(x);
      for (const x of xs) prism(mm, [x, y0, z + d / 2], [x, y1, z + d / 2], 0.065, d, [0, 0, 1]);
      for (const y of [y0, y1].concat(o.rows || [])) prism(mm, [x0, y, z + d / 2 - 0.02], [x1, y, z + d / 2 - 0.02], d - 0.04, 0.07);
    }
    const decal = (name, x0, x1, y0, y1, uv, off) => wall(name, x0, 0, x1, 0, y0, y1, { uv, off: off || 0.04 });
    const cell = (i) => [i / 4 + 0.004, 0.01, (i + 1) / 4 - 0.004, 0.99];
    const signUV = (n) => { const c = (n - 1) % 4, r = Math.floor((n - 1) / 4); return [c / 4, 1 - (r + 1) / 4, (c + 1) / 4, 1 - r / 4]; };
    const lamp = (x, y, z) => { box('dark', x - 0.2, x + 0.2, y, y + 0.16, z, z + 0.22); flat('glow', x - 0.17, x + 0.17, z + 0.03, z + 0.2, y - 0.005, true); };
    /* the apron level of a facade: block wall with service doors, louvers and wall lights. keep = [[x0, x1]...] stays clear. */
    function apronLevel(L, top, mat, keep = []) {
      wall(mat, 0, 0, L, 0, 0, top);
      wall(mat === 'cmuD' ? 'shade' : 'conc', 0, 0, L, 0, 0, 0.28, { off: 0.05 });
      let x = 2.5 + rnd() * 3;
      while (x < L - 5) {
        const k = rnd(), w = k < 0.4 ? 3.7 : k < 0.75 ? 1.9 : 1.7;
        if (!keep.some((r) => x + w > r[0] - 0.5 && x < r[1] + 0.5)) {
          if (k < 0.4) { decal('door', x, x + w, 0, Math.min(3.5, top - 0.4), cell(0)); for (const bx of [x - 0.35, x + w + 0.35]) { tube('yellow', [bx, 0, 0.7], [bx, 1.05, 0.7], 0.09, 8); disc('yellow', bx, 1.05, 0.7, 0.09, 8); } }
          else if (k < 0.75) { decal('door', x, x + w, 0, 2.25, cell(1)); lamp(x + w / 2, 2.6, 0); }
          else decal('door', x, x + w, 2.2, 3.3, cell(2));
        }
        x += w + 4 + rnd() * 6;
      }
    }

    /* ================================================================== THE 2019 EXPANSION */
    ext();
    /* --- the hall: glass from the podium roof to the canopy, a column at every bay, fascia and parapet above */
    const hallPts = [[HALL.u0, -HALL.v], [HALL.u0, HALL.v], [HALL.u1, HALL.v], [HALL.u1, -HALL.v]];   // NW, SW, SE, NE
    hallPts.forEach((p, i) => {
      const q = hallPts[(i + 1) % 4], long = i % 2 === 1;
      facade(E(p[0], p[1]), E(q[0], q[1]), (L) => {
        wall('metal', 0, 0, L, 0, POD.top, HALL.sill);
        glazing('hall', 0, L, HALL.sill, HALL.head, { rows: [13.4, 13.9, 15.8, 17.6], u0: long ? (i === 1 ? 8.244 : 9.044) : 0.76, depth: 0.18 });
        wall('metal', 0, 0.12, L, 0.12, HALL.head, HALL.top);
        wall('metal', 0, 0, L, 0, 13.4, 13.9, { off: 0.1 });
      });
    });
    ext();
    quad('roofMain', [HALL.u0, HALL.deck, HALL.v], [HALL.u1, HALL.deck, HALL.v], [HALL.u1, HALL.deck, -HALL.v], [HALL.u0, HALL.deck, -HALL.v], [0, 0, 1, 1]);
    {
      const a = HALL.u0, b = HALL.u1, v = HALL.v, t = 0.3;      // the parapet's inner faces and its coping
      wall('metal', a + t, -v + t, b - t, -v + t, HALL.deck, HALL.top); wall('metal', b - t, -v + t, b - t, v - t, HALL.deck, HALL.top);
      wall('metal', b - t, v - t, a + t, v - t, HALL.deck, HALL.top); wall('metal', a + t, v - t, a + t, -v + t, HALL.deck, HALL.top);
      flat('metal', a - 0.12, b + 0.12, -v - 0.12, -v + t, HALL.top); flat('metal', a - 0.12, b + 0.12, v - t, v + 0.12, HALL.top);
      flat('metal', a - 0.12, a + t, -v + t, v - t, HALL.top); flat('metal', b - t, b + 0.12, -v + t, v - t, HALL.top);
    }
    /* --- the canopy: louver blades on rafters, sloping down 1.4 m to a thin edge, with a hip at each corner */
    const hc = [[HALL.u0, -HALL.v], [HALL.u1, -HALL.v], [HALL.u1, HALL.v], [HALL.u0, HALL.v]];          // NW, NE, SE, SW
    const oc = [[CAN.u0, -CAN.v], [CAN.u1, -CAN.v], [CAN.u1, CAN.v], [CAN.u0, CAN.v]];
    const cpt = (i, f, t, dy = 0) => { const j = (i + 1) % 4, a = [hc[i][0] + (oc[i][0] - hc[i][0]) * f, hc[i][1] + (oc[i][1] - hc[i][1]) * f], b = [hc[j][0] + (oc[j][0] - hc[j][0]) * f, hc[j][1] + (oc[j][1] - hc[j][1]) * f]; return [a[0] + (b[0] - a[0]) * t, CAN.yIn - CAN.drop * f + dy, a[1] + (b[1] - a[1]) * t]; };
    const outN = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (let i = 0; i < 4; i++) {
      const len = kit.dist(hc[i], hc[(i + 1) % 4]), o = outN[i], tilt = [o[0] * 0.64, 0.77, o[1] * 0.64];
      quad('steel', cpt(i, 0, 0), cpt(i, 0.2, 0), cpt(i, 0.2, 1), cpt(i, 0, 1), null, [0, -100, 0]);               // the closed strip against the hall
      quad('steel', cpt(i, 0, 0, -0.1), cpt(i, 0.2, 0, -0.1), cpt(i, 0.2, 1, -0.1), cpt(i, 0, 1, -0.1), null, [0, 100, 0]);
      for (let j = 0; j < 17; j++) { const f = 0.225 + (j * 0.74) / 16; prism('blade', cpt(i, f, 0), cpt(i, f, 1), 0.25, 0.035, tilt); }
      const nr = Math.round(len / 2.6);
      for (let k = 1; k < nr; k++) prism('steel', cpt(i, 0, k / nr, -0.3), cpt(i, 1, k / nr, -0.24), 0.1, 0.3);
      prism('steel', cpt(i, 0, 0, -0.32), cpt(i, 1, 0, -0.24), 0.16, 0.34);                                          // hip
      prism('steel', cpt(i, 1, 0, -0.16), cpt(i, 1, 1, -0.16), 0.2, 0.34);                                           // edge beam
      prism('steel', cpt(i, 0.62, 0, -0.3), cpt(i, 0.62, 1, -0.3), 0.14, 0.24);                                      // the beam the struts reach
      const g0 = cpt(i, 1, 0, 0.08), g1 = cpt(i, 1, 1, 0.08);
      tube('galv', [g0[0] + o[0] * 0.16, g0[1], g0[2] + o[1] * 0.16], [g1[0] + o[0] * 0.16, g1[1], g1[2] + o[1] * 0.16], 0.06, 6);
    }
    /* --- columns and raking struts: a pair to each bay line, springing 2.5 m out from the glass */
    const tree = (u, v, o) => {
      const along = [o[1] ? 1 : 0, o[0] ? 1 : 0], wallP = [u + o[0] * 0.32, v + o[1] * 0.32], base = [u + o[0] * 2.5, v + o[1] * 2.5];
      tube('metal', [wallP[0], POD.top, wallP[1]], [wallP[0], HALL.head + 0.5, wallP[1]], 0.2, 10);
      box('metal', base[0] - 0.35, base[0] + 0.35, POD.top, POD.top + 0.4, base[1] - 0.35, base[1] + 0.35);
      for (const s of [-1, 1]) tube('steel', [base[0], POD.top + 0.35, base[1]], [u + o[0] * 4.55 + along[0] * s * 2.3, CAN.yIn - CAN.drop * 0.62 - 0.4, v + o[1] * 4.55 + along[1] * s * 2.3], 0.15, 8);
      tube('steel', [base[0], POD.top + 0.35, base[1]], [wallP[0], 17.3, wallP[1]], 0.09, 6);
    };
    for (let k = -6; k <= 6; k++) { tree(0.4 + BAY * k, -HALL.v, [0, -1]); tree(0.4 + BAY * k, HALL.v, [0, 1]); }
    for (const v of [-9.4, 0, 9.4]) { tree(HALL.u1, v, [1, 0]); tree(HALL.u0, v, [-1, 0]); }

    /* --- the podium roof, its parapets, the terrace at the east end */
    flat('roof', POD.u0, HALL.u1, -POD.v, POD.v, POD.top);
    flat('deck', HALL.u1, POD.u1, -POD.v, POD.v, POD.top + 0.02);
    {
      const y0 = POD.top, y1 = POD.top + 0.6, t = 0.3, a = POD.u0, b = HALL.u1 + 1.2, v = POD.v;
      wall('metal', a + t, -v + t, b, -v + t, y0, y1); wall('metal', a + t, v - t, a + t, -v + t, y0, y1); wall('metal', b, v - t, a + t, v - t, y0, y1);
      flat('metal', a - 0.08, b, -v - 0.08, -v + t, y1); flat('metal', a - 0.08, b, v - t, v + 0.08, y1); flat('metal', a - 0.08, a + t, -v + t, v - t, y1);
      wall('metal', b, v - t, b, v, y0, y1); wall('metal', b, -v, b, -v + t, y0, y1);
    }
    {                                                           // terrace wind screen, planters and benches
      const y = POD.top, e = POD.u1 - 0.25, v = POD.v - 0.25, w = HALL.u1 + 1.2;
      const run = (p, q) => { const n = Math.round(kit.dist(p, q) / MOD); for (let i = 0; i <= n; i++) { const x = p[0] + ((q[0] - p[0]) * i) / n, z = p[1] + ((q[1] - p[1]) * i) / n; prism('dark', [x, y, z], [x, y + 2.5, z], 0.08, 0.14, p[0] === q[0] ? [1, 0, 0] : [0, 0, 1]); } quad('screen', [p[0], y + 0.15, p[1]], [q[0], y + 0.15, q[1]], [q[0], y + 2.35, q[1]], [p[0], y + 2.35, p[1]]); prism('dark', [p[0], y + 2.37, p[1]], [q[0], y + 2.37, q[1]], 0.07, 0.07); prism('dark', [p[0], y + 1.1, p[1]], [q[0], y + 1.1, q[1]], 0.05, 0.05); };
      run([w, -v], [e, -v]); run([e, -v], [e, v]); run([e, v], [w, v]);
      for (let z = -v + 1.2; z < v - 2; z += 3.05) { box('dark', e - 1.0, e - 0.3, y, y + 0.62, z, z + 2.3, { top: 'plant' }); }
      for (const z of [-16.5, -11, -4.5, 3, 9.5, 15.5]) { box('deck', HALL.u1 + 3.2, HALL.u1 + 3.8, y + 0.4, y + 0.48, z, z + 2.2, { bottom: true }); box('dark', HALL.u1 + 3.4, HALL.u1 + 3.6, y, y + 0.4, z + 0.2, z + 0.3); box('dark', HALL.u1 + 3.4, HALL.u1 + 3.6, y, y + 0.4, z + 1.9, z + 2.0); }
    }

    /* --- podium walls. Concourse level: ribbon glazing over panels. Apron level: block with service doors. */
    const podWall = (L, glassAll) => {
      apronLevel(L, POD.soffit, 'cmu');
      wall('metal', 0, 0, L, 0, POD.soffit, POD.soffit + 0.35, { off: 0.06 });
      if (glassAll) glazing('box', 0.25, L - 0.25, POD.soffit + 0.35, POD.top, { rows: [4.2, 5.7, 7.2, 8.7, 9.7], z: 0.02 });
      else { wall('panel', 0, 0, L, 0, POD.soffit, POD.top + 0.6); if (L > 5) glazing('box', 1.2, L - 1.2, 5.0, 8.2, { rows: [7.2], z: 0.03, depth: 0.13 }); }
      prism('metal', [0, POD.top + 0.6, 0.02], [L, POD.top + 0.6, 0.02], 0.5, 0.1);
    };
    const segs = (a, b, nodes) => { const out = []; let u = a; for (const n of nodes) { if (n[0] > u) out.push([u, n[0]]); u = n[1]; } if (b > u) out.push([u, b]); return out; };
    for (const [a, b] of segs(POD.u0, POD.u1, S_NODES)) facade(E(a, POD.v), E(b, POD.v), (L) => podWall(L, a > 70), 'pod');
    for (const [a, b] of segs(POD.u0, POD.u1, N_NODES)) facade(E(b, -POD.v), E(a, -POD.v), (L) => podWall(L, b > 80), 'pod');
    facade(E(POD.u0, -POD.v), E(POD.u0, POD.v), (L) => { wall('panel', 0, 0, L, 0, 0, POD.top + 0.6); });
    /* the east end: glass box over an open apron level, block faced columns, service wall set 5 m back */
    facade(E(POD.u1, POD.v), E(POD.u1, -POD.v), (L) => {
      glazing('box', 0.2, L - 0.2, POD.soffit + 0.35, POD.top, { rows: [4.2, 5.7, 7.2, 8.7, 9.7], z: 0.02 });
      wall('metal', 0, 0, L, 0, POD.soffit, POD.soffit + 0.35, { off: 0.06 });
      prism('metal', [0, POD.top + 0.05, 0.05], [L, POD.top + 0.05, 0.05], 0.5, 0.14);
      for (let i = 0; i <= 6; i++) { const x = 0.45 + ((L - 0.9) * i) / 6; box('cmu', x - 0.4, x + 0.4, 0, POD.soffit, -0.85, -0.05); }
      for (let i = 0; i < 12; i++) { const x = 3.6 + ((L - 7.2) * i) / 11; tube('yellow', [x, 0, 0.5], [x, 1.05, 0.5], 0.09, 8); disc('yellow', x, 1.05, 0.5, 0.09, 8); }
      for (let i = 0; i < 6; i++) lamp(3.8 + ((L - 7.6) * i) / 5, POD.soffit - 0.2, -0.6);
    }, 'pod');
    ext();
    flat('shade', POD.u1 - 5, POD.u1, -POD.v, POD.v, POD.soffit, true);
    facade(E(POD.u1 - 5, POD.v), E(POD.u1 - 5, -POD.v), (L) => apronLevel(L, POD.soffit, 'cmuD'));
    facade(E(POD.u1 - 5, -POD.v + 0.2), E(POD.u1, -POD.v + 0.2), (L) => wall('cmuD', 0, 0, L, 0, 0, POD.soffit));
    facade(E(POD.u1, POD.v - 0.2), E(POD.u1 - 5, POD.v - 0.2), (L) => wall('cmuD', 0, 0, L, 0, 0, POD.soffit));

    /* --- gate blocks: 13.8 m, paneled, a louver band under the parapet, the big blocks glazed between their gates */
    const nodeFace = (L, glass) => {
      apronLevel(L, POD.soffit, 'cmu', glass ? [[glass[0], glass[1]]] : []);
      wall('metal', 0, 0, L, 0, POD.soffit, POD.soffit + 0.3, { off: 0.06 });
      wall('panel', 0, 0, L, 0, POD.soffit, NODE_H + 0.5);
      prism('metal', [0, NODE_H + 0.5, 0.02], [L, NODE_H + 0.5, 0.02], 0.5, 0.1);
      if (glass) {
        glazing('box', glass[0], glass[1], 4.3, 11.3, { rows: [5.7, 7.2, 8.7, 10.0], z: 0.04, v: [0.1125, 0.9875] });
        for (const x of [glass[0], glass[1]]) prism('metal', [x, 4.2, 0.2], [x, 11.4, 0.2], 0.3, 0.4, [0, 0, 1]);
        decal('louver', 1.4, glass[0] - 2.2, 11.9, 13.1); decal('louver', glass[1] + 2.2, L - 1.4, 11.9, 13.1);
      } else decal('louver', 1.5, L - 1.5, 11.6, 13.1);
    };
    const nodeSide = (L) => { wall('cmu', 0, 0, L, 0, 0, POD.soffit); wall('conc', 0, 0, L, 0, 0, 0.28, { off: 0.05 }); tube('galv', [0.6, 0.3, 0.14], [0.6, NODE_H + 0.2, 0.14], 0.07, 6); box('galv', 0.45, 0.75, NODE_H + 0.2, NODE_H + 0.5, 0.02, 0.3); wall('metal', 0, 0, L, 0, POD.soffit, POD.soffit + 0.3, { off: 0.06 }); wall('panel', 0, 0, L, 0, POD.soffit, NODE_H + 0.5); prism('metal', [0, NODE_H + 0.5, 0.02], [L, NODE_H + 0.5, 0.02], 0.5, 0.1); if (L > 5) glazing('box', 1.6, L - 1.6, 5.0, 8.2, { rows: [7.2], z: 0.03, depth: 0.13 }); };
    const nodeRoof = (a, b, v0, v1, north) => { ext(); flat('roof', a, b, v0, v1, NODE_H); const t = 0.3; wall('metal', a + t, v0 + t, b - t, v0 + t, NODE_H, NODE_H + 0.5); wall('metal', b - t, v0 + t, b - t, v1 - t, NODE_H, NODE_H + 0.5); wall('metal', b - t, v1 - t, a + t, v1 - t, NODE_H, NODE_H + 0.5); wall('metal', a + t, v1 - t, a + t, v0 + t, NODE_H, NODE_H + 0.5); if (north) wall('panel', a, v1, b, v1, POD.top, NODE_H + 0.5); else wall('panel', b, v0, a, v0, POD.top, NODE_H + 0.5); };
    N_NODES.forEach(([a, b], i) => {
      facade(E(b, NODE_N), E(a, NODE_N), (L) => nodeFace(L, i === 2 ? [13.7, 35.7] : null), 'node');
      facade(E(a, NODE_N), E(a, -POD.v), nodeSide); facade(E(b, -POD.v), E(b, NODE_N), nodeSide);
      nodeRoof(a, b, NODE_N, -POD.v, true);
    });
    S_NODES.forEach(([a, b], i) => {
      facade(E(a, NODE_S), E(b, NODE_S), (L) => nodeFace(L, i === 2 ? [10, 31] : null), 'node');
      facade(E(a, POD.v), E(a, NODE_S), nodeSide); facade(E(b, NODE_S), E(b, POD.v), nodeSide);
      nodeRoof(a, b, POD.v, NODE_S);
    });

    /* --- open steel stairs beside the blocks (the dark gratings in the aerial) */
    const stair = (u0, u1, v0, v1, top) => {
      ext();
      for (const u of [u0, u1]) for (const v of [v0, v1]) prism('galv', [u, 0, v], [u, top + 1.1, v], 0.14, 0.14, [0, 0, 1]);
      const n = Math.round(top / 2.45), rise = top / n;
      for (let i = 0; i <= n; i++) {
        const y = i * rise;
        if (i) { box('galv', u0, u1, y - 0.1, y, i % 2 ? v1 - 1.3 : v0, i % 2 ? v1 : v0 + 1.3, { bottom: true }); for (const u of [u0, u1]) prism('galv', [u, y + 1.05, v0], [u, y + 1.05, v1], 0.05, 0.05); prism('galv', [u0, y + 1.05, i % 2 ? v1 : v0], [u1, y + 1.05, i % 2 ? v1 : v0], 0.05, 0.05); }
        if (i < n) { const a = i % 2 ? v1 - 1.3 : v0 + 1.3, b = i % 2 ? v0 + 1.3 : v1 - 1.3, um = (u0 + u1) / 2, ua = i % 2 ? u0 : um, ub = i % 2 ? um : u1; quad('galv', [ua, y, a], [ub, y, a], [ub, y + rise, b], [ua, y + rise, b], null, [um, -50, (a + b) / 2]); quad('dark', [ua, y - 0.02, a], [ub, y - 0.02, a], [ub, y + rise - 0.02, b], [ua, y + rise - 0.02, b], null, [um, 50, (a + b) / 2]); prism('galv', [ua, y + 1.0, a], [ua, y + rise + 1.0, b], 0.05, 0.05); prism('galv', [ub, y + 1.0, a], [ub, y + rise + 1.0, b], 0.05, 0.05); }
      }
    };
    stair(4.6, 7.4, POD.v + 0.2, POD.v + 6.0, POD.top); stair(33.6, 36.4, POD.v + 0.2, POD.v + 6.0, POD.top);
    stair(78.2, 81.0, -POD.v - 6.2, -POD.v - 0.2, POD.top); stair(-65.0, -62.2, -POD.v - 6.0, -POD.v - 0.2, POD.top);

    /* ------------------------------------------------------------------ roof equipment, shared makers */
    const unitBox = (x, z, y, w, d, h) => { box('galv', x - w / 2 - 0.08, x + w / 2 + 0.08, y, y + 0.25, z - d / 2 - 0.08, z + d / 2 + 0.08); box('equip', x - w / 2, x + w / 2, y + 0.25, y + h, z - d / 2, z + d / 2); };
    const fan = (x, z, y, r = 0.4) => { tube('galv', [x, y, z], [x, y + 0.45, z], r * 0.8, 10); tube('galv', [x, y + 0.45, z], [x, y + 0.75, z], r * 1.35, 10, r * 0.9); disc('galv', x, y + 0.75, z, r * 0.9, 10); tube('galv', [x, y + 0.38, z], [x, y + 0.45, z], r * 1.4, 10, r * 1.35); };
    const vent = (x, z, y, h = 0.7) => { tube('galv', [x, y, z], [x, y + h, z], 0.07, 6); tube('galv', [x, y + h, z], [x, y + h + 0.12, z], 0.13, 6, 0.07); };
    const condensers = (x, z, y, n, dx, dz) => { for (let i = 0; i < n; i++) { const cx = x + i * dx, cz = z + i * dz; box('equip', cx - 0.45, cx + 0.45, y + 0.1, y + 1.0, cz - 0.45, cz + 0.45, { top: 'dark' }); } };
    const pipeRun = (pts, y, r = 0.05) => { for (let i = 1; i < pts.length; i++) { tube('galv', [pts[i - 1][0], y, pts[i - 1][1]], [pts[i][0], y, pts[i][1]], r, 6); } for (const p of kit.resample(pts, 2.4)) box('paver', p[0] - 0.12, p[0] + 0.12, y - 0.3, y - r, p[1] - 0.12, p[1] + 0.12); };
    const drain = (x, z, y) => { disc('dark', x, y + 0.015, z, 0.22, 8); tube('galv', [x, y, z], [x, y + 0.1, z], 0.13, 8, 0.03); };
    const flood = (x, z, y, h, aim, heads = 3) => {                                   // roof mounted apron floodlights
      tube('galv', [x, y, z], [x, y + h, z], 0.11, 8, 0.07);
      const side = [-aim[1], aim[0]];
      prism('galv', [x - side[0] * 0.9, y + h, z - side[1] * 0.9], [x + side[0] * 0.9, y + h, z + side[1] * 0.9], 0.08, 0.08);
      for (let i = 0; i < heads; i++) { const o = (i - (heads - 1) / 2) * 0.7, hx = x + side[0] * o + aim[0] * 0.2, hz = z + side[1] * o + aim[1] * 0.2; prism('dark', [hx, y + h - 0.05, hz], [hx + aim[0] * 0.5, y + h - 0.2, hz + aim[1] * 0.5], 0.5, 0.14); prism('glow', [hx + aim[0] * 0.03, y + h - 0.14, hz + aim[1] * 0.03], [hx + aim[0] * 0.47, y + h - 0.28, hz + aim[1] * 0.47], 0.42, 0.02); }
    };
    const mast = (x, z, y) => { tube('galv', [x, y, z], [x, y + 5.5, z], 0.05, 6, 0.03); for (const [dx, h, l] of [[0.5, 4.2, 2.2], [-0.5, 3.6, 1.6], [0, 5.5, 1.4]]) { prism('galv', [x, y + h, z], [x + dx, y + h, z], 0.03, 0.03); tube('metal', [x + dx, y + h - 0.3, z], [x + dx, y + h + l, z], 0.018, 5); } box('equip', x - 0.3, x + 0.3, y, y + 0.9, z + 0.2, z + 0.6); };

    /* --- on the hall roof: eight smoke vent hoods in pairs with paver pads, the walkway, drains, a joint */
    ext();
    const paver = (u, v) => box('paver', u - 0.29, u + 0.29, HALL.deck, HALL.deck + 0.05, v - 0.29, v + 0.29);
    const hoods = [];
    for (const u of [-67.0, -30.3, 18.6, 54.6]) for (const v of [-7.1, 5.8]) hoods.push([u, v]);
    hoods.push([-70.2, -10.6]);
    for (const [u, v] of hoods) {
      box('galv', u - 1.75, u + 1.75, HALL.deck, HALL.deck + 0.35, v - 1.3, v + 1.3);
      box('louver', u - 1.6, u + 1.6, HALL.deck + 0.35, HALL.deck + 1.0, v - 1.15, v + 1.15, { noTop: true });
      quad('dark', [u - 1.75, HALL.deck + 1.0, v + 1.3], [u + 1.75, HALL.deck + 1.0, v + 1.3], [u + 1.75, HALL.deck + 1.25, v], [u - 1.75, HALL.deck + 1.25, v]);
      quad('dark', [u + 1.75, HALL.deck + 1.0, v - 1.3], [u - 1.75, HALL.deck + 1.0, v - 1.3], [u - 1.75, HALL.deck + 1.25, v], [u + 1.75, HALL.deck + 1.25, v]);
      for (let a = -2.56; a <= 2.6; a += 0.64) { paver(u + a, v - 1.95); paver(u + a, v + 1.95); }
      for (let a = -1.31; a <= 1.4; a += 0.655) { paver(u - 2.56, v + a); paver(u + 2.56, v + a); }
    }
    for (let u = -64.2; u < 52; u += 1.07) paver(u, -0.5);
    for (const u of [-67.0, -30.3, 18.6]) for (let v = -4.6; v < 3.6; v += 1.07) paver(u, v);
    for (let i = 0; i < 9; i++) { const v = -4.6 + i * 0.95; paver(54.6 - (i < 4 ? i * 0.45 : (8 - i) * 0.45) - (i === 4 ? 0.2 : 0), v); }
    for (let k = -7; k <= 7; k++) { const u = Math.max(HALL.u0 + 2, Math.min(HALL.u1 - 2, 0.4 + BAY * k)); drain(u, -11.8, HALL.deck); drain(u, 11.8, HALL.deck); }
    box('metal', -5.9, -5.5, HALL.deck, HALL.deck + 0.3, -HALL.v + 0.3, HALL.v - 0.3);
    for (let i = 0; i < 16; i++) vent(HALL.u0 + 6 + rnd() * 140, (rnd() < 0.5 ? -1 : 1) * (8.5 + rnd() * 4), HALL.deck, 0.5 + rnd() * 0.4);
    mast(71.5, -10.5, HALL.deck);
    flood(-73.3, -CAN.v + 0.5, CAN.yIn - CAN.drop, 2.2, [0, -1]); flood(23.7, -CAN.v + 0.5, CAN.yIn - CAN.drop, 2.2, [0, -1]);
    flood(-40, CAN.v - 0.5, CAN.yIn - CAN.drop, 2.2, [0, 1]); flood(30, CAN.v - 0.5, CAN.yIn - CAN.drop, 2.2, [0, 1]);
    flood(CAN.u1 - 0.5, -CAN.v + 0.5, CAN.yIn - CAN.drop, 1.6, [0.7, -0.7], 4); flood(CAN.u1 - 0.5, CAN.v - 0.5, CAN.yIn - CAN.drop, 1.6, [0.7, 0.7], 4);
    /* --- on the gate blocks */
    flood(-49.6, NODE_N + 0.6, NODE_H + 0.5, 3.2, [0, -1]); flood(0.5, NODE_N + 0.6, NODE_H + 0.5, 3.2, [0, -1]); flood(73.4, NODE_N + 0.6, NODE_H + 0.5, 3.2, [0, -1]);
    unitBox(41.5, -24.6, NODE_H, 3.0, 3.2, 1.9); for (let i = 0; i < 7; i++) vent(40 + i * 5.2, -26.6, NODE_H); fan(58, -23.4, NODE_H); fan(66.5, -23.2, NODE_H);
    unitBox(5.8, -24.2, NODE_H, 2.6, 2.2, 1.5); fan(9.8, -25.6, NODE_H); vent(1.4, -26.4, NODE_H); unitBox(-55, -24.2, NODE_H, 2.6, 2.2, 1.5); fan(-51, -25.8, NODE_H);
    /* south blocks, as the aerial shows them: a unit near the west end, condensers in fours, fans with soot around them */
    unitBox(41.6, 24.6, NODE_H, 3.0, 3.0, 2.0); fan(52.4, 22.4, NODE_H, 0.5); fan(70.2, 22.2, NODE_H, 0.5); fan(72.6, 25.9, NODE_H);
    box('louver', 64.2, 66.8, NODE_H, NODE_H + 1.7, 21.3, 25.4, { top: 'dark' });
    condensers(60.2, 25.2, NODE_H, 4, 1.25, 0); pipeRun([[62.2, 21.4], [62.2, 24.4], [62.2, 26.9]], NODE_H + 0.35, 0.06);
    for (let i = 0; i < 6; i++) vent(39 + i * 7.3, 26.6, NODE_H);
    condensers(22.6, 22.6, NODE_H, 4, 0.0, 1.2); pipeRun([[21.4, 21.2], [21.4, 26.8]], NODE_H + 0.35, 0.06); fan(15.6, 24.9, NODE_H); vent(18.6, 22, NODE_H);
    unitBox(-31.5, 24.2, NODE_H, 2.4, 2.2, 1.5); condensers(-26, 22.4, NODE_H, 3, 0, 1.2); fan(-33.8, 26, NODE_H);
    /* podium roof ledges under the canopy */
    for (let i = 0; i < 9; i++) { vent(-78 + i * 18.5, 17.6, POD.top); vent(-74 + i * 18.5, -17.4, POD.top); }
    for (let k = -6; k <= 6; k++) { drain(6.5 + BAY * k, 19.2, POD.top); drain(6.5 + BAY * k, -19.2, POD.top); }

    /* ================================================================== THE OLD CONCOURSE AND THE DRUM */
    frame();
    const OLD_H = 16.0, BAY_D = 3.5;
    const SOUTH = [[X_CUT, 2.6], [-288.27, -2.98], [-267.75, -12.58], [-254.39, -19.22], [-181.7, -19.4]];      // the upper wall, west to east
    const BAYF = kit.offset(SOUTH, -BAY_D);                                                                    // the face of the lower bay
    BAYF[0] = [X_CUT, BAYF[0][1] + (X_CUT - BAYF[0][0]) * ((BAYF[1][1] - BAYF[0][1]) / (BAYF[1][0] - BAYF[0][0]))];
    BAYF[4] = [-181.7, BAYF[4][1]];
    const DRUM_S = [[-298.5, -21.0], [-292.1, -22.6], [-285.6, -24.2], [-279.2, -26.45], [-273.4, -29.0], [-268.9, -32.9], [-266.3, -35.5], [-263.7, -38.7], [-262.7, -41.9]];
    const DRUM = [[-262.1, -46.45], [-262.6, -48.7], [-263.9, -51.5], [-266.8, -53.8], [-270.8, -55.35], [-275.1, -56.4], [-279.5, -56.9], [-286.2, -56.94], [-291.1, -56.75], [-295.1, -56.35], [-297.95, -55.85], [X_CUT, -55.4], [X_CUT, -20.6]].concat(DRUM_S);
    const MAIN = [[-181.7, -47.0], [-260.5, -47.0], [-262.1, -46.45], [-262.7, -41.9], [-263.7, -38.7], [-266.3, -35.5], [-268.9, -32.9], [-273.4, -29.0], [-273.4, -18.0], [X_CUT, -17.5]].concat(SOUTH);
    const LINK = [[X_CUT, -20.6]].concat(DRUM_S.slice(0, 5), [[-273.4, -18.0], [X_CUT, -17.5]]);
    /* main volume: concrete, with a parapet and coping; the roof with its penthouse */
    ring('conc', MAIN, 0, OLD_H + 0.6);
    poly('roof', MAIN, OLD_H);
    {
      const inner = kit.offset(ring(null, MAIN, 0, 0, () => true), 0.35, true);
      ring('metal', inner, OLD_H, OLD_H + 0.6, null, true);
      inner.forEach((p, i) => { const q = inner[(i + 1) % inner.length]; prism('metal', [p[0], OLD_H + 0.62, p[1]], [q[0], OLD_H + 0.62, q[1]], 0.9, 0.08); });
    }
    /* south side: the lower bay with its sloped metal roof and ribbon of glass; above it tall windows between piers */
    for (let i = 0; i < 4; i++) {
      const a = BAYF[i], b = BAYF[i + 1], sa = SOUTH[i], sb = SOUTH[i + 1];
      quad('seam', [a[0], 8.7, a[1]], [b[0], 8.7, b[1]], [sb[0], 10.1, sb[1]], [sa[0], 10.1, sa[1]], [0, 0, kit.dist(a, b) / 2.4, 1.6], [0, -100, 0]);
      facade(a, b, (L) => {
        apronLevel(L, 3.9, 'conc');
        wall('conc', 0, 0, L, 0, 3.9, 8.7);
        prism('metal', [0, 8.72, 0.1], [L, 8.72, 0.1], 0.5, 0.16);
        const n = Math.max(1, Math.round(L / 9.144)), m = L / n;
        for (let k = 0; k < n; k++) glazing('box', k * m + 0.55, (k + 1) * m - 0.55, 5.0, 7.9, { rows: [7.0], z: 0.04, depth: 0.14, v: [0.11, 0.47] });
        for (let k = 0; k <= n; k++) prism('conc', [k * m, 0, 0.18], [k * m, 8.7, 0.18], 0.75, 0.4, [0, 0, 1]);
      }, 'old');
      facade(sa, sb, (L) => {
        const n = Math.max(1, Math.round(L / 9.144)), m = L / n;
        for (let k = 0; k < n; k++) glazing('box', k * m + 0.7, (k + 1) * m - 0.7, 10.8, 15.0, { rows: [12.2, 13.6], z: 0.05, depth: 0.16, v: [0.2, 0.86] });
        for (let k = 0; k <= n; k++) prism('conc', [k * m, 10.1, 0.25], [k * m, OLD_H + 0.6, 0.25], 0.9, 0.5, [0, 0, 1]);
        wall('metal', 0, 0, L, 0, 15.3, 15.75, { off: 0.3 });
      });
    }
    quad('conc', [BAYF[4][0], 0, BAYF[4][1]], [SOUTH[4][0], 0, SOUTH[4][1]], [SOUTH[4][0], 10.1, SOUTH[4][1]], [BAYF[4][0], 8.7, BAYF[4][1]], [0, 0, 0.6, 1.5], [-200, 5, -15]);
    quad('conc', [BAYF[0][0], 0, BAYF[0][1]], [SOUTH[0][0], 0, SOUTH[0][1]], [SOUTH[0][0], 10.1, SOUTH[0][1]], [BAYF[0][0], 8.7, BAYF[0][1]], [0, 0, 0.6, 1.5], [-290, 5, 0]);
    /* north side of the arm: a few high windows, and the lower buildings in front of it */
    facade([-181.7, -47.0], [-260.5, -47.0], (L) => { for (let k = 0; k < 8; k++) glazing('box', 4 + k * 9.4, 10.5 + k * 9.4, 11.2, 14.6, { rows: [12.9], z: 0.05, v: [0.2, 0.86] }); });
    box('seam', -218.9, -206.0, OLD_H, OLD_H + 5.0, -28.7, -19.8, { top: 'roof' });               // penthouse
    facade([-218.9, -19.8], [-206.0, -19.8], (L) => { decal('louver', 1.2, L - 1.2, OLD_H + 1.6, OLD_H + 4.0); });
    facade([-206.0, -28.7], [-218.9, -28.7], (L) => { decal('louver', 1.2, 6, OLD_H + 1.6, OLD_H + 4.0); decal('door', 8.6, 10.5, OLD_H, OLD_H + 2.25, cell(1)); });
    box('dark', -214.6, -212.4, OLD_H + 5.0, OLD_H + 5.25, -25.6, -23.0); mast(-208.2, -27.4, OLD_H + 5.0); fan(-216.5, -22.4, OLD_H + 5.0); vent(-210, -21.4, OLD_H + 5.0);
    box('equip', -196.0, -194.8, OLD_H + 0.2, OLD_H + 1.5, -27.6, -22.2, { top: 'dark' }); fan(-202.4, -21.6, OLD_H); fan(-192.4, -21.4, OLD_H);       // condenser bank and fans east of it
    unitBox(-254.4, -41.2, OLD_H, 4.2, 6.0, 2.2); fan(-250.6, -39.0, OLD_H, 0.55); pipeRun([[-248.8, -43.2], [-248.8, -26]], OLD_H + 0.35);
    for (const [x, z] of [[-236.2, -44.6], [-233.6, -43.0], [-236.4, -41.2]]) box('roof', x - 0.9, x + 0.9, OLD_H, OLD_H + 0.3, z - 0.9, z + 0.9);
    fan(-213.2, -41.4, OLD_H, 0.5); box('metal', -238.6, -238.3, OLD_H, OLD_H + 0.3, -46.4, -20.0);
    for (let i = 0; i < 14; i++) vent(-296 + rnd() * 110, -16 - rnd() * 2 + (rnd() < 0.5 ? -26 * rnd() : 0), OLD_H, 0.6);
    for (let x = -246; x < -184; x += 18.3) { drain(x, -23.6, OLD_H); drain(x, -43.2, OLD_H); }
    flood(-259.3, -18.7, OLD_H + 0.6, 9, [0.1, 1], 2); flood(-231.3, -18.9, OLD_H + 0.6, 9, [0, 1], 2); flood(-196, -19.9, OLD_H + 0.6, 9, [0, 1], 2); flood(-283, -4.9, OLD_H + 0.6, 9, [0.42, 0.9], 2);
    /* gate 13 leaves from apron level: its hold room building, then the service blocks either side */
    {
      const x0 = -230.8, x1 = -207.6, zN = -57.7, zS = -47.0;
      ring('panel', [[x0, zN], [x0, zS], [x1, zS], [x1, zN]], 0, 7.2);
      quad('seam', [x0 - 0.4, 7.15, zN - 0.5], [x1 + 0.4, 7.15, zN - 0.5], [x1 + 0.4, 8.5, zS], [x0 - 0.4, 8.5, zS], [0, 0, (x1 - x0) / 2.4, 4.5], [0, -100, 0]);
      for (const x of [x0, x1]) quad('panel', [x, 7.2, zN], [x, 7.2, zS], [x, 8.5, zS], [x, 7.85, (zN + zS) / 2], [0, 2.3, 3.5, 2.8], [-219, 7, -52]);
      facade([x1, zN], [x0, zN], (L) => { glazing('box', 2, 9.4, 0.9, 3.3, { rows: [2.5], z: 0.04, v: [0.11, 0.41] }); glazing('box', 14.2, 21.4, 0.9, 3.3, { rows: [2.5], z: 0.04, v: [0.11, 0.41] }); decal('door', 10.6, 12.8, 0, 2.4, cell(3)); box('metal', 9.8, 13.6, 2.75, 2.9, 0, 2.2, { bottom: true }); decal('sign', 11.2, 12.2, 3.2, 4.2, signUV(13)); lamp(11.7, 2.55, 1.2); });
      ring('conc', [[-255, -55], [-255, -47], [x0, -47], [x0, -55]], 0, 5.0); flat('roof', -255, x0, -55, -47, 5.0);
      unitBox(-250, -51, 5.0, 3.4, 4.6, 2.3); unitBox(-243.4, -51.2, 5.0, 3.0, 4.2, 2.1); unitBox(-236.6, -51.2, 5.0, 3.0, 4.2, 2.1); prism('equip', [-250, 6.4, -48.3], [-236, 6.4, -48.3], 0.7, 0.6);
      ring('conc', [[x1, -59], [x1, -47], [-185, -47], [-185, -59]], 0, 5.5); flat('roof', x1, -185, -59, -47, 5.5);
      facade([-185, -59], [x1, -59], (L) => { for (let k = 0; k < 4; k++) decal('door', 2.2 + k * 5.2, 5.6 + k * 5.2, 0, 3.6, cell(0)); lamp(11.4, 4.2, 0); });
      fan(-200, -53, 5.5); fan(-192, -55, 5.5); unitBox(-196, -50.6, 5.5, 3.6, 2.4, 1.7);
      box('roof', -262.7, -256.3, 0, 3.2, -67, -50.3);
      facade([-256.3, -67], [-262.7, -67], (L) => { decal('door', 1.4, 5.0, 0, 2.9, cell(0)); });
    }
    /* the low glazed link between the wing and the drum */
    ring('conc', LINK, 0, 6.0); poly('seam', LINK, 6.0);
    /* the drum: glass in two tall storeys behind vertical fins, a thin roof that sails past the wall */
    {
      const P = ring(null, DRUM, 0, 0, () => true), H = 17.5;
      let run = 0;
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length], L = kit.dist(p, q), cut = Math.abs(p[0] - X_CUT) < 0.01 && Math.abs(q[0] - X_CUT) < 0.01;
        if (cut) wall('conc', p[0], p[1], q[0], q[1], 0, H);
        else {
          wall('conc', p[0], p[1], q[0], q[1], 0, 0.9, { u0: run });
          wall('box', p[0], p[1], q[0], q[1], 0.9, 16.5, { uv: [run / 6.096, 0.1, (run + L) / 6.096, 1.62] });
          wall('metal', p[0], p[1], q[0], q[1], 16.5, H, { u0: run });
          facade(p, q, (LL) => { const n = Math.max(1, Math.round(LL / 1.6)); for (let k = 0; k < n; k++) prism('metal', [((k + 0.5) * LL) / n, 0.9, 0.28], [((k + 0.5) * LL) / n, 16.7, 0.28], 0.1, 0.55, [0, 0, 1]); for (const y of [0.9, 8.6, 9.5, 16.5]) prism('metal', [0, y, 0.06], [LL, y, 0.06], 0.14, 0.12); });
        }
        run += L;
      });
      const over = kit.offset(P, -1.5, true).map((p) => [Math.max(X_CUT, p[0]), p[1]]);
      poly('roof', over, H + 0.3); poly('metal', over, H, true); ring('metal', over, H, H + 0.3);
      for (const [x, z] of [[-280, -42], [-288, -36], [-272, -47], [-292, -48]]) vent(x, z, H + 0.3);
      fan(-284, -30, H + 0.3, 0.5);
    }

    /* ================================================================== THE BRIDGE DOORS */
    const doors = [];
    for (const g of ctx.gates || []) {
      if (!g.bridge || g.bridge.gateEnd[0] < X_CUT + 3) continue;
      const G = g.bridge.gateEnd, path = g.bridge.path || [G, g.bridge.doorEnd];
      const dl = kit.dist(path[0], path[1]) || 1, d = [(path[1][0] - path[0][0]) / dl, (path[1][1] - path[0][1]) / dl];
      let near = null, hit = null;
      for (const f of faces) {
        const rx = G[0] - f.a[0], rz = G[1] - f.a[1], along = rx * f.t[0] + rz * f.t[1], s = rx * f.n[0] + rz * f.n[1];
        const m = Math.min(2.1, f.L / 2), ac = Math.max(m, Math.min(f.L - m, along)), dist = Math.hypot(along - ac, s);
        if (!near || dist < near.dist) near = { f, along: ac, s, dist };
        const nd = f.n[0] * d[0] + f.n[1] * d[1];
        if (nd > 0.35) { const t = -s / nd, al = along + t * (f.t[0] * d[0] + f.t[1] * d[1]); if (al > -0.5 && al < f.L + 0.5 && (!hit || Math.abs(t) < Math.abs(hit.t))) hit = { f, along: Math.max(m, Math.min(f.L - m, al)), s: -t * nd, t }; }
      }
      const use = near && near.s > 0.3 && near.dist < 7 ? near : hit || near;
      if (!use) continue;
      const f = use.f, W = [f.a[0] + f.t[0] * use.along, f.a[1] + f.t[1] * use.along], n = f.n;
      const reach = use === near ? Math.max(0, near.s) : Math.max(0, use.s);          // how far the map's bridge end stands clear of the wall
      at(W, n);
      let z0 = 0;
      if (f.kind === 'old') { box('conc', -3.4, 3.4, 0, 11.4, -BAY_D, 0.7, { top: 'roof' }); wall('metal', -3.4, 0.7, 3.4, 0.7, 11.0, 11.4, { off: 0.05 }); decal('louver', -2.4, 2.4, 9.75, 10.7, null, 0.74); z0 = 0.7; }
      const len = Math.max(reach, z0), y0 = FLOOR, yT = FLOOR + 2.75;
      box('metal', -1.95, 1.95, y0 - 0.45, yT + 0.45, z0, z0 + 0.5, { bottom: true });                                // the portal on the wall
      if (len > z0 + 0.9) {                                                                                         // a fixed link out to the bridge
        box('metal', -1.55, 1.55, y0 - 0.35, yT + 0.2, z0 + 0.5, len, { bottom: true });
        for (let z = z0 + 0.9; z < len - 0.2; z += 0.8) prism('galv', [-1.57, y0 - 0.35, z], [-1.57, yT + 0.2, z], 0.05, 0.04, [1, 0, 0]);
        for (const sx of [-1, 1]) { wall('box', sx * 1.57, sx > 0 ? len - 0.4 : z0 + 0.9, sx * 1.57, sx > 0 ? z0 + 0.9 : len - 0.4, y0 + 0.95, y0 + 2.0, { uv: [0.05, 0.2, 0.45, 0.45] }); tube('metal', [sx * 1.1, 0, len - 0.5], [sx * 1.1, y0 - 0.35, len - 0.5], 0.14, 8); }
        prism('metal', [-1.1, y0 - 0.45, len - 0.5], [1.1, y0 - 0.45, len - 0.5], 0.2, 0.2);
      }
      const zf = Math.max(len, z0 + 0.5);
      wall('door', -1.4, zf, 1.4, zf, y0, yT, { uv: cell(3), off: 0.03 });
      const n16 = parseInt(g.ref, 10);
      if (n16 >= 1 && n16 <= 16) { const sx = f.kind === 'old' ? 0 : 3.0, sy = f.kind === 'old' ? 8.0 : yT + 0.9; wall('sign', sx - 0.75, z0, sx + 0.75, z0, sy, sy + 1.5, { uv: signUV(n16), off: 0.06 }); box('metal', sx - 0.8, sx + 0.8, sy - 0.05, sy + 1.55, z0, z0 + 0.04); }
      lamp(-2.5, yT + 0.3, z0);
      doors.push({ ref: g.ref, p: [W[0] + n[0] * zf, W[1] + n[1] * zf], wall: W, out: n, y: FLOOR });
    }
    AUS.terminal = { floor: FLOOR, doors };

    /* ------------------------------------------------------------------ one mesh for each material */
    let tris = 0;
    for (const name in B) {
      const b = B[name];
      if (!b.k || !M[name]) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.t, 2));
      geo.setIndex(b.i);
      const m = kit.mesh(geo, M[name], group);
      m.name = 'terminal-' + name;
      if (name === 'screen' || name === 'glow') m.castShadow = false;
      tris += b.i.length / 3;
    }
    AUS.terminal.triangles = tris;
  }
})();
