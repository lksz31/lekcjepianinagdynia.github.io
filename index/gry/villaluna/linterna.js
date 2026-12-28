/* Lornetka i latarka. Lola trzyma je w starej walizce obok straganu: rano walizka jest otwarta, na noc się zamyka.
   Klika się to, co chce się kupić, rzecz idzie do koszyczka (cesta.js), a po zapłaceniu do koła ekwipunku. Następnego dnia Lola ma nową sztukę (S.maleta).
   Latarka to płaska „petaca” z lat osiemdziesiątych, z zaczepem na pasek: zapalona świeci także wtedy, gdy łapy zajmuje kilof, drabina albo lina.
   Jej światło to ten sam reflektor, który w domach robi za lampę (izbaS w gra.js), więc rzuca prawdziwe cienie. */
import * as X from './silnik.js';
import {ziemia} from './swiat.js';
import {NARZEDZIA} from './dane.js';
const {THREE,V,daj,grupa,klocek,walec,toczony,macierz,w,scena,cele,mix,kl,gl}=X,{sin,cos,PI,abs,min,max,hypot}=Math;
/* ---------- bryły: środek w połowie, przód w stronę −z (jak w rece.js) ---------- */
export const MODELE={
  linterna(swieci){const c=0x9c2f26;daj('metal',klocek(.070,.112,.026),0,0,0,0,0,0,c);for(const e of [-1,1])daj('metal',walec(.013,.013,.112,12),e*.035,0,0,0,0,0,c);daj('metal',klocek(.074,.010,.030),0,.052,0,0,0,0,0xc9c4b4);
    daj('metal',toczony([[.031,0],[.033,.004],[.033,.013],[.029,.016],[.026,.010],[0,.006]],26).rotateX(-PI/2),0,.016,-.012,0,0,0,0xd8d2c0);if(swieci===1)daj('lampaC',walec(.0262,.0262,.003,24).rotateX(PI/2),0,.016,-.0255);else{daj('metal',walec(.0262,.0262,.002,24).rotateX(PI/2),0,.016,-.024,0,0,0,0xdfe4e2);daj('lampa',new THREE.SphereGeometry(.006,8,6),0,.016,-.026)}
    daj('metal',klocek(.012,.008,.008),.0,.061,0,0,0,0,0x2a2622);daj('metal',new THREE.TorusGeometry(.013,.0022,6,16,PI),0,.057,.008,0,0,0,0xc9c4b4);daj('gladki',klocek(.018,.052,.005),0,.004,.016,0,0,0,0x5a3a24);for(let i=0;i<4;i++)daj('metal',klocek(.050,.0035,.028),0,-.022-i*.009,0,0,0,0,0x7c241d)},
  prismaticos(){for(const s of [-1,1]){daj('gladki',walec(.024,.034,.105,18),s*.040,0,-.045,0,-PI/2,0,0x2a2724);daj('gladki',walec(.021,.021,.07,16),s*.034,0,.045,0,-PI/2,0,0x2c2926);daj('metal',walec(.0355,.0355,.010,18),s*.040,0,-.098,0,PI/2,0,0xb08a4a);daj('szyba',walec(.030,.030,.004,18),s*.040,0,-.103,0,PI/2,0,0x6a90b8);daj('metal',walec(.0225,.0225,.008,16),s*.034,0,.080,0,PI/2,0,0xb08a4a);daj('gladki',walec(.0285,.0305,.05,18),s*.040,0,-.040,0,-PI/2,0,0x6b4a30)}
    daj('gladki',klocek(.05,.018,.05),0,.004,-.02,0,0,0,0x23211f);daj('metal',walec(.009,.009,.05,12),0,.010,0,0,PI/2,0,0xb08a4a)}};
/* co można kupić: miejsce w koszyku liczy cesta.js; [x,y,z układ straganu, promień, cena, jedna sztuka] */
const MAL=[-1.80,.46,.74,.42];
const wMal=(x,y,z)=>{const c=cos(MAL[3]),s=sin(MAL[3]);return[MAL[0]+x*c+z*s,MAL[1]+y,MAL[2]-x*s+z*c]};
export const COSAS={linterna:{es:'la linterna',pl:'latarka',m:[...wMal(.125,.100,.01),.15],cena:35,un:'una linterna',k:.5},
  prismaticos:{es:'los prismáticos',pl:'lornetka',m:[...wMal(-.115,.105,.0),.17],cena:70,un:'unos prismáticos',k:-.35}};
