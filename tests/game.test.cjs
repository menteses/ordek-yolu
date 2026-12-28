const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=['levels.js','i18n.js','fx.js','game.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n');
function game(data={},reduced=true,voice=false){
 const nodes=new Map(),events={},winEvents={},storage={ 'ordek-yolu':JSON.stringify(data) };
 let now=0;const images=[],spoken=[];let speechCancels=0;const perf={rectReads:0,stripWrites:0,layerPaints:0,screenPaints:0,spriteDraws:[]};
 const gradient={addColorStop(){}};
 const makeContext=layer=>new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='clearRect'?()=>{perf[layer?'layerPaints':'screenPaints']++}:k==='drawImage'?(img,x)=>{if(img.src)perf.spriteDraws.push([img.src,x])}:()=>{},set:(o,k,v)=>(o[k]=v,true)});const ctx=makeContext(false);
 function node(id){if(!nodes.has(id))nodes.set(id,{id,hidden:['end','pick','set'].includes(id),dataset:{},style:{},clientWidth:400,events:{},setAttribute(){},focus(){},getContext:()=>ctx,getBoundingClientRect:()=>{perf.rectReads++;return{left:0,top:0,width:400,height:400}},addEventListener(t,f){this.events[t]=f},setPointerCapture(){},click(){this.onclick?.()}});return nodes.get(id)}
 const dots=node('dots');let markup='';Object.defineProperty(dots,'innerHTML',{get:()=>markup,set:v=>{markup=v;perf.stripWrites++}});
 const document={hidden:false,getElementById:node,querySelector:node,createElement:()=>{const c=makeContext(true);return{width:0,height:0,getContext:()=>c}},addEventListener(t,f){events[t]=f}};
 const sandbox={console,document,Image:class{constructor(){images.push(this);this.naturalWidth=1792;this.naturalHeight=256}},window:{addEventListener(t,f){winEvents[t]=f}},matchMedia:()=>({matches:reduced}),performance:{now:()=>now},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},setInterval(){},requestAnimationFrame:()=>1,devicePixelRatio:1,ResizeObserver:class{observe(){}}};
 if(voice){sandbox.window.Audio=class{constructor(){this.src='';this.currentTime=0} getAttribute(){return this.src} play(){spoken.push(this.src);return Promise.resolve()} pause(){speechCancels++}}}
 vm.createContext(sandbox);
 const expose=`window.api={load,loadDay,dayBoard,today,yesterday,daily:DAILY,worlds:WORLDS,text:TEXT,day:()=>day,lang:()=>lang,home,start,step,moveTo,finishDrag,draw,frame,refresh,syncClock,save,validPaths,at,full,route,filled,facing,mood,teaching,dry:()=>[...dryCells],levels:LEVELS,state:()=>({lv,paths,won,fl,pos,el,hinted,run,drag,pointer,done,best,activeClock}),stop:()=>{raf=0}};`;
 vm.runInContext(source.replace(/}\s*$/,expose+'}'),sandbox);
 const api=sandbox.window.api;
 images.forEach(img=>img.onload?.());
 const state=()=>JSON.parse(JSON.stringify(api.state()));
 const click=id=>node(id).click();
 function pointer(type,c,id=1,samples=[]){const n=api.levels[state().lv].n,cell=400/n,point=c=>({clientX:c===null?-10:(c%n+.5)*cell,clientY:c===null?-10:((c/n|0)+.5)*cell});node('c').events[type]({pointerId:id,pointerType:'touch',button:0,...point(c),getCoalescedEvents:()=>samples.map(point),preventDefault(){}})}
 return {api,state,node,click,pointer,document,events,winEvents,storage,perf,spoken,speechCancels:()=>speechCancels,advance(ms){now+=ms}};
}
test('every campaign board completes by direct path drawing and render their result',()=>{
 const g=game();g.api.home(false);
 assert.equal(g.api.levels.length,140);assert.equal(g.api.worlds.reduce((a,b)=>a+b),140);
 for(let i=0;i<140;i++){
  g.api.load(i);
  const level=g.api.levels[i],used=new Set(level.r);
  for(const q of level.p){
   assert.equal(g.api.start(q[0]),true);
   for(const [j,c] of q.entries()){assert(!used.has(c));used.add(c);if(j)assert(g.api.step(c))}
   g.api.finishDrag();
  }
  assert.equal(used.size,level.n*level.n);assert(g.state().won);assert.equal(g.state().done[i]&1,1);
  g.api.frame(100);assert.equal(g.node('end').hidden,false);g.api.draw();
 }
});
test('each board gives one hint, the same colour after restart, and only one star',()=>{
 const g=game();g.api.home(false);
 for(let i=0;i<140;i++){g.api.load(i);g.click('hint');const first=JSON.stringify(g.state().paths);assert(g.state().hinted);assert(!g.state().won);
  g.click('hint');assert.equal(JSON.stringify(g.state().paths),first);g.click('reset');g.click('hint');assert.equal(JSON.stringify(g.state().paths),first)}
 g.api.load(0);g.click('hint');g.api.levels[0].p.forEach((s,i)=>{if(!g.api.full(i)){g.api.start(s[0]);for(const c of s.slice(1))g.api.moveTo(c);g.api.finishDrag(true)}});
 assert(g.state().won);assert.equal(g.state().done[0],1);
});
test('pointer ownership: ignores another finger; tap preserves path; cancellation restores it',()=>{
 const g=game();g.api.home(false);
 g.pointer('pointerdown',10);g.pointer('pointermove',9,2);assert.deepEqual(g.state().paths[0],[10]);
 g.pointer('pointermove',9);g.pointer('pointermove',5);g.pointer('pointerup',5,2);assert.equal(g.state().pointer,1);
 g.pointer('pointerup',5);assert.deepEqual(g.state().paths[0],[10,9,5]);
 g.pointer('pointerdown',10);g.pointer('pointerup',10);assert.deepEqual(g.state().paths[0],[10,9,5]);
 g.pointer('pointerdown',10);g.pointer('pointermove',11);g.pointer('pointercancel',11);assert.deepEqual(g.state().paths[0],[10,9,5]);assert.equal(g.state().pointer,null);
});
test('out-of-board pointer cannot create an accidental edge channel',()=>{
 const g=game();g.api.home(false);g.pointer('pointerdown',10);g.pointer('pointermove',9);g.pointer('pointermove',null);g.pointer('pointerup',null);assert.deepEqual(g.state().paths[0],[10,9]);
});
test('crossing truncates the old path and undo restores both paths',()=>{
 const g=game();g.api.home(false);g.api.start(10);g.api.step(9);g.api.step(5);g.api.finishDrag();
 g.api.start(6);assert(g.api.step(5));g.api.finishDrag();
 assert.deepEqual(g.state().paths.slice(0,2),[[10,9],[6,5]]);
 g.click('undo');assert.deepEqual(g.state().paths.slice(0,2),[[10,9,5],[]]);
});
test('rejects wrong-colour endpoints, jumps and stones; reversible paths work',()=>{
 const g=game();g.api.home(false);g.api.start(10);assert(!g.api.step(6));assert(!g.api.step(0));g.api.finishDrag();
 for(const c of [1,5,9,10]){if(c===1)g.api.start(c);else assert(g.api.step(c))}g.api.finishDrag();assert(g.api.full(0));assert.deepEqual(Array.from(g.api.route(0)),[10,9,5,1]);
 const index=g.api.levels.findIndex(l=>l.r.length);g.api.load(index);
 const level=g.api.levels[index];const [rock]=level.r;const route=level.p.find(q=>q.some(c=>Math.abs(c%level.n-rock%level.n)+Math.abs((c/level.n|0)-(rock/level.n|0))===1));
 g.api.start(route[0]);for(const c of route.slice(1)) {const h=g.state().paths[level.p.indexOf(route)].at(-1);if(Math.abs(h%level.n-rock%level.n)+Math.abs((h/level.n|0)-(rock/level.n|0))===1){assert(!g.api.step(rock));break}g.api.step(c)}
});
test('timer excludes level menu, background and home; restart resets hint and elapsed time',()=>{
 const g=game();g.api.home(false);g.api.start(10);g.api.step(9);g.api.finishDrag();g.advance(1234);g.api.syncClock();
 assert.equal(g.state().el,1.234);g.click('lv');g.advance(5000);g.api.syncClock();assert.equal(g.state().el,1.234);
 g.click('close');g.advance(1000);g.api.syncClock();assert.equal(g.state().el,2.234);
 g.document.hidden=true;g.events.visibilitychange();g.advance(7000);g.api.syncClock();assert.equal(g.state().el,2.234);
 g.document.hidden=false;g.events.visibilitychange();g.advance(2000);g.api.syncClock();assert.equal(g.state().el,4.234);
 g.click('hint');assert(g.state().hinted);g.click('reset');assert.equal(g.state().el,0);assert.equal(g.state().hinted,false);assert(g.state().paths.every(p=>!p.length));
});
test('draft and records survive reload, invalid saved path is discarded',()=>{
 const g=game({done:[3],best:[8],sound:false});g.api.home(false);g.api.load(1);g.click('hint');g.advance(1200);g.api.syncClock();g.winEvents.pagehide();
 const saved=JSON.parse(g.storage['ordek-yolu']);const restored=game(saved);assert.equal(restored.state().lv,1);assert.deepEqual(restored.state().paths,g.state().paths);assert.equal(restored.state().el,1.2);assert(restored.state().hinted);assert.equal(restored.state().best[0],8);
 const corrupt=game({...saved,draft:{...saved.draft,paths:[[999],[],[],[]]}});assert(corrupt.state().paths.every(p=>!p.length));
});
test('all-complete home play starts a fresh level, picker result interaction works',()=>{
 const g=game({done:Array(140).fill(7),lv:139});g.click('goPlay');assert.equal(g.state().lv,0);g.click('lv');assert.equal(g.node('pick').hidden,false);g.click('close');assert.equal(g.node('pick').hidden,true);
});
test('existing level generator solver finds one solution for every board',()=>{
 const gen=fs.readFileSync(path.join(__dirname,'../gen.js'),'utf8').split('const plan=')[0];
 const levels=game().api.levels;
 const results=vm.runInNewContext(gen+'\n'+JSON.stringify(levels.slice(0,20))+'.map(l=>count(l.n,l.r,l.p))');
 assert.equal(results.length,20);assert(results.every(n=>n===1));
});

