"""Step 4. ../site/data.json -> ../site/data.bin: the same numbers in about half the download. Needs numpy.

Towns are put in an order where neighbours on the map are neighbours in the file, then each number is stored as
the difference from the one before it. gzip does the rest. decode() in site/js/climate.js undoes it exactly."""
import base64, gzip, json, os
import numpy as np
TYPES = {"lat": "<i2", "lon": "<i2", "alt": "<i2", "temp": "<i2", "rain": "<u2", "sd": "u1", "dT": "i1", "rR": "u1"}
ERA = {"dT": 8, "rR": 4}                                    # values per childhood decade; each decade is stored as its change from the last

def hilbert(x, y, bits=16):                                 # position along a curve that visits every place without long jumps
    x, y, r, top, s = x.copy(), y.copy(), np.zeros(len(x), np.int64), (1 << bits) - 1, 1 << (bits - 1)
    while s:
        rx, ry = (x & s) > 0, (y & s) > 0; r += s * s * ((3 * rx) ^ ry)
        turn = ~ry; flip = turn & rx; x[flip] = top - x[flip]; y[flip] = top - y[flip]; x[turn], y[turn] = y[turn].copy(), x[turn].copy(); s >>= 1
    return r

def planes(u):                                              # 16-bit numbers: all low bytes, then all high bytes
    b = u.tobytes(); return b if u.itemsize == 1 else b[0::2] + b[1::2]

if __name__ == "__main__":
    d = json.load(open("../site/data.json")); n = len(d["towns"])
    A = {k: np.frombuffer(base64.b64decode(d[k]), t).reshape(n, -1) for k, t in TYPES.items()}
    o = np.argsort(hilbert((A["lon"][:, 0].astype(np.int64) + 18000) * 65535 // 36000, (A["lat"][:, 0].astype(np.int64) + 9000) * 65535 // 18000), kind="stable")
    body = [planes(o.astype("<u2"))]
    for k, a in A.items():
        signed, v = a.dtype.str.replace("u", "i"), a[o].astype(np.int64)
        if k in ERA: v[:, ERA[k]:] -= v[:, :-ERA[k]].copy()
        s = np.diff(v, axis=0, prepend=0 * v[:1]).T.astype(signed).astype(np.int64)        # wraps around, and so does decode()
        body.append(planes(np.where(s >= 0, 2 * s, -2 * s - 1).astype(a.dtype.str.replace("i", "u"))))
    head = {"n": n, "eras": d["eras"], "now": d["now"], "era": ERA, "parts": [[k, a.dtype.str[-2:], a.shape[1]] for k, a in A.items()], "towns": [[d["towns"][i][j] for i in o] for j in range(5)]}
    h = json.dumps(head, ensure_ascii=False, separators=(",", ":")).encode()
    with open("../site/data.bin", "wb") as f: f.write(gzip.compress(len(h).to_bytes(4, "little") + h + b"".join(body), 9, mtime=0))
    print(os.path.getsize("../site/data.bin") // 1024, "KB")
