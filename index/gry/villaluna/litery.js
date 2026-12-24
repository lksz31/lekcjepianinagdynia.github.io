/* Gra w litery: ulubiona gra Villaluny. Plansza 11×11, siedem liter na stojaku, przeciwnikami są mieszkańcy z poziomów A1–C2.
   Reguły (układ, punkty, słownik) nie wiedzą nic o ekranie, więc da się je sprawdzić bez przeglądarki. */
import {POZ,NAZWA,SLOWA,GRACZE_L,ZLOTE,GADKI,rodz} from './litery-dane.js';
export {POZ,NAZWA,GRACZE_L};
export const N=11;const SR=60;
export const norm=t=>t.toLowerCase().replace(/ñ/g,'~').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/~/g,'ñ').replace(/[^a-zñ]/g,'');
export const PKT={a:1,e:1,o:1,i:1,s:1,n:1,l:1,r:1,u:1,t:1,d:2,g:2,c:3,b:3,m:3,p:3,h:4,f:4,v:4,y:4,q:5,j:8,ñ:8,x:8,z:10};
const ILE={a:11,e:11,o:8,i:6,s:5,n:5,l:4,r:5,u:4,t:4,d:4,g:2,c:4,b:2,m:3,p:3,h:2,f:1,v:2,y:1,q:1,j:1,ñ:1,x:1,z:1};
/* pola premiowe: L2 L3 – litera, S2 S3 – słowo */
export const PREMIE={};{const d=(k,...l)=>{for(const [a,b] of l)for(const [x,y] of [[a,b],[N-1-a,b],[a,N-1-b],[N-1-a,N-1-b],[b,a],[N-1-b,a],[b,N-1-a],[N-1-b,N-1-a]])PREMIE[y*N+x]=k};d('S3',[0,0],[0,5]);d('S2',[1,1],[2,2],[5,5]);d('L3',[3,3],[1,4]);d('L2',[0,3],[4,4],[2,5])}
export const CELE=[60,80,100,115,125,135],PODP=[8,7,6,5,4,3];
export const tasuj=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* dobiera litery tak, żeby na stojaku były i samogłoski, i spółgłoski */
export function dobierz(r,w){while(r.length<7&&w.length){const sam=r.filter(l=>'aeiou'.includes(l)).length,cz=r.length>=4&&sam<2?l=>'aeiou'.includes(l):r.length>=4&&r.length-sam<2?l=>!'aeiou'.includes(l):null,i=cz?w.findIndex(cz):-1;r.push(w.splice(i<0?w.length-1:i,1)[0])}return r}
/* r – litery kolejnych osób przy stole, p – punkty, kto – kto siedzi: 0 zakłada partię, 1 to gospodarz stołu, dalej zaproszeni mieszkańcy i osoby, które się dosiadły */
export function nowa(id,zl,ja={nr:0,i:'Ty'},obok=[]){const w=tasuj(Object.entries(ILE).flatMap(([l,n])=>Array(n).fill(l))),g={v:1,id,n:GRACZE_L[id],pl:Array(N*N).fill(''),w,r:[[],[],...obok.map(()=>[])],kto:[ja,{npc:id},...obok.map(npc=>({npc}))],p:[0,0,...obok.map(()=>0)],kolej:0,zl,uz:[],his:[],pas:0,pod:PODP[GRACZE_L[id]],ost:[]};zloteLitery(g,0,zl.reduce((a,b)=>b.length<a.length?b:a,zl[0]||''));for(const q of g.r)dobierz(q,w);return g}
/* ktoś dosiada się w trakcie: zaczyna z tyloma punktami, ile ma osoba z najmniejszą liczbą */
export const MIEJSC=4;
export function dosiadz(g,nr,i){if(g.kto.some(k=>k.nr===nr))return false;/* przy pełnym stole zaproszony mieszkaniec ustępuje miejsca */if(g.kto.length>=MIEJSC){let j=g.kto.length-1;while(j>1&&!g.kto[j].npc)j--;if(j<2)return false;wstal(g,j)}const r=[];dobierz(r,g.w);g.r.push(r);g.kto.push({nr,i});g.p.push(Math.min(...g.p));g.v++;return true}
function wstal(g,j){g.w.unshift(...g.r[j]);for(const a of [g.r,g.kto,g.p])a.splice(j,1);if(g.kolej>j)g.kolej--;g.kolej%=g.r.length;g.v++;return true}
export function odsun(g,nr){const j=g.kto.findIndex((k,i)=>i>1&&k.nr===nr);return j>1&&wstal(g,j)}
export function odprosz(g,id){const j=g.kto.findIndex((k,i)=>i>1&&k.npc===id);return j>1&&wstal(g,j)}
export const mieszkaniec=(g,i=g.kolej)=>g.kto[i]?.npc||''
/* na stojak trafiają brakujące litery złotego słowa, żeby dało się je naprawdę ułożyć */
function zloteLitery(g,kto,z){if(!z)return;const ja=g.r[kto],r=ja.slice(),br=[...z].filter(l=>{const j=r.indexOf(l);if(j<0)return true;r.splice(j,1)});const ile=Math.min(4,7-ja.length);for(const l of br.slice(0,ile)){const j=g.w.indexOf(l);if(j>=0)ja.push(g.w.splice(j,1)[0])}}
/* słowa, które powstają po położeniu liter; null, gdy układ jest niedozwolony (powod mówi dlaczego) */
export function ocen(pl,uk,slownik,zl=[],uz=[]){
  if(!uk.length)return{powod:'Pon al menos una letra en el tablero.'};const q=pl.slice(),nowe=new Set();for(const {i,l} of uk){if(q[i])return{powod:'Esa casilla está ocupada.'};q[i]=l;nowe.add(i)}
  const xs=uk.map(u=>u.i%N),ys=uk.map(u=>u.i/N|0),poz=ys.every(y=>y===ys[0]),pio=xs.every(x=>x===xs[0]);if(!poz&&!pio)return{powod:'Las letras van en una sola línea.'};
  const pierw=pl.every(l=>!l);if(pierw&&!nowe.has(SR))return{powod:'La primera palabra pasa por el centro del tablero.'};
  const ciag=(i,k)=>{const l=[],x=i%N,y=i/N|0;let a=k?y:x;const idx=t=>k?t*N+x:y*N+t;while(a>0&&q[idx(a-1)])a--;for(;a<N&&q[idx(a)];a++)l.push(idx(a));return l};
  const gl=poz&&!(uk.length===1&&ciag(uk[0].i,0).length<2)?0:1,glowne=ciag(uk[0].i,gl);if(uk.some(u=>!glowne.includes(u.i)))return{powod:'Hay un hueco entre las letras.'};
  const sl=[glowne,...uk.map(u=>ciag(u.i,1-gl))].filter(l=>l.length>1);if(!sl.length)return{powod:'Una palabra tiene al menos dos letras.'};
  if(!pierw&&!sl.some(l=>l.some(i=>!nowe.has(i))))return{powod:'La palabra nueva tiene que tocar las otras.'};
  let pkt=0;const slowa=[];for(const l of sl){const s=l.map(i=>q[i]).join('');if(slownik&&!slownik.has(s))return{powod:`La palabra «${s}» no existe.`,zle:s};let a=0,m=1;for(const i of l){const p=nowe.has(i)?PREMIE[i]:'';a+=PKT[q[i]]*(p==='L2'?2:p==='L3'?3:1);if(p==='S2')m*=2;if(p==='S3')m*=3}const z=zl.includes(s)&&!uz.includes(s);a*=m*(z?2:1);pkt+=a;slowa.push({s,pkt:a,zl:z})}
  if(uk.length===7)pkt+=15;return{pkt,slowa,uk,wszystkie:uk.length===7}}
