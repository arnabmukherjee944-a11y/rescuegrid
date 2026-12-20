const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const assets={
  'styles.css':'styles.css','workflow.css':'workflow.css','running-ambulance.jpg':'running-ambulance.jpg',
  'display.woff2':'node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2',
  'text.woff2':'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  'leaflet.js':'node_modules/leaflet/dist/leaflet.js','leaflet.css':'node_modules/leaflet/dist/leaflet.css'
};
const html=read('index.html').replace(/<details open>[\s\S]*?<\/dialog>/,'</aside></div></section>')
  .replace('<script defer src="/detector.js"></script>','');
const parts=read('app.js').split('async function historyList()');
if(parts.length!==2 || /<form|<details|detector\.js|\/api\/incidents/.test(html+parts[0]))throw Error('Review public boundary');
const js=parts[0]+String.raw`
let currentReport='';
document.querySelector('[data-t="2"]').textContent={
  en:'Map preview only. No reports are filed and no responders are contacted.',
  hi:'केवल नक्शा। रिपोर्ट दर्ज नहीं होती और किसी सेवा को सूचना नहीं जाती।',
  te:'మ్యాప్ మాత్రమే. నివేదిక నమోదు కాదు. అత్యవసర సేవలకు సమాచారం వెళ్లదు.'
}[lang];
document.querySelector('[data-i="6"]').textContent=indiaText[3];
t[8]=t[0];
`;
const out={
  'index.html':html,'app.js':js,
  'licenses.txt':['leaflet','@fontsource/barlow-condensed','@fontsource-variable/manrope']
    .map(pkg=>pkg+'\n'+read('node_modules/'+pkg+'/LICENSE')).join('\n')
};
const files=[...Object.keys(assets),...Object.keys(out)];
fs.mkdirSync('dist',{recursive:true});
for(const entry of fs.readdirSync('dist',{withFileTypes:true})){
  if(!entry.isFile()||![...files,'_worker.js'].includes(entry.name))throw Error('Unexpected dist entry '+entry.name);
}
out['_worker.js']='const files='+JSON.stringify(files)+';\n'+read('india.js').replace('module.exports=india;','')+'\n'+read('public-worker.mjs');
for(const [name,path] of Object.entries(assets))fs.copyFileSync(path,'dist/'+name);
for(const [name,data] of Object.entries(out))fs.writeFileSync('dist/'+name,data);