test('original 3D atlas and cover have the expected transparent WebP dimensions',()=>{
 const dimensions=name=>{
  const b=fs.readFileSync(path.join(__dirname,'../assets',name));
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,16),'WEBPVP8X');
  assert(b[20]&0x10,'alpha flag is set');
  return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
 };
 assert.deepEqual(dimensions('clay-ducks.webp'),[7*256,256]);
 assert.deepEqual(dimensions('clay-pond.webp'),[640,640]);
});

test('restored illustrated duck atlas contains seven transparent 256px sprites',()=>{
 const b=fs.readFileSync(path.join(__dirname,'../assets/ducks.webp'));
 assert.equal(b.toString('ascii',0,4),'RIFF');
 assert.equal(b.toString('ascii',8,16),'WEBPVP8X');
 assert(b[20]&0x10,'alpha flag is set');
 assert.equal(b.readUIntLE(24,3)+1,7*256);
 assert.equal(b.readUIntLE(27,3)+1,256);
});

test('active duck reacts and faces a drawn path without changing other ducks',()=>{
 const g=game({},false);g.api.home(false);
 assert.equal(g.api.start(10),true);
 assert.equal(g.api.mood(0,false).selected,true);
 assert.equal(g.api.mood(1,false).selected,undefined);
 assert(g.api.step(9));assert.equal(g.api.facing(0,false).flip,true);
 g.api.draw();g.api.finishDrag();assert.equal(g.api.mood(0,false).selected,undefined);
 assert.equal(g.api.facing(0,false).flip,true);
 // The first step points right after restarting the same duck.
 assert(g.api.start(10));assert(g.api.step(11));assert.equal(g.api.facing(0,true).flip,false);
 g.api.finishDrag(false);assert.equal(g.api.facing(0,false).flip,true);
});
test('reverse drawing and vertical paths keep the selected duck direction meaningful',()=>{
 const g=game();g.api.home(false);
 assert(g.api.start(1));assert.equal(g.api.mood(0,false).selected,true);
 assert(g.api.step(5));assert(g.api.step(9));assert(g.api.step(10));
 assert.equal(g.api.facing(0,false).flip,true);g.api.finishDrag();
 assert(g.api.start(0));assert(g.api.step(4));assert.equal(g.api.facing(2,false).vertical,1);
 g.api.finishDrag();assert.equal(g.api.mood(0,false).selected,undefined);
});

