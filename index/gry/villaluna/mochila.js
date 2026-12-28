/* Plecak. Każda osoba grająca nosi go na plecach: płócienny, ze skórzanym dnem, dwiema klamrami i zwiniętym na wierzchu kocem z gałganków (jarapą).
   Siekiera, kilof, motyka, łopata, wędka i konewka wiszą przy nim w pętlach, a to, czego się używa, jest w łapie. Paski leżą na prawdziwej bryle
   zwierzęcia, więc pasują na każde ciało i ubranie. Przy siadaniu i na noc plecak staje na ziemi obok.
   Z koła ekwipunku zdejmuje się go z pleców: koc rozkłada się na ziemi, a na nim leży wszystko, co jest w środku (bryły: bultos.js). */
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import * as W from './swiat.js';
import {RZECZY,NARZEDZIA} from './dane.js';
import {rzecz} from './rece.js';
import {kij} from './obejscia.js';
import {bulto,ILE,ROZM as ROZMI} from './bultos.js';
import {tom,KSIAZKI} from './ksiazki.js';import {HISTORIE} from './historie-dane.js';
/* książki, których nikt jeszcze nie wstawił na półkę: „@3” to trzecia historyjka, „@rosa” zeszyt Rosy */
const ksiazka=i=>i[0]!=='@'?null:+i.slice(1)?HISTORIE[+i.slice(1)-1]:KSIAZKI[i.slice(1)],ROZM=new Proxy(ROZMI,{get:(o,i)=>typeof i==='string'&&i[0]==='@'?[.13,1,1.2,0]:o[i]}),bryla=(i,n,p)=>{const k=ksiazka(i);if(!k)return bulto(i,n,p);const g=new THREE.Group();g.add(tom(k.k,.80,+i.slice(1)||0,k.t[0],+i.slice(1)>0));return g};
const {THREE,V,daj,grupa,klocek,walec,macierz,w,scena,cele,mix,kl,gl}=X,{sin,cos,PI,abs,min,max,hypot,sign,pow,floor,ceil,sqrt,atan2}=Math;
const SKORA=0x6e4526,SKORA2=0x54331c,MOSIADZ=0xc09a4e,PLOTNO=0x74774f,PASY=[0xe9dfc6,0xa63c2c,0xe9dfc6,0x2f5f84,0xd39c38,0xe9dfc6,0x4d7448,0xa63c2c,0xe9dfc6,0x2f5f84,0xe9dfc6];
const WATEK=[0xcdb68c,0x9c3a2a,0xb9a076,0x2c5674,0xc08a34,0xd6c49c,0x4a6844,0x7a4438,0xa89066,0x6a7f8c,0xbf6a3a];
const SZ=.250,WY=.270,GL=.130;   // szerokość, wysokość i głębokość worka; jednostka: wysokość postaci
/* ---------- bryły ---------- */
/* płócienny worek: dno w y = 0, plecy płasko na z = 0, brzuch w stronę −z */
function worek(a,h,d,gora=.94,fala=1){const N=44,M=18,p=[],u=[],ix=[],e=.58;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const t=(1-cos(PI*j/M))/2,k=i/N*2*PI,c=cos(k),s=sin(k),pr=pow(max(0,1-pow(abs(2*t-1),6)),.36)*mix(1,gora,t),x=sign(c)*pow(abs(c),e)*a/2*pr,g=sign(s)*pow(abs(s),e)*d/2*pr,f=fala*(.0035*sin(t*17+k*2)+.0022*sin(t*31-k*5)*sin(k*3))*pr;
    p.push(x*(1+f*6),h*t+f*.6,min(-.001,-d/2+g*(1+f*8)));u.push(i/N*2,t)}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const q=j*(N+1)+i,r=q+N+1;ix.push(q,r,q+1,r,r+1,q+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
/* pasek albo klapa: płaska wstęga o grubości th; f(s) → {p: punkt, n: na zewnątrz, b: wszerz, h: pół szerokości}, sag: o ile brzegi opadają */
function wstega(N,M,th,f,sag=()=>0){const p=[],u=[],ix=[],R=2*(M+1);for(let i=0;i<=N;i++){const s=i/N,q=f(s),g=i===0||i===N?.15:1;for(let j=0;j<R;j++){const gora=j<=M,t=(gora?j:R-1-j)/M*2-1,o=(gora?th*g:0)-sag(t,s);p.push(q.p.x+q.b.x*t*q.h+q.n.x*o,q.p.y+q.b.y*t*q.h+q.n.y*o,q.p.z+q.b.z*t*q.h+q.n.z*o);u.push(t*.5,s*3)}}
  for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*R+j,b=i*R+(j+1)%R;ix.push(a,b,a+R,b,b+R,a+R)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
/* ta sama wstęga po krzywej, z podanym kierunkiem „wszerz” */
const poKrzywej=(pk,b,h,th,N=22,M=4,od=0,sag)=>{const c=new THREE.CatmullRomCurve3(pk.map(q=>V(...q))),B=V(...b);return wstega(N,M,th,s=>{const p=c.getPoint(s),t=c.getTangent(s),n=V().crossVectors(B,t).normalize();return{p:p.addScaledVector(n,od),n,b:B,h:typeof h==='function'?h(s):h}},sag)};
const klamra=(x,y,z,rx=0,s=1)=>{daj('metal',new THREE.TorusGeometry(.0125*s,.0021*s,5,4).rotateZ(PI/4),x,y,z,0,rx,0,MOSIADZ);daj('metal',klocek(.0024*s,.018*s,.0024*s),x,y,z-.001,0,rx,0,MOSIADZ)};
/* klapa zawieszona na tylnej krawędzi; zawias w środku układu */
const LUK=[[0,-.006,0],[0,.024,-GL*.26],[0,.028,-GL*.72],[0,-.012,-GL*1.08],[0,-.075,-GL*1.17],[0,-.132,-GL*1.13]];
const szwy=(a,h,z,n,k)=>{for(let i=0;i<n;i++)daj('kolor',klocek(a/n*.55,.0016,.0012),-a/2+a*(i+.5)/n,h,z,0,0,0,k)};
function cialo(kol){const c=new THREE.Color(kol),j=q=>c.clone().multiplyScalar(q);
  daj('kolor',worek(SZ,WY,GL),0,0,0,0,0,0,c);w(new THREE.Matrix4().makeScale(1.025,1,1.03),()=>daj('gladki',worek(SZ,WY*.24,GL,1,.5),0,-.003,.002,0,0,0,SKORA));
  /* otwór ściągany sznurkiem, widać go pod odchyloną klapą */daj('kolor',new THREE.CircleGeometry(.5,30).rotateX(-PI/2).scale(SZ*.78,1,GL*.66),0,WY+.0045,-GL*.5,0,0,0,0x17120d);daj('kolor',new THREE.TorusGeometry(.5,.045,7,34).rotateX(PI/2).scale(SZ*.81,.20,GL*.71),0,WY+.002,-GL*.5,0,0,0,j(1.18));
  /* przednia kieszeń z własną klapką */w(macierz(0,WY*.055,-GL*.90),()=>{daj('kolor',worek(SZ*.62,WY*.42,GL*.36,.96,.7),0,0,0,0,0,0,j(.93))});daj('gladki',poKrzywej([[0,WY*.46,-GL*.93],[0,WY*.485,-GL*1.12],[0,WY*.44,-GL*1.31],[0,WY*.34,-GL*1.33]],[1,0,0],s=>SZ*.315*(1-.22*gl(.7,1,s)),.004,14,6,.002,(t,s)=>.010*pow(abs(t),4)),0,0,0,0,0,0,SKORA);klamra(0,WY*.335,-GL*1.365,.05,.85);
  /* boczne kieszenie */for(const e of [-1,1])w(macierz(e*SZ*.475,WY*.05,-GL*.5,-e*PI/2),()=>{daj('kolor',worek(GL*.72,WY*.44,.030,.98,.6),0,0,0,0,0,0,j(.90));daj('gladki',poKrzywej([[0,WY*.455,-.002],[0,WY*.47,-.018],[0,WY*.41,-.035]],[1,0,0],GL*.36,.003,8,4,.001),0,0,0,0,0,0,SKORA)});
  /* pętle na trzonki narzędzi */for(const e of [-1,1])for(const [y,z] of [[.70,-.36],[.70,-.90]])daj('gladki',new THREE.TorusGeometry(.0135,.0034,6,14).rotateX(PI/2).scale(1.1,2.2,1),e*(SZ*.5+.012),WY*y,GL*z,0,0,0,SKORA2);
  /* uchwyt u góry */daj('gladki',new THREE.TorusGeometry(.022,.0042,7,16,PI),0,WY*.985,-.004,0,.5,0,SKORA2);szwy(SZ*.9,WY*.255,-GL*1.012,17,j(1.5))}
function klapa(kol){const c=new THREE.Color(kol).multiplyScalar(1.06);daj('kolor',poKrzywej(LUK,[1,0,0],s=>SZ*.525*(1-.20*pow(gl(.72,1,s),2)),.006,30,10,.003,(t,s)=>.016*pow(abs(t),5)*(1+s)),0,0,0,0,0,0,c);
  for(const e of [-1,1]){const x=e*SZ*.27;daj('gladki',poKrzywej([...LUK.slice(1),[0,-.172,-GL*1.17]].map(q=>[x,q[1],q[2]]),[1,0,0],.0115,.0035,26,3,.0095),0,0,0,0,0,0,SKORA);klamra(x,-.128,-GL*1.13-.0175,.06)}}
/* zwinięty koc: pasy z gałganków, na końcach widać zwoje */
const RUL={y:WY+.052,z:-GL*.50,r:.040,l:SZ*1.02};
function rulon(){const {r,l}=RUL,n=PASY.length;for(let i=0;i<n;i++){const s=l/n;daj('kolor',walec(r*(1+.012*sin(i*5)),r*(1+.012*sin(i*5+2)),s*1.02,20).rotateZ(PI/2).scale(1,.92,1),-l/2+s*(i+.5),0,0,0,i*.4,0,PASY[i])}
  for(const e of [-1,1]){for(let i=0;i<3;i++)daj('kolor',new THREE.TorusGeometry(r*(.80-i*.27),r*.055,5,22).rotateY(PI/2).scale(1,.92,1),e*(l/2+.0005),r*.04*i,0,0,0,0,i%2?0x7a2f24:0x8a7a5c);daj('gladki',walec(r*1.05,r*1.05,.017,20,1,1).rotateZ(PI/2).scale(1,.94,1),e*l*.29,0,0,0,0,0,SKORA);klamra(e*l*.29,-r*.1,-r*1.06,0,.8)}}
/* luźne paski na plecach, kiedy nikt go nie nosi */
const luzne=()=>{for(const e of [-1,1])daj('gladki',poKrzywej([[e*.052,WY*.93,-.002],[e*.062,WY*.90,.030],[e*.078,WY*.55,.052],[e*.095,WY*.18,.036],[e*.100,WY*.07,-.002]],[1,0,0],.0145,.006,24,3),0,0,0,0,0,0,SKORA)};
/* składana wędka: dwa odcinki związane rzemykiem, z kołowrotkiem */
const wedkaZ=()=>{kij(0,-.02,0,0,.56,0,.0065,0xb98d50,'drewno',.0085);kij(.014,.02,.004,.014,.52,.004,.0035,0xc79c5e,'drewno',.006);for(const y of [.10,.44])daj('gladki',walec(.0145,.0145,.012,12).scale(1.25,1,1),.006,y,.002,0,0,0,SKORA2);daj('metal',walec(.021,.021,.020,18).rotateZ(PI/2),-.012,.15,-.020,0,0,0,0xb8382c);daj('metal',walec(.004,.004,.020,8).rotateZ(PI/2),-.026,.158,-.020,0,0,0,0x3a3a3e)};
const WZ={},wzor=(n,f)=>(WZ[n]??=(()=>{const g=grupa(f);g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});return g})()).clone();
/* do koła ekwipunku */
export const MOCHILA=(kol=PLOTNO)=>{cialo(kol);w(macierz(0,WY*.95,0),()=>klapa(kol));w(macierz(0,RUL.y,RUL.z),rulon);luzne()};
/* co wisi przy plecaku: [x, y, z, obrót w bok, przechył, skala] w układzie plecaka; w łapie: skala i czy się nim macha */
const T=.70,PRZY={
  hacha:[SZ*.5+.014,WY*.46,-GL*.36,0,0,0,T],pala:[SZ*.5+.016,WY*.30,-GL*.90,.12,0,0,T*.92],
  pico:[-SZ*.5-.014,WY*.36,-GL*.90,0,0,0,T],azada:[-SZ*.5-.014,WY*.40,-GL*.36,.25,0,0,T*.90],
  cana:[-SZ*.40,WY*.10,.004,0,0,.03,1],regadera:[.012,WY*.30,-GL*1.86,PI/2,0,0,T*.62]};
