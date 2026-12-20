import test from'node:test';import assert from'node:assert/strict';import{matches,groups,stale,checklistText}from'../web/model.mjs';
const p={id:'new',name:'New programme',provinces:['YT'],projects:['insulation'],tenures:['tenant'],status:'application-route',summary:'Assessment',checks:['Income'],steps:['Apply first'],first:'Approval first',url:'https://yukon.ca',reviewed_at:'2026-11-29'};
test('new records and arbitrary keyword searches are independent of examples',()=>assert.equal(matches([p],{province:'YT',project:'insulation',tenure:'tenant',query:'assessment'}).length,1));
test('closed offers never appear as application routes',()=>{const g=groups([p,{...p,id:'closed',status:'closed'}]);assert.equal(g.routes.length,1);assert.equal(g.closed.length,1)});
test('checklist includes source and stacking questions, not a summed rebate',()=>{const text=checklistText([p]);assert.match(text,/Approval first/);assert.match(text,/https:\/\/yukon.ca/);assert.match(text,/co-funded/);assert.equal(stale('2026-11-29',30,new Date('2027-02-01')),true)});

import {selectionProgress} from '../web/model.mjs';

test('progress counts checked steps only for selected programmes and known positions', () => {
  const other = {...p,id:'other',steps:['First','Second']};
  const done = new Map([[p.id, new Set([0, 7])], [other.id, new Set([1])]]);
  assert.deepEqual(selectionProgress([], done),{done:0,total:0});
  assert.deepEqual(selectionProgress([p, other], done),{done:2,total:3});
  assert.deepEqual(selectionProgress([other], done),{done:1,total:2});
  assert.deepEqual(selectionProgress([other], new Map()),{done:0,total:2});
});

test('downloads preserve step marks, programme caveats and condition checks', () => {
  const route = {...p, warning:'Ask the administrator', steps:['First','Second']};
  const plain = checklistText([route]);
  assert.ok(plain.includes('[ ] First'));
  const marked = checklistText([route], new Map([[p.id, new Set([1])]]));
  assert.ok(marked.includes('[ ] First\n[x] Second'));
  assert.ok(marked.includes(route.warning));
  assert.ok(marked.includes('• Income'));
  assert.ok(marked.includes(route.url));
});
