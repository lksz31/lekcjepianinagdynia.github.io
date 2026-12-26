/* Mielenie w młynie, które widać: ziarno zsuwa się po trzęsącym się korytku i wpada w oko kamienia, spomiędzy kamieni sypie się mąka na drewniany
   rowek, zgarniacz przy górnym kamieniu spycha ją do rynny, a rynną leci do worka na dole. Wszystko w układzie młyna (M z molino.js). */
import {THREE,V,w,macierz,daj,grupa,klocek,walec,toczony,mix,kl} from './silnik.js';
const {sin,cos,PI,sqrt,max,min,abs}=Math;
/* otwarta część obudowy (kąt: x = sin, z = cos) i dziura w rowku, pod którą zaczyna się rynna */
export const OTWARTE=[1.05,2.55],DZIURA=PI/4;
/* rynna: od podłogi piętra do worka, w promieniu i wysokości nad ziemią */
export const RYNNA={r0:.877,y0:3.04,r1:1.200,y1:1.50};
const G=9.8,BIEL=0xfaf6ea,los=(a,b)=>a+Math.random()*(b-a),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e3=new THREE.Euler(),p3=V(),s3=V();
export function stworzHarine(grM,H1,H2){
  const inst=(n,geo,kol)=>{const g=grupa(()=>daj('kolor',geo,0,0,0,0,0,0,kol)).children[0],m=new THREE.InstancedMesh(g.geometry,g.material,n);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.count=0;grM.add(m);return m},
    kulka=()=>new THREE.SphereGeometry(1,7,5),
    M={ziarno:inst(54,new THREE.SphereGeometry(1,6,5),0xd2a548),str:inst(150,kulka(),BIEL),kurtyna:inst(260,new THREE.SphereGeometry(1,5,4),BIEL),kopka:inst(40,new THREE.SphereGeometry(1,9,6),BIEL),pyl:inst(26,kulka(),BIEL)},
    poloz=(m,x,y,z,a,b,c,ry=0,rx=0)=>{m.setMatrixAt(m.count++,m4.compose(p3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,0,'YXZ')),s3.set(a,b,c)))};
  /* każdy strumień: cząstki startują po kolei, a gdy mielenie staje, te w powietrzu spadają do końca */
  const stru=(n,zycie,nowa)=>({l:Array.from({length:n},(_,i)=>({t:-i/n*zycie,gra:0})),zycie,nowa}),
    tik=(s,dt,leci,rys)=>{for(const c of s.l){c.t+=dt;if(c.t>=s.zycie||c.t>=0&&!c.gra){c.t=c.t>=s.zycie?(c.t-s.zycie)%s.zycie:c.t;c.gra=leci?1:0;if(leci)Object.assign(c,s.nowa())}if(c.gra&&c.t>=0)rys(c)}};
  const R=RYNNA,dl=Math.hypot(R.r1-R.r0,R.y0-R.y1),ur=(R.r1-R.r0)/dl,uy=-(R.y0-R.y1)/dl,OD=.62,/* tyle rynny na dole jest odkryte */C=Math.SQRT1_2,
    S={ziarno:stru(54,1.15,()=>({b:los(-.055,.055),o:los(-.010,.010),k:los(0,6),r:los(.85,1.15),d:los(.92,1.08)})),str:stru(150,.98,()=>({b:los(-1,1),c:los(-1,1),r:los(.6,1.15)})),kurtyna:stru(260,.30,()=>({a:los(OTWARTE[0]+.02,OTWARTE[1]-.02),r:los(.5,1.1)})),pyl:stru(26,5,()=>({a:los(0,6.28),q:los(.05,.30),r:los(.5,1),v:los(.04,.11)}))};
  return{
    /* wys: wysokość mąki w worku nad ziemią (na środku worka); zg: kąt zgarniacza */
    tyk(dt,{miele,v,zg,wys,gora,dol}){for(const k in M)M[k].count=0;dt=min(dt,.1);
      const szyb=kl(v/.45,0,1.2);
      if(gora){/* ziarno: .40 m po korytku, potem w dół, w oko kamienia */
        tik(S.ziarno,dt,miele,c=>{const u=c.t*c.d,T0=.80;let r,y;if(u<T0){const s=-.10+.355*(u/T0)**1.25;r=-.332+s*.971;y=H2+1.420-s*.238+.004*sin(c.k+u*30)}else{const f=u-T0;r=-.0845+.10*f;y=H2+1.359-.10*f-G/2*f*f;if(y<H2+.80)return}
          poloz(M.ziarno,(r+c.b*(u<T0?1:.35))*C+c.o,y,(r-c.b*(u<T0?1:.35))*C,.0068*c.r,.0046*c.r,.0046*c.r,c.k+u*(u<T0?3:14),u*9)});
        /* mąka spod kamienia */
        tik(S.kurtyna,dt,miele,c=>{const y=H2+.694-.10*c.t-G/2*c.t*c.t*.6;if(y<H2+.482)return;const r=.806+.05*c.t+.012*c.r;poloz(M.kurtyna,sin(c.a)*r,y,cos(c.a)*r,.0024*c.r,.006+.075*c.t,.0024*c.r)});
        /* wałek mąki w rowku: rośnie, dopóki nie nadejdzie zgarniacz, który pcha przed sobą większą kupkę */
        for(let i=0;i<40;i++){const a=OTWARTE[0]-.06+(OTWARTE[1]-OTWARTE[0]+.12)*i/39,za=(((a-zg)%(2*PI))+2*PI)%(2*PI),przed=2*PI-za,h=.010+.026*za/(2*PI)+.030*Math.exp(-(((przed-.10)/.10)**2))+.004*sin(i*2.7);poloz(M.kopka,sin(a)*.846,H2+.474,cos(a)*.846,.040-.004*sin(i*1.9),h,.030,a+PI/2)}}
      if(dol){/* rynna, a potem łuk do worka */
        tik(S.str,dt,miele,c=>{const T0=.50;let r,y,k=0;const bok=c.b*.050;if(c.t<T0){const s=(c.t/T0)**1.5*OD;r=R.r1+ur*(s-OD)-.052;y=R.y1+uy*(s-OD)+.012*0;k=1}else{const f=c.t-T0;r=R.r1-.052+.30*f;y=R.y1-1.5*f-G/2*f*f;if(y<wys-.01)return}
          const f=max(0,c.t-T0),zw=k?1:max(.34,1-f*3.2),x=r+(k?0:c.c*.010*(1+f*2)),b=bok*zw*(1-.45*min(1,c.t/T0));poloz(M.str,x*C+b*C,y,x*C-b*C,.0085*c.r*(k?1.2:1),k?.016:.016+.075*f,.0085*c.r*(k?.7:1),PI/4,k?-.207:-.06)});
        tik(S.pyl,dt,miele,c=>{const u=c.t/5,q=c.q*(1+u*.7);poloz(M.pyl,.90+sin(c.a+u*1.1)*q,wys+.06+c.v*c.t,.90+cos(c.a+u*1.1)*q,...[1,1,1].map(()=>.0032*c.r*sin(u*PI)))})}
      for(const k in M){M[k].instanceMatrix.needsUpdate=true;M[k].visible=M[k].count>0}},
    stan:()=>Object.fromEntries(Object.entries(M).map(([k,m])=>[k,m.count]))}}
