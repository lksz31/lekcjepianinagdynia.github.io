/* Mały dźwig nad jaskinią i ciężkie bryły, które się nim wyciąga. Takiej bryły nie da się schować ani wnieść po drabinie: wkłada się ją do kosza,
   a kosz jedzie na linie przez otwór w stropie aż na łąkę. Kręci się korbą na górze albo ciągnie za sznur na dole; dwie osoby robią to szybciej.
   S.gru = {p: 0 na dnie – 1 na łące, k: {numer osoby: [kierunek, 'g' przy korbie | 'd' przy sznurze]}}, S.blq = {numer bryły: dzień wydobycia}.
   Miejsca i to, co się nie rusza: pozo.js. Dźwig zbudował Pedro. */
import {zawczasu} from './zawczasu.js';
import {graj} from './nagrania.js';
import * as X from './silnik.js';
import {rodzaj,RODZAJE} from './ladunek.js';
import {DX,DZ,SIMA,KOSZ,BOCA,dno,podziemie} from './pozo-uklad.js';
import {B,NOGI,WAL,KORBA,KRAZ,SZN,STAN,DOLEM,lakaY,skalaMesh,wal as walLaki} from './pozo.js';
const {THREE,V,kl,gl,mix,rng,daj,grupa,klocek,walec,czas}=X,{sin,cos,PI,abs,hypot,min,max,sign}=Math;
/* ---------- ciężkie bryły ---------- */
/* nieregularny blok: graniastosłup z pofalowanymi ścianami */
function blok(a,h,b,f,kol,m,lad=.10){const g=new THREE.BoxGeometry(a,h,b,6,5,6),p=g.attributes.position,c=new THREE.Color(kol),K=(x,y,z)=>{const k=1-lad*(Math.pow(abs(x)/a*2,4)+Math.pow(abs(z)/b*2,4)+Math.pow(abs(y)/h*2,4)-1)*.7,s=sin(x*17+f)*sin(y*19+f*2)*.012+sin(z*15+f*3)*.010;return[x*k+s,y*k+s*.6+h/2,z*k-s]};for(let i=0;i<p.count;i++)p.setXYZ(i,...K(p.getX(i),p.getY(i),p.getZ(i)));g.computeVertexNormals();daj(m,g,0,0,0,0,0,0,c);
  /* żyłki: cienkie smugi, które idą po powierzchni – przez wierzch i dalej w dół przodem i tyłem */
  return(n,kz,gr,sk)=>{for(let i=0;i<n;i++){const x0=((i+.5)/n-.5)*a*.86,P=[],W=16;for(let j=0;j<=W;j++){const u=j/W*2-1,t=u*(b+h*1.3)/2,x=max(-a*.49,min(a*.49,x0+sk*t+.018*sin(j*1.3+i*2.1)+.010*sin(j*2.9+i)));P.push(V(...(abs(t)<b/2?K(x,h/2+.0006,t):K(x,h/2-(abs(t)-b/2),sign(t)*(b/2+.0006)))))}daj('gladki',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),34,gr*(.6+.5*abs(sin(i*2.3))),4),0,0,0,0,0,0,kz)}}}
rodzaj('alabastro',{es:'el bloque de alabastro',pl:'blok alabastru',w:.40,h:.27,d:.32,dla:'luz',monety:46,bud(){blok(.40,.27,.32,1,0xf0dcc0,'gladki')(6,0xcfa27a,.0042,.32)},
 pyt:['¿Para quién es el alabastro?','Dla kogo jest ten alabaster?'],komu:['Eso le gusta a Luz. Pone una vela detrás y la piedra brilla.','To lubi Luz. Stawia za kamieniem świecę i kamień świeci.'],moje:['¡Alabastro! Con una vela dentro parece de miel.','Alabaster! Ze świecą w środku wygląda jak miód.'],dzieki:['Qué piedra tan clara. Voy a hacer una lámpara.','Jaki jasny kamień. Zrobię z niego lampę.']});
