const test=require('node:test');
const assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const setup=require('./response');
function fixture(extra={},success=true){
  const db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE reports(id TEXT PRIMARY KEY,data TEXT)');
  const calls=[];
  const env={DEVICE_TOKEN:'a'.repeat(32),ALERTS_ENABLED:'yes',CONTACT_URL:'https://contacts.invalid',
    CONTACT_TOKEN:'abc',DISPATCH_URL:'https://dispatch.invalid',DISPATCH_TOKEN:'def',...extra};
  const q=setup(db,env,async(url,opts)=>{calls.push({url,opts});return {ok:success}});
  return {db,calls,q};
}
const r={id:'id',coords:[13,80],at:Date.now(),sensor:true};
test('No consent or disabled provider means local only',async()=>{
  for(const enabled of ['yes','no']){
    const {q,calls}=fixture({ALERTS_ENABLED:enabled});
    q.create(r,enabled==='no');await q.flush();assert.equal(calls.length,0);
    assert.equal(q.authorized('Bearer '+'a'.repeat(32)),true);
    assert.equal(q.authorized('Bearer bad'),false);
  }
});
test('Idempotent report, two separate requests, no implied dispatch',async()=>{
  const {q,calls}=fixture();
  q.create(r,true);q.create(r,true);await Promise.all([q.flush(),q.flush()]);
  assert.equal(calls.length,2);
  assert.equal(q.describe(r).events.at(-1).stage,'REVIEW');
  assert.deepEqual(q.describe(r).alerts.map(x=>x.state),['submitted','submitted']);
});
test('Failed webhook backs off, dismissal stops pending retries',async()=>{
  const {q,calls,db}=fixture({},false);
  q.create(r,true);await q.flush();await q.flush();assert.equal(calls.length,2);
  db.exec('UPDATE alerts SET due=0');await q.flush();assert.equal(calls.length,4);
  q.advance(r.id,'DISMISSED');db.exec('UPDATE alerts SET due=0');await q.flush();assert.equal(calls.length,4);
});
test('SMS format, ambiguous delivery stays unconfirmed with no duplicate',async()=>{
  const {q,calls,db}=fixture({CONTACT_MODE:'sms',TWILIO_SID:'AC'+'a'.repeat(32),TWILIO_TOKEN:'test',
    TWILIO_FROM:'+12025550101',CONTACT_PHONE:'+12025550102',DISPATCH_TOKEN:''},false);
  q.create(r,true);await q.flush();db.exec('UPDATE alerts SET due=0');await q.flush();
  assert.equal(calls.length,1);assert.match(calls[0].opts.body.get('Body'),/unverified motion-alert/);
  assert.equal(q.describe(r).alerts[0].state,'failed');
});
test('Only one incident per unit until handover',()=>{
  const {q}=fixture();
  for(const id of ['a','b']){
    q.create({...r,id},false);
    assert.equal(q.advance(id,'HANDOVER'),null);
    q.advance(id,'VERIFIED');
  }
  assert.ok(q.advance('a','ASSIGNED','RG1'));
  assert.equal(q.advance('b','ASSIGNED','RG1'),null);
  for(const stage of ['ON_SCENE','TRANSPORT','HANDOVER'])assert.ok(q.advance('a',stage));
  assert.ok(q.advance('b','ASSIGNED','RG1'));
});