/* rowek dookoła dolnego kamienia, niska burta w otwartej części i zgarniacz (rysowane w układzie młyna) */
export function rowek(H2,odc,SO,JA){
  daj('drewno',toczony([[.785,0],[.918,0],[.918,.022],[.785,.022]],64),0,H2+.450,0,0,0,0,JA);
  const [a0,a1]=OTWARTE,n=9;for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n;daj('drewno',klocek((a1-a0)*.90/n+.004,.115,.022),sin(a)*.905,H2+.487,cos(a)*.905,a,0,0,odc(SO,.08))}
  /* mąka osiadła na krawędzi dolnego kamienia */daj('kolor',new THREE.TorusGeometry(.797,.0075,6,64).rotateX(PI/2),0,H2+.684,0,0,0,0,0xe9e3d4);
  for(const a of [1.22,1.80,2.38])daj('drewno',klocek(.07,.05,.34),sin(a)*.76,H2+.424,cos(a)*.76,a,0,0,JA);
}
export function rynna(odc,SO){const R=RYNNA,dl=Math.hypot(R.r1-R.r0,R.y0-R.y1),kat=Math.atan2(R.r1-R.r0,R.y0-R.y1),r=(R.r0+R.r1)/2,y=(R.y0+R.y1)/2,C=Math.SQRT1_2;
  daj('drewno',klocek(.20,.36,.18),R.r0*C,R.y0+.17,R.r0*C,PI/4,0,0,odc(SO));
  w(macierz(r*C,y,r*C,PI/4,-kat),()=>{for(const e of [-1,1])daj('drewno',klocek(.020,dl,.135),e*.085,0,.006,0,0,0,odc(SO));daj('drewno',klocek(.19,dl,.018),0,0,-.070,0,0,0,odc(SO));daj('drewno',klocek(.19,dl-.62,.018),0,.31,.076,0,0,0,odc(SO));daj('drewno',klocek(.215,.05,.022),0,-dl/2+.62,.086,0,0,0,odc(SO));
    /* w odkrytej części cienka warstwa mąki na desce */daj('kolor',klocek(.140,.60,.006),0,-dl/2+.31,-.059,0,0,0,0xf6f1e4)})}