export const NARZ_P=Object.keys(PRZY),W_LAPIE=['hacha','pico','azada','pala','cana','regadera','permiso','camara'];
/* ---------- paski na ciele ---------- */
function pasy(q){const g=q.b.m.children[0].geometry,P=g.attributes.position,C=g.attributes.aCz,F=g.attributes.aFut,S=q.b.rece[0]?.S;if(!S||!C)return null;
  const Y=S.y,l=[];for(let i=0;i<P.count;i++){const y=P.getY(i);if(y<Y-.30||y>Y+.20||C.getZ(i)+C.getW(i)>.35)continue;l.push([P.getX(i),y,P.getZ(i),F?F.getX(i):0])}
  const rad=(y,k)=>{const s=sin(k),c=cos(k);for(const o of [.022,.034,.06]){let r=0;for(const p of l){if(abs(p[1]-y)>o||abs(p[0]*c-p[2]*s)>o)continue;const a=p[0]*s+p[2]*c;if(a>r)r=a+p[3]*.6}if(r)return r}return .2};
  /* rowek między głową a barkiem */let yg=Y+.07,naj=9;for(let y=Y+.02;y<Y+.13;y+=.012){const r=rad(y,PI/2)+rad(y,2.1);if(r<naj){naj=r;yg=y}}
  /* deska pleców: mierzona obok kręgosłupa, żeby nie liczyć grzebienia i ogona */const zp=[];for(let y=Y-.14;y<=Y+.021;y+=.02)for(const x of [.09,.125]){let z=0;for(const p of l)if(abs(p[1]-y)<.02&&abs(abs(p[0])-x)<.022&&p[2]-p[3]*.5<z)z=p[2]-p[3]*.5;zp.push(z)}zp.sort((a,b)=>a-b);const zb=zp[zp.length>>1]+.004;
  const sk=mix(.62,1,kl(S.x/.22,0,1)),pk=[[163,Y+.015],[128,yg-.004],[92,yg],[60,yg-.012],[38,Y-.02],[33,Y-.085],[44,Y-.150],[76,Y-.200],[112,Y-.218],[150,Y-.218]],lin=new THREE.CatmullRomCurve3(pk.map(([k,y])=>V(k/57.2958,y,0))),N=56;
  let R=[];const pt=[];for(let i=0;i<=N;i++){const c=lin.getPoint(i/N);pt.push(c);R.push(rad(c.y,c.x))}for(let n=0;n<3;n++)R=R.map((r,i)=>max(r*.985,(R[max(0,i-1)]+r+R[min(N,i+1)])/3));
  const gr=grupa(()=>{for(const e of [-1,1]){const A=pt.map((c,i)=>{const r=R[i]+.004;return V(e*sin(c.x)*r,c.y,cos(c.x)*r)}),kr=new THREE.CatmullRomCurve3(A);
      daj('gladki',wstega(N,3,.0065,s=>{const p=kr.getPoint(s),t=kr.getTangent(s),n=V(p.x,.25*abs(p.x)*gl(Y-.02,yg,p.y),p.z).normalize();n.addScaledVector(t,-n.dot(t)).normalize();const b=V().crossVectors(t,n).normalize();if(e<0)b.negate();return{p,n,b,h:.0155*sqrt(sk)}}),0,0,0,0,0,0,SKORA);
      const p=kr.getPoint(.585),n=V(p.x,0,p.z).normalize();w(macierz(p.x+n.x*.009,p.y,p.z+n.z*.009,atan2(-n.x,-n.z)),()=>klamra(0,0,0,0,1.05))}});
  gr.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});return{gr,Y,zb,sk,S}}
