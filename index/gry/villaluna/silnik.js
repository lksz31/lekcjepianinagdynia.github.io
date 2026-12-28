/* Silnik wsi 3D: tekstury, budynki, rośliny, woda, niebo i obraz końcowy, wszystko liczone w kodzie. Wyrósł z próbki probka3d/swiat3d.js. */
import {srodekKan,srodekRzeki,szerDna,dnoDoliny,lacha,skarpa,wPoprzek,RZEKA} from './rzeka.js';
import * as THREE from 'three';
import {ShaderPass} from './vendor/postprocessing/ShaderPass.js';
import {stokLeja,rzezbaKrasu,bezTrawyKras,KRAS,SCIEZKA} from './kras.js';
import {rzezbaCuesty,DROGA_CUESTY,BORDE,ETAP as CUESTA_ETAP} from './cuesta-uklad.js';import {rzezbaPortu,naBoisku,DROGA_PORT,DROGA_SCHODY} from './klif.js';
import {rzezbaDorzecza,mokroD,gdzie} from './dorzecze.js';
import {farol,materialyFarol,zar,PAL} from './farol.js';
import {rzezbaMogotu,trawaMogotu,DROGA_MOSTKU} from './mogot.js';
import {uprosc} from './prosciej.js';

const $=id=>document.getElementById(id),V=(x,y,z)=>new THREE.Vector3(x,y,z),dotyk=matchMedia('(pointer:coarse)').matches,spokojnie=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rng=z=>()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let los=rng(2024);/* osobneR: to, co buduje f, losuje po swojemu i nie przesuwa reszty świata */const R=()=>los(),osobneR=(nr,f)=>{const a=los;los=rng(nr);try{f()}finally{los=a}},kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),gl=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
let plotno=$('plotno'),rend;
try{rend=new THREE.WebGLRenderer({canvas:plotno,antialias:true,powerPreference:'high-performance'})}catch(e){$('stan').textContent='Ta przeglądarka nie pokaże świata 3D, bo nie ma WebGL 2.';throw e}
/* Ten sam obraz, mniej liczenia: lampa, która nie świeci albo jest za daleko, nie liczy się wcale, a powierzchnia odwrócona od słońca nie sprawdza cienia */
{const C=THREE.ShaderChunk,k='lights_fragment_begin',a=C[k];C[k]=a.replace('RE_Direct( directLight','if ( directLight.visible ) RE_Direct( directLight').replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap[^;]*?) : 1\.0;/,'if ( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0. ) directLight.color *= $1;');if(C[k].length<a.length+60)console.warn('silnik: światła w three.js się zmieniły')}
/* Najpierw to, co blisko: rzeczy za nim karta odrzuca, zanim zacznie je cieniować. W jednym pasie odległości razem idą te same materiały */
{const pas=z=>z<14?0:z<38?1:z<95?2:3;rend.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||pas(a.z)-pas(b.z)||a.material.id-b.material.id||a.z-b.z||a.id-b.id)}
/* pytanie karty o błędy programu zatrzymuje obraz, aż program powstanie; w testach zostaje */rend.debug.checkShaderErrors=!!window.RECZNIE;
rend.shadowMap.enabled=true;rend.shadowMap.type=THREE.PCFSoftShadowMap;rend.toneMapping=THREE.NoToneMapping;
const scena=new THREE.Scene(),kam=new THREE.PerspectiveCamera(62,1,.08,6000),czas={value:0},slonceU={value:V(0,1,0)},slonceK={value:new THREE.Color()},wiatrU={value:spokojnie?0:1},srodekU={value:new THREE.Vector2()};

/* ---------- tekstury: wysokość, kolor i szorstkość liczone dla każdego punktu, bez szwów ---------- */
const siec=(x,y,n,z)=>{x=(x%n+n)%n;y=(y%n+n)%n;let h=Math.imul(x*374761393+y*668265263+z*1442695041|0,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
/* te same liczby co cztery wywołania siec(): szum liczy się przy wczytywaniu dziesiątki milionów razy, więc reszty z dzielenia i mnożenia są wspólne (n całkowite) */
const miesz=h=>{h=Math.imul(h,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
function szum(u,v,n,z){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);
  let p=i%n,q=j%n;if(p<0)p+=n;if(q<0)q+=n;const c=Math.imul(z,1442695041),r=p+1<n?p+1:p+1-n,t=q+1<n?q+1:q+1-n,P=Math.imul(p,374761393),A=Math.imul(r,374761393),Q=(Math.imul(q,668265263)+c)|0,B=(Math.imul(t,668265263)+c)|0,o=miesz(P+Q|0),w=miesz(P+B|0),k=o+(miesz(A+Q|0)-o)*a;
  return k+(w+(miesz(A+B|0)-w)*a-k)*b}
const fbm=(u,v,n,o,z)=>{let s=0,a=.5,w=0;for(let i=0;i<o;i++){s+=a*szum(u,v,n,z+i);w+=a;a*=.5;n*=2}return s/w};
function komorki(u,v,n,z){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),K=1442695041,c=Math.imul(z,K);let a=81,b=81,w=0;for(let q=-1;q<2;q++){let J=(j+q)%n;if(J<0)J+=n;const r=Math.imul(J,668265263)+c|0;for(let p=-1;p<2;p++){let I=(i+p)%n;if(I<0)I+=n;const h=Math.imul(I,374761393)+r|0,X=i+p+.5+(miesz(h)-.5)*.72-x,Y=j+q+.5+(miesz(h+K|0)-.5)*.72-y,d=X*X+Y*Y;if(d<a){b=a;a=d;w=h}else if(d<b)b=d}}return[Math.sqrt(a),Math.sqrt(b),miesz(w+K+K|0)]}
const aniz=Math.min(8,rend.capabilities.getMaxAnisotropy());
function tkanina(n,sila,f){
  const H=new Float32Array(n*n),k=new Uint8Array(n*n*4),r=new Uint8Array(n*n*4),m=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,[h,a,b,c,s]=f(x/n,y/n);H[i]=h;k[i*4]=kl(a)*255;k[i*4+1]=kl(b)*255;k[i*4+2]=kl(c)*255;k[i*4+3]=255;r[i*4]=255;r[i*4+1]=kl(s)*255;r[i*4+2]=0;r[i*4+3]=255}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=(H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n])*sila,dy=(H[(y+1)%n*n+x]-H[(y+n-1)%n*n+x])*sila,l=1/Math.hypot(dx,dy,1);m[i*4]=(-dx*l*.5+.5)*255;m[i*4+1]=(-dy*l*.5+.5)*255;m[i*4+2]=(l*.5+.5)*255;m[i*4+3]=255}
  const t=(d,srgb)=>{const q=new THREE.DataTexture(d,n,n);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.magFilter=THREE.LinearFilter;q.minFilter=THREE.LinearMipmapLinearFilter;q.generateMipmaps=true;q.anisotropy=aniz;if(srgb)q.colorSpace=THREE.SRGBColorSpace;q.needsUpdate=true;return q};
  return{map:t(k,true),normalMap:t(m),roughnessMap:t(r)};
}
const TK={
  tynk:()=>tkanina(512,9,(u,v)=>{const a=fbm(u,v,5,6,3),b=fbm(u,v,28,3,9),p=gl(.62,.8,fbm(u,v,3,4,20)),k=.93+a*.09-p*.025;return[a*.35+b*.24,k,k*.985,k*.95-p*.01,.86+b*.1]}),
  bruk:()=>tkanina(1024,16,(u,v)=>{const w=fbm(u,v,6,3,7)*.012,[a,b,id]=komorki(u+w,v-w,17,11),s=b-a,g=gl(.03,.22,s),n=fbm(u,v,40,4,31),k=(.40+id*.24)*(.80+n*.36),c=id*7%1;return[g*(.55+.18*(1-a))+n*.10+id*.10,mix(.23,k*(1.02+c*.10),g),mix(.205,k*.965,g),mix(.165,k*(.90-c*.07),g),mix(.96,.52+n*.28,g)]}),
  mur:()=>tkanina(512,14,(u,v)=>{const w=(fbm(u,v,8,3,5)-.5)*.03,r=Math.floor((v+w)*6),x=(u+w)*3+(r%2)*.5,i=Math.floor(x),f=x-i,g=(v+w)*6-r,e=Math.min(f*2.1,(1-f)*2.1,g,1-g),z=gl(.03,.16,e),n=fbm(u,v,18,5,40),id=siec(i%3,r,6,17),k=(.62+id*.16)*(.74+n*.44);return[z*.7+n*.32,mix(.42,k,z),mix(.38,k*.92,z),mix(.31,k*.78,z),.85+n*.12]}),
  drewno:()=>tkanina(512,8,(u,v)=>{const i=Math.floor(u*5),f=u*5-i,e=gl(0,.05,Math.min(f,1-f)),n=fbm(u*1+siec(i,0,5,3),v*.12,64,4,21),z=fbm(u,v,24,3,2),k=(.55+siec(i,1,5,8)*.22)*(.6+n*.75);return[e*.7+n*.35,k*e+.05,k*.80*e+.04,k*.60*e+.03,.62+z*.25]}),
  ziemia:()=>tkanina(1024,8,(u,v)=>{const a=fbm(u,v,8,6,50),b=fbm(u,v,70,3,60),[c,d,id]=komorki(u,v,40,70),kam=id>.95?gl(.42,.2,c):0,k=.60+a*.30+b*.16;return[a*.5+b*.35+kam*.5,mix(k*.66,.62,kam),mix(k*.56,.57,kam),mix(k*.38,.47,kam),.94-kam*.2]}),
  kora:()=>tkanina(256,12,(u,v)=>{const n=fbm(u+fbm(u,v,4,3,2)*.1,v*.25,20,4,4),k=.32+n*.45;return[n,k,k*.86,k*.70,.95]}),
  dach:()=>tkanina(256,5,(u,v)=>{const n=fbm(u,v,10,5,12),p=gl(.60,.78,fbm(u,v,6,3,33)),k=.72+n*.40;return[n*.5,mix(k*.98,.62,p),mix(k*.57,.55,p),mix(k*.40,.40,p),.88]}),
  plytki:()=>tkanina(512,10,(u,v)=>{const i=Math.floor(u*6),j=Math.floor(v*6),f=u*6-i,g=v*6-j,e=gl(.015,.06,Math.min(f,1-f,g,1-g)),n=fbm(u,v,16,5,61),k=(.62+siec(i,j,6,8)*.22)*(.8+n*.35);return[e*.8+n*.15,mix(.40,k,e),mix(.35,k*.56,e),mix(.29,k*.38,e),.5+n*.3]}),
  woda:()=>tkanina(512,9,(u,v)=>{const a=fbm(u,v,7,5,80),b=1-Math.abs(fbm(u,v,11,4,90)*2-1);return[a*.6+b*.5,1,1,1,1]})
};
const te={};
/* liście: gałązka namalowana na przezroczystym tle */
function galazka(rodz){
  const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),r=rng(rodz.length*77);g.lineCap='round';
  const lisc=(x,y,k,d,s,kol)=>{g.save();g.translate(x,y);g.rotate(k);const q=g.createLinearGradient(0,-s,0,s);q.addColorStop(0,kol[0]);q.addColorStop(.5,kol[1]);q.addColorStop(1,kol[0]);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*.45,-s,d,0);g.quadraticCurveTo(d*.45,s,0,0);g.fill();g.strokeStyle='#ffffff30';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(d*.9,0);g.stroke();g.restore()};
  const P={oliwka:[[['#5f7350','#8a9c78'],['#75886a','#a7b596'],['#4f6343','#73865f']],58,40,6],pomarancza:[[['#24461f','#46702f'],['#30562a','#5c853f'],['#1c3a1b','#355c29']],46,52,15],kwiat:[[['#b01a63','#e0408f'],['#c92474','#f264a8'],['#8f1450','#cc2f7c'],['#3d6a2b','#5d8f3d']],64,28,13],pelargonia:[[['#b51419','#ec3b34'],['#d5202a','#ff6256'],['#2f6a2a','#4f9140'],['#285c26','#43803a']],60,26,14],lawenda:[[['#5b3f9a','#8f74cf'],['#6d4fb0','#a68ae0'],['#4d6a3a','#7a9460'],['#7a5cc0','#b59cec']],60,20,9],sosna:[[['#1d3b22','#35603a'],['#27492a','#457247'],['#16301b','#2c5230']],170,46,4],dab:[[['#3b5a1f','#668a35'],['#4a6d28','#7da044'],['#2f4a1a','#54762c']],62,42,20],pomidor:[[['#3c6b2c','#5f9444'],['#2f5a26','#4f8238']],50,34,15],cyprys:[[['#17351d','#2c5230'],['#1e4224','#3a653a'],['#122c18','#244728']],150,30,4],
   /* drzewa sadzone (arboles.js); czwarta liczba: liść z klapami */naranjo:[[['#28521f','#4c7c34'],['#356230','#649044'],['#20451a','#3c6a2a']],44,48,15,0],limonero:[[['#3a6424','#6a9a3c'],['#4a782c','#83b04a'],['#2f561e','#588634']],44,50,15,0],cerezo:[[['#2f5c26','#55883a'],['#3b6c2c','#6a9c46'],['#6a5a26','#94803a'],['#28501f','#487830']],46,46,17,0],granado:[[['#2e6a2a','#58983e'],['#3c7c32','#74b04c'],['#8a5a2a','#b8823a']],74,32,9,0],almendro:[[['#4a6a3c','#7a9a5a'],['#5a7a48','#90ad6c'],['#3d5b32','#668650']],66,50,9,0],higuera:[[['#2f5a24','#568438'],['#3b6a2c','#6a9a44'],['#274c1e','#467230']],17,58,11,1],/* na ruinach */hiedra:[[['#1f3d1c','#3a6330'],['#2a4c24','#4d7a3c'],['#18321a','#2f5530']],30,36,9,1],ortiga:[[['#3f6a24','#6f9a40'],['#4b7a2c','#83ad50'],['#345a20','#5d8636']],38,46,14,0]}[rodz];
  const nowy=P.length>4;for(let b=0;b<(nowy?4:7);b++){const k=nowy?-Math.PI/2+(b-1.5)*.62:-Math.PI/2+(b-3)*.42,d=nowy?.62:1;g.strokeStyle='#5a4a30';g.lineWidth=nowy?2:2.4;g.beginPath();g.moveTo(n/2,n*(nowy?.80:.9));g.quadraticCurveTo(n/2+Math.cos(k)*50*d,n*.7,n/2+Math.cos(k)*112*d,n*.72+Math.sin(k)*150*d);g.stroke()}
  for(let i=0;i<P[1];i++){const k=-Math.PI/2+(r()-.5)*2.7,q=Math.sqrt(r())*96;const a=[n/2+Math.cos(k)*q,n*.72+Math.sin(k)*q*1.25,k+(r()-.5)*1.7,P[2]*(.7+r()*.5),P[3]*(.8+r()*.4),P[0][r()*P[0].length|0]];if(P[4])for(const e of[-1.15,1.15,-.58,.58,0])lisc(a[0],a[1],a[2]+e,a[3]*(1-Math.abs(e)*.32),a[4],a[5]);else lisc(...a)}
  // kolor rozlany pod przezroczystością, żeby z daleka nie było ciemnych obwódek
  const o=document.createElement('canvas');o.width=o.height=n;const h=o.getContext('2d');h.fillStyle=P[0][0][0];h.globalAlpha=.012;h.fillRect(0,0,n,n);h.globalAlpha=1;h.drawImage(c,0,0);
  const t=new THREE.CanvasTexture(o);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniz;return t;
}

