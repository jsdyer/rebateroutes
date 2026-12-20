export function matches(programs,{province='',project='',tenure='',query=''}={}){const q=query.trim().toLocaleLowerCase();return programs.filter(p=>(!province||p.provinces.includes(province)||p.provinces.includes('CA'))&&(!project||p.projects.includes(project))&&(!tenure||p.tenures.includes(tenure))&&(!q||[p.name,p.summary,...p.checks].join(' ').toLocaleLowerCase().includes(q)))}
export function groups(rows){return{routes:rows.filter(r=>r.status!=='closed'),closed:rows.filter(r=>r.status==='closed')}}
export function stale(date,days,now=new Date()){return now-new Date(date+'T23:59:59Z')>days*86400000}
export const stacking=['Ask each administrator whether the same project and invoice may receive another program’s support.','Disclose other grants and distinguish a co-funded provincial offer from an additional federal payment.','Confirm eligible costs, total funding caps, tax treatment and who receives payment in writing before relying on a combined amount.'];
export function selectionProgress(programs, completed) {
  let total = 0, done = 0;
  for (const p of programs) {
    total += p.steps.length;
    done += p.steps.filter((_, i) => completed.get(p.id)?.has(i)).length;
  }
  return {total, done};
}

export function checklistText(programs, completed = new Map()) {
  return [
    'Rebate Routes — a planning checklist, not approval or a funding guarantee.',
    ...programs.flatMap(p => [
      '', p.name+' · Reviewed '+p.reviewed_at, 'Status: '+p.status,
      ...(p.warning ? [p.warning] : []), p.first,
      ...p.steps.map((s, i) => (completed.get(p.id)?.has(i) ? '[x] ' : '[ ] ') + s),
      'Confirm these conditions', ...p.checks.map(s => '• '+s), p.url
    ]),
    '', 'Combining programs: verification questions', ...stacking.map(s=>'[ ] '+s)
  ].join('\n');
}

export function directoryMatches(data,{region='',project='',status='',condo=false,changes=false,q=''}={}){
  const words=q.trim().toLocaleLowerCase().split(/\s+/);
  const rank={'closing-soon':0,open:1,waitlist:2,upcoming:3,closed:4};
  return data.programs.filter(p=>{
    if(region&&!p.jurisdictions.includes(region)&&!p.jurisdictions.includes('CA'))return false;
    if(project&&!p.categories.includes(project))return false;
    if(status==='active'?!['open','closing-soon'].includes(p.status):status&&p.status!==status)return false;
    if(condo&&!p.homeTypes?.includes('condo'))return false;
    if(changes&&!Object.hasOwn(data.changes,p.id))return false;
    const search=[p.name,p.administrator,p.summary,...p.regions||[],...p.audience].join(' ').toLocaleLowerCase();
    return words.every(word=>search.includes(word));
  }).sort((a,b)=>rank[a.status]-rank[b.status]||(a.deadline||'z').localeCompare(b.deadline||'z')||a.name.localeCompare(b.name));
}
export function answer(value){
  return value===null||value===undefined?'Check with provider':typeof value==='boolean'?(value?'Yes':'No'):Array.isArray(value)?value.join(', '):String(value);
}
