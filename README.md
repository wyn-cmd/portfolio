# Wynston Wong - Portfolio

Personal portfolio site for myself.

Live site: https://wyn-cmd.github.io/portfolio/

Plain HTML, CSS & JavaScript. No build step, no dependencies, no framework, no package manager. Clone it & open `index.html`.

## Pages

- `index.html` - introduction, profile summary, six selected projects, featured sift-code, Libertum & Miso Chat showcases, three focus areas & event highlights
- `projects/index.html` - all 70 public GitHub projects worth showing, split into security & forensics, AI & machine learning, systems & tooling, & coursework, with filter buttons, grep search & deep links (e.g. `projects/#sift-code`, `projects/#libertum`, `projects/#pagewren`, `projects/#miso-chat`)
- `experience/index.html` - education, work, the ten skill areas, competition results, leadership & volunteering, & referees
- `contact/index.html` - contact channels & the kind of work I am looking for

## Structure

Each page is a directory holding its own `index.html`, so the URLs carry no file extension. GitHub Pages serves `/experience/` from `experience/index.html`, & `/experience` redirects to the trailing-slash form on its own.

```
index.html              home
projects/index.html
experience/index.html
contact/index.html
style.css               design tokens for both palettes, then components & responsive rules
script.js               theme toggle, mobile navigation, project filter & grep, hover previews, photo decks, scroll reveal
data/pinned.json        pinned GitHub repos, read by the home & projects pages
data/languages.json     >2% language breakdowns per repo (ignoring "Other"), read by the home & projects pages
data/blacklist.json     repos hidden from the portfolio (e.g. "wyn-cmd")
scripts/update-pinned.mjs  refreshes data/pinned.json (run daily by .github/workflows/update-pinned.yml)
scripts/update-languages.mjs  refreshes data/languages.json (run daily by .github/workflows/update-pinned.yml)
assets/                 profile, sift-code & Pagewren screenshots, MUNch CTF & Singapore Model Parliament 2026 photos
```

`style.css` & `script.js` sit at the root & every page references them with a path relative to its own depth: `style.css` from the home page, `../style.css` from the three subpages. Those paths are relative on purpose so the site works unchanged whether it is served from a domain root, from a project subpath like `https://wyn-cmd.github.io/portfolio/`, or opened straight off disk. Root-absolute paths such as `/style.css` break the project-subpath case.

## Running it locally

Opening `index.html` directly works. To preview it the way GitHub Pages serves it, including the extensionless directory URLs, run a static server from this folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000/ & http://localhost:8000/projects/.

## Design notes

- Light & dark palettes are driven by `data-theme` on the `<html>` element. Dark is the default. The choice is stored under the `portfolio-theme` key in localStorage & applied by a small inline script in each page head, before first paint, so there is no flash of the wrong palette.
- Motion respects `prefers-reduced-motion`.
- The design uses Schibsted Grotesk & JetBrains Mono, one blue/cyan accent, and 2 or 3 drifting ambient background circles chosen on load.
- Photo & screenshot galleries (`data-deck`) flip like a deck of cards on click & every 10 seconds, with Prev/Next controls and an Enlarge lightbox; inside Results & Project drop-downs (`data-gallery`) they show as a grid when they fit.
- The site has no external runtime dependencies beyond an optional Google Fonts link. It falls back to a system font stack offline.

## Maintenance notes

- Add a project by copying an existing card in `projects/index.html` & setting `data-category` to `security`, `ai`, `systems` or `coursework`. The filter buttons pick it up automatically.
- Add a page as `pagename/index.html`, reference the shared assets as `../style.css` & `../script.js`, then add it to the four nav blocks & both footer link lists.
- Project counts are written by hand: the "All 70" filter button, the headline on the projects page & the stat blocks. Update them when the count changes.
- To hide a repository from the portfolio, add its name to `data/blacklist.json`.
- To link a live project webpage, add `data-live="<url>"` (and optionally `data-shot="<screenshot-path>"`) to the project's `<details>` in `projects/index.html` and add a `.proj__live-link` in its `.proj__panel`. Any project with `data-live` links directly to its product/project page on the home table instead of its GitHub repo.
- Referee entries list names & roles only, on purpose. Do not add personal phone numbers or email addresses to this site.

## Content sources

Material came from public repositories under [wyn-cmd](https://github.com/wyn-cmd), & from my LinkedIn profile at [linkedin.com/in/wynston-wong-290189304](https://www.linkedin.com/in/wynston-wong-290189304/).