const KRAM={x:-6.6,z:9.6,k:2.5};
/* walizka na skrzynce: pudło z tektury, okute rogi, w środku wytarta podszewka */
function kufer(){const T=0x7a4a2c,R=0xc7a46a;daj('drewno',klocek(.62,.40,.44),0,.20,0,0,0,0,0x8f7048);for(const y of [.06,.20,.34])for(const e of [-1,1])daj('drewno',klocek(.66,.085,.018),0,y,e*.224,0,0,0,0xa98556);
  w(macierz(0,.40,0),()=>{daj('kolor',klocek(.60,.016,.40),0,.010,0,0,0,0,T);for(const e of [-1,1]){daj('kolor',klocek(.60,.11,.014),0,.060,e*.193,0,0,0,T);daj('kolor',klocek(.014,.11,.40),e*.293,.060,0,0,0,0,T);for(const f of [-1,1])daj('metal',klocek(.046,.046,.046),e*.281,.024,f*.181,0,0,0,R)}
    daj('kolor',klocek(.572,.050,.372),0,.040,0,0,0,0,0x9aa68c);/* zmięta chusta, na której leżą rzeczy */const g=new THREE.PlaneGeometry(.54,.35,22,16).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),b=max(abs(x)/.27,abs(z)/.175);p.setY(i,.075+.010*sin(x*31+z*14)+.008*sin(z*37-x*11)-.012*Math.pow(b,6))}g.computeVertexNormals();daj('kolor',g,0,0,0,0,0,0,0xd8c7a0);
    for(const e of [-1,1])daj('metal',klocek(.030,.034,.010),e*.16,.095,.203,0,0,0,R)})}
function wieko(){const T=0x7a4a2c,R=0xc7a46a;/* oś w (0,0,0), wieko nad pudłem, gdy obrót = 0 */daj('kolor',klocek(.60,.014,.40),0,.052,.20,0,0,0,T);for(const e of [0,1])daj('kolor',klocek(.60,.052,.014),0,.026,.007+e*.386,0,0,0,T);for(const e of [-1,1]){daj('kolor',klocek(.014,.052,.40),e*.293,.026,.20,0,0,0,T);for(const f of [.02,.38])daj('metal',klocek(.046,.030,.046),e*.281,.042,f,0,0,0,R);daj('gladki',klocek(.030,.004,.404),e*.16,.0605,.20,0,0,0,0x4c2e1a)}
  daj('kolor',klocek(.572,.006,.372),0,.043,.20,0,0,0,0x9aa68c);daj('gladki',new THREE.TorusGeometry(.055,.009,8,18,PI).rotateX(PI/2),0,.022,.402,0,0,0,0x4c2e1a);/* naklejki z podróży, wytarte */for(const [x,z,s,k,c] of [[-.12,.13,.060,.3,0xc86a3a],[.10,.26,.050,-.4,0x3f7a96],[.02,.10,.038,.1,0xe0c060]])daj('kolor',walec(s,s,.002,22),x,.0598,z,k,0,0,c)}