/* ---------- teren: wieś na płaskowyżu, na południu urwisko i morze, na wschodzie kanion z rzeką ---------- */
const MORZE=-26,SW={x:-220,z:-120,w:480,d:380};
const MOST={z:34,y:3.2};MOST.a=srodekKan(34)-37;MOST.b=srodekKan(34)+37;
/* wyrównane miejsca: x, z, promień, wysokość */
const PLASKIE=[[15,42,9,.8],[-15,38,8,.6],[-15,55,8,1],[16,60,8,1.2],[31,24,8,.8],[-42,64,17,1.6],[-50,16,16,1],[MOST.a-3,34,8,3.1],[MOST.b+4,34,9,3.1],[152,-34,13,7],[140,66,9,8],[44,12,5,1.2]];
/* wyrównane później: dom młynarza i klepisko; losowania roślin o nich nie wiedzą, więc reszta świata zostaje, jak była. Czwarta liczba to wysokość, piąta – jak szybko teren wraca do siebie */
const PLASKIE2=[/* dołek na studnię: studnia.js */[-25.5,67.6,2,1.12,3.7],[149.6,74.6,6.2,8,6],[142.2,77.2,4.3,8,3.4],[136.4,63.4,2.4,8,2.6],/* łan pszenicy obok młyna: era.js */[150.2,61.6,4.7,8,4.6]];
/* droga zboczem kanionu na plażę; wysokości w metrach */
const ZEJSCIE=[[44,12,1.2],[58,2,-2.5],[65,-12,-8],[68,-27,-14],[76,-42,-19.5],[88,-54,-24.2]];
const DROGI=[[[0,13],[2,30],[0,50],[-4,75],[-22,108]],[[-3,62],[-28,63]],[[2,34],[MOST.a,34]],[[MOST.b+3,34],[149,8],[151,-24]],[[MOST.b+3,34],[139,58]],[[1.5,21.5],[14,21.5],[23,14.5],[34,11.5],[44,12]],[[1.5,21.5],[-14,21.5],[-23,16],[-38,15]],[[-4,75],[-42,77],[-70,84],[-104,96]]];
/* pierwsze osiem dróg znają losowania roślin; późniejsze dochodzą na końcu */
const STARE=DROGI.slice();/* łuk na drodze do mostu, kręta droga do latarni i szosa, którą od 1952 przyjeżdżały ciężarówki (dane-wyspy.md) */DROGI[2]=[[2,34],[14,34.4],[26,34.2],[38,32.6],[50,31.2],[60,32.2],[MOST.a,34]];DROGI[3]=[[MOST.b+3,34],[146,26],[148,19],[150,13],[149,7],[149,-5],[150,-14],[151,-24]];/* ścieżka po grzbiecie do cortijo, w dwóch kawałkach: środkiem idzie się przez klepisko */DROGI.push([[150,-14],[156,-14],[163,-16],[169,-15],[171.2,-10.6],[172.2,-8.2]],[[176.5,1.6],[177,5],[176,11],[175,19],[177,28.1]]);DROGI.push([[210,40],[203,36],[196,33],[189,31],[182,28.6],[172,27.6],[162,27],[152,28],[MOST.b+3,34]]);/* ostatni kawałek drogi do młyna: dookoła wieży, bo od frontu kręcą się śmigła */const DROGA_MLYN=[[139,58],[136.7,60.8],[135.5,65.2],[136.6,69.4],[140.3,71.7],[144.2,71.4]];DROGI.push(DROGA_PORT,SCIEZKA,DROGA_MLYN,DROGA_SCHODY,DROGA_MOSTKU,DROGA_CUESTY);if(CUESTA_ETAP>1)DROGI.push(BORDE);/* ścieżka na cmentarz odchodzi od drogi do portu; jest wąska, więc trawa podchodzi bliżej */const DROGA_CEM=[[52.4,-21],[49.6,-24.4],[46.0,-27.0],[44.2,-29.0],[43.5,-31.2]];
function odcinek(x,z,a,b){const u=b[0]-a[0],v=b[1]-a[1],t=kl(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v));const p=x-a[0]-u*t,q=z-a[1]-v*t;return[Math.sqrt(p*p+q*q),t]}
const odLinii=(x,z,l)=>{let d=1e18,k=0,T=0;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],u=b[0]-a[0],v=b[1]-a[1],X=x-a[0],Z=z-a[1],t=kl((X*u+Z*v)/(u*u+v*v)),p=X-u*t,q=Z-v*t,e=p*p+q*q;if(e<d){d=e;k=i;T=t}}return[Math.sqrt(d),l.length>1?mix(l[k][2]||0,l[k+1][2]||0,T):0]};
/* prostokąt dookoła każdej drogi: gdy leży dalej niż najbliższa znaleziona, nie trzeba przeglądać jej odcinków */
const obrysy=L=>L.map(l=>[0,1].flatMap(k=>[Math.min(...l.map(p=>p[k])),Math.max(...l.map(p=>p[k]))])),OBR_DROG=obrysy(DROGI),OBR_STARE=obrysy(STARE),naj2=(x,z,l,d)=>{for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],u=b[0]-a[0],v=b[1]-a[1],X=x-a[0],Z=z-a[1],t=kl((X*u+Z*v)/(u*u+v*v)),p=X-u*t,q=Z-v*t,e=p*p+q*q;if(e<d)d=e}return d};
const odDrogi=(x,z,stary=0)=>{let d=1e18;const L=stary?STARE:DROGI,O=stary?OBR_STARE:OBR_DROG;for(let i=0,n=L.length;i<n;i++){const o=O[i],a=Math.max(o[0]-x,x-o[1],0),b=Math.max(o[2]-z,z-o[3],0);if(a*a+b*b<d)d=naj2(x,z,L[i],d)}d=Math.sqrt(d);if(!stary&&x>38&&x<56&&z>-34&&z<-18)d=Math.min(d,odLinii(x,z,DROGA_CEM)[0]+.95);return d+(fbm(x/40+5,z/40+5,16,2,33)-.5)*1.2};
const dnoKan=z=>mix(-24.6,-13,gl(-40,220,z))-gl(-60,-112,z)*17;
const lustroRzeki=z=>Math.max(MORZE,dnoKan(z)-.35);
/* stary: teren sprzed schodów i jeziorka; pytają o niego tylko losowania roślin, żeby reszta świata się nie poprzestawiała */
/* wykopy: przy moście teren leży nisko, więc szosa i droga do latarni wcinają się w zbocze i wspinają powoli; x, z, wysokość drogi */
const WYKOPY=[[[182,28.6,9],[172,27.6,6.9],[162,27,4.8],[152,28,3.1]],[[146,27,3.1],[147.6,20,4.7],[149.6,13,6.2],[149,6,7.4]]];
function H(x,z,stary=0,dach=0){
  const r=Math.sqrt(x*x+z*z),d=Math.min(r-25,Math.max(Math.abs(x)-8,Math.abs(z+22)-14)),k=gl(0,26,d),da=gl(80,230,r);/* wzgórza liczymy tylko tam, gdzie coś wnoszą */
  let h=(k?k*Math.max((fbm(x/160+5,z/160+5,8,4,101)-.38)*17+fbm(x/160+5,z/160+5,40,3,120)*.8,-.4)+gl(24,90,z)*4*k:0)+(da?da*fbm(x/300+3,z/300+3,7,3,77)*26:0);
  for(let i=0;i<PLASKIE.length;i++){const q=PLASKIE[i],a=x-q[0],b=z-q[1],c=q[2],e=a*a+b*b;if(e<(c+11)*(c+11))h=mix(h,q[3],gl(c+11,c,Math.sqrt(e)))}
  const ax=Math.abs(x),kr=-33.2-Math.abs(Math.sin(x*.09))*2.5*gl(4,12,ax)-gl(9,40,ax)*9-gl(30,80,ax)*13;const u0=gl(kr-13,kr,z),st=u0*4,u1=(Math.floor(st)+gl(.3,.8,st%1))/4;h=mix(-35,h,mix(u0,u1,.6));
  // kanion: ściany schodzą półkami skalnymi
  const sK=srodekKan(z),e=Math.abs(x-sK);
  if(e<47.5){const n=fbm(x/120+7,z/120+7,14,3,55)-.5,F0=9+gl(-40,-62,z)*17+n*5,F=stary?F0:szerDna(z,Math.sign(x-sK),F0),W=27+n*16+gl(-40,-62,z)*10;if(e<W+2){const u=kl((e-F)/(W-F)),q=u*5,p=(Math.floor(q)+gl(.35,.85,q%1))/5,dno=stary?dnoKan(z)+n*.5*gl(4,9,e)-gl(5.2,3,e)*1.5:dnoDoliny(x,z,dnoKan(z),n);h=mix(dno,h,mix(u,p,.78))}}
  // przyczółki mostu: wcięcie w krawędzi, żeby zbocze nie przykryło desek
  const b=Math.abs(z-MOST.z);if(b<9&&e>19)h=mix(h,Math.min(h,2+gl(32,37,e)*1.1),gl(9,2.6,b)*gl(19,25,e)*gl(58,44,e));
  if(stary){const [s,y]=odLinii(x,z,ZEJSCIE);return s<8?mix(h,y,gl(7,2.1,s)):h}
  for(let i=0;i<PLASKIE2.length;i++){const q=PLASKIE2[i],a=x-q[0],b=z-q[1],R=q[2]+q[4],e=a*a+b*b;if(e<R*R)h=mix(h,q[3],gl(R,q[2],Math.sqrt(e)))}
  if(x>138&&x<190&&z>-2&&z<36)for(let i=0;i<WYKOPY.length;i++){const [s,y]=odLinii(x,z,WYKOPY[i]);if(s<6.6&&y<h)h=mix(h,y,gl(6.6,1.9,s))}
  const o=rzezbaDorzecza(x,z,rzezbaKrasu(x,z,naBoisku(x,z,rzezbaCuesty(x,z,rzezbaPortu(x,z,rzezbaMogotu(x,z,h),odLinii))),dnoKan(z),lustroRzeki(z),srodekRzeki(z),dach)),cx=x-43.5,cz=(z+37.2)/1.02,cm=Math.sqrt(cx*cx+cz*cz)-7.1;
  /* cmentarz (cementerio.js) stoi na równym */return cm>4.2?o:mix(o,1.5,gl(4.2,0,cm));
}
/* siatka terenu */
const NX=dotyk?320:400,NZ=dotyk?253:316;
/* okolica leja krasowego ma siatkę trzy razy gęstszą; h – ziemia, d – łąka nad jaskinią */
const kol=x=>Math.round((x-SW.x)/SW.w*NX),wie=z=>Math.round((z-SW.z)/SW.d*NZ),blok=(x0,x1,z0,z1)=>{const b={k:3,i0:kol(x0),i1:kol(x1),j0:wie(z0),j1:wie(z1)};b.n=(b.i1-b.i0)*b.k;b.m=(b.j1-b.j0)*b.k;b.X=i=>SW.x+(b.i0+i/b.k)/NX*SW.w;b.Z=j=>SW.z+(b.j0+j/b.k)/NZ*SW.d;return b};
const GS=blok(36.8,77.6,61.6,111),gX=GS.X,gZ=GS.Z;
/* wszystkie gęste kawałki: jaskinia, jezioro, ściana z wodospadem, trzy strumyki, laguna, urwisko nad portem z uliczką i osuwiskiem i mogot z latarnią; na telefonie strumyki mają oczko pół metra */
const GSY=[GS,blok(5,36.8,64,117),blok(-12,5,72,117),blok(77.6,89.6,45.6,96),blok(-81,-55,49.2,109),blok(-105,-65,4,49.2),blok(104.5,166,69,108),blok(56.4,94,-53,30),blok(133,169,-105,-51)];
/* gdzie zaczyna się i kończy łąka nad jaskinią: linie gęstej siatki */
const KRAWEDZ=[52.3,72].map(x=>gX(Math.round(((x-SW.x)/SW.w*NX-GS.i0)*GS.k)));
const PLAC=13.2;
/* ile trawy: 0 na bruku, drogach, skałach i plaży */
/* h1, h0: wysokość z łąką nad jaskinią i bez niej, jeśli ktoś ją już policzył. Najpierw to, co tanie: gdzie wyjdzie zero, reszty nie liczymy */
function trawaTu(x,z,stary=0,h1,h0){
  const d=Math.min(Math.sqrt(x*x+z*z)-PLAC-.2,Math.max(Math.abs(x)-3.6,Math.abs(z+21)-11));
  let t=gl(.05,1.6,d);if(!t||Math.abs(x+42)<13&&Math.abs(z-64)<11)return 0;
  t*=gl(1.5,2.6,odDrogi(x,z,stary));if(!t)return 0;
  if(stary)for(const [a,b,c] of [[15,42,6.4],[-15,38,5.5],[-15,55,5.5],[16,60,5.5]])t*=gl(c-1,c+.6,Math.hypot(x-a,z-b));
  t*=gl(4.5,6.1,Math.hypot(x-31,z-24))*gl(6,7.6,Math.hypot(x+50,z-16));if(!t)return 0;
  t*=stary?gl(1.9,3,odLinii(x,z,ZEJSCIE)[0]):bezTrawyKras(x,z)*trawaMogotu(x,z);if(!t)return 0;
  if(!stary&&gdzie(x,z)>=0){t*=gl(-.1,.9,mokroD(x,z));if(!t)return 0}
  const kan=Math.abs(x-srodekKan(z));if(kan<=30&&(h1??=H(x,z,stary,1))<=-23.5)return 0;
  if(!stary&&z>=-45&&kan<=22){t*=(1-lacha(x,z))*(1-skarpa(x,z))*gl(.12,.5,(h0??H(x,z))-lustroRzeki(z));if(!t)return 0}
  const st=Math.abs(H(x+1,z,stary,1)-H(x-1,z,stary,1))+Math.abs(H(x,z+1,stary,1)-H(x,z-1,stary,1));
  return t*gl(2.2,1.2,stary?st:st*(1-.5*stokLeja(x,z)));
}

