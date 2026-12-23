# Putting the site on Vercel

This takes about ten minutes and no code. At the end the site has a public address, it redeploys itself whenever
the repository changes, and the flight function at `/api/aus-flights` has its FlightAware key.

You need a GitHub account, a free [Vercel](https://vercel.com) account, and, for live flight status, the
FlightAware key. The site deploys and works without the key; only the flight function waits for it.

## First: whose Vercel account

Vercel will only connect a repository that belongs to the GitHub account doing the connecting. For a repository
owned by a personal account, being a collaborator is not enough. So there are two ways to do this, and it is worth
deciding which before starting:

| Who deploys | How | What it means |
| --- | --- | --- |
| **The repository's owner** | Import the repository directly (the steps below) | One site that follows `main`. The owner's Vercel account holds the key, so the key holder has to hand it to the owner privately, for example through a password manager's sharing |
| **Someone else** (say, the person who holds the key) | Fork the repository on GitHub first, then import the fork | The key never leaves its holder. The site follows the fork, so after changes to the original, press **Sync fork** on the fork's GitHub page and Vercel redeploys |

Either way the steps are the same from here.

## Steps

1. **Sign in to Vercel** at [vercel.com](https://vercel.com) with **Continue with GitHub**.
2. **Add the project.** Choose **Add New**, then **Project**. In the list of repositories, find `aus-live` (or your
   fork) and press **Import**. The first time, Vercel asks GitHub for permission to see your repositories: you can
   grant it for this one repository only.
3. **Leave the build settings alone,** with one check. The site has no build step, so:
   - **Framework Preset**: Other
   - **Root Directory**: leave as it is (the top of the repository)
   - **Build Command**: empty
   - **Output Directory**: leave as it is
4. **Add the key** (or skip this and do it later). Open **Environment Variables** on the same screen and add:
   - **Key**: `FLIGHTAWARE_API_KEY`
   - **Value**: the key itself
   - Mark it **Secret** (older screens call this Sensitive). Nobody can read it back afterward, including you.
5. **Press Deploy.** About a minute later Vercel shows the site's address, something like
   `https://aus-live-abc123.vercel.app`.

## Check that it worked

Open each of these on the new address:

| Address | What you should see |
| --- | --- |
| `/` | The airport. The front page forwards to `/airport/`, which takes about ten seconds to build |
| `/plane/` | The eighteen aircraft |
| `/api/aus-flights` | With the key: Austin's arrivals and departures as JSON. Without it: "No FlightAware key is set on this server" |

## Adding or changing the key later

In the project, open **Settings**, then **Environment Variables**. Add or edit `FLIGHTAWARE_API_KEY`, then
**redeploy**: open **Deployments**, find the newest one, and choose **Redeploy** from its menu. A deployment keeps
the values it was built with, so a new key does nothing until you redeploy.

Read [FLIGHT-DATA.md](FLIGHT-DATA.md) before turning the key on for a public site. It covers what the function
asks FlightAware for, what that costs, and where the key must never be written.

## After the first deploy

- **Updates are automatic.** Every change to `main` redeploys the site. Every pull request gets its own preview
  address, which is a good way to look at a contribution before merging it.
- **A nicer address.** In **Settings**, then **Domains**, you can change the `vercel.app` name or attach a domain
  you own.
- **Who can see it.** The production address is public. If the site asks visitors to log in to Vercel, open
  **Settings**, then **Deployment Protection**, and set it to protect preview deployments only.
- **Cost.** The site is plain files and one small function, which fits Vercel's free Hobby plan. Check Vercel's
  current terms for what the Hobby plan allows before attaching anything commercial to it. FlightAware bills
  separately: see the cost section of [FLIGHT-DATA.md](FLIGHT-DATA.md).

## If something is wrong

| What you see | Likely cause |
| --- | --- |
| "404: NOT_FOUND" at `/` | **Root Directory** was changed, or **Output Directory** points somewhere else. Both should be left at their defaults |
| The build fails | A **Build Command** was filled in. Clear it |
| The airport stays blank | The page needs WebGL, and it loads three.js and two fonts from a CDN. Try another browser, and check the browser's console for the first error |
| `/api/aus-flights` says no key is set | The variable is missing, misspelled, or was added after the last deploy. Check the name and redeploy |
| `/api/aus-flights` says FlightAware rejected the key | The key is wrong or was deleted in the FlightAware account |
| `/api/aus-flights` says FlightAware did not answer | FlightAware is slow or down, or the account is over its limit. Try again in a minute |

## From the command line instead

If you would rather not connect GitHub, clone the repository and use Vercel's CLI. This deploys the files on your
machine, and does not redeploy by itself when the repository changes.

```
npm install -g vercel
vercel                                        # first run: log in, create the project, deploy a preview
vercel env add FLIGHTAWARE_API_KEY production # paste the key when asked; it is not echoed
vercel --prod                                 # deploy to the public address
```

## How the repository is arranged for this

- `index.html` at the top forwards to `airport/`. There is no `vercel.json`: Vercel's defaults already serve the
  files and turn everything in `api/` into a function.
- `airport/index.html` and `plane/index.html` load their scripts by relative path, so each starts with a one-line
  guard that puts back a missing closing slash (`/airport` becomes `/airport/`).
- `api/aus-flights.js` is the only server code. It reads the key from the environment and never sends it to the
  browser.

## Status

Nobody has deployed this yet. The steps follow Vercel's documentation as of December 2026, and the front page and
the closing-slash guard were checked against a local server that behaves the way a static host does. If a screen
or a name differs from what is written here, please fix this file in the same pull request.