/* wszystkie miejsca, w których da się położyć dane słowo z liter ze stojaka */
export function miejsca(pl,rek,s,slownik,zl,uz){const o=[],L=s.length;if(L<2||L>N)return o;const pusta=pl.every(l=>!l);
  for(let k=0;k<2;k++)for(let r=0;r<N;r++)for(let a=0;a+L<=N;a++){const id=t=>k?t*N+r:r*N+t;if(a>0&&pl[id(a-1)]||a+L<N&&pl[id(a+L)])continue;const st=rek.slice(),uk=[];let ok=true,styk=false;for(let t=0;t<L&&ok;t++){const i=id(a+t),l=pl[i];if(l){if(l!==s[t])ok=false;styk=true;continue}const j=st.indexOf(s[t]);if(j<0){ok=false;break}st.splice(j,1);uk.push({i,l:s[t]});const x=i%N,y=i/N|0;if(i===SR||(k?x&&pl[i-1]||x<N-1&&pl[i+1]:y&&pl[i-N]||y<N-1&&pl[i+N]))styk=true}if(!ok||!uk.length||!styk||pusta&&!uk.some(u=>u.i===SR))continue;const w=ocen(pl,uk,slownik,zl,uz);if(w.slowa)o.push(w)}return o}
/* ruchy ze słów z podanej listy */
export function ruchy(pl,rek,lista,slownik,zl,uz){const o=[],na={};for(const l of pl)if(l)na[l]=1;const pusta=!Object.keys(na).length;for(const s of lista){const r=rek.slice();let brak=0;for(const l of s){const j=r.indexOf(l);if(j<0){if(pusta||!na[l]){brak=99;break}brak++}else r.splice(j,1)}if(brak>4||brak===s.length)continue;let n=null;for(const m of miejsca(pl,rek,s,slownik,zl,uz))if(!n||m.pkt>n.pkt)n=m;if(n)o.push({...n,s})}return o.sort((a,b)=>b.pkt-a.pkt)}
/* jak dobrze gra mieszkaniec: ułamek najlepszego ruchu i wielkość słownika */
const SILA=[.30,.42,.55,.65,.74,.84];
/* najpierw takie, w których każde powstałe słowo ma polskie znaczenie */
export const zeZnaczeniem=(l,dw)=>{const q=l.filter(m=>m.slowa.every(s=>dw.has(s.s)));return q.length?q:l};
export function ruchMieszkanca(g,zasob,slownik,dw,kto=1){const l=zeZnaczeniem(ruchy(g.pl,g.r[kto],zasob,slownik,g.zl,g.uz).filter((m,_,a)=>a.length<2||!g.his.some(h=>h.s===m.slowa[0].s)),dw);if(!l.length)return null;const cel=l[0].pkt*SILA[g.n];l.sort((a,b)=>Math.abs(a.pkt-cel)-Math.abs(b.pkt-cel));return l[Math.random()*Math.min(3,l.length)|0]}
export function poloz(g,kto,m){const r=g.r[kto];for(const u of m.uk){g.pl[u.i]=u.l;r.splice(r.indexOf(u.l),1)}g.ost=m.uk.map(u=>u.i);g.p[kto]+=m.pkt;for(const s of m.slowa)if(s.zl)g.uz.push(s.s);g.his.unshift({kto,s:m.slowa[0].s,pkt:m.pkt});g.his.length=Math.min(g.his.length,8);if(!g.kto[kto].npc&&Math.random()<.6)zloteLitery(g,kto,g.zl.find(z=>!g.uz.includes(z)));dobierz(r,g.w);g.pas=0;g.kolej=(kto+1)%g.r.length;g.v++}
/* koniec partii: numer osoby z największą liczbą punktów; -1, gdy partia trwa */
export function wynik(g){if(g.p.some(p=>p>=CELE[g.n])||g.pas>=g.r.length*2||!g.w.length&&g.r.some(r=>!r.length))return g.p.indexOf(Math.max(...g.p));return -1}
/* wspólny słownik dwujęzyczny: bez akcentów → [hiszpańskie słowo, polskie znaczenie] */
export function dwujezyczny(inne=[]){const m=new Map();SLOWA.forEach((l,n)=>{for(const [es,pl] of l){const k=norm(es);if(!m.has(k))m.set(k,[rodz(es),pl,n])}});for(const l of Object.values(ZLOTE))for(const [es,pl] of l)if(!m.has(norm(es)))m.set(norm(es),[rodz(es),pl,0]);
  for(const [es,pl,n] of inne){const b=es.replace(/^(el|la|los|las|un|una) /,'');if(/ /.test(b)||b.length>N)continue;const k=norm(b);if(!m.has(k))m.set(k,[es,pl,n||0])}return m}

