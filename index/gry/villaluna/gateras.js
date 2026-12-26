/* Ciasne dziury w jaskini: woda w nie wpływa i znika, a człowiek się nie zmieści. W dnie są trzy gładkie studzienki wymyte przez strużki,
   na końcu korytarza cały strumyk wchodzi pod ścianę (wychodzi dopiero w kanionie), a obok jest wąskie, suche pęknięcie, z którego wieje chłodem.
   Do każdej można wrzucić kamyk i posłuchać, jak długo leci. Miejsca: kras-uklad.js (GATERY, KONIEC). */
import * as X from './silnik.js';
import {DX,DZ,ziemia,scena,cele,przeszkody} from './kras-plac.js';
import {GATERY,struzka,strumyk,lustroS,osJaskini,dnoJaskini} from './kras-uklad.js';
import {glaz,tasma,wJaskini} from './krasowe.js';
const {THREE,V,mix,gl,daj,mat,dotyk}=X,{sin,cos,PI,hypot,min,max,abs}=Math;
/* prawda, jeśli w tym miejscu (układ jeziora) jest dziura albo strużka, więc nic tu nie może stać */
export const gatera=(x,z,m)=>GATERY.some(q=>struzka(x,z,q)[0]<m||hypot(x-q[0],z-q[1])<m+q[2]);
/* miejsca do patrzenia i klikania, już na mapie: [x, y, z, ile sekund leci kamyk, czy na dnie jest woda] */
export const DZIURY_J=[];
const ciemne=()=>new THREE.MeshBasicMaterial({color:0x030304});
/* czarne wnętrze szczeliny w ścianie; a, b, c – półosie, kąty jak w macierz() */
const wnetrze=(x,y,z,a,b,c,ry=0,rx=0)=>{const g=new THREE.SphereGeometry(1,18,12);g.scale(a,b,c);const m=new THREE.Mesh(g,ciemne());m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');scena.add(m)};
export function szczeliny(r){
  GATERY.forEach((q,nr)=>{const [x,z,g,l,,y1]=q,y=y1-.03;
    // kamienny kołnierz: woda wygładziła brzeg studzienki
    const n=dotyk?22:34,R=[[g+.62,-.20],[g+.40,-.03],[g+.20,.035],[g+.05,.0],[g-.01,-.09],[g*.92,-.26]],p=[],c=[],ix=[],K=new THREE.Color();
    R.forEach(([a,b],j)=>{for(let i=0;i<=n;i++){const f=i/n*2*PI,m=1+(.10*sin(f*2+nr)+.06*sin(f*5+nr*3))*(j<4?1:.6),X1=x+cos(f)*a*m,Z1=z+sin(f)*a*m;const [d,yl]=struzka(X1,Z1,q),row=j<4?gl(.30,.10,d)*.10:0;p.push(X1,j?y+b-row:min(y+b,ziemia(X1,Z1)-.05),Z1);K.setHex(0xb8a488).multiplyScalar([.62,.66,.70,.55,.30,.10][j]+.06*sin(f*7+j));c.push(K.r,K.g,K.b);if(j&&i<n){const a=(j-1)*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,a+1,b+1,b)}}});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('color',new THREE.Float32BufferAttribute(c,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(p.filter((_,i)=>i%3!==1).map(v=>v*.3),2));G.setIndex(ix);G.computeVertexNormals();const M=new THREE.Mesh(G,mat.mokra);M.receiveShadow=true;scena.add(M);
    const d=new THREE.CircleGeometry(g*1.02,24);d.rotateX(-PI/2);const D=new THREE.Mesh(d,ciemne());D.position.set(x,y-.20,z);scena.add(D);
    // strużka: płynie rowkiem, okrąża brzeg i wpada do środka
    const P=[],N=l.length-1;for(let t=0;t<N-.001;t+=.12){const i=t|0,f=t-i,a=l[i],b=l[i+1],X1=mix(a[0],b[0],f),Z1=mix(a[1],b[1],f);if(hypot(X1-x,Z1-z)<g+.10)break;P.push([X1,struzka(X1,Z1,q)[1]+.012,Z1,.17+.03*sin(t*5)])}
    const k0=Math.atan2(P.at(-1)[2]-z,P.at(-1)[0]-x);for(let i=0;i<=16;i++){const t=i/16,f=k0+t*4.4,R1=mix(g+.04,g*.42,t);P.push([x+cos(f)*R1,y+.03-.20*t*t,z+sin(f)*R1,mix(.13,.05,t)])}tasma(P,mat.strumyk,2);
    for(let i=0;i<5;i++){const f=r()*6.283,d=g+.55+r()*.35,s=.06+r()*.12,X1=x+cos(f)*d,Z1=z+sin(f)*d;if(struzka(X1,Z1,q)[0]<.34)continue;glaz(r,X1,ziemia(X1,Z1)+s*.2,Z1,s,0xb0a088,.7,1,'mokra')}
    przeszkody.push({x,z,r:g+.10,y});DZIURY_J.push({x:x+DX,y:y+.05,z:z+DZ,T:[1.5,2.3,1.1][nr],woda:nr!==2,r:g+.25});
    cele.push({es:'el agujero',pl:'dziura, otwór',p:V(x,y,z),r:g+.12,q:V(x,y+.2,z),dal:13})});
  // skąd bierze się woda przy trzeciej: sączy się z pęknięcia przy podłodze
  {const [x,z]=GATERY[2][3][0];wnetrze(x,-6.72,z+.02,.22,.20,.30);for(const [a,b,s] of [[-.42,.12,.34],[.40,.06,.38],[.02,.36,.36]])glaz(r,x+a,-6.72+b,z-.16,s,0x9c8a72,.7,1.3,'mokra')}
  // koniec korytarza: strumyk wchodzi pod ścianę
  {const x=81.15,z=strumyk(81),y=lustroS(81.4);wnetrze(x+.18,y+.16,z,.42,.34,1.02);
    for(const [a,b,c,s] of [[.52,.80,-.05,.95],[.46,.70,-.95,.80],[.48,.72,.90,.82],[.30,.10,-1.52,.66],[.28,.04,1.46,.62],[-.02,-.16,-1.72,.30],[-.10,-.18,1.58,.26]])glaz(r,x+a,y+b,z+c,s,0x9c8a72,.62,1.3,'mokra');
    // naniesione gałęzie i liście: dalej woda ich nie przepuści
    for(let i=0;i<9;i++){const h=.5+r()*.9;daj('drewno',new THREE.CylinderGeometry(.012+r()*.014,.02+r()*.018,h,5),x-.30-r()*.30,y+.05+r()*.16,z+(r()-.5)*1.7,r()*3,PI/2-.15+r()*.3,(r()-.5)*.5,[0x6a5a48,0x54483a,0x7c6c56][i%3])}
    DZIURY_J.push({x:x-.1+DX,y:y+.2,z:z+DZ,T:0,woda:1,r:.8});cele.push({es:'el sumidero',pl:'ponor (miejsce, gdzie woda znika pod ziemią)',p:V(x,y+.15,z),r:.8,q:V(x-.4,y+.4,z),dal:18})}
  // suche pęknięcie obok: ciągnie z niego chłodem
  {const x=81.0,z=osJaskini(81)-.55,y=dnoJaskini(81)+1.0;wnetrze(x+.12,y,z,.34,.86,.13,.1,.14);
    for(const [b,c,s] of [[-.72,-.62,.62],[.05,-.66,.70],[.74,-.50,.62],[-.66,.62,.60],[.10,.64,.66],[.80,.56,.60],[1.18,.04,.55]])glaz(r,x+.46,y+b,z+c-b*.14,s,0x9c8a72,.8,1.3,'mokra');
    DZIURY_J.push({x:x+DX,y,z:z+DZ,T:2.9,woda:1,r:.55});cele.push({es:'la gatera',pl:'gatera, przejście tak ciasne, że zmieści się tylko kot',p:V(x,y,z),r:.5,q:V(x-.4,y,z),dal:16})}
}
/* wrzucanie kamyków: stuka o ściany coraz ciszej, a na końcu słychać plusk albo suchy stuk */
export function stworzGateras({ja,szur,DZ:dzw,doSiebie}){let zaj=0,ile=0;
  function kamyk(q){if(zaj)return true;zaj=1;ile++;const T=q.T*(.95+Math.random()*.1),n=max(2,Math.round(T*3.2));dzw.krok?.('');
    for(let i=0;i<n;i++){const t=.18+T*Math.pow(i/n,.8);setTimeout(()=>szur(2600-1500*i/n+Math.random()*300,.045,.16*Math.pow(1-i/n,1.3)+.012,5),t*1000)}
    if(T>1.4)doSiebie(T>2?'Uno… dos…':'Uno…');
    setTimeout(()=>{if(q.woda){szur(640,.30,.05,.8);setTimeout(()=>szur(1500,.25,.02,.7),90)}else szur(900,.06,.05,3)},T*1000+260);
    setTimeout(()=>{zaj=0;doSiebie(q.woda?(ile%2?'¡Plof! Qué hondo.':'Abajo hay más agua.'):'Ahí abajo está seco.')},T*1000+1500);return true}
  return{oferty(daje,patrzy,of){if(ja.y>-3||!wJaskini(ja.x,ja.z,ja.y))return;for(const q of DZIURY_J){if(abs(q.x-ja.x)>3.4||abs(q.z-ja.z)>3.4)continue;
    daje(patrzy(q.x,q.y,q.z,2.9,q.r,[.35,.5,q.r])*.95,()=>q.T?of('el agujero','dziura','Tira una piedrecita',()=>kamyk(q)):of('el sumidero','ponor, tu woda znika pod ziemią','Mira dentro',()=>{doSiebie('Yo no quepo. El agua, sí.');return true}))}}}}
