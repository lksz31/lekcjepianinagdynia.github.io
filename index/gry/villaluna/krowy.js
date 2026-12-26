/* Dzień w gospodarstwie. Krowy nocują w oborze, o świcie doi je María, potem idą przez furtkę na łąkę, skubią trawę, piją, w południe leżą
   i przeżuwają, a przed wieczorem wracają na drugie dojenie. Wszystko wynika z zegara gry, więc każda osoba widzi to samo.
   Doić może też osoba grająca: María najpierw pokazuje, jak; potem siada się na stołku i ściska na zmianę, spokojnie i równo.
   Wspólny stan: S.dj = {n: pora, k: [kto wydoił Lucerę, kto Morenę], t: [kto właśnie siedzi]}, S.fur = furtka otwarta przez kogoś z nas, S.swi = kiedy świnie coś dostały. */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {GODZ} from './czas.js';
import {OB,LAKA,CHLEW,STAN,doOb,cubo,taburete,lechera} from './obora.js';
import {LEZA} from './chodzenie.js';
const {THREE,V,daj,grupa,klocek,walec,decha,kl,mix,scena,przeszkody,macierz,w,rng}=X,{sin,cos,PI,abs,max,min,hypot,atan2,floor,ceil}=Math;
const gl=t=>{t=kl(t);return t*t*(3-2*t)},kat=(a,b)=>atan2(sin(a-b),cos(a-b)),lag=(v,dt)=>1-Math.exp(-dt*v),los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
/* pory: dojenie rano i wieczorem (każda krowa po połowie), przelewanie, wyjście na łąkę i powrót */
export const PORY={r:{od:6.32,do_:7.10,leje:7.24},w:{od:18.05,do_:18.86,leje:19.0},wyj:7.36,wroc:17.72};
const KROWY=[{id:'krowa-1',i:'Lucera',h:1.7},{id:'krowa-2',i:'Morena',h:1.62}],PODL=OB.y+OB.P;
const ST=STAN.map(q=>{const [x,z]=doOb(q.x,q.z);return{x,z,k:PI/2}}),DRZ=doOb(OB.dx,-OB.B)[0],[GX,GZ]=LAKA.wej;
/* gdzie się siedzi przy dojeniu: od środka, przy wymieniu; miska[i] – wymię na mapie */
const WYM=ST.map((s,i)=>({x:s.x-.28*KROWY[i].h,z:s.z,y:PODL+.315*KROWY[i].h})),SIAD=ST.map((s,i)=>({x:WYM[i].x,z:s.z+(i?-.66:.66),k:i?0:PI}));
/* ---------- drogi ---------- */
const WYJ=[[[11.26,41.44,PI/2],[9.15,41.52,PI/2-.15],[8.45,41.95,.35],[DRZ,44.0,0],[GX,GZ,0],[9.4,57.0,.35]],[[11.26,44.16,PI/2],[9.15,43.85,PI/2-.25],[8.45,43.95,.25],[DRZ,46.0,0],[GX,GZ,0],[11.2,57.6,.95]]];
const WEJ=[[[9.4,57.0,-PI+.3],[GX,GZ,-PI],[DRZ,45.0,-PI],[8.38,42.7,-PI-.3],[9.1,41.55,-PI*1.4],[11.26,41.44,-PI*1.5]],[[11.2,57.6,-PI+.8],[GX,GZ,-PI],[DRZ,46.4,-PI],[8.40,44.75,-PI-.35],[9.2,44.14,-PI*1.42],[11.26,44.16,-PI*1.5]]];
const V_=.74,dlug=l=>{const o=[0];for(let i=1;i<l.length;i++)o.push(o[i-1]+max(.6,hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]))/V_);return o};
/* miejsca na łące: każda krowa ma swoją połowę, żeby na siebie nie wchodziły */
const POLE=[[[8.7,57.4],[9.1,60.6],[8.9,63.0],[11.2,62.3],[11.1,58.9],[10.0,59.6]],[[14.7,59.1],[16.9,58.8],[17.2,61.8],[15.6,63.9],[14.6,62.1],[16.2,60.5]]];
/* skubiąc, krowa co kilka sekund robi krok do przodu */
const skub=(p,t,T)=>{const n=floor(t/6),f=kl((t%6)/1.1),m=(n+gl(f))*min(.09,.5/max(1,T/6));return{x:p.x+sin(p.k)*m,z:p.z+cos(p.k)*m,k:p.k+.10*sin(t*.09),v:f<1?.16:0}},rozped=(u,a=.12)=>(u<a?u*u/(2*a):u>1-a?1-a-(1-u)*(1-u)/(2*a):u-a/2)/(1-a);
const SOL={x:10.4,z:63.6,k:PI},WODA={x:15.9,z:55.9};
function dzienKrowy(i,dz){const o=[],T=PORY,H=s=>s/GODZ,op=.075,wy=T.wyj+(i?0:op),wr=T.wroc+(i?op:0),dw=dlug(WYJ[i]),dv=dlug(WEJ[i]),wyK=wy+H(dw.at(-1));o.push({a:0,b:wy,co:'stoi',p:ST[i]});o.push({a:wy,b:wyK,co:'idzie',l:WYJ[i],d:dw});
  let h=wyK,p={x:WYJ[i].at(-1)[0],z:WYJ[i].at(-1)[1],k:WYJ[i].at(-1)[2]},n=0,bylo=-1;const koniec=wr-.24;
  while(h<koniec-.3){let cel,co='pasie',ile=.42+los(dz,i,n)*.35;const pol=h>13.1&&h<15.2;
    if(n===3+floor(los(dz,i,'w')*2)||n===13){co=i?'pije':'lize';cel=i?{x:WODA.x-.25,z:WODA.z+1.42,k:PI}:{x:SOL.x+.95,z:SOL.z-.35,k:-PI/2-.35};ile=.22}
    else{let m=floor(los(dz,i,n,'m')*6);if(m===bylo)m=(m+1)%6;bylo=m;const q=POLE[i][m];cel={x:q[0]+(los(dz,i,n,'x')-.5)*.5,z:q[1]+(los(dz,i,n,'z')-.5)*.5};if(pol&&!o.some(s=>s.co==='lezy')){co='lezy';ile=1.4+los(dz,i,'l')*.5}}
    const dx=cel.x-p.x,dzz=cel.z-p.z,L=hypot(dx,dzz),kd=atan2(dx,dzz),idz=H(1.4+L/.55);if(h+idz>koniec)break;o.push({a:h,b:h+idz,co:'spacer',p,q:{x:cel.x,z:cel.z,k:cel.k??kd},kd,L});h+=idz;p={x:cel.x,z:cel.z,k:cel.k??kd};const b=min(koniec,h+ile);o.push({a:h,b,co,p,n});if(co==='pasie'){const T_=(b-h)*GODZ,e=skub(p,T_,T_);p={x:e.x,z:e.z,k:e.k}}h=b;n++}
  /* przed powrotem podchodzi do furtki */
  const s=WEJ[i][0],kd=atan2(s[0]-p.x,s[1]-p.z),L=hypot(s[0]-p.x,s[1]-p.z),a=max(h,wr-H(1.4+L/.55));if(h<a)o.push({a:h,b:a,co:'czeka',p,n});o.push({a,b:wr,co:'spacer',p,q:{x:s[0],z:s[1],k:s[2]},kd,L});const we=wr+H(dv.at(-1));o.push({a:wr,b:we,co:'idzie',l:WEJ[i],d:dv,wr:1});o.push({a:we,b:25,co:'stoi',p:ST[i]});return o}
