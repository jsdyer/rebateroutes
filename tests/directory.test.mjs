import test from 'node:test';
import assert from 'node:assert/strict';
import {directoryMatches,answer} from '../web/model.mjs';
const r={id:'bc',status:'open',jurisdictions:['BC'],categories:['heat-pumps'],audience:[],administrator:'Provider',name:'BC',homeTypes:['condo']};
const d={programs:[r,{...r,id:'two',homeTypes:null,status:'waitlist'},{...r,id:'nat',jurisdictions:['CA'],homeTypes:null,status:'closed'}],changes:{two:{Intake:['open','waitlist']}}};
test('province, federal, home and changes are distinct',()=>{
 assert.deepEqual(directoryMatches(d,{region:'BC',condo:true}),[r]);
 assert.deepEqual(directoryMatches(d,{region:'NS'}).map(r=>r.id),['nat']);
 assert.deepEqual(directoryMatches(d,{status:'active'}),[r]);
 assert.deepEqual(directoryMatches(d,{changes:true}).map(r=>r.id),['two']);
 assert.equal(answer(null),'Check with provider');
 assert.equal(answer(false),'No');
});