const TERU={value:null},stanKr={kr:null};
/* ---------- materiały ---------- */
const wstrzyk=(m,f)=>{m.onBeforeCompile=f;m.customProgramCacheKey=()=>f.toString();return m};
const SWIAT_V='#include <common>\nvarying vec3 vSw;',PO_V='#include <project_vertex>\n vec4 sw0=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n sw0=instanceMatrix*sw0;\n#endif\n vSw=(modelMatrix*sw0).xyz;';
/* mokra ziemia po deszczu: uMo ile zmokła, uKa ile jest kałuż, uPd czy teraz pada (kręgi); prowadzi je lluvia-obraz.js (tam te same kałuże dla dźwięku i bryzgów) */
const MOKRO={uMo:{value:0},uKa:{value:0},uPd:{value:0}};
const KOD_MOKRE=`uniform float uMo,uKa,uPd,uCk;float hK_(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float nK_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hK_(i),hK_(i+vec2(1.,0.)),f.x),mix(hK_(i+vec2(0.,1.)),hK_(i+1.),f.x),f.y);}
float kaluza(vec2 p){return smoothstep(0.,.05,nK_(p*.36)*.52+nK_(p*.97+7.)*.33+nK_(p*2.6+3.)*.15-mix(.88,.645,uKa));}
vec2 kregi(vec2 p){vec2 f=vec2(0.);for(int i=0;i<2;i++){float C=i==0?.40:.26;vec2 g=floor(p/C);float s=hK_(g+float(i)*17.),t=uCk*(1.1+s)+s*9.,k=floor(t),u=t-k;vec2 o=(g+.5+(vec2(hK_(g+k),hK_(g+k+9.))-.5)*.4)*C-p;float r=length(o),w=u*C*.46;f+=o/(r+1e-4)*sin((r-w)*95.)*exp(-pow((r-w)*36.,2.))*(1.-u);}return f*uPd;}
`,mokre=s=>{Object.assign(s.uniforms,MOKRO,{uCk:czas})},
 MOKRA_SZORSTKOSC='#include <roughnessmap_fragment>\nif(uMo>.004)roughnessFactor=mix(mix(roughnessFactor,max(.36,roughnessFactor*.62),uMo),.045,ka_);',
 MOKRE_ODBICIE='#include <lights_fragment_maps>\n#if defined(RE_IndirectSpecular)\nradiance*=mix(1.,.55,ka_);\n#endif',
 MOKRA_NORMALNA='if(ka_>.01){float bl_=smoothstep(17.,9.,length(vViewPosition));vec2 kr_=uPd>.01&&bl_>0.?kregi(vSw.xz)*bl_:vec2(0.);normal=normalize(mix(normal,normalize((viewMatrix*vec4(kr_.x*.55,1.,kr_.y*.55,0.)).xyz),ka_));}';
const mat={};
function materialy(){
  const std=(t,o={})=>new THREE.MeshStandardMaterial({...te[t],vertexColors:true,...o});
  // tynk: zacieki pod dachem, ciemniej przy ziemi; to zastępuje cień zetknięcia
  mat.tynk=wstrzyk(std('tynk',{normalScale:new THREE.Vector2(.75,.75)}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>',SWIAT_V).replace('#include <project_vertex>',PO_V);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw;').replace('#include <color_fragment>','#include <color_fragment>\n float dol=smoothstep(0.,1.1,vSw.y);vec4 pl=texture2D(map,vSw.xz*.031+vSw.y*vec2(.013,.021));diffuseColor.rgb*=mix(vec3(.60,.56,.50),vec3(1.),dol)*mix(.86,1.,smoothstep(.84,.95,pl.r));')});
  mat.mur=std('mur');mat.drewno=std('drewno');mat.kora=std('kora');mat.bruk=wstrzyk(std('bruk',{normalScale:new THREE.Vector2(1.25,1.25)}),s=>{mokre(s);s.vertexShader=s.vertexShader.replace('#include <common>',SWIAT_V).replace('#include <project_vertex>',PO_V);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw;'+KOD_MOKRE).replace('#include <color_fragment>','#include <color_fragment>\nfloat ka_=0.;if(uMo>.004){if(uKa>.01)ka_=kaluza(vSw.xz);diffuseColor.rgb*=mix(1.,.62,uMo);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45,ka_);}').replace('#include <roughnessmap_fragment>',MOKRA_SZORSTKOSC).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+MOKRA_NORMALNA).replace('#include <lights_fragment_maps>',MOKRE_ODBICIE)});
  mat.gladki=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,normalMap:te.tynk.normalMap,normalScale:new THREE.Vector2(.3,.3)});mat.zelazo=new THREE.MeshStandardMaterial({color:0x24262a,roughness:.5,metalness:.75});
  mat.szyba=new THREE.MeshStandardMaterial({color:0x10161c,roughness:.06,metalness:.2,envMapIntensity:1.5,emissive:0xffa648,emissiveIntensity:0});
  mat.lampa=zar({THREE,wstrzyk},new THREE.MeshStandardMaterial({color:0xfff1d0,roughness:.4,emissive:0xffb45c,emissiveIntensity:0}));materialyFarol({THREE,mat,wstrzyk});/* lampa w jaskini pali się cały czas */mat.lampaC=mat.lampa.clone();mat.lampaC.emissiveIntensity=4.2;
  /* szyby auta i reflektor motoroweru: nikt nimi nie jeździ, więc nocą nie świecą */
  mat.szybaAuta=new THREE.MeshStandardMaterial({color:0x10161c,roughness:.06,metalness:.2,envMapIntensity:1.5});mat.reflektor=new THREE.MeshStandardMaterial({color:0xc4c8c2,roughness:.12,metalness:.35});
  mat.dach=new THREE.MeshStandardMaterial({...te.dach,side:THREE.DoubleSide});
  // rozkopana ziemia (barwa z wierzchołków, faktura drobna) i woda stojąca w kałuży
  mat.gleba=wstrzyk(new THREE.MeshStandardMaterial({normalMap:te.ziemia.normalMap,normalScale:new THREE.Vector2(.5,.5),roughness:1,vertexColors:true}),s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.58,.96,smoothstep(.045,.17,dot(diffuseColor.rgb,vec3(.333))));')});mat.kaluza=new THREE.MeshStandardMaterial({color:0x3a2f24,roughness:.05,metalness:.05,envMapIntensity:1.35,transparent:true,opacity:.80,vertexColors:true});
  mat.teren=wstrzyk(new THREE.MeshStandardMaterial({...te.ziemia,vertexColors:true,normalScale:new THREE.Vector2(.9,.9)}),s=>{mokre(s);s.uniforms.uRo=ROSA.uRo;s.uniforms.uSl_=ROSA.uSl_;s.vertexShader=s.vertexShader.replace('#include <common>',SWIAT_V+'varying vec3 vNs;').replace('#include <project_vertex>',PO_V+'\nvNs=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw,vNs;uniform float uRo;uniform sampler2D uSl_;'+KOD_MOKRE).replace('#include <map_fragment>',`vec4 z1=texture2D(map,vMapUv),z2=texture2D(map,vMapUv*.137+.3);vec3 zi=mix(z1.rgb,z2.rgb,.45)*1.25;
      // strome miejsca to wapień: jasna, kremowoszara skała w grubych ławicach, z pionowymi żłobkami i zaciekami po wodzie, rdzawymi plamami i mchem na półkach
      // przy leju skała wychodzi też na płaskim: jasny kolor wierzchołków zaznacza żebra
      vec3 an=abs(normalize(vNs));float bz=smoothstep(-.12,.12,an.x-an.z),n1=0.,ly=0.,ma=0.,zl=0.,zm=0.,st=max(smoothstep(.80,.62,an.y),smoothstep(.60,.42,abs(normalize(cross(dFdx(vSw),dFdy(vSw))).y))*step(vSw.y,-.5)),wa=smoothstep(82.5,77.,vSw.x)*smoothstep(40.,48.,vSw.x)*smoothstep(86.,78.,vSw.z)*smoothstep(42.,47.,vSw.z);st=mix(st,max(smoothstep(.86,.72,an.y),smoothstep(.90,.97,vColor.b)*.92),wa);
      // na łące skały nie ma, więc się jej nie liczy (sąsiednie punkty liczą się razem, bo tekstura ich potrzebuje)
      vec3 ro=zi;if(st+fwidth(st)>0.){vec4 b1=mix(texture2D(map,vSw.xy*vec2(.10,.16)),texture2D(map,vSw.zy*vec2(.10,.16)),bz),b2=mix(texture2D(map,vSw.xy*.021),texture2D(map,vSw.zy*.021),bz);
      
      #define SZ_(q) clamp((dot(texture2D(map,q).rgb,vec3(.33))-.172)*9.+.5,0.,1.)
      float wb=mix(vSw.x-vSw.z*.35,vSw.z-vSw.x*.35,bz);n1=clamp((dot(b1.rgb,vec3(.33))-.172)*9.+.5,0.,1.);float n2=clamp((dot(b2.rgb,vec3(.33))-.172)*9.+.5,0.,1.),pl_=SZ_(vec2(wb*.013+.37,vSw.y*.026)),zf=wb*.085+n2*.05;zl=SZ_(vec2(zf,vSw.y*.0085));zm=SZ_(vec2(zf+.024,vSw.y*.0085));float zg=SZ_(vec2(wb*.026+.7,vSw.y*.004+.2));
      // ławice są grube i nierówne: faluje je szum, a szczeliny między nimi miejscami znikają
      ly=vSw.y*.93+n2*2.6+sin(wb*.047+pl_*2.)*1.7;ma=smoothstep(.34,.60,pl_*.75+n1*.25);float sz=smoothstep(.76,1.,sin(ly))*ma,sz2=smoothstep(.84,1.,sin(ly*2.3+n1*1.6+2.))*(1.-ma)*.5,za=smoothstep(.52,.80,zl*.55+zg*.45+(n1-.5)*.22);
      vec3 wk=mix(vec3(1.14,1.04,.87),vec3(.88,.82,.71),smoothstep(.25,.75,n2*.6+zl*.4));wk=mix(wk,vec3(1.16,.80,.50),smoothstep(.50,.78,pl_*.7+zg*.3)*.68);wk=mix(wk,vec3(.44,.43,.41),za*.78);wk*=1.-.52*max(sz,sz2);wk=mix(wk,vec3(.42,.52,.20),smoothstep(.55,.76,an.y+(n1-.5)*.16)*.75);
      ro=wk*(.32+n1*.32);
      // kolor ziemi z wierzchołków (piasek, trawa) nie barwi ścian
      ro/=mix(vec3(1.),clamp(vColor.rgb,vec3(.35),vec3(2.)),.80*(1.-wa));}
      diffuseColor.rgb*=mix(zi,ro,st);`).replace('#include <color_fragment>',`#include <color_fragment>
      if(uRo>.01){/* łąka w rosie jest srebrna, a tam, gdzie ktoś przeszedł, znowu zielona */float zie=smoothstep(.0,.05,diffuseColor.g-max(diffuseColor.r*.92,diffuseColor.b))*smoothstep(.80,.92,an.y),dal=length(vSw-cameraPosition),sl_=texture2D(uSl_,vSw.xz/64.).r*smoothstep(31.,24.,dal);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.7,vec3(.50,.60,.57),.72),uRo*zie*(1.-sl_)*(.34+.22*smoothstep(4.,40.,dal)));}
      float ka_=0.;if(uMo>.004){/* mokra ziemia ciemnieje, trawa mniej; kałuże stoją na płaskim, prawie nigdy w trawie */float zm_=smoothstep(.0,.05,diffuseColor.g-max(diffuseColor.r*.92,diffuseColor.b));if(uKa>.01&&an.y>.97&&vSw.y>-25.6)ka_=kaluza(vSw.xz)*smoothstep(.972,.992,an.y)*(1.-zm_*.94)*(1.-st);diffuseColor.rgb*=mix(1.,mix(.60,.82,zm_),uMo);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.42,ka_);}`).replace('#include <roughnessmap_fragment>',MOKRA_SZORSTKOSC).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      // żłobki i ławice łapią światło: normalna odchyla się w bok przy żłobkach, a w górę i w dół na brzuchach ławic
      if(st>.02){vec3 gr=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),bo=normalize(cross(gr,normal)+vec3(1e-4));float od=smoothstep(190.,25.,length(vViewPosition));normal=normalize(normal+st*(gr*(-cos(ly)*.34*ma-cos(ly*2.3+n1*1.6+2.)*.14*(1.-ma))+bo*sign(dot(bo,(viewMatrix*vec4(mix(vec3(1.,0.,-.35),vec3(-.35,0.,1.),bz),0.)).xyz))*clamp((zl-zm)*2.6,-.7,.7)*od));}
      ${MOKRA_NORMALNA}`).replace('#include <lights_fragment_maps>',MOKRE_ODBICIE)});
  // morze i fontanna: fale z dwóch warstw, połysk słońca, jaśniejsza woda przy brzegu
  /* pod ziemią woda nie odbija nieba: w jaskini gaśnie */
  const CIEN='float cJ=smoothstep(65.,68.5,vSw.x)*smoothstep(82.,78.5,vSw.x)*smoothstep(-2.,-4.5,vSw.y)*smoothstep(54.,56.,vSw.z)*smoothstep(96.,93.,vSw.z);outgoingLight*=mix(1.,.34,cJ);\n#include <opaque_fragment>';
  const woda=(o,kod)=>wstrzyk(new THREE.MeshStandardMaterial(o),s=>{s.uniforms.uC=czas;s.uniforms.uW={value:te.woda.normalMap};s.vertexShader=s.vertexShader.replace('#include <common>',SWIAT_V).replace('#include <project_vertex>',PO_V);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw;uniform float uC;uniform sampler2D uW;').replace('#include <normal_fragment_maps>',kod).replace('#include <opaque_fragment>',CIEN)});
  const DNO='uniform sampler2D uTe;float glebia(vec2 q){return -26.-texture2D(uTe,(q-vec2(-220.,-120.))/vec2(480.,380.)).r;}';
  const morze=woda({color:0x0b4456,roughness:.09,metalness:0},`if(vSw.z>-69.&&vSw.z<120.&&abs(vSw.x-(92.+15.*sin(vSw.z*.019+.6)))<mix(7.5,14.,smoothstep(-52.,-38.,vSw.z)))discard;float od=length(vSw-cameraPosition);vec2 q=vSw.xz;vec2 f=(texture2D(uW,q*.045+uC*vec2(.011,.017)).xy+texture2D(uW,q*.11-uC*vec2(.021,.012)).xy+texture2D(uW,q*.012+uC*vec2(-.004,.006)).xy*1.3)-1.65;
    f*=mix(1.05,.22,smoothstep(30.,900.,od));normal=normalize((viewMatrix*vec4(normalize(vec3(f.x,1.35,f.y)),0.)).xyz);float gb=glebia(q),wT=texture2D(uW,q*.05+uC*.01).x;diffuseColor.rgb=mix(vec3(.05,.42,.42),diffuseColor.rgb,smoothstep(.5,8.8,gb));
    float fa=sin(uC*.8+gb*3.4+wT*5.)*.5+.5,pi=smoothstep(1.5,.0,gb-fa*.7)*smoothstep(.40,.75,wT+.25*fa);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9),pi*.85);`);
  const dod=(m)=>{const p=m.onBeforeCompile;m.onBeforeCompile=s=>{p(s);s.uniforms.uTe=TERU;s.fragmentShader=s.fragmentShader.replace('varying vec3 vSw;uniform float uC;','varying vec3 vSw;uniform float uC;'+DNO)};return m};mat.morze=dod(morze);
  const DNOT='uniform sampler2D uTe;float dnoT(vec2 q){return texture2D(uTe,(q-vec2(-220.,-120.))/vec2(480.,380.)).r;}',zDnem=m=>{const p=m.onBeforeCompile;m.onBeforeCompile=s=>{p(s);s.uniforms.uTe=TERU;s.fragmentShader=s.fragmentShader.replace('varying vec3 vSw;uniform float uC;','varying vec3 vSw;uniform float uC;'+DNOT)};return m};
  mat.rzeka=zDnem(woda({color:0x1f6f70,roughness:.07,transparent:true,opacity:.86},`vec2 q=vSw.xz;vec2 f=texture2D(uW,q*vec2(.22,.10)+vec2(0.,uC*.12)).xy+texture2D(uW,q*vec2(.41,.17)+vec2(.03*uC,uC*.19)).xy-1.;float pz=smoothstep(.60,.82,texture2D(uW,q*vec2(.5,.13)+vec2(0.,uC*.16)).x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.95,.95),pz*.5);float gb=vSw.y-dnoT(q),pl=smoothstep(.95,.04,gb)*step(-.5,gb);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.42,.27),pl*.75);diffuseColor.a=mix(diffuseColor.a,.34,pl);normal=normalize((viewMatrix*vec4(normalize(vec3(f.x,1.2,f.y)),0.)).xyz);`));
  // jezioro i rozlewisko: dno prześwituje przy brzegu, dalej woda ciemnieje; strumyk płynie wzdłuż taśmy, wodospad to lecące smugi
  mat.jezioro=zDnem(woda({color:0x1d5a55,roughness:.06,transparent:true,opacity:.9},`vec2 q=vSw.xz;vec2 f=(texture2D(uW,q*.09+uC*vec2(.010,.006)).xy+texture2D(uW,q*.21-uC*vec2(.009,.013)).xy-1.)*.55;normal=normalize((viewMatrix*vec4(normalize(vec3(f.x,1.6,f.y)),0.)).xyz);float gb=vSw.y-dnoT(q);diffuseColor.rgb=mix(vec3(.30,.36,.20),diffuseColor.rgb,smoothstep(.05,1.1,gb));diffuseColor.a=mix(.42,.93,smoothstep(.02,.75,gb));`));
  /* podziemne jezioro: czarnozielone, prawie gładkie, lekkie koła od kropel */
  mat.podziemne=woda({color:0x0c3a3a,roughness:.04,transparent:true,opacity:.86},`diffuseColor.rgb*=mix(1.,.30,step(vSw.y,-9.));vec2 q=vSw.xz;vec2 f=(texture2D(uW,q*.07+uC*vec2(.006,.004)).xy+texture2D(uW,q*.17-uC*vec2(.005,.007)).xy-1.)*.28;vec2 c=floor(q*.55);float ti=uC*.35+fract(sin(dot(c,vec2(12.9,78.2)))*437.);vec2 o=(c+.5+.3*sin(floor(ti)*vec2(3.7,5.1)+c))/.55-q;float r=length(o),w=fract(ti)*2.4;f+=normalize(o+.001)*sin((r-w)*22.)*exp(-pow((r-w)*5.,2.))*(1.-fract(ti))*.5;normal=normalize((viewMatrix*vec4(normalize(vec3(f.x,1.6,f.y)),0.)).xyz);`);
  /* w jaskini strumyk jest ciemny, bo nie ma nad nim nieba; przy czeluści w sali (64.5, 81.3) woda opływa kamienny brzeg */
  mat.strumyk=woda({color:0x3f8a86,roughness:.06,transparent:true,opacity:.74,side:THREE.DoubleSide,forceSinglePass:true},`float pod=max(step(vSw.y,-9.),step(vSw.y,-5.)*smoothstep(54.,59.,vSw.x)*(1.-smoothstep(66.,69.,vSw.x))*step(74.,vSw.z)*step(vSw.z,96.));if(vSw.y>-8.&&vSw.y<-5.&&distance(vSw.xz,vec2(64.5,81.3))<1.62)discard;vec2 q=vPl;vec2 f=texture2D(uW,vec2(q.x*.42,q.y*.30-uC*.34)).xy+texture2D(uW,vec2(q.x*.8+.3,q.y*.5-uC*.52)).xy-1.;float pz=smoothstep(.60,.80,texture2D(uW,vec2(q.x*.9,q.y*.34-uC*.42)).x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.96,.95),pz*mix(.62,.30,pod));diffuseColor.rgb*=mix(1.,.26,pod);normal=normalize((viewMatrix*vec4(normalize(vec3(f.x*1.3,1.2,f.y*1.3)),0.)).xyz);`);
  {const p=mat.strumyk.onBeforeCompile;mat.strumyk.onBeforeCompile=s=>{p(s);s.vertexShader=s.vertexShader.replace('varying vec3 vSw;','varying vec3 vSw;attribute vec2 aP;varying vec2 vPl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPl=aP;');s.fragmentShader=s.fragmentShader.replace('varying vec3 vSw;','varying vec3 vSw;varying vec2 vPl;').replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
#if defined(RE_IndirectSpecular)
radiance*=mix(1.,.10,pod);
#endif`)};mat.strumyk.customProgramCacheKey=()=>'strumyk'}
  /* potok: przy brzegach woda jest płytka i przezroczysta, w środku ciemniejsza; piana tylko tam, gdzie jest spadek. aP: w poprzek −1…1, droga, spadek 0–1 */
  mat.potok=woda({color:0x23625c,roughness:.07,transparent:true,opacity:.9,side:THREE.DoubleSide,forceSinglePass:true},`vec3 q=vPl;float br=abs(q.x);vec2 f=texture2D(uW,vec2(q.x*.34+vSw.x*.05,q.y*.30-uC*mix(.13,.40,q.z))).xy+texture2D(uW,vec2(q.x*.6+.3,q.y*.52-uC*mix(.20,.62,q.z))).xy-1.;float n=texture2D(uW,vec2(q.x*.7,q.y*.36-uC*mix(.16,.46,q.z))).x,pz=smoothstep(mix(.80,.50,q.z),mix(.92,.72,q.z),n)*(1.-br*.4);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.40,.24),smoothstep(.35,.95,br)*.75);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.94,.93),pz*mix(.35,.85,q.z));diffuseColor.a=mix(.88,.18,smoothstep(.30,.98,br+(n-.5)*.35));diffuseColor.a=max(diffuseColor.a,pz*.7*(1.-smoothstep(.85,1.,br)));normal=normalize((viewMatrix*vec4(normalize(vec3(f.x*mix(.5,1.4,q.z),1.3,f.y*mix(.5,1.4,q.z))),0.)).xyz);`);
  {const p=mat.potok.onBeforeCompile;mat.potok.onBeforeCompile=s=>{p(s);s.vertexShader=s.vertexShader.replace('varying vec3 vSw;','varying vec3 vSw;attribute vec3 aP;varying vec3 vPl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPl=aP;');s.fragmentShader=s.fragmentShader.replace('varying vec3 vSw;','varying vec3 vSw;varying vec3 vPl;')};mat.potok.customProgramCacheKey=()=>'potok'}
  const wodospad=m=>wstrzyk(Object.assign(m,{transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}),s=>{s.uniforms.uC=czas;s.uniforms.uW={value:te.woda.normalMap};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aP;varying vec3 vPl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPl=aP;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPl;uniform float uC;uniform sampler2D uW;').replace('#include <color_fragment>',`float t=vPl.y,k=vPl.x;float a1=texture2D(uW,vec2(k*.55+vPl.z*.37,t*.42-uC*.62)).x,a2=texture2D(uW,vec2(k*1.3+vPl.z*.71+.4,t*.75-uC*.95)).y,a3=texture2D(uW,vec2(k*.22+vPl.z,t*.16-uC*.30)).x;float sm=smoothstep(.36,.66,a1*.55+a2*.45+(a3-.5)*.7);float br=1.-smoothstep(.55,1.,abs(k)+(a2-.5)*.9);diffuseColor.rgb*=mix(vec3(.52,.74,.76),vec3(1.12),sm);diffuseColor.a*=br*mix(.30,.95,sm)*smoothstep(0.,.10,t+.02);`)});
  mat.wodospad=wodospad(new THREE.MeshStandardMaterial({color:0xeaf6f6,roughness:.55}));/* ta sama woda pod ziemią: słońce tam nie zagląda, jasność ustawia tykKrasu */mat.sacz=wodospad(new THREE.MeshBasicMaterial({color:0x4a5c60}));
  mat.skala=wstrzyk(new THREE.MeshStandardMaterial({...te.ziemia,vertexColors:true,side:THREE.DoubleSide}),s=>{s.vertexShader=s.vertexShader.replace('#include <common>',SWIAT_V+'varying vec3 vNs;').replace('#include <project_vertex>',PO_V+'\nvNs=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw,vNs;').replace('#include <map_fragment>','vec3 an=abs(normalize(vNs));an/=an.x+an.y+an.z;vec3 t3=texture2D(map,vSw.zy*.23).rgb*an.x+texture2D(map,vSw.xz*.23).rgb*an.y+texture2D(map,vSw.xy*.23).rgb*an.z;float l3=dot(t3,vec3(.33));diffuseColor.rgb*=vec3(l3)*1.5;')});
  mat.plytki=std('plytki');mat.kolor=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6});mat.metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.85});mat.szklo=new THREE.MeshStandardMaterial({color:0xcfe6ee,transparent:true,opacity:.22,roughness:.05,side:THREE.DoubleSide});
  mat.zar=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xff7a2a,emissiveIntensity:3,roughness:1});mat.ametyst=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.05,emissive:0x7a3fe0,emissiveIntensity:.22,flatShading:true});mat.kwarc=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.10,metalness:.05,emissive:0xa8c8d8,emissiveIntensity:.10,flatShading:true});mat.krysztal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:.1,emissive:0x6fd0ff,emissiveIntensity:.35,flatShading:true});
  mat.fontanna=woda({color:0x2c7f86,roughness:.05,transparent:true,opacity:.80},`vec2 q=vSw.xz;float r=length(q),a=sin(r*17.-uC*7.)*exp(-abs(r-1.25)*1.5);vec2 f=texture2D(uW,q*.42+uC*.05).xy+texture2D(uW,q*.7-uC*.06).xy-1.;f=f*.9+normalize(q+.001)*a*.32;normal=normalize((viewMatrix*vec4(normalize(vec3(f.x,1.3,f.y)),0.)).xyz);`);
}
/* liście, trawa i kwiaty: wiatr w shaderze wierzchołków, światło prześwituje, gdy patrzy się pod słońce */
const WIATR='uniform float uC,uWi;vec3 wieje(vec3 p,float s){float a=sin(uC*1.3+p.x*.32+p.z*.21)*.6+sin(uC*2.9+p.x*1.1+p.z*.8)*.25+sin(uC*6.1+p.x*3.7+p.y*4.)*.10;return p+vec3(a,-.12*abs(a),a*.45)*s*uWi;}';
function liscie(t,sila){
  const m=wstrzyk(new THREE.MeshStandardMaterial({map:t,alphaTest:.32,side:THREE.DoubleSide,roughness:.62}),s=>{
    s.uniforms.uC=czas;s.uniforms.uWi=wiatrU;s.uniforms.uSl=slonceU;s.uniforms.uSk=slonceK;s.uniforms.uSi={value:sila};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+WIATR+'uniform float uSi;attribute vec3 aN;varying vec3 vSw;').replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalize(normalMatrix*aN);')
      .replace('#include <project_vertex>','vec4 mvPosition=instanceMatrix*vec4(transformed,1.);mvPosition.xyz=wieje(mvPosition.xyz,uSi);vSw=mvPosition.xyz;mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw;uniform vec3 uSl,uSk;').replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection=1.;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>','float prz=pow(max(dot(normalize(vSw-cameraPosition),uSl),0.),5.);outgoingLight+=diffuseColor.rgb*uSk*(prz*.30+.03);\n#include <opaque_fragment>')});
  return m;
}

/* ---------- budowanie: bryły o tym samym materiale trafiają do jednej siatki ---------- */
let kosze={},dachowki=[],pekiGrup={};const uklad=[new THREE.Matrix4()],bialy=new THREE.Color(1,1,1),cele=[],przeszkody=[];
const macierz=(x,y,z,ry=0,rx=0,rz=0,s=1)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),typeof s==='number'?V(s,s,s):s);
const tu=()=>uklad[uklad.length-1],w=(m,f)=>{uklad.push(tu().clone().multiply(m));f();uklad.pop()};
/* Każda bryła od razu dostaje swoje miejsce i mały zapis: normalna i barwa po 16 bitów, a wspólne wierzchołki zostają wspólne.
   Pudełko i walec zajmują dzięki temu od dwóch do sześciu razy mniej pamięci niż osobne trójkąty w pełnych liczbach. */