const DNI={};
/* gdzie jest krowa o tej godzinie: miejsce, kierunek, prędkość i co robi */
function gdzie(i,dz,h){const kl_=i+':'+dz;let D=DNI[kl_];if(!D){for(const k in DNI)if(Math.abs(+k.split(':')[1]-dz)>1)delete DNI[k];D=DNI[kl_]=dzienKrowy(i,dz)}
  const s=D.find(s=>h>=s.a&&h<s.b)||D[0],t=(h-s.a)*GODZ;
  if(s.co==='idzie'){const n=s.d.length;let j=1;while(j<n-1&&t>s.d[j])j++;const u=kl((t-s.d[j-1])/(s.d[j]-s.d[j-1])),a=s.l[j-1],b=s.l[j],e=j===1&&!s.wr?gl(u):u;return{x:mix(a[0],b[0],e),z:mix(a[1],b[1],e),k:mix(a[2],b[2],gl(u)),v:hypot(b[0]-a[0],b[1]-a[1])/(s.d[j]-s.d[j-1])*(j===1&&!s.wr?-1:1),co:'idzie'}}
  if(s.co==='spacer'){const T=(s.b-s.a)*GODZ,obr=gl(t/1.4),u=kl((t-.9)/(T-1.6)),e=rozped(u),k1=s.p.k+kat(s.kd,s.p.k)*obr,k=k1+kat(s.q.k,k1)*gl((t-T+1.1)/1.1);return{x:mix(s.p.x,s.q.x,e),z:mix(s.p.z,s.q.z,e),k,v:u>0&&u<1?s.L/(T-1.6)*min(1,u*8+.1,(1-u)*8+.1):0,co:'idzie'}}
  if(s.co==='pasie')return{...skub(s.p,t,(s.b-s.a)*GODZ),co:'pasie',t};
  return{...s.p,v:0,co:s.co,t,T:(s.b-s.a)*GODZ}}
const POZN={stoi:['rumiar','przeżuwać'],czeka:['rumiar','przeżuwać'],pasie:['pastar','paść się'],pije:['beber','pić'],lize:['lamer','lizać'],lezy:['tumbarse','położyć się'],idzie:['caminar','iść, spacerować'],dojona:['ordeñar','doić']};
const ZDK={czeka:n=>[`${n} está rumiando en el prado.`,`${n} przeżuwa na łące.`],stoi:n=>[`${n} está rumiando en el establo.`,`${n} przeżuwa w oborze.`],pasie:n=>[`${n} está pastando en el prado.`,`${n} pasie się na łące.`],pije:n=>[`${n} está bebiendo agua.`,`${n} pije wodę.`],lize:n=>[`${n} está lamiendo la sal.`,`${n} liże sól.`],lezy:n=>[`${n} está tumbada en la hierba.`,`${n} leży na trawie.`],idzie:n=>[`${n} va andando muy despacio.`,`${n} idzie bardzo powoli.`]};

/* ---------- świnie: ryją, jedzą, tarzają się w błocie, nocą śpią w chatce ---------- */
const SWINIE=[{i:'Bellota',h:.98,nr:0},{i:'Trufa',h:.88,nr:1}];
const SW=[{co:'ryje',l:[[16.75,42.35,-.6],[17.0,42.2,-2.4]]},{co:'je',l:[[18.45,42.78,PI-.12],[19.15,42.78,PI+.12]]},{co:'bloto',l:[[17.55,43.45,1.9],[16.95,43.15,-1.2]]},{co:'ryje',l:[[19.45,43.35,1.1],[17.9,42.95,2.6]]}];
function celSwini(n,dz,h,karm){if(karm)return{co:'je',p:SW[1].l[n]};if(h<6.6||h>20.4)return{co:'spi',p:n?[19.42,44.86,PI+.12]:[18.60,44.86,PI-.08]};const T=.62,m=floor(h/T),r=los(dz,m,'s');/* w upale chętniej leżą w błocie */const a=h>12.5&&h<16.5&&r<.6?2:floor(r*4),b=(a+1+floor(los(dz,m,'t')*3))%4;const s=SW[n?b:a];return{co:s.co,p:s.l[n]}}
const ZDS={ryje:n=>[['hozar','ryć (ryjem w ziemi)'],[`${n} está hozando en la tierra.`,`${n} ryje w ziemi.`]],je:n=>[['comer','jeść'],[`${n} está comiendo.`,`${n} je.`]],bloto:n=>[["revolcarse","tarzać się"],[`${n} se está revolcando en el barro.`,`${n} tarza się w błocie.`]],spi:n=>[['dormir','spać'],[`${n} está durmiendo.`,`${n} śpi.`]],idzie:n=>[['trotar','truchtać'],[`${n} va trotando.`,`${n} truchta.`]]};
/* co świnie chętnie zjedzą z plecaka */
const DLA_SWIN=['calabacin','lechuga','zanahoria','maiz','calabaza','berenjena','boleto','niscalo','tomate','higo','trigo'];

