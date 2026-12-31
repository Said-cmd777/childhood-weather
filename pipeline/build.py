"""Step 3. Weather of every town now and in ten childhood decades -> ../site/data.json. Needs numpy, numcodecs."""
import base64, json, os, urllib.request
import numpy as np
from grids import raw, get_codec
S = [0, 1, 2, 3]; ERAS = list(range(1960, 2006, 5))        # first year of a 10-year childhood (ages 5-14)
z = np.load("cache/cities.npz", allow_pickle=True); L = z["L"]; h = np.maximum(z["h"], -430)
lon = np.array([r[5] for r in L], float) % 360; lat = np.array([r[6] for r in L], float)

def bil(g, la0, dla, dlo):                                  # g[..., lat, lon], bilinear
    i = (lat - la0) / dla; j = lon / dlo; i0 = np.clip(np.floor(i).astype(int), 0, g.shape[-2] - 2); j0 = np.floor(j).astype(int) % g.shape[-1]
    a, b = i - i0, j - np.floor(j); j1 = (j0 + 1) % g.shape[-1]
    return (g[..., i0, j0] * (1 - a) * (1 - b) + g[..., i0 + 1, j0] * a * (1 - b) + g[..., i0, j1] * (1 - a) * b + g[..., i0 + 1, j1] * a * b)

p = "cache/geo.npy"; STATIC = "https://storage.googleapis.com/weatherbench2/datasets/era5/1959-2022-full_37-1h-0p25deg-chunk-1.zarr-v2/"
if not os.path.exists(p):
    m = json.loads(raw(STATIC + "geopotential_at_surface/.zarray"))
    np.save(p, np.frombuffer(get_codec(m["compressor"]).decode(raw(STATIC + "geopotential_at_surface/0.0")), m["dtype"]).reshape(721, 1440) / 9.80665)
geo = np.load(p)
now = bil(np.load("cache/fine.npz")["x"].astype(float), 90, -.25, .25)        # season, var, town
now[:, :2] += 0.0065 * (bil(geo, 90, -.25, .25) - h) - 273.15
now[:, 2] = np.maximum(now[:, 2], 0) * 91.3 * 1000                             # mm per season
c = np.load("cache/coarse.npz"); x = c["x"].astype(float).transpose(0, 1, 2, 4, 3); la = c["lat"]
x[:, :, 2] = np.maximum(x[:, :, 2], 0) * 91.3 * 1000
yr = np.arange(1960, 2023); mean = lambda k: x[k].mean(0); N = (yr >= 2013); dla = la[1] - la[0]
sd = np.sqrt(np.diff(np.concatenate([x[:, :, :2], np.sqrt(x[:, :, 2:])], 2)[yr >= 1980], axis=0).var(0) / 2)   # year-to-year spread, trend removed
sd = bil(sd, la[0], dla, 1.5)
def past(k):                                                # now + how much the region changed
    d = np.empty_like(now); a, b = bil(mean(k), la[0], dla, 1.5), bil(mean(N), la[0], dla, 1.5)
    d[:, :2] = now[:, :2] + a[:, :2] - b[:, :2]; d[:, 2] = now[:, 2] * np.clip((a[:, 2] + 5) / (b[:, 2] + 5), .4, 2.5); return d
south = lat < 0                                             # winter first in both hemispheres
def flip(a): a = a.copy(); a[:, :, south] = a[[2, 3, 0, 1]][:, :, south]; return a
def feat(a): a = flip(a).copy(); a[:, 2] = np.sqrt(a[:, 2]); return a.reshape(12, -1).T
SD = flip(sd).reshape(12, -1).T; SD = np.maximum(SD, np.array([.6, .6, 1.2] * 4))
if __name__ == "__main__":
    q = lambda a, k, t: base64.b64encode(np.round(a * k).clip(np.iinfo(t).min, np.iinfo(t).max).astype(t).tobytes()).decode()
    F = [flip(past((yr >= e) & (yr < e + 10))) for e in ERAS]; W = flip(now)
    T = np.stack([(f[:, :2] - W[:, :2]) for f in F]); R = np.stack([f[:, 2] / np.maximum(W[:, 2], .01) for f in F])
    names = [[r[0], r[1], r[2] if r[2] not in (r[0], r[1]) else "", {"XG": "PS", "XW": "PS"}.get(r[3], r[3]) if r[0] != "Jerusalem" else "", int(r[4])] for r in L]
    out = {"eras": ERAS, "now": [2013, 2022], "towns": names, "lat": q(lat, 100, "<i2"), "lon": q((lon + 180) % 360 - 180, 100, "<i2"),
           "temp": q(W[:, :2].reshape(8, -1).T, 100, "<i2"), "alt": q(h, 1, "<i2"), "rain": q(W[:, 2].T, 10, "<u2"), "sd": q(SD, 40, "u1"),
           "dT": q(T.reshape(len(ERAS), 8, -1).transpose(2, 0, 1), 20, "i1"), "rR": q(R.transpose(2, 0, 1), 100, "u1")}
    os.makedirs("../site", exist_ok=True); json.dump(out, open("../site/data.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(L), "towns", os.path.getsize("../site/data.json") // 1024, "KB")
