# Flight data: adding the FlightAware key

Flight status, gates and delays come from [FlightAware AeroAPI](https://flightaware.com/commercial/aeroapi/). It
needs a key, and **the key must never be in this repository.** The repository is public, and the pages run in the
visitor's browser, so a key written into any file here, or into page code, can be read by anyone and used on
someone else's bill.

The key lives in one of two places, never anywhere else:

- **On your own machine**, in a file called `.env` in the repository root. Git ignores it.
- **On the server that hosts the site**, as a secret on the Cloudflare Worker. The function in
  `worker/aus-flights.mjs` reads it there and passes FlightAware's answer to the site. The browser never sees the
  key.

## If you hold the project's key

You are the only person who needs it. Put it into the host, not into chat:

1. If the site is not on Cloudflare yet, [DEPLOY.md](DEPLOY.md) walks through that first, including who should
   own the Worker when the key holder and the repository owner are different people.
2. In the Cloudflare dashboard, open **Workers & Pages**, then the `aus-live` Worker, then **Settings**, then
   **Variables and Secrets**, and choose **Add**.
3. Choose the type **Secret**, name it `FLIGHTAWARE_API_KEY`, and paste the key as its value. A secret cannot be
   read back. Not under **Build variables and secrets**: the running site never sees those.
4. Press **Deploy**. `https://<your site>/api/aus-flights` should now return Austin's arrivals and departures as
   JSON. Without the key it answers "No FlightAware key is set on this server".

Do not paste the key into an issue, a pull request, a commit message, a screenshot, a Teams or Slack message, or an
AI assistant's chat. If it has been anywhere like that, create a new key in your FlightAware account and delete the
old one.

## If you are contributing and want live data locally

Use your own key rather than borrowing the project's: AeroAPI's personal tier includes a small amount of free use
each month, which is plenty for development.

1. Create an account at FlightAware and generate an AeroAPI key from your account page.
2. Copy `.env.example` to `.env` in the repository root and put your key after the equals sign:
   ```
   FLIGHTAWARE_API_KEY=your-key-here
   ```
3. Check it works: `node tools/check-flightaware.js`. It makes one query and prints how many flights it found.
   It never prints the key.
4. To run the function the way the site will, run `npx wrangler dev` from the repository root. It runs the site
   on Cloudflare's own runtime, reads the key from `.env`, and serves `http://localhost:8787/api/aus-flights`.
   Each request for flights there is a real query on your key, reused for a minute like the live site's.

Before committing, `git status` should never list `.env`. If it does, stop and check `.gitignore`.

## What the function asks for, and what it costs

`worker/aus-flights.mjs` asks FlightAware for one page of Austin's flights (`/airports/KAUS/flights`) and returns a
trimmed list: flight number, airline, aircraft type and registration, origin and destination, status, delays,
gates and times. Each answer is reused for a minute, so FlightAware is asked far less often than the site is
visited, and requests that arrive together while nothing is fresh share one query. Search on the site filters
that list; typing never calls FlightAware.

AeroAPI bills per query, and the minute is not shared across Cloudflare's whole network. Each running copy of the
Worker keeps the last answer in memory, and on a custom domain Cloudflare's cache also keeps one for each data
center. Cloudflare promises that cache only on custom domains, so on the `workers.dev` address count on memory
alone. Either way the ceiling is one query a minute for each data center (or each running copy) that has
visitors, not one a minute in total. One alone is about 1,440 queries a day, which is beyond the free allowance.
Before going live, set a usage alert or limit in your FlightAware account, and decide whether the minute should
be longer (`FRESH_MS` in `worker/aus-flights.mjs`). On the paid Workers plan, Workers Cache can share one answer
across the network; on the free plan it would count every static file as a Worker request (see DEPLOY.md).

## Check the license before going public

AeroAPI's personal tier is licensed for personal and academic use. A public website may need a different tier.
Read FlightAware's current terms before pointing a public deployment at a personal key.

## Status

The function and the check tool exist. The pages do not call them yet: wiring live flights into the 3D airport
is phase 4 in [ROADMAP.md](ROADMAP.md). The function's first version was checked against FlightAware with a wrong
key (FlightAware answers 401, which confirms the address and header). The Cloudflare version was checked offline
with FlightAware stood in for: no key, reuse within the minute, twenty requests sharing one query, a rejected key
and FlightAware not answering. It also gave its "no key" answer on Cloudflare's local runtime. It has not yet been
run with a working key.

## Until the key is connected: the simulation

The airport does not wait for the key. `airport/live.js` moves the aircraft on a made-up schedule, to show what the
airport looks like with flight data connected: every aircraft at a gate pushes back, taxis out along the real taxiways,
holds short, lines up and takes off; later it comes down the approach as another flight, rolls out, and taxis in to its
gate. Flight numbers, cities and times are invented (the airlines and aircraft types are the ones in the model), and
every card says so. `?live=0` turns it off; `?simSpeed=20` runs the clock fast, for checking.

The module has two parts on purpose. The feed is the invented schedule. The director turns a flight's state (on
approach, at the gate, pushed back) into an aircraft moving through the airport, and does not care where the state came
from. FlightAware gives times and gates, not positions on the ground, so real data will drive the same director: connecting
it means replacing the feed with `/api/aus-flights`, which is not done yet.

What it costs: nothing that could be measured. The frame is already being drawn for the road traffic, and this moves a
handful of aircraft in it (Chrome at 39% of a core with it on, 42% with it off, within the noise of the measurement).

What it does not do yet: jet bridges do not move when a gate empties, ground equipment stays on an empty stand, cargo
and private aircraft do not fly, and two aircraft that meet head on wait and then pass through each other.
