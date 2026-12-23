// Check that a FlightAware key works, without starting a server: node tools/check-flightaware.js
// Reads FLIGHTAWARE_API_KEY from the environment or from .env in the repository root. Makes ONE query
// (about a cent on AeroAPI's personal tier) and prints counts and a few flights, never the key.
const fs = require('fs');
const path = require('path');
const envFile = path.join(__dirname, '..', '.env');
if (!process.env.FLIGHTAWARE_API_KEY && fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*FLIGHTAWARE_API_KEY\s*=\s*(.*?)\s*$/);
    if (m) process.env.FLIGHTAWARE_API_KEY = m[1].replace(/^["']|["']$/g, '');
  }
}
const key = process.env.FLIGHTAWARE_API_KEY;
if (!key) { console.error('No key found. Put FLIGHTAWARE_API_KEY=... in .env (see .env.example and docs/FLIGHT-DATA.md).'); process.exit(1); }
import('../worker/aus-flights.mjs').then(({ board }) => board(key)).then((b) => {
  console.log(`OK. ${b.arrivals.length} arrivals, ${b.departures.length} departures, ${b.scheduledArrivals.length} scheduled arrivals, ${b.scheduledDepartures.length} scheduled departures.`);
  for (const f of [...b.scheduledDepartures, ...b.departures].slice(0, 5)) console.log(' ', f.ident, f.to, f.type || '', f.status || '');
}).catch((e) => { console.error('Failed:', e.message); process.exit(1); });
