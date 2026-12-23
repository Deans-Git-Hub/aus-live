# Putting the site on Cloudflare

This takes about ten minutes and no code. At the end the site has a public address, it redeploys itself whenever
`main` changes, and the flight function at `/api/aus-flights` has its FlightAware key.

The site runs as a Cloudflare Worker with static assets: Cloudflare serves the pages' files directly, and the one
small piece of server code in `worker/` answers `/api/aus-flights`. You need a GitHub account, a free
[Cloudflare](https://dash.cloudflare.com/sign-up) account, and, for live flight status, the FlightAware key. The
site deploys and works without the key; only the flight function waits for it.

## First: whose Cloudflare account

Cloudflare reaches GitHub through its GitHub app, and GitHub lets only a repository's owner install an app on a
personal account. Being a collaborator is not enough. So there are two ways to do this, and it is worth deciding
which before starting:

| Who deploys | How | What it means |
| --- | --- | --- |
| **The repository's owner** | Connect the repository directly (the steps below) | One site that follows `main`. The owner's Cloudflare account holds the key, so the key holder has to hand it to the owner privately, for example through a password manager's sharing |
| **Someone else** (say, the person who holds the key) | Fork the repository on GitHub first, then connect the fork | The key never leaves its holder. The site follows the fork, so after changes to the original, press **Sync fork** on the fork's GitHub page and Cloudflare redeploys |

Either way the steps are the same from here.

## Steps

1. **Sign in** to the [Cloudflare dashboard](https://dash.cloudflare.com), creating a free account if you need one.
2. **Create the Worker from the repository.** Open **Workers & Pages**, choose **Create application**, then
   **GitHub**. The first time, Cloudflare asks GitHub for permission: you can grant it for this one repository
   only. Pick `aus-live` (or your fork).
3. **Check the settings,** which should mostly be left alone. The site has no build step, so:
   - **Project name**: `aus-live`. It must match `"name"` in `wrangler.jsonc`, or every build fails. To use
     another name, change it in both places.
   - **Build command**: empty
   - **Deploy command**: `npx wrangler deploy` (the default)
   - **Root directory**: empty (the top of the repository)
4. **Press Save and Deploy.** About a minute later Cloudflare shows the site's address, something like
   `https://aus-live.your-name.workers.dev`.
5. **Add the key** (or skip this and do it later). Open the Worker, then **Settings**, then **Variables and
   Secrets**, and choose **Add**:
   - **Type**: Secret. Nobody can read it back afterward, including you.
   - **Variable name**: `FLIGHTAWARE_API_KEY`
   - **Value**: the key itself

   Press **Deploy**. The key works at once, with no rebuild. Do not put it under **Build variables and secrets**
   instead: those exist only while the site is being built, and the running site never sees them.

## Check that it worked

Open each of these on the new address:

| Address | What you should see |
| --- | --- |
| `/` | The airport. The front page forwards to `/airport/`, which takes about ten seconds to build |
| `/airport` | The same page: Cloudflare adds the closing slash itself |
| `/plane/` | The eighteen aircraft |
| `/api/aus-flights` | With the key: Austin's arrivals and departures as JSON. Without it: "No FlightAware key is set on this server" |
| `/README.md` | A 404. Only the site's own files are public (see `.assetsignore` below), so this proves the rest stayed out |

## Changing the key later

Open the Worker, then **Settings**, then **Variables and Secrets**, edit `FLIGHTAWARE_API_KEY`, and press
**Deploy**. From a terminal, `npx wrangler secret put FLIGHTAWARE_API_KEY` does the same: it asks for the value,
does not echo it, and deploys at once.

Never add the key to `wrangler.jsonc`, not even under `"vars"`. That file is public, and Cloudflare would replace
the secret with the plain value on the next deploy.

Read [FLIGHT-DATA.md](FLIGHT-DATA.md) before turning the key on for a public site. It covers what the function
asks FlightAware for, what that costs, and where the key must never be written.

## After the first deploy

- **Updates are automatic.** Every push to `main` builds and deploys the site. Builds and their logs are under
  the Worker's **Deployments** tab. Pushes to other branches can build previews: see **Settings**, then **Builds**.
- **A nicer address.** In the Worker's **Settings**, under **Domains & Routes**, you can attach a domain you have
  on Cloudflare. A custom domain also turns on Cloudflare's cache for the flight function (see FLIGHT-DATA.md).
- **Cost.** The free Workers plan covers it. The pages' files are static assets, which Cloudflare serves free and
  without limit; the Worker itself runs only for `/api/aus-flights` and for addresses that match no file, and the
  free plan includes 100,000 of those a day, reset at midnight UTC. Once phase 4 has the pages asking for flights,
  every open page will ask about once a minute, which is about 70 pages open around the clock: worth a look then.
  FlightAware bills separately: see the cost section of [FLIGHT-DATA.md](FLIGHT-DATA.md).
- **Leave Workers Cache off** on the free plan. It would serve the flight function from a network-wide cache,
  but it also counts every static file against the 100,000 a day, about 33 for each airport visit. On the paid
  Workers plan it is the better way to cache the flights: `wrangler.jsonc` says where it would go.
- **The 3D is drawn by each visitor's own computer,** not by Cloudflare. Hosting costs the same however hard the
  scene is to draw, and a visitor's laptop works exactly as hard as it does when the page is opened from a local
  copy. The pages pace themselves to save that work: see phase 6 in [ROADMAP.md](ROADMAP.md).

## If something is wrong

| What you see | Likely cause |
| --- | --- |
| The build fails and the log mentions the Worker's name | **Project name** and `"name"` in `wrangler.jsonc` differ. Make them the same |
| The build fails on a build step | A **Build command** was filled in. Clear it |
| A 404 at `/` | `"assets"` in `wrangler.jsonc` was changed, or `.assetsignore` no longer lets `index.html` through |
| A page half builds, and the console shows a 404 for one of its files | `.assetsignore` left that file out, usually because it is in a new top-level folder. Add a `!folder` line for it |
| Right after a deploy, a page breaks and a reload fixes it | A deploy takes a little while to reach every Cloudflare location, and for that time a page can get some files from the new version and some from the old. It passes on its own |
| The airport stays blank | The page needs WebGL, and it loads three.js and two fonts from a CDN. Try another browser, and check the browser's console for the first error |
| `/api/aus-flights` says no key is set | The secret is missing or misspelled, or it was added under **Build variables and secrets**. Add it under **Variables and Secrets** |
| `/api/aus-flights` says FlightAware rejected the key | The key is wrong or was deleted in the FlightAware account |
| `/api/aus-flights` says FlightAware did not answer | FlightAware is slow or down, or the account is over its limit. Try again in a minute |
| `/api/aus-flights` shows a Cloudflare page about a limit | The free plan's 100,000 Worker requests for the day are used up. They reset at midnight UTC |

## From the command line instead

If you would rather not connect GitHub, clone the repository and use Cloudflare's CLI, Wrangler. This deploys the
files on your machine, and does not redeploy by itself when the repository changes. `.assetsignore` keeps a local
`.env` out of the upload.

```
npx wrangler login                           # opens the browser to sign in to Cloudflare
npx wrangler deploy                          # creates the Worker, uploads the site, prints its address
npx wrangler secret put FLIGHTAWARE_API_KEY  # paste the key when asked; it is not echoed
```

To run the site locally exactly as Cloudflare runs it, `npx wrangler dev` serves it at `http://localhost:8787`,
with the key from `.env` if you have one (see [FLIGHT-DATA.md](FLIGHT-DATA.md)).

## How the repository is arranged for this

- `wrangler.jsonc` is Cloudflare's configuration: the Worker's name, its code (`worker/index.mjs`), and its assets
  folder, which is the whole repository.
- `.assetsignore` decides which of the repository's files are public: the front page, `airport/` and `plane/`,
  minus their reference data, testers and notes. Docs, testers, the Worker's code, the archived prototype and any
  local `.env` are never uploaded. A file a page loads from a new top-level folder has to be added there, or the
  deployed page will not find it.
- `worker/` is the only server code. `aus-flights.mjs` reads the key from the Worker's secret, never sends it to
  the browser, and reuses each FlightAware answer for a minute.
- `index.html` at the top forwards to `airport/`. Cloudflare adds the closing slash to `/airport` and `/plane`
  itself; the one-line guard at the top of each page does the same on hosts that do not.

## Status

Nobody has deployed this yet. The steps follow Cloudflare's documentation as of December 2026. The site has been
run on Cloudflare's own local runtime (`wrangler dev`, Wrangler 4.177.0): both pages built, `/airport` redirected
to `/airport/`, the flight function gave its "no key" answer, and none of 22 files that must stay private (config,
the Worker's code, an env file, `.git`, `node_modules`, docs, testers) was served. The dashboard screens have not
been clicked through yet. If a screen or a name differs from what is written here, please fix this file in the
same pull request.
