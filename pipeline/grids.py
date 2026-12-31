"""Step 1. ERA5 seasons from the public WeatherBench 2 bucket (no account needed). Streams several GB, keeps ~115 MB.
  python3 grids.py coarse   1.5 degree, every year 1960-2022: how each season changed
  python3 grids.py long     1.5 degree, 1950-1959 and 2023-2025 from ARCO ERA5, every third day, plus six years of overlap
                            (not 1940-1949: there ERA5 runs 0.5 to 1 C too cold in the United States against stations)
  python3 grids.py fine     0.25 degree, 2013-2022: what the weather is like now
Needs numpy, numcodecs."""
import json, os, sys, time, urllib.request, datetime as dt
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from numcodecs import get_codec
B = "https://storage.googleapis.com/weatherbench2/datasets/"
COARSE = B + "era5_daily/1959-2023_01_10-1h-240x121_equiangular_with_poles_conservative.zarr/"
FINE = B + "era5_weekly/1959-2023_01_10-full_37-1h-0p25deg-chunk-1-s2s.zarr/"  # 7-day windows, one starting each day
VARS = ["2m_temperature_max", "2m_temperature_min", "total_precipitation_24hr"]

def raw(url):
    for k in range(5):
        try: return urllib.request.urlopen(url, timeout=60).read()
        except Exception:
            if k == 4: raise
            time.sleep(2 ** k)

META = {}
def chunk(root, var, idx):
    m = META.get((root, var)) or META.setdefault((root, var), json.loads(raw(f"{root}{var}/.zarray")))
    a = np.frombuffer(get_codec(m["compressor"]).decode(raw(f"{root}{var}/{idx}")), m["dtype"])
    return a.reshape(m["chunks"])

def season(d):  # Dec counts towards the next year's winter; 0 = Dec-Feb ... 3 = Sep-Nov
    return d.year + (d.month == 12), (d.month % 12) // 3

def coarse():
    n0 = dt.date(1959, 1, 1); N = 23386
    out = np.zeros((63, 4, 3, 240, 121)); cnt = np.zeros((63, 4))
    days = [season(n0 + dt.timedelta(i)) for i in range(N)]
    for y, s in days:
        if 1960 <= y <= 2022: cnt[y - 1960, s] += 1
    def job(a):
        v, c = a; x = chunk(COARSE, VARS[v], f"{c}.0.0"); r = {}
        for j in range(min(48, N - c * 48)):
            y, s = days[c * 48 + j]
            if 1960 <= y <= 2022: r[y, s] = r.get((y, s), 0) + x[j].astype("f8")
        return v, r
    with ThreadPoolExecutor(16) as ex:
        for v, r in ex.map(job, [(v, c) for v in range(3) for c in range((N + 47) // 48)]):
            for (y, s), a in r.items(): out[y - 1960, s, v] += a
    np.savez_compressed("cache/coarse.npz", x=(out / cnt[:, :, None, None, None]).astype("f4"),
        lat=np.frombuffer(get_codec(json.loads(raw(COARSE+"latitude/.zarray"))["compressor"]).decode(raw(COARSE+"latitude/0")), "f8"))

def fine():
    n0 = dt.date(1958, 12, 26); a = dt.date(2012, 12, 1); b = dt.date(2022, 11, 30)
    steps = [a + dt.timedelta(7 * i) for i in range((b - a).days // 7 + 1)]
    out = np.zeros((4, 3, 721, 1440)); cnt = np.zeros(4)
    for d in steps: cnt[season(d + dt.timedelta(3))[1]] += 1
    def job(t):
        v, d = t; return v, season(d + dt.timedelta(3))[1], chunk(FINE, VARS[v], f"{(d - n0).days}.0.0")[0]
    todo = [(v, d) for v in range(3) for d in steps]
    with ThreadPoolExecutor(12) as ex:
        for i in range(0, len(todo), 48):
            for v, s, x in ex.map(job, todo[i:i + 48]): out[s, v] += x
    np.savez_compressed("cache/fine.npz", x=(out / cnt[:, None, None, None]).astype("f4"))

ARCO = "https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/"
OVERLAP = [1960, 1961, 1962, 2020, 2021, 2022]             # also in the coarse file, to line the two up
LONG = list(range(1950, 1960)) + [2023, 2024, 2025] + OVERLAP

def to_coarse(a):                                          # 0.25 degree, north first -> lon, lat (south first) at 1.5 degree
    a = np.roll(a, 2, 1).reshape(721, 240, 6)[:, :, :5].mean(2)
    a = np.pad(a, ((2, 3), (0, 0)), "edge").reshape(121, 6, 240)[:, :5].mean(1)
    return a[::-1].T

def one_year(y):                                           # season means of highest and lowest of 4 hours, and of rain in 8 hours
    if os.path.exists(f"cache/long/{y}.npy"): return
    out = np.zeros((4, 3, 240, 121)); n = np.zeros(4)
    def job(i):
        d = dt.date(1900, 1, 1) + dt.timedelta(i); h = i * 24
        t = np.stack([to_coarse(chunk(ARCO, "2m_temperature", f"{h + k}.0.0")[0]) for k in (0, 6, 12, 18)])
        r = np.mean([to_coarse(chunk(ARCO, "total_precipitation", f"{h + k}.0.0")[0]) for k in range(1, 24, 3)], 0) * 24
        return season(d)[1], np.stack([t.max(0), t.min(0), r])
    a, b = (dt.date(y - 1, 12, 1) - dt.date(1900, 1, 1)).days, (dt.date(y, 12, 1) - dt.date(1900, 1, 1)).days
    days = [i for i in range(a, b) if i % 3 == 0]
    for v in ("2m_temperature", "total_precipitation"): META[ARCO, v] = json.loads(raw(f"{ARCO}{v}/.zarray"))
    with ThreadPoolExecutor(20) as ex:
        for s, v in ex.map(job, days): out[s] += v; n[s] += 1
    np.save(f"cache/long/{y}.npy", (out / n[:, None, None, None]).astype("f4"))

def long():
    from multiprocessing import Pool
    os.makedirs("cache/long", exist_ok=True); Y = [int(v) for v in sys.argv[2:]] or LONG
    with Pool(4) as p:
        for _ in p.imap_unordered(one_year, Y, chunksize=1): pass

if __name__ == "__main__":
    t = time.time(); {"coarse": coarse, "fine": fine, "long": long}[sys.argv[1]](); print(sys.argv[1], round(time.time() - t), "s")
