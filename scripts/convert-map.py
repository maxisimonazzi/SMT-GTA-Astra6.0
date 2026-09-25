import json, xml.etree.ElementTree as ET
from pathlib import Path
root=ET.parse('source-data/osm-raw.xml').getroot()
nodes={e.attrib['id']: {'lat':float(e.attrib['lat']),'lon':float(e.attrib['lon'])} for e in root.findall('node')}
els=[]
for e in root.findall('way'):
    tags={t.attrib['k']:t.attrib['v'] for t in e.findall('tag')}
    if not any(k in tags for k in ['highway','building','leisure','landuse','amenity','historic','tourism']): continue
    refs=[n.attrib['ref'] for n in e.findall('nd')]
    if not all(n in nodes for n in refs): continue
    els.append({'type':'way','id':int(e.attrib['id']),'tags':tags,'nodes':[int(n) for n in refs],'geometry':[nodes[n] for n in refs]})
for e in root.findall('node'):
    tags={t.attrib['k']:t.attrib['v'] for t in e.findall('tag')}
    if any(k in tags for k in ['tourism','historic']) or tags.get('highway')=='traffic_signals':
        els.append({'type':'node','id':int(e.attrib['id']),**nodes[e.attrib['id']],'tags':tags})
data={'source':'https://api.openstreetmap.org/api/0.6/map?bbox=-65.2148,-26.8400,-65.1930,-26.8210','license':'ODbL-1.0','downloaded':__import__('datetime').datetime.now(__import__('datetime').timezone.utc).date().isoformat(),'bounds':{'south':-26.84,'west':-65.2148,'north':-26.821,'east':-65.193},'elements':els}
Path('dist/data/osm.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False),encoding='utf-8')
buildings=[e for e in els if 'building' in e['tags']]
roads=[e for e in els if 'highway' in e['tags'] and e['type']=='way']
print(json.dumps({'elements':len(els),'buildings':len(buildings),'heights':len([e for e in buildings if 'height' in e['tags'] or 'building:levels' in e['tags']]),'roadWays':len(roads),'named':sorted(set(e['tags'].get('name','') for e in roads))},ensure_ascii=False))
for e in els:
    if any(s in e['tags'].get('name','').lower() for s in ['catedral','independencia','gobierno','histórica','san francisco','merced','yrigoyen','san martín']):
        print(json.dumps({'id':e['id'],'tags':e['tags'],'geometry':e.get('geometry',[])[:1],'lat':e.get('lat'),'lon':e.get('lon')},ensure_ascii=False))
