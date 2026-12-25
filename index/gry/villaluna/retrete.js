/* Podwórko Zorra za wieżą: wygódka zbita z desek, a przy jej ścianie miejsce do mycia – beczka na deszczówkę, ławka z miednicą, dzbanek, mydło i ręcznik
   na gwoździu. Stoi w układzie wieży; drzwi wygódki to +z. Przestawia się jedną liczbą: GDZIE. */
import * as X from './silnik.js';
import {kij,obrecz} from './obejscia.js';
const {THREE,V,tu,daj,klocek,decha,walec,toczony,w,macierz,rng,cele}=X,{PI,sin,cos}=Math;
const r=rng(5303),odc=(k,s=.18)=>new THREE.Color(k).multiplyScalar(1-s/2+r()*s);
export const GDZIE=[-13.5,-17.5,.7,-.35,-4.75,PI/2];                                        // wieża: x, z, obrót; wygódka w jej układzie: x, z, obrót
const SZ=.55,GL=.60,HP=2.12,HT=1.84,DE=0xd2b48e,BE=0xa88a68,DR=0x9ab0a4;
export function retrete({ziemia}){const [wx,wz,wr,x0,z0,k]=GDZIE,p=V(x0,0,z0).applyMatrix4(macierz(wx,0,wz,wr)),y=ziemia(p.x,p.z);
  const S=(es,pl,x,y,z,q,o)=>{const c=V(x,y,z).applyMatrix4(tu());cele.push({es,pl,p:c,r:q,dal:22,...o})};
  w(macierz(p.x,y,p.z,wr+k),()=>{const wys=z=>HT+(HP-HT)*(z+GL)/(2*GL);
    // kamienie pod rogami, słupki, podłoga
    for(const a of [-1,1])for(const b of [-1,1]){daj('mur',klocek(.26,.22,.26),a*SZ,.02,b*GL,r(),0,0,0xc8bca8);daj('drewno',klocek(.075,wys(b*GL)-.10,.075),a*SZ,(wys(b*GL)+.10)/2,b*GL,0,0,0,BE)}
    for(let i=0;i<8;i++)daj('drewno',decha(2*SZ,.022,.142),0,.13,-GL+.08+i*.150,0,0,0,odc(BE));
    // ściany z pionowych desek: boki i tył, od frontu dwie deski przy drzwiach i nadproże
    for(const a of [-1,1])for(let i=0;i<8;i++){const z=-GL+.075+i*.150,h=wys(z)-.12;daj('drewno',decha(h,.018,.143),a*(SZ+.04),.12+h/2,z,0,0,PI/2,odc(DE))}
    for(let i=0;i<8;i++){const x=-SZ+.035+i*.147,h=HT-.12;daj('drewno',decha(h,.018,.140),x,.12+h/2,-GL-.04,PI/2,0,PI/2,odc(DE))}
    for(const a of [-1,1]){const h=HP-.14;daj('drewno',decha(h,.018,.17),a*(SZ-.045),.12+h/2,GL+.04,PI/2,0,PI/2,odc(DE))}daj('drewno',decha(2*SZ+.04,.020,.17),0,HP-.10,GL+.045,0,PI/2,0,odc(DE));
    // dach: deski na zakład, na wierzchu dwa kamienie od wiatru
    const na=Math.atan2(HP-HT,2*GL);for(let i=0;i<6;i++){const z=-GL-.20+i*.272;daj('drewno',decha(2*SZ+.42,.020,.30),0,wys(z)+.045+.012*(i%2),z,0,-na+.05,0,odc(0xb09a80,.3))}
    for(const [x,z,s] of [[-.34,-.30,1],[.30,.16,.8]])daj('mur',new THREE.IcosahedronGeometry(.10*s,1).scale(1.25,.62,1),x,wys(z)+.115,z,r()*3,0,0,0xb8b0a4);
    // ława z otworem i pokrywą, wiadro z wapnem, gazety na gwoździu
    daj('drewno',decha(2*SZ-.02,.024,.46),0,.56,-GL+.25,0,0,0,odc(DE));for(let i=0;i<3;i++)daj('drewno',decha(2*SZ-.02,.018,.140),0,.21+i*.145,-GL+.47,0,PI/2,0,odc(DE));daj('gladki',walec(.125,.125,.006,26),0,.574,-GL+.25,0,0,0,0x17120e);daj('drewno',walec(.155,.155,.022,26),.02,.70,-GL+.055,0,PI/2-.16,0,odc(BE));
    daj('metal',toczony([[0,0],[.085,0],[.112,.20],[.118,.205],[.108,.205],[.084,.012],[0,.012]],22),.36,.15,.12,0,0,0,0x8a9698);daj('kolor',walec(.094,.090,.03,20),.36,.28,.12,0,0,0,0xf2eee4);
    daj('zelazo',walec(.004,.004,.05,6),-SZ+.05,1.02,.06,0,0,PI/2);for(let i=0;i<5;i++)daj('kolor',klocek(.0025,.17,.12),-SZ+.045+i*.004,.93,.06,0,0,(r()-.5)*.10,0xe6dfcd);
    // drzwi uchylone, na dwóch zawiasach, z wyciętym księżycem
    w(macierz(-SZ+.13,.14,GL+.055,-.62),()=>{const a=2*SZ-.27,h=HP-.36;for(let i=0;i<5;i++)daj('drewno',decha(h,.018,a/5-.005),a/5*(i+.5),h/2,0,PI/2,0,PI/2,odc(DR,.14));for(const y of [.30,h-.30]){daj('drewno',decha(a-.06,.018,.09),a/2,y,-.020,0,PI/2,0,odc(DR));daj('zelazo',klocek(.30,.030,.008),.15,y,.014)}
      const d=Math.hypot(a-.12,h-.68);daj('drewno',decha(d,.016,.08),a/2,h/2,-.020,0,PI/2,0,odc(DR));
      const ks=new THREE.Shape();ks.absarc(0,0,.085,-1.25,1.25,false);ks.absarc(.052,0,.078,1.45,-1.45,true);daj('gladki',new THREE.ShapeGeometry(ks,20),a/2-.04,h-.30+.16,.0105,0,0,0,0x1a1512);
      daj('zelazo',walec(.010,.010,.10,8),a-.05,h*.50,.045);for(const e of [-1,1])daj('zelazo',walec(.007,.007,.04,6),a-.05,h*.50+e*.04,.026,0,PI/2);S('la puerta','drzwi',a/2,h*.4,.03,.4);S('la luna','księżyc',a/2,h-.14,.03,.09)});
    // miejsce do mycia przy prawej ścianie: beczka i ławka
    w(macierz(SZ+.42,0,-.28),()=>{daj('drewno',toczony([[0,0],[.205,0],[.215,.03],[.262,.36],[.215,.72],[.200,.72],[.244,.36],[.200,.06],[0,.06]],28),0,0,0,0,0,0,0xc0986c);for(const [y,q] of [[.07,.226],[.24,.258],[.48,.258],[.65,.226]])daj('zelazo',obrecz(q,.011,30).rotateX(PI/2),0,y,0);daj('gladki',walec(.200,.200,.008,28),0,.62,0,0,0,0,0x3a5a62);S('el barril','beczka',0,.40,.15,.28);S('el agua de lluvia','deszczówka',0,.63,0,.16)});
    w(macierz(SZ+.36,0,.42),()=>{for(const e of [-1,1])for(const x of [-.12,.12])kij(x*1.25,0,e*.28,x,.60,e*.24,.020,BE);for(const x of [-.095,.095])daj('drewno',decha(.74,.026,.180),x,.615,0,PI/2,0,0,odc(DE));
      daj('kolor',toczony([[0,0],[.095,0],[.17,.075],[.195,.082],[.195,.090],[.165,.086],[.09,.012],[0,.012]],32),0,.628,-.10,0,0,0,0xf4f0e6);daj('gladki',walec(.140,.128,.004,28),0,.685,-.10,0,0,0,0x9ac4cc);daj('kolor',obrecz(.194,.0045,32).rotateX(PI/2),0,.716,-.10,0,0,0,0x2f5f8a);
      daj('kolor',toczony([[0,0],[.058,0],[.078,.08],[.070,.16],[.042,.205],[.048,.245],[.054,.25],[.040,.245],[.034,.205],[0,.200]],26),.02,.628,.24,0,0,0,0xf4f0e6);daj('kolor',obrecz(.052,.009,16,PI),.02,.765,.305,PI/2,0,-PI/2,0x2f5f8a);daj('kolor',klocek(.075,.026,.048),-.12,.641,.13,.4,0,0,0xd8c87a);S('la palangana','miednica',0,.70,-.10,.17);S('la jarra','dzbanek',.02,.76,.24,.11);S('el jabón','mydło',-.12,.65,.13,.05)});
    // ręcznik na gwoździu
    {const g=new THREE.PlaneGeometry(.34,.62,14,12),q=g.attributes.position;for(let i=0;i<q.count;i++){const v=.5-q.getY(i)/.62,x=q.getX(i)*(.10+.90*Math.min(1,v*1.9));q.setX(i,x);q.setZ(i,.020+sin(q.getX(i)*46)*.013*(.4+v))}g.computeVertexNormals();daj('kolor',g,SZ+.052,1.16,.42,PI/2,0,0,0xe8dcc0);const h=g.clone().rotateY(PI);h.computeVertexNormals();daj('zelazo',walec(.005,.005,.07,6),SZ+.07,1.475,.42,0,0,PI/2);S('la toalla','ręcznik',SZ+.07,1.14,.42,.22)}
    S('el retrete','wygódka, ubikacja',0,1.3,GL,.75,{duzy:1});S('el cubo','wiadro',.36,.26,.12,.12);S('el gancho','gwóźdź, haczyk',SZ+.07,1.47,.42,.05);
    const mur=(a,b,c,d,q)=>{const n=Math.ceil(Math.hypot(c-a,d-b)/.22);for(let i=0;i<=n;i++){const m=V(a+(c-a)*i/n,0,b+(d-b)*i/n).applyMatrix4(tu());X.przeszkody.push({x:m.x,z:m.z,r:q})}};mur(-SZ,-GL,SZ,-GL,.10);mur(-SZ,-GL,-SZ,GL,.10);mur(SZ,-GL,SZ,GL,.10);mur(-SZ+.05,GL,SZ-.05,GL,.10);mur(SZ+.42,-.28,SZ+.42,-.28,.27);mur(SZ+.36,.15,SZ+.36,.68,.16)})}
