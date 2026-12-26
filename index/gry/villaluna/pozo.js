/* Niższe poziomy jaskini: ściany, drabiny, woda i lampy, a na łące to, co przy dźwigu się nie rusza. Z wielkiej sali schodzi się po drabinie
   do dawnego wyrobiska, a dalej drugą drabiną nad podziemną rzekę. Kształt skały i miejsca: pozo-uklad.js; kosz, korba i ciężkie bryły: torno.js.
   Dźwig stoi na łące przy (65, 81). */
import * as X from './silnik.js';
import {dodajDrabine} from './drabina.js';
import {ziemia,ziemiaD,scena,cele,przeszkody,lampy,uKrasu} from './kras-plac.js';
import {promien,DX,DZ,SALA,POZ,SIMA,BOCA,RZEKA_P,SIFON,SPADA,STRUGA,skala,dno,SIATKA,BRYLY,doRzeki,doStrugi} from './pozo-uklad.js';
import {barwaTerenu} from './swiat.js';
import {glaz,tasma,opad,scianaJ,acosK,smugaSwiatla} from './krasowe.js';
import {SOPLE} from './goteo.js';
const {THREE,V,kl,gl,mix,rng,w,macierz,daj,grupa,klocek,walec,mat,dotyk}=X,{sin,cos,PI,abs,hypot,min,max,floor,round}=Math;
const DNO=POZ[0].f,ZIEM=new THREE.Color(.78,.60,.42);let sciana=null,YL=0;
/* ---------- skała: siatka z pola skala() ---------- */
const bar=new THREE.Color(),OCH=new THREE.Color(0xa06a42),WAP=new THREE.Color(0xc4b496),BIA=new THREE.Color(0xd8cdb8),BLO=new THREE.Color(0x6e5038);
function bryla(){const H=dotyk?.38:.29,[x0,x1]=SIATKA.x,[y0,y1]=SIATKA.y,[z0,z1]=SIATKA.z,nx=round((x1-x0)/H),ny=round((y1-y0)/H),nz=round((z1-z0)/H),hx=(x1-x0)/nx,hy=(y1-y0)/ny,hz=(z1-z0)/nz,A=nx+1,B=ny+1,D=new Float32Array(A*B*(nz+1)),id=(i,j,k)=>(k*B+j)*A+i;
  // najpierw środki kostek 4×4×4: daleko od ścian nie trzeba liczyć dokładnie
  for(let k=0;k<=nz;k+=4)for(let j=0;j<=ny;j+=4)for(let i=0;i<=nx;i+=4){const c=skala(x0+(i+1.5)*hx,y0+(j+1.5)*hy,z0+(k+1.5)*hz),daleko=abs(c)>1.55;for(let c1=k;c1<min(k+4,nz+1);c1++)for(let b=j;b<min(j+4,ny+1);b++)for(let a=i;a<min(i+4,nx+1);a++)D[id(a,b,c1)]=daleko?c:skala(x0+a*hx,y0+b*hy,z0+c1*hz)}
  const p=[],c=[],n=[],u=[],ix=[],NR=new Int32Array(A*B*(nz+1)).fill(-1),e=.06;
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let s=0,X1=0,Y=0,Z=0,m=0;const q=[];for(let t=0;t<8;t++){q[t]=D[id(i+(t&1),j+(t>>1&1),k+(t>>2))];if(q[t]<0)m++}if(!m||m===8)continue;
    for(const [a,b] of [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]){if(q[a]<0===q[b]<0)continue;const t=q[a]/(q[a]-q[b]);s++;X1+=mix(a&1,b&1,t);Y+=mix(a>>1&1,b>>1&1,t);Z+=mix(a>>2,b>>2,t)}
    const x=x0+(i+X1/s)*hx,y=y0+(j+Y/s)*hy,z=z0+(k+Z/s)*hz,d0=skala(x,y,z);let a=d0-skala(x+e,y,z),b=d0-skala(x,y+e,z),g=d0-skala(x,y,z+e);const l=hypot(a,b,g)||1;a/=l;b/=l;g/=l;
    NR[id(i,j,k)]=p.length/3;p.push(x,y,z);n.push(a,b,g);u.push((x*.83+z*.71)*.3,(y+.3*(z*.83-x*.71))*.3);
    /* barwa: ławice wapienia, rdzawe zacieki, przy ziemi glina; w zagłębieniach ciemniej */
    const niz=y<-13.2,F=niz?POZ[1].f:DNO,law=.5+.5*sin(y*5.2+sin(x*.9)*1.3+sin(z*.7)*1.1),za=.5+.5*sin(x*1.7+z*2.3+sin(y*1.1)*2),wne=kl(.55+(skala(x+a*.5,y+b*.5,z+g*.5)<-.36?.45:.1)+.10*law,.4,1);
    bar.copy(niz?BIA:WAP).lerp(OCH,(niz?.18:.42)*za*za+.16*law).lerp(BLO,.75*gl(.55,.8,b)*gl(F+.7,F+.1,y)).multiplyScalar((.62+.14*law)*wne);c.push(bar.r,bar.g,bar.b)}
  const kw=(a,b,c1,d,od)=>{if(a<0||b<0||c1<0||d<0)return;od?ix.push(a,b,c1,a,c1,d):ix.push(a,c1,b,a,d,c1)};
  for(let k=1;k<nz;k++)for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){const o=D[id(i,j,k)]<0;
    if(o!==D[id(i+1,j,k)]<0)kw(NR[id(i,j-1,k-1)],NR[id(i,j,k-1)],NR[id(i,j,k)],NR[id(i,j-1,k)],!o);
    if(o!==D[id(i,j+1,k)]<0)kw(NR[id(i-1,j,k-1)],NR[id(i,j,k-1)],NR[id(i,j,k)],NR[id(i-1,j,k)],o);
    if(o!==D[id(i,j,k+1)]<0)kw(NR[id(i-1,j-1,k)],NR[id(i,j-1,k)],NR[id(i,j,k)],NR[id(i-1,j,k)],!o)}
  const G=new THREE.BufferGeometry();for(const [a,l,s] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])G.setAttribute(a,new THREE.Float32BufferAttribute(l,s));G.setIndex(ix);sciana=new THREE.Mesh(G,mat.mokra);sciana.receiveShadow=sciana.castShadow=true;scena.add(sciana)}
