"""Fetch the aerial photograph the airport slice is measured against, into airport/ref/.

Usage, from the repository root:  python3 airport/tools/fetch-aerial.py
Needs ffmpeg on the path to stitch the tiles. Writes airport/ref/aerial.jpg (3584 x 2560, about 0.258 m per
pixel), aerial-small.jpg and aerial.json. The imagery is Esri World Imagery: it is for your own reference while
building, is not part of this repository, and must not be committed. Check Esri's terms of use before relying on
it for anything else, or substitute any aerial imagery you have the right to use and update AERIAL in kit.js.
"""
import concurrent.futures, json, math, pathlib, subprocess, urllib.request

REF = pathlib.Path(__file__).resolve().parent.parent / 'ref'
Z = 19
N_TILES = 2 ** Z
SOUTH, WEST, NORTH, EAST = 30.2000, -97.6656, 30.2056, -97.6566
tx = lambda lon: int((lon + 180) / 360 * N_TILES)
ty = lambda lat: int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * N_TILES)
x0, x1, y0, y1 = tx(WEST), tx(EAST), ty(NORTH), ty(SOUTH)

def get(job):
    r, c, x, y = job
    out = REF / 'tiles' / f'r{r:02d}_c{c:02d}.jpg'
    if out.exists() and out.stat().st_size > 500:
        return True
    req = urllib.request.Request(f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{Z}/{y}/{x}', headers={'User-Agent': 'airport-model-reference/0.1'})
    try:
        out.write_bytes(urllib.request.urlopen(req, timeout=30).read())
        return True
    except Exception as ex:
        print('failed', r, c, ex)
        return False

(REF / 'tiles').mkdir(parents=True, exist_ok=True)
jobs = [(r, c, x, y) for r, y in enumerate(range(y0, y1 + 1)) for c, x in enumerate(range(x0, x1 + 1))]
with concurrent.futures.ThreadPoolExecutor(8) as ex:
    ok = list(ex.map(get, jobs))
print('tiles', sum(ok), 'of', len(jobs))
cols, rows = x1 - x0 + 1, y1 - y0 + 1
lon_of = lambda x: x / N_TILES * 360 - 180
lat_of = lambda y: math.degrees(math.atan(math.sinh(math.pi - 2 * math.pi * y / N_TILES)))
json.dump({'zoom': Z, 'cols': cols, 'rows': rows, 'west': lon_of(x0), 'east': lon_of(x1 + 1), 'north': lat_of(y0), 'south': lat_of(y1 + 1)}, open(REF / 'aerial.json', 'w'), indent=1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-pattern_type', 'glob', '-i', str(REF / 'tiles' / '*.jpg'), '-filter_complex', f'tile={cols}x{rows}', '-frames:v', '1', '-q:v', '2', str(REF / 'aerial.jpg')], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(REF / 'aerial.jpg'), '-vf', 'scale=1900:-1', str(REF / 'aerial-small.jpg')], check=True)
print('wrote', REF / 'aerial.jpg')
