# download Poly Haven assets (CC0): python3 fetch_assets.py <outdir> <hdri_res e.g. 2k|4k|8k> [what: all|sky|earth]
import json, urllib.request, os, sys
out, HR = sys.argv[1], sys.argv[2]; WHAT = sys.argv[3] if len(sys.argv) > 3 else 'all'
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/120'}
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
def dl(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=600) as r, open(path, 'wb') as f:
        while True:
            b = r.read(1 << 20)
            if not b: break
            f.write(b)
if WHAT in ('all', 'sky'):
    for name in os.environ.get('SKIES', 'qwantani_sunrise_puresky').split(','):
        f = get('https://api.polyhaven.com/files/' + name); dl(f['hdri'][HR]['hdr']['url'], os.path.join(out, name + '.hdr'))
if WHAT == 'all':
    for name, res in (('island_tree_02', '1k'), ('island_tree_01', '1k'), ('shrub_02', '1k'), ('grass_medium_01', '1k')):
        g = get('https://api.polyhaven.com/files/' + name)['gltf'][res]['gltf']; d = os.path.join(out, name)
        dl(g['url'], os.path.join(d, name + '.gltf'))
        for rel, x in g.get('include', {}).items(): dl(x['url'], os.path.join(d, rel))
    for name in ('dry_ground_01', 'sandy_gravel_02'):
        t = get('https://api.polyhaven.com/files/' + name)
        for key, short in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')):
            if key in t: dl(t[key]['2k']['jpg']['url'], os.path.join(out, 'tex', f'{name}_{short}.jpg'))
print('done')
