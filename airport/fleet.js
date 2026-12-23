/* The fleet: every car on the field, from every piece, drawn from the designs in cars/ (see carkit.js).

   Pieces hand their cars over instead of drawing them: park() for a parked car, moving() and pose() for traffic.
   After the pieces are built, finish() makes the meshes: for each design one InstancedMesh of its low version
   holding every car of that design, and one of its detailed version holding only the nearest. Every frame, update()
   checks the camera: when it has moved, the cars within NEAR of it (at most MAX_NEAR of them, nearest first) move
   to the detailed meshes and leave a hidden slot behind in the low ones. From the opening view no car is that close,
   so the detail costs nothing until someone zooms in.

   If no design has loaded, ready is false and the pieces keep their own cars. */
(function () {
  const AUS = (window.AUS = window.AUS || {});
  const NEAR = 140, MAX_NEAR = 400, MOVE = 6;

  /* How common each design is in an airport's lots and on its roads: an estimate for Texas, where pickups and
     SUVs outnumber cars, rounded from national registration shares by segment. Not measured at Austin. */
  const MIX = {
    'crossover-compact': 19, 'pickup-full': 13, 'sedan-compact': 11, 'sedan-mid': 10, 'suv-mid': 10, 'suv-full': 6,
    'ev-crossover': 6, 'pickup-mid': 6, 'minivan': 5, 'ev-sedan': 4, 'van-full': 1,
  };
  const KINDS = {   // what a piece can ask for when it does not name a design
    car: Object.keys(MIX),
    small: ['sedan-compact', 'sedan-mid', 'ev-sedan'],
    big: ['crossover-compact', 'suv-mid', 'suv-full', 'pickup-full', 'pickup-mid', 'minivan', 'ev-crossover'],
    pickup: ['pickup-full', 'pickup-mid'], van: ['van-full'], bus: ['shuttle-bus'],
  };

  AUS.makeFleet = (THREE) => {
    const K = AUS.carKit && AUS.carKit.kitFor(THREE);
    const designs = K ? Object.keys(AUS.carDesigns).filter((id) => id[0] !== '_' && K.geometry(id, 0) && K.geometry(id, 1)) : [];
    const cars = [];          // { id, x, y, z, ry, color, near, low (slot), high (slot or -1), moving, shown }
    const byDesign = {};      // id -> { low: InstancedMesh, high: InstancedMesh, lowList: [car], highList: [car] }
    const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YZX'), pv = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Vector3(0, 0, 0);
    const turn = (c) => q.setFromEuler(eu.set(0, c.ry, c.pitch || 0, 'YZX'));   // heading, then the nose up or down on a ramp
    const avail = (list) => list.filter((id) => designs.includes(id));
    const pick = (kind, rng) => {
      if (designs.includes(kind)) return kind;
      const list = avail(KINDS[kind] || KINDS.car); const pool = list.length ? list : designs;
      let total = 0; for (const id of pool) total += MIX[id] || 1;
      let r = (rng ? rng() : Math.random()) * total;
      for (const id of pool) { r -= MIX[id] || 1; if (r <= 0) return id; }
      return pool[pool.length - 1];
    };
    const paint = (id, rng) => {
      const mix = (AUS.carDesigns[id] && AUS.carDesigns[id].paints) || AUS.carKit.FLEET_PAINT;
      let r = (rng ? rng() : Math.random()) * mix.reduce((s, p) => s + p[1], 0);
      for (const [c, w] of mix) { r -= w; if (r <= 0) return c; }
      return mix[0][0];
    };
    const add = (x, y, z, ry, o = {}, moving) => {
      const id = pick(o.id || o.kind || 'car', o.rng), c = { id, x, y, z, ry, color: new THREE.Color(o.color || paint(id, o.rng)), moving: !!moving, high: -1, shown: !moving };
      if (o.shade) c.color.multiplyScalar(o.shade);
      cars.push(c); return cars.length - 1;
    };
    let built = false, last = new THREE.Vector3(1e9, 0, 0), dirtyMove = new Set();
    const writeLow = (c) => { const D = byDesign[c.id]; D.low.setMatrixAt(c.low, c.high >= 0 || !c.shown ? m4.compose(pv.set(0, -200, 0), q.identity(), zero) : m4.compose(pv.set(c.x, c.y, c.z), turn(c), one)); D.lowDirty = true; };
    const writeHigh = (c) => { const D = byDesign[c.id]; D.high.setMatrixAt(c.high, c.shown ? m4.compose(pv.set(c.x, c.y, c.z), turn(c), one) : m4.compose(pv.set(0, -200, 0), q.identity(), zero)); D.highDirty = true; };
    const fleet = {
      ready: designs.length > 0, designs,
      pick, paint,
      /** a parked car; o: { id (a design), kind ('car', 'small', 'big', 'van', 'bus'), color, shade, rng } */
      park: (x, y, z, ry, o) => add(x, y, z, ry, o, false),
      /** a car that moves: place it each frame with pose(i, x, y, z, heading, pitch), or take it off the road with hide() */
      moving: (o) => add(0, -200, 0, 0, o, true),
      pose(i, x, y, z, ry, pitch) { const c = cars[i]; c.x = x; c.y = y; c.z = z; c.ry = ry; c.pitch = pitch || 0; c.shown = true; if (built) dirtyMove.add(c); },
      hide(i) { const c = cars[i]; if (!c.shown) return; c.shown = false; if (built) dirtyMove.add(c); },
      get count() { return cars.length; },
      /** after every piece is built: make the meshes */
      finish(group) {
        if (!fleet.ready || built) return;
        for (const c of cars) { const D = byDesign[c.id] || (byDesign[c.id] = { lowList: [], highList: [] }); c.low = D.lowList.length; D.lowList.push(c); }
        for (const id in byDesign) {
          const D = byDesign[id], n = D.lowList.length;
          D.low = new THREE.InstancedMesh(K.geometry(id, 1), K.material, n); D.low.name = 'cars ' + id; D.low.frustumCulled = false; D.low.castShadow = D.low.receiveShadow = true;
          D.high = new THREE.InstancedMesh(K.geometry(id, 0), K.material, Math.min(n, MAX_NEAR)); D.high.name = 'cars near ' + id; D.high.frustumCulled = false; D.high.castShadow = D.high.receiveShadow = true; D.high.count = 0;
          D.lowList.forEach((c, i) => { D.low.setColorAt(i, c.color); });
          D.low.instanceColor.needsUpdate = true;
          group.add(D.low, D.high);
        }
        built = true;
        for (const c of cars) writeLow(c);
        for (const id in byDesign) byDesign[id].low.instanceMatrix.needsUpdate = true;
        AUS.fleetStats = fleet.stats();
      },
      /** every frame: the near cars in detail, and the moving cars where they are now */
      update(camera) {
        if (!built) return;
        const cp = camera.position;
        if (cp.distanceToSquared(last) > MOVE * MOVE) {
          last.copy(cp);
          const near = [];
          for (const c of cars) { if (!c.shown && !c.moving) continue; const dx = c.x - cp.x, dy = c.y - cp.y, dz = c.z - cp.z, d = dx * dx + dy * dy + dz * dz; if (d < NEAR * NEAR) near.push([d, c]); }
          near.sort((a, b) => a[0] - b[0]);
          const want = new Set(near.slice(0, MAX_NEAR).map((n) => n[1]));
          for (const id in byDesign) {
            const D = byDesign[id];
            for (const c of D.highList) if (!want.has(c)) { c.high = -1; writeLow(c); }
            D.highList = D.highList.filter((c) => want.has(c));
          }
          for (const c of want) { const D = byDesign[c.id]; if (c.high < 0 && D.highList.length < D.high.instanceMatrix.count) { D.highList.push(c); c.high = 0; writeLow(c); } }
          for (const id in byDesign) {
            const D = byDesign[id];
            D.highList.forEach((c, i) => { c.high = i; writeHigh(c); D.high.setColorAt(i, c.color); });
            D.high.count = D.highList.length;
            if (D.high.instanceColor) D.high.instanceColor.needsUpdate = true;
          }
        }
        for (const c of dirtyMove) { if (c.high >= 0) writeHigh(c); writeLow(c); }
        dirtyMove.clear();
        for (const id in byDesign) { const D = byDesign[id]; if (D.lowDirty) { D.low.instanceMatrix.needsUpdate = true; D.lowDirty = false; } if (D.highDirty) { D.high.instanceMatrix.needsUpdate = true; D.highDirty = false; } }
      },
      stats() {
        const by = {}; for (const c of cars) by[c.id] = (by[c.id] || 0) + 1;
        let near = 0; for (const id in byDesign) near += byDesign[id].highList.length;
        return { cars: cars.length, moving: cars.filter((c) => c.moving).length, near, byDesign: by, designs };
      },
    };
    return fleet;
  };
})();