/* ---------- rysowanie planszy i stojaka ---------- */
const DRUK='"Alegreya Sans",system-ui,sans-serif',KAFEL={S3:['#b8432c','#f3c7a4','×3','palabra'],S2:['#e0a02c','#fbe6ad','×2','palabra','#8a5806'],L3:['#1f5f96','#bcdcf0','×3','letra'],L2:['#5f9ec0','#dff0f5','×2','letra','#2a688f']};
const r01=i=>{const x=Math.sin(i*127.1+3.7)*43758.5;return x-Math.floor(x)};
export function plytka(g,x,y,a,l,o={}){const m=a*.045,w=a-2*m;g.save();g.shadowColor='#3a200c88';g.shadowBlur=a*.09;g.shadowOffsetY=a*.035;g.fillStyle='#b98a4e';g.beginPath();g.roundRect(x+m,y+m+a*.03,w,w,a*.10);g.fill();g.restore();
  g.fillStyle=o.zloto?'#ffd768':o.nowa?'#fff6d8':o.ost?'#ffe9ae':'#f3e2bb';g.beginPath();g.roundRect(x+m,y+m,w,w*.965,a*.10);g.fill();g.strokeStyle=o.wyb?'#e9761c':o.nowa?'#1c4f9c':'#d3b681';g.lineWidth=o.wyb||o.nowa?a*.05:a*.02;g.stroke();
  g.fillStyle='#2b2a33';g.textAlign='center';g.textBaseline='alphabetic';g.font=`800 ${a*.60}px ${DRUK}`;g.fillText(l.toUpperCase(),x+a*.46,y+a*.68);g.font=`700 ${a*.22}px ${DRUK}`;g.textAlign='right';g.fillText(PKT[l],x+a*.88,y+a*.84)}
