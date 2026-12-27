/* Kopalnia żelaza pod wzgórzem, oglądana z góry jak przekrój (życzenie OP: „ogarnąć tę kopalnię, w której faktycznie się kopie, czyli tę 2D”).
   Spółka kuła ją ręcznie od 1897 do 1923: chodnik z torem, stemple, boczne przodki, szyb z drabiną na niższy poziom.
   Kuć można w dowolną stronę. Skała jest jedną siatką wysokości, w której każde uderzenie naprawdę robi wyłom, a wykute przejście zostaje na zawsze.
   Stan wspólny: S.jask={p: poziom, k:{poziom: wykute pola, sześć w jednym znaku}, z:{poziom:{pole: co leży w obsuniętej ziemi}}, f:{poziom:[zapalone latarnie]}, s:{poziom: skrzynka otwarta}} */
import {THREE,V,rng,mat,macierz,w,daj,grupa,klocek,walec,scena,kl,mix,gl} from './silnik.js';
import {JASK} from './swiat.js';
const {sin,cos,PI,hypot,floor,abs,min,max,atan2,random:los}=Math;
export const KX=22,KZ=16,KR=1.8,POZIOMOW=5;
const I=(x,z)=>z*KX+x,NAST=[1,-1,KX,-KX],OBOK=[...NAST,KX+1,KX-1,-KX+1,-KX-1];
export const sr=i=>[JASK.x+(i%KX-KX/2+.5)*KR,(floor(i/KX)-KZ/2+.5)*KR];
export const pole=(x,z)=>{const a=floor((x-JASK.x)/KR+KX/2),b=floor(z/KR+KZ/2);return a<0||b<0||a>=KX||b>=KZ?-1:b*KX+a};
const brzeg=i=>{const x=i%KX,z=i/KX|0;return x<1||z<1||x>KX-2||z>KZ-2};
/* co jest w skale na kolejnych poziomach: żelazo wszędzie, miedź niżej, a złoto tylko w kwarcu, przy samym dnie */
const ZYLY=[['hierro','hierro','cobre'],['hierro','cobre','cobre','cristal'],['hierro','hierro','cobre','cristal'],['hierro','cobre','cristal','cristal'],['hierro','hierro','cobre','cristal','cristal']];

/* ---------- układ poziomu: zawsze ten sam ---------- */
const plany={};
export const plan=p=>plany[p]??=uloz(p);
function uloz(p){
  const r=rng(p*7919+135),n=(a,b)=>a+floor(r()*(b-a+1)),g=new Uint8Array(KX*KZ),lustro=p%2===0,X=x=>lustro?KX-1-x:x,tor=[];
  const sx=n(3,5),mx=n(9,12),ex=n(17,19),z1=n(9,11),z2=n(4,6),ze=2,rog=[[sx,p===1?15:13],[sx,z1],[mx,z1],[mx,z2],[ex,z2],[ex,ze]];
  for(let k=0;k<rog.length-1;k++){let [x,z]=rog[k];const [a,b]=rog[k+1],dx=Math.sign(a-x),dz=Math.sign(b-z);while(x!==a||z!==b){tor.push(I(X(x),z));x+=dx;z+=dz}}tor.push(I(X(ex),ze));for(const i of tor)g[i]=1;
  /* sala: miejsce, gdzie przeładowywano wózki */
  const s0=tor.indexOf(I(X(mx),z1)),sala=[];for(const [a,b] of [[1,0],[2,0],[1,1],[2,1],[0,1]]){const i=I(X(mx+a),z1+b);g[i]=1;sala.push(i)}
  /* boczne przodki: ślepe, z żyłą na końcu */
  const boki=[],wolny=(x,z)=>x>1&&z>1&&x<KX-2&&z<KZ-2&&!g[I(x,z)];
  for(let t=0;t<260&&boki.length<4;t++){const i=tor[n(2,tor.length-4)],x=i%KX,z=i/KX|0,[a,b]=[[1,0],[-1,0],[0,1],[0,-1]][n(0,3)],dl=n(2,4),l=[];let ok=1;for(let k=1;k<=dl+1&&ok;k++){const u=x+a*k,v=z+b*k;ok=wolny(u,v)&&(k>1?[[b,a],[-b,-a]].every(([c,d])=>!g[I(u+c,v+d)]):1);if(k<=dl)l.push(I(u,v))}if(ok&&!boki.some(q=>abs(tor.indexOf(q.od)-tor.indexOf(i))<3)){for(const q of l)g[q]=1;boki.push({od:i,l,k:[a,b]})}}
  /* żyły biegną przez skałę dalej, niż widać z chodnika */
  const ruda={},zyla=(co,x,z,a,b,dl)=>{for(let k=0;k<dl;k++){const i=I(x,z);if(!brzeg(i)&&!g[i]){ruda[i]=co;if(co==='cristal'&&p>2&&r()<.12*p-.2)ruda[i]='oro'}if(r()<.34){const c=r()<.5?1:-1;x+=b*c;z+=a*c}else{x+=a;z+=b}if(brzeg(I(x,z)))break}};
  ZYLY[p-1].forEach((co,k)=>{const q=boki[k];if(q){const e=q.l.at(-1);zyla(co,e%KX+q.k[0],(e/KX|0)+q.k[1],...q.k,n(6,9))}else{const i=tor[n(3,tor.length-3)],[a,b]=[[1,0],[-1,0],[0,1],[0,-1]].filter(([c,d])=>!g[i+c+d*KX])[0]||[1,0];zyla(co,i%KX+a,(i/KX|0)+b,a,b,n(5,8))}});
  const skrz=boki.length?boki.at(-1).l.at(-1):sala[1],szyb=p<POZIOMOW?tor.at(-1):null;
  return{p,g,tor,boki,sala,ruda,skrzynia:skrz,zejscie:szyb,start:tor[p===1?2:0],wyjscie:tor[0],zDolu:tor.at(-3),wozek:sala[3],stemple:[],lampy:[],prz:[]};
}

