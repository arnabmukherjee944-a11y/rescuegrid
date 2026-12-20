const test=require('node:test');
const assert=require('node:assert/strict');
const india=require('./india');
const place=(name,lat,countrycode='IN')=>({properties:{name,countrycode,state:'Assam',osm_value:'hospital'},geometry:{coordinates:[91,lat]}});
test('Place results exclude foreign and duplicate matches',async()=>{
  const svc=india(async()=>({features:[place('A',26),place('A',26),place('B',26,'BD')]}),0);
  assert.deepEqual((await svc.places('A town')).map(x=>x.coords),[[26,91]]);
});
test('Rural search widens, deduplicates and orders by actual distance',async()=>{
  const svc=india(async()=>({features:[place('far',26.4),place('close',26.01),place('close',26.01),place('border',26.02,'BD'),place('mid',26.12),place('outside',27)]}),0);
  const h=await svc.hospitals([26,91]);
  assert.equal(h.radius,50);
  assert.deepEqual(h.items.map(x=>x.name),['close','mid','far']);
});
test('A distant reverse result is not treated as a confirmed locality',async()=>{
  const svc=india(async()=>({features:[place('far',27)]}),0);
  assert.equal((await svc.locate([26,91])).status,'unknown');
  assert.equal((await svc.locate([0,0])).status,'outside');
});
test('Lookup outage does not imply no hospitals',async()=>{
  await assert.rejects(india(async()=>{throw Error('offline')},0).hospitals([26,91]));
});