const _mD=new THREE.Matrix4(),_mN=new THREE.Matrix3(),i16=v=>v>=1?32767:v<=-1?-32767:Math.round(v*32767);
function daj(k,geo,x=0,y=0,z=0,ry=0,rx=0,rz=0,kol=bialy,s=1){
  const M=_mD.copy(tu()).multiply(macierz(x,y,z,ry,rx,rz,s)),e=M.elements,q=_mN.getNormalMatrix(M).elements,P=geo.attributes.position,N=geo.attributes.normal,U=geo.attributes.uv,n=P.count,p=new Float32Array(n*3),nb=new Int16Array(n*6),u=U?new Float32Array(n*2):null;
  /* null: bryła ma własne kolory w wierzchołkach */const C=kol===null?geo.attributes.color:null;kol=kol===null?bialy:kol.isColor?kol:new THREE.Color(kol);let r=i16(kol.r),g=i16(kol.g),b=i16(kol.b);
  for(let i=0,j=0,h=0;i<n;i++,j+=3,h+=6){const a=P.getX(i),c=P.getY(i),d=P.getZ(i);p[j]=e[0]*a+e[4]*c+e[8]*d+e[12];p[j+1]=e[1]*a+e[5]*c+e[9]*d+e[13];p[j+2]=e[2]*a+e[6]*c+e[10]*d+e[14];
    if(N){const a=N.getX(i),c=N.getY(i),d=N.getZ(i),X=q[0]*a+q[3]*c+q[6]*d,Y=q[1]*a+q[4]*c+q[7]*d,Z=q[2]*a+q[5]*c+q[8]*d,l=32767/(Math.sqrt(X*X+Y*Y+Z*Z)||1);nb[h]=X*l;nb[h+1]=Y*l;nb[h+2]=Z*l}if(C){r=i16(C.getX(i));g=i16(C.getY(i));b=i16(C.getZ(i))}nb[h+3]=r;nb[h+4]=g;nb[h+5]=b;if(u){u[i*2]=U.getX(i);u[i*2+1]=U.getY(i)}}
  const E=tu().elements;(kosze[k+'|'+Math.round((E[12]+(E[0]*x+E[8]*z)*.7)/50)+','+Math.round((E[14]+(E[2]*x+E[10]*z)*.7)/50)]??=[]).push({n,p,nb,u,ix:geo.index?geo.index.array:null});
}
/* Po wysłaniu do karty graficznej kopia w pamięci nie jest już potrzebna. Dotyczy tylko nieruchomej wsi: ruchome rzeczy bywają potem zmieniane. */
const zapomnij=function(){this.array=null},czeka=[];/* czeka: rzeczy zbudowane, zanim powstały materiały */

/* Kafelki świata: im mniejszy kafelek, tym mniej rysuje się tego, czego nie widać, ale tym więcej osobnych poleceń dla karty. Dlatego 50 m, a tam, gdzie jest
   gęsto, 25 m. Bryłę rozciągniętą na pół wyspy (poszycie, ściany kanionu) też tnie się po trójkątach. Przejrzyste zostają w całości, bo liczy się ich kolejność. */
