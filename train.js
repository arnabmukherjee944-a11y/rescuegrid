// Robust one-class detector for mounted-phone acceleration, not crash classification.
const fs=require('node:fs');
function windows(trip){
  const file='.training/'+trip+'-aceleracaoLinear.csv';
  const output=[];
  let start=0,n=0,peak=0,squares=0;
  for(const line of fs.readFileSync(file,'utf8').trim().split(/\r?\n/).slice(1)){
    const [,time,x,y,z]=line.split(',');
    const value=Math.hypot(+x,+y,+z);
    if(!Number.isFinite(value)||!Number.isFinite(+time))throw Error('Invalid sensor sample');
    if(!start)start=+time;
    if(+time-start>=1e9){
      if(n>=15&&+time-start<1.2e9)output.push([peak,Math.sqrt(squares/n)]);
      start=+time;n=peak=squares=0;
    }
    n++;peak=Math.max(peak,value);squares+=value**2;
  }
  if(output.length<60)throw Error('Too few complete windows');
  return output;
}
const quantile=(values,q)=>values.slice().sort((a,b)=>a-b)[Math.floor((values.length-1)*q)];
const train=[16,17,20].flatMap(windows),test=windows(21);
const scale=[0,1].map(i=>quantile(train.map(w=>w[i]),0.95));
const score=([p,r])=>Math.hypot(p/scale[0],r/scale[1]);
const threshold=quantile(train.map(score),0.999);
const params={scale,threshold,trainWindows:train.length,testWindows:test.length,
  testOutliers:test.filter(w=>score(w)>threshold).length};
console.log(params);
fs.writeFileSync('detector.js','globalThis.tripModel='+JSON.stringify(params)+';\n');
