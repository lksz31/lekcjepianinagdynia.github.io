/* Drobne stworzenia. W pamięci jest po jednym wzorze każdego gatunku, a rysowane są tylko te, które są parę kroków od gracza:
   jedne mieszkają na stałe w swoich miejscach (LISTA), inne wychodzą z trawy, błota i spod drzew tam, gdzie akurat się idzie.
   Kto gdzie mieszka danego dnia, wynika z numeru dnia i miejsca, więc dwie osoby obok siebie widzą to samo. */
import {THREE,V,scena,grupa,tu,macierz,kl,mix,gl,dotyk,trawaTu,srodekRzeki,lustroRzeki,PLAC,MORZE} from './silnik.js';
import {ziemia,grunt} from './swiat.js';
import {mokroD} from './dorzecze.js';import {jezD,bagD} from './kras.js';
const {sin,cos,PI,hypot,min,max,abs,atan2,floor}=Math;
let WZORY=null,klatka=1;const LISTA=[],PULA={},OSOBY=new Map();
export const wzory=o=>{WZORY=o};
/* kto jak się rusza: v – tempo, r – jak daleko odchodzi, s – sposób */
const RUCH={escarabajo:{v:.030,r:.30,s:'idzie'},mariquita:{v:.014,r:.12,s:'idzie'},hormiga:{v:.035,r:0,s:'sznur'},lombriz:{v:.006,r:.05,s:'pelza'},gusano:{v:.005,r:.04,s:'pelza'},oruga:{v:.010,r:.12,s:'pelza'},caracol:{v:.004,r:.10,s:'sunie'},babosa:{v:.004,r:.10,s:'sunie'},
  arana:{v:.05,r:.18,s:'idzie'},ciempies:{v:.05,r:.30,s:'idzie'},saltamontes:{v:0,r:0,s:'skacze'},grillo:{v:0,r:0,s:'skacze'},mosca:{v:.03,r:.05,s:'idzie'},avispa:{v:.02,r:.05,s:'idzie'},mariposa:{v:0,r:0,s:'macha'},libelula:{v:0,r:0,s:'wisi'},rana:{v:0,r:0,s:'oddycha'},lagartija:{v:0,r:0,s:'oddycha'},raton:{v:0,r:0,s:'oddycha'},
  grilloCueva:{v:0,r:0,s:'oddycha'},escarabajoCiego:{v:.02,r:.20,s:'idzie'},opilion:{v:.02,r:.14,s:'idzie'},pseudoescorpion:{v:.008,r:.06,s:'idzie'},ciempiesBlanco:{v:.03,r:.16,s:'idzie'},cangrejo:{v:.05,r:.22,s:'bokiem'}};
export const rusza=n=>n in RUCH;
const CHODZI=/idzie|bokiem|pelza|sunie|sznur|skacze/;
/* zapisuje stworzenie w bieżącym układzie; c – jego wpis ze słowem (kropka idzie razem z nim) */
export function mieszka(n,m,c,lezy){const M=tu().clone().multiply(m),p=new THREE.Vector3().setFromMatrixPosition(M);const q={n,M,x:p.x,y:p.y,z:p.z,c,lezy,f:abs(p.x*7.3+p.z*3.1)%6.283,widac:0};c.p=c.p.clone();c.gdy=()=>q.widac===klatka;LISTA.push(q)}
const ILE=dotyk?18:32,NAGAT=dotyk?5:7,ZASIEG=dotyk?10:15;
function pula(n){if(PULA[n])return PULA[n];const g=grupa(WZORY[n][3]),l=[];for(const m of g.children){const i=new THREE.InstancedMesh(m.geometry,m.material,NAGAT);i.frustumCulled=false;i.castShadow=false;i.receiveShadow=true;i.count=0;i.visible=false;scena.add(i);l.push(i)}return PULA[n]={l,ile:0}}
const h3=(a,b,c)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s)};
/* kto może wyjść w tym miejscu: rodzaj podłoża i pora dnia */
const GAT={
  trawa:['hormiga','mariquita','saltamontes','oruga','caracol','arana','grillo','mariposa','escarabajo','babosa'],trawaNoc:['grillo','babosa','caracol','arana','escarabajo','grillo','lombriz'],
  ziemia:['hormiga','escarabajo','lombriz','gusano','hormiga','ciempies','arana','escarabajo'],ziemiaNoc:['lombriz','ciempies','babosa','escarabajo','grillo','lombriz'],
  bloto:['lombriz','gusano','babosa','lombriz','escarabajo','mosca','lombriz'],bruk:['hormiga','hormiga','mosca','arana'],piasek:['cangrejo','mosca','hormiga','cangrejo']};