export function rysujPlansze(c,pl,o={}){const W=c.width,g=c.getContext('2d'),R=W*.035,a=(W-2*R)/N;g.clearRect(0,0,W,W);g.fillStyle='#8a5a36';g.beginPath();g.roundRect(0,0,W,W,W*.02);g.fill();g.fillStyle='#6d4326';g.fillRect(R*.72,R*.72,W-R*1.44,W-R*1.44);
  for(let i=0;i<N*N;i++){const x=R+i%N*a,y=R+(i/N|0)*a,k=PREMIE[i],q=a*.03,z=r01(i);
    if(k){const [c1,c2,t,u,c3]=KAFEL[k];g.fillStyle=c2;g.fillRect(x+q,y+q,a-2*q,a-2*q);g.fillStyle=c1;for(const [s,p] of [[0,0],[1,0],[0,1],[1,1]]){g.beginPath();g.moveTo(x+q+s*(a-2*q),y+q+p*(a-2*q));g.lineTo(x+q+(s?1:0)*(a-2*q)+(s?-1:1)*a*.30,y+q+p*(a-2*q));g.quadraticCurveTo(x+q+s*(a-2*q)+(s?-1:1)*a*.08,y+q+p*(a-2*q)+(p?-1:1)*a*.08,x+q+s*(a-2*q),y+q+p*(a-2*q)+(p?-1:1)*a*.30);g.fill()}
      g.textAlign='center';g.textBaseline='alphabetic';if(i===SR){g.save();g.translate(x+a/2,y+a/2);g.beginPath();for(let j=0;j<16;j++){const r=j%2?a*.15:a*.34;g.lineTo(Math.cos(j*Math.PI/8)*r,Math.sin(j*Math.PI/8)*r)}g.fill();g.restore()}else{g.fillStyle=c3||c1;g.font=`800 ${a*.34}px ${DRUK}`;g.fillText(t,x+a/2,y+a*.53);g.font=`700 ${a*.19}px ${DRUK}`;g.fillText(u,x+a/2,y+a*.73)}}
    else{g.fillStyle=`hsl(38 ${40+z*8|0}% ${76+z*5|0}%)`;g.fillRect(x+q,y+q,a-2*q,a-2*q)}
    const n=o.nowe?.get(i),l=pl[i]||n;if(l)plytka(g,x,y,a,l,{nowa:!!n,ost:o.ost?.includes(i),zloto:o.zloto?.includes(i)})}}
export const rama=.035,pole=(1-2*rama)/N;

/* stoły do gry na rynku: na każdym leży zaczęta partia */
export function stolik(X,W,x,z,k,nr){const pl=Array(N*N).fill('');for(const [s,a,b,d] of nr?[['silencio',2,5,0],['tres',5,3,1],['noche',9,4,1],['sol',2,5,1]]:[['palabra',2,5,0],['pan',2,5,1],['una',5,3,1],['amor',7,2,1]])[...s].forEach((l,i)=>{pl[(d?b+i:b)*N+(d?a:a+i)]=l});
  const y=W.ziemia(x,z),c=document.createElement('canvas');c.width=c.height=768;const rys=()=>rysujPlansze(c,pl);rys();const T=X.THREE,t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;document.fonts?.ready.then(()=>{rys();t.needsUpdate=true});
  const g=X.grupa(()=>{W.stol(1.05,1.05,.74);X.daj('drewno',X.klocek(.70,.03,.70),0,.775,0,0,0,0,0x7a4c2c);for(const q of [-1,1]){X.w(X.macierz(0,0,q*.98,q>0?Math.PI:0),()=>W.krzeslo());X.daj('drewno',X.klocek(.36,.035,.05),q*.08,.775,q*.43,0,0,0,0x9a6a40);for(let i=0;i<6;i++)X.daj('kolor',X.klocek(.046,.055,.016),q*.08-.14+i*.055,.815,q*.43,0,0,0,0xf3e2bb)}});
  const m=new T.Mesh(new T.PlaneGeometry(.66,.66).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,roughness:.7}));m.position.y=.7925;m.receiveShadow=true;g.add(m);g.position.set(x,y,z);g.rotation.y=k;X.scena.add(g);X.przeszkody.push({x,z,r:.62});for(const q of [-1,1])X.przeszkody.push({x:x+Math.sin(k)*q*.98,z:z+Math.cos(k)*q*.98,r:.30});
  const V=X.V;X.cele.push({es:'el tablero',pl:'plansza',p:V(x,y+.8,z),r:.36,q:V(x,y+1,z)},{es:'la partida',pl:'partia (gry)',p:V(x+.3*Math.cos(k),y+.82,z-.3*Math.sin(k)),r:.12,q:V(x,y+1,z)},{es:'la ficha',pl:'płytka z literą',p:V(x+Math.sin(k)*.43,y+.82,z+Math.cos(k)*.43),r:.16,q:V(x,y+1,z)});return{x,y:y+.85,z}}

