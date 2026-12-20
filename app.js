const $=id=>document.getElementById(id);
const words={
en:"Incident desk|Use my location|Local prototype only. No emergency services are contacted. Tap the map to set a crash location.|Find hospitals|OSM tiles show the viewed area. Search sends the pin to Photon / Overpass. Choosing a hospital sends both points to OSRM. Bed availability and emergency capability are unknown.|Trip monitoring|Experimental. Keep this screen open. Motion and GPS can miss crashes or trigger false alarms. After 30 seconds an unanswered alert saves a local report only.|Nearby hospitals|Report incident|Occupants (if known)|Unresponsive person reported|Fire or smoke|Entrapment|Save locally|Recent reports|Unusual motion detected|Cancel alert|Start monitoring|Stop monitoring|Select a point on the map|Searching…|No named hospitals within 50 km|Service unavailable. Try again.|Location unavailable. Tap the map.|Saved locally|Unverified sensor alert|Manual report|No reports yet|km direct|km by road|min estimated without traffic|Route unavailable. Select another hospital.|Waiting for GPS and motion|Learning normal motion|Monitoring|Sensor unavailable|Local report in|seconds|OpenStreetMap data|Select a hospital for directions|Model draft in English|Request AI draft|No draft available|Local save failed. Retry manually.|GPS is stale. Monitoring paused.",
hi:"घटना केंद्र|मेरी लोकेशन लें|स्थानीय परीक्षण। आपात सेवा को सूचना नहीं जाती। नक्शे पर दुर्घटना स्थल चुनें।|अस्पताल खोजें|OSM नक्शे का क्षेत्र देखता है। खोज में स्थान Photon / Overpass को और रास्ते के लिए दोनों स्थान OSRM को जाते हैं। बेड और आपात सुविधाओं की पुष्टि नहीं है।|यात्रा निगरानी|प्रयोगात्मक। स्क्रीन खुली रखें। सेंसर और GPS से गलत अलर्ट आ सकते हैं या दुर्घटना छूट सकती है। 30 सेकंड में रद्द न करने पर रिपोर्ट केवल यहाँ सहेजी जाएगी।|नज़दीकी अस्पताल|घटना दर्ज करें|लोगों की संख्या (यदि ज्ञात हो)|बेहोशी की सूचना|आग या धुआँ|फँसा हुआ व्यक्ति|स्थानीय रूप से सहेजें|हाल की रिपोर्ट|असामान्य झटका|अलर्ट रद्द करें|निगरानी शुरू करें|निगरानी रोकें|नक्शे पर स्थान चुनें|खोज जारी है…|50 किमी में नाम वाला अस्पताल नहीं मिला|सेवा उपलब्ध नहीं। फिर प्रयास करें।|स्थान नहीं मिला। नक्शे पर चुनें।|यहाँ सहेजा गया|अपुष्ट सेंसर अलर्ट|मैनुअल रिपोर्ट|अभी कोई रिपोर्ट नहीं|किमी सीधी दूरी|किमी सड़क से|मिनट अनुमानित, ट्रैफिक शामिल नहीं|मार्ग नहीं मिला। दूसरा अस्पताल चुनें।|GPS और सेंसर का इंतज़ार|सामान्य गति सीख रहे हैं|निगरानी जारी|सेंसर उपलब्ध नहीं|स्थानीय रिपोर्ट में शेष|सेकंड|OpenStreetMap डेटा|मार्ग के लिए अस्पताल चुनें|अंग्रेज़ी में मॉडल का मसौदा|AI मसौदा माँगें|मसौदा उपलब्ध नहीं|रिपोर्ट नहीं सहेजी गई। फिर प्रयास करें।|GPS पुराना है। निगरानी रुकी है।",
te:"ఘటనల కేంద్రం|నా స్థానం వాడండి|స్థానిక పరీక్ష మాత్రమే. అత్యవసర సేవలకు సమాచారం వెళ్లదు. మ్యాప్‌లో ప్రమాద స్థలాన్ని ఎంచుకోండి.|ఆసుపత్రులు వెతకండి|OSM మ్యాప్ ప్రాంతాన్ని చూస్తుంది. శోధనలో స్థానం Photon / Overpassకు, మార్గం కోసం రెండు స్థానాలు OSRMకు వెళ్తాయి. పడకలు, అత్యవసర సేవల లభ్యత తెలియదు.|ప్రయాణ పర్యవేక్షణ|ప్రయోగాత్మకం. స్క్రీన్ తెరిచి ఉంచండి. సెన్సర్లు తప్పుగా హెచ్చరించవచ్చు లేదా ప్రమాదాన్ని గుర్తించకపోవచ్చు. 30 సెకన్లలో రద్దు చేయకపోతే నివేదిక ఇక్కడే నిల్వ అవుతుంది.|సమీప ఆసుపత్రులు|ఘటన నమోదు|వ్యక్తుల సంఖ్య (తెలిస్తే)|స్పందించని వ్యక్తి ఉన్నారు|మంటలు లేదా పొగ|చిక్కుకున్న వ్యక్తి|ఇక్కడ నిల్వ చేయండి|ఇటీవలి నివేదికలు|అసాధారణ కదలిక|హెచ్చరిక రద్దు|పర్యవేక్షణ ప్రారంభించండి|పర్యవేక్షణ ఆపండి|మ్యాప్‌లో స్థలం ఎంచుకోండి|వెతుకుతున్నాం…|50 కి.మీ. లోపల పేరున్న ఆసుపత్రి కనబడలేదు|సేవ అందుబాటులో లేదు. మళ్లీ ప్రయత్నించండి.|స్థానం దొరకలేదు. మ్యాప్‌లో ఎంచుకోండి.|ఇక్కడ నిల్వ చేశాం|నిర్ధారణ కాని సెన్సర్ హెచ్చరిక|మాన్యువల్ నివేదిక|నివేదికలు లేవు|కి.మీ. నేరుగా|కి.మీ. రోడ్డు మార్గం|నిమిషాల అంచనా, ట్రాఫిక్ లేకుండా|మార్గం లేదు. మరో ఆసుపత్రిని ఎంచుకోండి.|GPS, సెన్సర్ కోసం వేచి ఉన్నాం|సాధారణ కదలికను నేర్చుకుంటోంది|పర్యవేక్షణలో ఉంది|సెన్సర్ అందుబాటులో లేదు|స్థానిక నివేదికకు మిగిలిన సమయం|సెకన్లు|OpenStreetMap సమాచారం|మార్గం కోసం ఆసుపత్రిని ఎంచుకోండి|ఆంగ్లంలో మోడల్ ముసాయిదా|AI ముసాయిదా పొందండి|ముసాయిదా లేదు|నిల్వ కాలేదు. మళ్లీ ప్రయత్నించండి.|GPS పాతది. పర్యవేక్షణ ఆగింది."
};
const lang=localStorage.lang in words?localStorage.lang:'en';
const t=words[lang].split('|');
document.documentElement.lang=$('lang').value=lang;
$('lang').onchange=()=>{localStorage.lang=$('lang').value;location.reload()};
document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t[el.dataset.t]);
const copy={
en:"From impact|to care.|Mark a crash, compare nearby hospitals and trace the road to care.|Open incident desk|How it works|Locate the crash|Tap the map or use GPS to set the incident pin. Save what you know in a local report.|Compare hospitals|See nearby hospitals by direct distance. Confirm emergency services and bed availability separately.|Trace the route|Choose a destination to see the driving route and estimated travel time without traffic.|Fit route",
hi:"दुर्घटना से|देखभाल तक|घटना का स्थान चुनें, अस्पतालों की तुलना करें और रास्ता देखें।|घटना केंद्र खोलें|कैसे काम करता है|स्थान चुनें|नक्शे या GPS से स्थान चुनें और रिपोर्ट यहाँ सहेजें।|अस्पतालों की तुलना करें|सीधी दूरी देखें। आपात सेवा और बेड की अलग से पुष्टि करें।|रास्ता देखें|अस्पताल चुनकर सड़क मार्ग और ट्रैफिक के बिना अनुमानित समय देखें।|पूरा मार्ग",
te:"ప్రమాదం నుంచి|చికిత్స వరకు|ప్రమాద స్థలాన్ని గుర్తించి, ఆసుపత్రులను పోల్చి మార్గం చూడండి.|ఘటనల కేంద్రం తెరవండి|ఎలా పనిచేస్తుంది|స్థలం ఎంచుకోండి|మ్యాప్ లేదా GPS ద్వారా స్థలం ఎంచుకుని ఇక్కడ నివేదిక నిల్వ చేయండి.|ఆసుపత్రులు పోల్చండి|నేరుగా దూరం చూడండి. అత్యవసర సేవలు, పడకలు విడిగా నిర్ధారించుకోండి.|మార్గం చూడండి|ఆసుపత్రిని ఎంచుకుని రోడ్డు మార్గం, ట్రాఫిక్ లేని అంచనా సమయం చూడండి.|పూర్తి మార్గం"
}[lang].split('|');
document.querySelectorAll('[data-i]').forEach(el=>el.textContent=copy[el.dataset.i]);
new IntersectionObserver(([e])=>{if(e.isIntersecting)e.target.classList.add('seen')}).observe($('steps'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const map=L.map('map',{zoomControl:true,scrollWheelZoom:false,zoomAnimation:!reduced.matches}).fitBounds([[6.5,68],[37.5,97.5]],{padding:[8,8]});
const indiaText={
  en:'City, village, landmark or PIN code|Search|All India|Search a place or tap the map. Photon receives searches and selected map or GPS points.|No Indian matches. Try a district or PIN code.|Tap the exact crash site on the map.|Near|Area unconfirmed. Check the pin before continuing.|Outside the India search area.|No mapped hospitals found within 50 km. Check the location or try again.|Search radius|Enter at least two characters.',
  hi:'शहर, गाँव, स्थान या पिन कोड|खोजें|पूरा भारत|स्थान खोजें या नक्शे पर चुनें। खोज और चुना हुआ स्थान Photon को भेजे जाते हैं।|भारत में परिणाम नहीं मिला। जिला या पिन कोड खोजें।|दुर्घटना का सही स्थान नक्शे पर चुनें।|पास में|क्षेत्र की पुष्टि नहीं हुई। स्थान जाँचें।|भारत के खोज क्षेत्र से बाहर।|50 किमी में अस्पताल नहीं मिला। स्थान जाँचें या फिर खोजें।|खोज का दायरा|कम से कम दो अक्षर लिखें।',
  te:'నగరం, గ్రామం, ప్రదేశం లేదా పిన్ కోడ్|వెతకండి|భారతదేశం|ప్రదేశం వెతకండి లేదా మ్యాప్‌లో ఎంచుకోండి. శోధన, ఎంచుకున్న స్థానం Photonకు వెళ్తాయి.|భారత్‌లో ఫలితాలు లేవు. జిల్లా లేదా పిన్ కోడ్ ప్రయత్నించండి.|ప్రమాద స్థలాన్ని మ్యాప్‌లో ఖచ్చితంగా ఎంచుకోండి.|సమీపం|ప్రాంతం నిర్ధారణ కాలేదు. స్థానం తనిఖీ చేయండి.|భారత శోధన ప్రాంతం వెలుపల ఉంది.|50 కి.మీ.లో ఆసుపత్రులు కనబడలేదు. స్థానం తనిఖీ చేయండి.|శోధన పరిధి|కనీసం రెండు అక్షరాలు రాయండి.'
}[lang].split('|');
$('place').placeholder=indiaText[0];
$('place').setAttribute('aria-label',indiaText[0]);
$('searchPlace').textContent=indiaText[1];
$('national').textContent=indiaText[2];
$('area').textContent=indiaText[3];
let searchVersion=0;
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
const layer=L.layerGroup().addTo(map),road=L.layerGroup().addTo(map);
let coords,version=0;
const hospitals=[];
function pin(p,index){
  const isCrash=index===undefined;
  const icon=L.divIcon({className:isCrash?'crash-pin':'hospital-pin',iconSize:[30,30],
    html:isCrash?'<svg viewBox="0 0 24 24" width="21" height="21" stroke="white" stroke-width="3"><path d="M12 4V14M12 17V20"/></svg>':String(index)});
  return L.marker(p,{icon,title:isCrash?t[8]:t[7]+' '+index,zIndexOffset:isCrash?900:0,autoPanOnFocus:false}).addTo(layer);
}
function clearRoute(){
  road.clearLayers();
  $('routeInfo').hidden=true;
  hospitals.forEach(m=>m.getElement()?.classList.remove('chosen'));
}
function trace(r,h,name,marker){
  const points=r.geometry.coordinates.map(([x,y])=>[y,x]);
  const draw=(pts,style)=>L.polyline(pts,{interactive:false,smoothFactor:0,noClip:true,lineCap:'round',lineJoin:'round',...style}).addTo(road);
  const outline=draw(points,{weight:5.5,color:'#122f78'});
  const path=draw(points,{weight:3.5,color:'#579dff'}).getElement();
  for(const [a,b] of [[coords,points[0]],[points.at(-1),h.coords]]){
    if(map.distance(a,b)>4)draw([a,b],{weight:2,color:'#a9cfff',dashArray:'2 5'});
  }
  const bounds=outline.getBounds().extend(coords).extend(h.coords);
  const fit=()=>map.fitBounds(bounds,{padding:[42,42],maxZoom:17,animate:false});
  $('fit').onclick=fit;
  fit();
  marker.getElement().classList.add('chosen');
  marker.setZIndexOffset(800);
  if(!reduced.matches&&path?.animate){
    path.setAttribute('pathLength','1');
    path.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:1400,easing:'ease-out'});
  }
  $('routeInfo').hidden=false;
  $('distance').textContent=name+' · '+(r.distance/1000).toFixed(2)+' '+t[29]+' · '+Math.ceil(r.duration/60)+' '+t[30];
  if(matchMedia('(max-width:920px)').matches)$('map').scrollIntoView({block:'center'});
}
const msg=text=>$('message').textContent=text;
const post=async(path,body)=>{
  const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw Error();
  return r.json();
};
function resetPlace(){
  searchVersion++;version++;coords=null;
  clearRoute();layer.clearLayers();hospitals.length=0;
  for(const id of ['placeHits','choices','receipt','response'])$(id)?.replaceChildren();
  currentReport='';
  $('find').disabled=true;
  if($('save'))$('save').disabled=true;
  $('pin').textContent=t[19];msg(t[19]);
}
$('national').onclick=()=>{
  resetPlace();$('place').value='';$('area').textContent=indiaText[3];
  map.fitBounds([[6.5,68],[37.5,97.5]],{padding:[8,8]});
};
$('searchPlace').onclick=async()=>{
  const query=$('place').value.trim(),ticket=++searchVersion;
  const hits=$('placeHits');hits.replaceChildren();
  if(query.length<2){hits.textContent=indiaText[11];return}
  hits.textContent=t[20];
  try{
    const {places}=await post('places',{query});
    if(ticket!==searchVersion)return;
    hits.textContent=places.length?'':indiaText[4];
    for(const place of places)button('placeHits',place.name,()=>{
      resetPlace();$('place').value=place.name;
      $('area').textContent=indiaText[5];
      map.setView(place.coords,place.zoom,{animate:false});
    });
  }catch{if(ticket===searchVersion)hits.textContent=t[22]}
};
$('place').oninput=()=>{searchVersion++;$('placeHits').replaceChildren()};
$('place').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('searchPlace').click()};
function select(p,center=true,lookup=false){
  searchVersion++;$('placeHits').replaceChildren();
  $('area').textContent=lookup?t[20]:indiaText[7];
  if(lookup)post('locate',{coords:p}).then(data=>{
    if(coords!==p)return;
    $('area').textContent=data.status==='india'?indiaText[6]+' · '+data.name:indiaText[data.status==='outside'?8:7];
  }).catch(()=>{if(coords===p)$('area').textContent=indiaText[7]});
  version++;coords=p;clearRoute();layer.clearLayers();hospitals.length=0;pin(p);
  if(center)map.setView(p,14);
  $('pin').textContent=p.map(x=>x.toFixed(5)).join(', ');
  $('choices').replaceChildren();$('receipt')?.replaceChildren();
  $('find').disabled=false;
  if($('save'))$('save').disabled=false;
  msg(t[39]);
  if(!center&&map.getZoom()<11)map.setView(p,13);
}
map.on('click',e=>select([e.latlng.lat,e.latlng.wrap().lng],false,true));
msg(t[19]);
$('pin').textContent=t[19];
$('gps').onclick=()=>{
  const fail=()=>msg(t[23]);
  if(!navigator.geolocation)return fail();
  const v=version;
  navigator.geolocation.getCurrentPosition(({coords:c})=>{if(v===version)select([c.latitude,c.longitude],true,true)},fail,{enableHighAccuracy:true,timeout:12000});
};
function button(parent,label,action){
  const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=action;$(parent).append(el);return el;
}
$('find').onclick=async()=>{
  const v=++version;
  $('find').disabled=true;msg(t[20]);$('choices').replaceChildren();clearRoute();layer.clearLayers();hospitals.length=0;pin(coords);
  try{
    const {items,source,asOf,radius,outside}=await post('hospitals',{coords});
    if(v!==version)return;
    if(outside){msg(indiaText[8]);return}
    const nearby=items;
    msg(nearby.length?t[39]+' · '+indiaText[10]+' '+radius+' km':indiaText[9]);
    if(nearby.length)map.fitBounds([coords,...nearby.map(h=>h.coords)],{padding:[25,25],maxZoom:16});
    for(const h of nearby){
      const name=h[lang]||h.name;
      const marker=pin(h.coords,hospitals.length+1);
      hospitals.push(marker);
      const b=button('choices',hospitals.length+'. '+name+' · '+(h.d/1000).toFixed(2)+' '+t[28],async()=>{
        const ticket=++version;
        for(const item of $('choices').children)item.setAttribute('aria-pressed',String(item===b));
        clearRoute();msg(t[20]);
        try{
          const r=await post('route',{coords,to:h.coords});
          if(ticket!==version)return;
          trace(r,h,name,marker);
          msg(name+' · '+(r.distance/1000).toFixed(2)+' '+t[29]+' · '+Math.ceil(r.duration/60)+' '+t[30]+' · OSRM');
        }catch{if(ticket===version)msg(t[31])}
      });
      const tip=document.createElement('span');tip.textContent=name;
      marker.bindTooltip(tip).on('click',()=>b.click());
    }
    const stamp=document.createElement('small');stamp.textContent=t[38]+' · '+source+' · '+new Date(asOf).toLocaleString(lang);$('choices').append(stamp);
  }catch{if(v===version)msg(t[22])}
  finally{if(v===version)$('find').disabled=false}
};
async function historyList(){
  try{
    const {incidents}=await (await fetch('/api/incidents')).json();
    $('history').textContent=incidents.length?'':t[27];
    for(const r of incidents){
      const title=t[r.sensor?25:26]+' · '+new Date(r.at).toLocaleString(lang);
      button('history',title+' · '+(r.events.at(-1)?.stage||'REVIEW'),()=>{
        operator(r);
        select(r.coords);
        $('receipt').textContent=[title,r.occupants,r.unconscious?t[10]:'',...r.hazards.map(h=>t[h==='Fire'?11:12])].filter(Boolean).join(' · ');
        if(r.occupants)button('receipt',t[41],async e=>{
          const b=e.target;b.disabled=true;
          try{const ai=await post('brief',r);b.replaceWith(ai.explanation?t[40]+' · '+ai.explanation:t[42])}catch{b.replaceWith(t[42])}
        });
      });
    }
  }catch{$('history').textContent=t[22]}
}
let currentReport='',snapshot='';
const local=(en,hi,te)=>({en,hi,te})[lang];
fetch('/api/health').then(r=>r.json()).then(({channels})=>{
  if(!channels.length){
    $('relay').textContent=local('Local review only · No alert providers connected','केवल स्थानीय समीक्षा · कोई अलर्ट सेवा नहीं','స్థానిక సమీక్ష మాత్రమే · హెచ్చరిక సేవలు లేవు');
    return;
  }
  const label=document.createElement('label'),box=document.createElement('input');
  box.id='share';box.type='checkbox';
  label.append(box,local('Share GPS and report time for new reports and automatic alerts with','नई रिपोर्ट और स्वचालित अलर्ट का GPS और समय साझा करें','కొత్త నివేదికలు, ఆటో హెచ్చరికల GPS, సమయం పంచుకోండి')+' '+channels.join(' + '));
  $('relay').append(label);
  document.querySelector('[data-t="2"]').textContent=local('Prototype. Delivery is not guaranteed.','परीक्षण। सूचना पहुँचने की गारंटी नहीं है।','పరీక్ష. సందేశం చేరుతుందని హామీ లేదు.');
}).catch(()=>{ $('relay').textContent=t[22] });
function operator(r){
  currentReport=r.id;
  const panel=$('response');
  const stage=r.events.at(-1)?.stage||'REVIEW';
  panel.replaceChildren();
  const line=document.createElement('p');
  line.textContent=local('Local record','स्थानीय रिकॉर्ड','స్థానిక రికార్డు')+' · '+r.id.slice(0,8)+' · '+r.coords.map(x=>x.toFixed(5)).join(', ');
  panel.append(line);
  for(const text of [...r.events.map(e=>new Date(e.at).toLocaleTimeString(lang)+' '+e.stage+' '+(e.unit||'')),...r.alerts.map(a=>a.channel+' · '+a.state+' ('+a.attempts+')')]){
    const row=document.createElement('div');row.textContent=text;panel.append(row);
  }
  const actions={REVIEW:['VERIFIED','DISMISSED'],VERIFIED:['ASSIGNED','DISMISSED'],ASSIGNED:['ON_SCENE','CANCELLED'],ON_SCENE:['TRANSPORT'],TRANSPORT:['HANDOVER']};
  for(const next of actions[stage]||[])button('response',local('Record','दर्ज करें','నమోదు')+' · '+next,async e=>{
    const unit=next==='ASSIGNED'?prompt(local('Confirmed ambulance ID','एम्बुलेंस आईडी','అంబులెన్స్ ఐడి'))?.trim().toUpperCase():undefined;
    if(next==='ASSIGNED'&&!unit)return;
    const b=e.currentTarget;b.disabled=true;
    try{
      const result=await post('response',{id:r.id,stage:next,unit});
      if(currentReport===r.id)operator(result.incident);
      await historyList();
    }catch{b.disabled=false;alert(local('Check the stage, connection or unit availability.','स्थिति, कनेक्शन या यूनिट जाँचें।','స్థితి, కనెక్షన్ లేదా యూనిట్ తనిఖీ చేయండి.'))}
  });
}
historyList();
setInterval(async()=>{
  if(document.hidden)return;
  try{
    const {incidents}=await (await fetch('/api/incidents')).json();
    const state=JSON.stringify(incidents);
    if(snapshot!==state){
      snapshot=state;
      const active=incidents.find(x=>x.id===currentReport);
      if(active)operator(active);
      await historyList();
    }
  }catch{$('history').textContent=t[22];snapshot=''}
},5000);
async function save(sensor){
  const report={coords,id:crypto.randomUUID(),sensor,share:$('share')?.checked===true};
  if(!sensor)Object.assign(report,{occupants:$('people').valueAsNumber,unconscious:$('unresponsive').checked,
    hazards:[...document.querySelectorAll('form input[value]:checked')].map(x=>x.value)});
  $('save').disabled=true;
  try{
    const {incident}=await post('incidents',report);
    operator(incident);
    $('receipt').textContent=t[24]+' · '+t[sensor?25:26];
    if(!sensor)document.querySelector('form').reset();
    await historyList();
  }catch{$('receipt').textContent=t[43];if(sensor)$('motion').textContent=t[43]}
  finally{$('save').disabled=false}
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();if(coords)save(false)};
let watchId,fix,timer,deadline,lastMotion;
const dialog=document.querySelector('dialog');
const statusText=i=>$('motion').textContent=t[i];
function stop(){
  if(watchId!=null)navigator.geolocation.clearWatch(watchId);
  watchId=null;window.removeEventListener('devicemotion',motion);
  clearInterval(timer);$('lang').disabled=false;$('watch').textContent=t[17];
  $('motion').textContent='';
}
function cancel(){stop();dialog.close()}
$('cancel').onclick=cancel;dialog.oncancel=cancel;
function alertMotion(){
  const position=[fix.coords.latitude,fix.coords.longitude];
  stop();$('lang').disabled=true;
  deadline=Date.now()+30000;
  dialog.showModal();
  function tick(){
    const left=Math.ceil((deadline-Date.now())/1000);
    $('remaining').textContent=t[36]+' '+left+' '+t[37];
    if(left<=0){cancel();select(position);save(true)}
  }
  timer=setInterval(tick,250);tick();
}
// Online mean and variance of peak linear acceleration per second.
// This detects motion outliers only. No crash labels are inferred.
let count,mean,m2,peak,start,squares=0,samples=0;
function motion(e){
  const a=e.acceleration;
  if(!a||![a.x,a.y,a.z].every(Number.isFinite))return;
  lastMotion=Date.now();
  if(!fix||lastMotion-fix.timestamp>20000||fix.coords.accuracy>100)return;
  const magnitude=Math.hypot(a.x,a.y,a.z);
  peak=Math.max(peak,magnitude);
  squares+=magnitude*magnitude;samples++;
  if(lastMotion-start<1000)return;
  const model=globalThis.tripModel;
  const unusual=!model||Math.hypot(peak/model.scale[0],Math.sqrt(squares/samples)/model.scale[1])>model.threshold;
  squares=samples=0;
  if(count>=30&&unusual&&peak>Math.max(25,mean+6*Math.sqrt(m2/(count-1))))return alertMotion();
  const delta=peak-mean;
  mean+=delta/++count;m2+=delta*(peak-mean);
  start=lastMotion;peak=0;
  $('motion').textContent=count<30?t[33]+' · '+count+'/30':t[34]+' · '+count;
}
$('watch').textContent=t[17];
$('watch').onclick=async()=>{
  if(watchId!=null)return stop();
  if(!window.DeviceMotionEvent||!navigator.geolocation)return statusText(35);
  try{
    if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')return statusText(35);
    fix=null;count=mean=m2=peak=samples=squares=0;start=lastMotion=Date.now();
    statusText(32);$('watch').textContent=t[18];$('lang').disabled=true;
    watchId=navigator.geolocation.watchPosition(p=>{fix=p},()=>{stop();statusText(23)},{enableHighAccuracy:true,maximumAge:0});
    window.addEventListener('devicemotion',motion);
    timer=setInterval(()=>{
      if(Date.now()-lastMotion>10000){stop();statusText(35)}
      else if(!fix||Date.now()-fix.timestamp>20000||fix.coords.accuracy>100)statusText(44);
    },1000);
  }catch{stop();statusText(35)}
};
