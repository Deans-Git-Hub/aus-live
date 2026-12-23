# How to build a piece of the airport

This folder is one slice of Austin-Bergstrom airport, built in code: the east end of the terminal, its apron, and
the north end of runway 18L. The scene shell, the aircraft and the shared kit exist. Each remaining part is a
PIECE: one file in `pieces/` that adds its meshes to the scene. You are building one piece.

## The bar

Look at [Bike Around NYC](https://bikearoundnyc.com/) and the pictures in
[this write-up of it](https://tympanus.net/codrops/discover/ride-a-bike-through-new-york/). It is a browser game
that models Manhattan from public data, and it is the fidelity this project aims for: every surface textured, real layout, real proportions,
detail that holds up at street level (cracked asphalt, railings, rooftop equipment), nothing that reads as a
diagram, a toy or a flat photo with boxes on it. The aircraft in `../plane/` already meet it; open
`../plane/views/all-together.png` to see them.

Two earlier attempts at this airport were rejected for being diagrams. The lesson from the aircraft work is the
method below: measure the real thing, build it, lay the render over the photograph, fix what differs. Do not build
from memory.

## Read first

1. The comment at the top of `kit.js`: coordinates, layers, every helper, and what `ctx` gives a piece.
2. `index.html`, to see how pieces are loaded and the camera views that exist.
3. `ref/aerial.jpg`: fetch it first with `python3 airport/tools/fetch-aerial.py` from the repository root (it is
   not in the repository; see `docs/SOURCES.md`). It is a straight-down aerial photograph of the whole slice, 3584 by 2560 pixels at about 0.258 m
   per pixel. `ref/aerial-small.jpg` is a quick overview. `ref/shell-over-aerial.png` shows the parked aircraft
   laid over the photo, which is how the coordinates were checked.

## Where truth comes from

- **The aerial photograph** is the ground truth for where things are and how big. `kit.fromAerial(px, py)` turns a
  pixel into `[x, z]` meters; `kit.toAerial(x, z)` goes back. Crop and enlarge what you are measuring:
  `ffmpeg -v error -y -i ref/aerial.jpg -vf "crop=W:H:X:Y,scale=3*W:-1" out.png`
  Note the photo was taken around midday on another day: its shadows, parked aircraft and vehicles are not the
  scene's. Use it for layout, not for lighting.
- **`data.js`** (`AUS.data`, also `ctx.data`) is OpenStreetMap geometry already in meters: `terminal` outline,
  `buildings`, `aprons`, `runways`, `taxiways` (centerlines with refs and widths), `holds`, `gates`, `bridges`,
  `stands`, `roads`, `fences`, `grass`, `parking`, `water`. It is good for centerlines and outlines and has no
  heights or detail. Where it disagrees with the photograph, the photograph wins. `ref/slice.json` is the raw pull
  if you need a tag that was not carried over.
- **Photographs from the ground** for anything vertical: Wikimedia Commons, by category (start at
  "Category:Austin–Bergstrom International Airport" and its subcategories; for generic equipment use categories
  such as "Category:Jet bridges" or "Category:Baggage tractors"). The search endpoint is often too busy; category
  listings work:
  ```
  curl -s -A "airport-model-reference/0.1" -G "https://commons.wikimedia.org/w/api.php" \
    --data-urlencode "action=query" --data-urlencode "generator=categorymembers" \
    --data-urlencode "gcmtitle=Category:Jet bridges" --data-urlencode "gcmtype=file|subcat" \
    --data-urlencode "gcmlimit=40" --data-urlencode "prop=imageinfo" --data-urlencode "iiprop=url|size" \
    --data-urlencode "format=json"
  ```
  Download with `https://commons.wikimedia.org/wiki/Special:FilePath/<url-encoded name>?width=1600`. Use a generic
  User-Agent and send no personal details. Look at each picture (the Read tool shows images) before relying on it.
- **Published standards and dimensions** by web search, for anything with a standard: FAA advisory circulars for
  markings (150/5340-1), signs (150/5340-18) and lighting (150/5340-30), manufacturer sheets for equipment.
  Say in your report which figures came from a source and which you assumed.

## The contract

- Write ONLY `pieces/<your piece>.js`, your reference folder `ref/<your piece>/`, and helper scripts in
  `tools-<your piece>/`. Never run anything from a reference folder. Do NOT edit `kit.js`, `index.html`, `data.js`,
  another piece, or anything in `../plane/`. Other people are building the other pieces in this folder right now.
- Your file registers one object: `AUS.pieces.<name> = { label, build(ctx) }`. Add everything to `ctx.group`.
  Return `{ update(dt, time) }` only if something moves or blinks.
- Units are meters. +x east, +z south, +y up, ground at y = 0. See `kit.js`.
- Flat things on the ground go on a kit layer (`kit.flat`, `kit.ribbon`, `kit.surface`, `kit.groundText`). Do not
  hand-place flat geometry at y = 0: it will flicker against someone else's.
- Everything is made in code. No model files, no image files, no network requests at run time. Textures are
  painted with `kit.canvasTexture` (2048 pixels a side at most; reuse them).
- Keep it fast. A piece should stay under roughly 150 draw calls and 400,000 triangles. Merge geometry that shares
  a material, use `kit.instances` for anything repeated (lights, cones, fence posts, cars), share materials.
  The tester prints draw calls and triangles for the whole scene.
- The scene is lit for golden hour, with a low sun in the west-southwest (`ctx.sun`). Lights that would be on at
  dusk may glow gently. Do not add lights of your own that cast shadows.
- Things cast and receive shadows (`kit.mesh` sets both). Flat ground only receives.
- Aircraft are already placed by the shell (`ctx.park`, `ctx.gates`, `AUS.plan`, `AUS.moving`). Do not move them.
- Words in comments and labels: US English, no em dashes, and avoid "landing", "landed" and "lands" (say arrival,
  touchdown, wheels, gear).

## Who builds what

So that nothing is built twice or left out:

| Piece | Owns |
| --- | --- |
| `ground` | Every ground surface and its texture: grass, apron concrete with its slab joints, taxiway and runway pavement, shoulders, the blast pad, the de-icing pads, service roads, public roads and parking lots as surfaces. Stains, tire marks, patches. No paint, nothing standing. |
| `runway` | Everything painted on and lit along runway 18L/36R and its blast pad inside the slice: threshold, numbers, centerline, aiming point, touchdown zone, side stripes, blast pad chevrons; edge, threshold and end lights; approach lights; the PAPI; the runway's own signs. |
| `markings` | All other paint and airfield furniture: taxiway centerlines and edges, holding position bars, apron taxilane lines, each stand's lead-in line, stop bar and number, equipment and service road lines, de-icing pad markings; taxiway edge lights and taxiway signs. |
| `terminal` | The terminal building inside the slice: walls, glass, roof, roof equipment, the doors the jet bridges leave from. Stop cleanly at the slice's west edge (x = -300). |
| `bridges` | A jet bridge at every gate in `ctx.gates` that has one: docked to the aircraft's forward left door when a gate is occupied (`gate.parked.door`), parked clear when it is empty. |
| `vehicles` | Ground equipment and vehicles: tugs, baggage carts, belt loaders, fuel and catering trucks, power units, cones and chocks at occupied stands; vehicles on the service road. |
| `context` | Everything else that stands: the other buildings in the slice, apron light masts, fences, trees, cars in the parking lots, road furniture, the windsock. |

If you need something another piece owns (the height of the terminal's bridge door, say), choose a sensible value,
state it in your report, and do not build the other piece's part.

## Checking your work

From this folder, after `npm install` in the repository root:

```
tools/shoot.sh tag=<piece> only=<piece> overview apron top          # your piece alone, with aircraft
tools/shoot.sh tag=<piece> only=<piece>,ground gate ramp            # with another piece, if it exists yet
tools/shoot.sh tag=<piece> only=<piece> aircraft=0 ortho            # straight down, framed exactly as the aerial
tools/shoot.sh tag=<piece> only=<piece> pos=60,3,20 at=-30,4,-30 custom   # a camera of your own
```

Views: `overview apron gate ramp taxi runway top bridge north low`, `custom`, and `ortho`. Pictures go to
`shots/<tag>-<view>.png`, and each run prints which pieces built, draw calls, triangles, and "no page errors" or
the errors. `ortho` is 1792 by 1280, exactly half the aerial's size, so you can lay it over the photograph:

```
ffmpeg -v error -y -i ref/aerial.jpg -i shots/<tag>-ortho.png \
  -filter_complex "[0]scale=1792:1280[a];[a][1]blend=all_mode=normal:all_opacity=0.5" -frames:v 1 shots/<tag>-overlay.png
```

`ortho` also takes `x0= x1= z0= z1=` (meters) to frame a smaller rectangle for a closer check; crop the aerial
to the same rectangle with `kit.toAerial` to compare. Look at your pictures. Expect several rounds. Check from
`ramp` and `gate` as well as from above: this has to hold up at eye level. Do not open browser windows and do not
pass `--disable-gpu` to anything.

A good result: no page errors; the straight-down render lays over the aerial with features in the right places;
the close views look like a place, not a drawing; draw calls and triangles within budget.

## Your report

In your pull request, or your hand-back if you are an agent, under 450 words:
- what you built, and the file
- what you measured and from what (aerial pixels, which photographs with URLs, which standards)
- what you assumed
- draw calls and triangles your piece adds
- shortfalls a careful viewer would notice
- anything the kit could not do, and anything you need from another piece

# Phase 2: the whole field

Phase 1 built one slice. Phase 2 builds the rest of the airport to the same standard. Read the phase 1 sections
above first: the method, the contract and the checking all still apply. What is new:

## The data and pictures for the whole field

- **`field.js`** (`AUS.field`, also `ctx.field`): OpenStreetMap for the whole airport and its surroundings, in the
  same meters as the slice. `aerodrome` (the airport boundary), `runways`, `taxiways`, `aprons`, `holds`, `gates`,
  `stands`, `standPoints`, `bridges`, `helipads`, `construction`, `buildings` (with `name`, `kind`, `aeroway`,
  `h`, `levels` where the map has them), `roads`, `fences`, `water`, `waterways`, `landuse`, `woods`, `parking`,
  `masts`, `railways`. `data.js` is still the slice's own data; phase 1 code keeps using it.
- **`ref/field.jpg`**: the whole airport straight down, 5632 by 7424 pixels at about 1.03 m per pixel (zoom 17).
  Fetch it with `python3 airport/tools/fetch-aerial.py field`. For measuring, fetch closer images of your own
  area: `python3 airport/tools/fetch-aerial.py <name> S W N E 19` (degrees; zoom 19 is about 0.26 m per pixel).
  Keep zoom 19 requests under about one square kilometer each, and use zoom 18 for larger areas: the tile server
  is shared. Then `kit.fromImage('<name>', px, py)` gives meters and `kit.toImage` goes back, after
  `AUS.addAerial('<name>', { w, h, west, east, north, south })` with the numbers from `ref/<name>.json` and the
  image's size. `field` and the slice's `aerial` are registered already.
- **`ortho-field`**: `tools/shoot.sh tag=x ortho-field` renders the whole airport straight down, framed exactly as
  `ref/field.jpg` at a quarter of its size (1408 by 1856), for laying over it. `ortho` with `x0= x1= z0= z1=`
  frames any rectangle for a closer check.
- **Views**: `field west landside tower cargo ga west18 outward`, plus `custom` with `pos=` and `at=`.

## Who owns what in phase 2

`AUS.zoneOf(x, z)` returns the zone a point is in: `slice` (finished in phase 1; leave it alone), `landside`
(north of the terminal up to State Highway 71: `AUS.zones.landside`), `airside` (the rest of the airport inside
`AUS.field.aerodrome`) or `outside`. Use it to decide what is yours.

| Piece | Owns |
| --- | --- |
| `ground` | Every surface in the airside and landside zones: all pavement (both runways full length, every taxiway, every apron), shoulders, blast pads, service roads, public roads and parking lots as surfaces, grass and drainage. |
| `runway` | Everything painted on and lit along both runways, all four ends, full length: markings, edge, centerline and touchdown zone lights, approach lighting, PAPIs, runway signs. |
| `markings` | All other airfield paint, lights and signs across the field: taxiways, holds, aprons, stand lead-ins, service road lines. |
| `terminal` | The whole Barbara Jordan Terminal: the west part (gates 16 to 37) joined to the finished east end, its landside face, curbside canopies, and the portals the jet bridges leave from. |
| `bridges` | Jet bridges at every gate. Already built for the west gates by the phase 1 code; adjust only if the terminal changes where they meet it. |
| `vehicles` | Ground equipment at every parked aircraft (gates, cargo ramp, remote stands, private aviation ramp) and vehicles on airside and landside roads. |
| `context` | The slice's standing things. Finished. |
| `airside` | Everything standing in the airside zone that is not the terminal, a bridge, a light or a sign: the control tower, the fire station, cargo buildings, hangars and private aviation buildings, the fuel farm, maintenance and old base buildings, apron light masts, fences, windsocks, navigation aid shelters, trees. |
| `landside` | Everything standing in the landside zone: the garages (with cars on the decks), the rental car center, hotels, other buildings, elevated roadways and bridges, light poles, signs, trees, cars in the lots. |
| `horizon` | Everything outside the airport: terrain, rivers and lakes, highways with traffic, neighborhoods and warehouses, woods, out to the horizon. |

Inside the slice nothing changes, except where a phase 2 piece must meet the slice cleanly at its edge.

## Do not break the slice

If you extend a phase 1 file, render `overview apron gate` before your first change and again at the end, and
compare. The slice is finished and reviewed; it must look the same afterwards.

## Size and speed

The whole field is about 4 by 6 kilometers, so a piece can no longer be one mesh:

- Split what you build into tiles of about 500 m (merge by material within a tile), so the camera draws only what
  it can see. One mesh spanning the field cannot be culled.
- Budget per piece, for the whole field: about 200 draw calls and 1 million triangles. The tester prints both for
  the whole scene; measure your piece with `only=<piece> aircraft=0`.
- Repeated things (lights, trees, cars, fence posts) are always `kit.instances`, one instance set per tile.
- A whole-field render takes 30 to 60 seconds. Plan your checks: about a dozen tester runs should be enough.