rodzaj('mena',{es:'el mineral de hierro',pl:'ruda żelaza',w:.36,h:.28,d:.32,dla:'pedro',monety:40,bud(){blok(.36,.28,.32,4,0x4a2219,'gladki',.16);const r=rng(77);for(let i=0;i<26;i++){const a=r()*6.283,y=.05+r()*.19,g=new THREE.IcosahedronGeometry(.020+r()*.030,0);daj('metal',g,cos(a)*.158,y,sin(a)*.142,r()*3,r()*3,0,i%3?0x8a5a48:0xb0a8a4)}},
 pyt:['¿Para quién es este hierro?','Dla kogo jest to żelazo?'],komu:['Pedro hace bisagras y clavos con eso. Llévaselo a él.','Pedro robi z tego zawiasy i gwoździe. Zanieś to jemu.'],moje:['¡Para mí! De aquí salen cien bisagras.','Dla mnie! Z tego będzie sto zawiasów.'],dzieki:['Buen mineral, pesa como un burro. Gracias.','Dobra ruda, waży tyle co osioł. Dzięki.']});
rodzaj('marmol',{es:'el bloque de mármol',pl:'blok marmuru',w:.44,h:.22,d:.34,dla:'paco',monety:44,bud(){blok(.44,.22,.34,8,0xe4e4e2,'gladki',.06)(5,0x8e959c,.0034,.55)},
 pyt:['¿Para quién es el mármol?','Dla kogo jest ten marmur?'],komu:['Paco quiere una mesa de mármol. La masa no se pega.','Paco chce mieć marmurowy stół. Ciasto się do niego nie klei.'],moje:['¡Mármol! Frío y liso. Es para amasar.','Marmur! Zimny i gładki. Będzie do wyrabiania ciasta.'],dzieki:['Con esta piedra, los hojaldres me salen solos.','Na tym kamieniu ciasto francuskie zrobi się samo.']});
rodzaj('geoda',{es:'la geoda',pl:'geoda, kamień z kryształami w środku',w:.36,h:.34,d:.34,dla:'luis',monety:58,bud(){/* odprysk: wklęsłe okno, za którym siedzą kryształy; z tyłu bryły, więc widzi je ten, kto ją niesie */const g=new THREE.IcosahedronGeometry(.18,9),p=g.attributes.position,O=V(0,.17,-.985),q=V();for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),o=q.set(x,y,z).normalize().dot(O)+.02*sin(x*61+y*47),k=(1+.05*sin(x*23)*sin(y*21+1)*sin(z*19+2)+.03*sin(x*50+y*41))*(1-.30*gl(.80,.86,o));p.setXYZ(i,x*k,y*k*.94,z*k)}g.computeVertexNormals();daj('gladki',g,0,.17,0,0,0,0,0x8a7c6a);const r=rng(31);daj('kolor',new THREE.SphereGeometry(.112,18,10,0,6.2832,0,1.05).rotateX(-PI/2).translate(0,.022,-.022),0,.17,0,0,0,0,0x2a1a40);for(let i=0;i<64;i++){const a=r()*6.283,d=Math.sqrt(r())*.086,h=.032+r()*.032;daj('krysztal',new THREE.ConeGeometry(.008+r()*.008,h,6).translate(0,h*.4,0).rotateX(-PI/2+sin(a)*d*-5).rotateY(cos(a)*d*5),cos(a)*d,.192+sin(a)*d,-.118-(.086-d)*.12,0,0,0,[0x8a55d0,0xb48cf0,0x6a38b4,0xd8c8fa][i%4])}},
 pyt:['¿Para quién es la geoda?','Dla kogo jest ta geoda?'],komu:['Llévala a la escuela. Luis colecciona piedras raras.','Zanieś ją do szkoły. Luis zbiera niezwykłe kamienie.'],moje:['¡Una geoda! Mañana la abrimos en clase.','Geoda! Jutro otworzymy ją na lekcji.'],dzieki:['Por fuera es una patata. Por dentro, un cielo. ¡Gracias!','Z zewnątrz ziemniak. W środku niebo. Dziękuję!']});