test('static terrain, pool and token layers are reused while ducks animate',()=>{
 const g=game({},false);g.api.home(false);g.api.draw();
 const first=g.perf.layerPaints;assert.equal(first,3);
 for(let i=0;i<20;i++)g.api.draw();
 assert.equal(g.perf.layerPaints,first);
 g.api.start(10);g.api.step(9);g.api.draw();
 assert.equal(g.perf.layerPaints,first+1,'only changed channel/terrain is rebuilt');
 g.api.draw();assert.equal(g.perf.layerPaints,first+1);
});
test('fast pointer batches use one geometry read and do not rebuild unchanged markers',()=>{
 const g=game();g.api.home(false);
 const before=g.perf.rectReads;g.pointer('pointerdown',10);
 const writes=g.perf.stripWrites;
 g.pointer('pointermove',5,1,[9]);
 assert.deepEqual(g.state().paths[0],[10,9,5]);
 assert.equal(g.perf.stripWrites,writes);
 g.pointer('pointermove',1,1,[5]);g.pointer('pointerup',1);
 assert(g.api.full(0));assert.equal(g.perf.rectReads,before+1);
});
test('idle rendering skips unnecessary high-refresh frames but input draws immediately',()=>{
 const g=game({},false);g.api.home(false);g.api.frame(100);const base=g.perf.screenPaints;
 g.api.frame(108);g.api.frame(116);g.api.frame(125);
 assert.equal(g.perf.screenPaints,base);
 g.api.frame(134);assert.equal(g.perf.screenPaints,base+1);
 g.api.start(10);g.api.step(9);g.api.frame(142);assert.equal(g.perf.screenPaints,base+1);
 g.api.frame(151);assert.equal(g.perf.screenPaints,base+2);
});

