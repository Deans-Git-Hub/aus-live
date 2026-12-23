# Contributing to AUS Live

Thank you for looking. This project models a real airport and real aircraft in code, and it gets better one
measured piece at a time. You do not need to know 3D graphics deeply to help: most of the work is looking
carefully at a photograph and writing down what is there.

## The one rule

**Measure, do not remember.** Everything in the model is taken from a photograph, an aerial image or a published
dimension, and checked by laying a render over that source. Work built from memory looks plausible and is wrong
in ways a viewer feels without being able to name. If you cannot find a source for something, say so in your pull
request and mark it as assumed.

## Set up

You need a recent Node.js, Google Chrome or Chromium, and optionally `ffmpeg` for cropping and overlaying images.

```
git clone <this repository>
cd aus-live
npm install
```

To look at the project, open `airport/index.html` or `plane/index.html` in a browser. There is no build step.

To render a view to a picture (this is how work is checked):

```
airport/tools/shoot.sh tag=mine overview apron        # writes airport/shots/mine-overview.png and -apron.png
plane/tools/shoot.sh type=b738 livery=delta side hero  # writes plane/shots/b738-delta-side.png and -hero.png
```

Each run prints "no page errors" or the errors, and for the airport the draw calls and triangle count. If Chrome
is somewhere unusual, set `CHROME_PATH` to its executable.

## Keys and secrets

Never commit a key, token or password. The FlightAware key in particular goes in a local `.env` file (ignored by
git) or in the host's environment settings: see [docs/FLIGHT-DATA.md](docs/FLIGHT-DATA.md). Use your own free key
for local work rather than asking for the project's.

## Reference material stays out of the repository

Aerial imagery, photographs and screenshots of other people's work are not ours to redistribute, so they are
ignored by git. Keep your own copies locally in `airport/ref/` or `plane/ref/`, and list every source you used in
`docs/SOURCES.md` with a link. `docs/SOURCES.md` also explains how to fetch the aerial photograph the airport
work is measured against.

## Ways to help

Pick anything. These are known gaps, roughly from most to least valuable.

**Aircraft** (instructions: [plane/HOWTO.md](plane/HOWTO.md))
- Engines. Every engine except the 737's is the 737's cowl shape, scaled. Each type deserves its own measured
  cowl, pylon and exhaust.
- Liveries for airlines that fly to Austin and are not painted yet: United, Alaska, JetBlue, Frontier,
  Allegiant, Air Canada, and Southwest's heart under the belly.
- Doors that differ between the left and right sides, as they do on most real aircraft.
- Types not built: the 757-200 and A300-600 freighters, the A330-900, the Embraer E195-E2.
- Variants that were stretched from a measured aircraft and never measured themselves: 737-700, 737-900,
  737 MAX 9, A319, A321, CRJ-900.
- Moving parts: flaps, rudders, wheels that retract, wings that flex in flight.

**The airport** (instructions: [airport/HOWTO.md](airport/HOWTO.md))
- Review any existing piece against the aerial photograph and fix what does not line up.
- Detail at eye level: this has to hold up when the camera is standing on the apron.
- The rest of the airport beyond the first slice: the remainder of the terminal, the control tower, the west
  runway, cargo and private aviation ramps.
- Speed: detail levels by distance, fewer draw calls, a lighter setting for phones.

**Cars** (instructions: [airport/cars/HOWTO.md](airport/cars/HOWTO.md))
- A side-on photograph and an overlay for the designs that have none: the minivan, both pickups, the passenger van
  and the shuttle bus ([docs/SOURCES.md](docs/SOURCES.md) lists which are checked).
- Faces up close: shaped headlights and grilles, door cut lines, mirrors that are not boxes.
- Designs not built yet: a taxi, a rideshare black car, a police SUV in generic markings, a box truck.

**Live data** (not started; see [docs/ROADMAP.md](docs/ROADMAP.md))
- Aircraft positions from an open ADS-B feed, flight status, taxi routing along the real taxiway network, the
  flight search, and a source for security wait times.

If you are not sure where to start, open an issue describing what you would like to do.

## How the code is organized

- An **aircraft** is one description in `plane/types/`. `plane/aircraft.js` turns a description into a model.
  Start by reading the comment at the top of `plane/aircraft.js`, then `plane/types/b737.js`.
- A **piece of the airport** is one file in `airport/pieces/` that adds its meshes to the scene.
  Start by reading the comment at the top of `airport/kit.js`.
- A **car** is one design in `airport/cars/`, built with `airport/carkit.js`. Pieces do not draw cars themselves:
  they hand them to `airport/fleet.js`, which draws every car on the field, the nearest in detail.
  `node tools/car-sheet.js <id> <folder>` renders one design from twelve sides on one sheet: look at all of it,
  because a car that is right from the front can have a rail in the air behind.
- **The look** (sun, sky, haze, tone curve, grass) is `AUS.LOOK` at the top of `airport/kit.js`, and nowhere else.
  `?look=now`, `b` or `c` shows the alternatives it was chosen against.
- Never put a `//` comment in the middle of a line with code after it. The rest of the line becomes comment, the
  file still parses, and something quietly goes missing (it has happened four times here).
- Plain JavaScript loaded with script tags, on purpose: the pages open straight from disk with no build, and one
  file per aircraft or piece means two people rarely touch the same file.
- Everything is generated in code. No model files, no image files, nothing fetched at run time.

## Pull requests

- Keep a pull request to one aircraft or one piece where you can.
- Include before and after renders. For anything that has a position on the ground, include a render laid over
  the aerial photograph. For an aircraft, include its side view next to the photograph you measured.
- Say what you measured, from what, and what you assumed.
- Make sure the tester prints "no page errors", and for the airport that draw calls and triangles stay within
  the budget in the HOWTO.
- Be plain about shortfalls. "The exhaust cone is about half a meter too long" is more useful than silence.

## Working with an AI assistant

Much of this project was built by AI agents, each given one aircraft or one piece and the relevant HOWTO as its
brief. The HOWTO files are written to work as instructions for a person or for an agent. If you use an
assistant, give it the HOWTO, make it measure from real sources, and look at its renders yourself before opening
a pull request. The rule above applies to it more than to anyone.

## Real airlines and airports

Airline liveries are trademarks. They are painted here to identify the aircraft that serve Austin, in a
non-commercial project that claims no connection to any airline. Paint them accurately and respectfully, do not
add commercial use, and do not imply endorsement. If a rights holder asks for something to be removed, it will be.

## License

By contributing you agree that your code is released under the [MIT License](LICENSE). Data derived from
OpenStreetMap stays under the Open Database License.
