{
// Her bölüm: n = kenar, r = kayalar, p = çözüm yolları (ilk hücre ördek, son hücre havuz)
const $=i=>document.getElementById(i),cv=$('c'),screen=cv.getContext('2d'),TAU=Math.PI*2;let g=screen;
// Canlı renkler; ördek atlaslarının orta tonlarıyla eşleşir.
const COL=['#ffbb0a','#e4231a','#1f6fe0','#ee45a2','#f4f3ee','#8a30dc','#3a3c42'];
const SHAPES=['●','▲','■','♥','★','◆','✦'];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let lv=0,done=[],sound=true,music=true,vib=true,lang='',day={stars:{},streak:0,last:''},dayKey=null,world=0,L,paths,pos,hist=[],drag=-1,dragMoved=false,pointer=null,won=false,go=0,fl=[],S=0,cell=0,raf=0,last=0,time=0,ac,el=0,run=false,hinted=false,best=[],given={},savedDraft=null,winCursor=0,winClip=null;
// Yıldız bitleri: 1 bitirme, 2 ipucusuz, 4 hedef süre. Hedef, tahtanın boyuna göre.
const GOAL={4:10,5:20,6:35,7:60},mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t)%60).padStart(2,'0')}`;
const STAR=`<svg viewBox="0 0 24 24" class="CL"><path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300-6.500-3.500-6.500 3.500 1.300-7.300-5.300-5.100 7.300-1z" fill="#ffc21a" stroke="#b8700a" stroke-width="1.300" stroke-linejoin="round"/></svg>`,starRow=k=>[1,2,4].map(v=>v&k?1:0).sort((a,b)=>b-a).map(v=>STAR.replace('CL',v?'':'no')).join('');
try{const d=JSON.parse(localStorage.getItem('ordek-yolu')||'{}');lv=Number.isInteger(d.lv)&&LEVELS[d.lv]?d.lv:0;music=d.music!==false;vib=d.vib!==false;lang=TEXT[d.lang]?d.lang:'';if(d.day&&typeof d.day==='object')day={stars:d.day.stars||{},streak:d.day.streak|0,last:d.day.last||''};done=Array.isArray(d.done)?d.done:[];best=Array.isArray(d.best)?d.best:[];if(d.given&&typeof d.given==='object')given=d.given;sound=d.sound!==false;winCursor=Number.isInteger(d.winCursor)&&d.winCursor>=0?d.winCursor%6:0;savedDraft=d.draft||null}catch(e){}
if(!lang)lang=typeof navigator!=='undefined'&&navigator.language&&!/^tr/i.test(navigator.language)?'en':'tr';
let T=TEXT[lang];
// Önceden kaydedilmiş ElevenLabs rehberi. Ağ/API anahtarı veya cihazın TTS'i gerekmez.
let guideKey='',dryCells=[],guideAudio=null;
// Kısa övgüler, arada yalnızca ses efekti ve seyrek olarak uzun kutlama.
const WIN_VOICES=['win-1','win-2',null,'win-1','win',null];
const voiceAvailable=()=>typeof window.Audio==='function';
function stopSpeech(){if(guideAudio)try{guideAudio.pause();guideAudio.currentTime=0}catch(e){}}
function sayGuide(clip){
 if(!sound||document.hidden||!$('home').hidden||!$('set').hidden||!$('pick').hidden||(!$('end').hidden&&!clip.startsWith('win'))||!voiceAvailable())return;
 try{
  if(!guideAudio){guideAudio=new window.Audio();guideAudio.preload='auto'}
  stopSpeech();
  const src='assets/voice/'+lang+'-'+clip+'.mp3';
  // Tek oynatıcı: eski anons kesilir, aynı uyarı yeniden başlatılabilir.
  if(guideAudio.getAttribute('src')!==src)guideAudio.src=src;
  guideAudio.play()?.catch(()=>{}); // Otomatik oynatma engellenirse görsel rehber ve tekrar düğmesi kalır.
 }catch(e){}
}
function guideMessage(){
 if(won)return winClip;
 if(dryCells.length)return 'dry';
 if(!paths.some(p=>p.length))return 'start';
 return 'more';
}
function announceGuide(force=false){
 const key=won?'win':dryCells.length?'dry:'+dryCells.join(','):'';
 if(force||(key&&key!==guideKey)){const clip=guideMessage();if(clip)sayGuide(clip);else if(won)stopSpeech()}
 guideKey=key;
}
function enterGuide(){if((!dayKey&&lv===0&&!done[0]&&!paths.some(p=>p.length))||dryCells.length)announceGuide(true)}

const save=()=>{try{localStorage.setItem('ordek-yolu',JSON.stringify({lv,done,sound,music,vib,lang,best,given,day,winCursor,draft:!won&&paths?{lv,paths,el,hinted,run,day:dayKey}:null}))}catch(e){}};
// Günlük bulmaca: tarih yerel saate göre, herkese aynı gün aynı tahta.
const keyOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>keyOf(new Date()),yesterday=k=>{const[y,m,d]=k.split('-').map(Number);return keyOf(new Date(y,m-1,d-1))};
const dayBoard=k=>{const[y,m,d]=k.split('-').map(Number),n=Math.round(Date.UTC(y,m-1,d)/864e5);return DAILY[(n%DAILY.length+DAILY.length)%DAILY.length]};
const shortDay=k=>k.slice(8)+'.'+k.slice(5,7);
const streakNow=()=>day.last===today()||day.last===yesterday(today())?day.streak:0;
const near=(a,b)=>{const n=L.n;return Math.abs(a%n-b%n)+Math.abs((a/n|0)-(b/n|0))===1};
const ends=i=>[L.p[i][0],L.p[i][L.p[i].length-1]];
const endOf=c=>L.p.findIndex((_,i)=>ends(i).includes(c));
const full=i=>{const p=paths[i],e=ends(i);return p.length>1&&e.includes(p[0])&&e.includes(p[p.length-1])&&p[0]!==p[p.length-1]};
const route=i=>paths[i][0]===ends(i)[0]?paths[i]:[...paths[i]].reverse();

let lastPlop=-Infinity;
const tone=FX.tone;
const plop=()=>{const t=performance.now();if(t-lastPlop<42)return;lastPlop=t;tone(260+Math.random()*80,520,.07)};
const quack=FX.quack;
const cheer=()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.3,'triangle',.11,.1+i*.1));