/* wieniec: pierścień pasów od zewnątrz do środka i w dół; r(kąt, wiersz) → [promień, wysokość] */
function wieniec(x,z,n,wier,kol,m=mat.mokra){const p=[],c=[],u=[],ix=[],W1=wier.length;wier.forEach((f,j)=>{for(let i=0;i<=n;i++){const t=i%n/n*2*PI,[r,y]=f(t),X1=x+cos(t)*r,Z1=z+sin(t)*r;p.push(X1,y,Z1);m===mat.teren?u.push((X1+DX)*.22,(Z1+DZ)*.22):u.push(i/n*2*PI*r*2.1,y*.3+r*.3);const k=kol(j,t,X1+DX,Z1+DZ,y);k.isColor?bar.copy(k):bar.setHex(k);c.push(bar.r,bar.g,bar.b);if(j&&i<n){const a=(j-1)*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1)}}});
  const G=new THREE.BufferGeometry();for(const [a,l,s] of [['position',p,3],['color',c,3],['uv',u,2]])G.setAttribute(a,new THREE.Float32BufferAttribute(l,s));G.setIndex(ix);G.computeVertexNormals();const M=new THREE.Mesh(G,m);M.receiveShadow=M.castShadow=true;scena.add(M);return M}
const fal=(t,f)=>.10*sin(t*3+f)+.06*sin(t*5+f*2.3)+.035*sin(t*11+f);
/* gdzie w tym kierunku zaczyna się ściana (układ jeziora) */
export const mur=(p,x,z,a,h=1.1)=>promien(p,x,z,a,POZ[p].f+h);
/* drabina z dwóch żerdzi i szczebli */
function drabinaG(a,b){const d=b.clone().sub(a),L=d.length(),n=floor(d.y/.30),k=Math.atan2(d.x,d.z);const kij=(p,q,r,kol)=>{const e=q.clone().sub(p),g=walec(r*.92,r,e.length(),7);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),e.normalize()));const m=p.clone().add(q).multiplyScalar(.5);daj('drewno',g,m.x,m.y,m.z,0,0,0,kol)};return{L,kij,szczeble(bx,bz){for(const e of [-1,1])kij(a.clone().add(V(bx*e*.21,0,bz*e*.21)),b.clone().add(V(bx*e*.19,0,bz*e*.19)),.030,0x8a6a48);for(let i=1;i<=n;i++){const p=a.clone().addScaledVector(d,i*.30/d.y);if(p.y>b.y-.1)break;kij(p.clone().add(V(-bx*.21,0,-bz*.21)),p.clone().add(V(bx*.21,0,bz*.21)),.017,0xa58560)}}}}
const wMape=(x,y,z)=>V(x+DX,y,z+DZ);
/* lampa oliwna na kamieniu albo na haku */
function lampa(x,y,z,moc){daj('lampaC',walec(.055,.07,.16,8),x,y+.10,z);daj('zelazo',walec(.02,.08,.05,8),x,y+.21,z);daj('zelazo',walec(.085,.085,.03,8),x,y,z);const p=V(x,y+.30,z);p.stale=1;p.moc0=moc;lampy.push(p)}
const T0=(es,pl,x,y,z,r,dal,o={})=>cele.push({es,pl,p:V(x,y,z),r,q:V(x,y,z),dal,...o});
/* na łące: niski wał z ziemi i trawy, w nim siedzą głazy, a skała zaczyna się dopiero przy samym brzegu; kolor bierze się z łąki, więc powstaje po niej (torno.js) */
export const wal=()=>uKrasu(()=>{const g=BOCA.r,n=dotyk?26:40,laka=(t,R)=>ziemiaD(BOCA.x+cos(t)*R,BOCA.z+sin(t)*R);wieniec(BOCA.x,BOCA.z,n,[t=>[g+1.55,laka(t,g+1.55)-.08],t=>[g+1.10+fal(t,3),laka(t,g+1.1)+.05],t=>[g+.66+fal(t,1),laka(t,g+.66)+.15],t=>[g+.30+fal(t,2)*.5,laka(t,g+.3)+.12],t=>[g+.12+fal(t,2)*.5,laka(t,g+.1)-.12]],(j,t,x,z,y)=>barwaTerenu(x,z,y).lerp(ZIEM,[0,.12,.62,.9,1][j]),mat.teren)});
/* ---------- budowa; wołać w uKrasu() ---------- */
export function podziemia(){const r=rng(3507);YL=ziemiaD(BOCA.x,BOCA.z);bryla();const S=SIMA[0],n=dotyk?26:40;
  // brzeg czeluści w sali
  wieniec(S.x,S.z,n,[t=>{const R=S.r+.92;return[R,ziemia(S.x+cos(t)*R,S.z+sin(t)*R)-.07]},t=>{const R=S.r+.60+fal(t,1)*.6;return[R,max(SALA,ziemia(S.x+cos(t)*R,S.z+sin(t)*R))+.05]},t=>[S.r+.24+fal(t,2)*.5,SALA+.17+fal(t,4)*.25],t=>[S.r+.03+fal(t,2)*.5,SALA+.12+fal(t,4)*.2],t=>[S.r-.05+fal(t,2)*.4,SALA-.14],t=>[S.r+.02+fal(t,3)*.3,SALA-.75]],(j,t)=>[0x9a8a70,0xa8977a,0xb3a285,0x9c8a6e,0x776552,0x5c4c3e][j]);
  for(let i=0;i<11;i++){const t=i*.571+r()*.3,R=S.r+.50+r()*.35,s=.10+r()*.16,x=S.x+cos(t)*R,z=S.z+sin(t)*R;if(cos(t)<-.75)continue;glaz(r,x,max(SALA,ziemia(x,z))+s*.25,z,s,0xb0a088,.7,1,'mokra')}
  przeszkody.push({x:S.x,z:S.z,r:S.r+.12,y:SALA});T0('la sima','czeluść, głęboka pionowa jaskinia',S.x,SALA-.3,S.z,1.0,20);
  // komin: od łąki do stropu sali; na obu końcach rozchyla się i siada na skale
  const strop=(t,R)=>{const x=BOCA.x+cos(t)*R,z=BOCA.z+sin(t)*R;return scianaJ(x,acosK(x,z)).y},g=BOCA.r,laka=(t,R)=>ziemiaD(BOCA.x+cos(t)*R,BOCA.z+sin(t)*R);
  const w1=[t=>[g+.42+fal(t,2)*.5,laka(t,g+.42)+.02],t=>[g+.24+fal(t,2)*.5,laka(t,g+.24)+.16],t=>[g+.06+fal(t,2)*.5,laka(t,g)+.10],t=>[g+fal(t,2)*.5,laka(t,g)-.12]];for(let i=1;i<=6;i++)w1.push(t=>{const u=i/7,y=mix(laka(t,g),strop(t,g+.3),u);return[g+.05+.18*sin(u*PI)*(.6+.5*sin(t*2+u*4))+fal(t,2+u*5)*.8,y]});w1.push(t=>[g+.30+fal(t,5)*.5,strop(t,g+.3)-.05],t=>[g+.95,strop(t,g+.95)-.02]);
  wieniec(BOCA.x,BOCA.z,n,w1,(j,t)=>j<2?0xc9c2ae:j<4?0xd2cab6:[0xb4a88e,0xa08e74,0x8c7a62,0x7c6a55,0x776552,0x736250,0x7a6955,0x8a7860][j-4],mat.skala);
  for(let i=0;i<24;i++){const t=i*.2618+r()*.18;if(sin(t)>.80)continue;const R=g+.46+r()*(i%2?.22:.62),s=(i%2?.12:.17)+r()*(sin(t)<-.80?.10:.24),x=BOCA.x+cos(t)*R,z=BOCA.z+sin(t)*R;glaz(r,x,laka(t,R)+s*.2,z,s,0xd8d2c2,.75)}
  przeszkody.push({x:BOCA.x,z:BOCA.z,r:g+.22,y:YL});T0('la boca de la cueva','otwór jaskini',BOCA.x,YL,BOCA.z,1.1,34);
  // światło dnia: spada kominem przez salę i czeluścią aż na dno
  const yS=strop(0,.2);smugaSwiatla(BOCA.x,yS+1.6,BOCA.z,V(.012,-1,-.02),yS+1.6-DNO-.6,.62,.98,.8);
  for(const [y,moc,zas] of [[yS-2.6,20,15],[DNO+3.1,9,8]]){const L=V(BOCA.x+.1,y,BOCA.z-.1);L.stale=1;L.moc=moc;L.kolor=0xc4d8f4;L.zas=zas;lampy.push(L)}
  // drabiny: do wyrobiska i nad rzekę
  {const a=V(S.x-S.r+.18,DNO-.04,S.z),b=V(S.x-S.r+.02,SALA+1.0,S.z);drabinaG(a,b).szczeble(0,1);daj('lina',new THREE.TorusGeometry(.035,.010,6,14),b.x-.03,SALA+.55,S.z+.20,0,0,0,0xb09a72);dodajDrabine({es:'la escalera de mano',pl:'drabina',st:wMape(a.x,DNO,a.z),sz:wMape(b.x,b.y,b.z),podl:SALA+.02,przed:wMape(a.x+.74,DNO,a.z),gora:wMape(S.x-S.r-.70,ziemia(S.x-S.r-.70,S.z),S.z),k:-PI/2})}
  {const Q=SIMA[1],F=POZ[1].f,a=V(Q.x+Q.r-.20,F-.04,Q.z),b=V(Q.x+Q.r-.02,DNO+1.0,Q.z);drabinaG(a,b).szczeble(0,1);dodajDrabine({es:'la escalera de mano',pl:'drabina',st:wMape(a.x,F,a.z),sz:wMape(b.x,b.y,b.z),podl:DNO+.02,przed:wMape(a.x-.74,dno(1,a.x-.74,a.z),a.z),gora:wMape(Q.x+Q.r+.66,dno(0,Q.x+Q.r+.66,Q.z),Q.z),k:PI/2});T0('la sima','czeluść, głęboka pionowa jaskinia',Q.x,DNO-.3,Q.z,.9,16)}
  // woda: strużki z dziur w sali spadają ze stropu i razem uciekają do drugiej czeluści
  SPADA.forEach(([x,z],i)=>{let y=DNO+1.2;while(y<DNO+4.4&&skala(x,y,z)<0)y+=.05;opad(x,y+.05,dno(0,x,z)+.03,z,.05,.10,dotyk?9:13,1,0,mat.sacz);SOPLE.push([x+.16,y-.05,z-.1,.4,dno(0,x+.16,z-.1),1]);if(!i)T0('la gotera','woda kapiąca z góry, przeciek',x,y-1.4,z,.4,14)});
  for(const l of STRUGA){const P=[];for(let i=0;i<l.length-1;i++)for(let t=0;t<1;t+=.2){const x=mix(l[i][0],l[i+1][0],t),z=mix(l[i][1],l[i+1][1],t);P.push([x,dno(0,x,z)+.055,z,.15+.05*sin(x*7+z*5)])}tasma(P,mat.strumyk,2)}
  {const [x,z]=STRUGA[1].at(-1);opad(x,DNO-.02,POZ[1].f+.02,z,.18,.13,dotyk?9:14,-.4,.9,mat.sacz)}
  // rzeka i zalany korytarz
  {const P=[],l=RZEKA_P.os;for(let i=0;i<l.length-1;i++)for(let t=0;t<1;t+=.12){P.push([mix(l[i][0],l[i+1][0],t),RZEKA_P.y,mix(l[i][1],l[i+1][1],t),RZEKA_P.r+.42])}tasma(P,mat.strumyk);
    const g1=new THREE.CircleGeometry(1,30).rotateX(-PI/2).scale(SIFON.a+.7,1,SIFON.b+.6),m=new THREE.Mesh(g1,mat.podziemne);m.position.set(SIFON.x,RZEKA_P.y+.012,SIFON.z);scena.add(m);T0('el río subterráneo','rzeka podziemna',70.2,RZEKA_P.y,80.6,1.0,24);T0('el sifón','syfon: korytarz zalany wodą aż po strop',SIFON.x+.5,RZEKA_P.y+.2,SIFON.z,.8,16)}
  // lampy zostawione przez tych, którzy tu pracowali
  const naSkale=(p,x,z,s,moc)=>{const y=dno(p,x,z);glaz(r,x,y+s*.25,z,s,p?0xc8bca4:0xa08a6c,.8,1,'mokra');przeszkody.push({x,z,r:s*.8,y,poz:-1-p-1});lampa(x,y+s*.98,z,moc)};
  naSkale(0,74.55,64.5,.34,9);naSkale(0,72.6,70.7,.36,10);naSkale(0,67.65,74.95,.32,9);naSkale(1,66.9,75.6,.34,8);naSkale(1,72.9,77.3,.40,11);
  // belki, które trzymają strop w wyrobisku, i porzucone narzędzia
  for(const [x,z,k] of [[74.1,67.25,.95],[68.75,72.0,.75]]){const y=dno(0,x,z),b=1.12,h=2.05,cx=cos(k)*b,cz=-sin(k)*b;for(const e of [-1,1])daj('drewno',walec(.075,.095,h+.3,9),x+cx*e*.86,y+h/2-.1,z+cz*e*.86,0,cz*e*-.03,cx*e*.03,0x7a5f43);daj('drewno',walec(.085,.085,2*b+.1,9).rotateZ(PI/2),x,y+h+.08,z,k,0,0,0x6e553c);for(const e of [-1,1])przeszkody.push({x:x+cx*e*.86,z:z+cz*e*.86,r:.10,y,poz:-2})}T0('la viga','belka',74.1,DNO+2.1,67.25,.5,12);
  {const A=-1.5,m=mur(0,71.2,69.3,A,.5),x=m.x-sin(A)*.40,z=m.z-cos(A)*.40,y=dno(0,x,z);w(macierz(x,y,z,A,.30),()=>{daj('drewno',walec(.018,.022,1.05,7),0,.52,0,0,0,0,0x9a7a52);daj('zelazo',new THREE.TorusGeometry(.42,.020,6,14,1.15).rotateZ(PI/2-.57),0,.60,0,.5,0,0,0x5a544e)});T0('el pico viejo','stary kilof',x,y+.6,z,.35,10)}
  // rumosz pod ścianami, a w dolnej sali nacieki
  for(let i=0;i<(dotyk?34:74);i++){const p=i%5>2?1:0,[cx,cz]=p?[70.4,78.6]:[[76.3,65.5],[71.2,69.3],[65.6,74.6]][i%3],a=r()*6.283,m=mur(p,cx,cz,a,.35);if(m.d>5)continue;const o=.12+r()*.45,x=m.x-sin(a)*o,z=m.z-cos(a)*o,s=.05+r()*r()*.26;if(p&&doRzeki(x,z)<1||!p&&(doStrugi(x,z)<.3+s||hypot(x-SIMA[1].x,z-SIMA[1].z)<1.6||hypot(x-SIMA[0].x+1,z-S.z)<.9)||BRYLY.some(q=>{const b=mur(0,q[1],q[2],q[3],.35);return!p&&hypot(b.x-x,b.z-z)<1.0}))continue;glaz(r,x,dno(p,x,z)+s*.25,z,s,p?0xc8bca4:0x9c866a,.75,1,'mokra')}
  const naciek=(x,z,y,d,g1,kier)=>{const N=dotyk?9:14,f=x*5+z*3,k=[];for(let i=0;i<=N;i++){const t=i/N,u=kier>0?g1*(.52*Math.pow(1-t,.55)+.62*Math.pow(1-t,5)):g1*Math.pow(1-t,.85);k.push(new THREE.Vector2(max(.004,u),d*t))}const q=new THREE.LatheGeometry(k,dotyk?9:13);{const p=q.attributes.position;for(let i=0;i<p.count;i++){const X1=p.getX(i),Y1=p.getY(i),Z1=p.getZ(i),a=Math.atan2(Z1,X1),t=Y1/d,m=1+.10*sin(a*3+f+Y1*4)+.07*sin(a*5+f*2)+.09*sin(Y1*15+f+sin(a*2)*.8);p.setXYZ(i,X1*m+.05*d*sin(t*2.4+f)*t,Y1,Z1*m+.04*d*sin(t*3.1+f*2)*t)}q.computeVertexNormals()}if(kier<0)q.rotateX(PI);bar.setHex(0xece2cc).multiplyScalar(.62+r()*.25);daj('mokra',q,x,y,z,r()*6,0,0,bar.clone())};
  for(let i=0;i<(dotyk?46:96);i++){const p=i%6?1:0,x=p?66.2+r()*8.6:70+r()*3,z=p?76.2+r()*5.2:68+r()*2.8,F=POZ[p].f;if(skala(x,F+1.3,z)>-.35)continue;let y=F+1.4;while(y<F+5&&skala(x,y,z)<0)y+=.05;const d=(p?.2:.12)+r()*r()*(p?1.9:.5);if(y-d<F+(doRzeki(x,z)<1.4?1.5:1.95))continue;naciek(x,z,y+.10,d,.035+d*.07,-1);
    const wo=p&&doRzeki(x,z)<.95,f=wo?RZEKA_P.y:dno(p,x,z),so=[x,y+.12-d,z,d,f,wo?1:0];if(d>.3)SOPLE.push(so);if(d>.7&&!wo&&doRzeki(x,z)>1.5&&hypot(x-68.2,z-78)>1.1&&hypot(x-67,z-76.9)>1){const h=d*(.35+r()*.5);so[4]=f-.05+h;naciek(x,z,f-.05,h,.09+h*.16,1);if(h>.4)przeszkody.push({x,z,r:.10+h*.10,y:f,poz:-3})}}
  // ślepe kraby na brzegu rzeki: białe, bez oczu
  for(const [x,z,k,s] of [[69.0,79.72,.6,1],[71.9,79.45,2.2,.8],[73.0,79.9,4.0,1.1],[70.4,79.6,5.2,.7]]){const y=dno(1,x,z);w(macierz(x,y+.02,z,k,0,0,s),()=>{const K=0xf4eee2;daj('gladki',new THREE.SphereGeometry(.042,12,8).scale(1.15,.5,.85),0,.026,0,0,0,0,K);for(const e of [-1,1]){for(let i=0;i<4;i++){const a=(i-1.5)*.42;daj('gladki',walec(.0032,.0045,.075,5).rotateZ(PI/2-.5*e),e*.066,.030,-.012+i*.014-.01,-a*e,0,0,K);daj('gladki',walec(.0022,.0032,.055,5).rotateZ(.35*e),e*(.103+abs(a)*.003),.016,-.012+i*.017-.012,-a*e,0,0,K)}daj('gladki',walec(.004,.005,.05,6).rotateX(PI/2-.3),e*.040,.026,.052,e*-.3,0,0,K);daj('gladki',new THREE.SphereGeometry(.012,8,6).scale(.8,.7,1.5),e*.044,.030,.080,0,0,0,K);daj('gladki',walec(.0012,.0016,.10,4).rotateX(PI/2-.5),e*.012,.052,.078,e*.35,0,0,K)}});if(s===1.1||s===1)T0('el cangrejo ciego','ślepy krab (żyje tylko w ciemnych jaskiniach)',x,y+.04,z,.13,7,{drobne:1})}
  // miejsca po bryłach i same bryły
  BRYLY.forEach(([t,x,z,a],i)=>{const m=mur(0,x,z,a,.42),X1=m.x-sin(a)*.10,Z1=m.z-cos(a)*.10,y=dno(0,X1-sin(a)*.3,Z1-cos(a)*.3)-.02,q=B[i]={t,i,x:X1+DX,y:y+.2,z:Z1+DZ,k:a,p:V(X1+DX,y+.2,Z1+DZ),n:V(-sin(a),0,-cos(a)),pod:[X1-sin(a)*.62+DX,y,Z1-cos(a)*.62+DZ]};
    /* gniazdo ze skał: każda siedzi tam, gdzie w tym kierunku naprawdę jest ściana */
    for(let j=0;j<11;j++){const f=(j+r()*.8)/11*PI,bo=cos(f)*(.34+r()*.22),h=.02+sin(f)*(.30+r()*.20),g=promien(0,x,z,a+bo/m.d,y+h),s=.06+r()*r()*.17,q1=s*(.25+r()*.6);if(r()<.2)continue;glaz(r,g.x-g.n[0]*q1*.6,y+h,g.z-g.n[2]*q1*.6,s,[0x9c8464,0x86705a,0xa8967a][j%3],.55+r()*.4,1,'mokra')}
    const c=new THREE.Mesh(new THREE.SphereGeometry(1,14,10).scale(.24,.20,.10),new THREE.MeshBasicMaterial({color:0x0a0806}));c.position.set(m.x-sin(a)*.03,y+.20,m.z-cos(a)*.03);c.rotation.y=a;scena.add(c);q.c=c})}