test('reaching the pool locks the completed route against trailing pointer samples and release jitter',()=>{
 const g=game({},false);g.api.home(false);
 g.pointer('pointerdown',10);
 // The finger reaches the pool, then jitters back one cell in the same event.
 g.pointer('pointermove',5,1,[9,5,1]);
 assert.deepEqual(g.state().paths[0],[10,9,5,1]);assert(g.api.full(0));
 g.api.frame(100);g.api.frame(150);
 assert(g.state().fl[0]>0);
 g.pointer('pointerup',5);
 assert.deepEqual(g.state().paths[0],[10,9,5,1]);assert(g.api.full(0));
 assert(g.state().fl[0]>0);
 g.click('undo');assert.deepEqual(g.state().paths[0],[]);
});
test('completed routes survive pointercancel, lost capture and a reload before finger release',()=>{
 for(const event of ['pointercancel','lostpointercapture']){
  const g=game({},false);g.api.home(false);
  g.pointer('pointerdown',10);g.pointer('pointermove',1,1,[9,5]);
  assert(g.api.full(0));
  // A completed path must be saved as soon as its water can start.
  const draft=JSON.parse(g.storage['ordek-yolu']);
  assert.deepEqual(game(draft).state().paths[0],[10,9,5,1]);
  g.api.frame(100);g.api.frame(150);assert(g.state().fl[0]>0);
  g.pointer(event,5);
  assert(g.api.full(0));assert(g.state().fl[0]>0);assert.equal(g.state().pointer,null);
  // A deliberate new gesture can still edit a connected path.
  g.pointer('pointerdown',10);g.pointer('pointermove',9);g.pointer('pointerup',9);
  assert.deepEqual(g.state().paths[0],[10,9]);
 }
});

