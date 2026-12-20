const base='https://photon.komoot.io/';
const inBox=([lat,lon])=>lat>=6&&lat<=38&&lon>=68&&lon<=98;
function label(p){
  return [...new Set([p.name,p.locality,p.district,p.city,p.county,p.state,p.postcode].filter(Boolean))].join(', ');
}
function distance([a,b],[c,d]){
  const rad=Math.PI/180;
  return 12742000*Math.asin(Math.min(1,Math.sqrt(Math.sin((c-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((d-b)*rad/2)**2)));
}
function india(fetchData,interval=1100){
  let next=0;
  async function request(url){
    const now=Date.now();
    const delay=Math.max(0,next-now);
    if(delay>5500)throw Error('Search busy');
    next=now+delay+interval;
    if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
    return fetchData(url);
  }
  async function places(query){
    const data=await request(base+'api/?'+new URLSearchParams({q:query,countrycode:'in',limit:12}));
    const seen=new Set();
    return data.features.flatMap(({properties:p,geometry:g})=>{
      const coords=g.coordinates.slice().reverse(),name=label(p);
      if(p.countrycode!=='IN'||!inBox(coords)||!name||seen.has(name))return [];
      seen.add(name);
      return [{name,coords,zoom:({state:7,county:10,city:12,town:13,village:15,house:17})[p.type]||14}];
    }).slice(0,6);
  }
  async function locate(coords){
    if(!inBox(coords))return {status:'outside'};
    const [lat,lon]=coords;
    const data=await request(base+'reverse?'+new URLSearchParams({lat,lon,limit:1,radius:5}));
    const f=data.features[0];
    if(!f||distance(coords,f.geometry.coordinates.slice().reverse())>5000)return {status:'unknown'};
    const p=f.properties;
    if(p.countrycode!=='IN')return {status:'unknown'};
    return {status:'india',name:label({...p,name:p.street||p.city||p.name}),state:p.state,area:p.county||p.district};
  }
  async function hospitals(coords){
    if(!inBox(coords))return {items:[],outside:true};
    const [lat,lon]=coords;
    const results=[];
    function add(item){
      if(!item.name||!item.coords.every(Number.isFinite))return;
      const d=distance(coords,item.coords);
      if(d>50000||results.some(h=>h.name.toLowerCase()===item.name.toLowerCase()&&distance(h.coords,item.coords)<200))return;
      results.push({...item,d});
    }
    let source='Photon',limit=0;
    for(const km of [5,50]){
      const dy=km/110,dx=dy/Math.cos(lat*Math.PI/180);
      const bbox=[lon-dx,lat-dy,lon+dx,lat+dy].join(',');
      try{
        const data=await request(base+'api/?'+new URLSearchParams({q:'hospital',countrycode:'in',lat,lon,limit:50,osm_tag:'amenity:hospital',bbox}));
        for(const {properties:p,geometry:g} of data.features){
          if(p.countrycode==='IN'&&p.osm_value==='hospital')add({name:p.name,coords:g.coordinates.slice().reverse()});
        }
        limit=km;
      }catch{if(results.length)break;}
      if(results.filter(h=>h.d<=5000).length>=3)break;
    }
    if(!results.length){
      const query='[out:json][timeout:12];nwr[amenity=hospital][name](around:50000,'+lat+','+lon+');out center 150;';
      try{
        const data=await request('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query));
        if(data.remark)throw Error();
        for(const e of data.elements){
          const p=e.center||e;
          // Only include explicitly Indian facilities near an international boundary.
          if(e.tags['addr:country']!=='IN'&&e.tags['is_in:country']!=='India')continue;
          add({name:e.tags.name,hi:e.tags['name:hi'],te:e.tags['name:te'],coords:[p.lat,p.lon]});
        }
        source='Overpass';limit=50;
      }catch{if(limit!==50)throw Error('Hospital lookup unavailable');}
    }
    results.sort((a,b)=>a.d-b.d);
    const radius=[5,15,30,50].find(k=>k<=limit&&results.filter(h=>h.d<=k*1000).length>=3)||limit;
    return {items:results.filter(h=>h.d<=radius*1000).slice(0,6),source,radius,asOf:new Date().toISOString()};
  }
  return {places,locate,hospitals};
}
module.exports=india;
