/* Jelenie: o świcie i o zmierzchu schodzą z lasu nad strumyk (jeleń, łania i jelonek). Drogę liczy się z godziny, więc wszyscy widzą to samo.
   Kto siedzi na wieży, nie przeszkadza; kto podejdzie dołem, spłoszy je do następnego razu. */
import {THREE,V,kl,gl,mix,w,macierz,daj,grupa,walec,scena,cele,spokojnie} from './silnik.js';
import {GODZ} from './czas.js';
import {ziemia} from './swiat.js';
const {sin,cos,PI,atan2,hypot,min,max,abs,floor}=Math;
export const PORY=[[6.1,8.3],[18.5,20.7]],NA_GODZINE=.92*GODZ;/* metrów marszu na godzinę gry */
const SZLAK=[[-79.5,75],[-76.6,67.5],[-72.8,61.5],[-72.5,56.6],[-69.6,54.2],[-66.4,53]],STADO=[{es:'el ciervo',pl:'jeleń',s:1,rogi:1,k:0x7a5a40,od:.10,cel:[-67.5,51.4],pic:.55},{es:'la cierva',pl:'łania',s:.88,k:0x8c6a4c,od:0,cel:[-63.9,51.7],pic:.12},{es:'el cervatillo',pl:'jelonek, sarenka',s:.58,k:0x9a7450,cetki:1,od:.035,cel:[-64.8,49.7],pic:.2}];
const h1=n=>{const s=sin(n*127.1)*43758.5453;return s-floor(s)};
function zbudujZwierze(o){const kol=new THREE.Color(o.k),jas=kol.clone().lerp(new THREE.Color(0xe8d4b4),.62),ciem=kol.clone().multiplyScalar(.62),J=(a,b,c,X,Y,Z,rx=0,k=kol,ry=0,rz=0)=>daj('gladki',new THREE.SphereGeometry(1,18,13).scale(a,b,c),X,Y,Z,ry,rx,rz,k);
  const rura=(p,r,k,n=12)=>{const c=new THREE.CatmullRomCurve3(p.map(q=>V(...q))),g=new THREE.TubeGeometry(c,n,1,7),P=g.attributes.position,u=8;for(let i=0;i<=n;i++){const m=c.getPointAt(i/n),R=typeof r==='function'?r(i/n):r;for(let j=0;j<u;j++){const q=i*u+j;P.setXYZ(q,m.x+(P.getX(q)-m.x)*R,m.y+(P.getY(q)-m.y)*R,m.z+(P.getZ(q)-m.z)*R)}}g.computeVertexNormals();daj('gladki',g,0,0,0,0,0,0,k)};
  const g=new THREE.Group(),tul=grupa(()=>{J(.225,.25,.60,0,1.02,-.02);J(.215,.285,.30,0,1.03,.36,-.15);J(.225,.265,.28,0,1.05,-.42,.1);J(.17,.14,.50,0,.86,0,0,jas);J(.10,.13,.05,0,1.10,-.665,.2,new THREE.Color(0xf4ead8));J(.035,.085,.035,0,1.12,-.70,.5,ciem);if(o.cetki)for(let i=0;i<26;i++){const a=(h1(i+3)-.5)*2.2,z=(h1(i+40)-.5)*.95,R=.235;J(.022,.022,.03,sin(a)*R,1.02+cos(a)*.262*Math.sqrt(max(.2,1-(z/.72)**2)),z-.02,0,new THREE.Color(0xf2e2c4))}});
  const szyja=grupa(()=>{rura([[0,-.16,-.12],[0,.13,.06],[0,.35,.17],[0,.54,.29]],t=>mix(.19,.092,Math.pow(t,.8)),kol);rura([[0,-.14,.06],[0,.13,.18],[0,.34,.25],[0,.48,.33]],t=>mix(.12,.050,t),jas);if(o.rogi)rura([[0,-.12,.03],[0,.12,.10],[0,.30,.18]],t=>mix(.205,.13,t),ciem);
    w(macierz(0,-.215,.03),()=>{J(.088,.098,.155,0,.82,.33,.28);J(.056,.055,.115,0,.775,.475,.32,kol);J(.044,.034,.09,0,.745,.48,.32,jas);J(.030,.024,.024,0,.765,.585,0,new THREE.Color(0x17120f));
    for(const s of [-1,1]){J(.018,.022,.022,s*.078,.845,.375,0,new THREE.Color(0x0c0908));J(.006,.006,.006,s*.093,.853,.383,0,new THREE.Color(0xffffff));J(.030,.105,.055,s*.135,.90,.24,-.35,kol,0,-s*1.0);J(.016,.080,.036,s*.140,.90,.262,-.35,jas,0,-s*1.0);
      if(o.rogi){const r=k=>t=>mix(k,.008,t),c=new THREE.Color(0xb99c74);rura([[s*.045,.90,.26],[s*.13,1.06,.16],[s*.27,1.24,.10],[s*.31,1.46,.17],[s*.24,1.64,.27]],r(.022),c,16);rura([[s*.075,.975,.21],[s*.12,1.02,.33],[s*.13,1.11,.40]],r(.015),c,8);rura([[s*.20,1.14,.13],[s*.27,1.20,.26],[s*.28,1.32,.32]],r(.014),c,8);rura([[s*.305,1.40,.14],[s*.38,1.50,.10],[s*.42,1.62,.12]],r(.013),c,8)}}})});
  szyja.position.set(0,1.14,.48);g.add(tul,szyja);const nogi=[];for(const [x,z,ty] of [[-.115,.38,0],[.115,.38,0],[-.12,-.45,1],[.12,-.45,1]]){const u=grupa(()=>{J(ty?.085:.065,.19,ty?.125:.085,0,-.08,0,ty?.15:0);daj('gladki',walec(ty?.062:.052,.034,.50,9),0,-.25,0,0,0,0,kol)}),l=grupa(()=>{daj('gladki',walec(.034,.024,.44,8),0,-.21,0,0,0,0,kol.clone().lerp(ciem,.4));J(.036,.036,.036,0,0,0,0,kol);daj('gladki',walec(.026,.038,.07,8),0,-.455,.008,0,0,0,0x1c1612)});u.position.set(x,.96,z);l.position.set(0,-.49,0);u.add(l);g.add(u);nogi.push({u,l,ty})}
  g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});g.scale.setScalar(o.s);g.visible=false;scena.add(g);return{g,szyja,nogi}}
