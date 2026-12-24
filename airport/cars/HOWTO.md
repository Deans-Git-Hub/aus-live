# How to make a car

The airport holds about 14,000 cars: in the garages and lots, on the roads, at the curb. Each kind of car is one
design, one file in this folder, drawn twice: up close in detail, and from far away in about a hundred triangles.
The method is the aircraft's (see `plane/HOWTO.md`): **measure, do not remember.** Every height and length comes
from a published dimension or a photograph, and the render is laid over the photograph to check it.

## What you write

Only your own design file, `airport/cars/<id>.js`, for the ids you were given. Scratch scripts and renders go in
`airport/tools-cars-<id>/`, and downloaded photographs in `airport/ref/cars/`. Git ignores both. Do not edit
`carkit.js`, `list.js`, `index.html` or anyone else's design, and do not use git: the person who handed you the work
commits it. If the kit lacks something, write a helper inside your own file and say so in your report.

A design registers itself:

```js
(function () {
  const AUS = (window.AUS = window.AUS || {});
  AUS.carDesigns['sedan-mid'] = {
    name: 'Midsize sedan',          // what the interface calls it; never a brand or model name
    class: 'sedan',                 // sedan, crossover, suv, minivan, pickup, van, bus
    dims: { L: 4.885, W: 1.84, H: 1.445, wheelbase: 2.825, track: 1.59, tire: 0.69, ground: 0.14 },   // meters
    paints: null,                   // optional: [[hex, share], ...] if this class differs from the fleet mix
    build(b) { ... },               // up close
    low(b) { ... },                 // far away
    sources: 'Toyota Camry 2018 to 2024: dimensions from ...; side profile from Wikimedia Commons "..." (...)',
  };
})();
```

`cars/_example.js` is a complete small design to read first. It is round numbers, not measured: yours must be
better than it.

## Axes and budgets

- Meters. **+x forward, +y up, +z to the car's right.** The origin is on the ground under the middle of the car's
  length, centered across it, so the car runs from x = -L/2 to +L/2.
- `build(b)`: up to **2,000 triangles**; 1,000 to 1,600 is the right range for a car, more for a bus.
- `low(b)`: up to **150 triangles**. The same outline, glass line and wheel positions, so a car does not change
  shape when it switches. Typically two prisms (body and glasshouse) and four wheels. In `low`, `b.carWheel` draws
  only the wheel's outer face (four triangles): fourteen thousand of these are on screen, and drum wheels were two
  thirds of their triangles.
- The viewer prints both counts. Triangles are the cost: thousands of these are on screen at once.

## The builder

`b` is the vehicles piece's builder plus three car tools. Colors are hex strings; leave them white
(`'#ffffff'`) on paint so the car's own color shows true.

