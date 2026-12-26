/* Studnia w zagłębieniu przy polu Maríi: prawdziwy, głęboki szyb, woda na dnie i wiadro na kołowrocie. Wodę trzeba wyciągnąć: ktoś kręci korbą,
   wiadro zjeżdża, nabiera i wraca pełne. S.poz = {n – ile razy opuszczono wiadro, p – 1, gdy na górze czeka pełne, kto – kto kręci}. */
import {zawczasu} from './zawczasu.js';
import {graj} from './nagrania.js';
import * as X from './silnik.js';
const {THREE,V,w,macierz,daj,grupa,klocek,walec,toczony,polac,scena,slowo,przeszkoda,rng,gl,kl,mix}=X,{sin,cos,PI,hypot,min,max,floor}=Math;
export const SX=-25.5,SZ=67.6,R=.80;const LUSTRO=-3.7,WAL=1.58,GORA=.97,KORBA=-1.26,STAN=[KORBA-.10,.72];/* gdzie stoi ten, kto kręci */
const CIEMNE=0x5a4632,DREWNO=0x8d6a45;
X.WYDEPTANE.push([SX,SZ,1.9],[SX+STAN[0],SZ+STAN[1],1.15]);
/* mur o prawdziwej wielkości kamieni: r – promień, y0–y1, wn – patrzy do środka */
function obwod(r0,r1,y0,y1,wn,kol,n=28){const p=wn?[[r1,y1],[r0,y0]]:[[r0,y0],[r1,y1]],g=toczony(p,n,1),u=g.attributes.uv,a=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,floor(i/2)/n*2*PI*r1*.42,a.getY(i)*.42);daj('mur',g,0,0,0,0,0,0,kol)}
/* to, co się nie rusza; wołać w układzie studni */
export function murStudni(){
  const r=rng(661),k=new THREE.Color(),mech=new THREE.Color(.30,.40,.20);
  obwod(1.09,1.02,-.7,.34,0,0xe9e2d4);obwod(1.02,1.0,.34,.80,0,0xf4eee2);
  /* szyb: im głębiej, tym ciemniej; po drodze mech */
  for(let i=0;i<11;i++){const a=.80-i*.5,b=a-.5,u=i/10,j=mix(.86,.05,gl(0,.72,u));k.setRGB(j,j*.98,j*.94).lerp(mech,.55*gl(.08,.3,u)*(1-gl(.45,.8,u)));obwod(R,R,b,a,1,k.clone())}
  /* wieniec z osobnych kamieni, każdy trochę inny */
  const N=17;for(let i=0;i<N;i++){const a=i/N*2*PI,sz=2*PI*.95/N,q=.27+r()*.10;k.setRGB(q,q*.93,q*.80);daj('gladki',klocek(sz*.965,.125+r()*.022,.31+r()*.035),sin(a)*.93,.845,cos(a)*.93,a+(r()-.5)*.05,(r()-.5)*.04,(r()-.5)*.03,k.clone())}
  /* słupki i daszek */
  for(const q of [-1,1]){daj('drewno',klocek(.13,2.75,.13),q*1.10,.90,0,0,0,0,CIEMNE);daj('drewno',klocek(.09,.62,.09),q*.92,2.08,0,0,0,q*.62,CIEMNE);daj('zelazo',new THREE.TorusGeometry(.062,.014,6,16).rotateY(PI/2),q*1.03,WAL,0);for(const e of [-1,1])daj('drewno',klocek(.08,1.02,.08),q*1.10,2.42,e*.40,0,e*-.86,0,CIEMNE)}
  daj('drewno',klocek(2.5,.10,.10),0,2.72,0,0,0,0,CIEMNE);
  polac(0,2.80,0,2.5,1.0,.62,0);polac(0,2.80,0,2.5,1.0,.62,PI);
  przeszkoda(0,0,1.12);slowo('el pozo','studnia',0,.6,0,1,2.4)}
/* wiadro: klepki, dwie obręcze, kabłąk; dno na y=0 */
function wiadroG(){daj('drewno',toczony([[0,.03],[.125,.03],[.125,0],[.135,0],[.165,.27],[.150,.27],[.118,.045],[0,.045]],18),0,0,0,0,0,0,0xa97a4a);for(const [y,q] of [[.055,.143],[.215,.161]])daj('zelazo',new THREE.TorusGeometry(q,.007,5,24).rotateX(PI/2).scale(1,2.4,1),0,y,0);
  daj('zelazo',new THREE.TorusGeometry(.150,.008,5,20,PI),0,.245,0);for(const q of [-1,1])daj('zelazo',new THREE.SphereGeometry(.016,8,6),q*.158,.24,0)}
