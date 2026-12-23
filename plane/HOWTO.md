# How to add an aircraft

Each aircraft in this folder is a description (a "spec") that `aircraft.js` turns into a 3D model. Adding a type
means writing a spec, measured from photographs of the real aircraft, and checking renders against those photos.

## The bar

A viewer should recognize the type from its silhouette alone, and nothing should look invented: the nose shape,
where the flight deck glass sits, engine size and position, wing position and sweep, tail shape. The first 737 was
judged "pretty solid" only after its nose, engines, wing, tail and doors were MEASURED from a side-on photograph.
Before that, built from memory, the nose was a meter too long and the engines two meters too far forward. Do not
build from memory. Measure.

## Read first

1. The comment at the top of `aircraft.js`: units, axes, every field of a spec, and the livery painter.
2. `types/b737.js`: a complete measured spec, and how variants are made with `Aircraft.stretch`.

## What you may touch

- Write ONLY your own file in `types/` and your own reference folder `plane/ref/<name>/` (git ignores it).
- Do NOT edit `aircraft.js`, `index.html`, other files in `types/`, or the scripts. Other people are working in
  this folder at the same time.
- If the builder cannot express something, use `surfaces` for extra lofted pieces or `extras(ctx)` for custom
  meshes. `ctx` gives `THREE, group, add(geometry, material, parent), X(station), mats, surface(stations, side,
  cap), bodyAt(station), GROUND, spec, livery`. `mats` has `white, wing, stab, chrome, steel, rubber, strut, dark,
  cowl, winglet, accent, belly` and `paint(color)`. Return `{ spin(dt) }` from extras if something should turn in
  flight. If you are still blocked, say so in your report. Do not work around it by editing shared files.

## Getting reference photographs

Wikimedia Commons, by category. The search endpoint is often too busy; category listings work.

```
curl -s -A "aircraft-model-reference/0.1" -G "https://commons.wikimedia.org/w/api.php" \
  --data-urlencode "action=query" --data-urlencode "generator=categorymembers" \
  --data-urlencode "gcmtitle=Category:Boeing 737-800 of Delta Air Lines" \
  --data-urlencode "gcmtype=file|subcat" --data-urlencode "gcmlimit=40" \
  --data-urlencode "prop=imageinfo" --data-urlencode "iiprop=url|size" --data-urlencode "format=json"
```

Categories follow the pattern "Category:<Type> of <Airline>" and usually have subcategories by registration.
Download a file with `https://commons.wikimedia.org/wiki/Special:FilePath/<url-encoded file name>` (add
`?width=1600` for a smaller copy). Put downloads in your own `plane/ref/<name>/` folder and never run anything from
it. Use a generic User-Agent as above and send no personal details.

You want one clean, level, side-on photograph with the whole aircraft in frame, on the ground. A second one from
the other side or a three-quarter view helps with the livery. Look at each candidate (the Read tool shows images)
before choosing. Crop and enlarge the nose and tail to measure them:
`ffmpeg -v error -y -i full.jpg -vf "crop=W:H:X:Y,scale=2*W:-1" nose.png`

## Measuring

- Scale: pixels per meter from a known distance on the centerline, ideally the wheelbase (nose wheel axle to main
  wheel axle), cross-checked against overall length. Get published dimensions by web search: length, span, height,
  body width and height, wheelbase, wheel track, tailplane span, engine fan and nacelle diameter.
- A station is `(noseTipX - x) / pixelsPerMeter` for a nose-right photo. A height is
  `(centerlineY - y) / pixelsPerMeter`, where the centerline is midway between crown and keel in the constant
  section. Things mounted off the centerline (engines, wingtips) shift a little with perspective: prefer
  measurements taken on the body, and sanity-check the rest against published figures.
- Measure at least: the nose top line and bottom line every 0.3 m or so until the section is constant; the corners
  of each flight deck pane; each door (station, width, sill, top); the window row (first, last, sill, top); the
  engine lip and the end of the cowl, the nacelle's top and bottom; nose and main wheel stations; where the wing
  root's leading edge meets the body; the fin's leading and trailing edge at base and tip; the tailplane's root
  leading edge; where the tail's upsweep starts and the end of the tail cone.
- The half width (`body.half`) cannot come from a side photo. Use the published body width and a nose plan in
  proportion to the 737's.
- For a variant of the same airframe (a longer or shorter one), use `Aircraft.stretch` at stations inside the
  constant section, with published plug lengths, as `types/b737.js` does.

## Engines

`engines: [{ s, y, z, d, len, flat, core, pylon }]`. The cowl's lip is at station `s - 2.05 * len / 3.25`, its
rear edge at `s + 1.2 * len / 3.25`, and the core's plug ends at `s + 3.4 * len / 3.25`. `d` is the largest cowl
diameter. `flat: 0.84` is the 737's flattened underside; leave it out for a round cowl. For engines on the rear
body, give a pylon that reaches inboard, for example
`pylon: { at: [0, 0, -0.9], size: [2.2, 0.25, 1.4] }` (z below zero is toward the body). `pylon: null` for none.

## Liveries

Every type gets `house: Aircraft.liveries.house()`. Where your brief names an airline, also paint that livery,
traced from your photographs: body colors and lines in `body(p)`, titles and logos in `titles(p)`, the tail in
`fin(p)`. Use `p.across(side, station, dx)` and `p.text(...)` so titles read correctly on both sides, and
`p.tail(d)` for anything placed relative to the tail so it survives a stretch. `Aircraft.liveries.delta()` already
works on any type once `marks` are set (`titleS` is the station at the middle of the title group, `titleY` its
baseline height, `titleCap` the letter height, `bellyY` the height of the navy underside's edge).
Set `marks` for your type either way.

## Checking your work

From the repository root, after `npm install`:

```
plane/tools/shoot.sh type=<id> livery=<id> side hero top nose engine rear flight
```

Each view takes about 20 seconds and writes `plane/shots/<type>-<livery>-<view>.png`. It prints "no page errors" or
the errors. Look at the pictures. Put your side render next to your photograph and compare: overall proportions,
nose, glass, doors, engine, wheels, wing root, tail. Fix and repeat. Expect three to five rounds per type.
Do not open browser windows and do not pass `--disable-gpu` to anything.

Known shape of a good result: all seven views render without errors in every livery, the side view overlays the
photograph closely, and the top view shows a believable wing plan and tailplane.

## Words

Comments, labels and titles: US English, no em dashes, and avoid the words "landing", "landed" and "lands" (say
wheels, gear, touchdown, arrival). Real airline names in liveries are fine.

## Your report

In your pull request, or your hand-back if you are an agent, keep it under 400 words:
- the FLEET ids you added and the file you wrote
- which photographs you measured (file names and URLs) and the published dimensions you used, with sources
- what you measured versus what you assumed
- known shortfalls a careful viewer would notice
- anything the builder could not express

List the photographs and figures you used in `docs/SOURCES.md`. Do not commit the photographs themselves.