const GESTO=22000,DLUGA=60,PROSTE=new Set(['kolor','gladki','zelazo','metal','lina']);
function kafelki(){const nowe={},pudlo=q=>{const p=q.p;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.length;i+=3){if(p[i]<a)a=p[i];if(p[i]>c)c=p[i];if(p[i+2]<b)b=p[i+2];if(p[i+2]>d)d=p[i+2]}q.s=[(a+c)/2,(b+d)/2];return Math.max(c-a,d-b)};
  const potnij=q=>{const kom={},m=q.ix?q.ix.length:q.n,p=q.p,w=i=>q.ix?q.ix[i]:i;for(let i=0;i<m;i+=3){const a=w(i),b=w(i+1),c=w(i+2);(kom[Math.floor((p[a*3]+p[b*3]+p[c*3])/75)+','+Math.floor((p[a*3+2]+p[b*3+2]+p[c*3+2])/75)]??=[]).push(a,b,c)}
    return Object.values(kom).map(l=>{const nr=new Map(),ix=l.map(i=>{let v=nr.get(i);if(v===undefined)nr.set(i,v=nr.size);return v}),n=nr.size,r={n,p:new Float32Array(n*3),nb:new Int16Array(n*6),u:q.u?new Float32Array(n*2):null,ix};for(const [i,j] of nr){r.p.set(q.p.subarray(i*3,i*3+3),j*3);r.nb.set(q.nb.subarray(i*6,i*6+6),j*6);if(q.u)r.u.set(q.u.subarray(i*2,i*2+2),j*2)}pudlo(r);return r})};
  for(const kk in kosze){const k=kk.split('|')[0],mt=mat[k];if(!kosze[kk]||!mt||mt.transparent){nowe[kk]=kosze[kk];continue}for(const q of kosze[kk])for(const r of pudlo(q)>DLUGA?potnij(q):[q])(nowe[k+'|'+Math.floor(r.s[0]/50)+','+Math.floor(r.s[1]/50)]??=[]).push(r)}
  kosze={};for(const kk in nowe){const l=nowe[kk];if(!l?.[0]?.s){kosze[kk]=l;continue}let t=0;for(const q of l)t+=(q.ix?q.ix.length:q.n)/3;if(t<GESTO){kosze[kk]=l;continue}for(const q of l)(kosze[kk.split('|')[0]+'|c'+Math.floor(q.s[0]/25)+','+Math.floor(q.s[1]/25)]??=[]).push(q)}}
function zlej(cel=scena){if(cel===scena)kafelki();
  for(const kk in kosze){const l=kosze[kk],k=kk.split('|')[0],mt=mat[k],zInd=l.some(q=>q.ix),g=new THREE.BufferGeometry();let n=0,t=0;for(const q of l){n+=q.n;t+=q.ix?q.ix.length:q.n}
    const mapa=!mt||mt.map||mt.normalMap||mt.alphaMap||mt.bumpMap||mt.roughnessMap||mt.emissiveMap||mt.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile,p=new Float32Array(n*3),nb=new Int16Array(n*6),u=mapa?new Float32Array(n*2):null;let ix=zInd?new(n>65535?Uint32Array:Uint16Array)(t):null,o=0,j=0;
    for(const q of l){p.set(q.p,o*3);nb.set(q.nb,o*6);if(u&&q.u)u.set(q.u,o*2);if(ix){if(q.ix)for(let i=0;i<q.ix.length;i++)ix[j++]=q.ix[i]+o;else for(let i=0;i<q.n;i++)ix[j++]=i+o}o+=q.n}
    /* gęste siatki mają na końcu indeksu lżejsze postacie na daleko i do cieni; przełącza je widac.js */const D=t>5400&&PROSTE.has(k)?uprosc(p,nb,ix,n,cel.userData.jak):null;if(D){ix=D.ix;g.userData.lod=D.lod;g.setDrawRange(...D.lod.st[0])}
    const N=new THREE.InterleavedBuffer(nb,6);
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(N,3,0,true));g.setAttribute('color',new THREE.InterleavedBufferAttribute(N,3,3,true));if(u)g.setAttribute('uv',new THREE.BufferAttribute(u,2));if(ix)g.setIndex(new THREE.BufferAttribute(ix,1));
    if(cel===scena){g.computeBoundingSphere();g.computeBoundingBox();for(const a of [g.attributes.position,N,g.attributes.uv,g.index])a?.onUpload(zapomnij)}
    kosze[kk]=null;const m=new THREE.Mesh(g,mt);if(!mt)czeka.push([m,k]);m.castShadow=!/^szyba|^lampa|^(szklo|zar|knot|kaluza)$/.test(k);m.receiveShadow=true;cel.add(m)}
  kosze={};for(let i=czeka.length;i--;)if(mat[czeka[i][1]]){czeka[i][0].material=mat[czeka[i][1]];czeka.splice(i,1)}
}
/* osobna, ruchoma rzecz: to, co zbuduje f, trafia do własnej grupy zamiast do wspólnych siatek; jak: własne progi uproszczeń, {oczka,progi} z prosciej.js */
function grupa(f,jak){const s=[kosze,pekiGrup,dachowki];kosze={};pekiGrup={};dachowki=[];uklad.push(new THREE.Matrix4());const g=new THREE.Group();if(jak)g.userData.jak=jak;try{f();zlej(g);zlejLiscie(g);if(dachowki.length)dachy(g)}finally{uklad.pop();[kosze,pekiGrup,dachowki]=s}return g}
const skl=.42; // powtórzeń tekstury na metr
function klocek(a,b,c,k=skl){const g=new THREE.BoxGeometry(a,b,c),u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<u.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));nx>.5?u.setXY(i,Z*k,Y*k):ny>.5?u.setXY(i,X*k,Z*k):u.setXY(i,X*k,Y*k)}return g}
/* jedna deska długości a: słoje biegną wzdłuż, a rowki tekstury nigdy jej nie przecinają */
let nrDechy=0;function decha(a,b,c){const g=klocek(a,b,c),u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position,i=nrDechy++,sl=i*7%5,od=i*.377%1;for(let j=0;j<u.count;j++){const bok=Math.abs(n.getX(j))>.5,sz=Math.abs(n.getY(j))>.5?p.getZ(j)/c+.5:p.getY(j)/b+.5;u.setXY(j,(sl+.12+.76*sz)/5,bok?od+p.getZ(j)*.4:od+p.getX(j)*.4)}return g}
const toczony=(p,n=32,k=1)=>{const g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*4*k,u.getY(i)*2*k);return g};
const walec=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n);
const luk=(r,g,gl0,n=14)=>{const s=new THREE.Shape();s.absarc(0,0,r+g,0,Math.PI);s.absarc(0,0,r,Math.PI,0,true);const q=new THREE.ExtrudeGeometry(s,{depth:gl0,bevelEnabled:false,curveSegments:n});return q};
/* części rzeczy, które mają własne słowa; wypełnia je slowa.js */
const CZE={};const cze=(n,...a)=>CZE[n]&&CZE[n](...a);
function slowo(es,pl,x,y,z,r,zn=y){const p=V(x,y,z).applyMatrix4(tu()),q=V(x,zn,z).applyMatrix4(tu());cele.push({es,pl,p,r,q})}
const przeszkoda=(x,z,r)=>{const p=V(x,0,z).applyMatrix4(tu());przeszkody.push({x:p.x,z:p.z,r})};

/* pęki liści: [rodzaj] → pozycje, kierunek od środka korony i odcień */
function pek(rodz,x,y,z,nx,ny,nz,s,j=1){const p=V(x,y,z).applyMatrix4(tu()),n=V(nx,ny,nz).transformDirection(tu());(pekiGrup[rodz]??=[]).push([p,n,s,j])}
function korona(rodz,cx,cy,cz,rx,ry,rz,ile,s){for(let i=0;i<ile;i++){const a=R()*6.283,u=R()*2-1,q=Math.sqrt(1-u*u),r=.62+.40*Math.cbrt(R()),nx=q*Math.cos(a),nz=q*Math.sin(a);pek(rodz,cx+nx*rx*r,cy+u*ry*r,cz+nz*rz*r,nx,u+.25,nz,s*(.75+R()*.5),(.62+.38*gl(-.9,.6,u))*(.62+.38*gl(.6,1,r))*(.85+R()*.3))}}
const geoL=new THREE.PlaneGeometry(1,1);geoL.translate(0,.18,0);const matL={};
function zlejLiscie(cel=scena){
  for(const rodz in pekiGrup){const ml=matL[rodz]??=(()=>{const t=galazka(rodz);return[liscie(t,{cyprys:.05,pelargonia:.03,kwiat:.05,lawenda:.06,sosna:.07,pomidor:.03,naranjo:.06,limonero:.06,cerezo:.06,granado:.06,almendro:.06,higuera:.05,hiedra:.02,ortiga:.06}[rodz]||.11),new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.4,side:THREE.DoubleSide})]})(),kom={};
    for(const p of pekiGrup[rodz])(kom[Math.round(p[0].x/50)+','+Math.round(p[0].z/50)]??=[]).push(p);
    for(const n in kom){const l=kom[n],m=new THREE.InstancedMesh(geoL.clone(),ml[0],l.length),aN=new Float32Array(l.length*3),k=new THREE.Color(),o=new THREE.Object3D();
    l.forEach(([p,n,s,j],i)=>{o.position.copy(p);o.rotation.set((R()-.5)*(rodz==='lawenda'?.5:1.5),R()*6.283,(R()-.5)*(rodz==='cyprys'||rodz==='lawenda'?.5:2.4));o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);aN.set([n.x,n.y,n.z],i*3);k.setRGB(j,j,j*(.92+R()*.12));m.setColorAt(i,k)});
    m.geometry.setAttribute('aN',new THREE.InstancedBufferAttribute(aN,3));m.castShadow=m.receiveShadow=true;m.customDepthMaterial=ml[1];cel.add(m)}}
}
function pien(x,y,z,h,r,kr,ile,kol){ // pień z rozgałęzieniami; zwraca końce gałęzi
  const konce=[];const g=(a,k,d,r0,gen)=>{const b=a.clone().addScaledVector(k,d),s=a.clone().lerp(b,.5),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),k),geo=walec(r0*.72,r0,d*1.06,8);geo.applyQuaternion(q);daj('kora',geo,s.x,s.y,s.z,0,0,0,kol);if(!gen){konce.push(b);return}
    for(let i=0;i<ile;i++){const f=i/ile*6.283+R()*1.2;g(b,k.clone().add(V(Math.cos(f)*kr,.12+R()*.3,Math.sin(f)*kr)).normalize(),d*(.62+R()*.2),r0*.66,gen-1)}};
  g(V(x,y-.1,z),V((R()-.5)*.25,1,(R()-.5)*.25).normalize(),h,r,2);return konce;
}
function drzewoP(x,z,s=1){const y=H(x,z);w(macierz(x,y,z,R()*6,0,0,s),()=>{for(const k of pien(0,0,0,1.35,.13,.5,3,0xb8a890))korona('pomarancza',k.x*.9,k.y+.1,k.z*.9,.62,.52,.62,26,.62);korona('pomarancza',0,2.75,0,1.25,.95,1.25,110,.66);
  for(let i=0;i<26;i++){const a=R()*6.28,u=R()*1.5-.8,q=Math.sqrt(1-Math.min(1,u*u));daj('gladki',new THREE.SphereGeometry(.062,10,8),Math.cos(a)*q*1.3,2.72+u*.92,Math.sin(a)*q*1.3,0,0,0,R()<.3?0xf39a1e:0xee7a10)}
  daj('mur',toczony([[.62,0],[.7,.0],[.7,.16],[.58,.18]],20,.6),0,.02,0);cze('pomarancza')});przeszkoda(x,z,.6)}
function oliwka(x,z,s=1){const y=H(x,z);w(macierz(x,y,z,R()*6,0,0,s),()=>{for(const k of pien(0,0,0,1.15,.27,.75,3,0xa79e90))korona('oliwka',k.x,k.y+.15,k.z,.85,.6,.85,34,.72);korona('oliwka',0,2.9,0,1.9,1,1.9,90,.75);cze('oliwka')});przeszkoda(x,z,.55*s)}
function cyprys(x,z,h=8){const y=H(x,z);w(macierz(x,y,z,R()*6),()=>{daj('kora',walec(.08,.17,h*.9,8),0,h*.42,0,0,0,0,0x8f7d68);const n=h*62|0;for(let i=0;i<n;i++){const t=Math.pow(R(),.85),a=R()*6.283,r=(.16+.72*Math.pow(Math.sin(Math.PI*Math.pow(t*.93+.05,.62)),.9))*(.75+R()*.3)*h/8;pek('cyprys',Math.cos(a)*r,.35+t*h*.97,Math.sin(a)*r,Math.cos(a),.35,Math.sin(a),.62+R()*.4,.7+R()*.5)}cze('cyprys',h)});przeszkoda(x,z,.6)}
function donica(x,z,s=1,rodz='pelargonia',y=0){w(macierz(x,y,z,R()*6,0,0,s),()=>{daj('gladki',toczony([[0,0],[.15,0],[.17,.03],[.23,.3],[.26,.31],[.26,.36],[.21,.36],[.2,.32],[0,.32]],18),0,0,0,0,0,0,0xb5613c);korona(rodz,0,.52,0,.24,.2,.24,16,.34);if(s>.8)cze('donica')})}

function okno(x,y,z,o){const a=o.sz||.95,b=o.wy||1.35;w(macierz(x,y,z),()=>{
  /* w domu z wnętrzem skrzydła się otwierają: ventanas.js */if(o.izba)OKNA.push({id:o.szyba.slice(6),m:tu().clone(),a,b,kol:o.stol,szyba:y>3.3&&o.szyba2||o.szyba});else daj((y>3.3&&o.szyba2)||o.szyba||'szyba',new THREE.PlaneGeometry(a,b),0,0,.035);daj('gladki',klocek(a+.34,.16,.14),0,b/2+.09,.05,0,0,0,o.obr);daj('gladki',klocek(a+.44,.1,.30),0,-b/2-.05,.12,0,0,0,o.obr);for(const q of [-1,1])daj('gladki',klocek(.15,b,.12),q*(a/2+.08),0,.05,0,0,0,o.obr);
  if(!o.izba)for(const [X,W,Y,Hh] of [[0,.05,0,b],[-a/2+.03,.05,0,b],[a/2-.03,.05,0,b],[0,a,b*.17,.045],[0,a,-b/2+.03,.05],[0,a,b/2-.03,.05]])daj('drewno',klocek(W,Hh,.05),X,Y,.055,0,0,0,o.stol);
  /* domy z wnętrzem mają okiennice na zawiasach, osobno: okiennice.js */if(o.izba)OKIENNICE.push({id:o.szyba.slice(6),m:tu().clone(),kol:o.okien});else for(const q of [-1,1])w(macierz(q*(a/2+.17),0,.10,q*.12),()=>{daj('gladki',klocek(a/2+.04,b+.04,.045,1.4),q*(a/4),0,0,0,0,0,o.okien);for(let i=0;i<9;i++)daj('gladki',klocek(a/2-.07,.035,.03),q*(a/4),-b/2+.16+i*(b-.3)/8,.03,0,.5,0,o.okien)});
  /* gdzie okiennice zamyka się na noc, doniczki wiszą pod parapetem w żelaznych obręczach */
  const n=o.nisko&&y<3?.52:0;if(o.kwiaty)for(let i=0;i<3;i++){const X=(i-1)*.31;donica(n?X:(i-1)*.3,n?.2:.17,.52,'pelargonia',-b/2-n);if(n){daj('zelazo',new THREE.TorusGeometry(.127,.009,6,22),X,-b/2-n+.135,.2,0,Math.PI/2);daj('zelazo',klocek(.018,.018,.10),X,-b/2-n+.135,.035);daj('zelazo',klocek(.03,.12,.012),X,-b/2-n+.12,.008)}}})}
/* głowica latarni i kinkiet: lampa wisząca na ramieniu o długości l, przy ścianie w (0,0,0) */
/* Lampa, którą ktoś musi zapalić (faroles.js): zwraca kolor z jej numerem dla bryły, która świeci. id – stała nazwa, o – kto, gdzie się przy niej staje
   i dokąd sięga żerdź: st i tip w tym samym układzie co lampa. Ta sama nazwa po przebudowie domu dostaje ten sam numer. */