/* poranne mycie: łapy do miednicy, potem do pyska. Miejsce liczy się z GDZIE, więc idzie za podwórkiem */
const LAVARSE={v:['lavarse','myć się'],zd:['El Zorro se está lavando la cara.','Zorro myje sobie pysk.'],k:[0,.72,.42],rz:{},
  r(t,u){const c=(t%4.2)/4.2,g=c<.34?0:c<.46?(c-.34)/.12:c<.80?1:c<.92?1-(c-.80)/.12:0,q=g*g*(3-2*g),tr=sin(t*13)*.022;for(const i of [0,1]){const e=i?-1:1;u.chwyt(i+1,e*(.075+.012*(1-q))+tr*(1-q),.73+.27*q+tr*q*e,.42-.18*q)}return{l:-1.1,p:-1.1,poch:.34-.20*q}}};
let tuStoi=null;
export function aseo(id,C){if(id!=='ladron'||C.h<10.2||C.h>=10.75)return null;
  tuStoi??=(()=>{const [wx,wz,wr,x0,z0,k]=GDZIE,p=V(x0,0,z0).applyMatrix4(macierz(wx,0,wz,wr)),m=macierz(p.x,0,p.z,wr+k),a=V(SZ+.36+.60,0,.32).applyMatrix4(m),b=V(SZ+.36,0,.32).applyMatrix4(m);return{x:a.x,z:a.z,k:Math.atan2(b.x-a.x,b.z-a.z)}})();
  return{...tuStoi,pilne:1,zaj:LAVARSE}}