// Validate resumed paths before accepting any local or hot-reload state.
function validPaths(value){
 if(!Array.isArray(value)||value.length!==L.p.length)return false;
 const used=new Set(L.r);
 for(let i=0;i<value.length;i++){
  const q=value[i],e=ends(i);if(!Array.isArray(q)||q.length>L.n*L.n||q.length&&!e.includes(q[0]))return false;
  for(let j=0;j<q.length;j++){const c=q[j],owner=endOf(c);
   if(!Number.isInteger(c)||c<0||c>=L.n*L.n||used.has(c)||owner>=0&&owner!==i||j>0&&!near(q[j-1],c)||j>0&&e.includes(c)&&j!==q.length-1)return false;
   used.add(c);
  }
 }return true
}
function load(i,keep){
 lv=(Number.isInteger(i)?i:0)%LEVELS.length;lv=(lv+LEVELS.length)%LEVELS.length;dayKey=null;L=LEVELS[lv];begin(keep)
}
function loadDay(keep){dayKey=today();L=dayBoard(dayKey);begin(keep)}
const again=()=>dayKey?loadDay():load(lv);
function begin(keep){
 stopSpeech();guideKey='';dryCells=[];winClip=null;FX.clear();dotsKey='';clockKey='';pointerRect=null;dragWater=null;frontHold=-1;last=0;ripples=[];bedKey=poolKey=tokenKey='';
 const restored=keep&&validPaths(keep.paths);
 paths=restored?keep.paths.map(p=>[...p]):L.p.map(()=>[]);
 pos=L.p.map(()=>0);go=0;fl=L.p.map(()=>0);hist=[];el=restored&&Number.isFinite(keep.el)?Math.max(0,keep.el):0;
 run=!!(restored&&keep.run);hinted=!!(restored&&keep.hinted);activeClock=false;tick=performance.now();
 $('end').hidden=true;won=false;drag=-1;dragMoved=false;pointer=null;touched=time;$('pick').hidden=true;$('set').hidden=true;syncModal();size();refresh();save()
}
const setText=(node,value)=>{if(node.textContent!==value)node.textContent=value};
const setDisabled=(node,value)=>{if(node.disabled!==value)node.disabled=value};
let clockKey='',dotsKey='';
function clock(){const G=GOAL[L.n],elapsed=mmss(el),goal=mmss(G),late=el>G,key=elapsed+':'+goal+':'+late;
 if(clockKey===key)return;clockKey=key;const node=$('tm');
 setText(node,elapsed+' / '+goal);node.className=late?'late':'';node.setAttribute('aria-label',T.time(elapsed,goal))
}
let tick=performance.now(),activeClock=false;
function syncClock(){const n=performance.now();if(activeClock)el+=Math.max(0,(n-tick)/1000);tick=n;activeClock=!!(L&&run&&!won&&!document.hidden&&$('home').hidden&&$('pick').hidden&&$('set').hidden&&$('end').hidden);if(L)clock()}
setInterval(syncClock,200);
function refresh(){const tot=L.n*L.n-L.r.length,covered=new Set(paths.filter((_,i)=>full(i)).flat()),wet=covered.size,k=L.p.filter((_,i)=>full(i)).length;
 dryCells=k===L.p.length&&wet<tot?Array.from({length:L.n*L.n},(_,c)=>c).filter(c=>!covered.has(c)&&!L.r.includes(c)):[];
 syncClock();L.p.forEach((_,i)=>{if(!full(i))fl[i]=0});
 setText($('t1'),dayKey?T.day(shortDay(dayKey)):T.level(lv+1,LEVELS.length));setText($('t2'),T.green(Math.round(wet/tot*100)));
 // Rebuild the marker strip only when its completion or selection changes.
 const signature=L.p.map((_,i)=>(full(i)?1:0)+(drag===i&&!won?2:0)).join('');
 if(dotsKey!==signature){dotsKey=signature;
 $('dots').innerHTML=L.p.map((_,i)=>`<i class="${full(i)?'ok':''}${drag===i&&!won?' selected':''}" style="--c:${COL[i]}"><span>${SHAPES[i]}</span>${full(i)?'<b>✓</b>':''}</i>`).join('')}
 let m=T.start;
 if(k===L.p.length&&wet===tot){m=T.won;if(!won){won=true;winClip=WIN_VOICES[winCursor];winCursor=(winCursor+1)%WIN_VOICES.length;go=0;run=false;syncClock();const got=hinted?1:1|2|(el<=GOAL[L.n]?4:0);record(got);save();$('end').dataset.k=got;quack(true);FX.buzz([30,40,60])}}
 else{if(won){won=false;go=0;$('end').hidden=true}if(k===L.p.length)m=T.dry(tot-wet);else if(k)m=T.more(L.p.length-k)}
 setText($('msg'),m);setDisabled($('undo'),!hist.length||won);hintButton();dirty=true;wake()}
// Her bölümde tek ipucu: verilen renk saklanır, baştan başlayınca yine aynı renk gösterilir.
const hintKey=()=>dayKey?'d'+dayKey:String(lv);
const hintIndex=()=>Number.isInteger(given[hintKey()])&&L.p[given[hintKey()]]?given[hintKey()]:-1;
const solved=j=>JSON.stringify(route(j))===JSON.stringify(L.p[j]);
function hintButton(){const i=hintIndex();setText($('tHint'),i<0?T.hint+' · 1':T.hintAgain);setDisabled($('hint'),won||(i>=0&&solved(i)))}
function record(got){
 if(!dayKey){done[lv]=(+done[lv]||0)|got;if(!hinted&&(!Number.isFinite(best[lv])||el<best[lv]))best[lv]=Math.round(el*10)/10;return}
 day.stars[dayKey]=(day.stars[dayKey]|0)|got;
 if(day.last!==dayKey){day.streak=day.last===yesterday(dayKey)?day.streak+1:1;day.last=dayKey}
}
const snap=()=>{hist.push(JSON.stringify(paths));if(hist.length>60)hist.shift()};
let dragWater=null,frontHold=-1,frontUntil=0;
// Preserve water progress for untouched routes, and restore earlier fill on a cancelled edit.
function restorePaths(snapshot,water=null){
 const before=paths,fill=fl;paths=JSON.parse(snapshot);
 fl=paths.map((p,i)=>!full(i)?0:JSON.stringify(p)===JSON.stringify(before[i])?fill[i]:(water?.[i]??0))
}

function start(c){if(won||!Number.isInteger(c))return false;const e=endOf(c),o=paths.findIndex(p=>p.includes(c));if(e<0&&o<0)return false;snap();frontHold=-1;dragMoved=false;dragWater=[...fl];
 if(e>=0){drag=e;paths[e]=[c]}else{drag=o;paths[o]=paths[o].slice(0,paths[o].indexOf(c)+1)}selectedSince=time;plop();if(e>=0&&c===ends(e)[0])quack();FX.buzz(8);refresh();return true}
