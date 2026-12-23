/* Austin's arrivals and departures from FlightAware AeroAPI, for the site to read at /api/aus-flights.

   This runs on the server (a Cloudflare Worker), never in the browser, because the FlightAware key must stay
   secret: anything in the pages themselves is readable by every visitor. The key is the Worker's secret
   FLIGHTAWARE_API_KEY. See docs/FLIGHT-DATA.md for how to set it.

   AeroAPI bills per query, so one answer is reused for a minute, and only one page of results is asked for.
   Search on the site filters this board; typing never calls FlightAware. The minute is kept in two places:
     - in memory, in each running copy of the Worker, which works on any address
     - in Cloudflare's cache for the data center, which Cloudflare provides on a custom domain
   Concurrent requests that find nothing fresh share one FlightAware query instead of each making their own. */
const BASE = 'https://aeroapi.flightaware.com/aeroapi';
const AIRPORT = 'KAUS';
const FRESH_MS = 60 * 1000;

function pick(f) {
  return {
    ident: f.ident_iata || f.ident, operator: f.operator_iata || f.operator, flightNumber: f.flight_number,
    type: f.aircraft_type, registration: f.registration,
    from: f.origin && (f.origin.code_iata || f.origin.code), fromCity: f.origin && f.origin.city,
    to: f.destination && (f.destination.code_iata || f.destination.code), toCity: f.destination && f.destination.city,
    status: f.status, cancelled: !!f.cancelled, diverted: !!f.diverted,
    departureDelay: f.departure_delay, arrivalDelay: f.arrival_delay,
    gateOut: f.gate_origin, gateIn: f.gate_destination, terminalIn: f.terminal_destination,
    scheduledOut: f.scheduled_out, estimatedOut: f.estimated_out, actualOut: f.actual_out,
    scheduledIn: f.scheduled_in, estimatedIn: f.estimated_in, actualIn: f.actual_in,
  };
}

/* One FlightAware query. Also used by tools/check-flightaware.js, which runs it from a terminal. */
export async function board(key) {
  const res = await fetch(`${BASE}/airports/${AIRPORT}/flights?max_pages=1`, { headers: { 'x-apikey': key, accept: 'application/json' } });
  if (!res.ok) throw Object.assign(new Error(`FlightAware answered ${res.status}`), { status: res.status });
  const j = await res.json();
  const list = (name) => (j[name] || []).map(pick);
  return { airport: 'AUS', fetched: new Date().toISOString(), arrivals: list('arrivals'), departures: list('departures'), scheduledArrivals: list('scheduled_arrivals'), scheduledDepartures: list('scheduled_departures') };
}

const answer = (body, status, cacheControl) => new Response(typeof body === 'string' ? body : JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cacheControl },
});

let memo = null;      // { at, body }: the last good board this copy of the Worker fetched
let pending = null;   // the FlightAware query in flight, shared by everyone waiting for it

export async function flights(request, env, ctx) {
  const key = env.FLIGHTAWARE_API_KEY;
  if (!key) return answer({ error: 'No FlightAware key is set on this server. See docs/FLIGHT-DATA.md.' }, 503, 'no-store');
  const fresh = () => memo && Date.now() - memo.at < FRESH_MS;
  const ok = () => answer(memo.body, 200, `public, max-age=${Math.max(1, Math.ceil((FRESH_MS - (Date.now() - memo.at)) / 1000))}`);
  if (fresh()) return ok();

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request(new URL('/api/aus-flights', request.url).toString(), { method: 'GET' });
  if (cache) {
    const hit = await cache.match(cacheKey).catch(() => null);
    if (hit) return hit;
  }
  try {
    if (!pending) pending = board(key).then((data) => { memo = { at: Date.now(), body: JSON.stringify(data) }; }).finally(() => { pending = null; });
    await pending;
    const res = ok();
    if (cache) ctx.waitUntil(cache.put(cacheKey, res.clone()).catch(() => {}));
    return res;
  } catch (e) {
    // never echo the key or FlightAware's raw response
    return answer({ error: e.status === 401 ? 'FlightAware rejected the key.' : 'FlightAware did not answer.' }, e.status === 401 ? 502 : 504, 'no-store');
  }
}