const FAR=[],lampaNr=(id,x,y,z,o={})=>{let n=FAR.findIndex(q=>q.id===id);if(n<0)n=FAR.length;const M=tu(),p=Object.assign(V(x,y,z).applyMatrix4(M),{id,far:n,pal:0},o);if(o.st)p.st=V(...o.st).applyMatrix4(M);p.tip=(o.tip?V(...o.tip):V(x,y,z)).applyMatrix4(M);PAL.value[n]=0;FAR[n]=p;lampy.push(p);return new THREE.Color().setRGB(n/64,0,1)};
/* wisząca lampa naftowa: hak, blaszany klosz, szkiełko, płomień i mosiężny zbiornik pod nim; (x,y,z) to miejsce płomienia */
const naftowa=(M,x,y,z,g,kol=0xc08a3a,nr)=>{daj('zelazo',walec(.007,.007,max0(g-.20),6),x,y+.20+max0(g-.20)/2,z);for(const e of [-1,1]){daj('metal',klocek(.010,.34,.010),x+e*.098,y+.03,z,0,0,e*.10,0xb5813c)}daj('metal',klocek(.17,.010,.012),x,y+.20,z,0,0,0,0xb5813c);
  daj('gladki',toczony([[.03,.19],[.055,.185],[.205,.075],[.21,.06],[.195,.062],[.05,.165],[.03,.168]],28),x,y,z,0,0,0,kol);daj('szklo',toczony([[.022,-.055],[.034,-.02],[.036,.01],[.022,.06],[.018,.15],[.019,.155]],20),x,y,z);daj(M,new THREE.SphereGeometry(.024,12,10).scale(1,1.9,.7),x,y+.004,z,0,0,0,nr);
  daj('metal',toczony([[0,-.165],[.045,-.162],[.085,-.140],[.094,-.115],[.080,-.088],[.036,-.072],[.026,-.055],[0,-.055]],26),x,y,z,0,0,0,0xb5813c);daj('metal',walec(.006,.006,.03,8).rotateZ(Math.PI/2),x+.040,y-.062,z,0,0,0,0x8a6a30)},max0=v=>Math.max(0,v);
const glowica=o=>farol({THREE,daj,w,macierz,walec,klocek,toczony},o),kinkiet=(l,id,o)=>{const nr=id&&lampaNr(id,0,-.14,l+.16,{st:[0,0,l+.62],tip:[0,-.15,l-.03],...o});daj('zelazoK',klocek(.022,.022,l),0,.20,l/2);daj('zelazoK',klocek(.05,.16,.014),0,.15,.007);daj('zelazoK',klocek(.014,.014,.17),0,.14,.08,0,.75);w(macierz(0,-.03,l-.03),()=>glowica({rg:.088,rd:.058,h:.19,noga:0,nr}))};
function latarnia(x,z,ry=0){w(macierz(x,H(x,z),z,ry),()=>{daj('zelazo',toczony([[.2,0],[.2,.1],[.12,.18],[.09,.6],[.055,.7],[.045,2.9],[.07,2.95],[.03,3.05]],14));const nr=lampaNr('plac'+plNr++,0,3.25,0,{rodz:'plac',kto:'ladron',tip:[0,3.08,0]});w(macierz(0,3.33,0),()=>glowica({nr}));cze('latarnia')});przeszkoda(x,z,.3)}
const lampy=[],OKIENNICE=[],OKNA=[];let plNr=0,doNr=0;
/* dachówka: połówka rury; układana rzędami, każda trochę inna */
function polac(x,y,z,dl,sk,kat,ry){w(macierz(x,y,z,ry),()=>{const k=.235,r=.40,nx=Math.round(dl/k),nr=Math.ceil(sk/r);daj('gladki',klocek(dl,.08,sk),0,-Math.sin(kat)*sk/2-.03,Math.cos(kat)*sk/2,0,kat,0,0x7c4630);
  for(let j=0;j<nr;j++)for(let i=0;i<nx;i++)for(const s of [0,1]){const d=(j+.55)*r;dachowki.push([tu().clone().multiply(macierz(-dl/2+(i+.25+s*.5)*k*dl/(nx*k),-Math.sin(kat)*d+(s?.075:.028)+(R()-.5)*.012,Math.cos(kat)*d,(R()-.5)*.05,kat+(s?-.045:-.02),s?0:Math.PI)),.72+R()*.5,R()])}
})}
function dom(k,r,o){
  const x=o.X??Math.sin(k)*r,z=o.Z??Math.cos(k)*r,{sz,wy,gl:g}=o;w(macierz(x,o.Y||0,z,o.RY??k+Math.PI),()=>{
    const s=.42,sk=(g/2+.45)/Math.cos(s),top=wy+Math.tan(s)*(g/2);
    // dom, do którego można wejść, ma prawdziwe ściany z otworami (izby.js); pozostałe są pełną bryłą
    if(o.izba)o.izba(o);else{daj('tynk',klocek(sz,wy,g),0,wy/2,0,0,0,0,o.kol);daj('tynk',klocek(sz+.06,.75,g+.06),0,.375,0,0,0,0,o.pas)}
    const sh=new THREE.Shape([new THREE.Vector2(-g/2,0),new THREE.Vector2(g/2,0),new THREE.Vector2(0,Math.tan(s)*g/2)]),t=new THREE.ExtrudeGeometry(sh,{depth:sz,bevelEnabled:false}),u=t.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*skl,u.getY(i)*skl);daj('tynk',t,-sz/2,wy,0,Math.PI/2,0,0,o.kol);
    polac(0,top+.10,0,sz+.5,sk,s,0);polac(0,top+.10,0,sz+.5,sk,s,Math.PI);for(let i=0;i<(sz+.5)/.38;i++)dachowki.push([tu().clone().multiply(macierz(-sz/2-.1+i*.38,top+.13,0,Math.PI/2,0,0,V(1.25,1.25,1))),.7+R()*.4,R()]);
    daj('gladki',klocek(sz+.3,.14,.24),0,wy-.05,g/2+.1,0,0,0,o.obr);/* końce krokwi idą pod dachem, równolegle do niego, i kończą się tuż przed okapem */for(let i=0;i<Math.floor(sz/.6+.01);i++)daj('drewno',klocek(.085,.085,.30),-sz/2+.3+i*.6,wy-.165,g/2+.315,0,s,0,0x8b6a4c);
    // drzwi w kamiennym łuku
    const f=g/2,dx=o.dx||0;w(macierz(dx,0,f),()=>{for(const q of [-1,1])daj('mur',klocek(.26,2.05,.22,.9),q*.72,1.02,.06);daj('mur',luk(.59,.26,.17),0,2.05,0);if(!o.izba)daj('drewno',klocek(1.18,2.05,.07,.9),0,1.02,.03,0,0,0,o.drzwi);daj('drewno',new THREE.CircleGeometry(.59,20,0,Math.PI),0,2.05,.05,0,0,0,o.drzwi);
      if(!o.izba){for(let i=0;i<4;i++)for(let j=0;j<4;j++)daj('zelazo',new THREE.SphereGeometry(.026,8,6),-.42+i*.28,.4+j*.48,.075);daj('zelazo',new THREE.TorusGeometry(.065,.013,6,16),.32,1.12,.10)}daj('mur',klocek(1.7,.16,.55,.8),0,.08,.3);
      /* przy pustym domu nie ma kto zapalać lampy */if(!o.pusty)w(macierz(1.25,2.35,.05),()=>{kinkiet(.32,'dom'+doNr++,{rodz:'dom',moc0:7})})});
    for(const [X,Y,q] of o.okna)okno(X,Y,f,{...o,sz:.95,wy:1.35,...(q||{})});
    w(macierz(0,0,0,Math.PI),()=>{for(let y=1.85;y<wy-.7;y+=2.85)for(const q of [-1,1])okno(q*sz*.25,y,f,{...o,sz:.95,wy:1.35,kwiaty:y<2&&q>0});/* tylne drzwi ma tylko dom, w którym dokądś prowadzą (izby.js) */if(sz>7&&!o.izba)daj('drewno',klocek(1,2.05,.1),0,1.05,f+.02,0,0,0,o.drzwi)});
    if(o.balkon){const [X,Y,W]=o.balkon;w(macierz(X,Y,f),()=>{daj('gladki',klocek(W,.14,.95),0,0,.47,0,0,0,o.obr);for(const q of [-1,1])daj('zelazo',klocek(.05,.35,.6),q*(W/2-.2),-.22,.3,0,.6);const n=W/.12|0;for(let i=0;i<=n;i++)daj('zelazo',klocek(.016,.92,.016),-W/2+.03+i*(W-.06)/n,.53,.92);for(const q of [-1,1])for(let i=0;i<7;i++)daj('zelazo',klocek(.016,.92,.016),q*(W/2-.03),.53,.05+i*.14);daj('zelazo',klocek(W,.035,.045),0,1,.92);for(const q of [-1,1])daj('zelazo',klocek(.045,.035,.92),q*(W/2-.03),1,.47);for(let i=0;i<W/.6;i++)donica(-W/2+.35+i*.6,.72,.8,'pelargonia',.07)})}
    if(o.pnacze){const [X,W,Hh]=o.pnacze;for(let i=0;i<W*Hh*26;i++){const a=R(),b=Math.pow(R(),.7),q=(R()-.5)*W*(.35+.65*b);pek(R()<.8?'kwiat':'pomarancza',X+q,.3+b*Hh,f+(o.izba?.24:.08)+R()*.28*b,(R()-.5)*.8,.35,1,.42+R()*.25,.65+R()*.5+a*.05)}daj('kora',walec(.04,.07,Hh*.8,7),X,Hh*.4,f+.09,0,0,.05,0x8f7d68)}
    if(!o.izba)for(let a=-1;a<2;a++)przeszkody.push(...[-1,0,1].map(b=>{const p=V(a*(sz/2-g*.25),0,b*g*.28).applyMatrix4(tu());return{x:p.x,z:p.z,r:g*.36}}));
    cze('dom',o);if(o.slowa)o.slowa();
    cienPod(0,0,sz,g);domy.push({x,z,r:Math.hypot(sz,g)*.44,h:top});
  });
}
const domy=[{x:-13.5,z:-17.5,r:2.6,h:15}],plamy=[];function cienPod(x,z,a,b){plamy.push([tu().clone().multiply(macierz(x,.035,z)),a,b])}
function dzwonnica(x,z,dol,gora){w(macierz(x,0,z,.7),()=>{
  /* dół wieży ma prawdziwe ściany i izbę: torre.js */if(dol)dol();if(gora)for(const e of [-1,1]){daj('gladki',klocek(4.4,.22,.40),0,6.6,e*2,0,0,0,0xe8c88f);daj('gladki',klocek(.40,.22,3.6),e*2,6.6,0,0,0,0,0xe8c88f)}else for(const y of [6.6,10])daj('gladki',klocek(4.4,.22,4.4),0,y,0,0,0,0,0xe8c88f);
  for(const a of [-1,1])for(const b of [-1,1])daj('tynk',klocek(.95,2.9,.95),a*1.52,11.5,b*1.52,0,0,0,0xfff6e6);for(let i=0;i<4;i++)w(macierz(0,0,0,i*Math.PI/2),()=>{daj('gladki',luk(1.05,.22,.25),0,11.9,1.8,0,0,0,0xe8c88f)});daj('tynk',klocek(4,.5,4),0,13.15,0,0,0,0,0xfff6e6);daj('gladki',klocek(4.5,.22,4.5),0,13.45,0,0,0,0,0xe8c88f);
  for(let i=0;i<4;i++)w(macierz(0,15.6,0,i*Math.PI/2),()=>{const kat=.79,sk=3;daj('gladki',new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,-.03,0,-2.15,-2.13,2.15,2.15,-2.13,2.15],3)).setAttribute('normal',new THREE.Float32BufferAttribute([0,.7,.7,0,.7,.7,0,.7,.7],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,1,1,1],2)),0,0,0,0,0,0,0x7c4630);
    for(let j=0;j<8;j++){const d=(j+.55)*.38,W=d*Math.cos(kat)*2,n=Math.max(1,W/.235|0);for(let q=0;q<n;q++)dachowki.push([tu().clone().multiply(macierz(-W/2+(q+.5)*W/n,-Math.sin(kat)*d+.05,Math.cos(kat)*d,0,kat,0)),.7+R()*.5,R()])}});
  /* wiatrowskaz: żelazna ryba, która pokazuje, skąd wieje */daj('zelazo',walec(.022,.03,1.25,8),0,16.2,0);daj('zelazo',new THREE.SphereGeometry(.07,14,10),0,16.5,0);
  w(macierz(0,17.0,0,.9),()=>{const s=new THREE.Shape();s.moveTo(-.46,.02);s.bezierCurveTo(-.30,.24,.10,.25,.32,.05);s.quadraticCurveTo(.44,.13,.60,.21);s.quadraticCurveTo(.53,.02,.60,-.17);s.quadraticCurveTo(.44,-.10,.32,-.03);s.bezierCurveTo(.10,-.22,-.30,-.19,-.46,.02);const o=new THREE.Path();o.absarc(-.27,.06,.028,0,6.283,true);s.holes.push(o);const g=new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false,curveSegments:10});g.translate(0,0,-.01);daj('zelazo',g)});
  mat.braz??=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.38});/* komora zegara, podłoga pod dzwonem i ruchomy dzwon: campanario.js */if(gora)gora();else{daj('braz',toczony([[0,.95],[.2,.93],[.33,.8],[.38,.45],[.5,.12],[.62,0],[.55,.02]],28),0,11.25,0,0,0,0,0xb98a3e);daj('drewno',klocek(3,.16,.16),0,12.25,0,0,0,0,0x7a5a3c)}
  daj('szyba',new THREE.CircleGeometry(.62,28),0,8.3,2.02);daj('gladki',new THREE.TorusGeometry(.68,.10,8,32),0,8.3,2.02,0,0,0,0xe8c88f);
  slowo('la campana','dzwon',0,11.7,0,1.5);slowo('la torre','wieża',0,5,0,3.2,4.6);if(!dol)przeszkoda(0,0,3);cienPod(0,0,4,4)})}

