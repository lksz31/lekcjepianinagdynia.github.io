/* Sny (życzenie OP: „w nocy mają nam się przypominać słowa, mamy mieć sny”). Po zaśnięciu w łóżku, za zamkniętymi powiekami, sen układa się z prawdziwego
   miejsca gry o innej porze: coś jest w nim odmienione, a rzeczy, których słowa mają wrócić, podpływają po kolei i czekają, aż się je nazwie na głos. Potem jedno
   spokojne zdarzenie i powieki opadają. Nikt niczego nie liczy i nie ma jak przegrać. Budzi krok, Escape albo «quiero despertarme».
   We dwoje każda osoba śni swoje: sen widać tylko na jej urządzeniu, a dla drugiej leży ona w łóżku.
   Słowa wybiera i ocenia vuelven.js; słowo, przy którym nikt się nie odezwał, nie jest pomyłką i nic się w nim nie zmienia.
   Miejsca, słowa i zdania: suenos-dane.js. Wycinanie rzeczy ze świata: suenos-rzeczy.js. Kto i kiedy śpi: sen.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {REKA} from './pismo.js';
import {pogodaO} from './lluvia-obraz.js';
import {Kot,POZY} from './gatos-model.js';
import {stworzKaczki} from './patos.js';
import {SNY,RZECZY,QUE,SIGUE} from './suenos-dane.js';
import {wytnij,kandydaci,posprzataj,wyrzuc} from './suenos-rzeczy.js';
const {THREE,V,scena,czas,daj,grupa,kl,mix,gl}=X,{sin,cos,PI,abs,min,max,hypot,atan2,exp,floor}=Math;
const ILE=4,PISTA=9,WIECEJ=14,SLOWO=19,PO_SLOWIE=6,LIMIT=105,CW=896,CH=200;
const los=l=>l[Math.random()*l.length|0],kat=a=>atan2(sin(a),cos(a)),odc=(a,b)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)};
/* „ce” z „cesta”: spółgłoski z początku i pierwsza samogłoska */
const poczatek=s=>(s.match(/^[^aeiouáéíóú]*(?:(?<=q)u|(?<=g)u(?=[eiéí]))?[aeiouáéíóú]/i)||[s.slice(0,2)])[0];
const NIEWIE=/^(pues |uy |mmm )*(no (lo )?s[eé]|ni idea|no me acuerdo|no me sale|c[oó]mo se (llama|dice)|una pista|ayuda)(?!\p{L})/iu,BUDZI=/\b(despertar(me)?|despi[eé]rta(me)?|me despierto)\b/i;
/* bryła z silnika jako [siatka, materiał], do rysowania w wielu miejscach naraz */
const bryla=f=>{const m=grupa(f).children[0];return[m.geometry,m.material]};

/* ---------- co jest inaczej ---------- */
const _o=new THREE.Object3D();
/* pyłki w powietrzu: płatki śniegu albo świetliki. Ruch liczy karta, z procesora idzie tylko czas; ksztalt – punkty, w które światełka się układają (uK: 0–1) */
function pylki({n,box,r,v,kolor,mig=0,ksztalt=null}){const g=new THREE.BufferGeometry(),a=new Float32Array(n*4),b=new Float32Array(n*3),K=ksztalt?.length/3|0;for(let i=0;i<n;i++){for(let k=0;k<4;k++)a[i*4+k]=Math.random();if(K){const j=i%K*3;b.set(ksztalt.subarray(j,j+3),i*3)}}g.setAttribute('position',new THREE.BufferAttribute(b,3));g.setAttribute('los',new THREE.BufferAttribute(a,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:mig?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:0},u:{value:0},a:{value:1},s:{value:1},r:{value:r},v:{value:v},box:{value:V(...box)},c:{value:new THREE.Color(...kolor)},mig:{value:mig}},
    vertexShader:`attribute vec4 los;uniform float t,u,s,r,v,mig;uniform vec3 box;varying float A;void main(){vec3 p=los.xyz*box;p.y=mod(p.y+t*v*(.6+.8*los.w),box.y);float k=smoothstep(0.,.18,p.y/box.y)*smoothstep(1.,.7,p.y/box.y);p+=vec3(sin(t*(.2+.3*los.w)+los.x*40.),.4*mig*sin(t*(.3+.4*los.y)+los.z*30.),cos(t*(.17+.3*los.x)+los.w*50.))*(.25+.5*mig)-vec3(box.x*.5,0.,box.z*.5);float q=smoothstep(los.w*.35,.65+los.w*.35,u);p=mix(p,position+.018*vec3(sin(t*1.3+los.x*30.),cos(t*1.1+los.y*30.),0.),q);vec4 e=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=max(1.5,r*(.6+.8*los.x)*mix(1.,.62,q)*min(s/-e.z,s*.28));A=mix(k,1.,q)*mix(1.,mix(smoothstep(-.2,.9,sin(t*(.7+los.y)+los.z*40.)),.8+.2*sin(t*2.+los.z*40.),q),mig)*smoothstep(.5,1.4,-e.z);}`,
    fragmentShader:`uniform vec3 c;uniform float mig,a;varying float A;void main(){float d=length(gl_PointCoord-.5)*2.;float w=mig>.5?exp(-d*d*7.)*.8+smoothstep(.30,.12,d)*1.6:smoothstep(1.,.45,d);gl_FragColor=vec4(c,w*A*a);if(gl_FragColor.a<.004)discard;}`});
  const P=new THREE.Points(g,m),z=new THREE.Vector4();P.frustumCulled=false;P.renderOrder=2;P.onBeforeRender=(R,_,k)=>{R.getCurrentViewport(z);m.uniforms.s.value=z.w*k.projectionMatrix.elements[5]*.5};return P}
