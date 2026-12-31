# Where did my childhood weather go? · أين ذهب طقس طفولتي؟

**Pick where and when you grew up. See the town that has that weather today.**

### [Try it with your own town](https://said-cmd777.github.io/childhood-weather/) · [جرّبها مع مدينتك](https://said-cmd777.github.io/childhood-weather/#baghdad-iq-1970)

![A sun carries New York's 1970s weather across the map, year by year, to Cleveland](docs/demo.gif)

Grow up in New York in the late 1970s, and your childhood weather now lives in Cleveland, Ohio. Grow up in Baghdad, and it lives in Hit, up the Euphrates.

Climate-twin maps usually look forward, to 2080. This one looks back, at your own years. 27,000 towns, in English, Arabic, French and Spanish, with no server and no tracking.

- **Watch it leave.** Play or drag through the years. Every town lights up when its weather matches your childhood.
- **See it as you would have drawn it.** Your childhood appears in wax crayon, stroke by stroke, with the rain, snow and sun set by the real averages. Today is drawn plainly.
- **I was a boy, I was a girl.** An optional choice that redresses the whole page. One is street football: a mown pitch, chalk on tarmac, and a ball that bounces from town to town until the goal. The other is a sewing box: gingham, a running stitch, and a butterfly that leaves a flower at every stop. Press it again to go back. The weather and the answer never change.
- **Add a memory.** Write one line about that weather in your own words. It goes on your card and into your video, and stays on your device until you share it.
- **Compare generations.** Five childhoods in the same town, side by side.
- **Share it.** Your browser records a 9:16 video or draws a picture. Nothing is uploaded.

![The page: a headline on a blue sky beside a map with a timeline](docs/en.png)

![A child's crayon drawing of a snowy winter: a house, a tree, a snowman, and a small figure marked me](docs/window.png)

![The same journey in two worlds: a football pitch on the left, pink gingham with a butterfly on the right](docs/worlds.png)

**بالعربية:** اختر أين ومتى نشأت، وشاهد البلدة التي تعيش اليوم الطقس الذي عرفته صغيراً. من نشأ في بغداد أواخر السبعينيات، فإن طقس طفولته اليوم في هيت.

![خريطة عليها سهم من بغداد إلى هيت](docs/ar.png)

## Run it

```bash
cd site && python3 -m http.server 8000
```

Then open <http://localhost:8000>. Every push to `main` that changes `site` is published to GitHub Pages; any other static host works too.

## How it works

1. **Now:** average highs, lows and rain per season, 2016 to 2025, from ERA5 at 0.25° (2013 to 2022, moved on by the change since), corrected for each town's height.
2. **Then:** the same, plus how much the surrounding region changed since the years you were 5 to 14 (ERA5 at 1.5°, 1950 to 2025). Birth years run from 1945 to now.
3. **Match:** the difference is measured in units of the town's own year-to-year swings. Among towns within 25% of the best match, the nearest one more than 20 km away wins. If home itself still qualifies, the weather has not moved.
4. **The way there:** the same match is repeated for every year in between, using ten-year averages. Each stop is a town that matched at that time, chosen to keep the route short.

## How far to trust it

| Check | Result |
|---|---|
| Warming from the 1950s to today against 204 European weather stations | mean error −0.01 °C; typical error 0.27 °C |
| Same, 421 North American stations | mean error +0.50 °C; typical 0.61 °C |
| Warming from the 1970s, 362 European stations | mean error −0.01 °C; typical 0.22 °C |
| Same, 551 North American stations | mean error +0.44 °C; typical 0.54 °C |
| Same, 11 stations in Arab countries | mean error −0.16 °C; typical 0.39 °C |
| Towns whose 1970s weather has moved | 90% |
| Same test with no climate change (odd against even recent years) | 11% |
| Answers from odd-only and even-only childhood years within 150 km | 76% (1970s), 70% (1950s) |
| Date the weather left home, odd-only against even-only years (198 towns) | median gap 6 years; 67% within 10 |

The list holds towns of 20,000 people or more, and every regional capital of any size. The town rows come from a sample of 1,500 towns weighted towards larger ones. Read the answer as an area, not one exact town. The route is softer still: it can wander where many places are nearly alike, and leaving dates are good to about a decade. ERA5 night-time lows run about 1 to 2 °C warm against stations; this mostly cancels, because both sides of the comparison come from ERA5. Station records are raw, and in the United States changes in observing time are known to hide some warming, so part of that gap may not be ERA5's. ERA5 starts in 1940, but in the 1940s it runs 0.5 to 1 °C too cold in the United States, so the page starts at 1950. Few stations in Arab countries have long enough records. Wind, humidity and snow are not compared, and coasts and city heat are smoothed over.

## Rebuild the data

Several GB are streamed from public buckets and about 160 MB kept; no account needed.

```bash
cd pipeline && pip install -r requirements.txt && npm pack world-atlas@2.0.2 && tar xf world-atlas-2.0.2.tgz
python3 grids.py coarse && python3 grids.py long && python3 grids.py fine && python3 cities.py && python3 build.py
python3 land.py package/land-50m.json && python3 validate.py
```

`node pipeline/check_path.mjs`, from the project root, runs the page's own matching code on 240 towns. `node pipeline/check_search.mjs` checks that common spellings find their town.

## The code

Plain JavaScript modules, no build step: `climate.js` matches, `search.js` finds towns, `map.js` draws the journey, `crayon.js` the childhood drawing, `worlds.js` the boy, girl and plain looks, `scene.js` today's window, `film.js` the video. To add a language, copy one block in `site/js/text.js`.

## Licences

Code: MIT. `site/data.json` is not covered by it:

- Weather: contains modified Copernicus Climate Change Service information (ERA5), via [WeatherBench 2](https://github.com/google-research/weatherbench2) and [ARCO ERA5](https://github.com/google-research/arco-era5). Neither the European Commission nor ECMWF is responsible for any use of it.
- Towns: © OpenStreetMap contributors, Overture Maps Foundation, under [ODbL](https://opendatacommons.org/licenses/odbl/).
- Heights: [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Coastlines: Natural Earth, public domain.
