/* Zbieranie: grzyby pod drzewami i jeżyny na krzakach przy polnych drogach. Co kto zerwał, pamięta gospodarz (S.setas),
   więc we dwoje znika to u obu osób, a po dwóch dniach odrasta. Muchomora się nie zrywa: można tylko poznać jego nazwę. */
import * as X from './silnik.js';
import {ziemia,DRZEWA} from './swiat.js';
import {GRZYBY} from './slowa.js';
import {kij} from './obejscia.js';
import {zawczasu} from './zawczasu.js';
const {THREE,V,rng,daj,grupa,w,macierz,toczony,scena,odDrogi,trawaTu,PLAC}=X,{sin,cos,PI,abs,hypot,floor,max}=Math;
const ODROST=2,SETY=['niscalo','boleto','niscalo','matamoscas','boleto'],NAZWY={matamoscas:['la matamoscas','muchomor czerwony']};
/* ---------- grzyby ---------- */
export const kap={
  niscalo(s){daj('kolor',toczony([[0,0],[.017*s,0],[.015*s,.030*s],[.018*s,.046*s],[.052*s,.066*s],[.056*s,.072*s],[.050*s,.075*s],[.028*s,.066*s],[0,.060*s]],22),0,0,0,0,0,0,0xd98a4a);for(let i=1;i<4;i++)daj('kolor',new THREE.TorusGeometry((.012+i*.012)*s,.0028*s,5,26).rotateX(PI/2),0,(.0625+i*.0033)*s,0,0,0,0,0xc06a30)},
  boleto(s){daj('kolor',toczony([[0,0],[.030*s,0],[.034*s,.018*s],[.026*s,.050*s],[.022*s,.072*s],[0,.074*s]],20),0,0,0,0,0,0,0xe8dcc0);daj('kolor',toczony([[0,.064*s],[.046*s,.066*s],[.058*s,.074*s]],22),0,0,0,0,0,0,0xd8cc90);daj('gladki',toczony([[.058*s,.074*s],[.060*s,.082*s],[.050*s,.104*s],[.028*s,.118*s],[0,.122*s]],24),0,0,0,0,0,0,0x7a4a26)},
  matamoscas(s){daj('kolor',toczony([[0,0],[.022*s,0],[.024*s,.012*s],[.013*s,.022*s],[.011*s,.084*s],[0,.086*s]],18),0,0,0,0,0,0,0xf4efe2);daj('kolor',toczony([[.011*s,.060*s],[.026*s,.052*s],[.024*s,.055*s],[.011*s,.064*s]],18),0,0,0,0,0,0,0xf4efe2);daj('gladki',toczony([[0,.080*s],[.052*s,.078*s],[.054*s,.084*s],[.044*s,.102*s],[.024*s,.114*s],[0,.118*s]],24),0,0,0,0,0,0,0xc8201a);for(let i=0;i<13;i++){const a=i*2.4,q=.013*Math.sqrt(i)*s;daj('kolor',new THREE.SphereGeometry(.0052*s,7,5).scale(1,.6,1),sin(a)*q,(.119-(q/s)**2*13)*s,cos(a)*q,0,0,0,0xf6f0e0)}}};
const kepa=(n,i)=>{const r=rng(500+i*7),k=2+floor(r()*2.6);for(let j=0;j<k;j++){const a=j*2.2+r(),q=j?.07+r()*.07:0;w(macierz(sin(a)*q,-.004,cos(a)*q,r()*6,(r()-.5)*.3,(r()-.5)*.3),()=>kap[n](j?.6+r()*.45:1.15))}
  for(let j=0;j<7;j++)daj('kolor',new THREE.CircleGeometry(.022+r()*.012,5).scale(1,.6,1),(r()-.5)*.34,.006+j*.001,(r()-.5)*.34,-PI/2+(r()-.5)*.4,0,r()*6,[0x8a6238,0xa0743c,0x6e5030][j%3])};