const NASTROJE={
  /* pomarańcze odrywają się od drzew i wolno idą w górę jak balony */
  naranjas(D){const n=34,[g,m]=bryla(()=>{daj('gladki',new THREE.SphereGeometry(1,20,14),0,0,0,0,0,0,0xee7a10);daj('kolor',new THREE.CylinderGeometry(.05,.09,.10,7),0,1.0,0,0,0,0,0x5c7a34)}),I=new THREE.InstancedMesh(g,m,n);I.frustumCulled=false;I.castShadow=true;I.receiveShadow=true;
    const l=[...Array(n)].map((_,i)=>{const a=D.k0+(odc(i,1)-.5)*1.7,d=5+odc(i,2)*19;return{x:D.x0+sin(a)*d,z:D.z0+cos(a)*d,r:.10+.34*odc(i,3)**2,v:.16+.16*odc(i,4),f:odc(i,5)*11}});for(const q of l)q.y=W.ziemia(q.x,q.z)+.6;
    return{g:I,tyk(t){l.forEach((q,i)=>{const H=11,y=(q.f+t*q.v)%H,s=q.r*gl(0,1.4,y)*gl(H,H-2,y);_o.position.set(q.x+.35*sin(t*.3+i),q.y+y,q.z+.35*cos(t*.23+i*2));_o.rotation.set(.3*sin(t*.4+i),t*.2+i,.2*cos(t*.3+i));_o.scale.setScalar(max(.0001,s));_o.updateMatrix();I.setMatrixAt(i,_o.matrix)});I.instanceMatrix.needsUpdate=true}}},
  /* bańki mydlane nad placem: widać głównie brzeg i dwa odbicia */
  burbujas(D){const n=46,m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:`varying vec3 N,E;varying float f;void main(){mat4 M=modelMatrix*instanceMatrix;f=fract(instanceMatrix[3].x*3.7);vec3 q=position*(1.+.03*sin(position.yzx*3.+f*9.));vec4 e=viewMatrix*M*vec4(q,1.);N=normalize(mat3(viewMatrix)*mat3(M)*normal);E=normalize(-e.xyz);gl_Position=projectionMatrix*e;}`,
      fragmentShader:`uniform float t;varying vec3 N,E;varying float f;void main(){vec3 n=normalize(N);float c=max(0.,dot(n,E)),b=pow(1.-c,2.6);vec3 k=.62+.38*cos(6.283*(vec3(0.,.33,.67)+n.y*.9+c*1.3+f+t*.05));float o=smoothstep(.965,.99,dot(n,normalize(vec3(-.45,.55,.70))))+.5*smoothstep(.975,.99,dot(n,normalize(vec3(.42,-.50,.75))));gl_FragColor=vec4(mix(k,vec3(1.),.25+o),min(1.,.05+.80*b+o));}`}),I=new THREE.InstancedMesh(new THREE.SphereGeometry(1,28,20),m,n);I.frustumCulled=false;I.renderOrder=2;
    const l=[...Array(n)].map((_,i)=>{const a=D.k0+(odc(i,1)-.5)*1.9,d=3.6+odc(i,2)*17;return{x:D.x0+sin(a)*d,z:D.z0+cos(a)*d,r:.06+.34*odc(i,3)**2.4,v:.12+.14*odc(i,4),f:odc(i,5)*9}});for(const q of l)q.y=W.grunt(q.x,q.z)+.2;
    return{g:I,tyk(t){m.uniforms.t.value=t;l.forEach((q,i)=>{const H=9,y=(q.f+t*q.v)%H;_o.position.set(q.x+.5*sin(t*.21+i),q.y+y,q.z+.5*cos(t*.17+i*2));_o.rotation.set(0,0,0);_o.scale.setScalar(max(.0001,q.r*gl(0,1,y)*gl(H,H-.25,y)));_o.updateMatrix();I.setMatrixAt(i,_o.matrix)});I.instanceMatrix.needsUpdate=true}}},
  /* śnieg w środku lata, i to z ziemi do nieba */
  nieve(D){const g=pylki({n:1700,box:[26,10,26],r:.15,v:.34,kolor:[1.05,1.08,1.16]});g.position.set(D.x0+sin(D.k0)*11,W.ziemia(D.x0,D.z0)-.6,D.z0+cos(D.k0)*11);return{g,tyk(t){g.material.uniforms.t.value=t}}},
  luces(D){const g=pylki({n:300,box:[28,3.4,28],r:.24,v:.05,kolor:[1.9,1.35,.34],mig:1});g.position.set(D.x0+sin(D.k0)*13,W.ziemia(D.x0,D.z0)-.2,D.z0+cos(D.k0)*13);return{g,tyk(t){g.material.uniforms.t.value=t}}}};

