/* Live: the aircraft move.

   What the airport looks like with flight data connected. FlightAware gives, for each flight, its number, its
   aircraft type, where it is from or going, its gate and its times (out of the gate, off the runway, on the
   runway, in to the gate). It does not give positions on the ground. So there are two parts here:

     the feed       Until a key is connected, a made-up schedule: every aircraft at a gate turns round and leaves,
                    is away for a while, and comes back as another flight. Flight numbers, cities and times are
                    invented; the airlines and aircraft types are the ones parked in the model. Every card says so.
     the director   Turns "this flight is on approach" or "this one has pushed back" into an aircraft moving along
                    the real taxiways (AUS.field.taxiways, a graph with the shortest route through it), on and off
                    the real runways, into and out of its own stand. This part is the same whatever feeds it.

   South flow: runways 18L and 18R, arriving from the north. Gates west of x = -330 use 18R, the others 18L.

   What it does not do yet: jet bridges stay where they are when a gate is empty, ground equipment does not clear
   the stand, and separation on the taxiways is simple (an aircraft stops for one ahead of it; two that meet head
   on wait, then pass through each other). Cargo and private aircraft do not move.

   Cost: the frame is being drawn anyway (the cars move), and this moves a handful of groups in it. No new geometry
   is made after the page has loaded, nothing is fetched, and the routes are worked out once per trip.

   ?live=0 turns it off. ?simSpeed=20 runs the clock fast, for checking. */