/* ---------- co już wykuto ---------- */
const ZN='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const nowaMina=J=>J?.k?J:{p:1,k:{},z:{},f:{},s:{}};
let pam={};
function wykute(J,p){const s=J.k?.[p]||'';if(pam[p]?.s===s)return pam[p].b;const b=new Uint8Array(KX*KZ);for(let i=0;i<s.length*6&&i<b.length;i++)b[i]=ZN.indexOf(s[i/6|0])>>i%6&1;pam[p]={s,b};return b}
const zapis=b=>{let s='';for(let i=0;i<b.length;i+=6){let n=0;for(let k=0;k<6;k++)if(b[i+k])n|=1<<k;s+=ZN[n]}return s.replace(/A+$/,'')};
const zwal=(J,p,i)=>J.z?.[p]?.[i];
const pusto=(J,l,i)=>!!l.g[i]||!!wykute(J,l.p)[i]&&!zwal(J,l.p,i);
/* co jest w tym polu: nic, gdy jest puste albo gdy to calizna, której nie ruszy kilof */
export const co=(J,l,i)=>i<0||pusto(J,l,i)||brzeg(i)?null:zwal(J,l.p,i)||l.ruda[i]||'piedra';
/* u gospodarza: pole wykute; zwraca, co z niego wypadło */
export function wykuj(J,p,i){const l=plan(p),c=co(J,l,i);if(!c)return null;if(zwal(J,p,i))delete J.z[p][i];const b=wykute(J,p).slice();b[i]=1;J.k[p]=zapis(b);return c==='piedra'&&p<3&&los()<.022?{piedra:1,reliquia:1}:{[c]:c==='piedra'?2:1}}
/* nocą czasem coś się obsunie w starych wyrobiskach i odsłoni nową rudę; nigdy na chodniku z torem ani tam, gdzie ktoś jest */
export function noc(J,zajety){for(let p=1;p<=POZIOMOW;p++){if(p===zajety||!J.k[p]||los()<.55)continue;const b=wykute(J,p),l=plan(p),m=[...b.keys()].filter(i=>b[i]&&!zwal(J,p,i)),z=J.z[p]??={};for(let k=0;k<3&&m.length>8&&Object.keys(z).length<6;k++){const i=m.splice(los()*m.length|0,1)[0],t=los();z[i]=t<.30?'piedra':t<.68?'hierro':t<.94||p<2?'cobre':'cristal'}}}

/* ---------- skała ---------- */
const N=6,MR=3,NX=(KX+2*MR)*N+1,NZ=(KZ+2*MR)*N+1,D=KR/N,WYS=1.46;
const SKALY=[[.60,.47,.35],[.60,.38,.26],[.49,.39,.34],[.40,.37,.37],[.35,.32,.38]];
const BARWA={hierro:[[.52,.17,.09],[.20,.09,.08]],cobre:[[.13,.46,.36],[.55,.27,.12]],cristal:[[.66,.62,.76],[.40,.34,.52]],oro:[[.80,.62,.24],[.68,.64,.60]]};
const szu=(x,z,s)=>(sin(x*1.7+s)*cos(z*1.3+s*2.1)+.6*sin(x*3.9+z*2.3+s*3)+.4*sin(z*6.1-x*4.7+s))/2;
const CZERN=new THREE.MeshBasicMaterial({color:0x000000,fog:false});let zb=null;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=V(),_p=V(),_c=new THREE.Color();