/* ---------- spokojne zdarzenia: buduj(D) → {g, T – ile trwa, p – na co patrzeć, tyk(t, dt)} ---------- */
const przed=(D,d,bok,y)=>{const k=D.k0+bok;return V(D.c.x+sin(k)*d,D.c.y+y,D.c.z+cos(k)*d)};
const tor3=(g,a,b,c,u)=>g.position.lerpVectors(a,b,gl(0,.40,u)).lerp(c,gl(.66,1,u));
/* rodzina kaczek z jeziorka; jej cele do klikania są tylko dla prawdziwych kaczek */
function kaczki(){const n=X.cele.length,k=stworzKaczki({woda:0,tor:u=>[u*.42,.16*sin(u*.5)]});X.cele.splice(n);const g=new THREE.Group();for(const q of k.K){q.s.removeFromParent();q.o.removeFromParent();q.g.removeFromParent();if(q.i)g.add(q.g)}return{g,k}}
const ZDARZENIA={
  /* kot śpi na wielkiej pomarańczy, która mija nas na wysokości oczu */
  gato(){const g=new THREE.Group(),po=grupa(()=>daj('gladki',new THREE.SphereGeometry(.42,32,22).scale(1,.90,1),0,0,0,0,0,0,0xee7a10)),k=new Kot('kremowa',{s:2.1});k.g.position.set(.04,.325,.02);k.g.rotation.y=1.1;g.add(po,k.g);k.p={...POZY.spi,L:POZY.spi.L.map(l=>[...l])};
    return{g,T:13,start(D){this.a=przed(D,3.6,.55,-2.4);this.b=przed(D,2.75,.03,-.52);this.c=przed(D,6,-.45,2.6)},tyk(t,dt){tor3(g,this.a,this.b,this.c,t/this.T);g.position.y+=.05*sin(t*1.1);g.rotation.set(.05*sin(t*.8)+.10,-.35+t*.055,.06*sin(t*.63));k.ustaw(k.p,czas.value,dt)}}},
  /* kaczka z małymi idzie po powietrzu, jakby pod łapami była woda */
  patos(){const {g,k}=kaczki();g.scale.setScalar(1.9);return{g,T:15,start(D){this.o=przed(D,4.0,0,-.42);g.rotation.y=D.k0+PI;this.k=D.k0},tyk(t){k.tyk(63+t);const u0=k.K[1].g.position.x-t*.42;this.u??=u0;const x=-3.3-this.u*1.9;g.position.set(this.o.x-cos(this.k)*x,this.o.y,this.o.z+sin(this.k)*x);for(const q of k.K)q.g.position.y+=.05*sin(t*1.5-q.i*.9)}}},
  /* krowa leży na chmurze */
  vaca(D,G){const g=new THREE.Group(),q=G.figura('krowa',.74);q.sl.removeFromParent();q.b.m.position.set(0,.30,0);q.b.m.rotation.y=1.25;const r=[[0,0,0,.52],[.55,-.02,.10,.40],[-.56,-.03,.04,.42],[.22,.02,.34,.38],[-.26,.0,.33,.40],[.18,.0,-.34,.38],[-.28,.02,-.30,.36],[.92,-.08,.02,.26],[-.94,-.09,.05,.27]];
    const ch=grupa(()=>{for(const [x,y,z,R] of r)daj('gladki',new THREE.SphereGeometry(R,24,16).scale(1,.62,1),x,y,z,0,0,0,0xf6f8ff)});g.add(ch,q.b.m);return{g,T:14,start(D){this.a=przed(D,8,.75,1.6);this.b=przed(D,3.7,.0,-.42);this.c=przed(D,9,-.75,1.9);this.k=D.k0},tyk(t){tor3(g,this.a,this.b,this.c,t/this.T);g.position.y+=.07*sin(t*.9);g.rotation.set(.03*sin(t*.7),this.k+PI+.3*sin(t*.16),.04*sin(t*.5));q.b.ruch?.set?.(0,0,0,0);if(q.b.glowa)q.b.glowa.rotation&&(q.b.glowa.rotation.x=.10*sin(t*.6))}}},
  /* świetliki układają się w kaczkę i rozlatują z powrotem */
  luciernagas(){const {k}=kaczki(),p=[];const g0=k.K[1].g;g0.position.set(0,0,0);g0.rotation.set(0,0,0);g0.updateMatrixWorld(true);const T=[],v=[V(),V(),V()];let S=0;/* punkty równo na całej kaczce: im większy trójkąt, tym więcej światełek */g0.traverse(m=>{const a=m.isMesh&&m.geometry.attributes.position;if(!a?.array)return;/* szyja i głowa są małe, a to po nich poznaje się kaczkę */let gl3=1;for(let o=m;o&&o!==g0;o=o.parent)if(o===k.K[1].h)gl3=4;const x=m.geometry.index?.array,n=x?x.length:a.count;for(let i=0;i<n;i+=3){for(let h=0;h<3;h++)v[h].fromBufferAttribute(a,x?x[i+h]:i+h).applyMatrix4(m.matrixWorld);const q=v.map(w=>w.clone()),s=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).length()*gl3;S+=s;T.push([S,q])}});
    for(let i=0,j=0;i<620;i++){const c=(i+.5)/620*S;while(T[j][0]<c)j++;let a=Math.random(),b=Math.random();if(a+b>1){a=1-a;b=1-b}const q=T[j][1],w=q[0].clone().multiplyScalar(1-a-b).addScaledVector(q[1],a).addScaledVector(q[2],b);p.push(w.x,w.y-.16,w.z)}const o=Float32Array.from(p,q=>q*4.4),g=pylki({n:620,box:[9,4.5,9],r:.11,v:.04,kolor:[1.9,1.35,.34],mig:1,ksztalt:o});
    return{g,T:14.5,start(D){g.position.copy(przed(D,5.0,0,.12));g.rotation.y=D.k0+PI*.5},tyk(t){const q=g.material.uniforms;q.t.value=t+40;q.u.value=gl(.5,5.5,t)*gl(13.5,9.5,t);q.a.value=gl(0,2,t);g.rotation.y+=0}}}};