function plac(){
  // bruk: okrągły rynek i ulica na taras nad morzem
  const kolo=new THREE.CircleGeometry(PLAC,72);kolo.rotateX(-Math.PI/2);const ul=new THREE.PlaneGeometry(7.2,22,8,20);ul.rotateX(-Math.PI/2);ul.translate(0,-.012,-21);
  for(const g of [kolo,ul]){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.5,p.getZ(i)*.5);daj('bruk',g,0,.03,0,0,0,0,0xe9dcc6)}
  const n=118;for(let i=0;i<n;i++){const a=i/n*6.283,x=Math.sin(a)*PLAC,z=Math.cos(a)*PLAC;if(z<-10&&Math.abs(x)<3.6||z>10&&Math.abs(x)<2.2)continue;daj('mur',klocek(.68,.2,.28,.7),x,.05,z,a,(R()-.5)*.05,0,new THREE.Color().setScalar(.85+R()*.3))}
  // fontanna
  const sin6=i=>Math.sin(i*1.0472),cos6=i=>Math.cos(i*1.0472);
  const os=toczony([[2.25,0],[2.3,.08],[2.2,.14],[2.12,.5],[2.26,.56],[2.28,.68],[1.95,.7],[1.9,.62],[1.88,.2],[0,.18]],8,1.2);daj('mur',os.toNonIndexed(),0,.02,0,Math.PI/8,0,0,0xf5ead8);
  daj('mur',toczony([[.42,.1],[.42,.5],[.3,.6],[.2,.8],[.17,1.2],[.28,1.38],[.75,1.55],[.98,1.72],[1,1.78],[.9,1.78],[.6,1.66],[.16,1.62],[.13,1.95],[.2,2.05],[.42,2.2],[.44,2.25],[.36,2.25],[.09,2.18],[.07,2.4],[.12,2.48],[0,2.56]],36,.8),0,0,0,0,0,0,0xf5ead8);
  const v=(r,y)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,48).rotateX(-Math.PI/2),mat.fontanna);m.position.y=y;m.receiveShadow=true;scena.add(m)};v(1.93,.58);v(.9,1.75);v(.37,2.235);przeszkoda(0,0,2.55);
  slowo('la fuente','fontanna',0,1.2,0,2,2.95);slowo('el agua','woda',0,.6,1.35,.42,.8);/* z której strony by nie patrzeć, taflę widać nad brzegiem po drugiej stronie */cele.at(-1).alt=[1,2,3,4,5].map(i=>V(sin6(i)*1.35,.6,cos6(i)*1.35).applyMatrix4(tu()));
  // ławki, latarnie, donice
  for(const [a,r] of [[.95,8.2],[-.95,8.2],[2.25,8.6],[-2.25,8.6]])w(macierz(Math.sin(a)*r,0,Math.cos(a)*r,a+Math.PI),()=>{for(let i=0;i<4;i++)daj('drewno',klocek(1.9,.045,.1),0,.46,-.17+i*.125,0,0,0,0xb98a5c);for(let i=0;i<3;i++)daj('drewno',klocek(1.9,.1,.04),0,.62+i*.14,-.27-i*.035,0,-.22,0,0xb98a5c);for(const q of [-.78,.78]){daj('zelazo',klocek(.05,.46,.05),q,.23,.2);daj('zelazo',klocek(.05,1,.05),q,.48,-.26,0,-.16);daj('zelazo',klocek(.05,.05,.5),q,.43,-.02);daj('zelazo',klocek(.045,.045,.46),q,.68,0)}for(const q of [-.6,0,.6])przeszkoda(q,0,.35);cze('lawka')});
  for(const a of [.52,-.24,1.75,-1.75])latarnia(Math.sin(a)*10.9,Math.cos(a)*10.9);latarnia(3.3,-24);latarnia(-3.3,-24);w(macierz(Math.sin(-.24)*10.9,0,Math.cos(.24)*10.9),()=>slowo('la farola','latarnia uliczna',0,2.4,0,.7,2.4));
  for(const [a,s] of [[1.4,1.05],[-1.4,1],[2.72,1.05],[-2.72,.95]])drzewoP(Math.sin(a)*8.9,Math.cos(a)*8.9,s);w(macierz(Math.sin(-2.72)*8.9,0,Math.cos(-2.72)*8.9),()=>slowo('el naranjo','drzewko pomarańczowe',0,2.6,0,1.4,2.1));
  // murki przy ulicy i taras
  for(const q of [-1,1]){daj('mur',klocek(.42,.95,17,.6),q*3.95,.42,-22.6);daj('gladki',klocek(.56,.09,17.1),q*3.95,.93,-22.6,0,0,0,0xe9dcc6);for(let i=0;i<30;i++)przeszkoda(q*3.95,-14.3-i*.58,.4);for(let i=0;i<5;i++)donica(q*3.95,-15.5-i*3.4,.95,i%2?'pelargonia':'kwiat',.97)}
  daj('mur',klocek(8.3,.95,.42,.6),0,.42,-31.6);daj('gladki',klocek(8.4,.09,.56),0,.93,-31.6,0,0,0,0xe9dcc6);for(let i=0;i<15;i++)przeszkoda(-4+i*.58,-31.6,.4);w(macierz(1.9,0,-31.6),()=>slowo('el muro','murek',0,.6,0,.8,1.25));
}
/* trawa: jedna kępa powielona wokół gracza; położenie, wysokość i brak trawy na bruku czyta z tekstury terenu */
/* wydeptane miejsca przy domach: [x, z, promień] */
const WYDEPTANE=[],WYCIETE=[],niskiZ=(x,z,wc,wd)=>{let m=1;for(const q of wc){const e=q.m,a=Math.abs(e[0]*x+e[8]*z+e[12])-q.a,b=Math.abs(e[2]*x+e[10]*z+e[14])-q.b,d=Math.max(a,b);if(d<.7)m=Math.min(m,gl(.05,.7,d))}for(const [a,b,r] of wd){const d=Math.hypot(x-a,z-b);if(d<r)m=Math.min(m,gl(r*.62,r,d))}return m};
/* miejsc są setki, więc na każdy kafelek 6 × 6 m wybieramy raz te, które go dotykają */
const NK=6,NR=NK*.7072,niski=(()=>{let k=new Map(),ile=-1;return(x,z)=>{if(ile!==WYDEPTANE.length+WYCIETE.length){k=new Map();ile=WYDEPTANE.length+WYCIETE.length}const i=Math.floor(x/NK),j=Math.floor(z/NK),n=i*4096+j;let l=k.get(n);
  if(!l){const X=(i+.5)*NK,Z=(j+.5)*NK;l=[WYCIETE.filter(q=>{const e=q.m;return Math.abs(e[0]*X+e[8]*Z+e[12])-q.a<.7+NR*Math.hypot(e[0],e[8])&&Math.abs(e[2]*X+e[10]*Z+e[14])-q.b<.7+NR*Math.hypot(e[2],e[10])}),WYDEPTANE.filter(q=>Math.hypot(X-q[0],Z-q[1])<q[2]+NR)];k.set(n,l)}
  return l[0].length||l[1].length?niskiZ(x,z,l[0],l[1]):1}})();
/* rosa: ile jej jest (uRo) i gdzie ktoś ją strącił (uSl_, tekstura zawijana co ROSA_M metrów); prowadzi ją rocio.js */
const ROSA_M=64,ROSA={uRo:{value:0},uSl_:{value:null},krople:null};
/* koc rozłożony na trawie (lago.js): środek x, z i połowy boków; źdźbła pod nim leżą */
const KOC_U={value:new THREE.Vector4(0,0,0,0)};
function trawa(ile){
  const n=512,d=new Float32Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=(x+.5)/n*SW.w+SW.x,Z=(y+.5)/n*SW.d+SW.z;const h=H(X,Z,0,1),t=trawaTu(X,Z,0,h),i=(y*n+x)*4;d[i]=h;d[i+1]=t&&t*niski(X,Z);d[i+2]=fbm(X/160+2,Z/160+2,24,3,200);d[i+3]=1}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=rend.extensions.has('OES_texture_float_linear')?THREE.LinearFilter:THREE.NearestFilter;t.needsUpdate=true;TERU.value=t;
  const g=new THREE.InstancedBufferGeometry(),ps=[],ns=[],us=[];for(let b=0;b<5;b++){const a=b*1.31,r=.05+b*.022,x=Math.cos(a*2.1)*r,z=Math.sin(a*2.1)*r,c=Math.cos(a),s=Math.sin(a),h=.7+((b*37)%10)/22,q=[0,.35,.7,1];for(let i=0;i<3;i++){const v=(k,e)=>{const W=.011*(1-q[k]*q[k]*.96)*e,o=q[k]*q[k]*.16;return[x+c*W+s*o,q[k]*h,z+s*W-c*o,q[k]]};for(const [k,e] of [[i,-1],[i,1],[i+1,-1],[i+1,-1],[i,1],[i+1,1]]){const f=v(k,e);ps.push(f[0],f[1],f[2]);us.push(f[3],b/5);ns.push(s*.5,1,-c*.5)}}}
  g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));const o=new Float32Array(ile*4);for(let i=0;i<ile;i++)o.set([R(),R(),R(),R()],i*4);/* murawa dzieli się na kraty: rysują się tylko te, które są w kadrze */const KR=dotyk?4:5,kosze_=Array.from({length:KR*KR},()=>[]);for(let i=0;i<ile;i++)kosze_[(o[i*4]*KR|0)*KR+(o[i*4+1]*KR|0)].push(o[i*4],o[i*4+1],o[i*4+2],o[i*4+3]);const aO=kosze_.map(l=>new THREE.InstancedBufferAttribute(new Float32Array(l),4)),kraty=g_=>aO.map(a=>{const q=new THREE.InstancedBufferGeometry();for(const n in g_.attributes)q.setAttribute(n,g_.attributes[n]);q.setAttribute('aO',a);q.instanceCount=a.count;return q});
  const zrobM=kr=>{const m=new THREE.MeshStandardMaterial({roughness:kr?.12:.8,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uC:czas,uSr:srodekU,uWi:wiatrU,uTe:{value:t},uSl:slonceU,uSk:slonceK,uRo:ROSA.uRo,uSl_:ROSA.uSl_,uKoc:KOC_U});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+WIATR+'uniform vec4 uKoc;uniform sampler2D uTe;uniform vec2 uSr;attribute vec4 aO;uniform float uRo;uniform sampler2D uSl_;varying vec3 vSw,vKo,vKw;varying float vG,vF,vRo;'+(kr?'\n#define KROPLA\nattribute vec3 aS;':'')).replace('#include <project_vertex>',`const float S=52.;vec2 q=uSr+mod(aO.xy*S-uSr,S)-S*.5;vec4 te=texture2D(uTe,(q-vec2(-220.,-120.))/vec2(480.,380.));float od=length(q-uSr),kr=1.-smoothstep(S*.34,S*.5,od);float sk=(te.g>.12+aO.z*.6?1.:0.)*kr*mix(.24,.70,te.b*te.b*1.7*(.5+aO.w));vec2 kb=abs(q-uKoc.xy);if(kb.x<uKoc.z&&kb.y<uKoc.w)sk=0.;
      float a=aO.z*6.283;mat2 ob=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 l=transformed;l.xz=ob*l.xz*(.8+sk);l.y*=sk;float kw=fract(aO.w*71.3+aO.z*13.7),pol=texture2D(uTe,(q*.37+vec2(40.,70.)-vec2(-220.,-120.))/vec2(480.,380.)).b;vF=step(kw,smoothstep(.45,.62,te.b)*.30+.09);vKw=pol>.56?vec3(.86,.05,.03):pol>.49?vec3(.95,.78,.12):pol>.43?vec3(.92,.90,.86):vec3(.45,.24,.80);l.xz+=normalize(l.xz+.001)*vF*step(.9,uv.x)*.035;l.y*=1.+vF*.25;if(sk<.02)l=vec3(0.);vRo=uRo*(1.-texture2D(uSl_,q/64.).r);
#ifdef KROPLA
      /* kropla siedzi blisko czubka źdźbła; im mniej rosy, tym mniej kropel */vec3 ss=aS;ss.xz=ob*ss.xz*(.8+sk);ss.y*=sk*(1.+vF*.25);l=step(od,9.)*step(fract(aO.w*37.7+aO.x*91.),vRo*.8)*step(.05,sk)>.5?ss+position*(.0034+.0042*fract(aO.w*53.))*(1.+od*.16):vec3(0.,-60.,0.);float wg=aS.y;
#else
      float wg=position.y;
#endif
      vec3 P=vec3(q.x,te.r-.02,q.y)+l;P=mix(P,wieje(P,.16),wg*wg);vSw=P;vG=uv.x;
      vKo=mix(mix(vec3(.075,.19,.03),vec3(.17,.31,.055),aO.w),vec3(.40,.36,.12),smoothstep(.50,.86,te.b*.7+aO.z*.32));vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>','vec4 worldPosition=vec4(vSw,1.);').replace('#include <defaultnormal_vertex>',kr?'vec3 transformedNormal=normalize((viewMatrix*vec4(normal,0.)).xyz);':'vec3 transformedNormal=normalize((viewMatrix*vec4(normalize(vec3(normal.x*.6,1.,normal.z*.6)),0.)).xyz);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSw,vKo,vKw;varying float vG,vF,vRo;uniform vec3 uSl,uSk;').replace('#include <color_fragment>','diffuseColor.rgb=mix(vKo*mix(.42,1.45,vG),vKw,vF*smoothstep(.74,.82,vG));'+(kr?'/* kropla jest przejrzysta: barwa trawy, jaśniejsza od spodu, i jeden błysk nieba u góry */diffuseColor.rgb=mix(vKo*1.7,vec3(.62,.74,.74),.38);':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.72,.70),vRo*.42*smoothstep(.12,.95,vG));')).replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>','float prz=pow(max(dot(normalize(vSw-cameraPosition),uSl),0.),4.);outgoingLight+=diffuseColor.rgb*uSk*prz*vG*'+(kr?'1.2;vec3 vd=normalize(vViewPosition);outgoingLight+=smoothstep(.80,.93,dot(normal,normalize(vd+vec3(-.45,.75,0.))))*vec3(.85,.92,1.)*(.35+uSk*.6)':'.5')+';\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'trawa'+kr;return m},m=zrobM(0);
  const zr=(g_,m_,w)=>{const G=new THREE.Group();for(const q of kraty(g_)){const s=new THREE.Mesh(q,m_);s.frustumCulled=false;s.receiveShadow=w;G.add(s)}scena.add(G);return G},s=zr(g,m,true);
  /* krople rosy: te same kępy, po jednej kropli na źdźbło przy oku */{const b=new THREE.OctahedronGeometry(1,1),k=new THREE.InstancedBufferGeometry(),p=[],no=[],uv=[],sr=[],q=b.attributes.position;for(const e of [0,2,4]){const a=e*1.31,r=.05+e*.022,h=.7+((e*37)%10)/22,f=e===4?.80:e?.93:.66,o=f*f*.16,x=Math.cos(a*2.1)*r+Math.sin(a)*o,z=Math.sin(a*2.1)*r-Math.cos(a)*o;for(let i=0;i<q.count;i++){p.push(q.getX(i),q.getY(i)*1.15,q.getZ(i));no.push(q.getX(i),q.getY(i),q.getZ(i));uv.push(1,0);sr.push(x,f*h,z)}}
    for(const [n,l,w] of [['position',p,3],['normal',no,3],['uv',uv,2],['aS',sr,3]])k.setAttribute(n,new THREE.Float32BufferAttribute(l,w));const m2=zr(k,zrobM(1),false);m2.visible=false;ROSA.krople=m2}
  let cz=ile;return{S:52,KR,kraty:s.children,krople:ROSA.krople.children,teren:d,n,get instanceCount(){return cz},set instanceCount(v){cz=v;for(const l of [s,ROSA.krople])l.children.forEach((q,i)=>q.geometry.instanceCount=Math.round(aO[i].count*v/ile))}};
}
const geoD=(()=>{const g=new THREE.CylinderGeometry(.088,.105,.44,dotyk?4:6,1,true,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);g.rotateX(Math.PI);return g})();
function dachy(cel=scena){const kom={},k=new THREE.Color();for(const d of dachowki){const e=d[0].elements;(kom[Math.round(e[12]/50)+','+Math.round(e[14]/50)]??=[]).push(d)}for(const n in kom)if(kom[n].length>2500){const l=kom[n];delete kom[n];for(const d of l)(kom['c'+Math.floor(d[0].elements[12]/25)+','+Math.floor(d[0].elements[14]/25)]??=[]).push(d)}
  for(const n in kom){const l=kom[n],m=new THREE.InstancedMesh(geoD,mat.dach,l.length);l.forEach(([a,j,h],i)=>{m.setMatrixAt(i,a);k.setRGB(j,j*(.86+h*.2),j*(.80+h*.26));m.setColorAt(i,k)});m.receiveShadow=true;cel.add(m)}}
function cienie(){ // miękkie przyciemnienie ziemi pod ścianami
  const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=Math.max(0,Math.abs(x/n*2-1)-.76)/.24,b=Math.max(0,Math.abs(y/n*2-1)-.70)/.30;d.data[(y*n+x)*4+3]=150*Math.pow(kl(1-Math.hypot(a,b)),1.8)}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  for(const [M,a,b] of plamy){const q=new THREE.Mesh(new THREE.PlaneGeometry(a/.76,b/.70).rotateX(-Math.PI/2),m);q.applyMatrix4(M);q.position.y+=.012;scena.add(q)}
}
function krople(){ // woda z fontanny: tory liczone w shaderze
  const n=1500,g=new THREE.BufferGeometry(),a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([R(),R(),R(),i%3],i*4);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('aO',new THREE.BufferAttribute(a,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:czas,uK:{value:new THREE.Color()},uP:{value:1}},vertexShader:`attribute vec4 aO;uniform float uC,uP;varying float vA;void main(){float t=fract(uC*(aO.w<1.?.95:.8)+aO.x),k=floor(aO.y*(aO.w<1.?14.:18.))/(aO.w<1.?14.:18.)*6.283+aO.z*.05;vec3 p;
    if(aO.w<1.){float s=t*.72;p=vec3(cos(k)*(.09+s*.42),2.5+s*2.1-4.9*s*s,sin(k)*(.09+s*.42));vA=p.y>1.75?1.:0.;}else{float s=t*.58,r=.99+s*.55;p=vec3(cos(k)*r,1.77+s*.12-4.9*s*s,sin(k)*r);vA=p.y>.58?1.:0.;}
    p+=(vec3(aO.z,aO.x,aO.y)-.5)*.035;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(uP*(.018+.03*aO.z)/-q.z,1.,40.);}`,fragmentShader:`uniform vec3 uK;varying float vA;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p*vec2(1.7,1.),p*vec2(1.7,1.));if(d>1.||vA<.5)discard;gl_FragColor=vec4(uK*(.75+.6*(1.-d)),.62*(1.-d*.6));}`});
  const s=new THREE.Points(g,m);s.frustumCulled=false;scena.add(s);return m.uniforms;
}

/* ---------- niebo i pory dnia ---------- */
const nieboU={uSl:slonceU,uC:czas,uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uBl:{value:new THREE.Color()},uCh:{value:new THREE.Color()},uNoc:{value:0},uTar:{value:1},uCm:{value:0}/* zachmurzenie: −.3 czysto, 1 całe niebo */,uTc:{value:0}/* tęcza */};
const niebo=new THREE.Mesh(new THREE.SphereGeometry(4500,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:nieboU,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vD;uniform vec3 uSl,uZen,uHor,uBl,uCh;uniform float uC,uNoc,uTar,uCm,uTc;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.),mu=max(dot(d,uSl),0.);vec3 c=mix(uZen,uHor,pow(1.-y,4.2));c+=uBl*(pow(mu,5.)*.22*pow(1.-y,2.)+pow(mu,48.)*.45);
    vec2 p=d.xz/(d.y+.16)*.95+uC*.0025;float a=fb(p*1.15),cm=max(uCm,0.),b=smoothstep(.47-.44*uCm,.80-.36*uCm,a+.13*fb(p*4.)),cie=smoothstep(.0,.35,fb((p+uSl.xz*.13)*1.15)-.42);float bz=smoothstep(.015,.20,d.y);vec3 ck=mix(uCh,uHor*.62+uZen*.25,cie*.75);
    /* pod całym zachmurzeniem chmury różnią się już tylko jasnością: ciężkie brzuchy i jaśniejsze przerwy */if(cm>.01)ck=mix(ck,uCh*mix(1.75,.62,smoothstep(.30,.66,fb(p*.62+11.)+.22*(fb(p*2.6+4.)-.5))),cm*cm);
    c=mix(c,ck+uBl*pow(mu,7.)*.55*(1.-cie*.6),b*mix(bz,smoothstep(-.02,.16,d.y),cm)*mix(.86,.98,cm));
    /* tęcza: naprzeciw słońca, zawsze 42 stopnie od punktu, w którym jest nasz cień; druga, blada i odwrócona, na 51 */if(uTc>.01&&d.y>-.02){float ka=degrees(acos(clamp(dot(d,-uSl),-1.,1.)));for(int i=0;i<2;i++){float t=i==0?(ka-39.4)/4.6:(55.6-ka)/5.6;if(t>-.2&&t<1.2){vec3 k=clamp(1.5-abs(vec3(t)*4.-vec3(3.5,2.1,.7)),0.,1.);k+=vec3(.35,0.,.30)*smoothstep(.22,-.05,t);c+=k*(uHor*.55+.10)*uTc*smoothstep(-.2,.12,t)*smoothstep(1.2,.88,t)*(i==0?.62:.15*smoothstep(.56,.46,uSl.y))*smoothstep(-.02,.06,d.y);}}if(ka<40.2)c*=1.+.07*uTc;}
    c+=uTar*uBl*(smoothstep(.99955,.9998,mu)*mix(26.,3.,uNoc))*(1.-b*bz*.8)*(1.-smoothstep(.35,.8,cm));if(d.y<0.)c=mix(c,uHor*.55,smoothstep(0.,-.12,d.y));gl_FragColor=vec4(c,0.);}`}));niebo.frustumCulled=false;niebo.renderOrder=90;/* na końcu: liczy się tylko tam, gdzie je widać */