function step(c){if(drag<0||won||!Number.isInteger(c)||c<0||c>=L.n*L.n)return false;const i=drag,p=paths[i],h=p[p.length-1];if(c===h)return true;
 // Once the matching endpoint has been reached, this gesture is committed.
 // The next gesture can intentionally edit it, but trailing pointer jitter cannot.
 if(full(i)||!near(c,h))return false;
 const k=p.indexOf(c);if(k>=0){dragMoved=run=true;paths[i]=p.slice(0,k+1);refresh();return true}
 if(L.r.includes(c))return false;const e=endOf(c);if(e>=0&&e!==i)return false;
 paths.forEach((q,j)=>{const x=q.indexOf(c);if(j!==i&&x>=0){paths[j]=q.slice(0,x);fl[j]=0}});
 dragMoved=run=true;p.push(c);plop();const connected=full(i);if(connected){const up=Math.pow(2,(L.p.filter((_,j)=>full(j)).length-1)/6);tone(523*up,784*up,.22,'triangle');for(let k=0;k<6;k++)tone(340-k*18,190,.11,'sine',.05,.08+k*.09);FX.buzz(25);if(!still)ripples.push({c,i,t:time})}refresh();if(connected&&!won)save();return true}
let pointerRect=null;
const at=(e,r=pointerRect||cv.getBoundingClientRect())=>{const n=L.n,x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>=1||y<0||y>=1)return null;return Math.floor(y*n)*n+Math.floor(x*n)};
function moveTo(t){if(drag<0||t===null||won||full(drag))return;const n=L.n;for(let z=0;z<n*n&&!won&&!full(drag);z++){const p=paths[drag],h=p[p.length-1];if(h===t)return;const dx=t%n-h%n,dy=(t/n|0)-(h/n|0),a=dx&&h+Math.sign(dx),b=dy&&h+Math.sign(dy)*n;
 const o=Math.abs(dx)>=Math.abs(dy)?[dx?a:-1,dy?b:-1]:[dy?b:-1,dx?a:-1];if(!o.some(c=>c>=0&&step(c)))return}}
