# Contributing

Issues are welcome in Arabic, English, French or Spanish.

## Without code

- **Your town.** Say [whether the answer feels right](https://github.com/Said-cmd777/childhood-weather/issues/new?template=town.yml). Places near mountains, coasts and deserts help most, because those are the hardest.
- **Wording.** No native speaker has reviewed the French and Spanish yet. Corrections are very welcome.

## Add a language

1. In `site/js/text.js`, copy the `en` block, give it your language code and translate it.
2. Run `node pipeline/check_text.mjs`. It lists anything missing. The language menu updates itself.

## Add a look

A look is one entry in `site/js/worlds.js`: its colours, its fonts, and the thing that carries the weather across the map. Its styles are in `site/style.css` under `[data-world=name]`, and its child is drawn in `site/js/crayon.js`.

## The code

Plain JavaScript modules in `site/js`, with no build step:

| File | What it does |
|---|---|
| `climate.js` | loads the data and finds the match |
| `search.js` | finds towns, however they are spelled |
| `map.js` | draws the journey |
| `crayon.js` | draws childhood |
| `scene.js` | draws today's window |
| `worlds.js` | the boy, girl and plain looks |
| `film.js` | records the video |
| `main.js` | connects the page |

## Before a pull request

```bash
node pipeline/check_text.mjs
node pipeline/check_data.mjs
node pipeline/check_search.mjs
node pipeline/check_path.mjs
```

GitHub runs the same checks. If you change the matching, also rerun `pipeline/validate.py` and update the figures in `docs/method.md`.