export function stworzKrowy(G){
  const {npc,ja,P,kam,LUDZIE,zapisz,mow,rzuca,doSiebie,lubGo,poznaj,zrob,powiedz,DZ,kartka,figura,gosc,dar}=G,S=()=>G.S();let T=0,krw=[],swn=[],B=null,dzialaM=null;const _a=V(),_b=V(),_i=new THREE.Matrix4();
  const pora=(h=S().h)=>h>=PORY.r.od-.05&&h<PORY.wyj-.02?'r':h>=PORY.w.od-.05&&h<19.6?'w':null,znak=(p=pora())=>S().dz+(p||''),dj=()=>{const p=pora(),d=S().dj;return p&&d&&d.n===znak(p)?d:null},wydojona=i=>dj()?.k[i]!==undefined&&dj().k[i]!==null,siedzi=i=>{const t=dj()?.t?.[i];return t===undefined||t===null?null:t};
  const daleko=(x,z)=>hypot(x-ja.x,z-ja.z),slych=(n,g,x,z,o,R=14)=>{const d=daleko(x,z);if(d<R)graj(n,g*(1-d/R)**1.4,{...o,...(d>6?{lp:7000}:{})})};
  /* ---------- rzeczy, które się ruszają ---------- */
  function buduj(){
    const st=(i,f)=>{const s=SIAD[i],g=grupa(f);scena.add(g);return g};B={stol:[],kub:[],mleko:[],pian:[],str:[],lina:[],pos:[],poz:[0,0]};
    for(const i of [0,1]){const s=SIAD[i],t=st(i,()=>taburete(.30));t.position.set(s.x,PODL,s.z);B.stol.push(t);const k=st(i,()=>cubo(i?0xb9c2c6:0xc6ced2));B.kub.push(k);
      const ml=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.004,28),new THREE.MeshStandardMaterial({color:0xfdfaf0,roughness:.4,emissive:0xfff6e0,emissiveIntensity:.34}));scena.add(ml);B.mleko.push(ml);
      const p=grupa(()=>{const r=rng(5+i);daj('gladki',new THREE.SphereGeometry(1,24,8,0,6.2832,0,PI/2).scale(1,.20,1),0,0,0,0,0,0,0xfffdf6);for(let j=0;j<70;j++){const a=j*2.4,q=.96*Math.sqrt((j+.5)/70),b=.07+r()*.07;daj('gladki',new THREE.SphereGeometry(b,8,6).scale(1,.6,1),sin(a)*q,.20*Math.sqrt(max(0,1-q*q))-.01,cos(a)*q,0,0,0,0xfffdf6)}});p.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive=new THREE.Color(0xfff6e0);m.material.emissiveIntensity=.34;m.receiveShadow=false}});scena.add(p);B.pian.push(p);
      const l=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0034,1,6).translate(0,-.5,0),new THREE.MeshStandardMaterial({color:0xfdfaf2,roughness:.3}));m.visible=false;scena.add(m);return{m,t:0}});B.str.push(l);
      const li=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,1,7).translate(0,.5,0),new THREE.MeshStandardMaterial({color:0xb99a68,roughness:.9}));li.castShadow=true;scena.add(li);B.lina.push(li);B.poz[i]=0}
    /* furtka z desek na dwóch zawiasach */
    const g=B.fur=new THREE.Group();g.add(grupa(()=>{const L=LAKA.pol*2-.16;for(const y of [.32,.72,1.06])daj('drewno',decha(L,.11,.035),L/2+.04,y,0,0,0,0,0xa07c50);for(const x of [.07,L])daj('drewno',klocek(.08,1.02,.05),x,.69,0,0,0,0,0x84603c);daj('drewno',klocek(hypot(L-.1,.74),.075,.03),L/2+.04,.69,.012,0,0,atan2(.74,L-.1),0x94704a);for(const y of [.32,1.06])daj('zelazo',klocek(.20,.035,.05),.06,y,0,0,0,0,0x4a4640);daj('zelazo',walec(.012,.012,.16,8),L+.03,.74,.02,0,0,PI/2,0x5a544c)}));g.position.set(GX-LAKA.pol+.05,W.ziemia(GX,GZ),GZ);scena.add(g);
    B.furW={x1:GX-LAKA.pol,z1:GZ,x2:GX+LAKA.pol,z2:GZ,r:.08,y:W.ziemia(GX,GZ)};W.sciany.push(B.furW);B.furO=0;
    B.kanka=grupa(()=>lechera(0xb8bec4));scena.add(B.kanka);B.kanka.visible=false;
    for(const [i,D] of KROWY.entries()){const q=npc[D.id];krw.push(q);q.glx=0;q.gly=0;q.low=0;for(const e of [-1,1])przeszkody.push({zywy:1,get x(){return q.x+sin(q.k)*e*.42},get z(){return q.z+cos(q.k)*e*.42},get y(){return q.y},r:.40});const lz={get x(){return q.x},get z(){return q.z},get y(){return q.y},get r(){return q.co==='stoi'||q.co==='idzie'?0:.7}};LEZA.add(lz)}
    for(const D of SWINIE){const q=figura('cerdo',D.h);Object.assign(q,D,{jest:true,glx:0,gly:0,low:0,kol:0,v:0});const c=celSwini(D.nr,S().dz,S().h);q.x=c.p[0];q.z=c.p[1];q.k=c.p[2];q.y=W.ziemia(q.x,q.z);swn.push(q);przeszkody.push({zywy:1,get x(){return q.x},get z(){return q.z},get y(){return q.y},r:.30})}}
  /* ustawienie czworonoga: nogi na krzyż, leżenie z podwiniętymi nogami, głowa osobno */
  function poza(q,t,dt,noga=1){const m=q.b.m;m.visible=q.sl.visible=q.jest;if(!q.jest)return;const v=min(1,abs(q.v)/(.75*noga)),a=sin(q.krok)*.40*v,l=q.low,odd=1+sin(t*1.5+q.f)*.010;
    m.position.set(q.x,q.y+.01-l*q.h*.355+abs(sin(q.krok))*.012*v,q.z);m.rotation.set(0,q.k,sin(q.krok)*.014*v+(q.kol||0),'YXZ');m.scale.set(q.s*odd,q.s,q.s);
    q.b.ruch.set(mix(a,-1.40,l),mix(-a,-1.30,l),mix(-a,-1.46,l),mix(a,-1.36,l));q.b.glowa?.(q.gly,q.glx,1+.24*kl((q.glx-.7)/.6));q.sl.position.set(q.x,q.y+.03,q.z);q.sl.rotation.y=q.k}
  /* ---------- krowa w każdej klatce (woła gra.js zamiast zwykłego ruchu postaci) ---------- */
  function krowa(q,t,dt){if(!B)return false;const i=krw.indexOf(q);if(i<0)return false;const s=S(),g=gdzie(i,s.dz,s.h),px=q.co;q.x=g.x;q.z=g.z;q.k=g.k;q.v=g.v;q.co=g.co;q.y=W.grunt(g.x,g.z,W.ziemia(g.x,g.z)+.6);q.krok+=g.v*dt*3.1;
    const ch=sin(t*5.2+i*2),sk=los(floor(t/11+i*.5),i);let gx=0,gy=0,dol=0;const cisza=G.rozm?.('maria');void cisza;
    if(g.co==='pasie'){const w_=sk<.22;gx=w_?.05+.02*ch:1.28+.035*ch;gy=w_?.35*sin(t*.4+i):.24*sin(t*.55+i*2)}
    else if(g.co==='pije')gx=g.t>1.2&&g.t<g.T-1.4?.86+.03*ch:.2;else if(g.co==='lize'){gx=.12+.10*sin(t*2.6);gy=.05}
    else if(g.co==='lezy'){dol=gl(g.t/2.4)*gl((g.T-g.t)/2.2);gx=.04+.03*ch;gy=.3*sin(t*.13+i*3)}
    else if(g.co==='czeka'){gx=.05+.03*ch;gy=.3*sin(t*.2+i*3)}
    else if(g.co==='idzie'){gx=.16+.05*sin(q.krok*2);gy=.05*sin(q.krok)}
    else{/* w oborze: żłób, a czasem ogląda się na tego, kto doi */const noc=s.h<5.6||s.h>21.2;gx=noc?.34:sk<.35?.10+.03*ch:.66+.05*ch;gy=noc?.0:.12*sin(t*.3+i*2);const o=siedzi(i);if(q.zla>0||o!==null&&sk>.8){gx=.10;gy=(i?1:-1)*.85}}
    const e=lag(g.co==='idzie'?4:2.2,dt);q.glx+=(gx-q.glx)*e;q.gly+=(gy-q.gly)*e;q.low+=(dol-q.low)*lag(4,dt);if(q.zla>0)q.zla-=dt;q.kol=(q.zla>0?.035*sin(t*13)*min(1,q.zla):0);poza(q,t,dt);
    const D=KROWY[i];q.czyn=[wDojeniu(i)?POZN.dojona:POZN[g.co],wDojeniu(i)?[`${LUDZIE.maria.i} está ordeñando a ${D.i}.`,`${LUDZIE.maria.i} doi krowę ${D.i}.`]:ZDK[g.co](D.i)];
    /* dzwonek na szyi, gdy idzie albo skubie; kroki kopyt na kamieniach */
    if((q.dzw=(q.dzw||0)-dt)<0){q.dzw=g.co==='idzie'?.9+Math.random()*.8:g.co==='pasie'?4+Math.random()*7:14+Math.random()*20;slych('cencerro',g.co==='idzie'?.10:.055,q.x,q.z,{v:i?1.12:.92},34)}
    return true}
  const wDojeniu=i=>dzialaM&&dzialaM.i===i&&dzialaM.co==='doi';
  /* ---------- co teraz robi María ---------- */
  const zM={cicho:1,v:['ordeñar','doić'],zd:['María está ordeñando la vaca.','María doi krowę.'],k:[0,.55,.45],rz:{},r:t=>({poch:.20+.012*sin(t*1.6),skok:.13,obr:0,kol:.012*sin(t*3.1)})};
  const zL={cicho:1,v:['colar','cedzić, przecedzać'],zd:['María está colando la leche.','María cedzi mleko.'],k:[0,.70,.42],rz:{},r:t=>({poch:.12+.02*sin(t*.8)})};
  const zF={cicho:1,v:['abrir','otwierać'],zd:['María está abriendo la verja.','María otwiera furtkę.'],k:[0,.62,.40],rz:{},r:t=>({poch:.04,l:-1.0+.1*sin(t)})};
  const doL=doOb(3.16,-.25),FM={x:GX-1.55,z:GZ-.75,k:.55};
  function zadanie(h){const p=pora(h);if(p){const O=PORY[p],wolne=[0,1].filter(i=>!wydojona(i)&&siedzi(i)===null);if(h>=O.od&&h<O.do_+.35){if(wolne.length){/* połowa pory na krowę */const pol=(O.do_-O.od)/2,i=h<O.od+pol&&wolne.includes(0)?0:wolne.includes(1)?1:wolne[0];if(h<O.do_)return{co:'doi',i,p,...SIAD[i]}}if(siedzi(0)!==null||siedzi(1)!==null)return{co:'czeka',x:9.7,z:42.8,k:PI/2};}
      if(h>=O.do_&&h<O.leje||h>=O.od&&h<O.leje&&!wolne.length)return{co:'leje',p,x:doL[0],z:doL[1],k:-PI/2}}
    if(h>=PORY.r.leje&&h<PORY.wyj+.34||h>=PORY.wroc-.10&&h<PORY.wroc+.26)return{co:'furtka',...FM};return null}
  function plan(id,C){if(id!=='maria'||C.proba)return null;const c=G.pranie?.(id);if(c)return null;const z=zadanie(C.h);if(!z)return null;const {x,z:zz,k}=z;return{x,z:zz,k,pilne:1,dokl:1,v:1.75,...(z.co==='doi'?{zaj:zM}:z.co==='leje'?{zaj:zL}:z.co==='furtka'&&abs(furtka(C.h)-.5)<.49?{zaj:zF}:{})}}
  /* furtka: otwarta, kiedy krowy przechodzą, albo gdy otworzył ją ktoś z nas */
  const furtka=h=>S().fur?1:max(gl((h-PORY.wyj+.02)/.025)*(1-gl((h-PORY.wyj-.375)/.03)),gl((h-PORY.wroc+.02)/.025)*(1-gl((h-PORY.wroc-.20)/.03)));
  /* ---------- przebieg ---------- */
  const poziom=[0,0],piana=[0,0];let poraB=null,zamyka=0;
  function tyk(dt){T+=dt;if(!S())return;if(!B){if(!npc[KROWY[1].id])return;buduj()}const s=S(),h=s.h,m=npc.maria,p=pora(),z=zadanie(h),jest=m&&m.jest&&!m.iz&&!m.wDomu;
    const zn=p?znak(p):null;if(zn!==poraB){poraB=zn;poziom[0]=poziom[1]=piana[0]=piana[1]=0;/* kto wchodzi w środku pory, zastaje to, co już zrobione */if(p){const O=PORY[p],pol=(O.do_-O.od)/2;for(const i of [0,1])if(!wydojona(i))poziom[i]=kl((h-O.od-i*pol)/pol);else poziom[i]=1}}
    dzialaM=null;if(jest&&z&&(m.zaj===zM||m.zaj===zL)&&(m.zajS||0)>.5&&!(m.przerwa>0))dzialaM=z;
    if(dzialaM?.co==='doi'){const i=dzialaM.i,O=PORY[p],pol=(O.do_-O.od)/2*GODZ,g=T*2.3;poziom[i]=min(1,poziom[i]+dt/pol*1.08);piana[i]=min(1,poziom[i]*1.2);const j=floor(g/PI)%2;if(j!==B.mj){B.mj=j;strumien(i,j);slych('leje',.07,m.x,m.z,{v:1.5+Math.random()*.2,dl:.22})}}
    const wid=daleko(OB.x,OB.z)<60&&!ja.jask;
    for(const i of [0,1]){const doi=!!p&&(poziom[i]>0&&(z?.co==='doi'&&z.i===i||siedzi(i)!==null)||z?.co==='doi'&&z.i===i),o=ja.ord?.i===i,cel=doi||o?1:0;B.poz[i]+=(cel-B.poz[i])*lag(5,dt);const u=B.poz[i],W_=WYM[i],S_=SIAD[i],bz=mix(S_.z+(i?-.12:.12),W_.z+(i?-.015:.015),u),bx=mix(S_.x-.36,W_.x+.035,u);const K=B.kub[i];K.visible=B.stol[i].visible=wid&&!(z?.co==='leje'&&B.niesie===i);K.position.set(bx+(o&&ja.ord.zla>0?.012*sin(T*31):0),PODL+(p&&u>.02&&u<.98?.05*sin(u*PI):0),bz);
      const l=p&&h<PORY[p].do_+.06&&poziom[i]>.02?poziom[i]:0,ml=B.mleko[i],pi=B.pian[i],y=.018+.165*l,R=.092+(y/.215)*.028;ml.visible=K.visible&&l>0;pi.visible=ml.visible&&piana[i]>.06;ml.scale.set(R,1,R);ml.position.set(K.position.x,K.position.y+y,K.position.z);pi.position.copy(ml.position);pi.scale.set(R*.95,R*(.25+.55*piana[i]),R*.95);
      for(const [j,q] of B.str[i].entries()){if(q.t>0){q.t-=dt;const c=cyc(i,j);q.m.visible=wid&&q.t>0;q.m.position.copy(c);q.m.scale.set(1,max(.02,c.y-ml.position.y),1);q.m.rotation.set(0,0,0)}else q.m.visible=false}
      /* sznur od kółka przy żłobie do obroży, gdy krowa stoi na noc */
      const q=krw[i],li=B.lina[i],uw=q.co==='stoi'&&(h>18.4||h<PORY.wyj-.1);li.visible=wid&&uw;if(uw&&wid){const [rx]=doOb(-OB.A+.795,0);_a.set(rx,OB.y+.50,ST[i].z);_b.set(0,.565,.42).applyAxisAngle(OSX,q.glx*.55);_b.z=.30+_b.z*.45;_b.multiplyScalar(q.h);const c=cos(q.k),n=sin(q.k);_b.set(q.x+n*_b.z+c*_b.x,q.y+_b.y,q.z+c*_b.z-n*_b.x);li.position.copy(_a);const d=_b.sub(_a),L=d.length();li.scale.set(1,L,1);li.quaternion.setFromUnitVectors(OSY,d.divideScalar(L))}}
    /* kanka, do której María przelewa przez cedzak */
    const f=furtka(h);B.furO+=(f-B.furO)*lag(3.2,dt);B.fur.visible=daleko(GX,GZ)<80&&!ja.jask;B.fur.rotation.y=B.furO*1.72;B.furW.r=B.furO>.5?-9:.08;if((f>.5)!==!!B.furD){B.furD=f>.5;if(B.furD0)slych('zawias',.12,GX,GZ,{v:.8},18);B.furD0=1}
    if(s.fur&&!gosc()){const ktos=G.ludzie().some(o=>hypot(o.x-GX,o.z-GZ)<2.6);zamyka=ktos?0:zamyka+dt;if(zamyka>9){zamyka=0;s.fur=0;G.rozglos()}}
    swinie(dt);gracz(dt)}
  const OSX=V(1,0,0),OSY=V(0,1,0);
  /* koniec strzyka: j 0 tylny (lewa łapa), 1 przedni (prawa) – patrząc od strony siedzącego; na odwrót po drugiej stronie */
  const cyc=(i,j)=>{const W_=WYM[i],lewa=i?1:-1,s=(j?-1:1)*lewa;return _a.clone().set(W_.x+s*.055+.0,W_.y,W_.z+(i?-.045:.045))};
  function strumien(i,j){const q=B.str[i][j];q.t=.20}
  function swinie(dt){const s=S(),kar=s.swi&&s.swi.dz===s.dz&&s.h>=s.swi.h&&s.h<s.swi.h+.42;for(const q of swn){q.jest=daleko(q.x,q.z)<70&&!ja.jask;const c=celSwini(q.nr,s.dz,s.h,kar),[x,z,k]=c.p,dx=x-q.x,dz=z-q.z,d=hypot(dx,dz);if(!q.jest){q.b.m.visible=q.sl.visible=false;q.x=x;q.z=z;q.k=k;q.v=0;q.co=c.co;continue}
      let v=0;if(d>.10){const kd=atan2(dx,dz),r=kat(kd,q.k);q.k+=r*lag(4,dt);v=min(kar?1.5:.62,d*1.6+.12)*max(0,cos(r));q.x+=sin(q.k)*v*dt;q.z+=cos(q.k)*v*dt;q.co='idzie';}else{q.k+=kat(k,q.k)*lag(3,dt);q.co=c.co}
      /* nie wchodzą w siebie: odstęp mierzony wzdłuż całych grzbietów, a leżącą obchodzi się bokiem */const o=swn[1-q.nr];let l=9,a=0,b=0;for(const e of [-.38,0,.45])for(const f of [-.38,0,.45]){const x1=q.x+sin(q.k)*e-o.x-sin(o.k)*f,z1=q.z+cos(q.k)*e-o.z-cos(o.k)*f,m=hypot(x1,z1);if(m<l){l=m;a=x1;b=z1}}q.stal=l<.60;if(q.stal&&(v>0||q.nr)){const u=(.60-l)*lag(9,dt)/(l||.01),bk=(sin(q.k)*b-cos(q.k)*a)>0?1:-1;q.x+=a*u-(v>0?cos(q.k)*bk*.35*dt:0);q.z+=b*u+(v>0?sin(q.k)*bk*.35*dt:0);q.x=min(CHLEW.x+CHLEW.a-.35,max(CHLEW.x-CHLEW.a+.35,q.x));q.z=min(CHLEW.z+CHLEW.b-.3,max(CHLEW.z-CHLEW.b+.35,q.z))}
      q.v+=(v-q.v)*lag(8,dt);q.krok+=q.v*dt*7.5;q.y=W.ziemia(q.x,q.z);const t=T,co=q.co,lezy=co==='bloto'||co==='spi'?1:0;q.low+=(lezy-q.low)*lag(2.4,dt);const gx=co==='ryje'?.92+.16*sin(t*3.4+q.f):co==='je'?.62+.10*sin(t*6.3+q.f):co==='idzie'?.16+.05*sin(q.krok):.12;q.glx+=(gx-q.glx)*lag(4,dt);q.gly+=((co==='ryje'?.32*sin(t*1.1+q.f):.05)-q.gly)*lag(3,dt);q.kol=co==='bloto'?.30*sin(t*.9+q.f)*q.low:0;poza(q,t,dt,.9);const n=ZDS[co](q.i);q.czyn=n;
      if((q.gl=(q.gl??3)-dt)<0){q.gl=(co==='je'?1.6:6)+Math.random()*(co==='spi'?30:9);slych('swinia',(co==='je'?.13:.09)*(co==='spi'?.4:1),q.x,q.z,{v:q.nr?1.12:.95},22)}}}
  /* ---------- gracz doi ---------- */
  const SK=(j,o)=>.055*gl(o.pul[j]/.16)*gl((.34-o.pul[j])/.2);
  function usiadz(i){ja.idzie=null;ja.ord={i,t:0,n:-9,zla:0,ner:0,pul:[9,9],ost:1,ile:0};zrob('dj',{s:1,i});DZ.wez();if(P.ord<2)kartka('Toca con ritmo: una mano y luego la otra.')}
  function wstan(cicho){if(!ja.ord)return;const o=ja.ord;ja.ord=null;const s=SIAD[o.i];ja.x=s.x-.55;ja.z=s.z+(o.i?-.05:.05);zrob('dj',{s:0,i:o.i});if(!cicho&&poziom[o.i]<1)doSiebie('Todavía queda leche.')}
  function sciska(){const o=ja.ord;if(!o||o.t<.7||o.zla>0||o.kon)return;const j=1-o.ost,d=T-o.n;o.ost=j;o.n=T;o.pul[j]=0;strumien(o.i,j);graj('leje',.12,{v:1.5+Math.random()*.25,dl:.24});if(poziom[o.i]<.12)graj('naczynie',.03,{v:1.7,dl:.12});
    if(d<.30){o.ner+=.24;if(o.ner>1){o.ner=0;o.zla=2.2;krw[o.i].zla=1.6;poziom[o.i]=max(0,poziom[o.i]-.10);graj('krowa',.16,{v:1.1,dl:1.5});doSiebie('Despacio. No es un tambor.');poznaj('despacio','powoli',null,true);return}}else o.ner=max(0,o.ner-.30);
    o.ile++;poziom[o.i]=min(1,poziom[o.i]+(d<.30?.018:d<1.4?.040:.028));piana[o.i]=min(1,piana[o.i]+(d<1.1?.05:.015));if(o.ile===6)poznaj('la espuma','piana',null,true);if(poziom[o.i]>=1){o.kon=.9}}
  function gracz(dt){const o=ja.ord;if(!o)return;o.t+=dt;if(o.zla>0)o.zla-=dt;for(const j of [0,1])o.pul[j]+=dt;const p=pora();if(!p||ja.ap||ja.lezy||ja.jask||krw[o.i].co!=='stoi')return wstan(1);
    if(o.kon&&(o.kon-=dt)<=0){const i=o.i;wstan(1);zrob('dj',{i});const pierw=!P.ord||P.ord<2;P.ord=2;zapisz();poznaj('ordeñar','doić',null,true);const m=npc.maria;if(m?.jest&&daleko(m.x,m.z)<12)setTimeout(()=>rzuca('maria',...(pierw?['¡Muy bien! La primera jarra siempre es para quien ordeña.','Bardzo dobrze! Pierwszy dzbanek jest zawsze dla tego, kto doi.']:los(S().dz,i,'d')<.5?['Lucera no se deja con cualquiera. Contigo, sí.','Lucera nie każdemu na to pozwala. Tobie tak.']:['Qué espuma. Eso es buena mano.','Ale piana. To znaczy: dobra ręka.']),true),900);else doSiebie('Está tibia. Y huele a hierba.')}}
  /* siedzenie: każdy ruch podnosi (woła idz w gra.js, tak jak ławkę) */
  function naStolku(dt,l){const o=ja.ord;if(!o)return false;if(l>.35&&o.t>.5){wstan();return false}const s=SIAD[o.i],e=lag(6,dt);ja.x+=(s.x-ja.x)*e;ja.z+=(s.z-ja.z)*e;ja.vx=ja.vz=0;if(o.t<1.1){ja.k+=kat(s.k,ja.k)*e;ja.g+=(-.62-ja.g)*e}ja.oczy+=(.90-ja.oczy)*e;return true}
  function dlonie(){const o=ja.ord;if(!o||o.t<.25)return null;const u=gl((o.t-.25)/.5),c=[0,1].map(j=>{const q=cyc(o.i,j);q.y+=.035-SK(j,o);q.z+=o.i?-.022:.022;return q}),s=SIAD[o.i];for(const j of [0,1])if(u<1)c[j].lerp(_b.set(s.x+(c[j].x-s.x)*2.2,PODL+.40,s.z+(o.i?.24:-.24)),1-u);return{p:c,k:s.k,ch:'para'}}
  /* dłonie Maríi i innych osób przy wymieniu, wołane po ustawieniu postaci */
  function trzymaDlon(q,j,p,sila=1){const C=q.b.chw[j];_b.copy(p).applyMatrix4(_i);if(C.w<.05)C.p.copy(_b);else C.p.lerp(_b,.6);C.w=max(C.w,sila)}
  function lapy(dt){if(!B)return;const m=npc.maria;if(m?.jest&&m.b&&(m.zaj===zM||m.zaj===zL)&&m.zajS>.05){const z=zadanie(S().h);if(m.zaj===zM&&z?.co==='doi'){const s=m.zajS;m.b.ruch.x=mix(m.b.ruch.x,-1.30,s);m.b.ruch.y=mix(m.b.ruch.y,-1.30,s);m.b.m.updateMatrixWorld();_i.copy(m.b.m.matrixWorld).invert();const g=T*2.3;for(const j of [0,1]){const c=cyc(z.i,j),f=(floor(g/PI)%2===j)&&dzialaM?sin(g%PI):0;c.y+=.035-.05*f;trzymaDlon(m,j,c,s)}}
        else if(m.zaj===zL){/* wiadro przechyla się nad cedzakiem */m.b.m.updateMatrixWorld();_i.copy(m.b.m.matrixWorld).invert();const O=pora();B.lT=(B.lT||0)+dt;const u=B.lT,[cx,cz]=doOb(OB.A-OB.T/2-.30-.06,-.25),i=u%9<4.5?0:1,f=(u%4.5)/4.5,pod=gl(f/.22)*(1-gl((f-.82)/.18)),K=B.kub[i],prz=1.35*gl((f-.24)/.2)*(1-gl((f-.7)/.12));B.niesie=-1;void O;K.visible=true;K.position.set(cx+.20*(1-0)+.05,PODL+.40+.72*pod,cz-.02+i*.04);K.rotation.set(0,0,prz);B.lej=prz>.7?1:0;const L=B.lejS??=(()=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(.010,.016,1,8).translate(0,-.5,0),new THREE.MeshStandardMaterial({color:0xfdfaf2,roughness:.3}));scena.add(q);return q})();L.visible=B.lej>0;L.position.set(K.position.x-.21,K.position.y+.13,K.position.z);L.scale.set(1,.12,1);if(B.lej&&!B.lej0)slych('leje',.10,m.x,m.z,{dl:1.4});B.lej0=B.lej;for(const j of [0,1]){_a.set(K.position.x+.03,K.position.y+.11,K.position.z+(j?-.125:.125));trzymaDlon(m,j,_a,m.zajS)}}}
    if(!(m?.zaj===zL&&m.jest&&m.zajS>.05)){if(B.lejS)B.lejS.visible=false;for(const K of B.kub)K.rotation.set(0,0,0);B.lT=0}
    for(const i of [0,1]){const o=siedzi(i);if(o===null||o===G.moj())continue;const q=G.osoba(o);if(!q?.b||q.jest===false)continue;q.b.ruch.x=q.b.ruch.y=-1.30;q.b.m.position.y+=.13;q.b.m.updateMatrixWorld();_i.copy(q.b.m.matrixWorld).invert();const g=T*2.6;for(const j of [0,1]){const c=cyc(i,j);c.y+=.035-.05*max(0,sin(g+j*PI));trzymaDlon(q,j,c)}}}
  /* ---------- zasady (liczy gospodarz) ---------- */
  function regula(kto,co,d){const s=S();if(co==='fur'){s.fur=d.o?1:0;return true}
    if(co==='swi'){if(s.swi&&s.swi.dz===s.dz&&s.h<s.swi.h+.3)return false;s.swi={dz:s.dz,h:+s.h.toFixed(3)};return true}
    const p=pora(),i=d.i;if(i!==0&&i!==1||!p&&d.s!==0)return false;let D=s.dj;if(p&&(!D||D.n!==znak(p)))D=s.dj={n:znak(p),k:[null,null],t:[null,null]};if(!D)return false;
    if(d.s===1){if(D.k[i]!==null||D.t[i]!==null&&D.t[i]!==kto)return false;D.t[i]=kto;return true}if(d.s===0){if(D.t[i]===kto)D.t[i]=null;return true}
    if(D.k[i]!==null)return false;D.k[i]=kto;D.t[i]=null;dar(kto,{leche:1});return true}
  function odeszla(i){const D=S().dj;if(D)for(const j of [0,1])if(D.t[j]===i)D.t[j]=null}
  /* ---------- klikanie ---------- */
  function sprobuj(i){const m=npc.maria,tu_=m?.jest&&daleko(m.x,m.z)<9;poznaj('la ubre','wymię',null,true);
    if(wydojona(i)||poziom[i]>=1)return doSiebie('Ya está ordeñada.');if(wDojeniu(i))return doSiebie('Con esta está María.');if(siedzi(i)!==null&&siedzi(i)!==G.moj())return doSiebie('Ese taburete está ocupado.');
    if(!P.ord){if(tu_)return rzuca('maria','Espera, así no. Si quieres, te enseño.','Zaczekaj, nie tak. Jeśli chcesz, pokażę ci.',true);return doSiebie('No sé cómo se hace. Que me enseñe María.')}usiadz(i)}
  const maDlaSwin=()=>DLA_SWIN.find(i=>P.plecak[i]>0);
  function oferty(daje,patrzy,of,wn){if(!B||ja.jask)return;if(ja.ord){return}const s=S();
    if(daleko(OB.x,OB.z)<9){const p=pora();for(const i of [0,1]){const q=krw[i];if(q.co!=='stoi')continue;const u=WYM[i];daje(patrzy(u.x,u.y+.10,u.z,2.3,.22,[.20,.14,.20])*1.35,()=>p?of('la ubre','wymię',P.ord&&!wydojona(i)&&!wDojeniu(i)?'Ordeña':'Mira',()=>sprobuj(i)):of('la ubre','wymię','Mira',()=>{poznaj('la ubre','wymię',null,true);doSiebie(s.h<12?'Ahora no. Vuelve por la tarde.':'Ahora no toca ordeñar.')}));
        if(p)daje(patrzy(SIAD[i].x,PODL+.30,SIAD[i].z,2.3,.2,[.18,.16,.18])*1.1,()=>of('el taburete','taboret',P.ord&&!wydojona(i)&&!wDojeniu(i)?'Siéntate':'Mira',()=>{poznaj('el taburete','taboret',null,true);sprobuj(i)}))}}
    if(daleko(GX,GZ)<5)daje(patrzy(GX,B.furW.y+.7,GZ,2.8,.5,[LAKA.pol,.5,.3])*.95,()=>of('la verja','furtka',s.fur||furtka(s.h)>.5?'Ciérrala':'Ábrela',()=>{poznaj('la verja','furtka',null,true);if(!s.fur&&furtka(s.h)>.5)return doSiebie('Mejor espero a que pasen las vacas.');zrob('fur',{o:s.fur?0:1})}));
    if(daleko(CHLEW.x,CHLEW.z)<6)for(const q of swn){const j=maDlaSwin(),R=j&&G.rzecz(j);daje(patrzy(q.x,q.y+.35,q.z,3.4,.36,[.32,.28,.45]),()=>of('el cerdo','świnia',j?`Dale ${R[0].replace(/^el /,'un ').replace(/^la /,'una ')}`:'Mira',()=>{poznaj('el cerdo','świnia',null,true);if(!j)return doSiebie(q.co==='bloto'?`${q.i} es feliz en el barro.`:q.co==='spi'?`${q.i} ronca.`:`Esta es ${q.i}. Siempre tiene hambre.`);P.plecak[j]--;if(!P.plecak[j])delete P.plecak[j];zapisz();DZ.wez();zrob('swi',{});graj('swinia',.20,{v:1.05});doSiebie(['Ni las gracias. Pero mueve el rabo.','Dos bocados y ya no queda nada.','Comen con la boca abierta. Nadie las ha educado.'][floor(Math.random()*3)])}))}}
  /* rozmowa: María uczy doić */
  function opcje(id){if(id!=='maria')return[];const h=S().h,p=pora(),o=[];
    if(!P.ord)o.push({es:'¿Me enseñas a ordeñar?',pl:'Nauczysz mnie doić?',f(){if(p&&daleko(OB.x,OB.z)<8){P.ord=1;zapisz();lubGo('maria',.5);mow('maria','Siéntate en el taburete y apoya la frente en la vaca. Una mano, luego la otra. Sin prisa: ella nota si tienes prisa.','Usiądź na stołku i oprzyj czoło o krowę. Jedna ręka, potem druga. Bez pośpiechu: ona czuje, kiedy się spieszysz.')}else mow('maria','Claro. Ven al establo cuando las vacas vuelvan del prado, a las seis de la tarde. Ellas no llegan nunca tarde.','Jasne. Przyjdź do obory, kiedy krowy wrócą z łąki, o szóstej po południu. One nigdy się nie spóźniają.')}});
    o.push({es:'¿Cómo están las vacas?',pl:'Jak się mają krowy?',f(){const a=gdzie(0,S().dz,h).co;mow('maria',...(p?['Lucera, tranquila. Morena, con ganas de dar una patada. Lo normal.','Lucera spokojna. Morena ma ochotę kopnąć. Jak zwykle.']:a==='lezy'?['Tumbadas. Cuando se tumban las dos, no espero nada bueno del cielo.','Leżą. Kiedy kładą się obie, nie spodziewam się po niebie niczego dobrego.']:h>PORY.wyj&&h<PORY.wroc?['En el prado, detrás del establo. Lucera manda y Morena finge que no se entera.','Na łące, za oborą. Lucera rządzi, a Morena udaje, że nic o tym nie wie.']:['Durmiendo de pie, o casi. Mañana, a las seis, otra vez.','Śpią na stojąco, albo prawie. Jutro o szóstej od nowa.']))}});return o}
  /* ---------- co widać na zdjęciach ---------- */
  function cele(){if(!B)return[];const l=[],e=(es,pl,x,y,z,r,o)=>{const p=V(x,y,z);l.push({es,pl,p,q:p,r,...o})},w_=(q,a,b,c)=>[q.x+sin(q.k)*c+cos(q.k)*a,q.y+b,q.z+cos(q.k)*c-sin(q.k)*a];
    for(const [i,q] of krw.entries()){if(!q.jest||daleko(q.x,q.z)>90)continue;e('la vaca','krowa',...w_(q,0,q.h*(.62-.33*q.low),0),q.h*.55,{zyje:1,dal:90});if(q.low<.3&&daleko(q.x,q.z)<16){e('la ubre','wymię',...w_(q,0,q.h*.38,-q.h*.28),.16,{zyje:1,dal:12});e('el rabo','ogon',...w_(q,0,q.h*.5,-q.h*.63),.18,{zyje:1,dal:14})}}
    for(const q of swn)if(q.jest){e('el cerdo','świnia',q.x,q.y+q.h*(.42-.3*q.low),q.z,.42,{zyje:1,dal:45});if(daleko(q.x,q.z)<9)e('el hocico','ryj, pysk',...w_(q,0,q.h*.36*(1-.6*q.glx)-.02,q.h*.58),.10,{zyje:1,dal:8})}
    if(daleko(OB.x,OB.z)<14)for(const i of [0,1]){const K=B.kub[i],t=B.stol[i];e('el cubo','wiadro',K.position.x,K.position.y+.12,K.position.z,.14,{dal:12});e('el taburete','taboret',t.position.x,t.position.y+.28,t.position.z,.17,{dal:12});if(B.mleko[i].visible)e('la leche','mleko',B.mleko[i].position.x,B.mleko[i].position.y+.02,B.mleko[i].position.z,.09,{dal:7})}
    if(daleko(GX,GZ)<30)e('la verja','furtka',GX+(B.furO>.5?-.9:0),B.furW.y+.7,GZ+(B.furO>.5?-.5:0),.5,{dal:28});
    return l}
  const czynnosci=()=>swn.filter(q=>q.jest&&q.czyn).map(q=>({es:q.czyn[0][0],pl:q.czyn[0][1],zd:q.czyn[1],p:V(q.x,q.y+q.h*.35,q.z),r:.2,zyje:1,czyn:1}));
  return{tyk,krowa,plan,pranie:id=>!!G.pranie?.(id),lapy,dlonie,klik(){if(!ja.ord)return false;sciska();return true},siedzi:naStolku,wstan,regula,odeszla,oferty,opcje,cele,czynnosci,obrazek:()=>({...B,krw,swn,poziom,dzialaM}),gdzie,zadanie,usiadz}}
/* wszystkie krowy trzeba stworzyć razem z resztą zwierząt (mieszkancy w gra.js) */
export const KROWY_START=dz=>KROWY.map((q,i)=>({...q,...gdzie(i,dz,9)}));
export const SLOWA_KROW=()=>[...Object.values(POZN),['hozar','ryć (ryjem w ziemi)'],["revolcarse","tarzać się"],['trotar','truchtać'],['colar','cedzić, przecedzać'],['la vaca','krowa'],['el rabo','ogon'],['el cerdo','świnia'],['el hocico','ryj, pysk'],['la ubre','wymię'],['el cubo','wiadro'],['el taburete','taboret'],['la espuma','piana'],['la verja','furtka'],['despacio','powoli']];