function finishDrag(commit=true){
 if(drag<0){pointer=null;pointerRect=null;return}
 const connected=dragMoved&&full(drag);
 // A brief tap still shows the front pose, without changing the saved route.
 if(commit&&!dragMoved&&!won){frontHold=drag;frontUntil=performance.now()+420}else frontHold=-1;
 // iOS/Safari may report pointercancel or lost capture after the endpoint
 // was already reached. A valid completed route must survive that event.
 if(!won&&!connected&&(!commit||!dragMoved||hist[hist.length-1]===JSON.stringify(paths))&&hist.length){restorePaths(hist.pop(),dragWater)}
 dragWater=null;drag=-1;pointer=null;pointerRect=null;dragMoved=false;refresh();if(connected||(commit&&!dryCells.length&&!won))announceGuide();save()
}
cv.addEventListener('pointerdown',e=>{
 if(pointer!==null||won||e.button!==0&&e.pointerType==='mouse')return;
 const rect=cv.getBoundingClientRect(),c=at(e,rect);
 if(c===null||!start(c))return;
 pointerRect=rect;e.preventDefault();touched=time;pointer=e.pointerId;try{cv.setPointerCapture(pointer)}catch(x){}
});
cv.addEventListener('pointermove',e=>{
 if(e.pointerId!==pointer||drag<0||won||full(drag))return;
 const rect=pointerRect||(pointerRect=cv.getBoundingClientRect()),events=e.getCoalescedEvents?.()||[];
 let prev=-1;
 // Some browsers don't include the dispatched event in coalesced samples.
 for(const q of [...events,e]){if(won||full(drag))break;const c=at(q,rect);if(c===null){prev=-1;continue}if(c!==prev){moveTo(c);prev=c}}
});
cv.addEventListener('pointerup',e=>{if(e.pointerId!==pointer)return;moveTo(at(e));finishDrag(true)});
for(const t of ['pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId===pointer)finishDrag(false)});
// Invalidate screen coordinates if the viewport changes without changing canvas size.
window.addEventListener('scroll',()=>{pointerRect=null},{passive:true});
window.addEventListener('resize',()=>{pointerRect=null},{passive:true});
$('undo').onclick=()=>{if(drag>=0||won)return;if(hist.length){restorePaths(hist.pop());refresh();announceGuide();save()}};
$('reset').onclick=()=>{again();enterGuide()};
$('speakHelp').onclick=()=>{FX.unlock();announceGuide(true)};
$('hint').onclick=()=>{if(drag>=0||won)return;let i=hintIndex();if(i<0)i=L.p.findIndex((p,j)=>!solved(j));if(i<0||solved(i))return;given[hintKey()]=i;hinted=run=true;snap();const s=L.p[i];paths=paths.map((q,j)=>{if(j===i){fl[i]=0;return[...s]}const x=q.findIndex(c=>s.includes(c));if(x<0)return q;fl[j]=0;return q.slice(0,x)});plop();refresh();if(!dryCells.length&&!won)setText($('msg'),T.oneHint);announceGuide();save()};
$('next').onclick=()=>{if(!won)return;if(dayKey){$('end').hidden=true;syncModal();home(true)}else{load(lv+1);enterGuide()}};
// Dil ve sabit metinler
function applyText(){
 T=TEXT[lang];const set=(id,v)=>setText($(id),v);
 if(document.documentElement)document.documentElement.lang=lang;
 set('subtitle',T.subtitle);set('goPlay',T.play);set('goLv',T.levels);set('goSet',T.settings);set('lv',T.levels);
 set('tUndo',T.undo);set('tReset',T.reset);set('cRe',T.replay);set('cMap',T.levels);set('cShare',T.share);
 set('pickTitle',T.pick);set('close',T.back);set('toHome',T.home);set('setTitle',T.settings);set('setClose',T.close);
 $('gear').setAttribute('aria-label',T.settings);
 $('speakHelp').setAttribute('aria-label',T.listen);$('speakHelp').title=T.listen;setDisabled($('speakHelp'),!sound||!voiceAvailable());
 for(const[id,label,v]of[['sSound',T.sound,sound],['sMusic',T.music,music],['sVib',T.vib,vib]]){set(id,`${label}: ${v?T.on:T.off}`);$(id).setAttribute('aria-pressed',String(v))}
 set('sLang',`${T.lang}: ${lang==='tr'?'Türkçe':'English'}`);if(!wiping)set('sWipe',T.wipe);
 FX.on.sound=sound;FX.on.music=music;FX.on.vib=vib;homeInfo()
}
const starCount=()=>done.reduce((a,k)=>a+[1,2,4].filter(v=>k&v).length,0);
function homeInfo(){
 const n=streakNow(),got=day.stars[today()]|0;
 setText($('goDay'),T.daily+(got?' ✓':''));
 setText($('total'),`★ ${starCount()} / ${LEVELS.length*3}`+(n?`  ·  🔥 ${T.streak(n)}`:''))
}
// Pencereler, odak, süre ve animasyon birlikte yönetilir.
function syncModal(){const modal=!$('pick').hidden||!$('end').hidden||!$('set').hidden;for(const tag of ['header','main','footer']){const node=document.querySelector(tag);if(node)node.inert=modal}$('end').inert=!$('pick').hidden||!$('set').hidden}
function home(on){if(drag>=0)finishDrag(false);$('home').hidden=!on;$('app').hidden=on;$('app').inert=on;syncClock();if(on){stopSpeech();FX.clear();homeInfo();save();$('goPlay').focus({preventScroll:true})}else{size();wake()}}
$('goPlay').onclick=()=>{FX.unlock();if(dayKey||won||done[lv]&&!paths.some(p=>p.length)){let i=LEVELS.findIndex((_,j)=>!done[j]);load(i>=0?i:0)}home(false);quack();enterGuide()};
$('goDay').onclick=()=>{FX.unlock();if(dayKey!==today()||won)loadDay();home(false);quack();enterGuide()};
const worldOf=i=>{let a=0;for(let w=0;w<WORLDS.length;w++){a+=WORLDS[w];if(i<a)return w}return WORLDS.length-1};
const worldStart=w=>WORLDS.slice(0,w).reduce((a,b)=>a+b,0);
function renderPick(){
 const from=worldStart(world),ids=Array.from({length:WORLDS[world]},(_,k)=>from+k).filter(i=>i<LEVELS.length);
 $('tabs').innerHTML=WORLDS.map((n,w)=>{const a=worldStart(w),fin=done.slice(a,a+n).filter(Boolean).length;return`<button data-w="${w}" aria-pressed="${w===world}">${T.worlds[w]}<small>${fin}/${n}</small></button>`}).join('');
 $('grid').innerHTML=ids.map(i=>`<button data-i="${i}" aria-label="${T.level(i+1,LEVELS.length)}${done[i]?', '+T.done:''}" class="${done[i]?'ok':''} ${!dayKey&&i===lv?'cur':''}">${i+1}<em>${LEVELS[i].n}×${LEVELS[i].n}</em><small>${done[i]?starRow(+done[i]):''}</small></button>`).join('')
}
function openPick(){FX.clear();if(drag>=0)finishDrag(false);stopSpeech();world=worldOf(lv);renderPick();$('pick').hidden=false;syncModal();syncClock();save();$('close').focus({preventScroll:true})}
$('lv').onclick=openPick;
$('goLv').onclick=()=>{FX.unlock();home(false);openPick()};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){world=+b.dataset.w;renderPick()}};
$('grid').onclick=e=>{const b=e.target.closest('button');if(b){load(+b.dataset.i);enterGuide();$('lv').focus({preventScroll:true})}};
$('close').onclick=()=>{$('pick').hidden=true;syncModal();syncClock();wake();($('end').hidden?$('lv'):$('next')).focus({preventScroll:true})};
$('toHome').onclick=()=>{$('pick').hidden=true;syncModal();home(true)};
let wiping=false;
function openSet(){if(drag>=0)finishDrag(false);stopSpeech();wiping=false;applyText();$('set').hidden=false;syncModal();syncClock();$('setClose').focus({preventScroll:true})}
$('gear').onclick=openSet;$('goSet').onclick=openSet;
$('setClose').onclick=()=>{$('set').hidden=true;syncModal();syncClock();wake()};
const flip=()=>{applyText();save();plop()};
$('sSound').onclick=()=>{sound=!sound;if(!sound){stopSpeech();FX.stopQuack()}flip()};
$('sMusic').onclick=()=>{music=!music;flip();FX.unlock()};
$('sVib').onclick=()=>{vib=!vib;flip();FX.buzz(40)};
$('sLang').onclick=()=>{lang=lang==='tr'?'en':'tr';applyText();dotsKey=clockKey='';refresh();if(won&&!$('end').hidden)fillCard();save()};
$('sWipe').onclick=()=>{if(!wiping){wiping=true;setText($('sWipe'),T.sure);return}wiping=false;done=[];best=[];given={};winCursor=0;day={stars:{},streak:0,last:''};lv=0;load(0);setText($('sWipe'),T.wiped);$('set').hidden=false;syncModal();homeInfo();save()};
$('cRe').onclick=()=>{again();enterGuide()};$('cMap').onclick=openPick;
$('cShare').onclick=()=>{
 const k=+$('end').dataset.k,stars='⭐'.repeat([1,2,4].filter(v=>k&v).length),text=dayKey?T.shareText(shortDay(dayKey),stars,mmss(el)):`Duckstream · ${T.level(lv+1,LEVELS.length)}\n${stars} ${mmss(el)}`;
 const copy=()=>navigator.clipboard?.writeText(text).then(()=>setText($('cShare'),T.copied)).catch(()=>{});
 if(typeof navigator==='undefined')return;if(navigator.share)navigator.share({text}).catch(e=>{if(e?.name!=='AbortError')copy()});else copy()
};
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('set').hidden)$('setClose').click();else if(!$('pick').hidden)$('close').click()});
window.addEventListener('pagehide',()=>{syncClock();if(drag>=0)finishDrag(false);stopSpeech();FX.stopQuack();save()});
// ---- çizim ----
const xy=c=>[(c%L.n+.5)*cell,((c/L.n|0)+.5)*cell];
const circ=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const oval=(x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()};
const soil=(c,k)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),a=h('#4f2c17'),b=h(c.length<7?'#ffffff':c);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k))})`};
const at2=q=>Array.isArray(q)?q:xy(q);
const grad=(x,y,h,a,b)=>{const q=g.createLinearGradient(x,y-h,x,y+h);q.addColorStop(0,a);q.addColorStop(1,b);return q};
const glow=(x,y,r,a,b)=>{const q=g.createRadialGradient(x-r*.2,y-r*.3,r*.05,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);return q};
const rr=(x,y,w,h,r,fill)=>{g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};

// Kanalın suyla dolmuş kısmı: gölden ördeğe doğru
function filled(i){const r=[...route(i)].reverse(),d=(r.length-1)*fl[i],k=Math.floor(d),o=r.slice(0,k+1);if(k<r.length-1){const[a,b]=xy(r[k]),[x,y]=xy(r[k+1]),f=d-k;o.push([a+(x-a)*f,b+(y-b)*f])}return o}
function line(p,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...at2(q)));if(p.length===1){const[x,y]=at2(p[0]);g.lineTo(x+.01,y)}g.stroke()}
// renk körlüğü için her rengin bir şekli var
function mark(i,x,y,r){g.beginPath();const poly=(k,a,q=1)=>{for(let j=0;j<k;j++){const s=j%2?r*q:r,t=a+j*TAU/k;g.lineTo(x+Math.cos(t)*s,y+Math.sin(t)*s)}};
 if(i===0)g.arc(x,y,r*.85,0,TAU);else if(i===1)poly(3,-Math.PI/2);else if(i===2)poly(4,Math.PI/4);else if(i===3){g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.9,y-r*.3,x-r*.7,y-r*1.4,x,y-r*.4);g.bezierCurveTo(x+r*.7,y-r*1.4,x+r*1.9,y-r*.3,x,y+r)}else if(i===4)poly(10,-Math.PI/2,.45);else if(i===5)poly(4,0);else poly(8,Math.PI/8,.4);g.closePath();g.fill()}
const tint=(hex,f)=>'rgb('+[1,3,5].map(k=>Math.round(parseInt(hex.slice(k,k+2),16)*f)).join(',')+')';
const inkOn=i=>[2,5,6,1].includes(i)?'#fff':'#3a2a18';
function pool(i,c){const[x,y]=xy(c),s=cell;oval(x,y+s*.09,s*.45,s*.38,'#37554835');circ(x,y,s*.43,'#f1e8ce');circ(x,y,s*.39,i===1?COL[i]:grad(x,y,s*.4,COL[i],tint(COL[i],.87)));circ(x,y,s*.32,glow(x,y,s*.34,'#8ee6ff','#0f7fc4'));g.strokeStyle='#e2fff3b0';g.lineWidth=s*.025;g.beginPath();g.arc(x,y,s*.28,Math.PI*1.03,Math.PI*1.8);g.stroke();oval(x-s*.12,y-s*.13,s*.07,s*.025,'#fff9',-.3);oval(x+s*.06,y+s*.09,s*.13,s*.035,'#d0fff359',-.2)}
// One compact, pre-rendered seven-colour atlas; no canvas filter support needed.
const duckAtlas=typeof Image!=='undefined'?new Image():null;let atlasReady=false;
const frontAtlas=typeof Image!=='undefined'?new Image():null;let frontReady=false;
if(frontAtlas){frontAtlas.onload=()=>{frontReady=frontAtlas.naturalWidth===1792&&frontAtlas.naturalHeight===256;dirty=true;wake()};frontAtlas.src='assets/ducks-front.webp?v=vivid-1'}
if(duckAtlas){duckAtlas.onload=()=>{atlasReady=duckAtlas.naturalWidth===1792&&duckAtlas.naturalHeight===256;wake()};duckAtlas.src='assets/ducks.webp?v=vivid-1'}
function duck(i,x,y,flip,bob,m={}){const s=cell*.92*(m.scale||1),hop=m.hop||0;g.save();g.translate(x,y+Math.sin(bob)*s*.025-hop*s*.16);const front=m.front&&frontReady;if(m.look)flip=!flip;if(flip&&!front)g.scale(-1,1);if(m.rot&&!front){g.translate(0,s*.16);g.rotate(m.rot);g.translate(0,-s*.16)}
 oval(0,s*.26,s*.37,s*.075,'#254e4840');
 if(atlasReady||front){
  const d=s*1.05,k=1+Math.abs(m.flap||0)*.05;g.drawImage(front?frontAtlas:duckAtlas,i*256,0,256,256,-d*.5,-d*.53,d,d*k);

 }else{

 const hue=COL[i],shade=soil(hue,.74);g.fillStyle=grad(0,s*.05,s*.29,hue,shade);g.strokeStyle='#32443d32';g.lineWidth=s*.018;
 g.beginPath();g.moveTo(-s*.38,-s*.04);g.quadraticCurveTo(-s*.24,s*.02,-s*.12,s*.0);g.quadraticCurveTo(s*.05,-s*.04,s*.3,s*.02);g.quadraticCurveTo(s*.34,s*.26,s*.04,s*.27);g.quadraticCurveTo(-s*.32,s*.27,-s*.38,-s*.04);g.fill();g.stroke();
 g.fillStyle=grad(0,-s*.15,s*.1,'#ffc96b','#e88839');g.beginPath();g.moveTo(s*.28,-s*.2);g.quadraticCurveTo(s*.46,-s*.17,s*.45,-s*.1);g.quadraticCurveTo(s*.34,-s*.04,s*.26,-s*.08);g.fill();
 circ(s*.15,-s*.15,s*.185,glow(s*.15,-s*.15,s*.22,hue,shade));oval(s*.085,-s*.245,s*.052,s*.024,'#ffffff65',-.45);g.beginPath();g.arc(s*.15,-s*.15,s*.185,Math.PI*.8,TAU+.3);g.stroke();
 if(m.shut){g.strokeStyle=inkOn(i);g.lineWidth=s*.028;g.beginPath();g.arc(s*.2,-s*.2,s*.045,.15*Math.PI,.85*Math.PI);g.stroke()}else{circ(s*.2,-s*.19,s*.055,'#fff');circ(s*.215,-s*.185,s*.034,'#253c3d');circ(s*.226,-s*.20,s*.012,'#fff')}
 g.save();g.translate(s*.06,s*.06);g.rotate((m.flap||0)*.7);g.translate(-s*.06,-s*.06);oval(-s*.08,s*.1,s*.17,s*.105,grad(0,s*.1,s*.1,hue,shade),-.1);g.restore()}g.restore();
 if(m.drop!=null)for(let k=0;k<6;k++){const a=Math.PI*(1.1+k*.16),d=s*(.22+m.drop*.28);g.globalAlpha=1-m.drop*.8;circ(x+(flip?-s*.2:s*.2)+Math.cos(a)*d,y+s*.16+Math.sin(a)*d*.8,s*.045,'#d8f6ff');g.globalAlpha=1}
 if(m.note!=null){g.save();g.textAlign='center';g.textBaseline='middle';for(let k=0;k<2;k++){const t=(m.note+k*.5)%1;g.globalAlpha=Math.sin(t*Math.PI);g.font=`800 ${s*.26}px "Baloo 2",sans-serif`;g.lineWidth=s*.05;g.strokeStyle='#3a2a18';const nx=x+(k?s*.3:-s*.3)+Math.sin(t*6)*s*.05,ny=Math.max(s*.14,y-s*(.22+t*.32));g.strokeText(k?'♪':'♫',nx,ny);g.fillStyle='#fff';g.fillText(k?'♪':'♫',nx,ny)}g.restore()}
 if(m.quack||m.sleep){g.save();g.textAlign='center';g.textBaseline='middle';
  if(m.quack){const bx=Math.max(s*.34,Math.min(S-s*.34,x+(flip?-s*.22:s*.22))),by=Math.max(s*.17,y-s*.52-hop*s*.16);oval(bx,by,s*.32,s*.17,'#fff');g.fillStyle='#3a2a18';g.font=`800 ${s*.22}px "Baloo 2",sans-serif`;g.fillText('vak!',bx,by+s*.01)}
  else for(let k=0;k<2;k++){const t=(time*.45+k*.5+i*.13)%1;g.globalAlpha=1-t;g.font=`800 ${s*(.16+t*.14)}px "Baloo 2",sans-serif`;g.lineWidth=s*.05;g.strokeStyle='#3a2a18';const zx=x+s*(.2+t*.2),zy=Math.max(s*.12,y-s*(.3+t*.35));g.strokeText('z',zx,zy);g.fillStyle='#fff';g.fillText('z',zx,zy)}
  g.restore()}}
// Quiet idle motion keeps the path and matching token legible even on 7×7 boards.
let touched=0,selectedSince=0;
// Face the player's actual drawn path, not the hidden solution. A path
// drawn from the pool does not start at the duck until it reaches that duck.
function facing(i,fallback){
 const start=ends(i)[0],target=ends(i)[1],p=route(i),n=L.n;
 const attached=p[0]===start;
 let next=attached?p[1]:undefined;
 if(next===undefined&&drag===i&&paths[i].length)
  next=paths[i][paths[i].length-1];
 if(next===undefined||next===start)next=target;
 const dx=next%n-start%n,dy=(next/n|0)-(start/n|0);
 // The atlas has left/right profile sprites; vertical direction is signalled
 // with a slight lean instead of inventing a front/back image.
 let horizontal=dx;
 if(!horizontal&&attached)for(let k=1;k<p.length;k++){horizontal=p[k]%n-start%n;if(horizontal)break}
 if(!horizontal)horizontal=target%n-start%n;
 return {flip:horizontal?horizontal<0:fallback,vertical:dx===0?Math.sign(dy):0};
}
function frontPose(i){return !won&&(drag===i||(drag<0&&frontHold===i&&performance.now()<frontUntil))}
function mood(i,ok){
 if(won)return{};
 if(drag===i){
  if(still)return{scale:1.04,selected:true,front:true};
  const age=Math.max(0,time-selectedSince),pop=age<.32?Math.sin(age/.32*Math.PI):0;
  const f=facing(i,false);
  return{selected:true,front:true,scale:1.045+pop*.025,hop:.03+pop*.18,rot:f.vertical*.055+Math.sin(age*4)*.018,flap:.10+pop*.20};
 }
 if(frontPose(i))return{front:true,scale:1.025};
 if(still||drag>=0)return{};
 const t=(time+i*.41)%3.2,blink=(time+i*1.3)%3.7<.14;
 if(time-touched>18)return{shut:true,sleep:true};
 const hop=t<.42?Math.sin(t/.42*Math.PI)*(ok?.14:.065):0,m={shut:blink,hop,rot:Math.sin(time*2.1+i)*.025,flap:Math.sin(time*3.5+i)*.12};
 if(ok)return m;
 // Bekleyen ördek arada bir vaklar, kanat çırpar, dalar ya da dans eder. Sırayla, hepsi birden değil.
 const p=6.5,at=time+i*p*.29,u=(at%p-4.6)/1.4;if(u<0||u>1)return m;
 const act=((at/p|0)+i*3)%4,sw=Math.sin(u*Math.PI);
 if(act===0){m.quack=true;m.hop=u<.35?Math.sin(u/.35*Math.PI)*.7:0}
 else if(act===1){m.flap=Math.sin(time*30)*.9;m.hop=Math.abs(Math.sin(u*Math.PI*3))*.5}
 else if(act===2){m.rot=sw*.9;m.drop=(u*3)%1}
 else{m.rot=Math.sin(u*Math.PI*6)*.25;m.note=(u*1.6)%1}
 return m
}
// Bağlantı halkaları ve ilk bölümdeki parmak göstergesi
let ripples=[];
function drawRipples(){ripples=ripples.filter(q=>time-q.t<.8);for(const q of ripples){const[x,y]=xy(q.c),u=(time-q.t)/.8;g.save();g.globalAlpha=1-u;g.strokeStyle='#fff';g.lineWidth=cell*.07*(1-u)+1;g.beginPath();g.arc(x,y,cell*(.35+u*.55),0,TAU);g.stroke();
 for(let k=0;k<8;k++){const a=k*TAU/8+q.i;circ(x+Math.cos(a)*cell*(.4+u*.5),y+Math.sin(a)*cell*(.4+u*.5),cell*.06*(1-u),k%2?'#fff':COL[q.i])}g.restore()}}
const teaching=()=>!dayKey&&lv===0&&!done[0]&&drag<0&&!won&&paths.every(p=>!p.length);
function drawGuide(){const q=L.p[0],u=still?q.length-1:(time*2.1)%(q.length+1.5),k=Math.min(q.length-1,Math.floor(u)),f=Math.min(1,u-k),pts=q.slice(0,k+1).map(xy);
 if(k<q.length-1){const[a,b]=xy(q[k]),[x,y]=xy(q[k+1]);pts.push([a+(x-a)*f,b+(y-b)*f])}
 g.save();g.globalAlpha=.88;g.setLineDash([cell*.09,cell*.13]);line(pts,cell*.17,'#3b6556');line(pts,cell*.10,'#fff');g.setLineDash([]);const[x,y]=pts[pts.length-1];g.globalAlpha=.95;circ(x,y,cell*.2,'#ffffff88');g.font=`${cell*.6}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='top';g.fillText('👆',x+cell*.06,y-cell*.04);g.restore()}
