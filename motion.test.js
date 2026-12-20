const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const code=require('node:fs').readFileSync('app.js','utf8').split('let watchId,')[1];
for(const cancel of [true,false])test(cancel?'Cancel prevents local report':'Timeout saves once',()=>{
  let now=100000,callback,sample,tick,reports=0,visible=false;
  const nodes={watch:{},motion:{},lang:{},cancel:{},remaining:{}};
  const dialog={showModal(){visible=true},close(){visible=false}};
  const context={document:{querySelector:()=>dialog},$:id=>nodes[id],t:[],Date:{now:()=>now},
    window:{DeviceMotionEvent:{},addEventListener:(_,fn)=>sample=fn,removeEventListener:()=>{}},
    DeviceMotionEvent:{},navigator:{geolocation:{watchPosition(fn){callback=fn;return 1},clearWatch(){}}},
    setInterval(fn){tick=fn;return 1},clearInterval(){tick=null},select:()=>{},save:sensor=>{assert.equal(sensor,true);reports++}};
  vm.runInNewContext(require('node:fs').readFileSync('detector.js','utf8')+'\nlet watchId,'+code,context);
  nodes.watch.onclick();
  for(let i=0;i<31;i++){
    now+=1100;
    callback({timestamp:now,coords:{latitude:13,longitude:80,accuracy:5}});
    sample({acceleration:{x:i===30?35:1,y:0,z:0}});
    if(i<30)assert.equal(visible,false);
  }
  assert.equal(visible,true);
  if(cancel)nodes.cancel.onclick();
  now+=31000;tick?.();
  assert.equal(visible,false);assert.equal(reports,cancel?0:1);
});
