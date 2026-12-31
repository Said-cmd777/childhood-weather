"""Step 4. Coastlines: land-50m.json from the npm package world-atlas 2.0.2 (Natural Earth, public domain) -> ../site/land.json"""
import json, sys
t = json.load(open(sys.argv[1])); sx, sy = t["transform"]["scale"]; tx, ty = t["transform"]["translate"]; A = []
for a in t["arcs"]:
    x = y = 0; o = []
    for dx, dy in a: x += dx; y += dy; o.append((round(x * sx + tx, 2), round(y * sy + ty, 2)))
    A.append(o)
def ring(r):
    o = []
    for i in r: a = A[i] if i >= 0 else A[~i][::-1]; o += a[1:] if o else a
    return o
R = []
for g in t["objects"]["land"]["geometries"]:
    for p in ([g["arcs"]] if g["type"] == "Polygon" else g["arcs"]): R += [ring(r) for r in p]
def unwrap(r):  # keep longitudes continuous across the date line
    o = [r[0]]
    for x, y in r[1:]:
        while x - o[-1][0] > 180: x -= 360
        while x - o[-1][0] < -180: x += 360
        o.append((round(x, 2), y))
    return o
R = [unwrap(r) for r in R if max(q[1] for q in r) > -60]
R = [r for r in R if max(q[0] for q in r) - min(q[0] for q in r) > .08]
json.dump([[c for q in r for c in q] for r in R], open("../site/land.json", "w"), separators=(",", ":")); print(len(R), "rings")