// Kuru kareleri renk dışında da kalın, kesikli bir çerçeveyle belirginleştir.
function drawDry(){if(!dryCells.length||drag>=0)return;const s=cell;
 g.save();g.globalAlpha=still?1:.82+.18*Math.sin(time*4);
 for(const c of dryCells){const[x,y]=xy(c),r=s*.43;
  g.beginPath();g.roundRect(x-r,y-r,r*2,r*2,s*.16);g.fillStyle='#fff5be50';g.fill();
  g.strokeStyle='#82501d';g.lineWidth=s*.065;g.stroke();
  g.setLineDash([s*.15,s*.08]);g.strokeStyle='#ffef8a';g.lineWidth=s*.04;g.stroke();g.setLineDash([]);
  // Su damlası, kuru kareye su getirilmesi gerektiğini anlatır.
  g.beginPath();g.moveTo(x,y-s*.2);g.bezierCurveTo(x-s*.18,y+s*.02,x-s*.19,y+s*.2,x,y+s*.2);g.bezierCurveTo(x+s*.19,y+s*.2,x+s*.18,y+s*.02,x,y-s*.2);g.fillStyle='#fffbeb';g.fill();g.strokeStyle='#236e89';g.lineWidth=s*.025;g.stroke();
 }g.restore()
}
function selectionRipple(x,y,i){
 const s=cell,p=still?0:((time-selectedSince)*1.1)%1;
 g.save();
 // A soft water-like ring behind the active duck, no shape over its feathers.
 oval(x,y+s*.03,s*.445,s*.395,'#fff5c34d');
 g.strokeStyle='#fffbed';g.lineWidth=s*.032;
 g.beginPath();g.ellipse(x,y+s*.035,s*.405,s*.365,0,0,TAU);g.stroke();
 if(!still){g.globalAlpha=.55*(1-p);g.strokeStyle=COL[i];g.lineWidth=s*.016;
  g.beginPath();g.ellipse(x,y+s*.035,s*(.405+p*.055),s*(.365+p*.05),0,0,TAU);g.stroke()}
 g.restore();
}
// Matching tokens belong to the terrain, not the duck illustration.
function endpointToken(i,c){const[x,y]=xy(c),s=cell,bx=x+s*.345,by=y+s*.345,r=s*.131;
 circ(bx,by+s*.026,r*1.12,'#254e4845');
 circ(bx,by,r*1.07,'#fcf5e4');g.strokeStyle='#ffffff';g.lineWidth=s*.012;g.stroke();
 circ(bx,by,r*.88,grad(bx,by,r,'#fffdf4','#e8e1cd'));
 g.strokeStyle=COL[i];g.lineWidth=s*.025;g.beginPath();g.arc(bx,by,r*.83,0,TAU);g.stroke();
 g.fillStyle='#294841';mark(i,bx,by,r*.56)
}
function swimWake(x,y,dx,dy){if(still||(!dx&&!dy))return;const s=cell,angle=Math.atan2(dy,dx);
 g.save();g.translate(x,y);g.rotate(angle);for(let k=0;k<2;k++){const w=(time*2.4+k*.5)%1;g.globalAlpha=(1-w)*.55;g.strokeStyle='#effff8';g.lineWidth=s*.024;g.beginPath();g.ellipse(-s*(.19+w*.20),0,s*.07,s*(.09+w*.10),0,Math.PI*.5,Math.PI*1.5);g.stroke()}g.restore()
}
function rock(c){const[x,y]=xy(c),s=cell;oval(x,y+s*.2,s*.38,s*.17,'#0003');oval(x,y+s*.04,s*.35,s*.27,'#7d8288');oval(x-s*.04,y-s*.03,s*.28,s*.19,'#a5abb0');oval(x-s*.11,y-s*.08,s*.12,s*.06,'#c9ced1',-.3)}
function tuft(c,wet){const[x,y]=xy(c),s=cell,r=k=>((c*7919+k*104729+lv*31)%97)/97;
 for(let k=0;k<4;k++){const X=x+(k%2?1:-1)*s*(.36+r(k)*.07),Y=y+(k>1?1:-1)*s*(.36+r(k+5)*.07);if(!wet)circ(X,Y,s*(.018+r(k)*.018),'#a86f3f');else if(r(k+9)<.35){for(let a=0;a<5;a++)circ(X+Math.cos(a*TAU/5)*s*.032,Y+Math.sin(a*TAU/5)*s*.032,s*.024,'#fff');circ(X,Y,s*.022,'#ffc21a')}else{g.strokeStyle='#4f9130';g.lineWidth=s*.02;g.beginPath();g.moveTo(X-s*.03,Y-s*.04);g.lineTo(X,Y+s*.03);g.lineTo(X+s*.035,Y-s*.05);g.stroke()}}}
