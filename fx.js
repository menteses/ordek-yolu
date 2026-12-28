// Ses, müzik, titreşim ve konfeti. Vaklamalar kısa kayıtlar; diğer efektler WebAudio.
var FX=(()=>{
 const on={sound:true,music:true,vib:true};let ac=null,resuming=null,next=0,beat=0;
 function audio(){
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();
  if(ac.state==='suspended'&&!resuming){resuming=ac.resume();resuming.catch(()=>{}).finally(()=>{resuming=null})}
  return ac
 }
 function voice(f,to,d,type,v,t){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(v,t+.008);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
 function tone(f,to,d,type='sine',v=.12,w=0){if(!on.sound)return;try{audio();voice(f,to,d,type,v,ac.currentTime+w)}catch(e){}}
 // Küçük doğal ördek kayıtlarını önceden indir ve ilk etkileşimde açılan ses motorunda çal.
 const quackFiles=['quack-1','quack-2','quack-3','quack-win'].map(n=>'assets/sfx/'+n+'.mp3');
 const samples=quackFiles.map(src=>typeof fetch==='function'?fetch(src).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null):Promise.resolve(null));
 const decoded=new Map();let nextQuack=0,quackAt=-Infinity,quackTicket=0,activeQuack=null;
 function stopQuack(){quackTicket++;if(activeQuack){try{activeQuack.stop()}catch(e){}activeQuack=null}}
 function quack(win=false){
  if(!on.sound||document.hidden)return;
  const now=performance.now();if(!win&&now-quackAt<220)return;quackAt=now;
  const i=win?3:nextQuack++%3;
  let ctx;try{ctx=audio()}catch(e){return}
  stopQuack();const ticket=quackTicket;
  if(!decoded.has(i))decoded.set(i,samples[i].then(b=>b?ctx.decodeAudioData(b.slice(0)):null).catch(()=>null));
  decoded.get(i).then(b=>{
   if(!b||ticket!==quackTicket||!on.sound||document.hidden||performance.now()-now>650||ctx.state!=='running')return;
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=b;gain.gain.value=win?.48:.42;source.connect(gain).connect(ctx.destination);
   activeQuack=source;source.onended=()=>{if(activeQuack===source)activeQuack=null};source.start()
  }).catch(()=>{})
 }
 const buzz=p=>{if(on.vib&&typeof navigator!=='undefined'&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
 // Sakin bir marimba döngüsü (pentatonik), yalnızca ilk dokunuştan sonra çalar.
 const TUNE=[[0,4,7,9,12,9,7,4],[-3,0,4,7,9,7,4,0],[-7,-3,0,4,5,4,0,-3],[-5,-1,2,7,9,7,2,-1]];
 function music(){
  if(!on.music||!ac||ac.state!=='running'||document.hidden)return;
  const now=ac.currentTime;if(next<now)next=now+.05;
  while(next<now+.35){const bar=TUNE[(beat>>3)%TUNE.length],i=beat%8,f=261.63*Math.pow(2,bar[i]/12);
   if(i!==5){voice(f,f,.55,'sine',.028,next);voice(f*4,f*4,.08,'sine',.006,next)}
   if(i===0){const b=f/2;voice(b,b,1.4,'triangle',.03,next)}
   next+=.34;beat++}
 }
 if(typeof setInterval==='function')setInterval(()=>{try{music()}catch(e){}},120);
 const unlock=()=>{if(on.music||on.sound)try{audio()}catch(e){}};
 let cv=null,raf=0,bits=[];
 function confetti(colors){
  const body=typeof document!=='undefined'&&document.body;if(!body||!body.appendChild)return;
  if(!cv){cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8';cv.setAttribute('aria-hidden','true')}
  body.appendChild(cv);const W=cv.width=innerWidth,H=cv.height=innerHeight,g=cv.getContext('2d');
  bits=Array.from({length:110},(_,i)=>({x:W/2+(Math.random()-.5)*W*.5,y:H*.3,vx:(Math.random()-.5)*11,vy:-Math.random()*11-3,a:Math.random()*6,w:6+Math.random()*7,c:colors[i%colors.length],l:1.8+Math.random()}));
  let last=performance.now();cancelAnimationFrame(raf);
  const step=t=>{const d=Math.min(.05,(t-last)/1000),k=d*60;last=t;g.clearRect(0,0,W,H);
   bits=bits.filter(b=>(b.l-=d)>0&&b.y<H+20);
   for(const b of bits){b.vy+=.28*k;b.vx*=Math.pow(.985,k);b.vy*=Math.pow(.985,k);b.x+=b.vx*k;b.y+=b.vy*k;b.a+=.2*k;g.save();g.translate(b.x,b.y);g.rotate(b.a);g.globalAlpha=Math.min(1,b.l);g.fillStyle=b.c;g.fillRect(-b.w/2,-b.w/4,b.w,b.w/2*Math.abs(Math.cos(b.a*1.7))+1);g.restore()}
   if(bits.length)raf=requestAnimationFrame(step);else cv.remove()};
  raf=requestAnimationFrame(step)
 }
 function clear(){stopQuack();bits=[];if(cv){cancelAnimationFrame(raf);cv.remove()}}
 return {on,tone,quack,stopQuack,buzz,confetti,clear,unlock}
})();