test('cancelling an unrelated gesture does not restart another duck water flow',()=>{
 const g=game({},false);g.api.home(false);
 g.pointer('pointerdown',10);g.pointer('pointermove',1,1,[9,5]);g.pointer('pointerup',1);
 g.api.frame(100);g.api.frame(150);const water=g.state().fl[0];assert(water>0);
 g.pointer('pointerdown',6);g.pointer('pointermove',7);g.pointer('pointercancel',7);
 assert(g.api.full(0));assert.equal(g.state().fl[0],water);
 // Merely tapping an already connected duck must also preserve its water.
 g.pointer('pointerdown',10);g.pointer('pointerup',10);
 assert(g.api.full(0));assert.equal(g.state().fl[0],water);
});

test('front atlas has seven transparent sprites and only the selected duck uses its pose',()=>{
 const b=fs.readFileSync(path.join(__dirname,'../assets/ducks-front.webp'));
 assert.equal(b.toString('ascii',8,16),'WEBPVP8X');assert(b[20]&0x10);
 assert.equal(b.readUIntLE(24,3)+1,7*256);assert.equal(b.readUIntLE(27,3)+1,256);
 for(const reduced of [true,false]){
  const g=game({},reduced);g.api.home(false);
  const poses=()=>{g.perf.spriteDraws.length=0;g.api.draw();return g.perf.spriteDraws.filter(([src])=>src.includes('ducks-front')).map(([,x])=>x/256)};
  assert.deepEqual(poses(),[]);
  g.pointer('pointerdown',10);assert.deepEqual(poses(),[0]);
  g.pointer('pointermove',9);assert.deepEqual(poses(),[0]);
  g.pointer('pointerup',9);assert.deepEqual(poses(),[]);
  g.pointer('pointerdown',6);g.pointer('pointerup',6);assert.deepEqual(poses(),[1]);
  assert.deepEqual(g.state().paths[1],[],'tap does not edit paths');
  g.advance(421);assert.deepEqual(poses(),[]);
  g.pointer('pointerdown',6);g.pointer('pointercancel',6);assert.deepEqual(poses(),[]);
  g.pointer('pointerdown',10);g.pointer('pointerup',10);g.api.load(1);assert.deepEqual(poses(),[]);
 }
});

