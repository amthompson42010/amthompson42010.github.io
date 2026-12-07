# amthompson42010.github.io

Personal portfolio for Alexander Thompson. Plain static HTML, CSS and JS — no build step.

```
index.html          page content
assets/style.css    styles
assets/main.js      copy-email button + animated contour background
favicon.svg
.nojekyll           tells GitHub Pages to serve files as-is
algoviz/            prebuilt AlgoViz app (source in ../algo-visualizer; rebuild with `npm run build:site` there)
```

## Publish to GitHub Pages

1. Create a **public** repo on GitHub named exactly `amthompson42010.github.io`.
2. From this folder:

   ```bash
   git init
   git add .
   git commit -m "Initial portfolio site"
   git branch -M main
   git remote add origin https://github.com/amthompson42010/amthompson42010.github.io.git
   git push -u origin main
   ```

3. In the repo, go to **Settings → Pages**, set **Source** to *Deploy from a branch*, branch `main`, folder `/ (root)`, and save.
4. After a minute or two the site is live at https://amthompson42010.github.io/

## Preview locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Updating

Edit `index.html`, then `git commit -am "Update" && git push`. GitHub Pages redeploys automatically.

## AlgoViz download counts

`algoviz/` is a prebuilt copy of the AlgoViz app (source in `../algo-visualizer`; rebuild with `npm run build:site` there).
Its source-code downloads are counted by a free public counter API. The **Sync AlgoViz download counts** workflow
(`.github/workflows/sync-download-counts.yml`) copies those counts into `algoviz/downloads.json` every hour and commits
the file when anything changed. Run it by hand from the Actions tab with *Run workflow*. Note: GitHub pauses scheduled
workflows after 60 days without repository activity; re-enable it from the Actions tab if that happens.