function drawTerrain(wet){const n=L.n;
 for(let c=0;c<n*n;c++){const x=c%n,y=c/n|0,w=wet.has(c);const X=x*cell,Y=y*cell,s=cell,odd=(x+y)%2;g.fillStyle=w?'#4f9a34':'#a9743f';g.fillRect(X,Y,s+1,s+1);rr(X+s*.018,Y+s*.018,s*.964,s*.964,s*.09,grad(X,Y+s*.5,s*.5,w?(odd?'#86cb45':'#95d650'):(odd?'#d29654':'#dca260'),w?(odd?'#62ac37':'#70b93f'):(odd?'#b9793c':'#c38447')));if(!L.r.includes(c))tuft(c,w)}
 L.r.forEach(rock);
}
let bedCanvas=null,bedKey='',poolCanvas=null,poolKey='',tokenCanvas=null,tokenKey='';
function layer(canvas,key,previous,paint){
 if(typeof document.createElement!=='function'){paint();return [null,'']}
 const next=canvas||document.createElement('canvas');
 if(key!==previous||next.width!==cv.width||next.height!==cv.height){
  if(next.width!==cv.width||next.height!==cv.height){next.width=cv.width;next.height=cv.height}
  const base=next.getContext('2d');if(!base){paint();return [null,'']}
  const prior=g;g=base;
  try{g.setTransform(cv.width/S,0,0,cv.height/S,0,0);g.clearRect(0,0,S,S);
   g.lineCap=g.lineJoin='round';paint()
  }finally{g=prior}
 }
 g.drawImage(next,0,0,S,S);return [next,key]
}
function draw(){const n=L.n,wet=new Set();L.p.forEach((_,i)=>{ends(i).forEach(c=>wet.add(c));if(full(i))[...route(i)].reverse().slice(0,Math.round((paths[i].length-1)*fl[i])+1).forEach(c=>wet.add(c))});
 g.clearRect(0,0,S,S);g.lineCap=g.lineJoin='round';
 const pp=L.p.map((p,i)=>paths[i].length?paths[i]:[p[0]]);
 const layoutKey=lv+':'+cv.width+':'+cv.height+':'+S;
 const key=layoutKey+':'+[...wet].sort((a,b)=>a-b).join(',')+':'+pp.map(p=>p.join(',')).join(';');
 [bedCanvas,bedKey]=layer(bedCanvas,key,bedKey,()=>{
  drawTerrain(wet);
  pp.forEach(p=>line(p,cell*.70,'#604f3b65'));pp.forEach((p,i)=>line(p,cell*.64,COL[i]));pp.forEach((p,i)=>line(p,cell*.46,soil(COL[i],.32)));pp.forEach((p,i)=>line(p,cell*.36,soil(COL[i],.49)));
 });
 const ww=L.p.map((p,i)=>full(i)?filled(i):[p[0]]);ww.forEach(p=>line(p,cell*.48,'#0f7fc4'));ww.forEach(p=>line(p,cell*.38,'#2fc3ee'));ww.forEach(p=>line(p,cell*.12,'#c4f4ffaa'));
 ww.forEach((p,i)=>{if(full(i)&&fl[i]<1){const[x,y]=at2(p[p.length-1]);for(let k=0;k<5;k++){const a=time*9+k*1.257;circ(x+Math.cos(a)*cell*.17,y+Math.sin(a)*cell*.17,cell*.07,'#e2faff')}}});
 pp.forEach((p,i)=>{if(!full(i))return;const r=filled(i);g.setLineDash([cell*.01,cell*.25]);g.lineDashOffset=still?0:-time*cell*.35;line(r,cell*.17,'#0d5f8659');line(r,cell*.13,COL[i]);g.setLineDash([])});
 [poolCanvas,poolKey]=layer(poolCanvas,layoutKey,poolKey,()=>L.p.forEach((p,i)=>pool(i,ends(i)[1])));
 L.p.forEach((p,i)=>{const r=won?route(i):[p[0]],k=Math.min(pos[i],r.length-1),a=Math.floor(k),b=Math.min(a+1,r.length-1),f=k-a;
  const[x1,y1]=xy(r[a]),[x2,y2]=xy(r[b]),x=x1+(x2-x1)*f,y=y1+(y2-y1)*f;
  let flip=x1>S/2;
  if(!won&&(drag===i||paths[i].length>1))flip=facing(i,flip).flip;
  if(won)for(let j=a;j<r.length-1;j++){const d=r[j+1]%n-r[j]%n;if(d){flip=d<0;break}}
  if(won&&go>0&&go<1)swimWake(x,y,x2-x1,y2-y1);
  const m=mood(i,full(i));if(m.selected)selectionRipple(x,y,i);
  duck(i,x,y,flip,still||drag>=0?0:time*2.4+i,m)
 });
 if(!won||go===0)[tokenCanvas,tokenKey]=layer(tokenCanvas,layoutKey,tokenKey,()=>L.p.forEach((_,i)=>ends(i).forEach(c=>endpointToken(i,c))));
 if(ripples.length)drawRipples();drawDry();if(teaching())drawGuide();
}

