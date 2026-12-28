{
const LEVELS=
[
{"n":4,"r":[],"p":[[10,9,5,1],[6,2,3,7,11,15,14],[0,4,8,12,13]]},
{"n":5,"r":[],"p":[[17,16,15,10],[2,1,0,5],[20,21,22,23,24,19,14,9,4,3],[12,11,6,7,8,13,18]]},
{"n":5,"r":[],"p":[[11,10,5,0,1,2],[6,7,8],[18,23,24,19,14,9,4,3],[16,15,20,21,22],[17,12,13]]},
{"n":5,"r":[23],"p":[[12,17,22,21,20,15],[16,11,10,5,0,1,6],[24,19,14,9,4,3,2,7],[18,13,8]]},
{"n":5,"r":[],"p":[[18,13,8],[19,24,23,22,17,12],[7,6,11,16,21],[20,15,10,5,0,1,2,3,4,9,14]]},
{"n":6,"r":[],"p":[[20,14,8,7],[16,22,28,34,33,32,31,30,24,18,12,13],[17,23,29,35],[15,9,10,11,5,4,3,2,1,0,6],[19,25,26,27,21]]},
{"n":6,"r":[25],"p":[[19,13,7,8],[29,35,34,33,27,21,15,9,3,2,1,0,6,12],[4,10,16,22,28],[5,11,17,23],[14,20,26,32,31,30,24,18]]},
{"n":6,"r":[],"p":[[29,23,22,16,17,11,5],[3,2,1,0],[14,15,9,10,4],[8,7,13,19,20,21],[6,12,18,24,30,31,25,26],[35,34,28,27,33,32]]},
{"n":6,"r":[22,13],"p":[[7,8,9,10,11,5],[19,25,26,20,14],[28,29,35,34,33,32],[23,17,16,15,21,27],[4,3,2,1,0,6,12,18,24,30,31]]},
{"n":6,"r":[],"p":[[26,25,19],[13,14,15,9,10,11,17,23,29,35,34],[7,1,0,6,12,18,24,30,31,32,33],[20,21,27,28,22,16],[8,2,3,4,5]]},
{"n":6,"r":[28],"p":[[5,11,10,9,8],[17,16,15,14,13,7],[29,35,34,33,32],[23,22,21,20,19],[4,3,2,1,0,6,12,18,24,30,31,25,26,27]]},
{"n":7,"r":[],"p":[[4,3,2,1,0,7,8,15,22,29],[10,9,16,23,30,37,36],[17,24,31,38,39,40,33],[14,21,28,35,42,43,44],[26,19,20,13,6,5,12,11,18,25,32],[45,46,47,48,41,34,27]]},
{"n":7,"r":[],"p":[[38,45,44],[16,17,24,31,32,39,46],[35,42,43],[33,40,41,48,47],[28,29,30,37,36],[18,25,26,19,12,11,10,9,8,15,22,23],[34,27,20,13,6,5,4,3,2,1,0,7,14,21]]},
{"n":7,"r":[24,14],"p":[[8,7,0,1,2,3,4,5,6,13,12],[40,33,26,25],[18,19,20,27,34,41,48,47,46,45,44,43,42,35,28,21],[38,37,36,29,22,15],[17,16,9,10,11],[23,30,31,32,39]]},
{"n":7,"r":[15],"p":[[8,9,10,3,4,5,6,13],[30,31,32,25],[23,22,21,14,7,0,1,2],[26,33,40,39,38,37,36,29,28],[24,17,16],[12,11,18,19,20,27,34,41,48,47,46,45,44,43,42,35]]},
{"n":7,"r":[],"p":[[22,29,28,35,42,43,36,37,38,31],[0,1,8,15,16,17,18,25,32],[44,45,46,39,40,47,48,41,34,27,20,13,6,5,4,3,2],[21,14,7],[9,10,11,12,19,26,33],[30,23,24]]},
{"n":7,"r":[8,19],"p":[[30,23,24,17,18],[47,46,45,44,43,42,35,28,21,14,7,0,1],[48,41,40,39,38,37,36,29,22,15,16,9],[10,11,12],[25,32,31],[27,20,13,6,5,4,3,2],[26,33,34]]},
{"n":7,"r":[12,24,31],"p":[[40,47,48,41,34,33],[32,39,46,45],[38,37,36,29,22,15,8,9,10,11],[30,23,16,17,18,19],[25,26,27,20,13,6,5],[4,3,2,1,0,7,14,21,28,35,42,43,44]]},
{"n":7,"r":[],"p":[[12,11,4,3,10,17],[5,6,13,20,27,34,41,48,47],[24,25,32,39,46,45,38,37,36,29,22,15,8,9,2],[18,19,26,33,40],[16,23,30,31],[44,43,42,35,28,21,14,7,0,1]]},
{"n":7,"r":[32],"p":[[6,13,12,11,10,9,8,15],[33,40,39,38,37,30,31,24,17,18],[22,23,16],[20,19,26,25],[36,35,42,43,44,45,46,47,48,41,34,27],[5,4,3,2,1,0,7,14,21,28,29]]}
];
// Her bölüm: n = kenar, r = kayalar, p = çözüm yolları (ilk hücre ördek, son hücre havuz)
const $=i=>document.getElementById(i),cv=$('c'),screen=cv.getContext('2d'),TAU=Math.PI*2;let g=screen;
const COL=['#d4ac58','#c96c57','#6994bb','#c79eac','#e0dbd2','#9c92b8','#4d6673'];
const SHAPES=['●','▲','■','♥','★','◆','✦'];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let lv=0,done=[],sound=true,L,paths,pos,hist=[],drag=-1,dragMoved=false,pointer=null,won=false,go=0,fl=[],S=0,cell=0,raf=0,last=0,time=0,ac,el=0,run=false,hinted=false,best=[],savedDraft=null;
// Yıldız bitleri: 1 bitirme, 2 ipucusuz, 4 hedef süre. Hedef, tahtanın boyuna göre.
const GOAL={4:10,5:20,6:35,7:60},mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t)%60).padStart(2,'0')}`;
const STAR=`<svg viewBox="0 0 24 24" class="CL"><path d="M12 1.500l3.200 6.700 7.300 1-5.300 5.100 1.300 7.300-6.500-3.500-6.500 3.500 1.300-7.300-5.300-5.100 7.300-1z" fill="#e6b64d" stroke="#a47b31" stroke-width="1.300" stroke-linejoin="round"/></svg>`,starRow=k=>[1,2,4].map(v=>v&k?1:0).sort((a,b)=>b-a).map(v=>STAR.replace('CL',v?'':'no')).join('');
try{const d=JSON.parse(localStorage.getItem('ordek-yolu')||'{}');lv=Number.isInteger(d.lv)?d.lv:0;done=Array.isArray(d.done)?d.done:[];best=Array.isArray(d.best)?d.best:[];sound=d.sound!==false;savedDraft=d.draft||null}catch(e){}
const save=()=>{try{localStorage.setItem('ordek-yolu',JSON.stringify({lv,done,sound,best,draft:!won&&paths?{lv,paths,el,hinted,run}:null}))}catch(e){}};
const near=(a,b)=>{const n=L.n;return Math.abs(a%n-b%n)+Math.abs((a/n|0)-(b/n|0))===1};
const ends=i=>[L.p[i][0],L.p[i][L.p[i].length-1]];
const endOf=c=>L.p.findIndex((_,i)=>ends(i).includes(c));
const full=i=>{const p=paths[i],e=ends(i);return p.length>1&&e.includes(p[0])&&e.includes(p[p.length-1])&&p[0]!==p[p.length-1]};
const route=i=>paths[i][0]===ends(i)[0]?paths[i]:[...paths[i]].reverse();

function tone(f,to,d,type='sine',v=.12,w=0){if(!sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const plop=()=>tone(260+Math.random()*80,520,.07);
const quack=()=>{tone(520,300,.12,'sawtooth',.06);tone(480,260,.14,'sawtooth',.06,.15)};
const cheer=()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.25,'triangle',.12,.3+i*.12));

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
 lv=(Number.isInteger(i)?i:0)%LEVELS.length;lv=(lv+LEVELS.length)%LEVELS.length;L=LEVELS[lv];
 const restored=keep&&validPaths(keep.paths);
 paths=restored?keep.paths.map(p=>[...p]):L.p.map(()=>[]);
 pos=L.p.map(()=>0);go=0;fl=L.p.map(()=>0);hist=[];el=restored&&Number.isFinite(keep.el)?Math.max(0,keep.el):0;
 run=!!(restored&&keep.run);hinted=!!(restored&&keep.hinted);activeClock=false;tick=performance.now();
 $('end').hidden=true;won=false;drag=-1;dragMoved=false;pointer=null;touched=time;$('pick').hidden=true;syncModal();size();refresh();save()
}
function clock(){const G=GOAL[L.n];$('tm').textContent=`${mmss(el)} / ${mmss(G)}`;$('tm').className=el>G?'late':'';$('tm').setAttribute('aria-label',`Süre ${mmss(el)}, hedef ${mmss(G)}`)}
let tick=performance.now(),activeClock=false;
function syncClock(){const n=performance.now();if(activeClock)el+=Math.max(0,(n-tick)/1000);tick=n;activeClock=!!(L&&run&&!won&&!document.hidden&&$('home').hidden&&$('pick').hidden&&$('end').hidden);if(L)clock()}
setInterval(syncClock,200);
function refresh(){const tot=L.n*L.n-L.r.length,wet=new Set(paths.filter((_,i)=>full(i)).flat()).size,k=L.p.filter((_,i)=>full(i)).length;
 syncClock();L.p.forEach((_,i)=>{if(!full(i))fl[i]=0});$('t1').textContent=`Bölüm ${lv+1} / ${LEVELS.length}`;$('t2').textContent=`Bahçe %${Math.round(wet/tot*100)} yeşil`;
 $('dots').innerHTML=L.p.map((_,i)=>`<i class="${full(i)?'ok':''}" style="--c:${COL[i]}"><span>${SHAPES[i]}</span>${full(i)?'<b>✓</b>':''}</i>`).join('');
 let m='Ördeği eşleşen havuza sürükle.';
 if(k===L.p.length&&wet===tot){m='Bahçe yemyeşil! Ördekler yola çıktı.';if(!won){won=true;go=0;run=false;syncClock();const got=1|(hinted?0:2)|(el<=GOAL[L.n]?4:0);done[lv]=(+done[lv]||0)|got;if(!hinted&&(!Number.isFinite(best[lv])||el<best[lv]))best[lv]=Math.round(el*10)/10;save();$('end').dataset.k=got;quack()}}
 else{if(won){won=false;go=0;$('end').hidden=true}if(k===L.p.length)m=`Az kaldı! ${tot-wet} kare hâlâ kuru. Yolları dolaştır.`;else if(k)m=`Güzel! ${L.p.length-k} ördek daha yol bekliyor.`}
 $('msg').textContent=m;$('undo').disabled=!hist.length||won;$('hint').disabled=won;wake()}
const snap=()=>{hist.push(JSON.stringify(paths));if(hist.length>60)hist.shift()};

function start(c){if(won||!Number.isInteger(c))return false;const e=endOf(c),o=paths.findIndex(p=>p.includes(c));if(e<0&&o<0)return false;snap();dragMoved=false;
 if(e>=0){drag=e;paths[e]=[c]}else{drag=o;paths[o]=paths[o].slice(0,paths[o].indexOf(c)+1)}plop();refresh();return true}
function step(c){if(drag<0||won||!Number.isInteger(c)||c<0||c>=L.n*L.n)return false;const i=drag,p=paths[i],h=p[p.length-1];if(c===h)return true;if(!near(c,h))return false;
 const k=p.indexOf(c);if(k>=0){dragMoved=run=true;paths[i]=p.slice(0,k+1);refresh();return true}
 if(full(i)||L.r.includes(c))return false;const e=endOf(c);if(e>=0&&e!==i)return false;
 paths.forEach((q,j)=>{const x=q.indexOf(c);if(j!==i&&x>=0){paths[j]=q.slice(0,x);fl[j]=0}});
 dragMoved=run=true;p.push(c);plop();if(full(i)){tone(523,784,.2,'triangle');for(let k=0;k<6;k++)tone(340-k*18,190,.11,'sine',.05,.08+k*.09)}refresh();return true}
const at=e=>{const r=cv.getBoundingClientRect(),n=L.n,x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>=1||y<0||y>=1)return null;return Math.floor(y*n)*n+Math.floor(x*n)};
function moveTo(t){if(drag<0||t===null||won)return;const n=L.n;for(let z=0;z<n*n&&!won;z++){const p=paths[drag],h=p[p.length-1];if(h===t)return;const dx=t%n-h%n,dy=(t/n|0)-(h/n|0),a=dx&&h+Math.sign(dx),b=dy&&h+Math.sign(dy)*n;
 const o=Math.abs(dx)>=Math.abs(dy)?[dx?a:-1,dy?b:-1]:[dy?b:-1,dx?a:-1];if(!o.some(c=>c>=0&&step(c)))return}}
function finishDrag(commit=true){
 if(drag<0){pointer=null;return}
 if(!won&&(!commit||!dragMoved||hist[hist.length-1]===JSON.stringify(paths))&&hist.length){paths=JSON.parse(hist.pop());fl=L.p.map(()=>0)}
 drag=-1;pointer=null;dragMoved=false;refresh();save()
}
cv.addEventListener('pointerdown',e=>{if(pointer!==null||won||e.button!==0&&e.pointerType==='mouse')return;const c=at(e);if(c===null||!start(c))return;e.preventDefault();touched=time;pointer=e.pointerId;try{cv.setPointerCapture(pointer)}catch(x){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||drag<0||won)return;const events=e.getCoalescedEvents?.()||[];for(const q of events.length?events:[e])moveTo(at(q))});
cv.addEventListener('pointerup',e=>{if(e.pointerId!==pointer)return;moveTo(at(e));finishDrag(true)});
for(const t of ['pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId===pointer)finishDrag(false)});
$('undo').onclick=()=>{if(drag>=0||won)return;if(hist.length){paths=JSON.parse(hist.pop());fl=L.p.map(()=>0);refresh();save()}};
$('reset').onclick=()=>{load(lv)};
$('hint').onclick=()=>{if(drag>=0||won)return;const i=L.p.findIndex((p,j)=>JSON.stringify(route(j))!==JSON.stringify(p));if(i<0)return;hinted=run=true;snap();const s=L.p[i];paths=paths.map((q,j)=>{if(j===i){fl[i]=0;return[...s]}const x=q.findIndex(c=>s.includes(c));if(x<0)return q;fl[j]=0;return q.slice(0,x)});plop();refresh();save()};
$('next').onclick=()=>{if(won)load(lv+1)};
const sndTxt=()=>{$('snd').textContent=$('goSnd').textContent=sound?'Ses açık':'Ses kapalı';$('snd').setAttribute('aria-pressed',sound)};
$('snd').onclick=()=>{sound=!sound;sndTxt();save();plop()};
// Keep popup layers, focus, timer and animation in sync.
function syncModal(){const modal=!$('pick').hidden||!$('end').hidden;for(const tag of ['header','main','footer']){const node=document.querySelector(tag);if(node)node.inert=modal}$('end').inert=!$('pick').hidden}
function home(on){if(drag>=0)finishDrag(false);$('home').hidden=!on;$('app').hidden=on;$('app').inert=on;syncClock();if(on){drawCover();save();$('goPlay').focus({preventScroll:true})}else{size();wake()}}
$('goPlay').onclick=()=>{if(won||done[lv]&&!paths.some(p=>p.length)){const i=LEVELS.findIndex((_,j)=>!done[j]);load(i>=0?i:0)}home(false);quack()};
$('goLv').onclick=()=>{home(false);$('lv').click()};$('goSnd').onclick=()=>$('snd').click();$('toHome').onclick=()=>{$('pick').hidden=true;syncModal();home(true)};
$('lv').onclick=()=>{if(drag>=0)finishDrag(false);$('grid').innerHTML=LEVELS.map((_,i)=>`<button data-i="${i}" aria-label="Bölüm ${i+1}${done[i]?', bitti':''}" class="${done[i]?'ok':''} ${i===lv?'cur':''}">${i+1}<small>${done[i]?starRow(+done[i]):''}</small></button>`).join('');$('pick').hidden=false;syncModal();syncClock();save();$('close').focus({preventScroll:true})};
$('grid').onclick=e=>{const b=e.target.closest('button');if(b){load(+b.dataset.i);$('lv').focus({preventScroll:true})}};
$('close').onclick=()=>{$('pick').hidden=true;syncModal();syncClock();wake();($('end').hidden?$('lv'):$('next')).focus({preventScroll:true})};
$('cRe').onclick=()=>load(lv);$('cMap').onclick=()=>$('lv').click();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pick').hidden)$('close').click()});
window.addEventListener('pagehide',()=>{syncClock();if(drag>=0)finishDrag(false);save()});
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
function line(p,w,c){if(!p.length)return;g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...at2(q)));if(p.length===1){const[x,y]=at2(p[0]);g.lineTo(x+.01,y)}g.stroke()}
// renk körlüğü için her rengin bir şekli var
function mark(i,x,y,r){g.beginPath();const poly=(k,a,q=1)=>{for(let j=0;j<k;j++){const s=j%2?r*q:r,t=a+j*TAU/k;g.lineTo(x+Math.cos(t)*s,y+Math.sin(t)*s)}};
 if(i===0)g.arc(x,y,r*.85,0,TAU);else if(i===1)poly(3,-Math.PI/2);else if(i===2)poly(4,Math.PI/4);else if(i===3){g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.9,y-r*.3,x-r*.7,y-r*1.4,x,y-r*.4);g.bezierCurveTo(x+r*.7,y-r*1.4,x+r*1.9,y-r*.3,x,y+r)}else if(i===4)poly(10,-Math.PI/2,.45);else if(i===5)poly(4,0);else poly(8,Math.PI/8,.4);g.closePath();g.fill()}
// Palette measured from the shared rendered clay model. Canvas is the fallback
// for the baked assets when images are unavailable.
const shade=(hex,k)=>{const v=[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16));return 'rgb('+v.map(n=>Math.round(k<0?n*(1+k):n+(255-n)*k)).join(',')+')'};
function strokeArc(x,y,r,a,b,color,w){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=color;g.lineWidth=w;g.stroke()}
function pool(i,c){const[x,y]=xy(c),s=cell,h=COL[i];
 // Enamel basin set into the turf; matte sides and a shallow water surface.
 oval(x,y+s*.06,s*.405,s*.385,'#435b4238');
 circ(x,y+s*.022,s*.401,shade(h,-.25));
 circ(x,y-s*.012,s*.389,grad(x,y,s*.4,shade(h,.19),h));
 circ(x,y-s*.015,s*.307,shade(h,-.29));
 circ(x,y-s*.016,s*.285,grad(x,y,s*.29,'#89c1bc','#4b9597'));
 strokeArc(x,y-s*.016,s*.254,Math.PI*1.08,Math.PI*1.65,'#d4e9da',s*.022);
 oval(x+s*.088,y+s*.087,s*.073,s*.018,'#a9d5cc75',-.3)
}
function duckModel(i,x,y,s,flip=false,m={}){
 const h=COL[i],dark=shade(h,-.19),light=shade(h,.17);
 g.save();g.translate(x,y-(m.hop||0)*s*.12);g.scale(flip?-s:s,s);g.rotate(m.rot||0);
 oval(0,.30,.35,.065,'#293b3428');
 // compact silhouette, upturned tail, matte two-tone shading
 g.fillStyle=grad(0,.11,.20,h,dark);g.beginPath();
 g.moveTo(-.38,-.06);g.quadraticCurveTo(-.27,.03,-.19,-.035);
 g.bezierCurveTo(-.08,-.13,.24,-.06,.31,.08);
 g.bezierCurveTo(.38,.26,.18,.31,-.06,.30);
 g.bezierCurveTo(-.27,.29,-.40,.15,-.38,-.06);g.fill();
 // head and neck blend seamlessly into the body
 circ(.125,-.125,.205,grad(.125,-.125,.22,light,h));
 g.fillStyle='#d9883d';g.beginPath();g.moveTo(.275,-.13);g.quadraticCurveTo(.48,-.145,.43,-.055);g.quadraticCurveTo(.37,.015,.27,-.035);g.closePath();g.fill();
 g.fillStyle='#edac58';g.beginPath();g.moveTo(.275,-.13);g.quadraticCurveTo(.49,-.145,.43,-.075);g.quadraticCurveTo(.36,-.035,.28,-.065);g.closePath();g.fill();
 if(m.shut){g.strokeStyle='#263733';g.lineWidth=.025;g.beginPath();g.arc(.195,-.165,.038,.12*Math.PI,.88*Math.PI);g.stroke()}
 else{circ(.195,-.17,.042,'#263733');circ(.207,-.183,.010,'#f9f6e9')}
 // wing is sculpted, not decorated with a graphic symbol
 g.save();g.translate(-.065,.10);g.rotate((m.flap||0)*.25);
 oval(0,.015,.175,.109,shade(h,-.12),-.16);
 oval(-.008,-.009,.16,.095,light,-.16);
 g.restore();g.restore();
}
const clayAtlas=typeof Image!=='undefined'?new Image():null;
const clayCover=typeof Image!=='undefined'?new Image():null;
let clayReady=false,coverReady=false;
if(clayAtlas){clayAtlas.onload=()=>{clayReady=clayAtlas.naturalWidth===1792&&clayAtlas.naturalHeight===256;wake()};clayAtlas.src='assets/clay-ducks.webp?v=1'}
if(clayCover){clayCover.onload=()=>{coverReady=true;drawCover()};clayCover.src='assets/clay-pond.webp?v=1'}
function duck(i,x,y,flip,bob,m={}){
 const s=cell*.99,y0=y+Math.sin(bob)*cell*.018;
 if(!clayReady){duckModel(i,x,y0,s,flip,m);return}
 g.save();g.translate(x,y0-(m.hop||0)*s*.12);if(flip)g.scale(-1,1);
 g.rotate(m.rot||0);
 oval(0,s*.265,s*.29,s*.060,'#30463735');
 g.drawImage(clayAtlas,i*256,0,256,256,-s*.5,-s*.52,s,s);
 g.restore()
}
function leaf(x,y,s,a,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,s,s*.29,a,0,TAU);g.fill()}
function reed(x,y,s){
 g.strokeStyle='#597c5c';g.lineWidth=s*.041;g.lineCap='round';
 for(let k=0;k<3;k++){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(k-1)*s*.13,y-s*.18,x+(k-1)*s*.22,y-s*(.25+(k===1?.13:0)));g.stroke()}
}
function lily(x,y,s){circ(x,y,s,'#729c72');g.fillStyle='#76b7b0';g.beginPath();g.moveTo(x,y);g.arc(x,y,s*1.02,-.4,.3);g.closePath();g.fill();leaf(x-s*.19,y+s*.06,s*.45,-.4,'#9cba84')}
function drawCover(){
 const cover=$('cover'),w=cover.clientWidth;if(!w)return;
 const r=Math.min(2,devicePixelRatio||1);cover.width=cover.height=Math.round(w*r);const ctx=cover.getContext('2d');if(!ctx)return;
 const old=g;g=ctx;try{
 g.setTransform(cover.width/400,0,0,cover.width/400,0,0);g.clearRect(0,0,400,400);
 if(coverReady){oval(200,327,143,19,'#324f3a13');g.drawImage(clayCover,0,0,400,400);return}
 // A small cut-out landscape with the same clay and water as the level board.
 oval(200,342,157,27,'#314a3520');
 oval(200,212,177,143,'#a3a780');
 oval(200,200,177,143,'#b3c69a');
 oval(200,200,157,121,'#d9caa7');
 oval(200,200,146,112,'#3e8787');
 oval(200,197,139,106,'#76b7b0');
 g.strokeStyle='#d0e6d2';g.lineWidth=2.2;
 for(const [x,y,a,b] of [[131,160,22,7],[267,242,32,10],[172,264,21,7],[255,137,18,5]]){g.beginPath();g.ellipse(x,y,a,b,0,.15,2.9);g.stroke()}
 lily(98,224,22);lily(306,174,17);lily(272,281,12);
 reed(63,238,48);reed(331,218,41);reed(116,95,33);
 // Three actual in-game characters; only colour and scale change.
 duckModel(2,270,164,105,true);
 duckModel(1,132,249,100,false);
 duckModel(0,200,193,168,false);
 // Two short ripples emphasise flotation, without ornamental clutter.
 g.strokeStyle='#d4e7d8';g.lineWidth=2.5;
 for(const [x,y,a,b] of [[201,248,64,13],[132,286,34,8]]){g.beginPath();g.ellipse(x,y,a,b,0,.12,Math.PI-.12);g.stroke()}
 }finally{g=old}
}
// Quiet idle motion keeps the path and matching token legible even on 7×7 boards.
let touched=0;
function mood(i,ok){if(still||won||drag>=0)return{};const t=(time+i*.41)%3.2,blink=(time+i*1.3)%3.7<.14;
 if(time-touched>18)return{shut:blink};
 const hop=t<.42?Math.sin(t/.42*Math.PI)*(ok?.14:.065):0;
 return{shut:blink,hop,rot:Math.sin(time*2.1+i)*.025,flap:Math.sin(time*3.5+i)*.12}
}
// Matching tokens belong to the terrain, not the duck illustration.
function endpointToken(i,c){const[x,y]=xy(c),s=cell,bx=x+s*.338,by=y+s*.338,r=s*.126;
 circ(bx,by+s*.018,r*1.12,'#24372e2e');
 circ(bx,by,r*1.09,'#fffaf0');
 circ(bx,by,r*.85,COL[i]);
 circ(bx,by,r*.66,'#fffaf0');
 g.fillStyle='#283d34';mark(i,bx,by,r*.55)
}
function swimWake(x,y,dx,dy){if(still||(!dx&&!dy))return;const s=cell,angle=Math.atan2(dy,dx);
 g.save();g.translate(x,y);g.rotate(angle);for(let k=0;k<2;k++){const w=(time*2.4+k*.5)%1;g.globalAlpha=(1-w)*.55;g.strokeStyle='#effff8';g.lineWidth=s*.024;g.beginPath();g.ellipse(-s*(.19+w*.20),0,s*.07,s*(.09+w*.10),0,Math.PI*.5,Math.PI*1.5);g.stroke()}g.restore()
}
function rock(c){const[x,y]=xy(c),s=cell;
 oval(x,y+s*.19,s*.33,s*.13,'#3b403027');
 g.fillStyle='#8b9188';g.beginPath();g.moveTo(x-s*.31,y+s*.13);g.quadraticCurveTo(x-s*.39,y-s*.13,x-s*.15,y-s*.23);g.quadraticCurveTo(x+s*.13,y-s*.34,x+s*.30,y-s*.08);g.quadraticCurveTo(x+s*.43,y+s*.19,x+s*.13,y+s*.25);g.quadraticCurveTo(x-s*.15,y+s*.28,x-s*.31,y+s*.13);g.fill();
 oval(x-s*.07,y-s*.13,s*.17,s*.075,'#b2b6a6',-.19)
}
function tuft(c,wet){if(!wet||((c*31+lv*13)%7)>1)return;const[x,y]=xy(c),s=cell;
 leaf(x-s*.33,y-s*.31,s*.061,-1.1,'#7a9d70');leaf(x-s*.28,y-s*.34,s*.052,-.37,'#7a9d70')
}
let terrainCanvas=null,terrainKey='';
function drawTerrain(wet){const n=L.n;
 // The cells read like a tactile puzzle tray, not a grass-texture grid.
 g.fillStyle='#b1a58a';g.fillRect(0,0,S,S);
 for(let c=0;c<n*n;c++){const x=c%n,y=c/n|0,w=wet.has(c),X=x*cell,Y=y*cell,s=cell,odd=(x+y)%2;
  const a=w?(odd?'#bdcdab':'#c2d0af'):(odd?'#e6d9bc':'#e9ddc1'),b=w?'#a7bc94':'#d4c3a0';
  rr(X+s*.013,Y+s*.013,s*.974,s*.974,s*.08,b);
  rr(X+s*.025,Y+s*.025,s*.95,s*.925,s*.071,grad(X,Y+s*.5,s*.5,a,w?'#b2c49e':'#decfae'));
  if(!L.r.includes(c))tuft(c,w)
 }
 L.r.forEach(rock)
}
function terrain(wet){
 const key=lv+':'+cv.width+':'+S+':'+[...wet].sort((a,b)=>a-b).join(',');
 if(typeof document.createElement!=='function'){drawTerrain(wet);return}
 if(!terrainCanvas)terrainCanvas=document.createElement('canvas');
 if(key!==terrainKey){
  terrainKey=key;terrainCanvas.width=terrainCanvas.height=cv.width;
  const base=terrainCanvas.getContext('2d');if(!base){terrainCanvas=null;terrainKey='';drawTerrain(wet);return}
  g=base;try{g.setTransform(cv.width/S,0,0,cv.width/S,0,0);g.clearRect(0,0,S,S);drawTerrain(wet)}finally{g=screen}
 }
 g.drawImage(terrainCanvas,0,0,S,S)
}
function draw(){const n=L.n,wet=new Set();L.p.forEach((_,i)=>{ends(i).forEach(c=>wet.add(c));if(full(i))[...route(i)].reverse().slice(0,Math.round((paths[i].length-1)*fl[i])+1).forEach(c=>wet.add(c))});
 g.clearRect(0,0,S,S);g.lineCap=g.lineJoin='round';terrain(wet);
 const pp=paths.map(p=>p.length>1?p:[]);
 // Colour-coded channel rim remains visible whether empty or filled.
 pp.forEach(p=>line(p,cell*.64,'#82765c45'));
 pp.forEach((p,i)=>line(p,cell*.59,COL[i]));
 pp.forEach((p,i)=>line(p,cell*.43,shade(COL[i],-.22)));
 const ww=L.p.map((p,i)=>full(i)?filled(i):[]);
 ww.forEach(p=>line(p,cell*.43,'#4b9597'));ww.forEach(p=>line(p,cell*.32,'#89c1bc'));
 ww.forEach((p,i)=>{if(full(i)&&fl[i]<1){const[x,y]=at2(p[p.length-1]);circ(x,y,cell*.035,'#e3f2e3')}});
 L.p.forEach((p,i)=>pool(i,ends(i)[1]));
 L.p.forEach((p,i)=>{const r=won?route(i):[p[0]],k=Math.min(pos[i],r.length-1),a=Math.floor(k),b=Math.min(a+1,r.length-1),f=k-a;
  const[x1,y1]=xy(r[a]),[x2,y2]=xy(r[b]),x=x1+(x2-x1)*f,y=y1+(y2-y1)*f;
  let flip=x1>S/2;
  if(won)for(let j=a;j<r.length-1;j++){const d=r[j+1]%n-r[j]%n;if(d){flip=d<0;break}}
  if(won&&go>0&&go<1)swimWake(x,y,x2-x1,y2-y1);
  duck(i,x,y,flip,still?0:time*2.4+i,mood(i,full(i)))
 });
 if(!won||go===0)L.p.forEach((_,i)=>ends(i).forEach(c=>endpointToken(i,c)));
}

function frame(t){raf=0;if(!canRender()){last=0;return}const d=last?Math.min(.05,Math.max(0,(t-last)/1000)):0;last=t;time+=d;let mv=false;L.p.forEach((_,i)=>{if(!full(i))fl[i]=0;else if(fl[i]<1){fl[i]=still?1:Math.min(1,fl[i]+d*9/Math.max(5,paths[i].length));mv=true}});if(won&&go<1&&fl.every(v=>v>=1)){go=still?1:Math.min(1,go+d/2.6);mv=true;if(go===1)arrive()}const q=go*go*(3-2*go);L.p.forEach((_,i)=>pos[i]=won?q*(paths[i].length-1):0);draw();if(!still||mv)wake()}
// Bütün ördekler aynı anda havuza varınca
function arrive(){const k=+$('end').dataset.k,G=mmss(GOAL[L.n]),n=[1,2,4].filter(v=>k&v).length,fin=lv+1===LEVELS.length;
 $('stars').innerHTML=starRow(k);$('stars').setAttribute('aria-label',n+' / 3 yıldız');$('ct').textContent=n===3?'Harika!':n===2?'Çok iyi!':'Gölet hazır!';
 $('why').innerHTML=[[1,'Tüm ördekler havuzda'],[2,k&2?'İpucu kullanmadın':'İpucu kullanıldı'],[4,`Hedef ${G} · Süren ${mmss(el)}`]].map(([v,x])=>`<li>${STAR.replace('CL',k&v?'':'no')}<span>${x}</span></li>`).join('');
 $('next').textContent=fin?'Baştan başla':'Sonraki bölüm';$('end').hidden=false;syncModal();syncClock();$('msg').textContent='Ördekler havuzda!';$('next').focus({preventScroll:true});cheer()}
function canRender(){return !!(L&&S&&$('home').hidden&&$('pick').hidden&&$('end').hidden&&!document.hidden)}
function wake(){if(!raf&&canRender())raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{syncClock();if(document.hidden){if(drag>=0)finishDrag(false);save()}else wake()});
function size(){const w=cv.clientWidth,r=Math.min(2,devicePixelRatio||1);if(!w)return;S=w;cell=S/L.n;terrainKey='';cv.width=cv.height=Math.round(w*r);g.setTransform(cv.width/w,0,0,cv.width/w,0,0);wake()}
function boot(d){d=d||{};sndTxt();const hotState=Array.isArray(d.paths)&&LEVELS[d.lv]?d:null;const draft=hotState||savedDraft;const target=draft&&Number.isInteger(draft.lv)&&LEVELS[draft.lv]?draft.lv:lv;load(target,draft);const ro=new ResizeObserver(size);ro.observe(cv);const coverObserver=new ResizeObserver(drawCover);coverObserver.observe($('cover'));home(!hotState||d.home===true)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({lv,paths,el,hinted,run,home:!$('home').hidden}));
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
}
