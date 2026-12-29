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
| `documents/` | The CV |
| `fonts/` | Font files and their licences |

To change a piece of text, edit the English in `index.html` and the string with the same `data-i18n` key in `script.js`.

## Deployment

GitHub Pages publishes every push to `main`. The `.nojekyll` file makes it serve the files as they are.

## Licence

The code is under the [MIT License](LICENSE). The fonts are under the SIL Open Font License: [Geist](fonts/OFL-Geist.txt), [Instrument Serif](fonts/OFL-Instrument-Serif.txt).