export function stworzLinterne({ja,P,S,osoby,kam,zrob,zapisz,DZ,poznaj,kartka,wybierz,puesto,wKadrze,wewn,jaskinia,lornetka,mow,doSiebie,noc}){
  let g=null,wk,sztuki={},p=-1,war=0,lag=null,cien=0,ciem=0;const M=()=>macierz(KRAM.x,ziemia(KRAM.x,KRAM.z),KRAM.z,KRAM.k),fig={};const _d=V(),_r=V(),_o=V(),_c=V();
  const jest=n=>{const d=S().maleta?.[n];return!(d>=S().dz)},otwarta=()=>p>=0&&p<.5;
  function postaw(){g=new THREE.Group();g.applyMatrix4(M());scena.add(g);const k=new THREE.Group();k.position.set(MAL[0],0,MAL[2]);k.rotation.y=MAL[3];g.add(k);k.add(grupa(kufer));wk=grupa(wieko);wk.position.set(0,.512,-.20);k.add(wk);for(const n in COSAS){const q=grupa(MODELE[n]);q.position.set(...COSAS[n].m.slice(0,3));q.rotation.set(-PI/2+(n==='linterna'?.18:PI/2),COSAS[n].k+MAL[3]+PI,0,'YXZ');if(n==='linterna')q.position.y+=-.004;g.add(q);sztuki[n]=q}
    g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});const c=V(MAL[0],0,MAL[2]).applyMatrix4(M());X.przeszkody.push({x:c.x,z:c.z,r:.36});
    const s=(es,pl,x,y,z,r,o={})=>cele.push({es,pl,p:V(...wMal(x,y,z)).applyMatrix4(M()),r,dal:12,...o});s('la maleta','walizka',0,.16,-.12,.20);for(const n in COSAS){const a=COSAS[n];cele.push({es:a.es,pl:a.pl,p:V(...a.m.slice(0,3)).applyMatrix4(M()),r:.085,dal:7,gdy:()=>!!sztuki[n]?.visible&&otwarta()})}}
  /* świeci albo nie; włączona zostaje na pasku, kiedy łapy biorą coś innego */
  function wlacz(wl){if(!!ja.luz===!!wl)return;ja.luz=wl?1:0;DZ.stuk();if(wl)lag=null}
  const wReku=()=>ja.narz==='linterna'&&!ja.obie,doRak=()=>{if(ja.luz){wlacz(0);if(ja.narz==='linterna')wybierz('mano',true)}else{wybierz('linterna',true);wlacz(1);poznaj('la linterna','latarka',null,true)}};
  return{COSAS,doRak,wlacz,jest,otwarta,
    /* lornetka idzie prosto do oczu */
    naOczy(){if(lornetka.jest())return lornetka.odloz();if(ja.obie)return doSiebie('Con las manos ocupadas, no puedo.');wybierz('mano',true);lornetka.naOczy();poznaj('los prismáticos','lornetka',null,true)},
    /* kliknięte przez lornetkę: nazwa tego, co jest pośrodku; w pustym miejscu lornetka idzie w dół */
    widac:()=>wKadrze(),
    nazwij(){if(ja.lor===2)return lornetka.odloz();if(!lornetka.jest())return false;const l=wKadrze().filter(q=>!q.c.czyn).map(q=>{const d=hypot(q.u-.5,(q.v-.5)*.72);return[d/max(.03,q.roz),q,d]}).filter(q=>q[0]<1.15||q[2]<.12).sort((a,b)=>a[0]-b[0]);if(!l.length)return lornetka.odloz();const c=l[0][1].c;poznaj(c.es,c.pl,null);kartka('',c.es,3600);return true},
    /* kupione w koszyczku */
    kup(n){P.narz=Object.keys(NARZEDZIA).filter(k=>k===n||P.narz.includes(k));zrob('maleta',{n});zapisz();kartka(NARZEDZIA[n][3],NARZEDZIA[n][0],5200)},
    moze:n=>jest(n)&&!P.narz.includes(n)&&!lad.has(n),
    regula(kto,d){if(!Object.hasOwn(COSAS,d.n))return false;(S().maleta??={})[d.n]=S().dz;return true},
    /* reflektor: izbaS z gra.js; zwraca true, gdy świeci latarka */
    swiec(L,dt){const cel=ja.luz&&!ja.jask?1:0;war=mix(war,cel,1-Math.exp(-dt*14));if(war<.02||wewn()){L.intensity=0;return false}
      const e=kam.matrixWorld.elements,wR=wReku();_r.set(e[0],e[1],e[2]);_d.set(-e[8],-e[9],-e[10]);
      /* w łapie idzie za wzrokiem z lekkim opóźnieniem, na pasku patrzy przed siebie */if(!wR){_d.y=max(-.75,min(.55,_d.y));_d.normalize()}if(!lag)lag=_d.clone();lag.lerp(_d,1-Math.exp(-dt*(wR?11:7))).normalize();
      /* źródło jest tuż przed soczewką, żeby nie świeciło na samą łapę */_o.set(-e[8],-e[9],-e[10]);if(wR)_o.multiplyScalar(.60).addScaledVector(_r,innerWidth<innerHeight?.12:.27).add(kam.position);else _o.copy(kam.position);_o.y-=wR?.22:.36;L.position.copy(_o);L.target.position.copy(_o).addScaledVector(lag,6);L.target.position.y+=abs(cos(ja.krok))*.06;L.target.updateMatrixWorld();
      L.color.set(0xffe6bc);L.angle=.48;L.penumbra=.9;L.distance=24;L.decay=.12;/* w dzień światło latarki ginie w słońcu */L.intensity=(jaskinia()?4.8:mix(.7,5.6,gl(0,.5,noc())))*war*(1-.03*abs(sin(ja.krok*3.1)));if(cien--<=0){cien=X.dotyk?2:1;L.shadow.needsUpdate=true}return true},
    /* latarki innych osób i własna w pokoju: zwykłe punkty światła z puli lamp */
    punkty(){const l=[];if(ja.luz&&!ja.jask&&wewn())l.push([_c.set(ja.x+sin(ja.k)*1.3,ja.y+1.1,ja.z+cos(ja.k)*1.3),3.2,0xffe0a8,6]);for(const i in osoby){const q=osoby[i];if(q.luz&&q.jest!==false&&abs(q.y-ja.y)<3.2)l.push([V(q.x+sin(q.k)*1.5,q.y+1.0,q.z+cos(q.k)*1.5),jaskinia()?9:mix(.5,11,gl(0,.5,noc())),0xffe0a8,11])}return l},
    pole:()=>({...(ja.luz?{li:wReku()?2:1}:{}),...(lornetka.jest()?{lo:1}:{})}),
    /* figury innych osób: latarka w łapie albo na piersi, lornetka przy oczach */
    lapy(i,q){const C=q.b?.chw,f=fig[i]??={};for(const [k,on] of [['linterna',q.luz],['prismaticos',q.lor]]){let m=f[k];if(m&&m.parent!==q.b.m){m.removeFromParent();m=f[k]=null}if(!on){if(m)m.visible=false;continue}if(!m){m=f[k]=grupa(()=>MODELE[k](1));q.b.m.add(m)}m.visible=true;m.scale.setScalar(1.45/(q.s||1));m.rotation.set(0,PI,0);
        if(k==='linterna'){if(q.luz===2&&C){m.position.set(.11,.555,.475);C[0].p.set(.11,.475,.42);C[0].w=1}else m.position.set(.06,.47,.345)}else{m.position.set(0,.775,.455);if(C)for(const e of [0,1]){C[e].p.set((e?-1:1)*.085,.735,.405);C[e].w=1}}}},
    oferty(daje,patrzy,of){if(!g||hypot(ja.x-KRAM.x,ja.z-KRAM.z)>12)return;const q=V(...wMal(0,.16,-.1)).applyMatrix4(g.matrix);daje(patrzy(q.x,q.y,q.z,2.8,.35)*.72,()=>of('la maleta','walizka',otwarta()?'':'Está cerrada',()=>{poznaj('la maleta','walizka',null,true)}))},
    opcje(id){if(id!=='kram')return[];const n=['linterna','prismaticos'].filter(n=>!P.narz.includes(n));if(!n.length)return[];return[{es:'¿Qué hay en la maleta?',pl:'Co jest w walizce?',f:()=>mow('kram',...(n.length>1?['Una linterna y unos prismáticos. Son de mi hermano, que ya lo ha visto todo.','Latarka i lornetka. Są mojego brata, który widział już wszystko.']:n[0]==='linterna'?['Una linterna. Con ella, la cueva se vuelve amable.','Latarka. Z nią jaskinia robi się miła.']:['Unos prismáticos. Desde aquí le cuento los pelos a una cabra.','Lornetka. Liczę przez nią stąd włosy kozie.']))}]},
    tyk(dt){if(ja.jask)return;if(!g)postaw();const c=puesto();p=p<0?c:p+(c-p)*(1-Math.exp(-dt*3));wk.rotation.x=mix(-1.86,0,gl(.25,.85,p));for(const n in sztuki)sztuki[n].visible=jest(n)&&!lad.has(n);
      if(ja.luz&&!P.narz.includes('linterna'))ja.luz=0;
      /* w ciemności na dole samo przychodzi do głowy, czego brakuje */if(!P.ciem&&!P.narz.includes('linterna')&&jaskinia()&&ja.y<-9&&(ciem+=dt)>6){P.ciem=1;zapisz();doSiebie('Qué oscuro está. Con una linterna vería mejor.')}},
    wKoszu:(n,wl)=>{wl?lad.add(n):lad.delete(n)},stan:()=>({p,war,luz:ja.luz,maleta:S().maleta})}}
const lad=new Set();   // co leży teraz w koszyczku, a nie w walizce
export const SLOWA_LINTERNA=()=>[['la pila','bateria'],['encender','zapalać, włączać'],['apagar','gasić, wyłączać'],['la maleta','walizka'],['los prismáticos','lornetka'],['la linterna','latarka']];
