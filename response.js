const {timingSafeEqual}=require('node:crypto');

module.exports=function response(db,env=process.env,request=fetch){
  db.exec(`CREATE TABLE IF NOT EXISTS alerts(
    id TEXT, channel TEXT, state TEXT, attempts INTEGER DEFAULT 0,
    due INTEGER DEFAULT 0, PRIMARY KEY(id,channel));
    CREATE TABLE IF NOT EXISTS response_log(id TEXT, stage TEXT, at INTEGER, unit TEXT);
    CREATE TABLE IF NOT EXISTS active_units(unit TEXT PRIMARY KEY,id TEXT UNIQUE);`);
  const channels=['CONTACT','DISPATCH'];
  const sms=env.CONTACT_MODE==='sms';
  function enabled(channel){
    if(channel==='CONTACT'&&sms)return env.ALERTS_ENABLED==='yes'&&
      /^AC[a-f0-9]{32}$/i.test(env.TWILIO_SID)&&!!env.TWILIO_TOKEN&&
      [env.CONTACT_PHONE,env.TWILIO_FROM].every(phone=>/^\+[1-9]\d{7,14}$/.test(phone));
    return channels.includes(channel)&&env[channel+'_URL']?.startsWith('https://')&&
      !!env[channel+'_TOKEN']&&env.ALERTS_ENABLED==='yes';
  }
  function authorized(token){
    const expected=Buffer.from('Bearer '+env.DEVICE_TOKEN);
    const actual=Buffer.from(token||'');
    return env.DEVICE_TOKEN?.length>=32&&expected.length===actual.length&&timingSafeEqual(expected,actual);
  }
  function transaction(fn){
    db.exec('BEGIN IMMEDIATE');
    try{const result=fn();db.exec('COMMIT');return result}
    catch(e){db.exec('ROLLBACK');throw e}
  }
  const get=id=>JSON.parse(db.prepare('SELECT data FROM reports WHERE id=?').get(id)?.data||'null');
  const entries=id=>db.prepare('SELECT stage,at,unit FROM response_log WHERE id=? ORDER BY rowid').all(id);
  function describe(report){
    return {...report,events:entries(report.id),alerts:db.prepare('SELECT channel,state,attempts FROM alerts WHERE id=?').all(report.id)};
  }
  function create(report,share){
    return transaction(()=>{
      const previous=get(report.id);
      if(previous)return describe(previous);
      db.prepare('INSERT INTO reports VALUES (?,?)').run(report.id,JSON.stringify(report));
      db.prepare("INSERT INTO response_log VALUES (?,'REVIEW',?,NULL)").run(report.id,report.at);
      if(share)for(const channel of channels){
        if(enabled(channel))db.prepare("INSERT INTO alerts(id,channel,state) VALUES (?,?,'queued')").run(report.id,channel);
      }
      return describe(report);
    });
  }
  // Local operator records only. Never claim a field unit was dispatched by an HTTP 200.
  function advance(id,stage,unit){
    return transaction(()=>{
      const report=get(id);
      if(!report)return null;
      const last=entries(id).at(-1)||{stage:'REVIEW'};
      const next={REVIEW:['VERIFIED','DISMISSED'],VERIFIED:['ASSIGNED','DISMISSED'],ASSIGNED:['ON_SCENE','CANCELLED'],ON_SCENE:['TRANSPORT'],TRANSPORT:['HANDOVER']};
      if(!next[last.stage]?.includes(stage))return null;
      if(stage==='ASSIGNED'){
        if(typeof unit!=='string'||!/^[-A-Z0-9]{1,24}$/.test(unit))return null;
        if(!db.prepare('INSERT OR IGNORE INTO active_units VALUES (?,?)').run(unit,id).changes)return null;
      }else unit=last.unit||null;
      if(['DISMISSED','CANCELLED','HANDOVER'].includes(stage)){
        db.prepare('DELETE FROM active_units WHERE id=?').run(id);
        db.prepare("UPDATE alerts SET state='stopped' WHERE id=? AND state='queued'").run(id);
      }
      db.prepare('INSERT INTO response_log VALUES (?,?,?,?)').run(id,stage,Date.now(),unit);
      return describe(report);
    });
  }
  let busy=false;
  async function flush(){
    if(busy)return;
    busy=true;
    try{
      const rows=db.prepare("SELECT * FROM alerts WHERE state='queued' AND due<=? ORDER BY rowid LIMIT 8").all(Date.now());
      for(const {id,channel,attempts} of rows){
        if(!enabled(channel)||!db.prepare("SELECT 1 FROM alerts WHERE id=? AND channel=? AND state='queued'").get(id,channel))continue;
        const r=get(id);
        if(Date.now()-r.at>600000){
          db.prepare("UPDATE alerts SET state='expired' WHERE id=? AND channel=?").run(id,channel);
          continue;
        }
        const payload={id,at:r.observedAt||r.at,coords:r.coords,verified:false,kind:r.sensor?'motion-alert':'manual-report',channel,
          map:'https://www.openstreetmap.org/?mlat='+r.coords[0]+'&mlon='+r.coords[1]};
        const useSms=channel==='CONTACT'&&sms;
        if(useSms)db.prepare("UPDATE alerts SET state='unconfirmed' WHERE id=? AND channel=?").run(id,channel);
        let state=useSms?'unconfirmed':attempts>=3?'failed':'queued';
        try{
          const url=useSms?'https://api.twilio.com/2010-04-01/Accounts/'+env.TWILIO_SID+'/Messages.json':env[channel+'_URL'];
          const body=useSms?new URLSearchParams({To:env.CONTACT_PHONE,From:env.TWILIO_FROM,
            Body:'RescueGrid: unverified '+payload.kind+' at '+new Date(payload.at).toISOString()+'. Please check on the traveller. '+payload.map}):JSON.stringify(payload);
          const headers=useSms?{Authorization:'Basic '+Buffer.from(env.TWILIO_SID+':'+env.TWILIO_TOKEN).toString('base64')}:
            {'Content-Type':'application/json','Idempotency-Key':id+'-'+channel,Authorization:'Bearer '+env[channel+'_TOKEN']};
          const res=await request(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),headers,body});
          if(res.ok)state='submitted';
          else if(useSms)state='failed';
        }catch{}
        db.prepare("UPDATE alerts SET state=?,attempts=attempts+1,due=? WHERE id=? AND channel=? AND state=?")
          .run(state,Date.now()+15000*2**attempts,id,channel,useSms?'unconfirmed':'queued');
      }
    }finally{busy=false}
  }
  return {authorized,create,advance,describe,flush,enabled:channels.filter(enabled)};
};
