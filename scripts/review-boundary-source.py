"""Inspect a public source dataset with GEOS C API. Not an application/PostGIS test.

Windows tool environment: Shapely 2.1.2 wheel supplies GEOS DLLs. We use the C API
directly; NumPy/Python geometry bindings are not needed for this source review.
"""
from pathlib import Path
import ctypes as c
import hashlib, json, os, sys
from datetime import datetime, timezone
from importlib.metadata import distribution, version

root=Path(__file__).resolve().parents[1]
folder=root/'docs/engineering/evidence/boundary-source'
dlls=Path(distribution('shapely').locate_file('shapely.libs'))
with os.add_dll_directory(str(dlls)):
    lib=c.CDLL(str(next(dlls.glob('geos_c-*.dll'))))
def fn(name,ret,*args):
    f=getattr(lib,name); f.restype=ret; f.argtypes=list(args); return f
ptr=c.c_void_p
ctx=fn('GEOS_init_r',ptr)()
reader=fn('GEOSGeoJSONReader_create_r',ptr,ptr)(ctx)
parse=fn('GEOSGeoJSONReader_readGeometry_r',ptr,ptr,ptr,c.c_char_p)
destroy=fn('GEOSGeom_destroy_r',None,ptr,ptr)
source=folder/'geoBoundaries-SAU-ADM0.geojson'
data=json.loads(source.read_text(encoding='utf-8'))
assert len(data['features'])==1
geo=data['features'][0]['geometry']
g=parse(ctx,reader,json.dumps(geo).encode())
assert g, 'GEOS cannot parse source geometry'
valid=bool(fn('GEOSisValid_r',c.c_byte,ptr,ptr)(ctx,g))
reason=fn('GEOSisValidReason_r',ptr,ptr,ptr)(ctx,g)
valid_reason=c.string_at(reason).decode()
fn('GEOSFree_r',None,ptr,ptr)(ctx,reason)
covers=fn('GEOSCovers_r',c.c_byte,ptr,ptr,ptr)
fixtures=[('Riyadh interior',[46.6753,24.7136],True,'Engineering city sanity point; not surveyed control'),
          ('Jeddah interior',[39.1925,21.4858],True,'Engineering city sanity point; not surveyed control'),
          ('Farasan Al-Kosar study location',[42.148583,16.670778],True,'https://pmc.ncbi.nlm.nih.gov/articles/PMC7442752/'),
          ('Dubai exterior',[55.2708,25.2048],False,'Engineering exterior sanity point; not surveyed control')]
# A vertex tests inclusion of the dataset edge, not real-world boundary accuracy.
first=geo['coordinates'][0][0][0] if geo['type']=='MultiPolygon' else geo['coordinates'][0][0]
fixtures.append(('Exact source vertex',first,True,'Same source geometry; topology edge check only'))
out=[]
for name,xy,expected,ref in fixtures:
    p=parse(ctx,reader,json.dumps({'type':'Point','coordinates':xy}).encode())
    result=covers(ctx,g,p); assert result!=2, 'GEOS covers exception'
    out.append({'name':name,'lonLat':xy,'source':ref,'expectedCovers':expected,'observedCovers':bool(result),'result':'PASS' if bool(result)==expected else 'FAIL'})
    destroy(ctx,p)
def points(node):
    if len(node)>=2 and isinstance(node[0],(int,float)): return [node]
    return [p for n in node for p in points(n)]
pts=points(geo['coordinates'])
report={'scope':'Offline public source geometry inspection only; no application, PostgreSQL/PostGIS, official boundary or accuracy certification',
        'observedAt':datetime.now(timezone.utc).isoformat(),'shapelyWheel':version('shapely'),
        'geos':fn('GEOSversion',c.c_char_p)().decode(),'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),
        'bytes':source.stat().st_size,'geometryType':geo['type'],'parts':len(geo['coordinates']) if geo['type']=='MultiPolygon' else 1,
        'coordinateCount':len(pts),'bbox':[min(p[0] for p in pts),min(p[1] for p in pts),max(p[0] for p in pts),max(p[1] for p in pts)],
        'isValid':valid,'validityReason':valid_reason,'fixtures':out,
        'geodeticAccuracyMetres':None,'officialStatus':'not asserted','applicationAcceptance':'NOT RUN'}
(folder/'inspection.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
destroy(ctx,g); fn('GEOSGeoJSONReader_destroy_r',None,ptr,ptr)(ctx,reader); fn('GEOS_finish_r',None,ptr)(ctx)
sys.exit(0 if valid and all(r['result']=='PASS' for r in out) else 1)
