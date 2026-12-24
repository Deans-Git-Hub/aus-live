/* The visitor's interface over the airport: search, the aircraft card, the map, labels on places and gates, and
   a tag on the aircraft under the pointer. index.html builds the scene, then calls

     const ui = AUS.ui.mount({ THREE, scene, camera, controls, canvas, field, kit, aircraft, fly, setInset, home });
     ...and every frame: ui.frame(dt)

   aircraft  [{ group, type, spec, livery, dims, parked (an entry of AUS.park, or null), doing (text, if moving) }]
   fly(view) moves the camera to { pos: [x, y, z], at: [x, y, z] } smoothly
   setInset({ right, bottom })  pixels of the screen the interface covers, so what the camera looks at sits in
             the middle of what is left
   home()    back to the opening view

   To check a look without clicking (tools/shoot.js), the address can set a state:
     ?q=delta         search open with that text
     ?pick=gate-3     the card open for that aircraft (ids: gate-N, cargo-N, remote-N, private-N, moving-N)
     ?hover=gate-6    the tag on that aircraft, as if the pointer were over it

   There is no flight data yet, so the card says that plainly rather than inventing a flight. */
(function () {
  const AUS = (window.AUS = window.AUS || {});

  const AIRLINES = {
    delta: { name: 'Delta Air Lines', color: '#c8102e', also: 'dl dal' },
    southwest: { name: 'Southwest Airlines', color: '#304cb2', also: 'wn swa' },
    american: { name: 'American Airlines', color: '#0f6cbd', also: 'aa aal' },
    united: { name: 'United Airlines', color: '#0a3a8c', also: 'ua ual' },
    ba: { name: 'British Airways', color: '#1d4f91', also: 'ba baw' },
    lufthansa: { name: 'Lufthansa', color: '#05164d', also: 'lh dlh' },
    klm: { name: 'KLM', color: '#00a1de', also: 'kl royal dutch' },
    primeair: { name: 'Prime Air', color: '#f29a1f', also: 'amazon cargo' },
    fedex: { name: 'FedEx Feeder', color: '#4d148c', also: 'fx cargo' },
    house: { name: 'Unbranded', color: '#8a8186', also: 'plain invented' },
    white: { name: 'Private', color: '#b9aea9', also: 'business jet' },
  };
  // airlines that fly to Austin but have no aircraft in the model, so a search for them gets a straight answer
  const ABSENT = ['Alaska', 'JetBlue', 'Frontier', 'Allegiant', 'Spirit', 'Air Canada', 'Aeromexico', 'Volaris', 'Sun Country', 'Breeze', 'Condor', 'Virgin Atlantic', 'WestJet', 'Avelo'];

  const ICON = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    home: '<path d="M4 11.5L12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 014.8.9c0 1.7-2.4 2.1-2.4 3.7"/><path d="M12 17v.01"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    orbit: '<path d="M19.5 12a7.5 7.5 0 11-2.2-5.3"/><path d="M19.5 4.5v3.8h-3.8"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    minus: '<path d="M5.5 12h13"/>',
    move: '<path d="M12 3.5v17M3.5 12h17"/><path d="M9.5 6L12 3.5 14.5 6M9.5 18l2.5 2.5 2.5-2.5M6 9.5L3.5 12 6 14.5M18 9.5l2.5 2.5-2.5 2.5"/>',
    turn: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5l2.2 5.500h-4.400z" fill="currentColor" stroke="none"/><path d="M12 17.500l-2.2-5.500h4.400z"/>',
    zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.500M11 8.500v5M8.5 11h5"/>',
    plane: '<path d="M12 3c.8 0 1.3.8 1.3 2v4.200l6.7 4v1.900l-6.7-2.100v4l1.9 1.400V20L12 19.2 8.8 20v-1.600l1.9-1.400v-4L4 15.100v-1.900l6.7-4V5c0-1.2.5-2 1.3-2z"/>',
    takeoff: '<path d="M3.5 19.5h17"/><path d="M5 15l11-8.5M11.5 6h5v5"/>',
    touchdown: '<path d="M3.5 19.5h17"/><path d="M5 6l11 8.5M11.5 15h5v-5"/>',
    push: '<path d="M19 12H6M11 7l-5 5 5 5"/>',
    taxi: '<path d="M5 12h13M13 7l5 5-5 5"/>',
    approach: '<path d="M4 5l8 6.5M7.5 12h4.800V7.2"/><path d="M15 17.5h5.5"/>',
    gate: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><path d="M9.5 10l1.8 1.800L15 8.2"/>',
    feed: '<path d="M4 6.5h16M4 12h16M4 17.5h10"/>',
  };
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const feet = (m) => Math.round(m * 3.28084).toLocaleString('en-US');

  // a camera looking at (x, z) from the southeast, d meters away: the sun is behind the camera's left shoulder
  const viewOf = (x, z, d, y = 0) => ({ pos: [x + 0.45 * d, y + 0.5 * d, z + 0.74 * d], at: [x, y, z] });

  function makePlaces(field, kit, home) {
    const runway = (ref, k) => {
      const r = (field.runways || []).find((w) => w.ref === ref);
      if (!r) return null;
      const north = r.p[0][1] < r.p[r.p.length - 1][1] ? r.p : r.p.slice().reverse();
      return kit.at(north, kit.length(north) * k).p;
    };
    const e = runway('18L/36R', 0.22), w = runway('18R/36L', 0.3);
    const list = [
      { id: 'terminal', name: 'Barbara Jordan Terminal', sub: 'The main terminal', x: -373, z: 15, y: 30, r: 520, near: 260, far: 9000, view: home, also: 'gates concourse departures' },
      e && { id: 'runway-east', name: 'Runway 18L / 36R', sub: '9,000 ft', x: e[0], z: e[1], y: 4, r: 300, near: 160, far: 9000, view: viewOf(e[0], e[1] + 300, 1500), also: 'runway east 18l 36r' },
      w && { id: 'runway-west', name: 'Runway 18R / 36L', sub: '12,250 ft', x: w[0], z: w[1], y: 4, r: 300, near: 160, far: 9000, view: viewOf(w[0], w[1] + 300, 1600), also: 'runway west 18r 36l' },
      { id: 'tower', name: 'Control tower', sub: 'Air traffic control', x: -318, z: 642, y: 76, r: 180, near: 90, far: 7000, view: { pos: [-170, 55, 830], at: [-318, 40, 642] }, also: 'atc faa' },
      { id: 'fire', name: 'Fire rescue station', sub: 'Aircraft rescue and firefighting', x: -97, z: 604, y: 16, r: 110, near: 60, far: 2200, view: viewOf(-97, 604, 240), also: 'arff fire' },
      { id: 'cargo', name: 'Cargo', sub: 'Freighters and feeders', x: -790, z: -1610, y: 26, r: 450, near: 200, far: 8000, view: { pos: [-480, 150, -1230], at: [-840, 0, -1600] }, also: 'freight amazon fedex' },
      { id: 'private', name: 'Private aviation', sub: 'Signature, Atlantic and Million Air', x: 40, z: 1950, y: 22, r: 500, near: 200, far: 8000, view: { pos: [430, 95, 2260], at: [60, 0, 1950] }, also: 'fbo business jets general aviation' },
      { id: 'garages', name: 'Parking garages', sub: 'Red, Blue and Yellow', x: -560, z: -300, y: 46, r: 260, near: 120, far: 6000, view: { pos: [-260, 150, 360], at: [-480, 0, -280] }, also: 'parking car garage' },
      { id: 'hilton', name: 'Hilton Austin Airport', sub: 'Hotel', x: -134, z: -1048, y: 48, r: 160, near: 90, far: 4500, view: viewOf(-134, -1048, 420), also: 'hotel' },
    ];
    return list.filter(Boolean);
  }

  function makeItems(THREE, list) {
    const count = {};
    return list.map((a) => {
      const p = a.parked;
      let kind, where, whereLong;
      if (p && p.gate) { kind = 'gate'; where = 'Gate ' + p.gate; whereLong = `Gate ${p.gate} · Barbara Jordan Terminal`; }
      else if (!p) { kind = 'moving'; where = a.doing || 'Moving'; whereLong = where; }
      else if (a.type === 'bizjet') { kind = 'private'; where = 'Private aviation'; whereLong = 'Private aviation, south of the terminal'; }
      else if (a.type === 'b763f' || a.type === 'c208') { kind = 'cargo'; where = 'Cargo ramp'; whereLong = 'Cargo ramp, north side of the field'; }
      else { kind = 'remote'; where = 'Remote stand'; whereLong = 'Remote stand, boarding by stairs'; }
      count[kind] = (count[kind] || 0) + 1;
      const id = kind === 'gate' ? 'gate-' + p.gate : kind + '-' + count[kind];
      const box = new THREE.Box3().setFromObject(a.group);
      const center = box.getCenter(new THREE.Vector3());
      const r = a.group.rotation.y, dir = [Math.cos(r), -Math.sin(r)];   // the way the nose points, in x and z
      const airline = AIRLINES[a.livery] || { name: (a.spec.liveries[a.livery] || {}).label || a.livery, color: '#8a8186', also: '' };
      const short = a.spec.name.replace(/^(Boeing|Airbus|Embraer|Bombardier|Cessna|Gulfstream) /, '');
      return {
        id, kind, where, whereLong, gate: p && p.gate ? String(p.gate) : null, type: a.type, spec: a.spec, livery: a.livery, airline, short,
        group: a.group, box, center, dir, height: box.max.y, dims: a.dims, src: a, local: (a.group.updateMatrixWorld(true), a.group.worldToLocal(center.clone())),
        hay: `${airline.name} ${airline.also} ${a.spec.name} ${short} ${a.spec.family || ''} ${where} ${kind}`.toLowerCase(),
      };
    });
  }

  function mount(ctx) {
    const { THREE, scene, camera, controls, canvas, field, kit, fly, setInset, home, zoomBy, groundPoint, live } = ctx;
    const Q = new URLSearchParams(location.search);
    const items = makeItems(THREE, ctx.aircraft);
    const byId = Object.fromEntries(items.map((it) => [it.id, it]));
    const places = makePlaces(field, kit, home);
    const gates = (field.gates || []).map((g) => ({ ref: String(g.ref), x: g.p[0], z: g.p[1] })).sort((a, b) => Number(a.ref) - Number(b.ref));
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    /* ---------- the page furniture ---------- */
    const root = document.createElement('div');
    root.id = 'ui';
    root.innerHTML = `
      <div class="ui-labels"></div>
      <div class="ui-brand"><small>AUS Live<em>Preview</em></small><h1>Austin-Bergstrom</h1><p>${live ? 'The airport in 3D, built in code. The flights are simulated, not live yet.' : 'The airport in 3D, built in code. The aircraft are a sample, not live flights yet.'}</p></div>
      <button class="ui-about-btn frost" aria-expanded="false">About</button>
      ${live ? `<div class="ui-feed">
        <button class="ui-feed-btn frost" aria-expanded="false" aria-controls="ui-feed-panel">${svg('feed')}<b>Activity</b><span class="n"></span></button>
        <div class="ui-feed-panel frost" id="ui-feed-panel" role="region" aria-label="Activity at the airport">
          <div class="hd"><div><b>Activity</b><small>Simulated flights</small></div><button class="ui-x" aria-label="Close the activity feed">${svg('close')}</button></div>
          <div class="sec">Moving now</div><div class="now"></div>
          <div class="sec">Just happened</div><div class="log"></div>
        </div>
        <div class="ui-toasts" aria-live="polite"></div>
      </div>` : ''}
      <div class="ui-welcome ui-panel" role="dialog" aria-modal="true" aria-label="Welcome to AUS Live">
        <div class="sheet frost">
          <button class="ui-x" aria-label="Close">${svg('close')}</button>
          <small>Welcome to</small>
          <h2>AUS <i>Live</i></h2>
          <p class="lede">Austin-Bergstrom International Airport as a 3D model you can fly around, built entirely in code from aerial photographs and map data.</p>
          <ol class="guide">
            <li><span class="ic">${svg('move')}</span><div><b>Move</b><span>${coarse ? 'Drag with one finger to slide across the airport.' : 'Drag to slide across the airport, as on a map.'}</span></div></li>
            <li><span class="ic">${svg('turn')}</span><div><b>Turn</b><span>${coarse ? 'Drag the compass in the corner, or twist with two fingers.' : 'Drag the compass in the corner. Shift and a drag turns too.'}</span></div></li>
            <li><span class="ic">${svg('zoom')}</span><div><b>Zoom</b><span>${coarse ? 'Pinch to come closer or pull back.' : 'Scroll to come closer or pull back.'}</span></div></li>
            <li><span class="ic">${svg('plane')}</span><div><b>Follow a flight</b><span>${coarse ? 'Tap' : 'Click'} any aircraft for its flight, then circle it or stand beside it.</span></div></li>
          </ol>
          <p class="note">${svg('info')}<span>${live ? 'This is a preview. The aircraft come and go on a made-up schedule, to show what the airport will look like with live flight data. No flight number, city or time here is real.' : 'This is a preview. The aircraft are a sample, parked where a fixed plan puts them. Nothing here is a real flight.'}</span></p>
          <div class="acts"><button class="go">Take the tour</button><button class="own">Explore on my own</button></div>
          <p class="fine">The tour takes about a minute and points at each control in turn. A personal, open-source project, not connected to the airport or any airline. <a href="https://github.com/Deans-Git-Hub/aus-live" target="_blank" rel="noopener">The code is on GitHub</a>.</p>
        </div>
      </div>
      <div class="ui-search">
        <label class="ui-field frost">${svg('search')}<input type="search" placeholder="Find an airline, aircraft or gate" aria-label="Find an airline, aircraft or gate" autocomplete="off" spellcheck="false"><kbd>/</kbd><button class="ui-clear" aria-label="Clear">${svg('close')}</button></label>
        <div class="ui-hint">${coarse ? 'or tap any aircraft' : 'or click any aircraft'}</div>
        <div class="ui-results frost" role="listbox"></div>
      </div>
      <section class="ui-card frost" aria-live="polite"></section>
      <div class="ui-map"><div class="frame frost" title="Click to go there"><canvas></canvas><span class="n">N</span></div><div class="cap"><b></b><span></span></div></div>
      <div class="ui-tools"><button class="frost ui-compass" data-tool="turn" title="Drag to turn and tilt the view. Click to face north" aria-label="Turn the view: drag to turn and tilt, click to face north"><svg viewBox="0 0 24 24" aria-hidden="true"><g class="needle"><path d="M12 3.6l3.1 8.400H8.900z" fill="#dc5f35" stroke="none"/><path d="M12 20.400l-3.1-8.400h6.200z" fill="currentColor" opacity="0.3" stroke="none"/></g></svg></button><button class="frost" data-tool="out" title="Zoom out (−)" aria-label="Zoom out">${svg('minus')}</button><button class="frost" data-tool="in" title="Zoom in (+)" aria-label="Zoom in">${svg('plus')}</button><button class="frost" data-tool="home" title="Back to the whole terminal" aria-label="Back to the whole terminal">${svg('home')}</button><button class="frost" data-tool="help" title="How to move around" aria-label="How to move around">${svg('help')}</button></div>
      <div class="ui-help ui-panel frost" role="dialog" aria-label="How to move around">
        <button class="ui-x" aria-label="Close">${svg('close')}</button>
        <h2>How to move around</h2>
        <dl>${(coarse
          ? [['Drag', 'Move across the airport'], ['The compass', 'Drag it to turn and tilt; tap it to face north'], ['Two fingers', 'Twist to turn, pinch to zoom'], ['Tap an aircraft', 'What it is, with a closer look'], ['Beside an aircraft', 'A drag looks around'], ['Tap a name in the scene', 'Go there'], ['The house button', 'Back to the start']]
          : [['Drag', 'Move across the airport'], ['The compass', 'Drag it to turn and tilt; click it to face north'], ['Shift and drag, or right-drag', 'Turn and tilt the view'], ['Two fingers sideways', 'Turn, on a trackpad'], ['Scroll', 'Zoom, toward the pointer'], ['Beside an aircraft', 'A drag looks around'], ['Double-click', 'Zoom in there'], ['Click an aircraft', 'What it is, with a closer look'], ['Click a name in the scene', 'Go there'], ['Click the map', 'Jump to that spot'], ['Arrow keys', 'Turn, and move forward or back'], ['+ and −', 'Zoom'], ['/', 'Search'], ['Esc', 'Close a panel or a card']]
        ).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      </div>
      <div class="ui-tour" aria-live="polite">
        <div class="ring"></div>
        <div class="tip" role="dialog" aria-label="Tour of the controls">
          <small></small><h3></h3><p></p>
          <div class="nav"><button class="end">End tour</button><span class="sp"></span><button class="back">Back</button><button class="next">Next</button></div>
        </div>
      </div>
      <div class="ui-how">${coarse ? 'Drag to move · Drag the compass to turn · Pinch to zoom' : 'Drag to move · Drag the compass to turn · Scroll to zoom'}</div>
      <div class="ui-tag"><div class="pill frost"><span class="dot"></span><b></b><span></span></div><i></i></div>`;
    document.body.appendChild(root);
    const $ = (s) => root.querySelector(s);
    const els = { labels: $('.ui-labels'), search: $('.ui-search'), input: $('.ui-search input'), results: $('.ui-results'), card: $('.ui-card'), map: $('.ui-map canvas'), mapFrame: $('.ui-map .frame'), capB: $('.ui-map .cap b'), capS: $('.ui-map .cap span'), how: $('.ui-how'), tag: $('.ui-tag'), about: $('.ui-welcome'), aboutBtn: $('.ui-about-btn'), compass: $('.ui-compass'), help: $('.ui-help'), helpBtn: $('[data-tool="help"]'), tour: $('.ui-tour') };

    /* ---------- labels in the scene ---------- */
    for (const pl of places) {
      const el = document.createElement('div');
      el.className = 'ui-place';
      el.innerHTML = `<div class="t"><b>${esc(pl.name)}</b><span>${esc(pl.sub)}</span></div><i></i><u></u>`;
      el.addEventListener('click', () => goPlace(pl));
      els.labels.appendChild(el);
      pl.el = el;
    }
    for (const g of gates) {
      const el = document.createElement('div');
      el.className = 'ui-gate';
      el.textContent = g.ref;
      els.labels.appendChild(el);
      g.el = el;
    }
    const tmp = new THREE.Vector3();
    let W = window.innerWidth, H = window.innerHeight;
    /* Labels keep clear of each other and of the controls: each frame the nearest places claim their space first, and
       one that would sit on another, or under the title, the search box, the map or the buttons, is left out. Their
       sizes are measured once the fonts are in, and again when the window changes. */
    function measure() { for (const pl of places) { pl.w = pl.el.offsetWidth; pl.h = pl.el.offsetHeight; } }
    let zones = [];
    function findZones() {
      zones = ['.ui-brand', '.ui-field', '.ui-about-btn', '.ui-map .frame', '.ui-tools', '.ui-card', '.ui-panel.open', '.ui-feed-btn', '.ui-feed-panel.open', '.ui-toasts'].map((s) => root.querySelector(s)).filter(Boolean)
        .map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0).map((r) => [r.left - 8, r.top - 8, r.right + 8, r.bottom + 8]);
    }
    measure(); setTimeout(measure, 1500); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener('resize', () => { W = window.innerWidth; H = window.innerHeight; updateInset(); measure(); });
    function screenOf(x, y, z) {
      tmp.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
      if (tmp.z > -1) return null;   // behind the camera
      tmp.applyMatrix4(camera.projectionMatrix);
      if (Math.abs(tmp.x) > 1.15 || Math.abs(tmp.y) > 1.15) return null;
      return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H];
    }
    function placeLabel(el, x, y, z, alpha, anchorBottom) {
      const s = alpha > 0.02 ? screenOf(x, y, z) : null;
      if (!s) { if (el._shown) { el.style.opacity = '0'; el.style.visibility = 'hidden'; el._shown = false; } return; }
      const edge = Math.min(smooth(20, 110, s[0]), smooth(20, 110, W - s[0]), smooth(10, 70, s[1]));
      el.style.visibility = 'visible'; el._shown = true;
      el.style.opacity = (alpha * edge).toFixed(2);
      el.style.transform = anchorBottom ? `translate(${s[0]}px, ${s[1]}px) translate(-50%, -100%)` : `translate(${s[0]}px, ${s[1]}px) translate(-50%, -50%)`;
    }

    /* ---------- the selection ring on the ground ---------- */
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff7a45, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 });
    const glowMat = ringMat.clone(); glowMat.opacity = 0.22;
    const ring = new THREE.Group();
    const r1 = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 128), ringMat), r2 = new THREE.Mesh(new THREE.RingGeometry(0.86, 0.97, 128), glowMat);
    for (const m of [r1, r2]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 10; ring.add(m); }
    ring.position.y = 0.15; ring.visible = false;
    scene.add(ring);

    /* ---------- the map ---------- */
    const MAP = { x0: -1900, x1: 800, z0: -2050, z1: 2650, w: 138, h: 236 };
    MAP.s = Math.min(MAP.w / (MAP.x1 - MAP.x0), MAP.h / (MAP.z1 - MAP.z0));
    MAP.ox = (MAP.w - (MAP.x1 - MAP.x0) * MAP.s) / 2; MAP.oz = (MAP.h - (MAP.z1 - MAP.z0) * MAP.s) / 2;
    const toMap = (x, z) => [MAP.ox + (x - MAP.x0) * MAP.s, MAP.oz + (z - MAP.z0) * MAP.s];
    const fromMap = (u, v) => [MAP.x0 + (u - MAP.ox) / MAP.s, MAP.z0 + (v - MAP.oz) / MAP.s];
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    els.map.width = MAP.w * dpr; els.map.height = MAP.h * dpr;
    const mapBase = document.createElement('canvas');
    mapBase.width = els.map.width; mapBase.height = els.map.height;
    {
      const g = mapBase.getContext('2d');
      g.scale(dpr, dpr);
      g.fillStyle = '#efe5dd'; g.fillRect(0, 0, MAP.w, MAP.h);
      const poly = (pts, fill) => { g.beginPath(); pts.forEach((p, i) => { const m = toMap(p[0], p[1]); i ? g.lineTo(m[0], m[1]) : g.moveTo(m[0], m[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); };
      const line = (pts, width, color) => { g.beginPath(); pts.forEach((p, i) => { const m = toMap(p[0], p[1]); i ? g.lineTo(m[0], m[1]) : g.moveTo(m[0], m[1]); }); g.lineWidth = width; g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
      for (const a of field.aerodrome || []) poly(a, '#e3d6cb');
      for (const r of field.roads || []) if (/^(motorway|trunk|primary)/.test(r.kind)) line(r.p, 1, '#d6c6ba');
      for (const a of field.aprons || []) poly(a.p, '#cbbdb3');
      for (const t of field.taxiways || []) line(t.p, Math.max(0.8, 23 * MAP.s), '#cdbfb5');
      for (const r of field.runways || []) line(r.p, Math.max(2, (r.width || 46) * MAP.s), '#5f5458');
      const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(s / 2); };
      for (const b of field.buildings || []) {
        if (!b.p || b.p.length < 3) continue;
        const c = b.p[0];
        if (c[0] < MAP.x0 || c[0] > MAP.x1 || c[1] < MAP.z0 || c[1] > MAP.z1) continue;
        if (b.aeroway === 'terminal') poly(b.p, '#3b3236');
        else if (area(b.p) > 1800) poly(b.p, '#b4a69f');
      }
    }
    const mapCtx = els.map.getContext('2d');
    function drawMap() {
      const g = mapCtx;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(mapBase, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (selected) { const m = toMap(selected.center.x, selected.center.z); g.beginPath(); g.arc(m[0], m[1], 4.5, 0, Math.PI * 2); g.fillStyle = '#ff7a45'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); }
      const c = toMap(camera.position.x, camera.position.z), t = toMap(controls.target.x, controls.target.z);
      const ang = Math.atan2(t[1] - c[1], t[0] - c[0]);
      const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * (W / H));
      const len = Math.min(70, Math.max(18, Math.hypot(t[0] - c[0], t[1] - c[1]) * 1.4));
      g.beginPath(); g.moveTo(c[0], c[1]);
      g.arc(c[0], c[1], len, ang - half, ang + half); g.closePath();
      const grad = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], len);
      grad.addColorStop(0, 'rgba(220,95,53,0.45)'); grad.addColorStop(1, 'rgba(220,95,53,0.04)');
      g.fillStyle = grad; g.fill();
      g.beginPath(); g.arc(c[0], c[1], 4, 0, Math.PI * 2); g.fillStyle = '#dc5f35'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke();
    }
    els.mapFrame.addEventListener('click', (e) => {
      const r = els.map.getBoundingClientRect();
      const [x, z] = fromMap((e.clientX - r.left) * (MAP.w / r.width), (e.clientY - r.top) * (MAP.h / r.height));
      const d = THREE.MathUtils.clamp(camera.position.distanceTo(controls.target), 350, 1400);
      deselect(); noteMoved(); fly(viewOf(x, z, d));
    });

    /* ---------- where you are looking ---------- */
    let capAt = 0;
    function caption() {
      const t = controls.target, away = camera.position.distanceTo(t);
      let name = 'Austin-Bergstrom', sub = 'International Airport';
      if (selected) { const i = selected.whereLong.indexOf(', '), j = selected.whereLong.indexOf(' · '), k = j > 0 ? j : i; name = k > 0 ? selected.whereLong.slice(0, k) : selected.where; sub = k > 0 ? selected.whereLong.slice(k + (j > 0 ? 3 : 2)).replace(/^./, (ch) => ch.toUpperCase()) : selected.airline.name; }
      else if (away < 520) {
        let best = null, bd = 75;
        for (const g of gates) { const d = Math.hypot(g.x - t.x, g.z - t.z); if (d < bd) { bd = d; best = g.ref; } }
        for (const it of items) if (it.gate) { const d = Math.hypot(it.center.x - t.x, it.center.z - t.z); if (d < bd) { bd = d; best = it.gate; } }
        if (best) { name = 'Gate ' + best; sub = 'Barbara Jordan Terminal'; }
      }
      if (name === 'Austin-Bergstrom') {
        let best = null, bd = Infinity;
        for (const pl of places) { const d = Math.hypot(pl.x - t.x, pl.z - t.z) / pl.r; if (d < 1 && d < bd) { bd = d; best = pl; } }
        if (best) { name = best.name; sub = best.sub; }
      }
      if (els.capB.textContent !== name) { els.capB.textContent = name; els.capS.textContent = sub; }
    }

    /* ---------- search ---------- */
    let active = -1, rows = [];
    const FLIGHT_NO = /^([a-z]{2}|[a-z]\d|\d[a-z])\s?\d{1,4}[a-z]?$/i;
    function matches(q) {
      const words = q.toLowerCase().replace(/\bgate\b/g, ' ').split(/\s+/).filter(Boolean);
      const num = words.find((w) => /^\d+$/.test(w));
      const text = words.filter((w) => !/^\d+$/.test(w));
      const ok = (hay) => text.every((w) => hay.includes(w));
      const planes = items.filter((it) => !it.hidden && ok(it.hay + (it.hayLive || '')) && (!num || it.gate === num || (it.hay + (it.hayLive || '')).split(/\s+/).some((h) => h.startsWith(num))));
      planes.sort((a, b) => (b.gate === num) - (a.gate === num) || (a.kind === 'gate' ? Number(a.gate) : 99) - (b.kind === 'gate' ? Number(b.gate) : 99));
      const spots = places.filter((pl) => !num && text.length && ok(`${pl.name} ${pl.sub} ${pl.also}`.toLowerCase()));
      const openGates = num && !text.length ? gates.filter((g) => g.ref === num && !items.some((it) => it.gate === g.ref)) : [];
      return { planes, spots, openGates };
    }
    const planeRow = (it) => ({ html: `<span class="dot" style="background:${it.airline.color}"></span><span class="txt"><b>${esc(it.flightLine || it.spec.name)}</b><span>${esc(it.airline.name)}${it.flightLine ? ' · ' + esc(it.short) : ''}</span></span><span class="meta">${esc(it.where)}</span>`, go: () => select(it) });
    const placeRow = (pl) => ({ html: `<span class="ic">${svg('pin')}</span><span class="txt"><b>${esc(pl.name)}</b><span>${esc(pl.sub)}</span></span>`, go: () => goPlace(pl) });
    const gateRow = (g) => ({ html: `<span class="ic">${svg('pin')}</span><span class="txt"><b>Gate ${esc(g.ref)}</b><span>No aircraft at this gate</span></span>`, go: () => goGate(g) });
    function renderResults() {
      const q = els.input.value.trim();
      els.search.classList.toggle('has-text', !!q);
      const groups = [];
      let note = '<div class="ui-note">' + svg('info') + '<span>' + (live ? 'The flights are simulated. A flight number from a card, like DL 1432, finds its aircraft.' : 'Flight numbers become searchable once live flight data is connected.') + '</span></div>';
      if (!q) {
        const seen = {};
        for (const it of items) if (it.livery !== 'house' && it.livery !== 'white') seen[it.livery] = (seen[it.livery] || 0) + 1;
        groups.push(['Airlines in the model', Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => ({ html: `<span class="dot" style="background:${AIRLINES[k].color}"></span><span class="txt"><b>${esc(AIRLINES[k].name)}</b></span><span class="meta">${n} aircraft</span>`, go: () => { els.input.value = AIRLINES[k].name.split(' ')[0]; renderResults(); } }))]);
        groups.push(['Places', places.slice(0, 6).map(placeRow)]);
      } else {
        const m = matches(q);
        if (m.planes.length) groups.push(['Aircraft', m.planes.slice(0, 12).map(planeRow)]);
        if (m.openGates.length) groups.push(['Gates', m.openGates.map(gateRow)]);
        if (m.spots.length) groups.push(['Places', m.spots.slice(0, 5).map(placeRow)]);
        if (!groups.length) {
          const absent = ABSENT.find((a) => a.toLowerCase().startsWith(q.toLowerCase()) && q.length >= 3);
          const msg = FLIGHT_NO.test(q) ? (live ? `No flight ${esc(q.toUpperCase())} is at the airport in this simulation right now. Try the airline, or a gate number.` : `Searching by flight number arrives with live flight data. For now, try the airline, an aircraft type like 737, or a gate number.`)
            : absent ? `There is no ${esc(absent)} aircraft in the model yet. Every airline's flights will show once live flight data is connected.`
            : `Nothing matches “${esc(q)}”. Try an airline, an aircraft type like 737, or a gate number.`;
          note = `<div class="ui-note alert">${svg('info')}<span>${msg}</span></div>`;
        }
      }
      rows = [];
      els.results.innerHTML = groups.map(([title, list]) => `<div class="ui-group">${title}</div>` + list.map((r) => { rows.push(r); return `<button class="ui-row" role="option" data-i="${rows.length - 1}">${r.html}</button>`; }).join('')).join('') + note;
      active = q && rows.length ? 0 : -1;
      markActive();
    }
    function markActive() { els.results.querySelectorAll('.ui-row').forEach((b, i) => b.classList.toggle('active', i === active)); }
    function openSearch(on) { els.search.classList.toggle('open', on); if (on) renderResults(); }
    els.input.addEventListener('focus', () => openSearch(true));
    els.input.addEventListener('input', renderResults);
    els.input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== els.input) openSearch(false); }, 120));
    els.input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (rows.length) { active = (active + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length; markActive(); } }
      else if (e.key === 'Enter') { if (rows[active]) { rows[active].go(); } }
      else if (e.key === 'Escape') { if (els.input.value) { els.input.value = ''; renderResults(); } else els.input.blur(); }
    });
    els.results.addEventListener('mousedown', (e) => e.preventDefault());   // keep the field focused while a row is clicked
    els.results.addEventListener('click', (e) => { const b = e.target.closest('.ui-row'); if (b) rows[Number(b.dataset.i)].go(); });
    $('.ui-clear').addEventListener('click', (e) => { e.preventDefault(); els.input.value = ''; els.input.focus(); renderResults(); });
    function leaveSearch() { els.input.blur(); openSearch(false); if (!Q.has('q') && els.input.value) { els.input.value = ''; els.search.classList.remove('has-text'); } }   // what was searched for is done with once you have gone there

    /* ---------- going places ---------- */
    function goPlace(pl) { leaveSearch(); deselect(); noteMoved(); fly(pl.view); }
    function goGate(g) {   // the apron is south of the terminal, so look north at the gate from out on it
      leaveSearch(); deselect(); noteMoved();
      fly({ pos: [g.x + 55, 42, g.z + 120], at: [g.x, 4, g.z + 25] });
    }

    /* ---------- the card ---------- */
    let selected = null, circling = false, before = null;   // before: the view to go back to when the card closes
    function framing(it, how) {
      // further back when the free part of the screen is narrow or short: a phone, or a small window
      const phone = W <= 640, cr = els.card.getBoundingClientRect();
      const freeW = phone ? W : W - cr.width - 24, freeH = phone ? H - cr.height : H;
      const k = Math.min(3, Math.max(1, 1.15 * H / freeW, 0.9 * H / Math.max(1, freeH)));
      const L = k * Math.max(it.dims.length, it.dims.span), c = it.center, d = it.dir, r = [-d[1], d[0]];
      const up = it.src.live ? it.src.live.alt : 0;   // an aircraft in the air is looked at where it is, not where its shadow is
      if (how === 'ramp') return { pos: [c.x + (r[0] * 0.6 + d[0] * 0.55) * L, up + 1.7, c.z + (r[1] * 0.6 + d[1] * 0.55) * L], at: [c.x - d[0] * 0.08 * L, up + it.height * 0.42, c.z - d[1] * 0.08 * L] };
      // never nearer than the view from the air allows (index.html, FREE.near), or the camera would step back as it arrived
      const at = [c.x, up + it.height * 0.3, c.z], off = [(r[0] * 1.75 + d[0] * 0.7) * L, 0.6 * L + 8 - it.height * 0.3, (r[1] * 1.75 + d[1] * 0.7) * L], k2 = Math.max(1, 48 / Math.hypot(off[0], off[1], off[2]));
      return { pos: [at[0] + off[0] * k2, at[1] + off[1] * k2, at[2] + off[2] * k2], at };
    }
    function atAustin(it) {
      const v = (window.FLEET_AT_AUS || {})[it.type];
      if (!v) return null;
      if (v.includes('%')) return 'This type flies ' + v;   // the type's share, which the bare figure made sound like this one aircraft's
      if (v === 'Private flying') return 'Private and charter flying';
      return 'Flies Austin to ' + v;
    }
    function renderCard(it) {
      const len = it.spec.length, span = it.dims.span, at = atAustin(it);
      els.card.innerHTML = `
        <div class="band" style="background:${it.airline.color}"></div><div class="grab"></div>
        <div class="body">
          <div class="top"><span class="dot" style="background:${it.airline.color}"></span><em>${esc(it.airline.name)}</em><button class="x" aria-label="Close">${svg('close')}</button></div>
          <h2>${esc(it.spec.name)}</h2>
          <div class="where">${svg('pin')}<span>${esc(it.whereLong)}</span></div>
          ${it.src.live ? `<div class="status live"><b><i></i><span class="fl"></span></b><p class="mo"></p><p class="sim">A simulated flight: the number, the city and the times are invented, to show what live data will look like.</p></div>` : `<div class="status"><b><i></i>Flight status not connected yet</b><p>The flight number, times and any delay will show here once live flight data is connected.</p></div>`}
          <dl>
            <div><dt>Length</dt><dd>${len.toFixed(1)} m · ${feet(len)} ft</dd></div>
            <div><dt>Wingspan</dt><dd>${span.toFixed(1)} m · ${feet(span)} ft</dd></div>
            ${at ? `<div class="wide"><dt>At Austin</dt><dd>${esc(at)}</dd></div>` : ''}
            ${it.livery === 'house' ? '<div class="wide"><dt>Livery</dt><dd>Invented, not a real airline</dd></div>' : ''}
          </dl>
          <div class="acts"><button class="primary" data-act="circle">${svg('orbit')}<span>Circle it</span></button><button data-act="ramp">${svg('eye')}<span>Stand beside it</span></button></div>
        </div>`;
      els.card.querySelector('.x').addEventListener('click', () => deselect(true));
      tell(it);
      els.card.querySelector('[data-act="circle"]').addEventListener('click', () => setCircling(!circling));
      els.card.querySelector('[data-act="ramp"]').addEventListener('click', () => { setCircling(false); setBeside(!standing, it); });
    }
    /* The ground view: beside the aircraft at eye level. The button then offers the way back up. Scrolling there moves
       toward the aircraft or away from it (index.html, setGround), and the labels are put away. */
    let standing = false;
    function setBeside(on, it) {
      standing = on;
      ctx.setGround(on);
      const b = els.card.querySelector('[data-act="ramp"] span');
      if (b) b.textContent = on ? 'Back up above' : 'Stand beside it';
      if (it) fly(framing(it, on ? 'ramp' : undefined));
    }
    /* an aircraft that moves (live.js): what its card and its row in the search say, kept up to date */
    function tell(it) {
      const L = it.src.live; if (!L || !live) return;
      const d = live.describe(L);
      it.where = d.status; it.whereLong = d.status; it.flightLine = d.line;
      const fl = L.flight, nx = L.next;
      it.hayLive = ' ' + [fl, nx].filter(Boolean).map((f) => `${f.ident} ${f.ident.replace(' ', '')} ${f.city} ${f.iata}`).join(' ').toLowerCase();
      if (it === selected) {
        const q = (s) => els.card.querySelector(s), set = (s, v) => { const e = q(s); if (e && e.textContent !== v) e.textContent = v; };
        set('.where span', d.status); set('.status .fl', d.line || 'No flight assigned'); set('.status .mo', d.more || '');
      }
    }
    /* each frame: where the moving aircraft are now, for pointing at them, the ring, and the camera that follows one */
    const size = new THREE.Vector3();
    function syncLive() {
      for (const it of items) {
        const L = it.src.live; if (!L) continue;
        it.hidden = L.hidden;
        if (!L.moving && !it.wasMoving) continue;
        it.wasMoving = L.moving;
        const px = it.center.x, py = it.center.y, pz = it.center.z;
        it.group.updateMatrixWorld(true);
        it.center.copy(it.local).applyMatrix4(it.group.matrixWorld);
        const r = Math.max(it.dims.length, it.dims.span) + 4;
        it.box.setFromCenterAndSize(it.center, size.set(r, it.height * 2 + 6, r));
        it.dir = L.dir;
        if (it === selected) {
          if (L.hidden) { deselect(); continue; }
          const dx = it.center.x - px, dy = it.center.y - py, dz = it.center.z - pz;
          ctx.carry(dx, dy, dz);
          ring.position.set(it.center.x, 0.15, it.center.z);
        }
      }
    }
    function setCircling(on) {
      circling = on;
      controls.autoRotate = on; controls.autoRotateSpeed = on ? 0.9 : controls.autoRotateSpeed;
      const b = els.card.querySelector('[data-act="circle"] span');
      if (b) b.textContent = on ? 'Stop circling' : 'Circle it';
    }
    function updateInset(snap) {
      if (!selected) { setInset({ right: 0, bottom: 0 }, snap); return; }
      const phone = W <= 640, r = els.card.getBoundingClientRect();
      setInset(phone ? { right: 0, bottom: r.height } : { right: r.width + 24, bottom: 0 }, snap);
    }
    function select(it, opts = {}) {
      leaveSearch(); noteMoved(); setCircling(false);
      if (standing) setBeside(false);
      if (!selected && !opts.snap) before = { pos: camera.position.toArray(), at: controls.target.toArray(), fov: camera.fov };
      selected = it;
      renderCard(it);
      document.body.classList.add('has-card');
      const R = Math.max(it.dims.length, it.dims.span) / 2 + 3;
      ring.scale.set(R, R, R); ring.position.set(it.center.x, 0.15, it.center.z); ring.visible = true;
      updateInset(opts.snap);
      fly(framing(it), opts);
    }
    function deselect(back) {
      if (!selected) return;
      // closing the card goes back to the wider view, unless the visitor has already moved well away
      const wasStanding = standing, it = selected;
      if (standing) setBeside(false);
      if (back && before && camera.position.distanceTo(selected.center) < 0.7 * new THREE.Vector3(...before.pos).distanceTo(selected.center)) fly(before);
      else if (wasStanding) fly(framing(it));   // never left at eye level with the limits of the air: lift back to the view from above
      before = null;
      selected = null; ring.visible = false; setCircling(false);
      document.body.classList.remove('has-card');
      updateInset();
    }

    /* ---------- pointing at aircraft ---------- */
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    let pointer = null, hovered = null, down = null;
    function pickAt(x, y) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      camera.updateMatrixWorld();
      ray.setFromCamera(ndc, camera);
      let best = null, bd = Infinity;
      for (const it of items) {
        if (it.hidden || !ray.ray.intersectsBox(it.box)) continue;
        const hit = ray.intersectObject(it.group, true)[0];
        if (hit && hit.distance < bd) { bd = hit.distance; best = it; }
      }
      return best;
    }
    canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) pointer = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerleave', () => { pointer = null; setHover(null); });
    canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    canvas.addEventListener('pointerup', (e) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || performance.now() - down.t > 500) return;
      const it = pickAt(e.clientX, e.clientY);
      if (it) select(it);
      else if (selected && e.button === 0) deselect(false);   // a click on open ground closes the card where you are
    });
    canvas.addEventListener('dblclick', (e) => { if (!pickAt(e.clientX, e.clientY)) zoomBy(-0.9, groundPoint(e.clientX, e.clientY)); });
    function setHover(it) {
      if (hovered === it) return;
      hovered = it;
      document.body.classList.toggle('picking', !!it);
      if (it) {
        els.tag.querySelector('.dot').style.background = it.airline.color;
        els.tag.querySelector('b').textContent = `${it.airline.name} · ${it.short}`;
        els.tag.querySelector('.pill > span:last-child').textContent = it.where;
      }
    }

    /* ---------- tools, help, about, keys ---------- */
    let moved = false;
    function noteMoved() { if (!moved) { moved = true; els.how.classList.add('gone'); } }
    controls.addEventListener('start', () => { noteMoved(); if (circling) setCircling(false); });
    root.querySelector('[data-tool="home"]').addEventListener('click', () => { deselect(); home(); });
    root.querySelector('[data-tool="in"]').addEventListener('click', () => zoomBy(-0.75));
    root.querySelector('[data-tool="out"]').addEventListener('click', () => zoomBy(0.75));
    /* About and the help: one open at a time; the close button, Esc, or touching the scene puts them away */
    function panel(which) {
      for (const [el, btn] of [[els.about, els.aboutBtn], [els.help, els.helpBtn]]) { const on = el === which && !el.classList.contains('open'); el.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on)); }
      document.body.classList.toggle('has-panel', !!root.querySelector('.ui-panel.open'));
      if (!els.about.classList.contains('open') && greet === 'open') greeted();
      if (which === els.about && els.about.classList.contains('open')) { if (greet) greet = 'open'; const go = els.about.querySelector('.go'); if (go) setTimeout(() => go.focus({ preventScroll: true }), 30); }
      if (which) els.how.classList.add('gone');
      findZones();
    }
    /* The welcome: opens by itself for someone who has not been here before, once the opening has settled, and from
       About after that. Closing it is remembered on this device. An address that asks for a state (a picked aircraft,
       a search, a builder's view) is someone checking something, and is left alone; ?welcome=1 or 0 forces it. */
    const KEY = 'aus-live-welcomed';
    const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } };
    let greet = Q.get('welcome') === '1' || (Q.get('welcome') !== '0' && !seen() && !['pick', 'q', 'view', 'dev', 'hover', 'tour'].some((k) => Q.has(k)));
    const greeted = () => { greet = false; try { localStorage.setItem(KEY, '1'); } catch (e) { /* private mode: it will simply greet again */ } };
    els.about.addEventListener('click', (e) => { if (e.target === els.about) panel(null); });   // a click beside the sheet closes it
    els.about.querySelector('.go').addEventListener('click', () => { panel(null); tour.start(); });
    els.about.querySelector('.own').addEventListener('click', () => panel(null));
    /* the compass: drag it to turn and tilt, click it to face north */
    {
      const c = els.compass; let at = null, moved = 0;
      c.addEventListener('pointerdown', (e) => { at = [e.clientX, e.clientY]; moved = 0; c.setPointerCapture(e.pointerId); e.preventDefault(); });
      c.addEventListener('pointermove', (e) => { if (!at) return; const dx = e.clientX - at[0], dy = e.clientY - at[1]; at = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 4) { ctx.turnBy(dx * 0.012); ctx.tiltBy(dy * 0.006); noteMoved(); } });
      const up = () => { if (at && moved <= 4) { const t = controls.target, o = camera.position; fly({ pos: [t.x, o.y, t.z + Math.hypot(o.x - t.x, o.z - t.z)], at: [t.x, t.y, t.z], fov: camera.fov }); noteMoved(); } at = null; };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', () => { at = null; });
      c.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); ctx.turnBy((e.key === 'ArrowLeft' ? -1 : 1) * 0.16); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); ctx.tiltBy((e.key === 'ArrowUp' ? -1 : 1) * 0.08); } });
    }
    let needleAt = 9;
    els.helpBtn.setAttribute('aria-expanded', 'false');
    els.helpBtn.addEventListener('click', () => panel(els.help));
    els.aboutBtn.addEventListener('click', () => panel(els.about));
    root.querySelectorAll('.ui-x').forEach((b) => b.addEventListener('click', () => panel(null)));
    controls.addEventListener('start', () => { if (root.querySelector('.ui-panel.open')) panel(null); });
    window.addEventListener('keydown', (e) => {
      if (tour.key(e)) return;   // while the tour runs the keys are its own
      if (e.target === els.input) return;
      if (e.key === '/') { e.preventDefault(); els.input.focus(); }
      else if (e.key === 'Escape') { if (root.querySelector('.ui-panel.open')) panel(null); else deselect(true); }
      else if (e.target && /^(BUTTON|A|INPUT)$/.test(e.target.tagName) && e.key.startsWith('Arrow')) return;   // arrows on a focused control are its own
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); ctx.turnBy((e.key === 'ArrowLeft' ? -1 : 1) * 0.16); noteMoved(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); ctx.slideBy(e.key === 'ArrowUp' ? 0.12 : -0.12); noteMoved(); }
      else if (e.key === '+' || e.key === '=') zoomBy(-0.6);
      else if (e.key === '-' || e.key === '_') zoomBy(0.6);
    });

    /* ---------- the activity feed ----------
       What is moving now and what just happened (live.js reports each pushback, takeoff, touchdown and arrival). Open,
       it is a list under the title; closed, it is a button, and each event comes up beside it as a short notice for a
       few seconds. A line or a notice goes to its aircraft. Open by default on a wide screen, and remembered. */
    const feed = live && (() => {
      const box = root.querySelector('.ui-feed'), btn = box.querySelector('.ui-feed-btn'), pane = box.querySelector('.ui-feed-panel'), nowEl = box.querySelector('.now'), logEl = box.querySelector('.log'), toasts = box.querySelector('.ui-toasts'), count = box.querySelector('.n');
      const FK = 'aus-live-feed', clockOf = (ms) => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      const itemOf = (f) => items.find((it) => it.src.live === f);
      const go = (f) => { const it = itemOf(f); if (it && !it.hidden) select(it); };
      let open = false, sigNow = '', sigLog = '';
      const setOpen = (on, keep) => { open = on; pane.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on)); box.classList.toggle('open', on); if (on) { toasts.textContent = ''; render(true); } if (keep) { try { localStorage.setItem(FK, on ? '1' : '0'); } catch (e) { /* not remembered, then */ } } findZones(); };
      const row = (icon, title, sub, time, gone) => `<span class="ic k-${icon}">${svg(icon)}</span><span class="txt"><b>${esc(title)}</b><span>${esc(sub)}</span></span>${time ? `<time>${esc(time)}</time>` : ''}`;
      const ORDER = { approach: 0, rollout: 1, taxiIn: 2, push: 3, pause: 3, taxiOut: 4, lineup: 5, roll: 6 }, ICON_OF = { approach: 'approach', rollout: 'touchdown', taxiIn: 'taxi', push: 'push', pause: 'push', taxiOut: 'taxi', lineup: 'taxi', roll: 'takeoff' };
      function render(force) {
        const moving = live.frames.filter((f) => f.moving && !f.hidden).sort((a, b) => ORDER[a.state] - ORDER[b.state]);
        count.textContent = moving.length ? String(moving.length) : ''; btn.classList.toggle('busy', moving.length > 0);
        if (!open) return;
        const rowsNow = moving.map((f) => { const d = live.describe(f); return [f, ICON_OF[f.state] || 'taxi', d.line, d.status]; });
        const s1 = rowsNow.map((r) => r[0].p.gate + r[1] + r[2] + r[3]).join('|');
        if (force || s1 !== sigNow) {
          sigNow = s1; nowEl.textContent = '';
          if (!rowsNow.length) { const nx = live.nextOut(); const p = document.createElement('p'); p.className = 'none'; p.textContent = nx ? `Nothing is moving just now. Next out: ${nx.frame.next.ident} to ${nx.frame.next.city}, from gate ${nx.frame.p.gate} about ${clockOf(nx.at)}.` : 'Nothing is moving just now.'; nowEl.appendChild(p); }
          for (const [f, ic, line, status] of rowsNow) { const b = document.createElement('button'); b.className = 'row'; b.innerHTML = row(ic, line || 'An aircraft', status); b.addEventListener('click', () => go(f)); nowEl.appendChild(b); }
        }
        const ev = live.events.slice(0, 14), s2 = ev.length + ':' + (ev[0] ? ev[0].at : 0);
        if (force || s2 !== sigLog) {
          sigLog = s2; logEl.textContent = '';
          if (!ev.length) { const p = document.createElement('p'); p.className = 'none'; p.textContent = 'Pushbacks, takeoffs and arrivals are listed here as they happen.'; logEl.appendChild(p); }
          for (const e of ev) { const b = document.createElement('button'); b.className = 'row'; b.innerHTML = row(e.kind, e.line || 'An aircraft', e.text, clockOf(e.at)); b.addEventListener('click', () => go(e.frame)); logEl.appendChild(b); }
        }
      }
      live.onEvent((e) => {
        if (open || !e.major || document.body.classList.contains('intro') || tour.on) return;
        const t = document.createElement('button'); t.className = 'toast frost'; t.innerHTML = row(e.kind, e.line || 'An aircraft', e.text);
        t.addEventListener('click', () => { go(e.frame); t.remove(); });
        toasts.prepend(t); while (toasts.children.length > 2) toasts.lastChild.remove();
        setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 6500);
      });
      btn.addEventListener('click', () => setOpen(!open, true));
      pane.querySelector('.ui-x').addEventListener('click', (e) => { e.stopPropagation(); setOpen(false, true); });
      let start = window.innerWidth > 980; try { const v = localStorage.getItem(FK); if (v === '1' || v === '0') start = v === '1' && window.innerWidth > 640; } catch (e) { /* the default, then */ }
      setOpen(start);
      return { render, setOpen, get open() { return open; } };
    })();

    /* ---------- the tour ----------
       For a visitor who wants to be shown round: a ring goes to each control in turn with a few words beside it. Nothing
       on the page can be touched while it runs; the tour opens an aircraft's card itself when it gets there. Next and
       Back, the arrow keys, Esc to leave. Offered by the welcome, so always there from About; ?tour=1 starts it. */
    const tour = (() => {
      const box = els.tour, ring = box.querySelector('.ring'), tip = box.querySelector('.tip'), T = (s) => tip.querySelector(s);
      let steps = [], at = -1, opened = false;
      const pick = () => { if (selected) return; const it = items.find((i) => i.kind === 'gate' && !i.hidden && !(i.src.live && i.src.live.moving)) || items.find((i) => !i.hidden); if (it) { select(it); opened = true; } };
      const unpick = () => { if (opened) { deselect(true); opened = false; } };
      const ALL = [
        { sel: ['.ui-field'], t: 'Find anything', p: 'Search for an airline, an aircraft type, a gate, or a flight number. The list shows where each aircraft is right now.', run: unpick },
        { area: () => [W * 0.24, H * 0.3, W * 0.76, H * 0.7], t: 'Move across the airport', p: coarse ? 'Drag with one finger and the ground slides with you, as on a map.' : 'Drag anywhere and the ground slides with you, as on a map.', run: unpick },
        { sel: ['.ui-compass', '[data-tool="out"]', '[data-tool="in"]'], t: 'Turn and zoom', p: coarse ? 'Drag the compass to turn and tilt the view, or tap it to face north. Pinch to zoom.' : 'Drag the compass to turn and tilt the view, or click it to face north. Scroll to zoom, or use the buttons.', run: unpick },
        { sel: ['[data-tool="home"]'], t: 'Never lost', p: 'The house brings you back to where you started.', run: unpick },
        { sel: ['.ui-feed-btn', '.ui-feed-panel.open'], t: 'What is happening', p: 'The activity feed lists every aircraft on the move and what just happened: pushbacks, takeoffs, arrivals. ' + (coarse ? 'Tap' : 'Click') + ' a line to go to that aircraft.', run: unpick },
        { sel: ['.ui-map .frame'], t: 'The map', p: 'The shaded wedge is what you are looking at. ' + (coarse ? 'Tap' : 'Click') + ' anywhere on the map to jump there.', run: unpick },
        { sel: ['.ui-card'], t: 'Every aircraft has a card', p: (coarse ? 'Tap' : 'Click') + ' any aircraft to open its card: the flight, where it is from or going, and what it is doing now.' + (live ? ' The flights are simulated for this preview.' : ''), run: pick },
        { sel: ['.ui-card .acts'], t: 'A closer look', p: 'Circle the aircraft, or stand beside it at eye level. If it is moving, the camera goes with it.', run: pick },
        { sel: ['[data-tool="help"]'], t: 'Help is here', p: 'The question mark lists every move and key. About, at the top of the screen, brings back the welcome and this tour.', run: unpick },
      ];
      const rectOf = (st) => {
        if (st.area) return st.area();
        let r = null;
        for (const s of st.sel) { const e = root.querySelector(s); if (!e) continue; const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; r = r ? [Math.min(r[0], b.left), Math.min(r[1], b.top), Math.max(r[2], b.right), Math.max(r[3], b.bottom)] : [b.left, b.top, b.right, b.bottom]; }
        return r;
      };
      function place() {
        if (at < 0) return;
        const r = rectOf(steps[at]); if (!r) return;   // the card is still on its way in: the next tick finds it
        const pad = 8, x0 = Math.max(6, r[0] - pad), y0 = Math.max(6, r[1] - pad), x1 = Math.min(W - 6, r[2] + pad), y1 = Math.min(H - 6, r[3] + pad);
        ring.style.left = x0 + 'px'; ring.style.top = y0 + 'px'; ring.style.width = x1 - x0 + 'px'; ring.style.height = y1 - y0 + 'px'; ring.style.opacity = '1';
        const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 14, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        // beside the ring where there is the most room: under it, over it, to its left, to its right
        const room = [[H - y1, 'under'], [y0, 'over'], [x0, 'left'], [W - x1, 'right']].filter(([sp, side]) => sp > (side === 'under' || side === 'over' ? th : tw) + gap + 8).sort((a, b) => b[0] - a[0])[0];
        const side = room ? room[1] : 'under';
        let x = side === 'left' ? x0 - gap - tw : side === 'right' ? x1 + gap : cx - tw / 2, y = side === 'under' ? y1 + gap : side === 'over' ? y0 - gap - th : cy - th / 2;
        if (!room) y = cy < H / 2 ? H - th - 12 : 12;   // no room beside it (a card that fills a phone): the far end of the screen
        tip.style.left = Math.max(12, Math.min(W - tw - 12, x)) + 'px'; tip.style.top = Math.max(12, Math.min(H - th - 12, y)) + 'px'; tip.style.opacity = '1';
      }
      function show(i) {
        at = i; const st = steps[i];
        if (st.run) st.run();
        T('small').textContent = `${i + 1} of ${steps.length}`; T('h3').textContent = st.t; T('p').textContent = st.p;
        T('.back').style.visibility = i ? 'visible' : 'hidden'; T('.next').textContent = i === steps.length - 1 ? 'Done' : 'Next';
        place(); setTimeout(place, 60); setTimeout(place, 500);
        T('.next').focus({ preventScroll: true });
      }
      function start() {
        if (at >= 0) return;
        panel(null); leaveSearch();
        steps = ALL.filter((st) => st.area || st.sel[0] === '.ui-card' || st.sel[0] === '.ui-card .acts' || rectOf(st));   // a control this screen does not show is left out
        box.classList.add('open'); document.body.classList.add('touring'); ring.style.opacity = '0'; tip.style.opacity = '0';
        show(0);
      }
      function end(done) {
        if (at < 0) return;
        at = -1; box.classList.remove('open'); document.body.classList.remove('touring'); unpick();
        if (!done) { els.how.textContent = 'The tour is under About whenever you want it.'; els.how.classList.remove('gone'); clearTimeout(els.how._t); els.how._t = setTimeout(() => els.how.classList.add('gone'), 5000); }
      }
      T('.next').addEventListener('click', () => (at >= steps.length - 1 ? end(true) : show(at + 1)));
      T('.back').addEventListener('click', () => at > 0 && show(at - 1));
      T('.end').addEventListener('click', () => end(false));
      window.addEventListener('resize', () => setTimeout(place, 50));
      const key = (e) => {   // true while the tour is running: the keys are its own then
        if (at < 0) return false;
        if (e.key === 'Escape') { end(false); e.preventDefault(); } else if (e.key === 'ArrowRight') { T('.next').click(); e.preventDefault(); } else if (e.key === 'ArrowLeft') { T('.back').click(); e.preventDefault(); }
        return true;
      };
      return { start, end, place, key, get on() { return at >= 0; } };
    })();
    if (Q.get('tour') === '1') setTimeout(() => tour.start(), 600);

    /* ---------- states from the address, for checking ---------- */
    if (Q.get('pick') && byId[Q.get('pick')]) select(byId[Q.get('pick')], { snap: true });
    if (Q.has('q')) { els.input.value = Q.get('q'); els.input.focus(); openSearch(true); }
    const forcedHover = Q.get('hover') && byId[Q.get('hover')];

    /* ---------- every frame ---------- */
    let time = 0;
    function frame(dt) {
      time += dt;
      if (live) syncLive();
      if (greet === true && time > 0.8 && !document.body.classList.contains('intro')) panel(els.about);   // a first visit: the welcome, once the opening has settled
      { const az = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z); if (Math.abs(az - needleAt) > 0.004) { needleAt = az; els.compass.querySelector('.needle').style.transform = `rotate(${az.toFixed(3)}rad)`; } }
      camera.updateMatrixWorld();
      if (pointer && !forcedHover) { setHover(pickAt(pointer[0], pointer[1])); pointer = null; }
      if (forcedHover) setHover(forcedHover);
      // from near the ground the names stand in front of whatever is between you and the place, so they are put away
      const high = smooth(12, 32, camera.position.y), kept = [];
      const hit = (r) => (q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1];
      for (const pl of places) pl.d = camera.position.distanceTo(tmp.set(pl.x, pl.y, pl.z));
      for (const pl of places.slice().sort((a, b) => a.d - b.d)) {
        let a = smooth(pl.near * 0.6, pl.near, pl.d) * (1 - smooth(pl.far * 0.7, pl.far, pl.d)) * high;
        if (a > 0.02) {
          const s = screenOf(pl.x, pl.y, pl.z);
          if (s) { const w = pl.w || 170, h = pl.h || 64, r = [s[0] - w / 2 - 6, s[1] - h - 4, s[0] + w / 2 + 6, s[1] + 4], on = hit(r); if (kept.some(on) || zones.some(on)) a = 0; else kept.push(r); }
        }
        placeLabel(pl.el, pl.x, pl.y, pl.z, a, true);
      }
      for (const g of gates) {
        const d = camera.position.distanceTo(tmp.set(g.x, 14, g.z));
        placeLabel(g.el, g.x, 14, g.z, (1 - smooth(380, 560, d)) * smooth(15, 30, d) * high * (selected && selected.gate === g.ref ? 0 : 1), false);
      }
      const tagFor = hovered && hovered !== selected ? hovered : null;
      if (tagFor) {
        const s = screenOf(tagFor.center.x, tagFor.height + 1.5, tagFor.center.z);
        els.tag.style.display = s ? 'flex' : 'none';
        if (s) els.tag.style.transform = `translate(${s[0]}px, ${s[1]}px) translate(-50%, -100%)`;
      } else els.tag.style.display = 'none';
      if (ring.visible) ringMat.opacity = 0.75 + 0.2 * Math.sin(time * 2.4);
      drawMap();
      if ((capAt -= dt) <= 0) { capAt = 0.25; if (feed) feed.render(); if (tour.on) tour.place(); if (live) for (const it of items) tell(it); caption(); findZones(); }
    }
    caption();
    return { frame, select: (id) => byId[id] && select(byId[id]), items, places };
  }

  AUS.ui = { mount };
})();