export function stworzSuenos({P,S,ja,kam,npc,vuelven,Sluch,sluchaj,mik,trafia,Slownik,Lektor,DZ,doSiebie,zapisz,dotyk,otwarte,gUI,figura}){
  const _n=V(),_l=V();const zrobione={};let D=null,moj=null,pole=null,napis=null;const spok=X.spokojnie;
  /* ---------- słowo w powietrzu: początek, całe słowo albo to, co gra usłyszała ---------- */
  function buduj(){if(napis)return;const c=document.createElement('canvas');c.width=CW;c.height=CH;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(1,CH/CW),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));m.visible=false;m.renderOrder=3;gUI().add(m);napis={c,t,m,a:0,cel:0,txt:''}}
  function pisz(txt,slabo){buduj();const n=napis;if(!txt){n.cel=0;return}n.cel=slabo?.62:1;if(n.txt===txt+!!slabo)return;n.txt=txt+!!slabo;const g=n.c.getContext('2d');g.clearRect(0,0,CW,CH);let px=124;do{px-=4;g.font=`700 ${px}px ${REKA}`}while(g.measureText(txt).width>CW*.92&&px>40);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='rgba(28,34,62,.78)';g.lineWidth=px*.17;g.shadowColor='rgba(28,34,62,.55)';g.shadowBlur=18;g.strokeText(txt,CW/2,CH/2);g.shadowBlur=0;g.fillStyle='#fff6dc';g.fillText(txt,CW/2,CH/2);n.t.needsUpdate=true}
  function rysujNapis(dt){const n=napis;if(!n)return;n.a+=(n.cel-n.a)*(1-exp(-dt*(n.cel>n.a?5:3)));if(!n.cel&&n.a<.02){n.m.visible=false;n.a=0;n.txt='';return}n.m.visible=n.a>.01;n.m.material.opacity=n.a;
    /* napis jest na warstwie kart (gUI: .6 m przed oczami, wysokość ekranu .7211), zawsze pod rzeczą i w kadrze */const q=D?.akt?.o||D?.ost;if(!q)return;const vh=.7211,vw=vh*kam.aspect,sz=min(vw*.86,.46),h=sz*CH/CW,p=_n.copy(q.g.position);p.y-=q.pol+.06;p.project(kam);if(p.z>1)return void(n.m.visible=false);n.m.scale.setScalar(sz);n.m.position.set(kl(p.x*vw/2,-(vw-sz)/2,(vw-sz)/2),kl(p.y*vh/2-h*.5,-vh*.30,vh*.4),-.6)}
  /* ---------- słuchanie ---------- */
  const slucham=()=>moj&&Sluch.ktoSlucha()===moj;
  function nasluch(){if(slucham())return;sluchaj((t,k)=>{slysz(t,k);return false},mik(),()=>D?.akt?[D.akt.es,...RZECZY[D.akt.es].tez,'no lo sé']:[]);moj=Sluch.ktoSlucha()}
  function cisza(){if(slucham())Sluch.konczy(moj);moj=null;if(pole&&document.activeElement===pole)pole.blur()}
  const lematy=t=>t.toLowerCase().replace(/[^\p{L} ]+/gu,' ').trim().split(/\s+/).flatMap(x=>Slownik.znajdz(x).map(h=>h.l));
  /* „los huevos” i „un huevo” są tak samo dobre jak „el huevo” */
  const dobrze=(t,es,pis)=>[es,...RZECZY[es].tez].some(q=>trafia(t,q,pis))||t.some(x=>x.split(/\s+/).length<4&&lematy(x).includes(es));
  function slysz(t,koniec,pis){if(!D||D.faz!=='sen'||!t?.[0])return false;D.mowa=czas.value;if(t.some(x=>BUDZI.test(x))&&koniec){budzi();return true}const A=D.akt;if(!A)return false;
    if(A.st!=='czeka'&&A.st!=='slowo')return false;if(dobrze(t,A.es,pis)){nazwane(A);return true}if(!koniec)return false;A.prob++;if(t.some(x=>NIEWIE.test(x))){A.pista?pokazSlowo(A):podpowiedz(A);return true}
    /* to, co gra usłyszała: widać przez chwilę, bez skreśleń */if(A.st==='czeka'){pisz(t[0].slice(0,34),1);A.obce=czas.value+1.8}return false}
  /* ---------- pisanie bez mikrofonu ---------- */
  function pisanie(){if(!D?.akt)return;if(!pole){pole=document.createElement('input');Object.assign(pole,{lang:'es',autocomplete:'off',autocapitalize:'off',spellcheck:false,maxLength:40,enterKeyHint:'go'});pole.setAttribute('aria-label','¿Cómo se llama esto en español?');pole.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none';document.body.append(pole);
      const w=()=>{if(D?.akt?.st==='czeka'||D?.akt?.st==='slowo'){D.mowa=czas.value;D.akt.obce=czas.value+60;pisz((pole.value||'')+'|')}};pole.oninput=w;pole.onfocus=w;pole.onblur=()=>{pole.value='';if(D?.akt?.obce)D.akt.obce=czas.value};
      pole.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();const t=pole.value.trim();if(!t)return pole.blur();pole.value='';if(slysz([t],true,1))pole.blur()}else if(e.key==='Escape'){e.preventDefault();pole.blur()}}}
    pole.focus({preventScroll:true})}

  /* ---------- rzeczy ---------- */
  /* prawdziwa wielkość tylko trochę widać we śnie: gwóźdź jest jak bochenek, a fontanna jak stół */
  const naSen=s=>kl(.86*(s/.6)**.30,.50,1.35);
  function wytnijSlowo(w){const wz=RZECZY[w.es],om=new Set(Object.values(npc).map(q=>q.b?.m).filter(Boolean));for(const c of kandydaci(w.es).slice(0,3)){let r=null;try{r=wytnij(c.p,c.r,om)}catch(e){console.warn('sueños: '+w.es,e)}if(!r)continue;if(r.s>wz.s*1.45||r.s<wz.s*.65){wyrzuc(r.g);continue}
      const g=new THREE.Group(),o=new THREE.Group(),sk=naSen(r.s)/r.s;g.rotation.order='YXZ';o.add(r.g);r.g.scale.setScalar(sk);r.g.traverse(m=>{m.frustumCulled=false});g.add(o);g.visible=false;scena.add(g);return{...w,g,o,pol:r.w*sk*.5,f:Math.random()*6,k:Math.random()*6}}return null}
  /* podpływa z głębi, staje przed oczami i czeka; z: przesunięcie w bok, żeby nie stać idealnie na środku */
  const BOK=[-.05,.06,-.03,.05,0];
  function gdzieCzeka(i,p){const k=D.k0+BOK[i%5],d=kam.aspect<1?3.1:2.6;return p.set(D.c.x+sin(k)*d,D.c.y+D.s.g*d+.10,D.c.z+cos(k)*d)}
  function nastepna(){const o=D.rz.shift();if(!o)return false;const i=D.nr++;o.g.visible=true;D.akt={es:o.es,o,i,st:'plynie',t:0,tc:0,prob:0,pista:0,obce:0,a:przed(D,9,(i%2?-1:1)*.35,-1.3)};D.skret={k:D.k0+BOK[i%5],t:0};if(D.nr===1&&!P.sue.n||Math.random()<.28&&!D.bylo){D.bylo=1;const q=!P.sue.n&&D.nr===1?QUE[0]:los(QUE);D.mysl=[q,1.3]}return true}
  const krotko=(es,n)=>{const m=es.match(/^(el|la|los|las) (.*)$/),r=m?m[1]+' ':'',s=m?m[2]:es;return r+(n?s.slice(0,Math.ceil(s.length*.6)):poczatek(s))+'…'};
  function podpowiedz(A){A.pista=max(1,A.pista);A.tc=max(A.tc,PISTA);A.obce=0;pisz(krotko(A.es,A.pista>1))}
  function nazwane(A){const byloSlowo=A.st==='slowo';A.st='dobrze';A.t=0;A.obce=0;pisz(A.es);DZ.slowo();cisza();/* słowo, któremu jeszcze nie pora wracać, od tego nie odsunie się dalej */if(!byloSlowo&&(A.o.pora||A.pista))vuelven.wynik(A.es,A.pista?1:2)}
  function pokazSlowo(A){if(A.st!=='czeka')return;A.st='slowo';A.t=0;A.obce=0;pisz(A.es);if(A.prob)vuelven.wynik(A.es,0);const t=Lektor.powie?.(A.es,'ja');if(t)Lektor.mow(t,'ja')}
  function tykRzeczy(dt){const A=D.akt,_p=D._p;
    if(A){const o=A.o,g=o.g;A.t+=dt;gdzieCzeka(A.i,_p);
      if(A.st==='plynie'){const e=gl(0,2.3,A.t);g.position.lerpVectors(A.a,_p,e);o.sk=mix(.35,1,e);if(A.t>1.5&&!slucham()&&!Lektor.trwa())nasluch();if(A.t>=2.3){A.st='czeka';A.t=0}}
      else g.position.lerp(_p,1-exp(-dt*3));
      if(A.st==='czeka'){/* póki ktoś mówi, pisze albo ma coś otwartego, czas stoi */const cicho=czas.value-D.mowa>2.2&&!otwarte();if(cicho)A.tc+=dt;if(A.obce&&czas.value>A.obce){A.obce=0;A.pista?pisz(krotko(A.es,A.pista>1)):pisz('')}
        if(!A.obce){if(A.tc>PISTA&&!A.pista)podpowiedz(A);else if(A.tc>WIECEJ&&A.pista<2){A.pista=2;pisz(krotko(A.es,1))}else if(A.tc>SLOWO)pokazSlowo(A)}if(!otwarte()&&!slucham()&&A.t>.5&&!Lektor.trwa())nasluch()}
      else if(A.st==='slowo'&&A.t>PO_SLOWIE&&czas.value-D.mowa>1.5){A.st='odlot';A.t=0;pisz('');cisza()}
      if(A.st==='dobrze'&&A.t>2.1||A.st==='odlot'){pisz('');cisza();D.ost=o;D.wolne.push({o,t:0,od:g.position.clone(),/* nazwane zostają w tym śnie, a nienazwane odpływają w górę */zost:A.st==='dobrze',i:D.wolne.length});D.akt=null;D.przerwa=1.1}}
    for(const q of D.wolne){q.t+=dt;const e=gl(0,3.4,q.t),b=[-.52,.50,-.27,.30,.66][q.i%5];if(q.zost){_p.copy(przed(D,6.4+q.i%2*1.3,b,.55+.35*(q.i%3)));q.o.g.position.lerpVectors(q.od,_p,e)}else{q.o.g.position.copy(q.od);q.o.g.position.y+=.55*q.t+.16*q.t*q.t;q.o.sk=1-gl(3,7,q.t)}}
    for(const o of D.wsz){if(!o.g.visible)continue;const p=o.g.position,s=max(.001,o.sk??1);o.g.scale.setScalar(s);const kk=atan2(p.x-kam.position.x,p.z-kam.position.z);o.k+=dt*(spok?.10:.42);o.g.rotation.set(-.34+.05*sin(czas.value*.9+o.f),kk,.05*sin(czas.value*.7+o.f));o.o.rotation.y=o.k;o.o.position.y=.05*sin(czas.value*1.1+o.f)}}

  /* ---------- przebieg ---------- */
  /* oddaje false, gdy ta osoba nie śni: sjesta, sam początek gry */
  function zacznij(typ,dalej){if(D)return true;if(typ!=='noc'||P.intro<2||window.BEZ_SNOW||!ja.lezy)return false;P.sue??={n:0};let s=SNY[P.sue.n%SNY.length];if(window.SEN)s=SNY.find(q=>q.id===window.SEN)||s;
    const slowa=vuelven.paraVolver(400).filter(q=>RZECZY[q.es]&&!s.bez?.includes(q.es));
    D={s,dalej,faz:'sklada',t:0,oczy:1,k0:s.k,x0:s.gdzie[0],z0:s.gdzie[1],c:V(s.gdzie[0],W.grunt(...s.gdzie)+1.55,s.gdzie[1]),y0:W.grunt(...s.gdzie),byl:{x:ja.x,z:ja.z,y:ja.y,k:ja.k,g:ja.g},rz:[],wsz:[],wolne:[],nr:0,akt:null,ost:null,mowa:-9,przerwa:2.4,_p:V(),ruch:0,rt:0,rowno:0,zegar:performance.now(),kroki:[]};
    /* sen ma swoją pogodę: najbliższy dzień, w którym o tej godzinie jest sucho i jasno */{let naj=1e9;D.dz=S().dz;for(let i=0;i<14;i++){const p=pogodaO(S().dz+i,s.h),w=(p.pada?9:0)+(p.idzie?2:0)+p.chm+p.mok*.5;if(w<naj-.05){naj=w;D.dz=S().dz+i}}}
    D.kroki.push(()=>buduj());
    /* po jednej rzeczy na klatkę, aż będzie ich dość; słów, których rzeczy dziś nie ma, próbuje się najwyżej kilka */let prob=0;const wez=()=>{const w=slowa.shift();if(!w||D.rz.length>=ILE||prob++>9)return;const o=wytnijSlowo(w);if(o){D.rz.push(o);D.wsz.push(o)}D.kroki.unshift(wez)};D.kroki.push(wez,()=>posprzataj(),()=>{D.nas=zrobione[s.co]??=NASTROJE[s.co](D);scena.add(D.nas.g)},()=>{D.fin=zrobione[s.fin]??=ZDARZENIA[s.fin](D,{figura});D.fin.g.traverse(m=>{m.frustumCulled=false});scena.add(D.fin.g)});return true}
  /* przeniesienie: od tej chwili oczy są w śnie, a ciało dalej leży w łóżku */
  function wejdz(){D.faz='czeka';D.t=0;ja.sni=[D.byl.x,D.byl.z,D.byl.k,D.byl.y];Object.assign(ja,{x:D.c.x,z:D.c.z,y:D.c.y-1.55,k:D.k0,g:D.s.g});window.Glosnia?.scisz?.('sueno',.55);/* karta poznaje wszystko, zanim otworzą się oczy */D.wsz.forEach((o,i)=>{o.g.visible=true;o.sk=.6;gdzieCzeka(i,o.g.position)});D.fin.start?.(D);D.fin.tyk(3,.02)}
  function budzi(szybko=1){if(!D||D.faz==='koniec')return;cisza();if(napis)napis.cel=0;if(D.faz==='sklada')D.kroki.length=0;D.faz='koniec';D.t=0;D.szyb=szybko}
  function sprzataj(){const b=D;D=null;cisza();for(const o of b.wsz){o.g.removeFromParent();wyrzuc(o.g)}/* raz zbudowane zostają na następne noce */b.nas?.g.removeFromParent();b.fin?.g.removeFromParent();if(napis){napis.m.visible=false;napis.a=napis.cel=0;napis.txt=''}ja.sni=null;Object.assign(ja,b.byl);window.Glosnia?.scisz?.('sueno',1);zapisz();return b}
  function tyk(dt){if(!D)return;D.t+=dt;const teraz=performance.now(),ms=teraz-D.zegar;D.zegar=teraz;
    if(D.faz==='sklada'){const f=D.kroki.shift();if(f){try{f()}catch(e){console.error('sueños',e);if(!D.fin)return void sprzataj().dalej()}}else wejdz();return}
    if(D.faz==='czeka'){D.nas?.tyk(D.t);D.rowno=ms<60?D.rowno+1:0;if(D.t>1.1&&(D.rowno>5||D.t>3.2)){for(const o of D.wsz)o.g.visible=false;D.fin.g.visible=false;D.faz='sen';D.t=0;D.tn=0}return}
    D.tn+=dt;D.nas?.tyk(D.tn+20);
    if(D.faz==='koniec'){D.oczy=max(D.oczy,kl(D.t/(D.szyb?.55:1.7)));tykRzeczy(dt);if(D.ft!==undefined)D.fin.tyk(D.ft+=dt,dt);rysujNapis(dt);if(D.oczy>=1&&D.t>(D.szyb?.7:1.9)){const b=sprzataj();P.sue.n++;zapisz();b.dalej()}return}
    D.oczy=1-gl(0,2.2,D.t);/* krok budzi, ale przypadkowe dotknięcie nie */D.rt=D.ruch?D.rt+dt:0;D.ruch=0;if(D.rt>.35)return budzi();
    /* oczy płyną wolno do przodu */if(!spok){const v=.085*(D.s.v??1)*gl(0,4,D.t)*dt;if(hypot(D.c.x-D.x0,D.c.z-D.z0)<4){D.c.x+=sin(D.k0)*v;D.c.z+=cos(D.k0)*v}}D.c.y=mix(D.c.y,max(W.grunt(D.c.x,D.c.z),D.y0-.25)+1.55+(spok?0:.07*sin(D.t*.55)),1-exp(-dt*1.5));
    if(D.mysl&&(D.mysl[1]-=dt)<0){doSiebie(D.mysl[0]);D.mysl=null}
    tykRzeczy(dt);rysujNapis(dt);
    if(!D.akt&&D.ft===undefined&&(D.przerwa-=dt)<0&&!(D.t<LIMIT-25&&nastepna())){D.ft=0;D.fin.g.visible=true;D.fin.start?.(D);D.mysl=[D.s.zd,3.6];D.skret={k:D.k0,t:0}}
    if(D.ft!==undefined&&D.faz==='sen'){D.ft+=dt;D.fin.tyk(D.ft,dt);if(D.ft>D.fin.T)budzi(0)}
    if(D.t>LIMIT&&D.faz==='sen')budzi(0)}
  /* oczy we śnie; rozglądać się można, a do nowej rzeczy wzrok wraca sam, chyba że ktoś właśnie patrzy gdzie indziej */
  function kamera(k,dt){if(!D||D.faz==='sklada')return false;const s=D.skret;if(s){s.t+=dt;if(D.ok!==undefined&&abs(kat(ja.k-D.ok))>.004||s.t>2.6)D.skret=null;else{const e=1-exp(-dt*1.8);ja.k+=kat(s.k-ja.k)*e;ja.g=mix(ja.g,D.s.g,e)}}D.ok=ja.k;
    ja.x=D.c.x;ja.z=D.c.z;ja.y=D.c.y-1.55;k.position.copy(D.c);k.lookAt(D.c.x+sin(ja.k)*cos(ja.g),D.c.y+sin(ja.g),D.c.z+cos(ja.k)*cos(ja.g));return true}
  return{zacznij,tyk,kamera,trwa:()=>!!D,oczy:()=>D?D.oczy:1,sigue:i=>SIGUE.map(f=>f(i)),
    /* godzina i pogoda snu: tylko na czas liczenia światła i nieba, wspólny zegar wsi się nie rusza */pora(f){if(!D||D.faz==='sklada')return f();const s=S(),{h,dz}=s;s.h=D.s.h;s.dz=D.dz;try{return f()}finally{s.h=h;s.dz=dz}},
    /* świetliki oświetlają rzecz, która podpłynęła */punkty(){if(!D?.s.sw||D.faz==='sklada')return[];const k=D.k0-.35;return[[_l.set(D.c.x+sin(k)*1.5,D.c.y+1.1,D.c.z+cos(k)*1.5),D.s.sw,0xffe6c4,3.2]]},
    ruch(){if(D)D.ruch=1},budzi,
    /* ranek przyszedł, zanim sen się skończył */przerwij(){if(D)sprzataj()},
    /* dotknięcie: bez mikrofonu pisze się w powietrzu, z mikrofonem włącza słuch albo daje początek słowa */klik(){if(!D)return false;const A=D.akt;if(D.faz!=='sen'||!A||A.st!=='czeka'&&A.st!=='slowo')return true;if(!Sluch.glosem())pisanie();else if(slucham()&&/^(znak|dotknij|blok)$/.test(Sluch.pomoc().k))Sluch.znowu(moj);else if(A.st==='czeka'&&!A.pista)podpowiedz(A);return true},
    klawisz(e){if(!D)return false;if(e.key==='Escape'){e.preventDefault();budzi();return true}if(e.key==='Enter'){e.preventDefault();if(!e.repeat)pisanie();return true}if(e.code==='KeyT'){e.preventDefault();if(!e.repeat&&!Sluch.naT()&&slucham())Sluch.znowu(moj);return true}/* we śnie nie sięga się do plecaka ani do notesu */return /^Key[QCFNGME]$/.test(e.code)||e.key==='Tab'},
    slysz,stan:()=>D&&{id:D.s.id,faz:D.faz,t:+D.t.toFixed(1),oczy:+D.oczy.toFixed(2),akt:D.akt&&{es:D.akt.es,st:D.akt.st,tc:+D.akt.tc.toFixed(1),pista:D.akt.pista},rz:D.wsz.map(o=>o.es),czeka:D.rz.map(o=>o.es),fin:D.ft,dz:D.dz,slucha:!!slucham(),napis:napis?.txt}}}
