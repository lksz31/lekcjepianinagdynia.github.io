/* Wieża myśliwego na skraju lasu: cztery bale, kabina z desek, drabina, ławka i lornetka. Dziś nikt tu już nie poluje, wchodzi się patrzeć na lagunę i jelenie. */
import * as X from './silnik.js';
import {ziemia,podloga,sciana,sciany} from './swiat.js';
import {dodajDrabine} from './drabina.js';
const {THREE,V,rng,w,tu,macierz,daj,grupa,klocek,decha,walec,scena,cele,przeszkody,przeszkoda,WYDEPTANE}=X,{sin,cos,PI,hypot,min,max,abs,atan2}=Math;
export const WIEZA={x:-79.5,z:57,k:2.42,y:0,A:1.42,B:1.22};
const D=0xd8b48a,D2=0xc4a27e,KORA=0xb08a68;let szkla=null;
/* drąg od a do b (układ lokalny) */
function drag(a,b,r1,r2,mat='kora',kol=KORA,n=10){const p=V(...a),q=V(...b),d=q.clone().sub(p),l=d.length();w(new THREE.Matrix4().compose(p.addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(l)),V(1,1,1)),()=>daj(mat,walec(r2,r1,l,n),0,0,0,0,0,0,kol))}
export function wieza(){
  const r=rng(9292),{x,z,A,B}=WIEZA;let g=-99;for(const [a,b] of [[0,2.4],[-1.2,2.2],[1.2,2.2]])g=max(g,ziemia(x+a,z+b));const Y=WIEZA.y=g+3.15,m=macierz(x,Y,z,WIEZA.k);WYDEPTANE.push([x,z,2.5],[x,z+3.2,1.9]);
  w(m,()=>{const lok=(a,b)=>{const p=V(a,0,b).applyMatrix4(tu());return ziemia(p.x,p.z)-Y},los=(k,s=.16)=>new THREE.Color(k).multiplyScalar(1-s/2+r()*s),deski=(l,wys,gr,f)=>f(l,wys,gr);
    // nogi: grube bale, każda stoi na własnej wysokości, na płaskim kamieniu
    const N=[];for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const fx=sx*(A+.52),fz=sz*(B+.50),h=lok(fx,fz);N.push([fx,h,fz,sx*(A-.06),-.14,sz*(B-.06)]);drag([fx,h-.35,fz],[sx*(A-.06),-.10,sz*(B-.06)],.125,.095,'kora',los(KORA),12);daj('skala',new THREE.IcosahedronGeometry(.34,1).scale(1,.38,1),fx,h+.02,fz,r()*6,0,0,0xa89c88);const p=V(fx,0,fz).applyMatrix4(tu());przeszkody.push({x:p.x,z:p.z,r:.2,y:h+Y})}
    const na=(i,t)=>{const q=N[i];return[q[0]+(q[3]-q[0])*t,q[1]+(q[4]-q[1])*t,q[2]+(q[5]-q[2])*t]};
    // zastrzały: na krzyż z trzech stron, od tyłu tylko wysoko, żeby przejść do drabiny
    for(const [a,b,t1,t2] of [[1,2,.10,.90],[2,1,.12,.88],[2,3,.08,.92],[3,2,.10,.90],[3,0,.10,.90],[0,3,.12,.88],[0,1,.60,.62],[1,2,.50,.50],[3,0,.50,.50],[2,3,.46,.46]]){const p=na(a,t1),q=na(b,t2),o=1.04;drag([p[0]*o,p[1],p[2]*o],[q[0]*o,q[1],q[2]*o],.050,.042,'kora',los(0xbe9a76),8)}
    // legary i podłoga
    for(const s of [-1,1])drag([-A-.30,-.13,s*(B-.14)],[A+.30,-.13,s*(B-.14)],.075,.068,'kora',los(KORA));for(const s of [-.9,0,.9])drag([s,-.09,-B-.12],[s,-.09,B+.12],.050,.050,'kora',los(KORA),8);
    for(let i=0,p=-B;p<B-.05;i++){const s=.185+r()*.05,l=2*A+(r()-.5)*.14;daj('drewno',decha(l,.035,s-.012),(r()-.5)*.05,-.0175-r()*.006,p+s/2,(r()-.5)*.008,0,0,los(D));p+=s}podloga(0,0,0,2*A+.1,2*B+.2);
    // słupki, ściany z poziomych desek; z przodu i z boków okno na całą szerokość, z tyłu wejście
    const G=2.06,T=1.86,SL=[[-A,B,G],[A,B,G],[-A,-B,T],[A,-B,T],[-.98,-B,T],[-.20,-B,T]];for(const [a,b,h] of SL)drag([a,-.12,b],[a,h,b],.048,.042,'kora',los(KORA),9);
    const sc=(x1,z1,x2,z2,od,do_,szp=.012)=>{const l=hypot(x2-x1,z2-z1),k=atan2(-(z2-z1),x2-x1);for(let y=od;y<do_-.03;){const h=min(.165+r()*.05,do_-y);daj('drewno',decha(l+(r()-.5)*.08,h-szp,.024),(x1+x2)/2,y+h/2,(z1+z2)/2,k,0,(r()-.5)*.012,los(D2,.24));y+=h}};
    sc(-A,B,A,B,0,.88);sc(-A,B,A,B,G-.24,G);for(const s of [-1,1]){sc(s*A,-B,s*A,B,0,.88);sc(s*A,-B,s*A,B,T-.20,T-.02)}sc(-A,-B,-.98,-B,0,T);sc(-.20,-B,A,-B,0,T);sc(-.98,-B,-.20,-B,T-.10,T);
    // parapet od strony laguny
    daj('drewno',decha(2*A+.16,.032,.24),0,.895,B-.05,0,0,0,los(D));for(const s of [-1,1])daj('drewno',decha(2*B-.1,.028,.13),s*(A-.02),.89,0,PI/2,0,0,los(D));
    // jednospadowy dach z desek na zakładkę, z mchem
    const nach=atan2(G-T,2*B),dl=(2*B+.95)/cos(nach);for(const s of [-1,1])drag([s*(A-.02),T-.02-Math.tan(nach)*.42,-B-.42],[s*(A-.02),G+.03+Math.tan(nach)*.42,B+.42],.042,.042,'kora',los(KORA),8);
    for(let i=0;i<15;i++){const a=-A-.30+i*(2*A+.60)/14,dol=i%2;daj('drewno',decha(dl+(r()-.5)*.12,.022,.275),a,(G+T)/2+.055+(dol?.026:0),0,PI/2,0,nach+(r()-.5)*.006,los(i%5===2?0x9aa070:i%3?0xb09a80:0xc4b098,.2))}
    for(let i=0;i<9;i++){const a=(r()-.5)*2*A,b=(r()-.5)*2.4;daj('kolor',new THREE.SphereGeometry(.10+r()*.13,9,5).scale(1.3,.16,1),a,(G+T)/2+.09+b*Math.tan(nach),b,r()*6,-nach,0,[0x6f8a3c,0x5f7a36,0x86964a][i%3])}
    // ławka pod tylną ścianą, koc, kubek, świeczka wypalona do końca, zrzucone poroże na ścianie
    const LX=.58;daj('drewno',decha(1.50,.045,.36),LX,.46,-B+.28,0,0,0,los(D));for(const s of [-.62,.62])daj('drewno',klocek(.05,.44,.30),LX+s,.22,-B+.28,0,0,0,los(D2));
    daj('kolor',klocek(.50,.05,.33),LX+.42,.51,-B+.28,.06,0,0,0x7a3a30);daj('kolor',klocek(.48,.045,.31),LX+.42,.555,-B+.28,-.04,0,0,0x8a4636);for(const q of [-.12,.12])daj('kolor',klocek(.03,.10,.335),LX+.42+q,.532,-B+.28,.0,0,0,0xd8c088);
    daj('metal',walec(.040,.036,.085,14),-A+.30,.953,B-.04,0,0,0,0xe8e4d8);daj('kolor',new THREE.TorusGeometry(.026,.006,6,12),-A+.255,.955,B-.04,0,0,0,0x3a5a8a);
    daj('kolor',walec(.055,.062,.012,14),.98,.917,B-.04,0,0,0,0x9a8a70);daj('kolor',walec(.030,.046,.016,12),.98,.930,B-.04,0,0,0,0xf0e6cc);daj('kolor',walec(.0035,.0035,.018,5),.98,.945,B-.04,0,0,.3,0x201812);
    {const c=0xe2cba4,ga=(P,a,b)=>{const q=new THREE.CatmullRomCurve3(P.map(e=>V(...e))),t=new THREE.TubeGeometry(q,14,1,7),p=t.attributes.position;for(let i=0;i<=14;i++){const o=q.getPointAt(i/14),R=a+(b-a)*i/14;for(let j=0;j<8;j++){const e=i*8+j;p.setXYZ(e,o.x+(p.getX(e)-o.x)*R,o.y+(p.getY(e)-o.y)*R,o.z+(p.getZ(e)-o.z)*R)}}t.computeVertexNormals();daj('gladki',t,LX-.05,1.18,-B+.05,0,0,0,c)};ga([[0,0,0],[.10,.14,.05],[.12,.32,.07],[.02,.50,.06]],.026,.009);ga([[.04,.05,.02],[.16,.06,.09],[.22,.14,.12]],.018,.007);ga([[.12,.24,.06],[.24,.28,.10],[.28,.38,.10]],.017,.007);ga([[.10,.38,.07],[.18,.46,.09]],.014,.006)}
    // latarnia pod dachem
    daj('zelazo',walec(.005,.005,.16,6),1.12,T-.04,-.78);daj('zelazo',walec(.022,.055,.04,10),1.12,T-.13,-.78);const nrL=X.lampaNr('wieza',1.02,T-.26,-.66,{rodz:'wieza',kto:'',tip:[1.12,T-.24,-.78],moc0:7});daj('lampa',walec(.034,.038,.09,10),1.12,T-.19,-.78,0,0,0,nrL);daj('zelazo',walec(.046,.046,.018,10),1.12,T-.245,-.78);
    // drabina: dwie żerdzie i szczeble wpuszczone w drewno; poręcze wystają ponad podłogę
    const dx=-.59,zg=-B-.10,wych=.72,z0=zg-wych,y0=lok(dx,z0),sz=[dx,.92,zg+wych*.92/(-y0)],st=[dx,y0,z0];for(const s of [-1,1])drag([dx+s*.235,y0-.12,z0-.02],[dx+s*.225,sz[1],sz[2]],.036,.030,'kora',los(0xd0aa80),9);
    const kier=V(sz[0]-st[0],sz[1]-st[1],sz[2]-st[2]).divideScalar(sz[1]-st[1]);for(let y=y0+.30;y<-.12;y+=.30){const t=y-y0;drag([dx-.29,y,z0+kier.z*t],[dx+.29,y+(r()-.5)*.02,z0+kier.z*t],.021,.019,'kora',los(0xe0bc90),8)}
    const sw=p=>V(...p).applyMatrix4(tu()),pz=z0-.80,d=dodajDrabine({es:'la escalera de mano',pl:'drabina',st:sw(st),sz:sw(sz),podl:Y,przed:sw([dx,lok(dx,pz),pz]),gora:sw([dx,0,-B+.62])});przeszkoda(dx,z0+.12,.16);przeszkody.at(-1).y=Y+y0;
    // ściany, przez które się nie przejdzie, działają tylko na górze
    const mur=(a,b,c,e,q=.05)=>{const o=sciana(a,b,c,e,q);o.yy=Y;o.yr=1.4};mur(-A,B,A,B,.10);mur(A,-B,A,B);mur(-A,-B,-A,B);mur(-A,-B,A,-B);mur(LX-.68,-B+.28,A,-B+.28,.12);
    // słowa
    const c=(es,pl,a,y,b,R,dal,o={})=>{const p=V(a,y,b).applyMatrix4(tu());cele.push({es,pl,p,q:p.clone(),r:R,dal,...o})},nag=()=>X.kam.position.y>Y+.3;
    c('la torreta','ambona, wieżyczka myśliwego',0,1,0,1.5,60,{duzy:1});c('el peldaño','szczebel, stopień',dx,-.7,z0+kier.z*(-.7-y0),.30,9);c('el tablón','deska',.3,.45,B+.02,.3,12);c('la manta','koc',LX+.42,.55,-B+.28,.24,5,{gdy:nag});c('la taza','kubek',-A+.30,.955,B-.04,.055,3.4,{gdy:nag,drobne:1});c('la vela','świeca',.98,.93,B-.04,.055,3.2,{gdy:nag,drobne:1});c('la cornamenta','poroże',LX+.05,1.42,-B+.10,.24,5,{gdy:nag});c('el farol','latarnia, lampion',1.12,T-.18,-.78,.10,6,{gdy:nag});c('el banco','ławka',LX-.35,.44,-B+.28,.3,5,{gdy:nag});
    // lornetka leży na parapecie, okularami do środka
    szkla=grupa(()=>{for(const s of [-1,1]){daj('gladki',walec(.024,.034,.105,16),s*.040,0,.045,0,PI/2,0,0x23211f);daj('gladki',walec(.021,.021,.07,14),s*.034,0,-.045,0,PI/2,0,0x2c2926);daj('metal',walec(.0355,.0355,.010,16),s*.040,0,.098,0,PI/2,0,0xb08a4a);daj('szyba',walec(.030,.030,.004,16),s*.040,0,.103,0,PI/2,0,0x6a90b8);daj('metal',walec(.0225,.0225,.008,14),s*.034,0,-.080,0,PI/2,0,0xb08a4a)}daj('gladki',klocek(.05,.018,.05),0,.004,.02,0,0,0,0x23211f);daj('metal',walec(.009,.009,.05,10),0,.010,.0,0,PI/2,0,0xb08a4a);for(let i=0;i<12;i++){const f=i/11*PI;daj('kolor',klocek(.030,.004,.010),cos(f)*.085,-.026,-.06-sin(f)*.06,-f+PI/2,0,0,0x5a3a24)}});
    szkla.position.copy(V(.30,.946,B-.03).applyMatrix4(tu()));szkla.rotation.y=WIEZA.k+.22;scena.add(szkla);const ps=szkla.position;cele.push({es:'los prismáticos',pl:'lornetka',p:ps,q:ps,r:.10,dal:4.5,gdy:()=>szkla.visible&&nag()});
    WIEZA.lor=ps;WIEZA.law=sw([LX-.30,0,-B+.40]);WIEZA.lawk=WIEZA.k;WIEZA.drab=d;WIEZA.vel=sw([.98,.93,B-.04]);
  });
}
/* co tu można robić: spojrzeć przez lornetkę, usiąść i poczekać na jelenie */
export function stworzWieze({ja,P,DZ,poznaj,kartka,zapisz,szeptem,lapa}){
  let mas=null;const naGorze=()=>abs(ja.y-WIEZA.y)<.6&&hypot(ja.x-WIEZA.x,ja.z-WIEZA.z)<2.2;
  function dziurka(okr){if(!mas){mas=document.createElement('div');mas.id='lornetka';mas.setAttribute('aria-hidden','true');document.body.append(mas)}const W=innerWidth,H=innerHeight,R=min(H*.27,W*.30),a=W/2,b=H*.40,d=min(H*.46,R*2.3);if(okr){/* wizjer: okrągłe szkiełko, ciemniejsze przy brzegu */const r=min(H*.40,W*.44),y=H*.46;mas.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="mirG" gradientUnits="userSpaceOnUse" cx="${a}" cy="${y}" r="${r}"><stop offset=".55" stop-color="#0b0806" stop-opacity="0"/><stop offset=".90" stop-color="#0b0806" stop-opacity=".42"/><stop offset=".985" stop-color="#0b0806"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#mirG)"/></svg>`;mas.hidden=false;return}/* kształt dziurki od klucza: koło, a pod nim rozszerzający się dół */
    mas.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}"><defs><filter id="dziF" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${(R*.035).toFixed(1)}"/></filter><mask id="dziM"><rect width="${W}" height="${H}" fill="#fff"/><g fill="#000" filter="url(#dziF)"><circle cx="${a}" cy="${b}" r="${R}"/><path d="M${a-R*.40} ${b+R*.7}L${a-R*.66} ${b+d}Q${a} ${b+d+R*.12} ${a+R*.66} ${b+d}L${a+R*.40} ${b+R*.7}Z"/></g></mask></defs><rect width="${W}" height="${H}" fill="#0b0806" mask="url(#dziM)"/></svg>`;mas.hidden=false}
  function maska(wl){if(!mas){mas=document.createElement('div');mas.id='lornetka';mas.setAttribute('aria-hidden','true');document.body.append(mas)}if(wl){const W=innerWidth,H=innerHeight,R=min(H*.47,W*.37),d=R*.52,a=W/2,b=H/2;mas.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="lorG"><stop offset=".90" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="lorM"><rect width="${W}" height="${H}" fill="#fff"/><g style="mix-blend-mode:darken"><circle cx="${a-d}" cy="${b}" r="${R}" fill="url(#lorG)"/></g><g style="mix-blend-mode:darken"><circle cx="${a+d}" cy="${b}" r="${R}" fill="url(#lorG)"/></g></mask></defs><rect width="${W}" height="${H}" fill="#0b0908" mask="url(#lorM)"/></svg>`}mas.hidden=!wl}
  const odloz=()=>{if(!ja.lor)return false;ja.lor=0;ja.oko=null;maska(0);szkla.visible=true;DZ.stuk?.();return true};
  return{naGorze,odloz,jest:()=>ja.lor===1,/* oko przy dziurce od klucza: o – skąd i dokąd się patrzy (aguadores.js) */dziurka(o){ja.lor=2;ja.oko={...o,k0:o.k};ja.law=ja.idzie=null;ja.k=o.k;ja.g=o.g;dziurka(o.okr)},/* własna lornetka, gdziekolwiek się stoi */naOczy(){ja.lor=1;ja.law=null;maska(1);ja.g=max(-.5,ja.g*.6);DZ.wez()},
    oferty(daje,patrzy,of){if(!naGorze()||ja.lor)return;const L=WIEZA.lor,B=WIEZA.law,C=WIEZA.vel;
      daje(patrzy(L.x,L.y,L.z,2.4,.30,[.12,.14,.14])*1.05,()=>of('los prismáticos','lornetka','Mira por los prismáticos',()=>{ja.lor=1;ja.law=null;maska(1);szkla.visible=false;ja.g=max(-.5,ja.g*.4);DZ.wez();poznaj('los prismáticos','lornetka',null,true)}));
      daje(patrzy(C.x,C.y,C.z,2.0,.24,[.08,.10,.09]),()=>of('la vela','świeca','Mira',()=>{poznaj('la vela','świeca',null,true);szeptem('Alguien dejó arder esta vela hasta el final.')}));
      if(!ja.law)daje(patrzy(B.x,WIEZA.y+.5,B.z,2.2,.45,[.3,.4,.6]),()=>of('el banco','ławka','Siéntate y espera',()=>{ja.law={x:B.x,z:B.z,t:0,k0:ja.k};ja.idzie=null;poznaj('el banco','ławka',null,true)}))},
    /* siedzenie na ławce: każdy ruch podnosi; zwraca true, gdy się siedzi */
    siedzi(dt,l){const q=ja.law;if(!q)return false;if(q.wyj?hypot(ja.x-q.x,ja.z-q.z)>2.6||abs(ja.y-q.y)>.9:l>.3||!naGorze()){ja.law=null;return false}
      if(q.wyj&&(l>.3||q.w)){/* wstaje się krokiem w przód, a nie przez ławkę */q.w=(q.w||0)+dt;const e=1-Math.exp(-dt*9);ja.x+=(q.wyj.x-ja.x)*e;ja.z+=(q.wyj.z-ja.z)*e;ja.vx=ja.vz=0;ja.oczy+=(1.45-ja.oczy)*e;if(q.w>.42)ja.law=null;return true}q.t+=dt;const e=1-Math.exp(-dt*6);ja.x+=(q.x-ja.x)*e;ja.z+=(q.z-ja.z)*e;ja.vx=ja.vz=0;if(q.t<.9)ja.k+=atan2(sin((q.k??WIEZA.lawk)-ja.k),cos((q.k??WIEZA.lawk)-ja.k))*e,ja.g+=(-.03-ja.g)*e;ja.oczy+=((q.oc||1.16)-ja.oczy)*e;return true},
    jelenie(widac){if(widac&&!P.jel&&naGorze()){P.jel=1;zapisz();szeptem('Silencio… Han bajado los ciervos.')}}}}
