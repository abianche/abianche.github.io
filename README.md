# abianche.github.io

[![CodeQL](https://github.com/abianche/abianche.github.io/actions/workflows/github-code-scanning/codeql/badge.svg)](https://github.com/abianche/abianche.github.io/actions/workflows/github-code-scanning/codeql)
[![pages-build-deployment](https://github.com/abianche/abianche.github.io/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/abianche/abianche.github.io/actions/workflows/pages/pages-build-deployment)

My personal page, live at **[abianche.github.io](https://abianche.github.io/)**.

[![Preview of the page](social_preview.png)](https://abianche.github.io/)

Plain HTML, CSS and JavaScript, with no frameworks, dependencies or build step.

- **English and Italian.** The page follows the device language until you pick one. `?lang=en` or `?lang=it` links straight to a language.
- **Light and dark themes.** The theme follows the device until you pick one.
- **Self-hosted fonts.** Instrument Serif and Geist are served from this repo.
- **Reduced motion.** Animations respect the `prefers-reduced-motion` setting.

## Run it locally

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Any static file server works.

## Where things are

| Path | What it is |
| --- | --- |
| `index.html` | The page, with the English text |
| `script.js` | Italian text, language and theme switches, clock, animations |
| `styles.css` | All styles, shared with the 404 page |
| `404.html` | The "page not found" page, with its own Italian text |
| `cv/` | The CV's content, layout and build script |
| `documents/` | The CV PDFs, built from `cv/` |
| `fonts/` | Font files and their licences |

To change a piece of text, edit the English in `index.html` and the string with the same `data-i18n` key in `script.js`.

## Update the CV

Edit `cv/cv.json`, then build the English and Italian PDFs in `documents/`:

```sh
node cv/build.mjs
```

It needs Node 22 or later and a Chromium-based browser (Chrome, Chromium, Brave or Edge). If yours isn't found, set `CHROME_PATH` to its executable.

- Text that differs by language is written as `{ "en": "…", "it": "…" }`. Anything else is shared by both.
- Dates are `YYYY-MM` or `YYYY`. Leave out `end` for something still going.
- The layout is in `cv/template.mjs` and `cv/style.css`.

Everything in this repo is public, so keep private details out of `cv.json`.

## Deployment

GitHub Pages publishes every push to `main`. The `.nojekyll` file makes it serve the files as they are.

## Licence

The code is under the [MIT License](LICENSE). The fonts are under the SIL Open Font License: [Geist](fonts/OFL-Geist.txt), [Instrument Serif](fonts/OFL-Instrument-Serif.txt).
