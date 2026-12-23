/* The site's one piece of server code, run by Cloudflare as a Worker (wrangler.jsonc says so).

   Every file the pages load is a static asset, and Cloudflare serves those without running this at all. This runs
   only for addresses that are not a file: /api/aus-flights gets Austin's flights, and anything else is handed back
   to the assets, which answer 404. */
import { flights } from './aus-flights.mjs';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/aus-flights' || pathname === '/api/aus-flights/') return flights(request, env, ctx);
    return env.ASSETS.fetch(request);
  },
};