(function () {
  const AUS = (window.AUS = window.AUS || {});

  const AIR = {   // code, and the cities each airline flies to from Austin (a plausible few, not a timetable)
    delta: ['DL', [['ATL', 'Atlanta'], ['DTW', 'Detroit'], ['MSP', 'Minneapolis'], ['SLC', 'Salt Lake City'], ['JFK', 'New York'], ['LAX', 'Los Angeles'], ['SEA', 'Seattle'], ['BOS', 'Boston']]],
    southwest: ['WN', [['DAL', 'Dallas'], ['HOU', 'Houston'], ['DEN', 'Denver'], ['PHX', 'Phoenix'], ['LAS', 'Las Vegas'], ['BNA', 'Nashville'], ['MDW', 'Chicago'], ['BWI', 'Baltimore'], ['OAK', 'Oakland'], ['MCO', 'Orlando']]],
    american: ['AA', [['DFW', 'Dallas-Fort Worth'], ['CLT', 'Charlotte'], ['ORD', 'Chicago'], ['PHX', 'Phoenix'], ['MIA', 'Miami'], ['PHL', 'Philadelphia'], ['LAX', 'Los Angeles']]],
    united: ['UA', [['IAH', 'Houston'], ['ORD', 'Chicago'], ['DEN', 'Denver'], ['EWR', 'Newark'], ['SFO', 'San Francisco'], ['IAD', 'Washington'], ['LAX', 'Los Angeles']]],
    ba: ['BA', [['LHR', 'London']]], lufthansa: ['LH', [['FRA', 'Frankfurt']]], klm: ['KL', [['AMS', 'Amsterdam']]],
    house: ['XA', [['DEN', 'Denver'], ['ORD', 'Chicago'], ['SFO', 'San Francisco'], ['EWR', 'Newark']]],
  };
  const clock = (ms) => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  AUS.makeLive = function (ctx) {
    const { THREE, field: F, kit, aircraft } = ctx, U = AUS.util, dist = U.dist;
    const Q = new URLSearchParams(location.search), SPEED = Math.max(0.1, Number(Q.get('simSpeed')) || 1);
    const rnd = kit.rand ? kit.rand(4107) : Math.random;

    /* ---------------------------------------------------------------- the taxiway graph */
    const nodes = [], index = new Map();   // node: { p: [x, z], e: [[other, length, onRunway]] }
    const nodeAt = (p) => { const k = Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2); let i = index.get(k); if (i === undefined) { i = nodes.length; nodes.push({ p: [p[0], p[1]], e: [] }); index.set(k, i); } return i; };
    const link = (a, b, rw) => { if (a === b || nodes[a].e.some((e) => e[0] === b)) return; const l = dist(nodes[a].p, nodes[b].p); nodes[a].e.push([b, l, rw]); nodes[b].e.push([a, l, rw]); };
    const unlink = (a, b) => { nodes[a].e = nodes[a].e.filter((e) => e[0] !== b); nodes[b].e = nodes[b].e.filter((e) => e[0] !== a); };
    const addLine = (pts, rw) => { const ids = pts.map(nodeAt); for (let i = 1; i < ids.length; i++) link(ids[i - 1], ids[i], rw); return ids; };
    for (const t of F.taxiways) addLine(t.p, false);   // the map's own points: where two taxiways meet they share one, and that is what joins them
    /* the runways, north end first, with every taxiway vertex that lies on the centerline joined into them */
    const runways = F.runways.map((r) => {
      const pts = r.p[0][1] < r.p[r.p.length - 1][1] ? r.p.slice() : r.p.slice().reverse(), d = [0];
      for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + dist(pts[i], pts[i - 1]));
      return { ref: r.ref, name: r.ref.split('/').find((s) => s.startsWith('18')) || r.ref, pts, d, L: d[d.length - 1], x: pts[0][0], busy: null, lastOff: -1e9, lastOn: -1e9 };
    });
    const alongRunway = (rw, p) => { let best = 1e9, s = 0; for (let i = 1; i < rw.pts.length; i++) { const a = rw.pts[i - 1], c = rw.pts[i], dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2)), q = Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); if (q < best) { best = q; s = rw.d[i - 1] + Math.sqrt(l2) * t; } } return { off: best, s }; };
    const onRunway = (rw, s) => {   // a point on the centerline, s meters from the north end; before it, on the line of the approach
      if (s <= 0) { const a = rw.pts[0], c = rw.pts[1], l = dist(a, c); return { p: [a[0] + ((c[0] - a[0]) / l) * s, a[1] + ((c[1] - a[1]) / l) * s], dir: [(c[0] - a[0]) / l, (c[1] - a[1]) / l] }; }
      const at = U.at(rw.pts, Math.min(s, rw.L)); if (s > rw.L) { at.p = [at.p[0] + at.dir[0] * (s - rw.L), at.p[1] + at.dir[1] * (s - rw.L)]; } return at;
    };
    for (const rw of runways) {
      rw.joins = [];   // [node, s]: where a taxiway meets the centerline
      const n0 = nodes.length;
      for (let i = 0; i < n0; i++) { const a = alongRunway(rw, nodes[i].p); if (a.off < 2.5 && nodes[i].e.length) rw.joins.push([i, a.s]); }
      rw.joins.sort((a, b) => a[1] - b[1]);
    }
    /* a taxiway that ends against the side of another without sharing a point with it: split the other there */
    for (let i = 0, n0 = nodes.length; i < n0; i++) {
      if (nodes[i].e.length !== 1) continue;
      const p = nodes[i].p; let best = 4, hit = null;
      for (let a = 0; a < n0; a++) for (const [b, l] of nodes[a].e) {
        if (a >= b || a === i || b === i || l < 1) continue;
        const A = nodes[a].p, B = nodes[b].p, t = ((p[0] - A[0]) * (B[0] - A[0]) + (p[1] - A[1]) * (B[1] - A[1])) / (l * l); if (t < 0.02 || t > 0.98) continue;
        const q = Math.hypot(p[0] - A[0] - (B[0] - A[0]) * t, p[1] - A[1] - (B[1] - A[1]) * t); if (q < best) { best = q; hit = [a, b]; }
      }
      if (hit) { unlink(hit[0], hit[1]); link(hit[0], i, false); link(i, hit[1], false); }
    }
    const nearestNode = (p, max) => { let best = max || 1e9, id = -1; for (let i = 0; i < nodes.length; i++) { if (!nodes[i].e.length) continue; const q = dist(p, nodes[i].p); if (q < best) { best = q; id = i; } } return id; };
    function route(from, to) {   // the shortest way along the taxiways: a list of points, or null
      const D = new Float64Array(nodes.length).fill(Infinity), prev = new Int32Array(nodes.length).fill(-1), heap = [[0, from]]; D[from] = 0;
      while (heap.length) {
        let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i;   // a few hundred entries at most
        const [d, u] = heap.splice(m, 1)[0]; if (d > D[u]) continue; if (u === to) break;
        for (const [v, l] of nodes[u].e) { const nd = d + l; if (nd < D[v]) { D[v] = nd; prev[v] = u; heap.push([nd, v]); } }
      }
      if (!isFinite(D[to])) return null;
      const out = []; for (let u = to; u !== -1; u = prev[u]) out.push(nodes[u].p); return out.reverse();
    }
    const tidy = (pts) => pts.filter((p, i) => !i || dist(p, pts[i - 1]) > 0.5);
    const makePath = (pts, radius) => { const p = tidy(U.fillet(tidy(pts), radius || 30, 3)), d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + dist(p[i], p[i - 1])); return { p, d, L: d[d.length - 1], i: 1 }; };
    const along = (path, s) => {   // position and direction s meters along a path (the search carries on from last time)
      s = Math.max(0, Math.min(path.L, s)); let i = path.i; while (i > 1 && path.d[i - 1] > s) i--; while (i < path.p.length - 1 && path.d[i] < s) i++; path.i = i;
      const a = path.p[i - 1], c = path.p[i], l = path.d[i] - path.d[i - 1] || 1, t = (s - path.d[i - 1]) / l;
      return { p: [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], dir: [(c[0] - a[0]) / l, (c[1] - a[1]) / l] };
    };

    /* ---------------------------------------------------------------- the airframes: every aircraft at a gate */
    const TD = 380, GLIDE = Math.tan((3 * Math.PI) / 180), FINAL = 6500, VAPP = 72, VTAXI = 8.5, VPUSH = 1.3;   // pushback is at a walking pace
    const frames = [];
    let now = 0;   // seconds of simulated time since the page opened
    for (const a of aircraft) {
      const p = a.parked; if (!p || !p.gate || !AIR[a.livery]) continue;
      const rw = runways.slice().sort((r1, r2) => Math.abs(r1.x - (p.pos[0] < -330 ? -1600 : 450)) - Math.abs(r2.x - (p.pos[0] < -330 ? -1600 : 450)))[0];
      /* Where a pushback ends: on the centerline of the taxilane behind the stand, the aircraft turned to point along it.
         That line is found by going straight back from the parked aircraft until a taxiway is crossed: 62 to 117 m at
         these gates. (It was a fixed 78 m for every gate, which stopped some aircraft short of their taxilane and sent
         others through it.) lane: the taxilane's direction there. */
      const origin = [p.pos[0], p.pos[2]]; let back = null, lane = null;
      for (let d = 15; d < 220 && !back; d += 1) {
        const q = [origin[0] - p.dir[0] * d, origin[1] - p.dir[1] * d];
        for (const t of F.taxiways) { for (let i = 1; i < t.p.length; i++) {
          if (U.segDist(q, t.p[i - 1], t.p[i]) >= 1.1) continue;
          const l = dist(t.p[i - 1], t.p[i]) || 1, dir = [(t.p[i][0] - t.p[i - 1][0]) / l, (t.p[i][1] - t.p[i - 1][1]) / l];
          if (Math.abs(dir[0] * p.dir[0] + dir[1] * p.dir[1]) > 0.6) continue;   // a line that runs the way the aircraft points is its own lead-in, not the taxilane across its tail
          back = q; lane = { dir, line: t.p, i }; break;
        } if (back) break; }
      }
      if (!back) back = [origin[0] - p.dir[0] * 80, origin[1] - p.dir[1] * 80];
      const attach = nearestNode(back, 400);
      if (attach < 0) continue;
      const f = { a, p, rw, origin, back, lane, attach, state: 'gate', t: 0, s: 0, v: 0, path: null, alt: 0, pitch: 0, wait: 0, ghost: 0, pos: origin.slice(), dir: p.dir.slice(), flight: null, next: null, hidden: false, moving: false };
      a.live = f;
      frames.push(f);
    }
    const pick = (list) => list[Math.floor(rnd() * list.length)];
    const newFlight = (f, arriving) => { const [code, cities] = AIR[f.a.livery], c = pick(cities); return { ident: code + ' ' + (100 + Math.floor(rnd() * 2800)), code, city: c[1], iata: c[0], arriving }; };
    /* the opening: a few aircraft already on their way, so there is something to watch at once */
    const order = frames.slice().sort(() => rnd() - 0.5);
    order.forEach((f, k) => {
      f.flight = newFlight(f, true); f.next = newFlight(f, false);
      if (k < 2) { f.state = 'away'; f.t = k === 0 ? -55 : 70; }                                   // one on final as the page opens, one soon after
      else if (k < 7) { f.state = 'away'; f.t = 200 + (k - 2) * 260 + rnd() * 120; }               // gates standing empty, their aircraft due in
      else if (k < 10) { f.t = [10, 80, 170][k - 7]; }                                             // three about to push back
      else f.t = 240 + rnd() * 3600;                                                               // the rest leave over the next hour
      if (f.state === 'away') hide(f, true);
    });

    function hide(f, on) { f.hidden = on; f.a.group.visible = !on; }
    function place(f) {
      const g = f.a.group, spec = f.a.spec;
      g.position.set(f.pos[0], -spec.ground + f.alt, f.pos[1]); g.rotation.set(0, -Math.atan2(f.dir[1], f.dir[0]), f.pitch);
    }
    /* is another aircraft on the ground within r meters of p? */
    const nearest = (f, p, r) => frames.find((o) => o !== f && !o.hidden && o.alt < 1 && o.state !== 'gate' && dist(o.pos, p) < r);
    const near = (f, p, r) => !!nearest(f, p, r);
    const runwayFree = (rw, f) => (!rw.busy || rw.busy === f);
    const joinFor = (rw, minS, f, toGate) => {   // the first taxiway off (or on to) the runway beyond minS that has a way to the gate
      for (const [n, s] of rw.joins) { if (s < minS) continue; const r = toGate ? route(n, f.attach) : route(f.attach, n); if (r && r.length > 1) return { n, s, r }; }
      return null;
    };

    /* What happens, as it happens, for the activity feed (ui.js): a pushback, a takeoff, a touchdown, an arrival at a
       gate. major: worth a notification. The newest sixty are kept. */
    const events = [], heard = [];
    const say = (f, kind, text, major) => {
      const fl = f.flight || {}, e = { at: Date.now(), kind, text, major: !!major, frame: f, gate: f.p.gate, line: fl.ident ? `${fl.ident} ${fl.arriving ? 'from' : 'to'} ${fl.city}` : '' };
      events.unshift(e); if (events.length > 60) events.pop();
      for (const fn of heard) { try { fn(e); } catch (err) { /* a listener must not stop the aircraft */ } }
    };
    const STEP = {
      gate(f) {
        if (now < f.t) return;
        if (near(f, f.back, 110)) return;                                     // someone is passing behind: wait
        // out: push back in a curve that leaves the nose pointing the way it will taxi, then to the runway's north end
        const j = joinFor(f.rw, 0, f, false); if (!j || j.s > 900) { f.t = now + 600; return; }
        // the way it will taxi: toward the first point of its route that is clear of the pushback, along the taxilane
        const k = Math.max(0, j.r.findIndex((q) => dist(q, f.back) > 30)), first = j.r[k], l = dist(f.back, first) || 1;
        let td = [(first[0] - f.back[0]) / l, (first[1] - f.back[1]) / l];
        j.r = j.r.slice(k);                                                   // the route's points behind it are not gone back for
        // straight back toward the taxilane, the tail swinging round onto it, to a stop on its centerline pointing the way out.
        // The stopping place is 38 m along the taxilane itself, round whatever bend it has, the opposite way to the way out
        let end = [f.back[0] - td[0] * 38, f.back[1] - td[1] * 38];
        if (f.lane) {
          const sg = td[0] * f.lane.dir[0] + td[1] * f.lane.dir[1] >= 0 ? -1 : 1, line = f.lane.line; let cur = f.back, left = 38;
          for (let n = sg > 0 ? f.lane.i : f.lane.i - 1; n >= 0 && n < line.length && left > 0; n += sg) { const nx = line[n], l2 = dist(cur, nx); if (l2 >= left) { cur = [cur[0] + ((nx[0] - cur[0]) * left) / l2, cur[1] + ((nx[1] - cur[1]) * left) / l2]; left = 0; } else { left -= l2; cur = nx; } }
          // where that taxilane's own line stops short (it ends at a junction), carry on along whichever taxiway leads on
          let hd = [-td[0], -td[1]], at = left > 0 ? nearestNode(cur, 4) : -1;
          while (left > 0 && at >= 0) {
            let best = -1, bd = 0.35; for (const [v] of nodes[at].e) { const q = nodes[v].p, l3 = dist(cur, q) || 1, dt = ((q[0] - cur[0]) * hd[0] + (q[1] - cur[1]) * hd[1]) / l3; if (l3 > 0.5 && dt > bd) { bd = dt; best = v; } }
            if (best < 0) break;
            const q = nodes[best].p, l3 = dist(cur, q); hd = [(q[0] - cur[0]) / l3, (q[1] - cur[1]) / l3];
            if (l3 >= left) { cur = [cur[0] + hd[0] * left, cur[1] + hd[1] * left]; left = 0; } else { left -= l3; cur = q; at = best; }
          }
          if (dist(cur, f.back) > 12) end = cur;
          // a taxilane that simply stops (the one behind gates 25 and 27 does): the tail swings round only as far as the paving goes
          else for (const d2 of [38, 30, 24, 18, 14]) { end = [f.back[0] - td[0] * d2, f.back[1] - td[1] * d2]; if (F.aprons.some((ap) => U.inside(end, ap.p))) break; }
        }
        f.push = makePath([f.origin, f.back, end], 26);
        const up = onRunway(f.rw, j.s + 75).p;
        f.out = makePath([end, f.back].concat(j.r, [up]), 30); f.join = j;
        f.flight = f.next; f.next = null; f.outAt = Date.now();
        f.state = 'push'; f.s = 0; f.v = 0;
        say(f, 'push', `Pushed back from gate ${f.p.gate}`, true);
      },
      push(f, dt) {
        f.v = Math.min(VPUSH, f.v + 0.4 * dt); f.s += f.v * dt;
        steer(f, f.push, f.s, dt, true);   // tail first
        if (f.s >= f.push.L) { f.state = 'pause'; f.t = now + 45; f.v = 0; }   // brakes set, the tug unhooked and driven clear
      },
      pause(f) { if (now >= f.t) { f.state = 'taxiOut'; f.s = 0; f.path = f.out; say(f, 'taxi', `Taxiing to ${RW(f)}`); } },
      taxiOut(f, dt) {
        const holdAt = f.path.L - 75 - 85;   // short of the runway's edge
        let target = VTAXI;
        if (!f.cleared) {
          if (f.s >= holdAt - 1) {
            target = 0;
            const arriving = frames.some((o) => o.rw === f.rw && o.state === 'approach' && (TD - o.s) / VAPP < 110);
            if (f.v < 0.05 && runwayFree(f.rw) && !arriving && now - f.rw.lastOff > 70) { f.cleared = true; f.rw.busy = f; }
          } else if (holdAt - f.s < 40) target = Math.max(1.5, VTAXI * (holdAt - f.s) / 40);
        }
        drive(f, dt, target);
        if (f.s >= f.path.L - 0.5) { f.state = 'lineup'; f.t = now + 12; f.v = 0; f.rs = f.join.s + 75; }
      },
      lineup(f) { if (now >= f.t) f.state = 'roll'; },
      roll(f, dt) {
        f.v = Math.min(88, f.v + 2.3 * dt); f.rs += f.v * dt;
        const q = onRunway(f.rw, f.rs); f.pos = q.p; f.dir = q.dir;
        if (f.v > 76) { f.pitch = Math.min(0.17, f.pitch + 0.06 * dt); f.alt += f.v * Math.sin(Math.max(0, f.pitch - 0.035)) * dt; }
        if (f.alt > 1 && !f.up) { f.up = true; say(f, 'takeoff', `Took off from ${RW(f)}`, true); }
        if (f.alt > 60 && f.rw.busy === f) { f.rw.busy = null; f.rw.lastOff = now; }
        if (f.alt > 520 || f.rs > f.rw.L + 5200) {   // gone: away for a while, then back as another flight
          if (f.rw.busy === f) { f.rw.busy = null; f.rw.lastOff = now; }
          hide(f, true); f.state = 'away'; f.t = now + 420 + rnd() * 900; f.alt = 0; f.pitch = 0; f.cleared = false; f.up = false;
          f.flight = newFlight(f, true); f.next = newFlight(f, false);
        }
      },
      away(f) {
        if (now < f.t) return;
        if (now - f.rw.lastOn < 115) return;                                   // spacing behind the arrival ahead
        f.rw.lastOn = now; f.state = 'approach'; f.s = f.t < 0 ? TD - FINAL * 0.42 : TD - FINAL; f.v = VAPP; hide(f, false);
        say(f, 'approach', `On approach to ${RW(f)}`);
      },
      approach(f, dt) {
        f.s += f.v * dt;
        const q = onRunway(f.rw, f.s); f.pos = q.p; f.dir = q.dir;
        f.alt = Math.max(0, (TD - f.s) * GLIDE); f.pitch = f.alt < 12 ? 0.07 * (1 - f.alt / 12) + 0.02 : 0.02;
        if (f.s > -300 && !f.rw.busy) f.rw.busy = f;
        if (f.s >= TD) {
          f.alt = 0; f.state = 'rollout'; f.rw.busy = f; f.onAt = Date.now();
          say(f, 'touchdown', `Touched down on ${RW(f)}`, true);
          f.exit = joinFor(f.rw, TD + 1150, f, true) || joinFor(f.rw, TD + 300, f, true);
          if (f.exit) { let r = f.exit.r; while (r.length > 2 && dist(r[r.length - 1], f.back) < 30) r = r.slice(0, -1);   // comes along the taxilane to the point behind its stand, and turns in
            f.path = makePath([onRunway(f.rw, f.exit.s - 70).p].concat(r, [f.back, f.origin]), 30); }
        }
      },
      rollout(f, dt) {
        const stopAt = f.exit ? f.exit.s - 70 : f.rw.L - 200, left = stopAt - f.s;
        f.pitch = Math.max(0, f.pitch - 0.05 * dt);
        const want = Math.max(VTAXI, Math.sqrt(Math.max(0, VTAXI * VTAXI + 2 * 1.5 * left)));   // the speed from which it can still slow to a taxi by the turn-off
        f.v = Math.max(want < f.v ? Math.max(want, f.v - 2.2 * dt) : f.v, VTAXI); f.s += f.v * dt;
        const q = onRunway(f.rw, f.s); f.pos = q.p; f.dir = q.dir;
        if (left <= 0) { if (!f.exit) { hide(f, true); f.state = 'away'; f.t = now + 600; f.rw.busy = null; return; } f.state = 'taxiIn'; f.s = 0; f.v = VTAXI; }
      },
      taxiIn(f, dt) {
        if (f.rw.busy === f && f.s > 150) f.rw.busy = null;                    // clear of the runway
        const left = f.path.L - f.s;
        drive(f, dt, left < 45 ? Math.max(0.8, VTAXI * left / 45) : VTAXI);
        if (left <= 0.3) {   // in: at the gate until its next flight leaves
          f.pos = f.origin.slice(); f.dir = f.p.dir.slice(); f.v = 0; f.inAt = Date.now();
          f.state = 'gate'; f.t = now + 1500 + rnd() * 2400; f.departs = Date.now() + ((f.t - now) * 1000) / SPEED;
          say(f, 'gate', `Arrived at gate ${f.p.gate}`, true);
        }
      },
    };
    /* Heading on the ground. An aircraft does not point along the piece of path under it: that changed in steps, and at a
       corner the map draws sharp it jolted. It points along a chord of the path, from 13 m behind to 13 m ahead (about
       the distance between its nose and main wheels), and turns toward that no faster than a real one swings. */
    function steer(f, path, s, dt, back) {
      const a = along(path, s + 13).p, b = along(path, s - 13).p, q = along(path, s);
      let tx = a[0] - b[0], tz = a[1] - b[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; if (back) { tx = -tx; tz = -tz; }
      const h0 = Math.atan2(f.dir[1], f.dir[0]); let d = Math.atan2(tz, tx) - h0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      const max = (back ? 0.16 : 0.42) * dt, h = h0 + Math.max(-max, Math.min(max, d));
      f.pos = q.p; f.dir = [Math.cos(h), Math.sin(h)];
    }
    /* how sharply the path turns over the next stretch, in radians: taxiing slows for a turn */
    function bend(path, s) {
      const a = along(path, s - 6).p, b = along(path, s + 16).p, c = along(path, s + 38).p;
      let d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      return Math.abs(d);
    }
    /* taxi: toward the target speed, stopping for an aircraft ahead. Two that block each other give way after a while. */
    function drive(f, dt, target) {
      const a1 = along(f.path, f.s + 45).p, a2 = along(f.path, f.s + 85).p, i = f.path.i;
      const o = f.ghost > 0 ? null : nearest(f, a1, 38) || nearest(f, a2, 38); f.path.i = i;
      // behind one going the same way it simply queues; only two that face each other give way after a while
      if (o) { target = 0; if (o.dir[0] * f.dir[0] + o.dir[1] * f.dir[1] < 0) { f.wait += dt; if (f.wait > 28) { f.ghost = 22; f.wait = 0; } } else f.wait = 0; } else { f.wait = 0; f.ghost = Math.max(0, f.ghost - dt); }
      const turn = bend(f.path, f.s); if (turn > 0.3) target = Math.min(target, turn > 0.8 ? 4 : 5.5);   // slower through a turn
      f.v = target > f.v ? Math.min(target, f.v + 0.9 * dt) : Math.max(target, f.v - 1.8 * dt);
      f.s = Math.min(f.path.L, f.s + f.v * dt);
      steer(f, f.path, f.s, dt);
    }

    /* ---------------------------------------------------------------- what a card says */
    const RW = (f) => 'runway ' + f.rw.name;
    function describe(f) {
      const fl = f.flight, g = 'gate ' + f.p.gate;
      switch (f.state) {
        case 'gate': return fl && fl.arriving && f.inAt ? { line: `${fl.ident} from ${fl.city}`, status: `At ${g} since ${clock(f.inAt)}`, more: f.next ? `Leaves as ${f.next.ident} to ${f.next.city} about ${clock(f.departs)}` : '' }
          : { line: f.next ? `${f.next.ident} to ${f.next.city}` : '', status: `At ${g}`, more: f.next ? `Leaves about ${clock(Date.now() + (Math.max(0, f.t - now) * 1000) / SPEED)}` : '' };
        case 'push': case 'pause': return { line: `${fl.ident} to ${fl.city}`, status: `Pushing back from ${g}`, more: `Left the gate at ${clock(f.outAt)}` };
        case 'taxiOut': return { line: `${fl.ident} to ${fl.city}`, status: f.v < 0.1 && f.s > f.path.L - 200 ? `Holding short of ${RW(f)}` : `Taxiing to ${RW(f)}`, more: `Left the gate at ${clock(f.outAt)}` };
        case 'lineup': return { line: `${fl.ident} to ${fl.city}`, status: `Lined up on ${RW(f)}`, more: `Left the gate at ${clock(f.outAt)}` };
        case 'roll': return { line: `${fl.ident} to ${fl.city}`, status: f.alt > 1 ? `Airborne off ${RW(f)}` : `Taking off on ${RW(f)}`, more: `Left the gate at ${clock(f.outAt)}` };
        case 'approach': return { line: `${fl.ident} from ${fl.city}`, status: `On approach to ${RW(f)}`, more: `For ${g}` };
        case 'rollout': return { line: `${fl.ident} from ${fl.city}`, status: `Touched down on ${RW(f)}`, more: `For ${g}` };
        case 'taxiIn': return { line: `${fl.ident} from ${fl.city}`, status: `Taxiing to ${g}`, more: `Touched down at ${clock(f.onAt)}` };
        default: return { line: fl ? `${fl.ident} from ${fl.city}` : '', status: 'Not here yet', more: `Due at ${g}` };
      }
    }

    function update(dt) {
      dt = Math.min(dt, 0.25) * SPEED; now += dt;
      for (let k = 0, n = SPEED > 4 ? Math.ceil(SPEED / 4) : 1; k < n; k++) {   // run fast in several small steps, so nothing overshoots
        const h = dt / n;
        for (const f of frames) { STEP[f.state](f, h); f.moving = f.state !== 'gate' && f.state !== 'away'; if (f.moving) place(f); else if (f.state === 'gate' && f.placed !== f.state) place(f); f.placed = f.state; }
      }
    }
    /* is an aircraft on the move within r meters of here (measured from its nose to its tail)? The ground vehicles ask,
       and wait for it to pass (vehicles.js). An aircraft parked at its gate does not count: they work round those. */
    AUS.aircraftNear = (x, z, r) => {
      for (const f of frames) { if (!f.moving || f.alt > 6) continue; const h = f.a.dims.length / 2; if (Math.hypot(f.pos[0] - x, f.pos[1] - z) < r + h) return true; }
      return false;
    };
    update(0);
    return {
      update, frames, describe, events, onEvent: (fn) => heard.push(fn),
      /** the next departure from a gate: { frame, at (the visitor's clock, ms) }, for when nothing is moving */
      nextOut: () => { let best = null; for (const f of frames) if (f.state === 'gate' && f.next && (!best || f.t < best.t)) best = f; return best ? { frame: best, at: Date.now() + (Math.max(0, best.t - now) * 1000) / SPEED } : null; },
      stats: () => ({ airframes: frames.length, nodes: nodes.length, joins: runways.map((r) => r.joins.length), states: frames.reduce((o, f) => { o[f.state] = (o[f.state] || 0) + 1; return o; }, {}), now: Math.round(now) }),
    };
  };
})();
