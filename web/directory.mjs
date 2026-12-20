import {directoryMatches,answer} from './model.mjs';
const ui=k=>document.getElementById('hub-'+k);
const make=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
const status={open:'Open','closing-soon':'Closing soon',closed:'Closed',upcoming:'Upcoming',waitlist:'Waitlist'};
function link(text,url){
  const a=make('a',text);
  if(url.startsWith('https://'))a.href=url;
  a.target='_blank';a.rel='noopener noreferrer';return a;
}
function card(p,diff){
  const a=make('article','');a.className='record';
  const label=make('p',status[p.status]+' · '+p.jurisdictions.join(', ')+(p.deadline?' · Deadline '+p.deadline:''));
  label.className='type';
  a.append(label,make('h3',p.name),make('p',p.administrator));
  if(diff){
    const box=make('div','');box.className='changes';
    for(const [field,pair] of Object.entries(diff))box.append(make('p',pair.length?field+' · '+answer(pair[0])+' → '+answer(pair[1]):field));
    a.append(box);
  }
  if(p.regions?.length)a.append(make('p','Local areas · '+p.regions.join(', ')));
  if(p.homeTypes?.length)a.append(make('p','Home type · '+p.homeTypes.join(', ')));
  a.append(make('p',p.summary),make('p','Preapproval · '+answer(p.requiresPreapproval)),
    make('p','Energy assessment · '+answer(p.requiresAudit)),
    link('Verify with administrator ↗',p.officialUrl),' · ',link('RebateHub listing ↗',p.url),
    make('p','RebateHub verified '+p.lastVerified));
  return a;
}
export async function start(config){
  const [data,stamp]=await Promise.all(['rebatehub','rebate-status'].map(async name=>{
    const response=await fetch(new URL('./data/'+name+'.json',import.meta.url));
    if(!response.ok)throw Error();return response.json();
  }));
  const projects=[...new Set(data.programs.flatMap(p=>p.categories))].sort();
  ui('region').append(new Option('All Canada',''),...Object.entries(config.provinces).map(([k,v])=>new Option(v,k)));
  ui('project').append(new Option('Every upgrade',''),...projects.map(k=>new Option(k.replaceAll('-',' ').replace(/^./,c=>c.toUpperCase()),k)));
  const matched=()=>{
    const project=document.getElementById('project').value;
    return {region:document.getElementById('province').value,project:({'heat-pump':'heat-pumps','windows':'windows-doors','water-heating':'water-heaters'})[project]||project,status:'active'};
  };
  const controls=['region','project','status','q','changes','condo'];
  let limit=6;
  function reset(options){
    for(const k of controls){
      const n=ui(k);
      if(n.type==='checkbox')n.checked=options[k]==='1';
      else{n.value=(options[k]||'').slice(0,120);if(n.selectedIndex===-1)n.selectedIndex=0}
    }
    render();
  }
  function render(more=false){
    if(!more)limit=6;
    const f=Object.fromEntries(controls.map(k=>[k,ui(k).type==='checkbox'?ui(k).checked:ui(k).value]));
    const rows=directoryMatches(data,f);
    ui('total').textContent=rows.length+' of '+data.count+' listings match · '+rows.filter(p=>p.status==='closed').length+' closed';
    ui('list').replaceChildren(...rows.slice(0,limit).map(p=>card(p,data.changes[p.id])));
    if(!rows.length)ui('list').append(make('p','Try All Canada or remove a filter. Coverage varies by program and place.'));
    ui('more').hidden=rows.length<=limit;
    const params=new URLSearchParams(controls.map(k=>[k,typeof f[k]==='boolean'?Number(f[k]):f[k]]));
    ui('link').href='./#offers?'+params;
  }
  function load(){
    if(location.hash.startsWith('#offers?')){
      notice.hidden=true;
      reset(Object.fromEntries(new URLSearchParams(location.hash.slice(8))));
      document.getElementById('offers').scrollIntoView();
    }else useFilters();
  }
  ui('date').textContent='Directory edition '+data.updatedAt+' · CoolCode checked '+stamp.checked_at.slice(0,10)+' UTC';
  ui('jump').textContent='Canada-wide directory · '+data.count+' listings ↓';
  ui('compare').textContent=data.comparedWith?
    'Last recorded changes since '+data.comparedWith+' · '+Object.keys(data.changes).length+' added or updated.'+(data.removed.length?' Missing from the later edition (status unknown) · '+data.removed.join(', '):''):
    'This is the first saved edition. Changes will appear after the first difference in a weekly check.';
  ui('changes').disabled=!data.comparedWith;
  for(const k of controls)ui(k).oninput=()=>render();
  ui('all').onclick=()=>reset({});
  const leads=document.getElementById('more-leads');
  const notice=make('p','');
  notice.className='notice';
  ui('controls').prepend(notice);
  function useFilters(){
    const selection=matched();
    notice.hidden=!selection.project||projects.includes(selection.project);
    notice.textContent=notice.hidden?'':'There is no matching directory category for this project. Showing all upgrades in the selected area.';
    reset(selection);
  }
  function updateLeads(){
    const selection=matched();
    const exact=!selection.project||projects.includes(selection.project);
    if(!exact)selection.project='';
    const count=directoryMatches(data,selection).length;
    const region=selection.region||'Canada';
    const coverage=selection.project?'this upgrade':'all upgrades';
    leads.textContent='Directory · '+region+' · '+coverage+' · '+count+' open or closing soon ↓';
    leads.hidden=false;
  }
  leads.onclick=useFilters;
  for(const id of ['province','project'])document.getElementById(id).addEventListener('change',updateLeads);
  for(const id of ['example','all-routes'])document.getElementById(id).addEventListener('click',updateLeads);
  ui('match').onclick=useFilters;
  ui('more').onclick=()=>{limit+=10;render(true)};
  ui('jump').onclick=useFilters;
  for(const k of ['project','region'])ui(k).addEventListener('input',()=>{notice.hidden=true});
  ui('all').addEventListener('click',()=>{notice.hidden=true});
  updateLeads();
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#offers?'))load()});
  ui('controls').hidden=false;load();
}
