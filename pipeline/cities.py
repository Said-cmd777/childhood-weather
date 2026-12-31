"""Step 2. Towns with 20,000+ people, and every country, territory and region capital of any size (Overture Maps), their names in Arabic and English, and their height (AWS terrain tiles).
Needs numpy, pyarrow, pillow, numcodecs."""
import collections, io, math, os, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
from PIL import Image
RELEASE = "2026-12-16.0"
kw = dict(anonymous=True, region="us-west-2")
if os.environ.get("HTTPS_PROXY"): kw["proxy_options"] = os.environ["HTTPS_PROXY"]
if os.path.exists("/root/.ccr/ca-bundle.crt"): kw["tls_ca_file_path"] = "/root/.ccr/ca-bundle.crt"
f = pc.field
t = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme=divisions/type=division/", filesystem=fs.S3FileSystem(**kw), format="parquet").to_table(
    filter=(f("subtype") == "locality") & ((f("population") >= 20000) | f("capital_of_divisions").is_valid()),
    columns={"n": f("names", "primary"), "c": f("names", "common"), "cc": f("country"), "p": f("population"), "x": f("bbox", "xmin"), "y": f("bbox", "ymin"), "cap": f("capital_of_divisions")}).to_pylist()
t = [r for r in t if (r["p"] or 0) >= 20000 or any(c["subtype"] in ("country", "dependency", "region") for c in r["cap"])]
seen, L = set(), []
for r in sorted(t, key=lambda r: -(r["p"] or 0)):
    c = {a: b.replace("\u0640", "") for a, b in r["c"] or []}; k = (r["cc"], r["n"], round(r["x"], 1), round(r["y"], 1))
    if k in seen or not r["n"]: continue
    if (r["p"] or 0) < 20000 and any(q[3] == r["cc"] and q[2] == r["n"] and abs(q[5] - r["x"]) < .15 and abs(q[6] - r["y"]) < .15 for q in L): continue  # listed twice
    seen.add(k); L.append((c.get("en") or r["n"], c.get("ar") or "", r["n"], r["cc"], r["p"] or 0, r["x"], r["y"]))
Z = 9
def tile(x, y):
    n = 2 ** Z; fx = (x + 180) / 360 * n; fy = (1 - math.asinh(math.tan(math.radians(y))) / math.pi) / 2 * n
    return int(fx), int(fy), int(fx % 1 * 256), int(fy % 1 * 256)
by = collections.defaultdict(list)
for i, r in enumerate(L): a, b, px, py = tile(r[5], r[6]); by[a, b].append((i, px, py))
h = np.full(len(L), np.nan)
def job(k):
    for n in range(5):
        try:
            im = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f"https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{k[0]}/{k[1]}.png", timeout=40).read())).convert("RGB")).astype(float)
            break
        except Exception:
            if n == 4: raise
            time.sleep(2 ** n)
    e = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
    return [(i, e[py, px]) for i, px, py in by[k]]
with ThreadPoolExecutor(24) as ex:
    for r in ex.map(job, by):
        for i, v in r: h[i] = v
np.savez_compressed("cache/cities.npz", L=np.array(L, dtype=object), h=h)
print(len(L), "towns", len(by), "tiles; heights", np.nanmin(h), np.nanmedian(h), np.nanmax(h))
