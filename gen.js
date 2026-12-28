let s=7;const R=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=n=>Math.floor(R()*n);
const nb=(c,n)=>{const x=c%n,y=c/n|0,o=[];if(x)o.push(c-1);if(x<n-1)o.push(c+1);if(y)o.push(c-n);if(y<n-1)o.push(c+n);return o};
function ham(n){let p=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)p.push(y*n+(y%2?n-1-x:x));
 for(let i=0;i<n*n*4;i++){if(R()<.5)p.reverse();const e=p[p.length-1],o=nb(e,n).filter(c=>c!==p[p.length-2]);const k=p.indexOf(o[ri(o.length)]);p=p.slice(0,k+1).concat(p.slice(k+1).reverse())}return p}
function count(n,rocks,paths){const g=Array(n*n).fill(-1);rocks.forEach(c=>g[c]=99);const E=paths.map(p=>[p[0],p[p.length-1]]);E.forEach((e,i)=>{g[e[0]]=i;g[e[1]]=i});
 let sol=0,b=0;const N=[...Array(n*n)].map((_,c)=>nb(c,n));
 const ok=(i,h)=>{for(let c=0;c<n*n;c++)if(g[c]===-1){let f=0;for(const d of N[c])if(g[d]===-1||d===h||d===E[i][1]||E.some((e,j)=>j>i&&(e[0]===d||e[1]===d)))f++;if(f<2)return false}return true};
 const go=(i,h)=>{if(sol>1||++b>60000)return;for(const d of N[h]){if(d===E[i][1]){if(i+1===E.length){if(!g.includes(-1))sol++}else if(ok(i,-1))go(i+1,E[i+1][0])}else if(g[d]===-1){g[d]=i;if(ok(i,d))go(i,d);g[d]=-1}}};
 go(0,E[0][0]);return b>60000?9:sol}
function make(n,k,rk){for(let t=0;t<200000;t++){let p=ham(n),rocks=[],ps=[];const L=p.length;let cuts=new Set;while(cuts.size<k-1)cuts.add(3+ri(L-6));const c=[0,...[...cuts].sort((a,b)=>a-b),L];for(let i=0;i<k;i++)ps.push(p.slice(c[i],c[i+1]));
 for(let r=0;r<rk;r++){const q=ps[ri(k)];rocks.push(R()<.5?q.shift():q.pop())}
 if(ps.some(q=>q.length<3||q.length>n*2.6))continue;
 let tc=0;ps.forEach(q=>q.forEach((a,i)=>q.forEach((b,j)=>{if(j>i+1&&nb(a,n).includes(b))tc++})));if(tc>n-3+(t>20000?2:0))continue;
 if(count(n,rocks,ps)!==1)continue;
 ps=ps.map(q=>R()<.5?q.reverse():q).sort(()=>R()-.5);return{n,r:rocks,p:ps}}throw n+' '+k+' '+rk}
const plan=[[4,3,0],[5,4,0],[5,5,0],[5,4,1],[5,4,0],[6,5,0],[6,5,1],[6,6,0],[6,5,2],[6,5,0],[6,5,1],[7,6,0],[7,7,0],[7,6,2],[7,6,1],[7,6,0],[7,7,2],[7,6,3],[7,6,0],[7,6,1]];
const out=plan.map(a=>make(...a));require('fs').writeFileSync('levels.json','[\n'+out.map(l=>JSON.stringify(l)).join(',\n')+'\n]');console.log(out.length);