function skala(l){
  const n=NX*NZ,pos=new Float32Array(n*3),nor=new Float32Array(n*3),kol=new Float32Array(n*3),uv=new Float32Array(n*2),ix=[];
  for(let v=0;v<NZ;v++)for(let u=0;u<NX;u++){const k=v*NX+u,x=(u/N-MR-KX/2)*KR,z=(v/N-MR-KZ/2)*KR;pos[k*3]=JASK.x+x+.07*sin(z*5.1+u);pos[k*3+2]=z+.07*sin(x*4.7+v*1.3);uv[k*2]=x*.4;uv[k*2+1]=z*.4;if(u<NX-1&&v<NZ-1)(u+v)%2?ix.push(k,k+NX,k+1,k+1,k+NX,k+NX+1):ix.push(k,k+NX,k+NX+1,k,k+NX+1,k+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(kol,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);
  const m=new THREE.Mesh(g,mat.skala);m.frustumCulled=false;return m}
/* pełne (1) albo puste (0) pole, także poza mapą; wejście na pierwszym poziomie wychodzi na dwór */
const O=(x,z)=>{if(x<0||z<0||x>=KX||z>=KZ)return zb.l.p===1&&z>=KZ&&x===zb.l.wyjscie%KX?0:1;return zb.o[I(x,z)]};
const dwa=(f,x,z)=>{const a=floor(x),b=floor(z),u=x-a,v=z-b;return mix(mix(f(a,b),f(a+1,b),u),mix(f(a,b+1),f(a+1,b+1),u),v)};
const wmap=(x,z,t,poza)=>x<0||z<0||x>=KX||z>=KZ?poza:t[I(x,z)];
/* odległość od najbliższego pustego pola: w głąb skały nic nie widać */
function glebia(){const d=zb.d;for(let i=0;i<d.length;i++)d[i]=zb.o[i]<.5?0:9;for(let k=0;k<3;k++)for(let z=0;z<KZ;z++)for(let x=0;x<KX;x++){const i=I(x,z);let m=d[i];for(const [a,b,c] of [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4],[1,-1,1.4],[-1,1,1.4],[-1,-1,1.4]])m=min(m,wmap(x+a,z+b,d,9)+c);d[i]=m}}
function punkt(k,u,v){const pos=zb.poz,X0=pos[k*3],Z0=pos[k*3+2],x=X0-JASK.x,cx=u/N-MR-.5,cz=v/N-MR-.5,s1=szu(x,Z0,zb.l.p),oc=dwa(O,cx+.15*szu(x*1.3,Z0*1.3,4),cz+.15*szu(Z0*1.3,x*1.3,7)),s=gl(.37,.60,oc),hm=dwa((a,b)=>wmap(a,b,zb.h,1),cx,cz);
  pos[k*3+1]=s*(WYS+.17*s1)*hm+(1-s)*.035*szu(x*2,Z0*2,9)+(hm<.98?s*.12*sin(x*9+Z0*7):0)}
function barwa(k,u,v){const pos=zb.poz,x=pos[k*3]-JASK.x,z=pos[k*3+2],cx=u/N-MR-.5,cz=v/N-MR-.5,oc=dwa(O,cx,cz),s=kl(pos[k*3+1]/WYS,0,1),gm=gl(.6,2.2,dwa((a,b)=>wmap(a,b,zb.d,9),cx,cz)),n1=szu(x*1.1,z*1.1,2),n2=szu(x*4.3,z*4.1,5),b=SKALY[zb.l.p-1];
  /* ławice skały widać na ścianie jako jaśniejsze i ciemniejsze pasy */const pas=.90+.13*sin(pos[k*3+1]*9+x*.6+n1*2);let R=b[0]*pas,G=b[1]*pas,B=b[2]*pas;R*=.86+.20*n2;G*=.86+.20*n2;B*=.86+.20*n2;
  /* posadzka: zdeptany miał, przy ścianie ciemniejszy */if(s<.16){const c=1-.55*gl(.05,.42,oc),t=1-s/.16;R=mix(R,(.40+.05*n1+.05*n2)*c,t);G=mix(G,(.29+.04*n1+.05*n2)*c,t);B=mix(B,(.215+.03*n1+.05*n2)*c,t)}
  /* żyła */const a0=floor(cx),b0=floor(cz),fu=cx-a0,fv=cz-b0;let naj=0,typ=null;const W={};for(const [a,c,wg] of [[0,0,(1-fu)*(1-fv)],[1,0,fu*(1-fv)],[0,1,(1-fu)*fv],[1,1,fu*fv]]){const t=wmap(a0+a,b0+c,zb.typ,null);if(t&&t!=='piedra'){W[t]=(W[t]||0)+wg;if(W[t]>naj){naj=W[t];typ=t}}}
  if(typ&&s>.05){const q=gl(.24,.62,naj+.26*n2+.12*n1),e=gl(-.1,.5,szu(x*6,z*6+pos[k*3+1]*4,1)),[c,d]=BARWA[typ];R=mix(R,mix(c[0],d[0],e),q*.86);G=mix(G,mix(c[1],d[1],e),q*.86);B=mix(B,mix(c[2],d[2],e),q*.86)}
  /* wierzch to miejsce cięcia: krawędź jest jaśniejsza, a w głębi już tylko ciemność */const kr=gl(.80,.93,s)*(1-gl(.25,.9,gm)),c=mix(1,.035,gm)*(1+.22*kr)*(s>.8?mix(.62,1,kr):1);const q=zb.kol;q[k*3]=R*c;q[k*3+1]=G*c;q[k*3+2]=B*c}
function normalna(k,u,v){const p=zb.poz,q=zb.nor,a=p[(v*NX+max(0,u-1))*3+1],b=p[(v*NX+min(NX-1,u+1))*3+1],c=p[(max(0,v-1)*NX+u)*3+1],d=p[(min(NZ-1,v+1)*NX+u)*3+1],x=(a-b)/(2*D),z=(c-d)/(2*D),l=hypot(x,1,z);q[k*3]=x/l;q[k*3+1]=1/l;q[k*3+2]=z/l}
/* cała siatka albo tylko okolica jednego pola */
function przelicz(i=-1){let u0=0,u1=NX-1,v0=0,v1=NZ-1;if(i>=0){const x=i%KX,z=i/KX|0;u0=(x+MR-2)*N;u1=(x+MR+3)*N;v0=(z+MR-2)*N;v1=(z+MR+3)*N}
  for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++)punkt(v*NX+u,u,v);for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){normalna(v*NX+u,u,v);barwa(v*NX+u,u,v)}const a=zb.m.geometry.attributes;a.position.needsUpdate=a.normal.needsUpdate=a.color.needsUpdate=true}