export function stworzStudnie({ja,P,S,nr,osoby,gosc,zrob,DZ,czas,poznaj,kartka,zapisz}){
  let g=null,os,wi,wo,li,lu,kr,zw,by=GORA,n=-1,t=99,kat=0,skrz=0,chl=0,fala=9,pch=0;const _a=V(),_b=V();
  const y0=()=>X.H(SX,SZ),swiat=(x,y,z,o=V())=>o.set(SX+x,y0()+y,SZ+z);
  function stan(){const s=S();return s?.poz||{n:0,p:0}}
  function regula(kto,d){const s=S(),q=s.poz??={n:0,p:0};if(d.co==='saca'){if(!q.p){q.p=1;q.n++}q.kto=kto;return true}if(d.co==='toma'){if(!q.p)return false;q.p=0;return true}return false}
  zawczasu('studnia',()=>{if(!g)buduj()});
  function buduj(){g=new THREE.Group();g.position.copy(swiat(0,0,0));scena.add(g);
    /* wał z korbą kręci się; nawinięty sznur jest osobno, bo na dole prawie go nie ma */
    os=grupa(()=>{daj('drewno',walec(.085,.085,1.98,14).rotateZ(PI/2),0,0,0,0,0,0,DREWNO);for(const q of [-1,1])daj('zelazo',new THREE.TorusGeometry(.088,.010,5,20).rotateY(PI/2),q*.93,0,0);daj('zelazo',walec(.017,.017,.30,8).rotateZ(PI/2),-1.12,0,0);daj('zelazo',klocek(.026,.30,.032),KORBA,-.135,0);daj('drewno',walec(.021,.024,.20,10).rotateZ(PI/2),KORBA-.11,-.27,0,0,0,0,0xb98a5a)});os.position.y=WAL;
    zw=grupa(()=>{for(let i=0;i<15;i++)daj('lina',new THREE.TorusGeometry(.098,.013,6,18).rotateY(PI/2),-.20+i*.028,0,0,0,0,.05,0xd8c49a)});os.add(zw);
    wi=grupa(wiadroG);wo=new THREE.Mesh(new THREE.CircleGeometry(.146,20).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:0x1c3a40,roughness:.05,envMapIntensity:1.5}));wo.position.y=.215;wi.add(wo);
    li=grupa(()=>daj('lina',walec(.012,.012,1,7),0,.5,0,0,0,0,0xd8c49a));
    lu=new THREE.Mesh(new THREE.CircleGeometry(R+.01,36).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:0x071416,roughness:.03,metalness:.0,envMapIntensity:1.8}));lu.position.y=LUSTRO;
    kr=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.90,1,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x9fc0c4,transparent:true,opacity:0,depthWrite:false}));m.position.y=LUSTRO+.006;return m});
    g.add(os,wi,li,lu,...kr)}
  const DOL=2.3,NAB=.7,DO_G=3.0,RAZEM=DOL+NAB+DO_G;
  /* gdzie jest dno wiadra w chwili u od puszczenia */
  const wys=u=>u<DOL?mix(GORA,LUSTRO-.02,gl(0,DOL,u)):u<DOL+NAB?LUSTRO-.02-.20*sin((u-DOL)/NAB*PI/2):mix(LUSTRO-.22,GORA,gl(DOL+NAB,RAZEM,u));
  const blisko=()=>{const k=stan().kto,q=k===nr()?ja:osoby[k];return!!q&&hypot((q.cx??q.x)-(SX+STAN[0]),(q.cz??q.z)-SZ-STAN[1])<1.5};
  function tyk(dt){if(!S())return;const d=hypot(ja.x-SX,ja.z-SZ);if(!g){if(d>140)return;buduj()}g.visible=!ja.jask&&d<140;const q=stan();
    if(n<0){n=q.n;t=99}else if(q.n!==n){n=q.n;t=0}
    const moje=q.kto===nr(),kreci=t<RAZEM&&blisko();if(kreci){const p=t;t+=dt;if(p<DOL&&t>=DOL){fala=0;if(moje)DZ.plusk()}if(p<DOL+NAB+.2&&t>=DOL+NAB+.2&&moje)DZ.plusk();
      if(moje&&(skrz-=dt)<0){skrz=.34+Math.random()*.1;graj('skrzyp',.07,{v:1.05})}}
    pch=kreci?min(1,pch+dt*4):max(0,pch-dt*3);
    const y=t<RAZEM?wys(t):GORA,pelne=q.p&&t>=DOL+NAB*.6;if(kreci)kat+=(by-y)/.30;by=y;os.rotation.x=kat;
    const bujaj=kreci||t>=RAZEM?sin(czas.value*1.7)*.018*(kreci?2.2:1):0,L=WAL-.09-y-.40;wi.position.set(sin(bujaj)*L*.5,y,0);wi.rotation.set(0,.5,t>DOL&&t<DOL+NAB?sin((t-DOL)/NAB*PI)*.7:bujaj);wo.visible=pelne;
    li.position.set(wi.position.x,y+.395,0);li.scale.y=max(.02,WAL-.09-y-.395);li.rotation.z=wi.position.x/max(.3,L);zw.scale.set(1,mix(.84,1.12,kl((y-LUSTRO)/(GORA-LUSTRO),0,1)),mix(.84,1.12,kl((y-LUSTRO)/(GORA-LUSTRO),0,1)));
    /* z pełnego wiadra kapie */if(pelne&&(chl-=dt)<0){chl=.7+Math.random()*2.2;if(fala>1.4)fala=.35}
    fala+=dt;kr.forEach((m,i)=>{const u=fala-i*.28,a=u>0&&u<1.5?1-u/1.5:0;m.visible=a>0;m.scale.setScalar(.12+max(0,u)*.46);m.material.opacity=a*.35});}
  const raczka=()=>{os.updateWorldMatrix(true,false);_a.set(KORBA-.07,-.27,0).applyMatrix4(os.matrixWorld);_b.set(KORBA-.15,-.27,0).applyMatrix4(os.matrixWorld);return[_a,_b]};
  return{regula,tyk,
    /* kto stoi przy murku i patrzy w dół, nachyla się nad szyb */
    wychyl(kam){if(!g?.visible||ja.siedzi||ja.woz||pch>.1)return;const a=SX-ja.x,b=SZ-ja.z,d=hypot(a,b),u=gl(-.34,-.85,ja.g)*gl(2.05,1.6,d)*gl(.2,.8,(sin(ja.k)*a+cos(ja.k)*b)/(d||1));if(u>0){const o=(d-.62)*u;kam.position.x+=a/d*o;kam.position.z+=b/d*o;kam.position.y+=.10*u}},
    /* łapy na korbie */
    dlonie:()=>g&&pch>.2&&stan().kto===nr()&&t<RAZEM&&!ja.ap?raczka():null,
    lapy(i,q){const C=q.b?.chw;if(!C||!g||i!==stan().kto||t>=RAZEM||pch<=0)return;const l=raczka();for(const e of [0,1]){const u=l[e],a=u.x-q.x,b=u.z-q.z,c=cos(-q.k),s=sin(-q.k);C[e].p.set((a*c+b*s)/q.s,(u.y-q.y)/q.s,(-a*s+b*c)/q.s);C[e].w=1}},
    oferty(daje,patrzy,of){if(!g?.visible||hypot(ja.x-SX,ja.z-SZ)>7)return;const q=stan(),Y=y0(),gora=t>=RAZEM;
      if(q.p&&gora){const reg=P.narz.includes('regadera')&&(P.woda||0)<12;daje(patrzy(SX,Y+GORA+.2,SZ,3,.5,[.9,.6,.9])*1.05,()=>of('el cubo','wiadro',reg?'Llena la regadera':'Bebe agua',()=>{DZ.plusk();poznaj('el cubo','wiadro',null,true);if(reg){P.woda=12;zapisz();kartka('La regadera está llena.')}else poznaj('el agua','woda',null,true);zrob('poz',{co:'toma'})}))}
      else if(gora||!blisko()){const kr=()=>{poznaj('la manivela','korba',null,true);ja.zajete=czas.value+.5;zrob('poz',{co:'saca'})},gdzie=v=>{patrzy.c=[SX+STAN[0],SZ+STAN[1],.35];return v};daje(gdzie(patrzy(SX+KORBA-.1,Y+WAL-.15,SZ,2.6,.4,[.30,.42,.42]))*1.1,()=>of('la manivela','korba','Gira la manivela',kr));daje(gdzie(patrzy(SX,Y+.9,SZ,3.2,.6,[1.35,1.0,1.1])),()=>of('el pozo','studnia','Gira la manivela',kr))}},
    cele(){if(!g?.visible||hypot(ja.x-SX,ja.z-SZ)>22)return[];const l=[],PK=(es,pl,x,y,z,r)=>l.push({es,pl,p:swiat(x,y,z,V()),r,zyje:1,dal:22});PK('el cubo','wiadro',0,by+.15,0,.24);PK('la manivela','korba',KORBA,WAL-.1,0,.26);PK('la cuerda','lina, sznur',0,(WAL+by+.4)/2,0,.2);PK('el agua','woda',0,LUSTRO,0,.8);PK('la piedra','kamień',0,.4,1.02,.4);return l},
    stan:()=>({t,by,pch,g})}}
