# Mitra Safarinejadian — Portfolio

This project preserves the original single-page portfolio design and moves editable content into `data/portfolio.json`.

## Project structure

- `index.html` — portfolio markup and styles
- `js/app.js` — existing interactive behavior and rendering logic
- `data/portfolio.json` — profile, education, skills, experience, projects, and blog content
- `.pages.yml` — Pages CMS editor configuration
- `media/` — images uploaded through Pages CMS
- `assets/` — optional static assets

## Local preview

Because the page loads JSON with `fetch()`, open it through a local web server rather than double-clicking `index.html`.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## CMS

This repository is configured for the hosted Pages CMS at https://app.pagescms.org. Sign in with GitHub, install its GitHub App for the repository, and use the `.pages.yml` configuration in the repository root.

## Deployment

The project is intended for GitHub Pages. In the repository settings, enable Pages from the `main` branch and `/ (root)` folder.
