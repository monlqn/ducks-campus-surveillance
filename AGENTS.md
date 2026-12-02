## This branch

A plain HTML, CSS and JavaScript site for GitHub Pages: no framework, no build step (the course brief forbids one).
The old Astro + React app lives on `main`; read its files with `git show main:<path>` when porting.

## Development

Serve the repo root with any static server, for example:

```
python3 -m http.server 8000
```

then open http://localhost:8000/. ES modules do not load from `file://`.

Run the checks with `node --test` (Node 20+, no dependencies to install).

## Rules

- Four pages only: `index.html`, `simulator.html`, `model.html`, `references.html`.
- Links are relative (`./model.html`), never root-absolute (`/model.html`), so the site works under `user.github.io/<repo>/`.
- The model lives in `js/model.js`, sources in `js/references.js`. Pages are generated from them; do not copy rule text into HTML.
- All scores are hypothetical; never present them as predictions.