/* ---------- to, co się rusza ---------- */
const MIEJSCA=[[-.15,.05,.07,.4],[.16,.05,-.08,-.9],[.0,.30,.0,1.2]],V0=.72;
function koszG(){/* espuerta: kosz pleciony ze splotów espartu, dwa ucha */const K=[0xc8a86a,0xb89658];for(let i=0;i<9;i++){const u=i/8,r=mix(.31,.42,Math.pow(u,.8));daj('lina',new THREE.TorusGeometry(r,.026,6,30).rotateX(PI/2),0,.03+u*.30,0,i*.4,0,0,K[i%2])}daj('lina',new THREE.CircleGeometry(.32,24).rotateX(-PI/2),0,.035,0,0,0,0,0xa88a50);daj('lina',new THREE.CircleGeometry(.32,24).rotateX(PI/2),0,.012,0,0,0,0,0x8a7040);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;for(let j=0;j<1;j++){const p=V(sin(a)*.41,.34,cos(a)*.41),q=V(0,1.02,0),d=q.clone().sub(p),l=walec(.009,.009,d.length(),6);l.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=p.clone().add(q).multiplyScalar(.5);daj('lina',l,m.x,m.y,m.z,0,0,0,0xd8c49a)}}for(const e of [0,1])daj('lina',new THREE.TorusGeometry(.10,.016,6,16,PI),e?.41:-.41,.33,0,PI/2,0,0,0xa88a50);daj('zelazo',new THREE.TorusGeometry(.045,.010,6,16),0,1.05,0)}
export function stworzPozo({ja,P,S,nr,osoby,gosc,zrob,rozglos,DZ:dzw,poznaj,kartka,doSiebie,ladunek,kuj,mow}){
  let YL=0,sciana=null,g=null,kosz,lina,wal,kolo,kolo2,sznur,wezly,pl=1,v=0,mam=null,wys='',stuk=0,co=0,ruszal=0,rad=0,mowil=0;const CX=BOCA.x+DX,CZ=BOCA.z+DZ,_a=V(),_b=V(),_v=V();
  const gru=()=>{const s=S();return s.gru??={p:1,k:{}}},GORA=()=>YL+.52,DOL=dno(0,KOSZ.x,KOSZ.z)+.03,yK=(p=pl)=>mix(DOL,GORA(),p),TRASA=()=>GORA()-DOL;
  const wKoszu=()=>ladunek.wpis().filter(([,q])=>q.m==='b'&&typeof q.s==='string'),wolne=()=>{const l=wKoszu().map(([,q])=>q.s);return[0,1,2].map(i=>'gr'+i).find(s=>!l.includes(s))||null};
  const zabrana=i=>{const d=S().blq?.[i];return d!==undefined&&S().dz-d<5};
  function regula(kto,co1,d){const s=S();
    if(co1==='gru'){const q=gru();if(!gosc())q.p=+pl.toFixed(4);if(!d.k&&!d.t)delete q.k[kto];else q.k[kto]=[sign(d.k||0),d.t==='d'?'d':'g'];return true}
    const i=d.i|0,b=B[i];if(!b||zabrana(i))return false;(s.blq??={})[i]=s.dz;ladunek.dodaj(b.t,{m:'z',x:+b.pod[0].toFixed(2),y:+b.pod[1].toFixed(2),z:+b.pod[2].toFixed(2),k:+b.k.toFixed(2),dz:s.dz});return true}
  zawczasu('torno',()=>{if(!g&&S()){YL=lakaY();pl=gru().p;buduj()}});
  function buduj(){walLaki();g=new THREE.Group();g.position.set(CX,YL,CZ);X.scena.add(g);
    wal=grupa(()=>{daj('drewno',walec(.085,.085,.62,16).rotateZ(PI/2),0,0,0,0,0,0,0x8d6a45);for(let i=0;i<14;i++)daj('lina',new THREE.TorusGeometry(.100,.013,6,18).rotateY(PI/2),-.19+i*.028,0,0,0,0,.05,0xd8c49a);daj('zelazo',walec(.017,.017,.36,8).rotateZ(PI/2),-.46,0,0);daj('zelazo',klocek(.026,.30,.032),KORBA,-.135,0);daj('drewno',walec(.021,.024,.30,10).rotateZ(PI/2),KORBA-.16,-.27,0,0,0,0,0xb98a5a)});wal.position.set(0,WAL,NOGI);
    const krazek=r=>grupa(()=>{daj('drewno',walec(r,r,.05,20).rotateZ(PI/2),0,0,0,0,0,0,0x9a7a52);daj('zelazo',new THREE.TorusGeometry(r,.012,6,22).rotateY(PI/2),0,0,0);daj('zelazo',walec(.02,.02,.14,8).rotateZ(PI/2),0,0,0);for(let i=0;i<3;i++)daj('zelazo',klocek(.056,r*1.7,.016),0,0,0,0,i*PI/3,0)});
    kolo=krazek(.115);kolo.position.set(0,KRAZ,0);kolo2=krazek(.085);kolo2.position.set(0,KRAZ,SZN);
    lina=grupa(()=>daj('lina',walec(.013,.013,1,7),0,.5,0,0,0,0,0xd8c49a));{const a=V(0,WAL+.10,NOGI-.05),b=V(0,KRAZ+.10,.06),d=b.clone().sub(a),m=grupa(()=>daj('lina',walec(.013,.013,d.length(),7),0,0,0,0,0,0,0xd8c49a));m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.position.copy(a.add(b).multiplyScalar(.5));g.add(m)}
    /* sznur bez końca: jedna strona idzie w górę, druga w dół; węzełki pokazują, że się rusza */
    const L=KRAZ+YL-DOL-.55;sznur=grupa(()=>{for(const e of [-1,1])daj('lina',walec(.009,.009,L,6),e*.085,KRAZ-L/2,SZN,0,0,0,0xc8b084);daj('lina',new THREE.TorusGeometry(.085,.009,6,16,PI).rotateZ(PI),0,KRAZ-L,SZN,0,0,0,0xc8b084)});
    wezly=new THREE.InstancedMesh(new THREE.SphereGeometry(.021,8,6),new THREE.MeshStandardMaterial({color:0xa88e60,roughness:.9}),28);wezly.frustumCulled=false;wezly.userData.L=L;
    kosz=grupa(koszG);g.add(wal,kolo,kolo2,lina,sznur,wezly,kosz);g.traverse(m=>{if(m.isMesh)m.castShadow=true});
    B.forEach(q=>{q.g=grupa(RODZAJE[q.t].bud);q.g.position.set(q.x,q.y-.18,q.z);q.g.rotation.set(.05,q.k,.06);X.scena.add(q.g)})}
  const _m=new THREE.Matrix4();
  /* ktoś stoi pod zjeżdżającym koszem albo na brzegu na jego drodze */
  const podKoszem=()=>[ja,...Object.values(osoby)].some(q=>{if(q.jest===false)return false;const y=yK();return hypot((q.cx??q.x)-CX,(q.cz??q.z)-CZ)<.66&&q.y<y&&y-q.y<1.75});
  const sila=()=>{let a=0;const k=gru().k;for(const i in k)if(+i!==nr())a+=k[i][0];return a+(mam?.dk||0)};
  const stoi=t=>t==='g'?{x:CX+STAN[0],z:CZ+STAN[1],k:PI}:{x:CX+DOLEM[0],z:CZ+DOLEM[1],k:0};
  function chwyc(t,kier){if(mam)return;const c=stoi(t);mam=ja.grua={t,kier,dk:0,cz:0,x:ja.x,z:ja.z,k0:ja.k,g0:ja.g};ja.idzie=null;ja.vx=ja.vz=0;poznaj(...(t==='g'?['la manivela','korba']:['la cuerda','lina, sznur']),null,true);wys=''}
  function pusc(){if(!mam)return;const m=mam;mam=null;ja.grua=null;if(wys!=='')zrob('gru',{});wys='';ja.dobre=[ja.x,ja.z,ja.y]}
  function idz(dt,a,b){const m=mam,c=stoi(m.t);m.cz+=dt;const e=gl(0,.4,m.cz);if(m.cz<.42){ja.x=mix(m.x,c.x,e);ja.z=mix(m.z,c.z,e);ja.k=m.k0+Math.atan2(sin(c.k-m.k0),cos(c.k-m.k0))*e;ja.g=mix(m.g0,m.t==='g'?-.30:.10,e);return 0}
    ja.vx=ja.vz=0;if(abs(a)>.5&&abs(b)<.4){m.bok=(m.bok||0)+dt;if(m.bok>.2){pusc();return 0}}else m.bok=0;
    if(abs(b)>.35)m.kier=sign(b)*(m.t==='g'?1:1);m.dk=m.kier;if(m.kier>0&&pl>=1||m.kier<0&&pl<=0){m.dk=0;m.kon=(m.kon||0)+dt;if(m.kon>.35){dzw.stuk();pusc();return 0}}else m.kon=0;
    if(m.kier<0&&podKoszem()){m.dk=0;if(!m.stop){m.stop=1;doSiebie('¡Cuidado! Hay alguien debajo.')}}else m.stop=0;
    if(wys!==m.dk+''){wys=m.dk+'';zrob('gru',{k:m.dk,t:m.t})}return 0}
  function tyk(dt){const s=S();if(!s)return;YL=lakaY();sciana=skalaMesh();const d=hypot(ja.x-CX,ja.z-CZ);if(sciana)sciana.visible=!ja.jask&&d<46;if(!g){if(d>150)return;pl=gru().p;buduj()}g.visible=!ja.jask&&d<150;
    B.forEach((q,i)=>{q.g.visible=!ja.jask&&d<40&&!zabrana(i);q.c.visible=zabrana(i)&&d<40});
    const q=gru();let n=sila();if(n<0&&podKoszem())n=0;const cel=n?sign(n)*V0*(1+.7*(abs(n)-1))/(1+.16*wKoszu().length)/TRASA():0;v+=(cel-v)*(1-Math.exp(-dt*7));if(!n&&abs(v)<.0004)v=0;const p0=pl;pl=kl(pl+v*dt);if(pl===p0&&(pl===0||pl===1))v=0;
    if(gosc()&&!n&&!v&&abs(q.p-pl)>.0005)pl+=(q.p-pl)*(1-Math.exp(-dt*4));
    if(!gosc()){if(v){ruszal=1;co+=dt;q.p=+pl.toFixed(4);if(co>2.5){co=0;rozglos()}}else if(ruszal){ruszal=0;co=0;q.p=+pl.toFixed(4);rozglos()}}
    if(!g.visible)return;const l=(1-pl)*TRASA(),y=yK()-YL,bz=v?sin(czas.value*1.9)*.012:sin(czas.value*.9)*.005*min(1,l/3);
    kosz.position.set(bz*min(3,l*.5),y,bz*.7*min(3,l*.5));kosz.rotation.y=.4+sin(czas.value*.35)*.12*min(1,l/6);lina.position.set(kosz.position.x,y+1.05,kosz.position.z);lina.scale.y=max(.02,KRAZ-.02-y-1.05);lina.rotation.set(-kosz.position.z/lina.scale.y,0,kosz.position.x/lina.scale.y);
    wal.rotation.x=l/.10;kolo.rotation.x=l/.115;kolo2.rotation.x=-l/.085;
    const LL=wezly.userData.L,kr=LL/14;for(let i=0;i<28;i++){const e=i<14?1:-1,u=(((i%14)*kr+e*l)%LL+LL)%LL;_m.makeTranslation(e*.085,KRAZ-u,SZN);wezly.setMatrixAt(i,_m)}wezly.instanceMatrix.needsUpdate=true;
    if(!P.poz1&&podziemie(ja.x,ja.z,ja.y))P.poz1=1;
    /* zapadka przy korbie i skrzypienie liny słyszy ten, kto jest blisko */
    stuk+=abs(pl-p0)*TRASA();if(stuk>.24){stuk=0;const dg=hypot(d,ja.y-YL-1),dk=hypot(d,ja.y-yK());if(dg<16)dzw.trinquete(.8*(1-dg/17));if(dk<9&&Math.random()<.35)graj('skrzyp',.06*(1-dk/9),{v:.9})}
    if(pl===0&&p0>0||pl===1&&p0<1){const dk=hypot(d,ja.y-yK());if(dk<14)dzw.stuk()}
    /* z bryłą w łapach nie da się wejść po drabinie */
    if(ladunek.mam()&&czas.value>mowil&&podziemie(ja.x,ja.z,ja.y)===1&&hypot(ja.x-(SIMA[0].x-SIMA[0].r+.8+DX),ja.z-(SIMA[0].z+DZ))<1.1){mowil=czas.value+40;doSiebie(pl<.05?'Por la escalera no puedo subir con esto. ¡La cesta!':'Por la escalera no puedo subir con esto. Primero, la cesta.')}}
  /* rączka korby i sznur: gdzie są dłonie tego, kto kręci */
  const korba=()=>{wal.updateWorldMatrix(true,false);_a.set(KORBA-.07,-.27,0).applyMatrix4(wal.matrixWorld);_b.set(KORBA-.235,-.27,0).applyMatrix4(wal.matrixWorld);return[_a,_b]};
  const zaSznur=y0=>{const l=(1-pl)*TRASA()/.55,u=i=>{const f=((l+i*.5)%1+1)%1;return f<.7?mix(.24,-.22,f/.7):mix(-.22,.24,gl(0,1,(f-.7)/.3))};_a.set(CX-.085,y0+u(0),CZ+SZN-.01);_b.set(CX-.085,y0+u(1),CZ+SZN-.01);return[_a,_b]};
  return{regula,tyk,idz,pusc,mam:()=>mam,zabrana,bryly:B,wolne,
    schowek:s=>{if(typeof s!=='string'||!s.startsWith('gr'))return null;const m=MIEJSCA[+s[2]]||MIEJSCA[0];return g?{g:kosz,x:m[0],y:m[1],z:m[2],k:m[3]}:null},
    dlonie:()=>g&&mam&&mam.cz>.3&&!ja.ap?mam.t==='g'?korba():zaSznur(ja.y+1.42):null,
    lapy(i,q){const C=q.b?.chw,z=S()?.gru?.k?.[i];if(!C||!g||!z)return;const c=stoi(z[1]);if(hypot(q.x-c.x,q.z-c.z)>.8)return;const l=z[1]==='g'?korba():zaSznur(q.y+q.h*.92);for(const e of [0,1]){const u=l[e],a=u.x-q.x,b=u.z-q.z,c=cos(-q.k),s=sin(-q.k);C[e].p.set((a*c+b*s)/q.s,(u.y-q.y)/q.s,(-a*s+b*c)/q.s);C[e].w=1}},
    /* Pedro zbudował dźwig, Luis wie, co jest niżej */
    opcje(id){if(!P.poz1)return[];if(id==='pedro')return[{es:'¿Quién hizo la grúa de la cueva?',pl:'Kto zrobił dźwig przy jaskini?',f:()=>mow('pedro','Yo. Mi espalda ya no quiere subir piedras. La cuerda no se queja.','Ja. Moje plecy nie chcą już nosić kamieni. Lina się nie skarży.')},{es:'¿Cómo saco una piedra grande de la cueva?',pl:'Jak wyciągnąć duży kamień z jaskini?',f:()=>mow('pedro','La metes en la cesta. Tiras de la cuerda abajo o giras la manivela arriba. Entre dos, más rápido.','Wkładasz go do kosza. Na dole ciągniesz za linę, a na górze kręcisz korbą. We dwoje idzie szybciej.')}];
      if(id==='luis')return[{es:'¿Qué hay debajo de la cueva?',pl:'Co jest pod jaskinią?',f:()=>mow('luis','Otra cueva. Y debajo, un río que nadie ha seguido hasta el final.','Druga jaskinia. A pod nią rzeka, której nikt nie przeszedł do końca.')}];return[]},
    odeszla(i){if(S()?.gru)delete S().gru.k[i]},ustaw(){if(!gosc())gru().k={};pl=gru().p;v=0},
    oferty(daje,patrzy,of){if(!g?.visible||hypot(ja.x-CX,ja.z-CZ)>16)return;const m=ladunek.mam(),y=yK();
      if(m){const R=RODZAJE[m.t];if(abs(y-ja.y)<1.9&&!v){const s=wolne();daje(patrzy(CX,y+.35,CZ,2.7,.55,[.45,.35,.45])*1.15,()=>of('la espuerta','duży kosz z espartu',s?'Ponlo en la cesta':'La cesta está llena',()=>{if(!wolne())return kartka('En la cesta no cabe nada más.');dzw.stuk();poznaj('la espuerta','duży kosz z espartu (trawy, z której plecie się w Hiszpanii)',null,true);zrob('lad',{co:'cesta',id:m.id})}))}return}
      const kier=pl>.985?-1:pl<.015?1:v?sign(v):1,nap=kier>0?'Sube la cesta':'Baja la cesta';
      if(abs(ja.y-YL)<2){const c=stoi('g');const po=x=>{patrzy.c=[c.x,c.z,1.2];return x};daje(po(patrzy(CX+KORBA-.08,YL+WAL-.1,CZ+NOGI,2.7,.42,[.32,.42,.42]))*1.1,()=>of('la manivela','korba',nap,()=>chwyc('g',kier)));daje(po(patrzy(CX,YL+1.6,CZ+NOGI,3.0,.6,[.45,1.1,.5]))*.9,()=>of('la grúa','dźwig, żuraw',nap,()=>chwyc('g',kier)))}
      else if(podziemie(ja.x,ja.z,ja.y)===1){const c=stoi('d');daje((()=>{const x=patrzy(CX,ja.y+1.3,CZ+SZN,2.6,.34,[.22,.8,.22]);patrzy.c=[c.x,c.z,1.2];return x})()*1.1,()=>of('la cuerda','lina, sznur',nap,()=>chwyc('d',kier)))
        const pi=P.narz.includes('pico');B.forEach((q,i)=>{if(zabrana(i))return;const R=RODZAJE[q.t];daje(patrzy(q.x,q.y,q.z,2.6,.4,[.30,.30,.32]),()=>of(R.es,R.pl,pi?'Sácalo con el pico':'',()=>kuj({x:q.x,y:q.y+.1,z:q.z,g:q.g,p:q.g.position.clone(),n:q.n},'b'+i,7,()=>zrob('blq',{i})),()=>pi&&!zabrana(i)))})}},
    cele(){if(!g?.visible||hypot(ja.x-CX,ja.z-CZ)>40)return[];const y=yK(),l=[{es:'la espuerta',pl:'duży kosz z espartu',p:V(CX,y+.2,CZ),r:.36,zyje:1,dal:20},{es:'la cuerda',pl:'lina, sznur',p:V(CX,mix(y+1.05,YL+KRAZ,ja.y>0?.8:.15),CZ),r:.16,zyje:1,dal:12}];if(ja.y<-9)B.forEach((q,i)=>{if(!zabrana(i)){const R=RODZAJE[q.t];l.push({es:R.es,pl:R.pl,p:V(q.x,q.y,q.z),r:.26,zyje:1,dal:14})}});return l},
    stan:()=>({pl,v,y:yK(),g,sciana,wKoszu:wKoszu().length})}}
/* światło: przez skałę nie świeci lampa z wyższego poziomu */
export const tlum=(q,ja,y)=>ja.y>-9||q.y<y+1.6?1:gl(4.8,3.3,q.y-y);