/* ---------- jeżyny: łukowate pędy, potrójne liście i owoce, które dojrzewają od czubka ---------- */
const PEDY=21,ped=(i,t)=>{const a=i*2.4+.3*sin(i*5),L=.20+.56*Math.sqrt((i+1)/PEDY)+.08*sin(i*3.1),h=.98-.36*(i/PEDY)+.10*cos(i*2.3);return V(sin(a)*(.10+L*t),h*sin(t*PI*.80)*1.05,cos(a)*(.10+L*t))};
const lisc=(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(.030,.018,.024,.045);s.quadraticCurveTo(.014,.066,0,.078);s.quadraticCurveTo(-.014,.066,-.024,.045);s.quadraticCurveTo(-.030,.018,0,0);const g=new THREE.ShapeGeometry(s,4),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-abs(p.getX(i))*.35-p.getY(i)**2*2.2);g.computeVertexNormals();return g})();
const krzak=n=>{const r=rng(900+n);for(let i=0;i<PEDY;i++){for(let j=0;j<7;j++){const a=ped(i,j/7),b=ped(i,(j+1)/7);kij(a.x,a.y,a.z,b.x,b.y,b.z,.0075-j*.0006,j<2?0x6a4a34:0x7a5a3a,'kolor')}
    for(let j=0;j<10;j++){const t=.14+j*.092,p=ped(i,t),a=r()*6.283;for(const e of[-1,0,1])for(const st of[0,PI])w(macierz(p.x,p.y,p.z,a+e*.9,-.9-r()*.5,0,1.45+r()*.6),()=>daj('kolor',st?lisc.clone().scale(-1,1,1).rotateY(PI):lisc,0,.012,0,0,0,0,[0x5c8f3c,0x6fa048,0x82b054,0x4f8236][(i+j+e+4)%4]))}}};
const owoce=(n,k)=>{const r=rng(1300+n*3+k);for(let i=k;i<PEDY;i+=3)for(let j=0;j<4;j++){const p=ped(i,.46+j*.14),kol=j>1||r()<.55?0x1c1424:r()<.6?0xa81e2c:0x8a9a48;for(let m=0;m<3;m++){const a=m*2.1+r();w(macierz(p.x+sin(a)*.026,p.y-.030-m*.010,p.z+cos(a)*.026),()=>{for(let q=0;q<10;q++){const b=q*2.4,y=1-q/4.5,R=Math.sqrt(max(0,1-y*y));daj('gladki',new THREE.SphereGeometry(.0052,6,5),sin(b)*R*.0082,y*.0105,cos(b)*R*.0082,0,0,0,kol)}})}}};
/* Modele powstają zawczasu i jest ich mało: trzy krzaki, dziewięć zestawów owoców i po trzy kępy każdego grzyba. Reszta to te same siatki w innych miejscach */
const WZ={},KEPY=3,wzor=(k,f,jak)=>(WZ[k]??=grupa(f,jak)).clone(),JK={oczka:[.018,.045,.10],progi:[9,24,55]},JO={oczka:[.006,.014,.04],progi:[4,9,24]},JG={oczka:[.006,.016,.04],progi:[4,10,24]},
  mKrzak=i=>wzor('z'+i%3,()=>krzak(i%3),JK),mOwoce=(i,k)=>wzor('o'+i%3+k,()=>owoce(i%3,k),JO),mKepa=(co,i)=>wzor(co+i%KEPY,()=>kepa(co,i%KEPY),JG);
