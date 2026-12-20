// build-public.js prepends the static file list and India lookup functions.
async function provider(url){
  const r=await fetch(url,{headers:{'User-Agent':'RescueGrid/1.0 (rescuegrip.pages.dev)'},signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error('Provider unavailable');
  return r.json();
}
const maps=india(provider);
const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&inBox(p);
export default {
  async fetch(req,env){
    const {pathname:path,origin}=new URL(req.url);
    if(['GET','HEAD'].includes(req.method)&&(path==='/'||files.includes(path.slice(1))))return env.ASSETS.fetch(req);
    if(req.method!=='POST'||!['/api/places','/api/locate','/api/hospitals','/api/route'].includes(path))return new Response(null,{status:404});
    if(req.headers.get('origin') && req.headers.get('origin')!==origin)return new Response(null,{status:403});
    const invalid=()=>new Response(null,{status:400});
    if(!req.headers.get('content-type')?.startsWith('application/json')||!(Number(req.headers.get('content-length'))>0&&Number(req.headers.get('content-length'))<=2048))return invalid();
    const body=await req.json().catch(()=>null);
    if(!body)return invalid();
    const {query,coords,to}=body;
    const send=data=>Response.json(data,{headers:{'Cache-Control':'no-store'}});
    try{
      if(path==='/api/places'){
        if(typeof query!=='string'||query.trim().length<2||query.length>120)return invalid();
        return send({places:await maps.places(query.trim())});
      }
      if(!valid(coords))return send({status:'outside',outside:true});
      if(path==='/api/locate')return send(await maps.locate(coords));
      if(path==='/api/hospitals')return send(await maps.hospitals(coords));
      if(!valid(to)||distance(coords,to)>51000)return invalid();
      const pair=p=>p[1]+','+p[0];
      const data=await provider('https://router.project-osrm.org/route/v1/driving/'+pair(coords)+';'+pair(to)+'?overview=full&geometries=geojson');
      if(!data.routes?.length||data.waypoints.some(w=>w.distance>500))throw Error();
      const {distance:meters,duration,geometry}=data.routes[0];
      return send({distance:meters,duration,geometry});
    }catch{return new Response(null,{status:502})}
  }
};