/* bryły w ścianach wyrobiska: {t – rodzaj, x, y, z, k, p, n, pod – gdzie spada, c – ciemne miejsce po niej} */
export const B=[];
/* ---------- dźwig na łące ---------- */
export const NOGI=1.72,WAL=.98,KORBA=-.64,KRAZ=2.50,SZN=-.56,STAN=[-.72,NOGI+.74],DOLEM=[-.02,SZN-.50],lakaY=()=>YL,skalaMesh=()=>sciana;
/* to, co się nie rusza; w układzie jeziora, środek w otworze */
export function dzwig(){const gr=(x,z)=>ziemiaD(BOCA.x+x,BOCA.z+z)-YL,kij=(a,b,r,k)=>{const d=b.clone().sub(a),l=walec(r*.92,r,d.length(),9);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=a.clone().add(b).multiplyScalar(.5);daj('drewno',l,m.x,m.y,m.z,0,0,0,k)},C=0x7d5f40,J=0xa07c54;
  w(macierz(BOCA.x,YL,BOCA.z),()=>{for(const e of [-1,1]){for(const s of [-.62,.62])kij(V(e*.36,gr(e*.36,NOGI+s)-.35,NOGI+s),V(e*.30,2.42,NOGI),.062,C);daj('drewno',klocek(.075,.10,.86),e*.335,WAL-.09,NOGI,0,0,0,J);daj('zelazo',new THREE.TorusGeometry(.062,.013,6,16).rotateY(PI/2),e*.335,WAL,NOGI)}
    /* wysięgnik: gruby bal, na końcu kółka, z tyłu ciężar */
    kij(V(0,1.86,NOGI+1.45),V(0,2.72,-.30),.085,C);daj('drewno',walec(.055,.055,.80,8).rotateZ(PI/2),0,2.36,NOGI,0,0,0,J);kij(V(0,1.42,NOGI),V(0,2.50,NOGI-1.05),.045,J);daj('drewno',walec(.05,.05,.70,8).rotateZ(PI/2),0,1.42,NOGI,0,0,0,J);
    for(const [x,s] of [[-.16,.24],[.17,.22],[.0,.20]])glaz(rng(90+s*100|0),x,1.52+(x?0:.24),NOGI+1.42,s,0xc8c0ae,.8);for(const e of [-1,1])daj('lina',walec(.012,.012,.62,6),e*.20,1.68,NOGI+1.40,0,.1,e*.25,0xc8b088);
    /* widełki z krążkami */
    for(const [z,q] of [[0,.12],[SZN,.10]]){for(const e of [-1,1])daj('zelazo',klocek(.02,.30,.07),e*.05,KRAZ+.09,z);if(z)daj('zelazo',klocek(.06,.05,.40),0,KRAZ+.20,z+.16)}
    T0b('la grúa','dźwig, żuraw',0,2.3,.7,.8,60);T0b('la polea','bloczek, krążek',0,KRAZ,0,.2,20);T0b('la manivela','korba',KORBA-.05,WAL,NOGI,.28,18);T0b('el torno','kołowrót',0,WAL,NOGI,.3,14)});
  for(const [x,z,r] of [[-.36,NOGI,.20],[.36,NOGI,.20],[0,NOGI+1.42,.30],[-.36,NOGI-.6,.12],[.36,NOGI-.6,.12],[-.36,NOGI+.6,.10],[.36,NOGI+.6,.12]])przeszkody.push({x:BOCA.x+x,z:BOCA.z+z,r,y:YL});
  X.WYCIETE.push({m:macierz(BOCA.x+DX,0,BOCA.z+DZ).invert().elements,a:BOCA.r+.55,b:BOCA.r+.55});X.WYDEPTANE.push([BOCA.x+DX+STAN[0],BOCA.z+DZ+STAN[1],1.3],[BOCA.x+DX-1.7,BOCA.z+DZ+.6,1.2])}
const T0b=(es,pl,x,y,z,r,dal)=>T0(es,pl,BOCA.x+x,YL+y,BOCA.z+z,r,dal);
