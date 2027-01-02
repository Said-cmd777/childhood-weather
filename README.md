# Where did my childhood weather go?

**Pick where and when you grew up. See the town that has that weather today.**

### [Try it with your own town](https://said-cmd777.github.io/childhood-weather/)

[اقرأ هذه الصفحة بالعربية](README.ar.md)

![Three versions of the same film: New York's 1970s weather travels to Cleveland as a football, a sun and a butterfly, then a child's drawing of a snowy day appears](docs/demo.gif)

Grow up in New York in the late 1970s, and your childhood weather now lives in Cleveland, Ohio. Grow up in Baghdad, and it lives in Hit, up the Euphrates.

Climate-twin maps usually look forward, to 2080. This one looks back, at your own years. It covers 27,000 towns and every birth year since 1945, in English, Arabic, French and Spanish.

## What you can do

- **Watch it leave.** Play or drag through the years as your weather moves from town to town.
- **See it drawn by a child.** Wax crayon, stroke by stroke, with rain, snow and sun set by the real averages.
- **Change the whole page.** "I was a boy" turns it into street football, "I was a girl" into a sewing box with a butterfly. Both are optional, and the answer stays the same.
- **Add a memory.** One line in your own words goes on your card and ends your video.
- **Compare generations.** Five childhoods in the same town, side by side.

Your browser makes the video and the card itself. There is no account, no server and no tracking, and nothing you write is uploaded.

![The page: a headline on a blue sky beside a map with a timeline](docs/en.png)

![The same journey in two worlds: a football pitch on the left, pink gingham with a butterfly on the right](docs/worlds.png)

## Is it right?

It compares seasonal highs, lows and rain from ERA5, the European record of past weather. "Today" is the average of 2016 to 2025.

- Checked against weather stations, the warming since the 1970s is typically off by 0.2 °C in Europe and 0.5 °C in North America, where it tends to overstate.
- Using only odd or only even childhood years, 76% of answers for the 1970s land within 150 km of each other. Read the answer as an area, not one exact town.
- With no climate change to find, the method still moves 11% of towns. For 1970s childhoods it moves 90%.

[The full method, every check and the known weak spots](docs/method.md)

## Run it yourself

```bash
git clone https://github.com/Said-cmd777/childhood-weather.git
cd childhood-weather/site && python3 -m http.server 8000
```

Then open <http://localhost:8000>. It is plain JavaScript with no build step and nothing to install.

## Help out

You don't need to write code. Tell us [whether the answer feels right for your town](https://github.com/Said-cmd777/childhood-weather/issues/new?template=town.yml), or correct the French or Spanish. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a language or a new look.

## Licences

Code: MIT. `site/data.json` and `site/data.bin`, the same numbers packed smaller, are not covered by it:

- Weather: contains modified Copernicus Climate Change Service information (ERA5), via [WeatherBench 2](https://github.com/google-research/weatherbench2) and [ARCO ERA5](https://github.com/google-research/arco-era5). Neither the European Commission nor ECMWF is responsible for any use of it.
- Towns: © OpenStreetMap contributors, Overture Maps Foundation, under [ODbL](https://opendatacommons.org/licenses/odbl/).
- Heights: [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Coastlines: Natural Earth, public domain.
