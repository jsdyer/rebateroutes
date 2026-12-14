"""Keep an attributed discovery edition separate from the reviewed route guides."""
from datetime import date, datetime, timezone
import json
from pathlib import Path
import re
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1] / 'web/data'
SOURCE = 'https://rebatehub.ca/data/rebates.json'
FIELDS = ['id','name','jurisdictions','categories','regions','audience','administrator','status',
          'deadline','officialUrl','url','lastVerified','homeTypes','requiresPreapproval','requiresAudit','summary']
CHANGE = {'name':'Program name','status':'Intake','deadline':'Deadline','jurisdictions':'Coverage',
          'categories':'Upgrades','regions':'Local areas','audience':'Audience','homeTypes':'Home types',
          'requiresPreapproval':'Preapproval','requiresAudit':'Assessment','officialUrl':'Official link',
          'summary':'Summary','administrator':'Administrator'}

def validate(data):
    if data['license']['name']!='CC BY 4.0' or data['source']!='https://rebatehub.ca/data':
        raise ValueError('Review RebateHub attribution and licence')
    date.fromisoformat(data['updatedAt'])
    seen=set()
    for p in data['programs']:
        if not re.fullmatch(r'[a-z0-9-]+',p['id']) or p['id'] in seen: raise ValueError('Bad program ID')
        seen.add(p['id'])
        for k in ['name','administrator','summary']:
            if not isinstance(p[k],str) or not p[k].strip(): raise ValueError('Missing '+k)
        for k in ['officialUrl','url']:
            url=urlsplit(p[k])
            if url.scheme!='https' or not url.hostname or url.username is not None: raise ValueError('Invalid program link')
        for k in ['categories','audience','jurisdictions','regions','homeTypes']:
            terms=p.get(k)
            if k in ('regions','homeTypes') and terms is None: continue
            if not isinstance(terms,list) or any(not isinstance(x,str) for x in terms): raise ValueError('Invalid '+k)
        for k in ['requiresPreapproval','requiresAudit']:
            if p.get(k) is not None and not isinstance(p[k],bool): raise ValueError('Invalid '+k)
        if p['status'] not in ['open','closing-soon','waitlist','upcoming','closed']: raise ValueError('Unknown intake')
        if p.get('deadline'): date.fromisoformat(p['deadline'])
        date.fromisoformat(p['lastVerified'])
    if not seen or len(seen)!=data['count']: raise ValueError('Incomplete edition')

def project(data, previous=None):
    validate(data)
    records=[{key:p.get(key) for key in FIELDS} for p in data['programs']]
    result={k:data[k] for k in ['license','source','attribution','updatedAt','count']}
    result.update(programs=records,changes={},removed=[],comparedWith=None)
    if not previous: return result
    if data['updatedAt']<previous['updatedAt'] or len(records)<.8*previous['count']:
        raise ValueError('Unexpected drop or older edition')
    before={p['id']:p for p in previous['programs']}
    for row in records:
        prior=before.pop(row['id'],None)
        diff={CHANGE[k]:[prior.get(k),row[k]] for k in CHANGE if prior.get(k)!=row[k]} if prior else {'New listing':[]}
        if diff: result['changes'][row['id']]=diff
    if result['changes'] or before:
        result.update(removed=[r['name'] for r in before.values()],comparedWith=previous['updatedAt'])
    else:
        result.update({k:previous[k] for k in ['removed','changes','comparedWith']})
    return result

def refresh():
    target=ROOT/'rebatehub.json'
    previous=json.loads(target.read_text()) if target.exists() else None
    req=Request(SOURCE, headers={'User-Agent':'CoolCode Rebate Routes (+https://coolcode.ca/rebateroutes/)'})
    with urlopen(req,timeout=45) as response:
        saved=project(json.loads(response.read(6_000_000)),previous)
    status={'checked_at':datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z'),
            'edition':saved['updatedAt'],'count':saved['count']}
    for path,data in [(target,saved),(ROOT/'rebate-status.json',status)]:
        temp=path.with_suffix('.tmp')
        temp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
        temp.replace(path)
    print(status)
if __name__=='__main__': refresh()
