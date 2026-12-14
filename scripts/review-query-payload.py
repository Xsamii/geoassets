"""Measure fixture JSON/gzip bytes only, never application/search latency."""
from pathlib import Path
from datetime import datetime, timezone
import gzip, json, sys
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
api=json.loads((root/'docs/engineering/openapi.json').read_text(encoding='utf-8'))
schema={'$defs':api['components']['schemas'],**api['components']['schemas']['AssetSearchResult']}
schema=json.loads(json.dumps(schema).replace('#/components/schemas/','#/$defs/'))
validator=Draft202012Validator(schema)
out=[]
for count in (10000,50000):
    for label,name in [('illustrative-bilingual','عمود إنارة Lighting pole '),('maximum-UTF8-name','🌳'*100)]:
        items=[{'id':i,'assetNumber':f'GA-{i}','name':name,'categoryId':i%20+1,
                'condition':['good','maintenance','out_of_service'][i%3],
                'location':{'type':'Point','coordinates':[46.6753+(i%100)*.0001,24.7136+(i//100)*.0001]},
                'registeredAt':'2026-12-01T09:00:00Z','version':1} for i in range(1,count+1)]
        result={'queryId':'00000000-0000-4000-8000-000000000001','asOf':'2026-12-14T00:00:00Z','totalMatches':count,'filter':{},'items':items}
        validator.validate(result)
        raw=json.dumps(result,ensure_ascii=False,separators=(',',':')).encode('utf-8')
        compressed=gzip.compress(raw,mtime=0)
        out.append({'assets':count,'fixture':label,'nameUnicodeScalars':len(name),'jsonBytes':len(raw),'gzipBytes':len(compressed),'allItemsContractValidation':'PASS (schema/fixture only)'})
report={'scope':'Offline deterministic fixture serialization byte counts only; repeated names compress unusually well. Not measured API/DB/browser/memory/network latency or production payload distribution.',
        'observedAt':datetime.now(timezone.utc).isoformat(),'python':sys.version,'method':'JSON Schema validated entire fixture against current AssetSearchResult/$defs; UTF8 minified JSON ensure_ascii=False; gzip default level9 mtime0; repeated names','specSha256':__import__('hashlib').sha256((root/'docs/engineering/openapi.json').read_bytes()).hexdigest(),'measurements':out,'applicationAcceptance':'NOT RUN'}
path=Path(__file__).resolve().parents[1]/'docs/engineering/evidence/query-payload-analysis.json'
path.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
print(json.dumps(out,ensure_ascii=False))
