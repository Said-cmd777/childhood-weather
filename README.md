# Where did my childhood weather go? · أين ذهب طقس طفولتي؟

**Pick where and when you grew up. See the town that has that weather today.**

### [Try it with your own town](https://said-cmd777.github.io/childhood-weather/) · [جرّبها مع مدينتك](https://said-cmd777.github.io/childhood-weather/#baghdad-iq-1970)

![A map with an arrow from Toulouse to Millau, headed: Your childhood weather now lives in Millau, France](docs/en.png)

Grow up in Toulouse in the late 1970s, and your childhood weather now lives in Millau, 143 km away and 230 m higher up. Grow up in Baghdad, and it lives in Samarra.

Climate-twin maps usually look forward, to 2080. This one looks back, at your own years. 26,000 towns, Arabic and English, no server, no tracking.

**بالعربية:** اختر أين ومتى نشأت، وشاهد البلدة التي تعيش اليوم الطقس الذي عرفته صغيراً. من نشأ في بغداد أواخر السبعينيات، فإن طقس طفولته اليوم في سامراء.

![خريطة عليها سهم من بغداد إلى سامراء](docs/ar.png)

## Run it

```bash
cd site && python3 -m http.server 8000
```

Then open <http://localhost:8000>. Every push to `main` that changes `site` is published to GitHub Pages; any other static host works too.

## How it works

1. **Now:** average highs, lows and rain per season, 2013 to 2022, from ERA5 at 0.25°, corrected for each town's height.
2. **Then:** the same, plus how much the surrounding region changed since the years you were 5 to 14 (ERA5 at 1.5°, daily since 1959).
3. **Match:** the difference is measured in units of the town's own year-to-year swings. Among towns within 25% of the best match, the nearest one more than 20 km away wins. If home itself still qualifies, the weather has not moved.

## How far to trust it

| Check | Result |
|---|---|
| Warming since the 1970s against 152 European weather stations | mean error −0.04 °C; typical error 0.18 °C (highs), 0.33 °C (lows) |
| Same, 101 North American stations | mean error +0.31 °C (highs), −0.09 °C (lows); typical 0.40 and 0.58 °C |
| Towns whose 1970s weather has moved | 88% |
| Same test with no climate change (odd against even recent years) | 14% |
| Answers from odd-only and even-only childhood years within 150 km | 76% |

The town rows come from a sample of 1,500 towns weighted towards larger ones. Read the answer as an area, not one exact town. ERA5 night-time lows run about 1 to 2 °C warm against stations; this mostly cancels, because both sides of the comparison come from ERA5. The station check does not cover Arab countries. Wind, humidity and snow are not compared, and coasts and city heat are smoothed over.

## Rebuild the data

Several GB are streamed from public buckets and about 120 MB kept; no account needed.

```bash
cd pipeline && pip install -r requirements.txt && npm pack world-atlas@2.0.2 && tar xf world-atlas-2.0.2.tgz
python3 grids.py coarse && python3 grids.py fine && python3 cities.py && python3 build.py
python3 land.py package/land-50m.json && python3 validate.py
```

## Licences

Code: MIT. `site/data.json` is not covered by it:

- Weather: contains modified Copernicus Climate Change Service information (ERA5), via [WeatherBench 2](https://github.com/google-research/weatherbench2). Neither the European Commission nor ECMWF is responsible for any use of it.
- Towns: © OpenStreetMap contributors, Overture Maps Foundation, under [ODbL](https://opendatacommons.org/licenses/odbl/).
- Heights: [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Coastlines: Natural Earth, public domain.