const kS=(a,b,c)=>new THREE.Color(a,b,c);
const PORY={
  dzien:{el:50,az:-140,sl:kS(1,.95,.86),mo:4.0,zen:kS(.10,.27,.66),hor:kS(.58,.74,.92),bl:kS(1,.93,.8),ch:kS(1.15,1.15,1.15),mg:.00028,eks:.80,noc:0,env:.85,poz:0,ray:.12},
  zachod:{el:13,az:-166,sl:kS(1,.60,.30),mo:4.6,zen:kS(.13,.23,.50),hor:kS(.98,.60,.36),bl:kS(1.25,.62,.24),ch:kS(1.12,.70,.50),mg:.00046,eks:.95,noc:0,env:.95,poz:.25,ray:.42},
  noc:{el:34,az:-152,sl:kS(.50,.64,1),mo:.55,zen:kS(.006,.011,.032),hor:kS(.028,.046,.095),bl:kS(.10,.13,.20),ch:kS(.035,.048,.085),mg:.00055,eks:1.55,noc:1,env:1.15,poz:1,ray:.05}};
const slonce=new THREE.DirectionalLight(0xffffff,1);slonce.castShadow=true;const sm=dotyk?1536:3072;slonce.shadow.mapSize.set(sm,sm);slonce.shadow.bias=-.00025;slonce.shadow.normalBias=dotyk?.085:.055;slonce.shadow.radius=2.2;
const pmrem=new THREE.PMREMGenerator(rend),scNieba=new THREE.Scene();let env=null;
const swiatlaL=[];
/* słońce wschodzi nad lądem i zachodzi za morzem, księżyc idzie tą samą drogą nocą; światło i cienie zawsze idą od tego, co widać na niebie.
   slo, ksi – prawdziwe kierunki; wid: x słońce, y księżyc (ile go widać), z faza księżyca */
const ciala={slo:{value:V(0,1,0)},ksi:{value:V(0,-1,0)},wid:{value:V(1,0,.4)},przy:1,chm:0};
const kieruj=(v,el,az)=>v.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
function niebiosa(h,dz=1){
  const S=Math.PI/180,u=(h-6.4)/14.2,sEl=(u>0&&u<1?56*Math.sin(u*Math.PI):-70*Math.sin(((u<0?u+24/14.2:u)-1)/(24/14.2-1)*Math.PI))*S,sAz=(-22-158*u)*S,k=h<13?h+24:h,q=(k-19.6)/12.2,mEl=(q>0&&q<1?44*Math.sin(q*Math.PI):-30)*S,mAz=(-48-150*q)*S;
  kieruj(ciala.slo.value,sEl,sAz);kieruj(ciala.ksi.value,mEl,mAz);const dz0=h>5.95&&h<20.75;const od_=1-gl(.25,.75,ciala.chm);/* za chmurami nie widać tarcz */ciala.wid.value.set(gl(-3*S,1*S,sEl)*od_,gl(20.0,21,k)*gl(31.2,30,k)*od_,.14+.72*((dz*.125+.92)%1));
  // zmiana warty o świcie i o zmierzchu: przez chwilę świeci tylko niebo
  ciala.przy=Math.min(1,Math.abs(h-20.75)/.42,Math.abs(h-5.95)/.42);dz0?kieruj(slonceU.value,Math.max(sEl,12*S),sAz):kieruj(slonceU.value,Math.max(mEl,16*S),mAz)}
function ustawPore(p){
  slonce.color.copy(p.sl);slonce.intensity=p.mo;slonceK.value.copy(p.sl).multiplyScalar(p.mo);
  nieboU.uZen.value.copy(p.zen);nieboU.uHor.value.copy(p.hor);nieboU.uBl.value.copy(p.bl);nieboU.uCh.value.copy(p.ch);nieboU.uNoc.value=p.noc;scena.fog.color.copy(p.hor).lerp(p.zen,.22);scena.fog.density=p.mg;scena.environmentIntensity=p.env;
  koniec.uniforms.uEks.value=p.eks;koniec.uniforms.uProm.value=p.ray;mat.szyba.emissiveIntensity=p.poz*1.1;mat.lampa.emissiveIntensity=Math.max(p.poz,.3)*7;mat.lampaK.emissiveIntensity=Math.max(p.poz,.35);for(const l of swiatlaL)l.userData.moc=p.poz*17;stanKr.kr&&stanKr.kr.uK.value.copy(p.hor).multiplyScalar(.75).add(p.sl.clone().multiplyScalar(p.mo*.09));
}
function otoczenie(){scNieba.add(niebo);niebo.position.set(0,0,0);nieboU.uTar.value=0;const n=pmrem.fromScene(scNieba,.01,1,6000);nieboU.uTar.value=1;scena.add(niebo);if(env)env.dispose();env=n;scena.environment=n.texture}
const mieszaj=(a,b,t)=>{const o={};for(const k in a)o[k]=a[k].isColor?a[k].clone().lerp(b[k],t):mix(a[k],b[k],t);return o};
/* ---------- obraz końcowy: smugi słońca, poświata, tonowanie, winieta ---------- */
const koniec=new ShaderPass({uniforms:{tDiffuse:{value:null},uSl:{value:new THREE.Vector3()},uEks:{value:1},uProm:{value:0},uC:czas,uMak:{value:0},uMal:{value:0},uPx:{value:new THREE.Vector2()}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec3 uSl;uniform float uEks,uProm,uC,uMak,uMal;uniform vec2 uPx;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
  void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;vec3 b=(texture2D(tDiffuse,vUv+vec2(uPx.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(uPx.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,uPx.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,uPx.y)).rgb)*.25;c=max(c+clamp(c-b,-.25,.25)*.28,0.);
    float ro=uMak*smoothstep(.20,.52,abs(vUv.y-.47));if(ro>.01){vec3 s=c;for(int i=0;i<20;i++){float k=float(i)*2.4+h(gl_FragCoord.xy)*.6,r=sqrt(float(i)+.5)/4.5;s+=min(texture2D(tDiffuse,vUv+vec2(cos(k)*uPx.x/uPx.y,sin(k))*r*ro*.0085).rgb,3.);}c=s/21.;}
    // 2D: filtr Kuwahary zamienia obraz w płaskie plamy farby, a krawędzie dostają cienki kontur
    if(uMal>0.&&texture2D(tDiffuse,vUv).a>-1.){vec2 px=uPx*max(1.,1./(uPx.y*900.));vec3 naj=c;float nw=1e9;for(int k=0;k<4;k++){vec2 zn=vec2(k==0||k==3?-1.:1.,k<2?-1.:1.);vec3 s=vec3(0.),q=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 t=min(texture2D(tDiffuse,vUv+zn*vec2(float(i),float(j))*px).rgb,2.);s+=t;q+=t*t;}s/=16.;float w=dot(abs(q/16.-s*s),vec3(1.))/(dot(s,s)+.02);if(w<nw){nw=w;naj=s;}}
      vec3 a=texture2D(tDiffuse,vUv+px*1.6).rgb,b2=texture2D(tDiffuse,vUv-px*1.6).rgb,d=texture2D(tDiffuse,vUv+px*vec2(1.6,-1.6)).rgb,e=texture2D(tDiffuse,vUv+px*vec2(-1.6,1.6)).rgb;float kr=(length(a-b2)+length(d-e))/(length(a+b2+d+e)*.5+.1);
      c=mix(naj,c,.18)*(1.-.30*smoothstep(.5,1.2,kr));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.22)*1.12;}
    if(uSl.z>0.&&uProm>0.){vec2 d=(uSl.xy-vUv)/22.;vec2 p=vUv+d*h(gl_FragCoord.xy);vec3 s=vec3(0.);float w=1.;for(int i=0;i<18;i++){vec3 q=texture2D(tDiffuse,clamp(p,0.,1.)).rgb;s+=min(max(q-.85,0.),1.6)*w;w*=.93;p+=d;}c+=s/18.*uProm*uSl.z*(1.-smoothstep(.2,1.15,distance(vUv,uSl.xy)));}
    c*=uEks/.6;c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=pow(c,vec3(1./2.2));vec2 v=vUv-.5;c*=1.-dot(v,v)*.10;c+=(h(gl_FragCoord.xy+fract(uC)*91.)-.5)*.014;gl_FragColor=vec4(c,texture2D(tDiffuse,vUv).a);}`});


export const dachowka=(m,j,z)=>dachowki.push([m,j,z]);/* pojedyncza dachówka, np. na ruinach */
export {KOC_U,OKNA,MOKRO,ROSA,ROSA_M,TERU,THREE,$,V,dotyk,spokojnie,rng,R,osobneR,kl,gl,mix,plotno,rend,scena,kam,czas,slonceU,slonceK,wiatrU,srodekU,siec,szum,fbm,TK,te,MORZE,SW,NX,NZ,GS,GSY,gX,gZ,KRAWEDZ,srodekKan,srodekRzeki,lacha,skarpa,RZEKA,wPoprzek,MOST,PLASKIE,ZEJSCIE,DROGI,odLinii,odDrogi,dnoKan,lustroRzeki,H,trawaTu,WYDEPTANE,WYCIETE,OKIENNICE,PLAC,wstrzyk,mat,materialy,uklad,CZE,cele,przeszkody,macierz,tu,w,daj,zlej,grupa,klocek,decha,toczony,walec,luk,slowo,przeszkoda,pek,korona,zlejLiscie,pien,drzewoP,oliwka,cyprys,donica,okno,latarnia,glowica,kinkiet,naftowa,lampaNr,FAR,PAL,lampy,polac,dom,cienPod,dzwonnica,domy,plac,trawa,dachy,cienie,krople,nieboU,niebo,PORY,slonce,sm,swiatlaL,ciala,niebiosa,ustawPore,otoczenie,mieszaj,koniec,stanKr};