const wysok=(x,z)=>{const u=kl(Math.round(((x-JASK.x)/KR+KX/2+MR)*N),0,NX-1),v=kl(Math.round((z/KR+KZ/2+MR)*N),0,NZ-1);return zb.poz[(v*NX+u)*3+1]};

/* ---------- okruchy rudy na ścianach, zwały i odłamki spod kilofa ---------- */
const bez=g=>{g=g.index?g.toNonIndexed():g;g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));g.computeVertexNormals();return g};
const kamyk=(s,f)=>{const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/s,b=p.getY(i)/s,c=p.getZ(i)/s,n=1+.22*sin(a*2.7+f)*cos(c*2.3+f)+.16*sin(b*3.9+f*2);p.setXYZ(i,p.getX(i)*n,p.getY(i)*n*.8,p.getZ(i)*n)}return bez(g)};
const RODZ={hierro:['metal',()=>kamyk(1,1),0xb06a4a,0x6a4034],cobre:['metal',()=>kamyk(1,2),0x3f9a78,0xd07a3c],cristal:['krysztal',()=>bez(new THREE.CylinderGeometry(.34,.42,2.6,6).translate(0,.7,0)),0xe4def4,0xb8a4e0],oro:['metal',()=>kamyk(1,4),0xffcf52,0xe8a82c],piedra:['skala',()=>kamyk(1,5),0x9a7c62,0x6e5646]};
function okruch(typ,x,y,z,s,nx=0,ny=1,nz=0){const o=zb.ok[typ];if(o.count>=o.instanceMatrix.count)return;_p.set(nx,ny,nz);_q.setFromUnitVectors(V.OY??=V(0,1,0),_p.normalize());_e.set((zb.r()-.5)*.9,zb.r()*6,(zb.r()-.5)*.9);_q.multiply(new THREE.Quaternion().setFromEuler(_e));o.setMatrixAt(o.count,_m.compose(_p.set(x,y,z),_q,_s.setScalar(s)));o.setColorAt(o.count,_c.setHex(RODZ[typ][zb.r()<.6?2:3]).multiplyScalar(.7+.5*zb.r()));o.count++}
function okruchy(J){for(const t in zb.ok)zb.ok[t].count=0;const l=zb.l;for(let i=0;i<KX*KZ;i++){const t=zb.typ[i];if(!t||zb.o[i]<.5||zb.d[i]>1.5)continue;zb.r=rng(i*31+l.p);const r=zb.r,[X,Z]=sr(i),x0=i%KX,z0=i/KX|0,zw=zwal(J,l.p,i);
    if(zw){for(let k=0;k<17;k++){const a=r()*6.28,d=.75*Math.sqrt(r()),s=.13+.13*r();okruch('piedra',X+cos(a)*d,wysok(X+cos(a)*d,Z+sin(a)*d)+s*.3,Z+sin(a)*d,s)}if(zw!=='piedra')for(let k=0;k<7;k++){const a=r()*6.28,d=.6*r();okruch(zw,X+cos(a)*d,wysok(X+cos(a)*d,Z+sin(a)*d)+.12,Z+sin(a)*d,zw==='cristal'?.07:.09+.05*r())}continue}
    if(t==='piedra')continue;const M=t==='cristal'?.050:t==='oro'?.058:.085;for(let k=0;k<5;k++){const x=X+(r()-.5)*1.3,z=Z+(r()-.5)*1.3;okruch(t,x,wysok(x,z)+.01,z,M*(.6+.8*r()))}
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(O(x0+a,z0+b)<.5)for(let k=0;k<7;k++){const bok=(r()-.5)*1.3,y=.18+r()*1.02;let d=.62*KR;const P=()=>[X+a*d+b*bok,Z+b*d+a*bok];while(d>.2&&wysok(...P())<y)d-=.05;const [x,z]=P();okruch(t,x,y,z,M*(.7+.9*r()),a,.35,b)}}
  for(const t in zb.ok){const o=zb.ok[t];o.visible=o.count>0;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}
const ODL=54;
function rozprysk(i,ile,od){const t=zb.typ[i]||'piedra',[X,Z]=sr(i),a=od?atan2(od.x-X,od.z-Z):0;for(let k=0;k<ile;k++){const q=zb.lot[zb.nl++%ODL],b=a+(los()-.5)*2.2,v=.9+los()*2.1,d=od?.72:los()*.7;q.t=0;q.s=.035+los()*(od?.05:.10);q.p.set(X+sin(b)*d,.35+los()*.75,Z+cos(b)*d);q.v.set(sin(b)*v,1.2+los()*2.4,cos(b)*v);q.w.set(los()*9,los()*9,los()*9);q.r.set(los()*6,los()*6,0);zb.odl.setColorAt(zb.lot.indexOf(q),_c.setHex(k%3||t==='piedra'?0x8a6e58:RODZ[t][2]).multiplyScalar(.7+los()*.5))}zb.odl.instanceColor.needsUpdate=true}

/* ---------- sprzęty: tor, stemple, latarnie, szyb, wózek ---------- */
const deska=(a,b,c,x,y,z,ry=0,rx=0,rz=0,k=0x9a7654)=>daj('drewno',klocek(a,b,c),x,y,z,ry,rx,rz,k),belka=(ra,h,x,y,z,ry=0,rx=0,rz=0,k=0x8a6a4c)=>daj('kora',walec(ra*.92,ra,h,9),x,y,z,ry,rx,rz,k);
function drabina(dl,poch){for(const q of [-.24,.24])deska(.075,dl,.075,q,dl/2*cos(poch),dl/2*sin(poch),0,poch,0,0xb08a58);for(let i=0;i<dl/.32-1;i++)deska(.50,.055,.055,0,(.25+i*.32)*cos(poch),(.25+i*.32)*sin(poch),0,poch,0,0xb08a58)}
function sprzety(l){const r=rng(l.p*53+7);l.lampy=[];l.prz=[];l.rzeczy=[];const G=grupa(()=>{
    const pkt=l.tor.map(i=>{const [x,z]=sr(i);return V(x,0,z)});if(l.p===1)pkt.unshift(V(pkt[0].x,0,pkt[0].z+KR*2));const kon=l.zejscie!=null?pkt.slice(0,-1):pkt,c=new THREE.CatmullRomCurve3(kon,false,'catmullrom',.35),dl=c.getLength(),n=Math.round(dl/.35);
    for(const s of [-.30,.30]){const q=[];for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n);q.push(V(p.x+t.z*s,.105,p.z-t.x*s))}daj('zelazo',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),n*2,.028,5).toNonIndexed(),0,0,0)}
    for(let d=.2;d<dl;d+=.58){const p=c.getPointAt(d/dl),t=c.getTangentAt(d/dl);if(r()<.07)continue;deska(.94+.1*r(),.07,.17,p.x,.04,p.z,atan2(t.x,t.z)+(r()-.5)*.12,0,0,r()<.5?0x6e5540:0x80644a)}
    {const p=c.getPointAt(1),t=c.getTangentAt(1);w(macierz(p.x,0,p.z,atan2(t.x,t.z)),()=>{belka(.10,.95,0,.30,.1,0,0,PI/2);for(const s of [-.34,.34])belka(.07,.42,s,.2,.12)})}
    /* stemple: dwa słupy i stropnica; co drugi ma hak na latarnię */
    const stempel=(i,wz,lam)=>{const [x,z]=sr(i),h=1.74+.08*r();w(macierz(x,0,z,wz?PI/2:0),()=>{for(const s of [-1,1])belka(.085+.02*r(),h,s*.80,h/2,0,r()*3,(r()-.5)*.05,s*.035);belka(.105,2.02,0,h+.07,0,0,0,PI/2+(r()-.5)*.04,0x9a785a);for(const s of [-1,1])deska(.09,.42,.07,s*.66,h-.12,0,0,0,s*.8,0x8a6a4c);
        if(lam){const s=lam;daj('zelazo',klocek(.20,.025,.025),s*.66,1.42,.0);w(macierz(s*.55,1.20,0),()=>{daj('zelazo',walec(.075,.085,.035,10),0,0,0);daj('zelazo',new THREE.ConeGeometry(.085,.07,10).toNonIndexed(),0,.215,0);for(let q=0;q<4;q++)daj('zelazo',walec(.007,.007,.17,5),cos(q*1.571)*.066,.10,sin(q*1.571)*.066);daj('zelazo',new THREE.TorusGeometry(.045,.007,5,12).toNonIndexed(),0,.27,0)})}});
      if(lam){const a=lam*.55,k=wz?PI/2:0;l.lampy.push({x:x+cos(k)*a,z:z-sin(k)*a,y:1.31,i})}};
    let licz=0;for(let k=l.p===1?1:2;k<l.tor.length-2;k++){const a=l.tor[k-1],i=l.tor[k],b=l.tor[k+1];if(a==null||b-i!==i-a||l.boki.some(q=>q.od===i)||l.sala.some(q=>NAST.some(d=>q+d===i))){continue}if(licz++%2)continue;stempel(i,abs(b-i)===1,licz%4===1?(r()<.5?1:-1):0)}
    for(const q of l.boki)stempel(q.l[0],abs(q.k[0])===1,q.l.length>2?1:0);
    /* sala: wózek, który wypadł z szyn i został bez koła, beczka, łopata pod ścianą */
    {const [x,z]=sr(l.wozek);l.prz.push([x,z,.74]);l.rzeczy.push(['la vagoneta','wagonik kopalniany',x,z,'A la vagoneta le falta una rueda.']);w(macierz(x,.02,z,.5+l.p),()=>w(macierz(0,.06,0,0,.05,.16),()=>{
        for(const s of [-1,1]){daj('zelazo',klocek(.06,.62,1.16),s*.40,.72,0,0,0,-s*.12);daj('zelazo',klocek(.74,.62,.06),0,.72,s*.57,0,s*.12,0);daj('zelazo',klocek(.07,.09,1.34),s*.30,.32,0)}daj('zelazo',klocek(.74,.05,1.10),0,.44,0);
        for(const [a,b] of [[-1,-1],[1,-1],[1,1]])daj('zelazo',walec(.19,.19,.06,18),a*.36,.20,b*.40,0,0,PI/2);for(let i=0;i<26;i++)daj('metal',kamyk(.07+.08*r(),i),(r()-.5)*.62,.88+.12*r(),(r()-.5)*.98,r()*6,r()*6,0,[0x8a4a34,0x5a342c,0xa05a3c][i%3])}));daj('zelazo',walec(.19,.19,.06,18),x+.92,.05,z+.45,0,.10,0)}
    {const [x,z]=sr(l.sala[1]);l.prz.push([x+.42,z-.5,.32]);w(macierz(x+.42,0,z-.5),()=>{daj('drewno',walec(.25,.25,.62,14),0,.31,0,0,0,0,0x8a6646);for(const y of [.13,.50])daj('zelazo',new THREE.TorusGeometry(.257,.014,5,20).toNonIndexed().rotateX(PI/2),0,y,0);daj('szyba',new THREE.CircleGeometry(.225,18).rotateX(-PI/2),0,.625,0)});l.rzeczy.push(['el barril','beczka',x+.42,z-.5,'El barril está lleno de agua.'])}
    {const q=l.boki[0];if(q){const [x,z]=sr(q.l.at(-1)),a=q.k[0],b=q.k[1];w(macierz(x+b*.58,0,z+a*.58,atan2(-b,-a)+.4),()=>{deska(.045,1.25,.045,0,.62,0,0,-.22,0,0xb08a58);daj('metal',klocek(.24,.30,.02),0,.10,.13,0,-.35,0,0x8a7a70)});l.rzeczy.push(['la pala','łopata',x+b*.58,z+a*.58,'Alguien dejó aquí su pala.'])}}
    /* podziemne kałuże */
    if(l.p>1)for(let k=0;k<2;k++){const i=l.boki[k+1]?.l[0]??l.sala[4],[x,z]=sr(i),n=14,s=new THREE.Shape();for(let q=0;q<=n;q++){const a=q/n*6.283,R=.50+.12*sin(a*2+k)+.08*sin(a*3+l.p);s[q?'lineTo':'moveTo'](cos(a)*R,sin(a)*R*.8)}daj('szyba',new THREE.ShapeGeometry(s).rotateX(-PI/2).toNonIndexed(),x+.1,.036,z);l.rzeczy.push(['el charco','kałuża',x+.1,z,'El agua cae del techo, gota a gota.'])}
    /* szyb z drabiną i kołowrotem */
    if(l.zejscie!=null){const [x,z]=sr(l.zejscie);w(macierz(x,0,z),()=>{daj('kolor',new THREE.CircleGeometry(.60,26).rotateX(-PI/2).toNonIndexed(),0,.05,0,0,0,0,0x050403);for(const [a,b,c,d] of [[0,-.68,1.6,0],[0,.68,1.6,0],[-.70,0,1.2,1],[.70,0,1.2,1]])deska(d?.20:c,.09,d?c:.20,a,.06,b,0,0,0,0x7e6248);w(macierz(0,-.55,-.20),()=>drabina(1.75,-.18));
        for(const s of [-1,1])belka(.06,1.35,s*.74,.67,.30,0,0,-s*.06);belka(.085,1.42,0,1.18,.30,0,0,PI/2,0x9a785a);for(let q=0;q<7;q++)daj('lina',new THREE.TorusGeometry(.10,.018,5,14).toNonIndexed().rotateY(PI/2),-.12+q*.036,1.18,.30);daj('zelazo',klocek(.03,.34,.03),.80,1.05,.30)})}
    /* z góry schodzi się po drabinie opartej o ścianę */
    if(l.p>1){const [x,z]=sr(l.start);w(macierz(x,0,z+.45),()=>drabina(2.3,.24))}
    {const [x,z]=sr(l.skrzynia);l.prz.push([x,z,.52])}});
  scena.add(G);return G}