/* nowy plecak: K – całość, G – to, co pęcznieje od zawartości */
function nowy(kol){const K=new THREE.Group(),G=new THREE.Group(),kl_=new THREE.Group(),ru=wzor('rulon',rulon),lu=wzor('luzne',luzne);G.add(wzor('c'+kol,()=>cialo(kol)));kl_.add(wzor('k'+kol,()=>klapa(kol)));kl_.position.set(0,WY*.95,0);G.add(kl_);ru.position.set(0,RUL.y,RUL.z);K.add(G,ru,lu);lu.visible=false;return{K,G,klapa:kl_,ru,lu,narz:{},pel:-1}}
const napelnij=(p,f)=>{if(p.pel===f)return;p.pel=f;const k=mix(.80,1.14,f);p.G.scale.set(mix(.96,1.03,f),1,k);p.ru.position.z=RUL.z*k};
/* plecak od razu przy powstaniu figury: tak samo w grze, w kreatorze i w czołówce */
export function zaloz(q,wyg){try{const c=pasy(q);if(!c)return;const p=nowy(Number.isInteger(wyg?.mk)?wyg.mk:PLOTNO);q.moch={...p,...c,z:0,o:0,stoi:null,lp:null,cios:0,mz:-1};q.b.m.add(c.gr,p.K);naPlecy(q.moch);napelnij(q.moch,.35)}catch(e){console.warn('mochila',e)}}
const naPlecy=m=>{m.K.position.set(0,m.Y+.028-WY*m.sk,m.zb);m.K.rotation.set(0,0,0);m.K.scale.setScalar(m.sk)};
export function zdejmij(q){const m=q?.moch;if(!m)return;m.K.removeFromParent();m.gr.traverse(o=>o.geometry?.dispose());for(const n in m.narz)m.narz[n].g.removeFromParent();m.roz?.precz();q.moch=null}
const BRUK=(x,z)=>abs(x)<3.6&&z<-10&&z>-32;
const miek=t=>t*t*(3-2*t),_p=V(),_s=V(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_m=new THREE.Matrix4(),_i=new THREE.Matrix4();
const LUPA=new Set(['permiso','camara']);
/* gdzie jest narzędzie w łapie: sama łapa i trzonek, w układzie figury */
function ustawWLapie(n,m,cios,s){const S=m.S,z=sin(cios*PI);if(n==='camara')return{l:[-.085,.735,.405],l2:[.085,.735,.405],p:[0,.775,.445],r:[0,PI,0],s:.95/s};const l=[-S.x*.92,S.y-.085+z*.09,S.z+.245+z*.02],a=n==='regadera'?-z*.8:n==='permiso'?-.1:n==='cana'?-.62-z*.6:-.42-z*1.15;return{l,p:[l[0],l[1]+.012,l[2]+.028],r:[a,PI,0],s:(n==='cana'?1.35:n==='regadera'?.78:n==='permiso'?1:.92)/s}}
export function stworzMochile({ja,P,S,osoby,kam,DZ,poznaj,kartka,doSiebie,wybierz,odbij,dostepne,rece,liczba,wolneRece,LUDZIE,oferta,wLapie=()=>0,doLapy,perly,tomy=()=>[],czytaj,zaKims=()=>false}){
  const wPlecaku=n=>n==='cana'?wzor('cana',wedkaZ):rzecz(n);
  /* wszystko, co ta osoba ma przy sobie, w jednym napisie: też dla drugiej osoby, która patrzy na koc */
  const spis=()=>{const l=[];for(const i in P.plecak){const n=P.plecak[i]-wLapie(i);if(n>0&&ILE[i])l.push(i+':'+min(9999,n))}for(const i in P.nasiona)if(P.nasiona[i]>0&&ILE[i])l.push('~'+i+':'+min(9999,P.nasiona[i]));for(const i of tomy())l.push('@'+i+':1');if(!wLapie('$'))l.push('$:'+max(0,P.monety|0));return l.join(',')};
  const pelny=()=>{let n=0;for(const i in P.plecak)n+=max(0,P.plecak[i])*(ROZM[i]?.[2]||1);return kl(n/26,0,1)};
  let cios=0,bylZ=0,licz=0,moj=null,_n=0;
  const reka=()=>ja.ap?'camara':W_LAPIE.includes(ja.narz)&&ja.narz!=='camara'&&wolneRece()?ja.narz:'';
  /* ---------- koc na ziemi ---------- */
  const D={w:1.20,h:.82,od:.90};
  const naKocu=(p,a,b)=>[p[0]+cos(p[3])*a+sin(p[3])*b,p[2]-sin(p[3])*a+cos(p[3])*b];
  /* bruk na rynku i na ulicy leży trzy centymetry nad ziemią */const ziem=(x,z,y)=>{const g=W.grunt(x,z,y+.35),b=abs(g-W.ziemia(x,z))<.01&&(hypot(x,z)<X.PLAC||BRUK(x,z))?.03:0;return(abs(g-y)<.45?g:y)+b};
  function koc(p){const N=88,M=12,q=[],c=[],ix=[],r=X.rng(77),pas=[];let i=0;let os=-1;while(i<=N){let c;do c=floor(r()*WATEK.length);while(c===os);os=c;const n=1+floor(r()*4.4),k=new THREE.Color(WATEK[c]);for(let j=0;j<n&&i<=N;j++,i++)pas.push(k.clone().multiplyScalar(.80+r()*.30))}
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const a=(i/N-.5)*D.w,b=(j/M-.5)*D.h,f=.006*sin(a*9+1)*sin(b*7)+.004*sin(a*23+b*11),[x,z]=naKocu(p,a,b);q.push(a+.006*sin(b*21),ziem(x,z,p[1])-p[1]+.014+max(0,f),b+.008*sin(a*14));c.push(pas[i].r,pas[i].g,pas[i].b)}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,a+1,b,b,a+1,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const o=new THREE.Mesh(g,X.mat.kolor);o.receiveShadow=true;
    /* frędzle na krótszych bokach */const fr=grupa(()=>{for(const e of [-1,1])for(let j=0;j<34;j++){const b=(j/33-.5)*D.h*.98,a=e*D.w/2,[x,z]=naKocu(p,a,b),y=ziem(x,z,p[1])-p[1]+.012;kij(a,y,b,a+e*(.040+.012*sin(j*7)),y-.004,b+.010*sin(j*3.1),.0022,j%5===2?0xa63c2c:0xe0d5ba,'kolor')}});const G=new THREE.Group();G.add(o,fr);return G}
  /* rozłożona zawartość: ten sam kod dla siebie i dla innych osób */
  function rozklad(p,moje){const G=new THREE.Group();G.position.set(p[0],p[1],p[2]);G.rotation.y=p[3];const kc=koc(p);G.add(kc);scena.add(G);let l=[],spisK=null,strona=0,ileS=1;
    const pusto=()=>{for(const q of l){G.remove(q.g);if(q.i==='$')q.g.traverse(o=>o.isInstancedMesh?o.dispose():o.geometry?.dispose())}l=[]};
    function uloz(sp){if(sp===spisK)return;spisK=sp;pusto();const w0=sp?sp.split(',').map(t=>{const [i,n]=t.split(':');return{i,n:i==='$'?+n||0:+n||1}}).filter(q=>q.i==='$'||ILE[q.i.replace('~','')]||ksiazka(q.i)):[],NA=24;ileS=max(1,ceil(w0.length/NA));strona%=ileS;const ws=w0.slice(strona*NA,strona*NA+NA),n=ws.length;/* małe z przodu, duże przy plecaku */ws.sort((a,b)=>(ROZM[a.i.replace('~','')]?.[0]||.06)-(ROZM[b.i.replace('~','')]?.[0]||.06));if(!n)return;
      const kol=min(7,max(min(n,3),ceil(sqrt(n*1.7)))),rz=ceil(n/kol),dx=min(.225,(D.w-.14)/kol),dz=min(.205,(D.h-.10)/rz),r=X.rng(5);
      ws.forEach((q,i)=>{const b=floor(i/kol),wr=b===rz-1?n-b*kol:kol,a=(i%kol-(wr-1)/2)*dx+(r()-.5)*.018,c=(b-(rz-1)/2)*dz+(r()-.5)*.018,[x,z]=naKocu(p,a,c),y=ziem(x,z,p[1])-p[1]+.018,g=bryla(q.i,q.n,moje&&q.i==='perla'?perly():null);g.position.set(a,y,c);g.rotation.y=(r()-.5)*.7;G.add(g);l.push({...q,g,a,y,c,o:i/n,R:q.i==='$'?.08:ROZM[q.i.replace('~','')]?.[0]||.07})})}
    return{G,uloz,l:()=>l,stron:()=>ileS,dalej(){strona++;const s=spisK;spisK=null;uloz(s)},precz(){scena.remove(G);kc.children[0].geometry.dispose();kc.children[1].traverse(o=>o.geometry?.dispose())},
      /* o: 0 – wszystko w plecaku, 1 – wszystko na kocu; koc rozwija się od plecaka w stronę osoby */
      tyk(o,dt=0){const wsk=oferta?.()?.rz,u=miek(gl(.34,.66,o));kc.visible=u>.02;kc.scale.set(1,1,max(.02,u));kc.position.z=D.h/2*(1-u);for(const q of l){const t=miek(kl((o-.52-q.o*.26)/.22,0,1));q.g.visible=t>.02;q.g.position.set(q.a*t,mix(.36,q.y,t)+sin(t*PI)*.16,mix(D.h/2+.22,q.c,t));q.u=mix(q.u||0,wsk===q?1:0,1-Math.exp(-dt*10));q.g.position.y+=.022*q.u;q.g.scale.setScalar(mix(.35,1,t)*(1+.10*q.u))}}}}
  /* gdzie stoi zdjęty plecak: za kocem, przodem do osoby */
  const gdzieP=p=>{const [x,z]=naKocu(p,0,D.h/2+.17);return{x,z,y:ziem(x,z,p[1]),k:p[3]}};
  /* przeniesienie między plecami (układ figury) a ziemią; t: 0 plecy, 1 ziemia */
  function przenies(m,q,g,t){m.gr.visible=t<.25&&!q.trajeN;m.lu.visible=t>=.25;if(t<=0){if(m.K.parent!==q.b.m)q.b.m.add(m.K);naPlecy(m);return}
    if(m.K.parent!==scena)scena.add(m.K);const s=q.s,e=miek(t);q.b.m.updateMatrixWorld();_m.compose(_p.set(0,m.Y+.028-WY*m.sk,m.zb),_q.identity(),_s.setScalar(m.sk)).premultiply(q.b.m.matrixWorld);const p0=V(),q0=new THREE.Quaternion(),s0=V();_m.decompose(p0,q0,s0);
    _q.setFromEuler(_e.set(.05,g.k,0,'YXZ'));m.K.position.set(mix(p0.x,g.x,e),mix(p0.y,g.y+.004,e)+sin(e*PI)*.12,mix(p0.z,g.z,e));m.K.quaternion.copy(q0).slerp(_q,e);m.K.scale.copy(s0).lerp(_s.setScalar(m.sk*s),e);m.K.visible=q.jest!==false}
  /* narzędzia innych osób: w pętlach albo w łapie, po drodze przechodzą płynnie */
  function narzedzia(q,m,dt){const s=q.s||1.35,C=q.b.chw,sw=q.mz??0;if(m.mz<0)m.mz=sw;if(sw!==m.mz){m.mz=sw;m.cios=1}m.cios=max(0,m.cios-dt*2.6);
    for(const n of W_LAPIE){const ma=PRZY[n]&&q.mo>>NARZ_P.indexOf(n)&1,trz=q.na===n,o=m.narz[n];if(!ma&&!trz){if(o&&(o.t+=dt*4)>1){o.g.visible=false}continue}
      const u=o||(m.narz[n]={g:LUPA.has(n)?rzecz(n):wPlecaku(n),t:1,w:null}),r=n==='cana'&&!u.d?(u.d=rzecz('cana')):null;if(r){u.g=new THREE.Group();const z=wPlecaku('cana');u.g.add(z,r);u.zl=z}if(!o)u.g.traverse(k=>{if(k.isMesh)k.castShadow=k.receiveShadow=true});
      if(u.w!==trz){if(u.w!==null&&u.g.parent){u.t=0;(trz?q.b.m:m.K).attach(u.g);u.od=[u.g.position.clone(),u.g.quaternion.clone(),u.g.scale.x]}else{(trz?q.b.m:m.K).add(u.g);u.t=1}u.w=trz}
      if(!trz&&!ma){u.g.visible=false;continue}u.g.visible=true;if(u.zl){u.zl.visible=!trz;u.d.visible=trz}
      let p,a,sk;if(trz){const L=ustawWLapie(n,m,m.cios,s);p=L.p;a=L.r;sk=L.s;if(C&&!q.lor){C[1].p.set(...L.l);C[1].w=1;if(L.l2){C[0].p.set(...L.l2);C[0].w=1}}}else{const Z=PRZY[n],b=m.G.scale;p=[Z[0]*(abs(Z[0])>.1?b.x:1),Z[1],Z[2]*(Z[2]<-.02?b.z:1)];a=[Z[4]+(n==='regadera'?.10*sin((q.krok||0)*2.2):0),Z[3],Z[5]];sk=Z[6]}
      _q.setFromEuler(_e.set(a[0],a[1],a[2],'YXZ'));if(u.t<1&&u.od){u.t=min(1,u.t+dt/.34);const e=miek(u.t);u.g.position.set(...p).lerp(u.od[0],1-e);u.g.quaternion.copy(u.od[1]).slerp(_q,e);u.g.scale.setScalar(mix(u.od[2],sk,e))}else{u.g.position.set(...p);u.g.quaternion.copy(_q);u.g.scale.setScalar(sk)}}}
  /* ---------- własny plecak przed oczami ---------- */
  const jestM=()=>!!moj;
  function wolneMiejsce(){for(const a of [0,.45,-.45,.9,-.9,1.5,-1.5,2.2,-2.2,PI])for(const od of [D.od,.76]){const k=ja.k+a,p=[ja.x+sin(k)*od,ja.y,ja.z+cos(k)*od,k];p[1]=W.grunt(p[0],p[2],ja.y+.35);if(abs(p[1]-ja.y)>.32)continue;let ok=true,lo=9,hi=-9;for(const [u,v] of [[0,0],[-.52,-.32],[.52,-.32],[-.52,.32],[.52,.32],[0,.52],[-.12,.66],[.12,.66],[0,-.34]]){const [x,z]=naKocu(p,u,v),y=W.grunt(x,z,ja.y+.35),q=odbij(x,z,undefined,.10);lo=min(lo,y);hi=max(hi,y);if(!(dostepne?.(x,z,y)??true)||hypot(q[0]-x,q[1]-z)>.03){ok=false;break}}if(ok&&hi-lo<.34)return p}return null}
  function otworz(){if(moj)return zamknij();if(ja.jask||ja.lezy||ja.siedzi||ja.stol||ja.drab||ja.woz||ja.korba||ja.grua||ja.lina)return doSiebie('Ahora no puedo abrirla.');if(!wolneRece())return doSiebie('Con las manos ocupadas, no puedo.');const p=wolneMiejsce();if(!p)return doSiebie('Aquí no cabe la mochila.');
    if(ja.narz!=='mano')wybierz('mano',true);const kol=Number.isInteger(P.wyg?.mk)?P.wyg.mk:PLOTNO,n=nowy(kol);moj={...n,sk:1,p,g:gdzieP(p),o:0,cel:1,roz:rozklad(p,1),t:0,s:1.35*(P.wyg?.wz||1),g0:ja.g};scena.add(moj.K);moj.lu.visible=true;napelnij(moj,pelny());moj.roz.uloz(spis());
    for(const k of NARZ_P)if(P.narz.includes(k)){const o=wPlecaku(k),Z=PRZY[k];o.position.set(Z[0],Z[1],Z[2]*(Z[2]<-.02?moj.G.scale.z:1));o.rotation.set(Z[4],Z[3],Z[5],'YXZ');o.scale.setScalar(Z[6]);o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});moj.K.add(o);moj.narz[k]=o}
    ja.zwrot={x:p[0]+sin(p[3])*.12,z:p[2]+cos(p[3])*.12,t:1.1};graj('szelest',.10,{v:.75});poznaj('la mochila','plecak',null,true);if(!P.mochV){P.mochV=1;kartka('Toca una cosa para saber su nombre. Si te alejas, la mochila vuelve a tu espalda.','la mochila',6500)}}
  function zamknij(){if(!moj||!moj.cel)return;moj.cel=0;graj('szelest',.09,{v:.68})}
  const spr=(p,a,b,c)=>{const [x,z]=naKocu(p,a,c);return[x,p[1]+b,z]};
  const nazwa=q=>q.i==='$'?['el monedero','sakiewka na monety']:q.i[0]==='~'?['la semilla','nasiono']:q.i[0]==='@'?['el libro','książka']:RZECZY[q.i];
  const zdanie=(q,moje)=>{const c=moje?'Tengo':'Tiene';if(q.i[0]==='@')return`${c} el libro «${ksiazka(q.i).t[0]}».`;if(q.i==='$')return q.n<1?(moje?'No tengo ni una moneda.':'No tiene ni una moneda.'):`${c} ${q.n===1?'una moneda':`${zenskie(liczba(q.n))} monedas`}.`;if(q.i[0]==='~')return`${c} semillas de ${RZECZY[q.i.slice(1)][0].replace(/^(el|la) /,'')}.`;const [un,wi]=ILE[q.i];return`${c} ${q.n===1?un:`${/^una /.test(un)?zenskie(liczba(q.n)):liczba(q.n).replace(/uno$/,'ún')} ${wi}`}.`};
  const zenskie=t=>t.replace(/uno$/,'una').replace(/cientos/g,'cientas').replace('quinientos','quinientas');
  /* co można dotknąć na czyimś kocu */
  const koce=()=>{const l=[];if(moj&&moj.cel&&moj.o>.9)l.push([moj.p,moj.roz,1]);for(const i in osoby){const m=osoby[i].moch;if(m?.roz&&m.o>.9)l.push([m.lp,m.roz,0])}return l};
  return{otworz,zamknij,jest:jestM,
    /* własny stan dla innych osób */
    pole(){let mo=0;NARZ_P.forEach((n,i)=>{if(P.narz.includes(n))mo|=1<<i});const r=reka();return{mo,mf:Math.round(pelny()*8),mz:licz%64,...(r?{na:W_LAPIE.indexOf(r)+1}:{}),...(moj?.cel?{mp:moj.p.map(v=>+v.toFixed(2)),...(_n++%8===0?{mi:spis().slice(0,900)}:{})}:{})}},
    odbierz(q,d){q.mo=d.mo|0;q.mf=kl((+d.mf||0)/8,0,1);q.mz=d.mz|0;q.na=W_LAPIE[(d.na|0)-1]||'';q.mp=Array.isArray(d.mp)&&d.mp.length===4&&d.mp.every(Number.isFinite)&&hypot(d.mp[0]-(+d.x||0),d.mp[2]-(+d.z||0))<4?d.mp:null;if(typeof d.mi==='string'&&q.mp)q.mi=d.mi.slice(0,900);if(!q.mp)q.mi=undefined},
    /* figury innych osób; wołane po ustawieniu figury, a przed latarką i ładunkami */
    lapy(q,dt){const m=q.moch;if(!m)return;napelnij(m,q.mf||0);const siedzi=q.siad||q.lezy,b=q.mp;
      if(b){if(!m.lp||m.lp.some((v,i)=>v!==b[i])){m.roz?.precz();m.roz=rozklad(b);m.lp=b;m.o=min(m.o,.3);m.g=gdzieP(b)}m.stoi=null}
      else if(siedzi){/* staje tam, gdzie osoba przed chwilą stała, a jak nie wiadomo, to obok */if(!m.stoi){const c=m.byl,d=c?hypot(c.x-q.cx,c.z-q.cz):9,k=q.ck??q.k;let x,z,y;if(d>.45&&d<2.4){x=c.x;z=c.z;y=c.y}else{x=(q.cx??q.x)-cos(k)*.52;z=(q.cz??q.z)+sin(k)*.52;y=W.grunt(x,z,q.y+.3)}m.stoi={x,z,y:W.grunt(x,z,y+.3),k:k+.4}}if(!m.roz)m.g=m.stoi}
      else{m.stoi=null;m.byl={x:q.x,z:q.z,y:q.y}}
      const doO=b?1:0;m.o=doO>m.o?min(doO,m.o+dt/1.5):max(doO,m.o-dt/1.0);if(!b&&m.roz&&m.o<=.02){m.roz.precz();m.roz=null;m.lp=null}
      const naZ=b||m.roz?gl(0,.34,m.o):siedzi?1:0;m.z=b||m.roz?naZ:naZ>m.z?min(1,m.z+dt/.6):max(0,m.z-dt/.5);przenies(m,q,m.g||m.stoi,m.z);
      m.klapa.rotation.x=m.roz?miek(gl(.30,.50,m.o))*2.75:0;m.ru.visible=!m.roz||m.o<.36;if(m.roz){if(q.mi!==undefined)m.roz.uloz(q.mi);m.roz.tyk(m.o,dt);m.roz.G.visible=q.jest!==false}
      narzedzia(q,m,dt)},
    tyk(dt){const z=rece()?.zam?.()||0;if(z>bylZ+.2)licz++;bylZ=z;if(!moj)return;const m=moj;m.t+=dt;if(m.cel&&(hypot(ja.x-m.p[0],ja.z-m.p[2])>1.65||abs(ja.y-m.p[1])>1.2||ja.lezy||ja.siedzi||ja.stol||ja.woz||ja.jask))zamknij();
      m.o=m.cel?min(1,m.o+dt/1.5):max(0,m.o-dt/.9);if(!m.cel&&m.o<=0){m.roz.precz();scena.remove(m.K);moj=null;return}
      /* głowa sama schyla się nad kocem, póki nikt nią nie rusza */if(m.cel&&m.t<1.3&&ja.zwrot){const e=Math.atan2(m.p[1]+.02-ja.y-ja.oczy,D.od+.06);ja.g=mix(ja.g,e,1-Math.exp(-dt*5))}
      /* z pleców na ziemię: przy własnych oczach przechodzi z prawej strony */const t=miek(gl(0,.34,m.o)),R=[ja.x-cos(ja.k)*.45-sin(ja.k)*.25,ja.y+.75,ja.z+sin(ja.k)*.45-cos(ja.k)*.25];m.K.position.set(mix(R[0],m.g.x,t),mix(R[1],m.g.y+.004,t)+sin(t*PI)*.10,mix(R[2],m.g.z,t));m.K.rotation.set(.05,mix(m.g.k+1.2,m.g.k,t),0,'YXZ');m.K.scale.setScalar(m.s);
      m.klapa.rotation.x=miek(gl(.30,.50,m.o))*2.75;m.ru.visible=m.o<.36;if(m.cel){m.roz.uloz(spis());napelnij(m,pelny())}m.roz.tyk(m.o,dt);for(const k in m.narz)m.narz[k].visible=ja.narz!==k&&P.narz.includes(k)},
    oferty(daje,patrzy,of){for(const [p,roz,moje] of koce()){if(hypot(p[0]-ja.x,p[2]-ja.z)>3)continue;for(const q of roz.l()){const [x,y,z]=spr(p,q.a,q.y+.03,q.c),n=nazwa(q);if(!n||zaKims(x,y,z))continue;daje(patrzy(x,y,z,2.6,.13,[.03,.05,q.R])*.98,()=>{/* podpis pod kocem, żeby nie zasłaniał rzeczy */const [ex,ez]=naKocu(p,q.a*.5,-D.h/2);patrzy.p=[ex,p[1]+.02,ez];const o=of(n[0],n[1],'',()=>{poznaj(n[0],n[1],null);DZ.stuk?.();/* własną książkę od razu się czyta */if(moje&&q.i[0]==='@')return czytaj(q.i.slice(1));kartka(zdanie(q,moje),n[0],3600);/* własna rzecz trafia od razu do łapy */if(moje&&q.i[0]==='~'){P.nasiona[q.i.slice(1)]>0&&(ja.nasiono=q.i.slice(1));doSiebie(`Voy a sembrar estas semillas de ${RZECZY[q.i.slice(1)][0].replace(/^(el|la) /,'')}.`)}else if(moje&&q.i[0]!=='@')doLapy?.(q.i)});o.rz=q;return o})}
        const g=gdzieP(p);if(moje){const m=moj;for(const k in m.narz){if(!m.narz[k].visible)continue;m.narz[k].getWorldPosition(_p);const Y=k==='regadera'?0:.10;daje(patrzy(_p.x,_p.y+Y,_p.z,2.9,.12,[.12,.22,.05])*.97,()=>of(NARZEDZIA[k][0],NARZEDZIA[k][1],'Cógela',()=>{wybierz(k)}))}
          daje(patrzy(g.x,g.y+.17,g.z,2.9,.24,[.17,.17,.14])*.93,()=>roz.stron()>1?of('la mochila','plecak','Hay más cosas dentro',()=>{roz.dalej();graj('szelest',.10,{v:.72})}):of('la mochila','plecak','Póntela',()=>zamknij()))}
        else daje(patrzy(g.x,g.y+.17,g.z,2.9,.24,[.17,.17,.14])*.9,()=>of('la mochila','plecak','',()=>poznaj('la mochila','plecak',null,true)))}
      /* plecak kogoś, kto stoi tyłem */for(const i in osoby){const q=osoby[i],m=q.moch;if(!m||q.jest===false||m.roz||hypot(q.x-ja.x,q.z-ja.z)>4)continue;m.K.getWorldPosition(_p);if(m.z===0&&cos(q.k-atan2(q.x-ja.x,q.z-ja.z))<.2)continue;daje(patrzy(_p.x,_p.y+.17,_p.z,3,.22,[.17,.17,.12])*.7,()=>of('la mochila','plecak','',()=>poznaj('la mochila','plecak',null,true)))}},
    /* nazwy na zdjęciach: rzeczy z koca i sam plecak */
    kadr(l){for(const [p,roz] of koce()){for(const q of roz.l()){const n=nazwa(q),[x,y,z]=spr(p,q.a,q.y+.03,q.c);if(n)l.push({es:n[0],pl:n[1],p:V(x,y,z),r:q.R,dal:6,drobne:1,zyje:1})}const g=gdzieP(p);l.push({es:'la mochila',pl:'plecak',p:V(g.x,g.y+.18,g.z),r:.17,dal:14,zyje:1});const [x,y,z]=spr(p,D.w*.42,.02,-D.h*.42);l.push({es:'la manta',pl:'koc',p:V(x,y,z),r:.10,dal:8,zyje:1})}
      for(const i in osoby){const m=osoby[i].moch;if(!m||osoby[i].jest===false||m.roz)continue;const c=V(0,WY*.4,-GL*.9).applyMatrix4(m.K.matrixWorld);l.push({es:'la mochila',pl:'plecak',p:c,r:.17,dal:14,zyje:1})}return l},
    test:()=>({moj:moj&&{o:moj.o,cel:moj.cel,p:moj.p,ile:moj.roz.l().map(q=>q.i+':'+q.n)},licz,spis:spis(),pelny:pelny()}),zdanie}}
export const SLOWA_MOCHILA=()=>[['la mochila','plecak'],['la correa','rzemień, pasek'],['la hebilla','klamra'],['la manta','koc'],['el bolsillo','kieszeń'],['el dinero','pieniądze'],['la espalda','plecy'],['caber','mieścić się']];