/* droga: odległość od lasu → punkt i kierunek */
const LL=[0];for(let i=1;i<SZLAK.length;i++)LL.push(LL[i-1]+hypot(SZLAK[i][0]-SZLAK[i-1][0],SZLAK[i][1]-SZLAK[i-1][1]));
function punkt(o,d){const P=[...SZLAK,o.cel],l=[...LL,LL.at(-1)+hypot(o.cel[0]-SZLAK.at(-1)[0],o.cel[1]-SZLAK.at(-1)[1])];o.dl=l.at(-1);d=kl(d,0,o.dl);let i=1;while(i<l.length-1&&d>l[i])i++;const t=(d-l[i-1])/(l[i]-l[i-1]),bok=(o.s-.8)*1.6*gl(0,5,d)*gl(o.dl,o.dl-5,d);const [a,b]=P[i-1],[c,e]=P[i],L=hypot(c-a,e-b);return[a+(c-a)*t+(e-b)/L*bok,b+(e-b)*t-(c-a)/L*bok]}
let stado=null,pora=-1,plosz=null;
export const stan=()=>({pora,plosz:!!plosz,widac:!!stado?.some(q=>q.g.visible),xz:stado?.map(q=>[+q.x?.toFixed(1),+q.z?.toFixed(1),+q.d?.toFixed(1),q.poza])});
export function tykJeleni(h,dt,ludzie,czas){
  const i=PORY.findIndex(([a,b])=>h>=a&&h<b);if(i<0){if(stado&&pora>=0){stado.forEach(q=>q.g.visible=false)}pora=-1;plosz=null;return false}
  if(!stado){const v=p=>()=>stado[p].g.visible;stado=STADO.map((o,n)=>{const q={...o,...zbudujZwierze(o),x:0,z:0,k:0,krok:0,sz:0};q.c=V();q.r=V();cele.push({es:o.es,pl:o.pl,p:q.c,q:q.c,r:.75*o.s,dal:46,gdy:v(n)});if(o.rogi)cele.push({es:'la cornamenta',pl:'poroże',p:q.r,q:q.r,r:.28,dal:20,drobne:1,gdy:v(n)});return q})}
  if(pora!==i){pora=i;plosz=null;stado.forEach(q=>q.nowe=1)}const [a,b]=PORY[i];
  for(const q of stado){punkt(q,0);const wy=b-q.dl/NA_GODZINE-.03-(.12-q.od)*.6;let d=h<wy?(h-a-q.od)*NA_GODZINE:q.dl-(h-wy)*NA_GODZINE;d=min(d,q.dl);
    if(plosz){q.ucie=min(q.ucie??d,d);q.ucie-=dt*6.2;d=q.ucie}else q.ucie=undefined;
    if(d<=0){q.g.visible=false;q.d=d;q.nowe=1;continue}const [x,z]=punkt(q,d);if(q.nowe||!q.g.visible){q.x=x;q.z=z;q.nowe=0;const [x2,z2]=punkt(q,d+.5);q.k=atan2(x2-x,z2-z)}
    const v=hypot(x-q.x,z-q.z)/max(dt,.001),idzie=v>.12;if(idzie){const k=atan2(x-q.x,z-q.z);q.k+=atan2(sin(k-q.k),cos(k-q.k))*(1-Math.exp(-dt*5))}q.x=x;q.z=z;q.d=d;q.krok+=min(v,7)*dt*(v>3?2.0:3.6)/q.s;
    // na miejscu: pije, skubie trawę albo podnosi głowę i nasłuchuje
    const n=floor(czas/5.5+q.s*7),f=h1(n+q.s*31);q.poza=plosz?'ucieka':idzie?'idzie':f<q.pic?'pije':f<.72?'skubie':'patrzy';const cel=q.poza==='pije'?1.92:q.poza==='skubie'?1.78:q.poza==='ucieka'?-.05:idzie?.42:-.02;q.sz+=(cel-q.sz)*(1-Math.exp(-dt*(plosz?7:2.2)));if(!idzie&&q.es==='el ciervo'){const k=atan2(-69.6-x,51.0-z);q.k+=atan2(sin(k-q.k),cos(k-q.k))*(1-Math.exp(-dt*1.5))}
    const y=ziemia(x,z),s=q.s,yp=ziemia(x+sin(q.k)*.45*s,z+cos(q.k)*.45*s),yt=ziemia(x-sin(q.k)*.45*s,z-cos(q.k)*.45*s),g=q.g;g.visible=true;const bieg=v>3,A=idzie?min(.52,.30+v*.05):0;g.position.set(x,(yp+yt)/2-.02+(bieg?abs(sin(q.krok))*.22*s:0),z);g.rotation.set(-atan2(yp-yt,.9*s)+(q.sz>1?.13*(q.sz-1):0),q.k,0,'YXZ');
    q.szyja.position.y=1.12-.10*gl(.6,1.7,q.sz);q.szyja.rotation.x=q.sz+(q.poza==='skubie'?sin(czas*3.1+s*9)*.05:0)+(idzie?sin(q.krok*2)*.035:0);q.szyja.rotation.y=q.poza==='patrzy'?sin(czas*.5+s*20)*.7*(spokojnie?.4:1):q.poza==='skubie'?sin(czas*.7+s*5)*.28:0;
    q.nogi.forEach((o,j)=>{const ph=q.krok+(bieg?(o.ty?PI*.8:0)+(j%2)*.4:[0,PI,PI*1.5,PI*.5][j]),c=sin(ph)*A,ug=max(0,cos(ph))*A;o.u.rotation.x=-c+(o.ty?-.10:.02)-(q.sz>1&&!o.ty?.06:0);o.l.rotation.x=(o.ty?.16:0)+ug*1.5});
    q.c.set(x,g.position.y+1.0*s,z);if(q.rogi)q.r.set(0,1.11,.21).applyEuler(q.szyja.rotation).add(V(0,1.14,.48)).multiplyScalar(s).applyEuler(g.rotation).add(g.position);
    if(!plosz)for(const o of ludzie)if(abs(o.y-y)<4.2&&hypot(o.x-x,o.z-z)<10.5){plosz=1;break}}
  return stado.some(q=>q.g.visible)}