/* żelazna skrzynka z kłódką, zostawiona przez górników */
const skrzynka=(l,otw)=>{const g=grupa(()=>{daj('drewno',klocek(.86,.40,.52),0,.21,0,0,0,0,0x7a5636);for(const q of [-.36,.36])daj('zelazo',klocek(.05,.42,.54),q,.21,0);if(otw){w(macierz(0,.42,-.26,0,-1.25),()=>{daj('drewno',klocek(.86,.07,.52),0,.0,.26,0,0,0,0x86603e);for(const q of [-.36,.36])daj('zelazo',klocek(.05,.09,.54),q,0,.26)})}else{daj('drewno',klocek(.88,.08,.54),0,.45,0,0,0,0,0x86603e);for(const q of [-.36,.36])daj('zelazo',klocek(.05,.10,.56),q,.45,0);daj('metal',klocek(.10,.12,.04),0,.33,.29,0,0,0,0xb08a48);daj('zelazo',new THREE.TorusGeometry(.035,.009,5,12).toNonIndexed(),0,.41,.29)}}),[x,z]=sr(l.skrzynia),q=l.boki.at(-1)?.k||[0,1];g.position.set(x,0,z);g.rotation.y=atan2(-q[0],-q[1]);scena.add(g);return g};

/* ---------- poziom na ekranie ---------- */
function buduj(p){const l=plan(p);zb={p,l,o:new Float32Array(KX*KZ),h:new Float32Array(KX*KZ).fill(1),d:new Float32Array(KX*KZ),typ:[],an:{},nl:0,r:rng(p),kl:null};zb.m=skala(l);const a=zb.m.geometry.attributes;zb.poz=a.position.array;zb.nor=a.normal.array;zb.kol=a.color.array;scena.add(zb.m);zb.G=sprzety(l);zb.zamk=skrzynka(l,0);zb.otw=skrzynka(l,1);
  zb.ok={};for(const t in RODZ){const o=new THREE.InstancedMesh(RODZ[t][1](),mat[RODZ[t][0]],t==='piedra'?150:420);o.frustumCulled=false;o.count=0;o.setColorAt(0,_c.setHex(0xffffff));zb.ok[t]=o;scena.add(o)}
  zb.odl=new THREE.InstancedMesh(kamyk(1,3),mat.skala,ODL);zb.odl.frustumCulled=false;zb.lot=Array.from({length:ODL},()=>({t:9,s:0,p:V(),v:V(),w:V(),r:new THREE.Euler()}));for(let i=0;i<ODL;i++){zb.odl.setMatrixAt(i,_m.makeScale(0,0,0));zb.odl.setColorAt(i,_c.setHex(0xffffff))}scena.add(zb.odl);zb.tlo=new THREE.Mesh(new THREE.PlaneGeometry(260,260).rotateX(-PI/2).translate(JASK.x,-.4,0),CZERN);scena.add(zb.tlo);
  /* płomienie latarni: osobno, bo zapala się je ręką */zb.pl=l.lampy.map(q=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.052,10,8).scale(1,1.45,1),mat.lampaC);m.geometry.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(m.geometry.attributes.position.count*3).fill(1),3));m.position.set(q.x,q.y,q.z);scena.add(m);return m})}