let dirty=true;
function frame(t){
 raf=0;if(!canRender()){last=0;return}
 if(frontHold>=0&&performance.now()>=frontUntil){frontHold=-1;dirty=true}
 const moving=drag>=0||won||ripples.length>0||fl.some((v,i)=>full(i)&&v<1);
 const interval=moving||dirty?1000/60:1000/30;
 if(!still&&last&&t-last<interval-.75){wake();return}
 const d=last?Math.min(.1,Math.max(0,(t-last)/1000)):0;
 last=t;time+=d;dirty=false;let mv=false;
 L.p.forEach((_,i)=>{if(!full(i))fl[i]=0;else if(fl[i]<1){fl[i]=still?1:Math.min(1,fl[i]+d*9/Math.max(5,paths[i].length));mv=true}});
 if(won&&go<1&&fl.every(v=>v>=1)){go=still?1:Math.min(1,go+d/2.6);mv=true;if(go===1)arrive()}
 const q=go*go*(3-2*go);L.p.forEach((_,i)=>pos[i]=won?q*(paths[i].length-1):0);
 draw();if(!still||mv||frontHold>=0)wake()
}
// Bütün ördekler aynı anda havuza varınca
function fillCard(){
 const k=+$('end').dataset.k,G=mmss(GOAL[L.n]),n=[1,2,4].filter(v=>k&v).length,fin=lv+1===LEVELS.length;
 $('stars').innerHTML=starRow(k);$('stars').setAttribute('aria-label',T.stars(n));setText($('ct'),n===3?T.great:n===2?T.good:T.ok);
 $('why').innerHTML=[[1,T.allIn],[2,k&2?T.noHint:T.usedHint],[4,T.target(G,mmss(el))]].map(([v,x])=>`<li>${STAR.replace('CL',k&v?'':'no')}<span>${x}</span></li>`).join('');
 setText($('next'),dayKey?T.home:fin?T.first:T.next);setText($('cShare'),T.share);setText($('msg'),T.arrived)
}
// Bütün ördekler aynı anda havuza varınca
function arrive(){fillCard();$('end').hidden=false;syncModal();syncClock();$('next').focus({preventScroll:true});if(!winClip||!voiceAvailable())cheer();if(!still)FX.confetti(COL.slice(0,L.p.length))}
function canRender(){return !!(L&&S&&$('home').hidden&&$('pick').hidden&&$('set').hidden&&$('end').hidden&&!document.hidden)}
function wake(){if(!raf&&canRender())raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{syncClock();if(document.hidden){stopSpeech();FX.stopQuack();if(drag>=0)finishDrag(false);save()}else wake()});
function size(){
 const w=cv.clientWidth,r=Math.min(2,devicePixelRatio||1);if(!w)return;
 const pixels=Math.round(w*r),nextCell=w/L.n;
 if(S===w&&cell===nextCell&&cv.width===pixels&&cv.height===pixels)return;
 S=w;cell=nextCell;
 if(cv.width!==pixels||cv.height!==pixels){cv.width=cv.height=pixels}
 g.setTransform(cv.width/w,0,0,cv.height/w,0,0);
 if(pointer!==null)pointerRect=cv.getBoundingClientRect();
 dirty=true;wake()
}
function boot(d){d=d||{};applyText();const hotState=Array.isArray(d.paths)&&LEVELS[d.lv]?d:null;const draft=hotState||savedDraft;
 if(draft&&draft.day&&draft.day===today())loadDay(draft);else if(draft&&!draft.day&&Number.isInteger(draft.lv)&&LEVELS[draft.lv])load(draft.lv,draft);else load(lv);
 const ro=new ResizeObserver(size);ro.observe(cv);home(!hotState||d.home===true)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({lv,day:dayKey,paths,el,hinted,run,home:!$('home').hidden}));
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
