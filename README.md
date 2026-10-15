# CyberCrime Economy Village — Starter Website

A free, static, DEF-CON-village-style website with its own angle: cybercrime studied as an economy — how it's supplied, sold, laundered, and disrupted. Plain HTML/CSS/JS, no build tools, no framework. The two contests (Underground Exchange CTF, Follow the Money) and the "Focus Areas" framing are original to this site, not borrowed from any other village.

## Site map

| Page | Sections |
|---|---|
| `index.html` | Hero, **real infrastructure tracker** (see below), About summary, Focus areas, Events highlight, Contests highlight, Stats, Community links, Sponsors preview |
| `about.html` | Mission, Team (`#team`), Media/Press (`#media`), Code of Conduct (`#coc`), Contact form (`#contact`) |
| `events.html` | Talks (`#talks`), Schedule (`#schedule`), Past Events by year (`#past`) |
| `contests.html` | Underground Exchange CTF (`#ctf`), Follow the Money (`#follow-the-money`), Scoreboards (`#scoreboards`) |
| `volunteers.html` | Why volunteer, open roles, sign-up form |
| `cfp.html` | Topics wanted, submission guidelines & dates, submission form |
| `sponsors.html` | Sponsorship tiers & current sponsors (`#sponsors`), Support/donate (`#support`), Merch shop (`#shop`) |

All pages share the same header (dropdown nav + social icons) and footer (quick links, about links, follow-us, newsletter signup) — edit both in every file if you rename a section.

## 1. Customize the content

Every placeholder is wrapped in double brackets, e.g. `[[ Replace with... ]]`. Search each HTML file for `[[` to find them all. Also replace:

- `CyberCrime Economy Village` / `CYBERCRIME_ECONOMY_VILLAGE` → your real name
- Social links in the nav and footer (`#` placeholders) → your real Discord, X/Twitter, LinkedIn, YouTube, GitHub URLs
- Colors: edit `--accent` / `--accent-2` in `css/style.css` (top of file)
- Two unused leftover icon files from an earlier draft — `images/icon-liverecon.svg` and `images/icon-forensics.svg` — aren't referenced by any page anymore; delete them if you want a clean file list

## 2. Live map data — how it actually works

The homepage's **"Tracked Botnet Infrastructure"** panel shows *real* data: currently-active botnet command-and-control servers from [abuse.ch's Feodo Tracker](https://feodotracker.abuse.ch/), a free public threat-intel project. This is not fabricated and not client-side randomness — here's the honest architecture and why it's built this way:

**The constraint:** no free service exposes a truly real-time (second-by-second) global attack feed directly to a browser. Public threat feeds are (a) not real-time in that sense, and (b) as of mid-2025, abuse.ch requires a free account + "Auth-Key" for all of its feeds — and that key must never be shipped to client-side JavaScript, or anyone could read it out of your page source.

**The solution:** a scheduled GitHub Action runs `scripts/fetch_threat_data.py` server-side once an hour. It calls the Feodo Tracker feed with your Auth-Key (kept secret in GitHub, never sent to visitors), keeps only what's needed to plot a map (country, malware family, first-seen date, and a partially-masked IP), and commits the result to `data/threat-feed.json`. The homepage (`js/script.js`) fetches that same-origin JSON file and renders it — real data, refreshed hourly, zero secrets exposed, zero cost.

**If the feed hasn't synced yet:** the panel says so plainly ("No real-time data yet...") instead of showing fake activity. It will also show that message if you open `index.html` directly from disk, since browsers block `fetch()` of local files — this only works once deployed to a real host.

### Setup steps (one-time)

1. Create a free abuse.ch account at [auth.abuse.ch](https://auth.abuse.ch/) (sign in with GitHub/Google/X/LinkedIn), then generate an **Auth-Key** from your profile.
2. In your GitHub repo: **Settings → Secrets and variables → Actions → New repository secret**. Name it `ABUSECH_AUTH_KEY`, paste the key.
3. The workflow at `.github/workflows/update-threat-feed.yml` runs automatically every hour once the repo is on GitHub (also triggerable manually from the Actions tab via "Run workflow"). It needs Actions enabled and the repo's default `GITHUB_TOKEN` to have write permission (Settings → Actions → General → Workflow permissions → "Read and write permissions").
4. First run may take up to an hour on the cron schedule, or trigger it manually to populate `data/threat-feed.json` immediately.

Note: exact Feodo Tracker request parameters can shift over time on abuse.ch's end — if the first run comes back empty, check `feodotracker.abuse.ch`'s current API docs against `scripts/fetch_threat_data.py` and adjust the header/field names if needed.

**Attribution:** data is courtesy of abuse.ch, used under their public/non-commercial terms — keep the "Source: abuse.ch Feodo Tracker" credit visible on the page.

## 3. Preview it locally

Double-click `index.html` — no server required for the rest of the site. The infrastructure map will show its "not reachable" empty state locally (see above); that's expected until it's deployed.

## 4. Host it for free

All three are $0/month for a site like this, forever, on their free tiers.

### Option A — GitHub Pages (needed anyway, for the Actions workflow above)
1. Create a free GitHub account and a new repository (e.g. `cybercrime-economy-village`).
2. Upload all files (`*.html`, `css/`, `js/`, `images/`, `data/`, `scripts/`, `.github/`) to the repo root.
3. Go to **Settings → Pages**. Set Source to "Deploy from a branch," branch `main`, folder `/ (root)`. Save.
4. Live in ~1 minute at `https://<your-username>.github.io/cybercrime-economy-village/`.

### Option B — Cloudflare Pages
Connect the same GitHub repo under **Workers & Pages → Create → Pages**, or upload the folder manually. You get `https://cybercrime-economy-village.pages.dev` free, with a fast global CDN. (The GitHub Action above still needs the repo on GitHub regardless of where you host the site itself.)

### Option C — Netlify
**Add new site → Deploy manually** (drag the folder in) or connect the GitHub repo for auto-deploy on every push, including the bot commits from the hourly data-refresh workflow.

## 5. Custom domain (optional, the only part that isn't free)

Hosting is free on all three options above. A custom domain (e.g. `cybercrimeeconomyvillage.org`) costs ~$10–20/year from a registrar — that part isn't avoidable. Staying on the free subdomain (`.github.io` / `.pages.dev` / `.netlify.app`) works fine too.

## 6. Making the forms real

Every form (contact, volunteer sign-up, CFP submission, newsletter) is a static placeholder that shows a demo alert on submit. Point the `<form>` at a free-tier service like **Formspree**, **Netlify Forms** (automatic if hosted on Netlify), or a **Google Form** embed to accept real submissions.

## 7. Why the contests are named what they are

Earlier drafts of this site borrowed contest formats and names from other real DEF CON villages (e.g. "Live Recon"). That's been removed entirely — **Underground Exchange CTF** and **Follow the Money** are original concepts built specifically around the economics angle of this village, not copies of anyone else's contest. Feel free to rename them further, just keep the underlying content your own.

## 8. Going further

- **Avoiding repeated nav/footer HTML:** a static site generator (Hugo, Jekyll, Eleventy) lets you write the header/footer once as a "partial" — still deployed the same free way above.
- **Real CTF scoreboard:** CTFd (self-hosted, free) or a CTF-as-a-service provider can replace the placeholder table in `contests.html`.
- **More threat-intel sources:** abuse.ch also runs URLhaus (malware URLs) and ThreatFox (general IOCs) under the same Auth-Key system — `scripts/fetch_threat_data.py` could be extended to blend those in for more variety.