export function pokaz(J){if(!zb||zb.p!==J.p){ukryj();buduj(J.p)}const l=zb.l,k=(J.k[l.p]||'')+JSON.stringify(J.z?.[l.p]||0);if(zb.kl!==k){const nowy=zb.kl===null,zm=[];zb.kl=k;for(let i=0;i<KX*KZ;i++){const p=pusto(J,l,i),t=co(J,l,i),z=zwal(J,l.p,i),o=p?0:1;if(!nowy&&(zb.o[i]>.5)!==!!o){zm.push(i);if(!o){zb.an[i]=1;rozprysk(i,24)}}if(nowy||!zb.an[i])zb.o[i]=o;if(nowy||zb.typ[i]!==t&&!p)zb.h[i]=z?.46:1;zb.typ[i]=p&&zb.an[i]?zb.typ[i]:t}
    if(nowy||zm.length>4){zb.an={};for(const i of zm)zb.o[i]=pusto(J,l,i)?0:1;glebia();przelicz()}okruchy(J)}
  const ot=!!J.s?.[l.p];zb.zamk.visible=!ot;zb.otw.visible=ot;zb.pl.forEach((m,i)=>m.visible=!!J.f?.[l.p]?.includes(i));return l}
export function ukryj(){if(!zb)return;for(const g of [zb.G,zb.zamk,zb.otw,zb.m,zb.odl,zb.tlo,...Object.values(zb.ok),...zb.pl]){scena.remove(g);g.traverse(m=>m.geometry?.dispose());g.dispose?.()}zb=null}
/* uderzenie kilofa: n z trzech */
export function uderz(i,n,ja){if(!zb||!zb.typ[i])return;const z=zb.h[i]<.5;zb.h[i]=z?.40-.08*n:1-.20*n;przelicz(i);rozprysk(i,7,ja);zb.drzy=.12}
/* co klatkę: ostatnie uderzenie zawala skałę, a odłamki lecą i leżą chwilę na ziemi */
export function tyk(dt,J){if(!zb)return;let kon=0;for(const i in zb.an){zb.an[i]-=dt/.26;const u=max(0,zb.an[i]);zb.o[i]=u<=0?0:1;zb.h[i]=u<=0?1:.45*u;if(u<=0){delete zb.an[i];zb.typ[i]=null;glebia();kon=1}przelicz(+i)}if(kon)okruchy(J);
  let rusz=0;zb.lot.forEach((q,i)=>{if(q.t>2.6)return;rusz=1;q.t+=dt;q.v.y-=9.4*dt;q.p.addScaledVector(q.v,dt);const y=(wysok(q.p.x,q.p.z)>.6?0:max(0,wysok(q.p.x,q.p.z)))+q.s*.5;if(q.p.y<y){q.p.y=y;q.v.y*=-.25;q.v.x*=.45;q.v.z*=.45;q.w.multiplyScalar(.4)}q.r.x+=q.w.x*dt;q.r.y+=q.w.y*dt;zb.odl.setMatrixAt(i,q.t>2.6?_m.makeScale(0,0,0):_m.compose(q.p,_q.setFromEuler(q.r),_s.setScalar(q.s*(1-gl(1.9,2.6,q.t)))))});if(rusz)zb.odl.instanceMatrix.needsUpdate=true}