| Call | What it makes |
| --- | --- |
| `b.shell(rings, { sides, tile, caps, capTile, color })` | A rounded body lofted through cross-sections, rear to front. Ring: `{ x, y0, y1, w, wt, e, yw }`: bottom and top heights, half width at the widest point `yw`, half width at the top `wt` (the tumblehome), squareness `e` (2 is an ellipse, 4 to 6 a car). `tile(xMid, yMid, side, i, k)` picks each face's tile: `i` is the ring gap, `k` counts up the half section from the bottom center (0) to the top center (`sides`). A ring with `y1 <= y0` closes to a line: that is how a windshield or a rear window is made. Smooth normals |
| `b.carWheel(x, z, r, w, rim, sides)` | A wheel at axle x, its outer face at z (positive is the right side). Rims: `rim5` silver alloy, `rimB` dark alloy, `rimS` plain wheel cover, `rimT` truck |
| `b.wheelWell(x, ra, zo, depth)` | The dark liner in a wheel arch, both sides, so the arch does not show daylight |
| `b.shellPatch(rings, sides, x0, x1, k0, k1, tile, side, o)` | A tile laid on a shell's curved surface between stations x0..x1 and section indices k0..k1, on side +1 or -1: headlights and tail lights that sit flush and wrap the corners, door seams (a thin strip of `under`), trim bands. Pass the same rings and sides the shell was built with |
| `b.mirror(x, y, zBody, side, o)` | A shaped door mirror on a stalk, its glass facing back. `zBody` is the body's half width there |
| `b.roofRail(rings, sides, x0, x1, k, side, o)` | A roof rail that follows the roof from station x0 to x1 along section index k (the roof's shoulder is about `sides - 1.5`), on a foot at each end. Every point is measured from the roof under it, so it cannot float. Pass the glasshouse shell's rings and sides |
| `b.roofLip(rings, sides, x, len, k, o)` | A roof spoiler: the roof carried on past station x by `len` meters to the rear, across the top from index k on one side to k on the other. It starts on the roof's own surface |
| `AUS.carKit.surface(rings, sides, x, k)` | The point [x, y, z] on a shell's right side at station x and section index k: where anything else you add should start |
| `AUS.carKit.halfWidth(rings, x, y)` | The shell's half width at station x and height y: where a door handle, a mirror or a decal meets the body |
| `b.prism(outline, z0, z1, color, tile, segs, caps)` | A side outline pushed across: good for bumpers, a pickup's bed, the low version. `segs` has one entry per edge of the outline: `[tile]` to set that face's tile, nothing for the default, and `null` to leave the face out (a body given `null` faces is open: you can see into it) |
| `b.box(cx, cy, cz, sx, sy, sz, color, tile, faces)` | A box by center and size; `faces` overrides or drops faces (`f b t u r l`) |
| `b.quad(p0, p1, p2, p3, tile, color)` | Four corners, counterclockwise seen from outside |
| `b.decal(tile, x, y, z, w, h, face)`, `b.both(...)` | A flat patch just off a surface: lights, grilles, plates, lettering. `both` does the right and left sides |
| `b.cyl`, `b.lathe`, `b.tube`, `b.at(x, y, z, ry, rz, rx, fn)` | Cylinders, turned shapes, bars, and a moved and turned frame for anything inside `fn` |

The **body's bottom edge makes the wheel arches**: let `y0` rise over each wheel and come down again, with about
seven rings across each arch (see the example). Keep `yw` above `y0` there.

Tiles (`carkit.js` draws them): `paint`, `paintLow` (paint with road grime, for the lower doors), `paintTwo` (a
second color, for bands and two-tone roofs), `glass`, `glassF` (the windshield), `glassRoof` (a tinted glass roof,
nearly black), `trim` (black plastic), `chrome`,
`under`, `tread`, `rim5 rimB rimS rimT`, `head`, `tail`, `amber`, `drl`, `grille`, `grilleBar`, `plate`, `bed`, `seat`,
and the liveries `tTaxi`, `tShuttle`, `tHotel`, `tRental`. Only the three paint tiles take the car's color; glass,
lights, tires and trim keep theirs. A shell lays each glass tile once over all its faces of that tile, dark at the sill
and light at the top, so a window or a glass roof is one smooth picture however many faces it has.

## The method

1. **Pick the reference car**, the best seller of its class, given in your brief. Find its published dimensions:
   length, width without mirrors, height, wheelbase, track, tire size (235/45R18 is a 0.69 m tire), ground clearance.
   The manufacturer's specification page or the article's infobox; write down where each came from.
2. **Find a side-on photograph** on Wikimedia Commons (search by category: `Category:Toyota Camry (XV70)` and so on;
   Commons' search endpoint is often too busy). As near square to the side as you can find, the whole car in frame.
   Download it to `airport/ref/cars/`. A front or rear view too, for the width at each height.
3. **Measure it.** The two wheel centers give the scale: pixels between them divided by the wheelbase. Then read off,
   in meters from the car's middle: the bottom edge and the arches, the bumpers, the hood line, the beltline, the
   roofline, the windshield and rear window, the pillars, where the lights are. From the front view, the half width
   at the shoulder, at the beltline and at the roof. Tumblehome is what makes it look like a car.
4. **Build it** with `shell` for the body and the glasshouse, and decals and boxes for the rest: lights, grille,
   mirrors, door handles, the plate, black trim. No logos, badges or brand lettering anywhere.
5. **Check it against the photograph** and fix what differs, until the outline is within a few centimeters:

```
node tools/shoot.js airport/cars/index.html airport/tools-cars-<id>/shots side "id=<id>&view=side&grid=1&ref=../ref/cars/<photo>.jpg&refScale=<px per m>&refX=<px>&refY=<px>&refAt=<x>,<y>&refAlpha=0.5" 1400 800
```

   `refX, refY` is a point on the photograph (the front wheel's center is easiest) and `refAt` the same point on
   the car in meters; `refFlip=1` if the photograph shows the car facing left. `view=front` does the same with a front
   photograph (`refAt` is then z, y). Then look at it whole: `view=three` and `view=rear3`, in a dark and a light
   paint (`&color=%231c1d20`, `&color=%23e9e9e6`). Do the low version the same way with `&lod=1`. Look from behind and
   from above as well as from the front: a roof rail standing past the edge of the roof, a spoiler hanging in the air
   and a rear window that bulges are all invisible from the front three-quarter view.
6. **Read the pictures yourself** (open the PNGs). A check you did not look at is not a check.

## Report back

What you measured and where it came from, the triangle counts of both versions, the paths of your final side,
front and three-quarter renders, and anything the kit could not do. Keep the report short.
