# CyberCrime Economy Village

A static website for the CyberCrime Economy Village — a community studying the *business* of cybercrime: how it's supplied, priced, laundered, and disrupted. Plain HTML/CSS/JS, no build tools and no framework. The two contests (Underground Exchange CTF, Follow the Money) and the "Focus Areas" framing are original to this site.

## Status

- **Private, not hosted yet — by design.** The site is kept in a private repo and is not published anywhere while village proposals are still in progress. It goes live only once an appearance is accepted and official.
- **Develop and preview locally** (see below). The private GitHub repo is the backup and version history.
- Hosting can be switched on later in a couple of minutes with no rework (see "Hosting later").

## Tech

- Hand-written HTML, one shared CSS file (`css/style.css`), one JS file (`js/script.js`).
- [three.js](https://threejs.org/) is loaded from a CDN on each page for the animated footer wave. Everything else is dependency-free.
- JS features: scroll-reveal, mobile nav + dropdowns, tab panels, demo form handlers, a full-page particle network (`#bgCanvas`), the typed hero terminal, and the footer wave.
- No build step. Edit a file, refresh the browser.

## Site map

| Page | Sections |
|---|---|
| `index.html` | Hero + typed terminal, hero art band, About summary (`#about`), Focus Areas (`#focus`), Programs highlight (`#events-highlight`), Contests highlight (`#contests-highlight`), Stats, Open Calls (`#community`), Sponsors preview (`#sponsors-preview`) |
| `about.html` | About, Team (`#team`), Media (`#media`), Code of Conduct (`#coc`), Contact (`#contact`) |
| `events.html` | Upcoming Events (`#upcoming`), Resources (`#resources`), On the Floor (`#village-events`), Past Events by year (`#past`) |
| `contests.html` | Underground Exchange CTF (`#ctf`), Follow the Money (`#follow-the-money`), Scoreboards (`#scoreboards`) |
| `volunteers.html` | Why volunteer, open roles, sign-up form |
| `cfp.html` | Topics wanted, submission guidelines & dates, submission form |
| `sponsors.html` | Sponsorship tiers & current sponsors (`#sponsors`), Support/donate (`#support`), Shop (`#shop`) |
| `ethics.html` | Village ethics code & data-handling standard |

The nav "Home" link is labelled **Welcome CCEV**. Events are intentionally kept on the events page only — they are not duplicated on other pages.

All pages share the same header (dropdown nav) and footer (quick links, about links, Connect socials — Discord, LinkedIn, YouTube, GitHub, Signal — and a newsletter signup). If you rename a section, update the nav/footer in every HTML file.

## Assets

```
css/style.css              one stylesheet for the whole site
js/script.js               all behaviour + animations
images/logo.svg            current site logo (header/footer)
images/hero-art.svg        hero illustration
images/fa-*.svg            focus-area icons
images/art-*.svg           per-page / spot illustrations
images/icon-*.svg          contest icons
logo-concept-*.svg         logo design explorations (not used on the site; safe to delete)
```

## Customizing the content

Placeholders are wrapped in double brackets, e.g. `[[ Replace with... ]]` and `[[N]]`. Search each HTML file for `[[` to find them all. The events "Resources" cards and the stat counts are placeholders on purpose.

- Brand colors: edit `--accent` / `--accent-2` / `--gold` at the top of `css/style.css`.
- Social links in the footer use `#` placeholders — point them at the real Discord / LinkedIn / YouTube / GitHub / Signal.
- Cache-busting: CSS/JS are linked with a `?v=<timestamp>` query string that gets bumped on each change so browsers don't serve stale files.

## Preview it locally

Python is the simplest option (no install needed on most machines):

```powershell
# from the project folder
python -m http.server 8080 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8080/>. It only listens on your machine, so it stays private. Hard-refresh (Ctrl+F5) after edits.

You can also just double-click `index.html` to open it via `file://` — fine for layout checks.

## Making the forms real

Every form (contact, volunteer, CFP, newsletter) is a static placeholder that shows a demo alert on submit. Point each `<form>` at a free service like Formspree, a Google Form, or Netlify Forms (if hosted on Netlify) to collect real submissions.

## Hosting later

When the village is official and you want a live URL, pick one — all free except a custom domain:

- **GitHub Pages** — because the repo is named `cybercrimeeconomyvillage.github.io`, enabling Pages serves it at `https://cybercrimeeconomyvillage.github.io/`. Free Pages requires a **public** repo; private Pages needs GitHub Pro.
- **Netlify / Vercel / Cloudflare Pages** — connect the (private) repo and it auto-deploys on every push to a `*.netlify.app` / `*.vercel.app` / `*.pages.dev` URL. Repo can stay private.
- A **custom domain** (e.g. `cybercrimeeconomyvillage.org`) is the only part that costs money (~$10–20/yr).

With any of these, every `git push` redeploys automatically — no manual step.

## Notes

- **Contests are original.** Underground Exchange CTF and Follow the Money were built specifically around this village's economics angle, not copied from another village.
- **Reducing repeated nav/footer HTML:** a static site generator (Eleventy, Hugo, Jekyll) lets you write the header/footer once as a partial — still deploys the same free way.
- **Real CTF scoreboard:** CTFd (self-hosted, free) can replace the placeholder scoreboard table in `contests.html`.