/* czy da się tu stanąć */
export function stoi(l,J,x,z){for(const [a,b] of [[.36,0],[-.36,0],[0,.36],[0,-.36]]){const i=pole(x+a,z+b);if(i<0||!pusto(J,l,i))return false}for(const [a,b,r] of l.prz)if(hypot(x-a,z-b)<r+.22)return false;return true}

/* ---------- światło: przy postaci i przy zapalonych latarniach, a przy wyjściu dzień ---------- */
export function swiatla(ja,L,J,t,dzien){const l=zb?.l,q=[];if(l){(J.f?.[l.p]||[]).forEach(i=>{const m=l.lampy[i];if(m)q.push([hypot(m.x-ja.x,m.z-ja.z),m.x,1.62,m.z,15+1.3*sin(t*9+i*2)+.9*sin(t*17+i),0xffa24e,9])});if(l.p===1&&dzien>.03){const [x,z]=sr(l.wyjscie);q.push([hypot(x-ja.x,z-ja.z)*.7,x,2.6,z+1.7,46*dzien,0xdfeaff,11])}}q.sort((a,b)=>a[0]-b[0]);
  L.forEach((s,j)=>{if(!j){s.intensity=34+1.5*sin(t*7);s.distance=13;s.color.set(0xffb878);s.position.set(ja.x,3.0,ja.z+.9);return}const m=q[j-1];s.intensity=m?m[4]:0;if(m){s.distance=m[6];s.color.set(m[5]);s.position.set(m[1],m[2],m[3])}})}