const solve=(g,level)=>{for(const q of level.p){g.api.start(q[0]);for(const c of q.slice(1))g.api.step(c);g.api.finishDrag()}};
test('every campaign and daily board is a valid full tiling with at most seven colours',()=>{
 const g=game();
 for(const l of [...g.api.levels,...g.api.daily]){
  const seen=new Set(l.r);assert(l.p.length<=7);
  for(const q of l.p){assert(q.length>2);q.forEach((c,j)=>{assert(c>=0&&c<l.n*l.n&&!seen.has(c));seen.add(c);if(j){const a=q[j-1];assert.equal(Math.abs(a%l.n-c%l.n)+Math.abs((a/l.n|0)-(c/l.n|0)),1)}})}
  assert.equal(seen.size,l.n*l.n);
 }
});
test('daily puzzle keeps its own stars and streak without touching campaign progress',()=>{
 const g=game({lv:3});const y=g.api.yesterday(g.api.today());
 const s=game({lv:3,day:{stars:{},streak:4,last:y}});s.api.home(false);s.api.loadDay();
 solve(s,s.api.dayBoard(s.api.today()));
 assert(s.state().won);assert.equal(s.api.day().streak,5);assert.equal(s.api.day().stars[s.api.today()]&1,1);
 assert.equal(s.state().done.filter(Boolean).length,0);assert.equal(s.state().lv,3);
 s.api.loadDay();solve(s,s.api.dayBoard(s.api.today()));assert.equal(s.api.day().streak,5,'same day counts once');
 assert.equal(g.api.dayBoard('2027-01-01'),g.api.dayBoard('2027-01-01'));
 assert.notEqual(JSON.stringify(g.api.dayBoard('2027-01-01')),JSON.stringify(g.api.dayBoard('2027-01-02')));
});
test('an unfinished daily draft is restored the same day and ignored later',()=>{
 const g=game();g.api.home(false);g.api.loadDay();const q=g.api.dayBoard(g.api.today()).p[0];
 g.api.start(q[0]);g.api.step(q[1]);g.api.finishDrag();g.winEvents.pagehide();
 const saved=JSON.parse(g.storage['ordek-yolu']);assert.deepEqual(game(saved).state().paths[0],[q[0],q[1]]);
 saved.draft.day='2000-01-01';assert(game(saved).state().paths.every(p=>!p.length));
});
test('settings persist, language switches all texts, old saves still load',()=>{
 const g=game({done:[7,1],sound:false});assert.equal(g.api.lang(),'tr');
 g.click('sMusic');g.click('sVib');g.click('sLang');
 const saved=JSON.parse(g.storage['ordek-yolu']);assert.equal(saved.music,false);assert.equal(saved.vib,false);assert.equal(saved.lang,'en');assert.equal(saved.sound,false);assert.deepEqual(saved.done,[7,1]);
 assert.equal(g.node('goPlay').textContent,'Play');assert.equal(g.node('msg').textContent,g.api.text.en.start);
 assert.deepEqual(Object.keys(g.api.text.en),Object.keys(g.api.text.tr));
 g.click('sWipe');assert.deepEqual(g.state().done,[7,1],'first tap only asks');g.click('sWipe');assert.deepEqual(g.state().done,[]);
});
test('offline file list only names files that exist',()=>{
 const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'),list=sw.slice(sw.indexOf('['),sw.indexOf(']')+1);
 for(const f of JSON.parse(list.replace(/'/g,'"')))if(f!=='./')assert(fs.existsSync(path.join(__dirname,'..',f)),f);
});

test('first play demonstrates without spending a hint or writing a route, even with reduced motion',()=>{
 for(const reduced of [true,false]){
  const g=game({},reduced,true);assert.equal(g.spoken.length,0);
  g.click('goPlay');assert.equal(g.spoken.length,1);assert.equal(g.spoken[0],'assets/voice/tr-start.mp3');
  assert(g.api.teaching());g.api.draw();assert(g.state().paths.every(p=>!p.length));assert(!g.state().hinted);assert(!g.state().run);
  g.click('speakHelp');assert.equal(g.spoken.length,2);
  g.pointer('pointerdown',10);assert(!g.api.teaching());g.pointer('pointermove',9);g.pointer('pointerup',9);assert(!g.api.teaching());
 }
});
test('all connected with dry cells highlights only uncovered tiles and announces once after release',()=>{
 const g=game({},false,true);g.click('goPlay');g.spoken.length=0;
 for(const q of [[10,9,5,1],[0,4,8,12,13]]){g.api.start(q[0]);q.slice(1).forEach(c=>g.api.step(c));g.api.finishDrag()}
 assert.equal(g.spoken.length,0);assert.equal(g.api.dry().length,0);
 g.api.start(6);[7,11,15,14].forEach(c=>g.api.step(c));
 assert.deepEqual(Array.from(g.api.dry()),[2,3]);assert.equal(g.spoken.length,0);
 g.api.finishDrag();assert.equal(g.spoken.length,1);assert.equal(g.spoken[0],'assets/voice/tr-dry.mp3');assert(!g.state().won);
 g.api.refresh();g.api.draw();g.api.refresh();assert.equal(g.spoken.length,1);
 g.pointer('pointerdown',6);g.pointer('pointerup',6);assert.equal(g.spoken.length,1);
 g.click('speakHelp');assert.equal(g.spoken.length,2);
 g.api.start(6);[2,3,7,11,15,14].forEach(c=>g.api.step(c));g.api.finishDrag();
 assert.equal(g.api.dry().length,0);assert(g.state().won);assert.equal(g.spoken.at(-1),'assets/voice/tr-win-1.mp3');
});
test('speech is optional and localized, muted users retain visual guidance',()=>{
 const g=game({lang:'en'},true,true);g.click('goPlay');assert.equal(g.spoken[0],'assets/voice/en-start.mp3');
 g.click('gear');g.click('sSound');g.click('setClose');g.click('speakHelp');assert.equal(g.spoken.length,1);assert(g.node('speakHelp').disabled);
 assert(g.api.teaching());assert(g.speechCancels()>0);
 const noVoice=game();noVoice.click('goPlay');assert(noVoice.node('speakHelp').disabled);assert(noVoice.api.teaching());noVoice.api.draw();
});

test('voice help uses the correct recorded replay, not a device speech synthesizer',()=>{
 const g=game({},true,true);g.click('goPlay');g.pointer('pointerdown',10);g.pointer('pointermove',9);g.pointer('pointerup',9);
 g.click('speakHelp');assert.equal(g.spoken.at(-1),'assets/voice/tr-more.mp3');
 g.click('gear');g.click('sLang');g.click('setClose');g.click('speakHelp');assert.equal(g.spoken.at(-1),'assets/voice/en-more.mp3');
 g.document.hidden=true;g.events.visibilitychange();const before=g.spoken.length;g.click('speakHelp');assert.equal(g.spoken.length,before);
});

test('quack uses alternating short samples, suppresses rapid repeats, and stops when muted or hidden',async()=>{
 const loads=[],played=[];let now=0,stops=0;
 const document={hidden:false};
 class AudioContext{constructor(){this.state='running';this.destination={}} decodeAudioData(b){return Promise.resolve(b)} createGain(){return {gain:{value:0},connect(){return this}}} createBufferSource(){return {connect(g){this.gain=g;return g},start(){played.push([this.buffer.id,this.gain.gain.value])},stop(){stops++}}}}
 const sandbox={window:{AudioContext},document,performance:{now:()=>now},fetch:async src=>{loads.push(src);return{ok:true,arrayBuffer:async()=>({id:src,slice(){return this}})}},setInterval(){}};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(__dirname,'../fx.js'),'utf8'),sandbox);
 const fx=sandbox.FX,flush=()=>new Promise(r=>setImmediate(r));
 assert.equal(loads.length,4);
 fx.quack();await flush();assert.equal(played[0][0],'assets/sfx/quack-1.mp3');
 now=100;fx.quack();await flush();assert.equal(played.length,1);
 now=300;fx.quack();await flush();assert.equal(played[1][0],'assets/sfx/quack-2.mp3');assert(stops>0);
 now=600;fx.quack();await flush();assert.equal(played[2][0],'assets/sfx/quack-3.mp3');
 fx.quack(true);await flush();assert.equal(played[3][0],'assets/sfx/quack-win.mp3');
 fx.on.sound=false;now=1000;fx.quack();await flush();assert.equal(played.length,4);
 fx.on.sound=true;document.hidden=true;fx.quack();await flush();assert.equal(played.length,4);
});

test('victory narrations cycle through short praise, quiet wins and occasional long praise without repeats',()=>{
 const g=game({},true,true);g.api.home(false);
 const heard=[];
 for(let i=0;i<7;i++){
  g.api.load(0);const before=g.spoken.length;
  solve(g,g.api.levels[0]);assert(g.state().won);
  heard.push(g.spoken.length>before?g.spoken.at(-1):null);
  g.api.refresh();assert.equal(g.spoken.length,before+(heard.at(-1)?1:0));
 }
 assert.deepEqual(heard,['assets/voice/tr-win-1.mp3','assets/voice/tr-win-2.mp3',null,'assets/voice/tr-win-1.mp3','assets/voice/tr-win.mp3',null,'assets/voice/tr-win-1.mp3']);
 const saved=JSON.parse(g.storage['ordek-yolu']),restored=game(saved,true,true);restored.api.home(false);restored.api.load(0);solve(restored,restored.api.levels[0]);assert.equal(restored.spoken.at(-1),'assets/voice/tr-win-2.mp3');
});
