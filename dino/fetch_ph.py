# download Poly Haven assets (CC0) into ./ : python3 fetch_ph.py <outdir>
import json, urllib.request, os, sys
out=sys.argv[1]; UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) Chrome/120'}
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60))
def dl(url,path):
    if os.path.exists(path) and os.path.getsize(path)>0: return
    os.makedirs(os.path.dirname(path),exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=600) as r, open(path,'wb') as f:
        while True:
            b=r.read(1<<20)
            if not b: break
            f.write(b)
f=get('https://api.polyhaven.com/files/kloppenheim_06_puresky'); dl(f['hdri']['8k']['hdr']['url'], os.path.join(out,'sky_8k.hdr'))
for name,res in (('island_tree_02','1k'),('fern_02','2k'),('grass_medium_01','1k'),('shrub_02','1k'),('island_tree_01','1k')):
    g=get('https://api.polyhaven.com/files/'+name)['gltf'][res]['gltf']; d=os.path.join(out,name)
    dl(g['url'], os.path.join(d,name+'.gltf'))
    for rel,x in g.get('include',{}).items(): dl(x['url'], os.path.join(d,rel))
for name in ('brown_mud_leaves_01','sparse_grass','forest_ground_04'):
    t=get('https://api.polyhaven.com/files/'+name)
    for key,short in (('Diffuse','diff'),('nor_gl','nor'),('Rough','rough')):
        if key in t: dl(t[key]['2k']['jpg']['url'], os.path.join(out,'tex',f'{name}_{short}.jpg'))
print('done')