/* ---------- co można zrobić ---------- */
const cicho=(o,tak)=>{if(tak)o.cicho=1;return o};
export function oferty(l,J,ja,W,daje,blisko,of,G){const x0=W?W.x:ja.x,z0=W?W.z:ja.z,s=pole(x0,z0),kx=s%KX,kz=s/KX|0;
  if(s>=0)for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=kx+a,z=kz+b;if(x<0||z<0||x>=KX||z>=KZ)continue;const i=I(x,z),c=co(J,l,i);if(c&&NAST.some(d=>pusto(J,l,i+d)))daje(blisko(...sr(i),2),()=>cicho(of(...G.RZECZY[c].slice(0,2),G.pico?'Golpea con el pico':'',()=>G.kop(i),()=>G.pico&&ja.jask&&!!co(J,l,i)),/* skałę ma się wszędzie: kto ją już zna, nie ogląda karteczki przy każdym kroku */c==='piedra'&&G.zna('la piedra')))}
  if(!J.s?.[l.p])daje(blisko(...sr(l.skrzynia),2.1)+.5,()=>of('la caja','skrzynka','Ábrela: la cerradura sabe una palabra',G.skrzynia));
  l.lampy.forEach((m,i)=>{if(!J.f?.[l.p]?.includes(i))daje(blisko(m.x,m.z,1.7)+.25,()=>of('el farol','latarnia','Enciende',()=>G.zapal(i)))});
  for(const [es,pl,x,z,zd] of l.rzeczy)daje(blisko(x,z,1.7)*.8,()=>of(es,pl,'Mira',()=>G.mira(es,pl,zd)));
  if(l.zejscie!=null)daje(blisko(...sr(l.zejscie),1.6)+.6,()=>of('la escalera','drabina','Baja',()=>G.pietro(l.p+1)));
  if(l.p>1)daje(blisko(...sr(l.start),1.4)+.2,()=>of('la escalera','drabina','Sube',()=>G.pietro(l.p-1)));else daje(blisko(...sr(l.wyjscie),2.0)+.2,()=>of('la salida','wyjście','Sal de la mina',G.wyjdz))}