let BL=[];
export const blotka=l=>{BL=l};
function podloze(x,z,noc){const m=mokroD(x,z);if(m<.15)return null;if(m<.8)return{g:GAT.bloto,s:.55};for(const [a,b,r,na] of BL)if(hypot(x-a,z-b)<r*.9)return{g:GAT.bloto,s:.85,na};
  const y=ziemia(x,z);if(hypot(x,z)<PLAC)return{g:GAT.bruk,s:.07};if(y<MORZE+.25)return null;if(y<MORZE+2.2&&z<-50)return{g:GAT.piasek,s:.12};
  const t=trawaTu(x,z);if(t>.4)return{g:noc?GAT.trawaNoc:GAT.trawa,s:.30};return{g:noc?GAT.ziemiaNoc:GAT.ziemia,s:.22}}
const KR=1.15;
const woda=(x,z,y)=>y<MORZE+.1||z>-66&&abs(x-srodekRzeki(z))<10&&y<lustroRzeki(z)+.1||x>10&&x<92&&z>45&&z<92&&(jezD(x,z)<.2||bagD(x,z)<.1);
export function stworzRobaczki({ja,wewn=()=>null}){
  let nast=0,bliskie=[],bylo='';const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=V(1,1,1),_p=V(),_l=new THREE.Matrix4();
  /* goście z trawy: komórki siatki wokół gracza; ta sama komórka tego samego dnia ma tego samego lokatora */
  function zaludnij(dz,noc){const R=dotyk?3.6:5.2,ci=floor(ja.x/KR),cj=floor(ja.z/KR),n=Math.ceil(R/KR),zos=new Set();if(!wewn()&&!ja.jask&&ja.y>ziemia(ja.x,ja.z)-1.6)for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const a=ci+i,b=cj+j,k=a+','+b;const x=(a+.15+.7*h3(a,b,1))*KR,z=(b+.15+.7*h3(a,b,2))*KR;if(hypot(x-ja.x,z-ja.z)>R)continue;zos.add(k);if(OSOBY.has(k))continue;
      const y=ziemia(x,z);if(abs(grunt(x,z,y+.2)-y)>.10||woda(x,z,y)||abs(ziemia(x+.3,z)-ziemia(x-.3,z))>.42||abs(ziemia(x,z+.3)-ziemia(x,z-.3))>.42){OSOBY.set(k,null);continue}const g=podloze(x,z,noc);if(!g||h3(a,b,dz*3.7+5)>g.s){OSOBY.set(k,null);continue}
      const n=g.g[floor(h3(a,b,dz*1.3+9)*g.g.length)],[es,pl,r]=WZORY[n];OSOBY.set(k,{n,x,z,y:(g.na?g.na(x,z):y)+.004,k0:h3(a,b,4)*6.283,s:.85+h3(a,b,6)*.35,f:h3(a,b,7)*6.283,es,pl,r,nowy:0,M:null})}
    for(const [k] of OSOBY)if(!zos.has(k))OSOBY.delete(k)}
  function wybierz(){const l=[];for(const q of LISTA){const a=q.x-ja.x,b=q.z-ja.z;if(abs(a)>ZASIEG||abs(b)>ZASIEG||abs(q.y-ja.y)>7)continue;q.d=hypot(a,b);if(q.d<ZASIEG)l.push(q)}for(const q of OSOBY.values())if(q){q.d=hypot(q.x+(q.hx||0)-ja.x,q.z+(q.hz||0)-ja.z);l.push(q)}l.sort((a,b)=>a.d-b.d);const il={};bliskie=[];for(const q of l){if(bliskie.length>=ILE)break;if((il[q.n]=(il[q.n]||0)+1)>NAGAT)continue;bliskie.push(q)}}
  /* położenie w tej chwili: [bok, przód, obrót, w górę, rozciągnięcie, rozchylenie] */
  function krok(q,t){const R=RUCH[q.n];if(!R||q.c&&!q.lezy&&CHODZI.test(R.s))return null;const f=q.f;switch(R.s){
    case'idzie':case'bokiem':{const u=t*R.v/max(R.r,.05)+f+sin(t*.31+f)*.8+sin(t*.13+f*2)*1.1,x=sin(u)*R.r,z=sin(u*2)*R.r*.5,dx=cos(u),dz=cos(u*2),st=.31*cos(t*.31+f)*.8+.13*cos(t*.13+f*2)*1.1+R.v/max(R.r,.05);return[x,z,atan2(dx*(st<0?-1:1),dz*(st<0?-1:1))+(R.s==='bokiem'?PI/2:0),0,1,0]}
    case'pelza':{const u=t*.9+f;return[sin(f)*R.r*sin(t*.05+f),cos(f)*R.r*sin(t*.05+f),q.k0??0,0,1+.13*sin(u),0]}
    case'sunie':{const d=R.r*sin(t*R.v/R.r+f);return[sin(q.k0??0)*d,cos(q.k0??0)*d,q.k0??0,0,1+.05*sin(t*.7+f),0]}
    case'sznur':{const d=(t*R.v+f)%.12;return[sin(q.k0??0)*d,cos(q.k0??0)*d,q.k0??0,0,1,0]}
    case'skacze':{q.hx??=0;q.hz??=0;q.hk??=q.k0??0;if(!q.sk&&q.d<.95&&!q.c&&t>(q.odp||0)){const k=atan2(q.x+q.hx-ja.x,q.z+q.hz-ja.z)+sin(f*9+t)*.7;q.sk={t0:t,x:q.hx,z:q.hz,k,d:.7+.5*abs(sin(t*3+f))};q.hk=k}if(q.sk){const u=(t-q.sk.t0)/.42;if(u>=1){q.hx=q.sk.x+sin(q.sk.k)*q.sk.d;q.hz=q.sk.z+cos(q.sk.k)*q.sk.d;q.sk=null;q.odp=t+.8}else return[q.sk.x+sin(q.sk.k)*q.sk.d*u,q.sk.z+cos(q.sk.k)*q.sk.d*u,q.hk,.34*4*u*(1-u),1,0]}return[q.hx,q.hz,q.hk,0,1+.02*sin(t*5+f),0]}
    case'macha':return[0,0,q.k0??0,0,1,abs(sin(t*1.3+f))*.55];
    case'wisi':return[sin(t*1.7+f)*.05,cos(t*1.1+f)*.05,(q.k0??0)+sin(t*.4+f)*.8,sin(t*2.3+f)*.03,1,0];
    default:return[0,0,q.k0??0,0,1+.03*sin(t*2.1+f),0]}}
  return{
    tyk(dt,t,dz,noc){nast-=dt;if(nast<=0){nast=.3;const k=dz+'|'+(noc?1:0);if(k!==bylo){bylo=k;OSOBY.clear()}zaludnij(dz,noc);wybierz()}klatka++;for(const n in PULA)PULA[n].ile=0;
      for(const q of bliskie){const u=pula(q.n),r=krok(q,t);if(u.ile>=NAGAT)continue;q.widac=klatka;
        if(q.c){if(r){_l.makeRotationFromEuler(_e.set(r[5]*0,r[2]-(q.k0??0),0,'YXZ')).setPosition(r[0],r[3],r[1]);_l.scale(_s.set(1-r[5]*.75,1,r[4]));_m.multiplyMatrices(q.M,_l);if(q.lezy&&(r[0]||r[1])){const x=_m.elements[12],z=_m.elements[14];_m.elements[13]=q.y+(ziemia(x,z)-ziemia(q.x,q.z))}q.c.p.set(_m.elements[12],_m.elements[13]+q.c.r*.4,_m.elements[14])}else _m.copy(q.M)}
        else{q.nowy=min(1,q.nowy+dt*2.5);const x=q.x+r[0],z=q.z+r[1],y=q.y+ziemia(x,z)-ziemia(q.x,q.z)+r[3],e=.16,nx=(ziemia(x+e,z)-ziemia(x-e,z))/(2*e),nz=(ziemia(x,z+e)-ziemia(x,z-e))/(2*e),c=cos(r[2]),s=sin(r[2]);_q.setFromEuler(_e.set(-(nz*c+nx*s),r[2],nx*c-nz*s,'YXZ'));q.px=x;q.py=y;q.pz=z;_m.compose(_p.set(x,y,z),_q,_s.set(q.s*q.nowy*(1-r[5]*.75),q.s*q.nowy,q.s*q.nowy*r[4]))}
        for(const m of u.l)m.setMatrixAt(u.ile,_m);u.ile++}
      for(const n in PULA){const u=PULA[n];for(const m of u.l){m.count=u.ile;m.visible=u.ile>0;if(u.ile)m.instanceMatrix.needsUpdate=true}}},
    /* do zdjęć: goście z trawy (stali mieszkańcy mają własne kropki) */
    kadr(PK){return bliskie.filter(q=>!q.c&&q.px!==undefined).map(q=>PK(q.es,q.pl,q.px,q.py+q.r*.4,q.pz,q.r,{drobne:1,dal:9}))},
    stan:()=>({stali:LISTA.length,goscie:[...OSOBY.values()].filter(Boolean).map(q=>q.n),widac:bliskie.length,wzorow:Object.keys(PULA).length})}}
