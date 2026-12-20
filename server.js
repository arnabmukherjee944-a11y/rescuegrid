const http = require('http');
const fs = require('fs');
const path = require('path');

loadEnv();
const PORT = Number(process.env.PORT || 3000);
const publicFiles = {
  '/detector.js':'detector.js',
  '/running-ambulance.jpg':'running-ambulance.jpg',
  '/display.woff2':'node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2',
  '/text.woff2':'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2', '/': 'index.html', '/index.html': 'index.html', '/styles.css': 'styles.css', '/workflow.css': 'workflow.css', '/app.js': 'app.js' };
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
}
function json(res, status, data) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); }
const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(process.env.RESCUE_DB || path.join(__dirname,'reports.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY, data TEXT)');
Object.assign(publicFiles,{'/leaflet.js':'node_modules/leaflet/dist/leaflet.js','/leaflet.css':'node_modules/leaflet/dist/leaflet.css'});
const {explainWithLLM,modelConfig}=require('./model');
const response=require('./response')(db);
async function request(url){
  const r=await fetch(url,{headers:{'User-Agent':'RescueGrid/1.0 (local student project)'},signal:AbortSignal.timeout(15000)});
  if(!r.ok) throw Error('provider');
  return r.json();
}
function point(p){
  return Array.isArray(p)&&p.length===2&&p.every((x,i)=>Number.isFinite(x)&&Math.abs(x)<=(i?180:90));
}
const {places,locate,hospitals}=require('./india')(request);
const server=http.createServer(async(req,res)=>{
  const url=req.url;
  const send=data=>json(res,200,data);
  if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host||''))return json(res,403,{error:'Local access only'});
  res.setHeader('Cache-Control','no-store');
  if(req.method==='GET'&&Object.hasOwn(publicFiles,url.split('?')[0])){
    const file=publicFiles[url.split('?')[0]];
    if(file.endsWith('.jpg')||file.endsWith('.woff2')){
      res.setHeader('Content-Type',file.endsWith('.jpg')?'image/jpeg':'font/woff2');
      return fs.createReadStream(path.join(__dirname,file)).on('error',()=>res.destroy()).pipe(res);
    }
    res.setHeader('Content-Type',(file.endsWith('.css')?'text/css':file.endsWith('.js')?'application/javascript':'text/html')+'; charset=utf-8');
    return fs.createReadStream(path.join(__dirname,file)).on('error',()=>res.destroy()).pipe(res);
  }
  if(url==='/api/health')return send({ok:true,model:modelConfig()?.model||null,channels:response.enabled});
  if(url==='/api/incidents'&&req.method==='GET')return send({incidents:db.prepare('SELECT data FROM reports ORDER BY rowid DESC LIMIT 100').all().map(x=>response.describe(JSON.parse(x.data)))});
  if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')||
    (req.headers.origin && req.headers.origin!=='http://'+req.headers.host))return json(res,403,{error:'Invalid request'});
  let b;
  try{
    let raw='';
    for await(const c of req){raw+=c;if(raw.length>4096)throw Error()}
    b=JSON.parse(raw);
    if(url==='/api/response'){
      const incident=response.advance(b.id,b.stage,b.unit);
      return incident?send({incident}):json(res,409,{error:'Invalid stage or unit already assigned'});
    }
    if(url==='/api/places'){
      if(typeof b.query!=='string'||b.query.trim().length<2||b.query.length>120)throw Error();
    }else if(!point(b.coords))throw Error();
  }catch{return json(res,400,{error:'Invalid input'})}
  try{
    if(url==='/api/places')return send({places:await places(b.query.trim())});
    if(url==='/api/locate')return send(await locate(b.coords));
    if(url==='/api/hospitals')return send(await hospitals(b.coords));
    if(url==='/api/route'&&point(b.to)){
      const pair=p=>p[1]+','+p[0];
      const data=await request('https://router.project-osrm.org/route/v1/driving/'+pair(b.coords)+';'+pair(b.to)+'?overview=full&geometries=geojson');
      if(!data.routes?.length||data.waypoints.some(w=>w.distance>500))throw Error();
      const {distance,duration,geometry}=data.routes[0];
      return send({distance,duration,geometry});
    }
    if(url==='/api/incidents'&&/^[a-f0-9-]{36}$/.test(b.id)&&typeof b.id==='string'){
      const now=Date.now();
      const incident={id:b.id,coords:b.coords,at:now,sensor:b.sensor===true,
        observedAt:Number.isSafeInteger(b.observedAt)&&b.observedAt<=now&&b.observedAt>=now-3600000?b.observedAt:now,
        occupants:Number.isInteger(b.occupants)&&b.occupants>0&&b.occupants<=100?b.occupants:null,
        unconscious:b.unconscious===true,hazards:['Fire','Entrapment','Fuel leak'].filter(x=>b.hazards?.includes?.(x))};
      const device=response.authorized(req.headers.authorization);
      if(req.headers.authorization&&!device)return json(res,401,{error:'Invalid device token'});
      const browser=req.headers.origin==='http://'+req.headers.host;
      return send({incident:response.create(incident,b.share===true&&(device||browser))});
    }
    if(url==='/api/brief'&&modelConfig()&&Number.isInteger(b.occupants)&&b.occupants>0&&b.occupants<=100){
      return send(await explainWithLLM(b,{priority:'Unverified, operator assessment pending',explanation:''}));
    }
    json(res,400,{error:'Invalid request'});
  }catch{json(res,502,{error:'Service unavailable'})}
});
module.exports=server;
if(require.main===module){
  setInterval(()=>response.flush().catch(()=>console.error('Alert queue unavailable')),2500).unref();
  server.listen(PORT,'127.0.0.1',()=>console.log('RescueGrid',PORT));
}
