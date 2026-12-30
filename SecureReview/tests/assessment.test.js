import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assess} from '../lib/assessment.js';
import {controls} from '../lib/controls.js';
import handler from '../api/assessment.js';

const valid=()=>({project:'example',checks:controls.map(c=>({id:c.id,status:'pending',evidence:''}))});
function invoke(method,body,contentType='application/json'){
  const result={headers:{},code:0,data:null};
  const res={setHeader(k,v){result.headers[k]=v;},status(c){result.code=c;return this;},json(d){result.data=d;return this;}};
  return handler({method,body,headers:{'content-type':contentType}},res).then(()=>result);
}
test('all pending gives zero verified coverage',()=>{const r=assess(valid());assert.equal(r.coverage,0);assert.equal(r.pending,8);});
test('all verified requires evidence and gives full coverage',()=>{const body=valid();body.checks.forEach(c=>{c.status='verified';c.evidence='Test reference';});assert.equal(assess(body).coverage,100);});
test('mixed review counts gaps correctly',()=>{const body=valid();body.checks[0].status='verified';body.checks[0].evidence='Header tests';body.checks[1].status='gap';const r=assess(body);assert.deepEqual([r.verified,r.gaps,r.pending,r.coverage],[1,1,6,13]);});
test('verified without evidence rejected',()=>{const b=valid();b.checks[0].status='verified';assert.throws(()=>assess(b),/evidence/);});
test('reject duplicate control',()=>{const b=valid();b.checks[1].id=b.checks[0].id;assert.throws(()=>assess(b));});
test('reject missing control',()=>{const b=valid();b.checks.pop();assert.throws(()=>assess(b));});
test('reject unknown status',()=>{const b=valid();b.checks[0].status='other';assert.throws(()=>assess(b));});
test('reject unexpected field',()=>{const b=valid();b.admin=true;assert.throws(()=>assess(b));});
test('reject invalid project',()=>{for(const name of ['',123,'a'.repeat(81),'hello\n world']){const b=valid();b.project=name;assert.throws(()=>assess(b));}});
test('reject oversized notes',()=>{const b=valid();b.checks[0].evidence='a'.repeat(501);assert.throws(()=>assess(b));});
test('reject null and array',()=>{assert.throws(()=>assess(null));assert.throws(()=>assess([]));});
test('GET returns catalog and no-store',async()=>{const r=await invoke('GET');assert.equal(r.code,200);assert.equal(r.data.controls.length,8);assert.equal(r.headers['Cache-Control'],'no-store');});
test('POST returns result',async()=>{const r=await invoke('POST',valid());assert.equal(r.code,200);assert.equal(r.data.pending,8);});
test('unsupported method is rejected',async()=>{const r=await invoke('DELETE');assert.equal(r.code,405);assert.equal(r.headers.Allow,'GET, POST');});
test('wrong media type rejected',async()=>{assert.equal((await invoke('POST',valid(),'text/plain')).code,415);});
test('malformed JSON rejected',async()=>{assert.equal((await invoke('POST','{')).code,400);});
test('oversized body rejected',async()=>{assert.equal((await invoke('POST','a'.repeat(17000))).code,413);});
test('invalid parsed request rejected',async()=>{assert.equal((await invoke('POST',{})).code,400);});
test('unexpected serialization failure does not expose stack',async()=>{const circular={};circular.self=circular;const r=await invoke('POST',circular);assert.equal(r.code,500);assert.deepEqual(r.data,{error:'Unable to process assessment.'});});