/* krzaki rosną na skraju łąk, kilka kroków od polnej drogi, zawsze w tych samych miejscach */
function gdzieKrzaki(){const r=rng(7717),l=[];for(let i=0;i<4000&&l.length<9;i++){const x=-95+r()*165,z=-55+r()*175,o=odDrogi(x,z,1);if(o<2.4||o>5.2||hypot(x,z)<PLAC+6||ziemia(x,z)<.2||abs(x+42)<13&&abs(z-64)<12)continue;const y=ziemia(x,z);if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>abs(ziemia(x+a,z+b)-y)>.32)||trawaTu(x,z,1)<.2)continue;if(X.domy.some(d=>hypot(d.x-x,d.z-z)<d.r+3)||X.przeszkody.some(p=>hypot(p.x-x,p.z-z)<(p.r||.3)+1.3)||DRZEWA.some(d=>hypot(d.x-x,d.z-z)<1.9)||l.some(q=>hypot(q.x-x,q.z-z)<24))continue;l.push({x,y,z})}return l}
export function stworzSetas({ja,S,zrob,dar,rozglos,poznaj,DZ,RZECZY}){
  zawczasu('setas',()=>[...[0,1,2].map(i=>()=>void mKrzak(i)),...[0,1,2].flatMap(i=>[0,1,2].map(k=>()=>void mOwoce(i,k))),...Object.keys(kap).flatMap(c=>Array.from({length:KEPY},(_,i)=>()=>void mKepa(c,i)))]);
  const m=[],kr=[];/* dopiero gdy świat już stoi */
  const zasiej=()=>{/* więcej grzybów: pod co którymś drzewem, od cienistej strony */
    {const r=rng(6161);for(let i=0,n=0;i<DRZEWA.length&&n<26;i+=4){const d=DRZEWA[i];if(d.rodz===2||GRZYBY.some(q=>hypot(q[0]-d.x,q[1]-d.z)<3))continue;const a=2.6+r()*1.4,q=.50*d.s+.30+r()*.35,x=d.x+sin(a)*q,z=d.z+cos(a)*q;if(ziemia(x,z)<.2||abs(ziemia(x+.3,z)-ziemia(x-.3,z))>.3||odDrogi(x,z,1)<1.2)continue;GRZYBY.push([x,z,r()*6]);n++}}
    GRZYBY.forEach(([x,z,k],i)=>m.push({id:'s'+i,co:SETY[i%SETY.length],x,y:ziemia(x,z),z,k,g:null,i}));gdzieKrzaki().forEach((q,i)=>{X.przeszkody.push({x:q.x,z:q.z,r:.55});kr.push({...q,i,g:null});for(let k=0;k<3;k++)m.push({id:'m'+i+k,co:'mora',x:q.x,y:q.y,z:q.z,g:null,i,kk:k})})};
  const jest=id=>{const d=S().setas?.[id];return d===undefined||S().dz-d>=ODROST};let t=9;
  return{m,kr,
    regula(kto,d){const q=m.find(q=>q.id===d.i);if(!q||q.co==='matamoscas'||!jest(q.id))return;(S().setas??={})[q.id]=S().dz;dar(kto,{[q.co]:q.co==='mora'?3:1})},
    oferty(daje,patrzy,of){const byl=new Set();for(const q of m){if(hypot(q.x-ja.x,q.z-ja.z)>28||!q.g?.visible||!jest(q.id))continue;const [es,pl]=NAZWY[q.co]||RZECZY[q.co];
      if(q.co==='mora'){if(byl.has(q.i))continue;byl.add(q.i);daje(patrzy(q.x,q.y+.55,q.z,2.7,.5,[.35,.35,.6]),()=>of(es,pl,'Coge unas pocas',()=>zrob('seta',{i:q.id})));continue}
      daje(patrzy(q.x,q.y+.06,q.z,2.5,.32,[.06,.12,.24])*1.02,()=>of(es,pl,q.co==='matamoscas'?'¡No la toques!':'Coge',()=>{if(q.co==='matamoscas')return poznaj(es,pl);DZ.wez();zrob('seta',{i:q.id})}))}},
    /* nazwy na zdjęciach: tylko to, co jeszcze rośnie */
    cele(){if(ja.jask)return[];const l=[],byl=new Set();for(const q of m){const d=hypot(q.x-ja.x,q.z-ja.z);if(!q.g?.visible||!jest(q.id)||d>(q.co==='mora'?20:9))continue;const [es,pl]=NAZWY[q.co]||RZECZY[q.co];if(q.co==='mora'){if(byl.has(q.i))continue;byl.add(q.i);const o=ped((q.kk+3)%PEDY,.60);l.push({es,pl,p:V(q.x+o.x,q.y-.03+o.y,q.z+o.z),r:.12,zyje:1,dal:9})}else l.push({es,pl,p:V(q.x,q.y+.07,q.z),r:.11,zyje:1,dal:9})}
      for(const q of kr){if(q.g?.visible&&hypot(q.x-ja.x,q.z-ja.z)<20)l.push({es:'la zarza',pl:'krzak jeżyn',p:V(q.x,q.y+.45,q.z),r:.45,zyje:1,dal:20})}return l},
    /* z daleka nic się nie rysuje, a do sceny trafia dopiero, gdy ktoś podejdzie */
    tyk(dt){if((t+=dt)<.3)return;t=0;if(!m.length&&GRZYBY.length)zasiej();for(const q of m){const bl=!ja.jask&&hypot(q.x-ja.x,q.z-ja.z)<(q.co==='mora'?55:34)&&jest(q.id);if(bl&&!q.g){q.g=q.co==='mora'?mOwoce(q.i,q.kk):mKepa(q.co,q.i);q.g.position.set(q.x,q.y,q.z);q.g.rotation.y=q.k||0;scena.add(q.g)}if(q.g)q.g.visible=bl}
      for(const q of kr){const bl=!ja.jask&&hypot(q.x-ja.x,q.z-ja.z)<90;if(bl&&!q.g){q.g=mKrzak(q.i);q.g.position.set(q.x,q.y-.03,q.z);scena.add(q.g)}if(q.g)q.g.visible=bl}}}}
