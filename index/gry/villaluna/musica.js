/* Granie. Bębenek Duende stoi pod ścianą przy jego drzwiach, gitara Luisa przy szkole; każda rzecz znika stamtąd tylko wtedy, gdy ktoś ją ma.
   Co trzeci dzień (dz%3===0) od 17.95 do 19.2 na placu jest wspólne granie: Luis i Duende idą po instrumenty, niosą je na plecach i grają razem,
   Lola i Zorro tańczą, Luz i Paco klaszczą (rodzina z młyna mieszka za daleko, żeby wracać po zmroku). Ruch łap i dźwięk biorą czas z godziny gry, więc wszyscy są w jednym rytmie i każda osoba słyszy to samo. */
import * as X from './silnik.js';
import {DOMY} from './izby.js';
import {GODZ} from './czas.js';
import {zagrane} from './zajecia.js';
import {NAGR,STRUNY,UTWOR,OSEMKA,TAKT,GRANIE} from './musica-dane.js';
import {bebenek,pasek,pasekLezy,BEB,gitara,pasGitary,GIT} from './instrumentos.js';
const {scena,grupa,V,mix,kl,THREE}=X,{sin,cos,PI,abs,hypot,max,min,floor}=Math;
const {od:OD,gra:GRA,do:DO,odloz:ODLOZ,dzien:jestDzien}=GRANIE;
/* miejsca na placu; plecami do fontanny */
const GDZIE={luis:{x:.68,z:-4.05,k:PI+.16},duende:{x:-.68,z:-4.10,k:PI-.16},ladron:{x:-.72,z:-6.35,k:.35},kram:{x:.72,z:-6.55,k:-.30},luz:{x:2.55,z:-5.45,k:-1.75},paco:{x:-2.55,z:-5.55,k:1.75}};
let MT=0;/* sekunda utworu */
/* ile brakuje do uderzenia: 1 w chwili uderzenia, 0 dalej niż d sekund */
const CZASY={d1:[],d2:[],g:[],p0:[],p1:[]};for(const e of UTWOR.l)CZASY[e.co==='d'?'d'+e.r:e.co==='p'?'p'+e.i:'g'].push(e.t);
const przy=(l,t,a=.13,b=.12)=>{t=((t%UTWOR.dl)+UTWOR.dl)%UTWOR.dl;let n=0;for(let i=0,j=l.length;i<j;){const m=i+j>>1;if(l[m]<t)i=m+1;else j=m;n=i}let w=0;const po=t-(n?l[n-1]:l[l.length-1]-UTWOR.dl),pr=(n<l.length?l[n]:l[0]+UTWOR.dl)-t;if(po<b)w=1-po/b;if(pr<a)w=max(w,1-pr/a);return w};
const akord=t=>{t=((t%UTWOR.dl)+UTWOR.dl)%UTWOR.dl;const n=floor(t/TAKT);return{Am:.02,G:.055,F:.10,E:.03,C:.045,Dm:.075}[AKORDY[n]]??.02},AKORDY=[];for(const e of UTWOR.l)if(e.a)AKORDY[floor(e.t/TAKT+.02)]=e.a;
const Z={
 luis:{m:'mus_git',v:['tocar la guitarra','grać na gitarze'],zd:['Luis está tocando la guitarra.','Luis gra na gitarze.'],k:[0,.46,.40],rz:{git(){gitara();pasGitary()}},
  r(t,u){const s=przy(CZASY.g,MT,.10,.16),f=sin(MT/OSEMKA*PI/3);const h=u.h;u.git.scale.setScalar(1.06*h);u.git.position.set(-.070*h,.445*h+.006*f,.345*h);u.git.rotation.set(-.20,-.10,.34+.02*f);u.chwyt(1,GIT.siodelko-.045-akord(MT),-.012,GIT.z+.010,u.git);u.chwyt(2,.005,.020-.045*s,GIT.z+.028,u.git);return{l:-1.1,p:-1.1,kol:.05*sin(MT/TAKT*PI),n:.04*f,obr:.05*sin(MT/TAKT*PI/2),poch:.05}}},
 duende:{m:'mus_beb',v:['tocar el tambor','grać na bębenku'],zd:['Duende está tocando el tambor.','Duende gra na bębenku.'],k:[0,.50,.40],rz:{tambor(){bebenek();pasek()}},
  r(t,u){const a=przy(CZASY.d1,MT),b=przy(CZASY.d2,MT),k=BEB.h;u.tambor.position.set(0,.30,.37);u.tambor.rotation.set(.22,0,.04*sin(MT/TAKT*PI));u.chwyt(1,.062,k+.135-.105*a,-.015,u.tambor);u.chwyt(2,-.062,k+.150-.120*b,-.015,u.tambor);return{l:-1.1,p:-1.1,kol:.08*sin(MT/TAKT*PI),skok:.018*abs(sin(MT/TAKT*PI)),obr:.12*sin(MT/TAKT*PI/2)}}}};
const tanczy=(id,zd,o)=>({m:'mus_baile',v:['bailar','tańczyć'],zd,k:[.2,.6,.18],rz:{},r(t,u){const f=MT/TAKT*PI+o,s=sin(f),c=cos(f);return{l:-1.75-.45*s,p:-1.75+.45*s,skok:.055*abs(sin(f*2)),obr:1.15*sin(f/4)+.25*s,kol:.09*s,poch:.04*c}}});
const klaszcze=(zd,i)=>({m:'mus_palmas',v:['dar palmas','klaskać'],zd,k:[0,.52,.34],rz:{},r(t,u){const a=przy(CZASY['p'+i],MT,.16,.16),d=.085*(1-a)+.026;u.chwyt(1,d,.535,.315);u.chwyt(2,-d,.535,.315);return{l:-1.2,p:-1.2,kol:.05*sin(MT/TAKT*PI),skok:.012*abs(sin(MT/TAKT*PI)),n:.03*a}}});
Z.ladron=tanczy('ladron',['Zorro está bailando en la plaza.','Zorro tańczy na placu.'],0);Z.kram=tanczy('kram',['Lola está bailando con Zorro.','Lola tańczy z Zorrem.'],PI);Z.luz=klaszcze(['Luz está dando palmas.','Luz klaszcze.'],0);Z.paco=klaszcze(['Paco está dando palmas a contratiempo.','Paco klaszcze między uderzeniami.'],1);
/* odpowiedzi na „Tocáis muy bien.”: nagrania N740–N745 */
const ODP={luis:['Tres acordes y una plaza. Con eso se puede dar clase de casi todo.','Trzy akordy i plac. Z tym da się uczyć prawie wszystkiego.'],duende:['El tambor va delante. Yo solo corro detrás.','Bębenek idzie przodem. Ja tylko biegnę za nim.'],ladron:['¡Baila tú también! Nadie mira los pies. Bueno, yo sí.','Zatańcz też! Nikt nie patrzy na stopy. No dobrze, ja patrzę.'],kram:['Me duelen los pies desde la segunda canción. Que toquen otra.','Bolą mnie stopy od drugiej piosenki. Niech zagrają jeszcze jedną.'],luz:['Yo llevo el ritmo. Si paro, se caen todos.','Ja trzymam rytm. Jak przestanę, wszyscy się przewrócą.'],paco:['Llevo toda la noche amasando y aquí sigo, dando palmas.','Całą noc wyrabiałem ciasto, a tu dalej stoję i klaszczę.']};
export const SLOWA_MUZYKI=()=>[['la guitarra','gitara'],['el tambor','bębenek'],['tocar la guitarra','grać na gitarze'],['tocar el tambor','grać na bębenku'],['dar palmas','klaskać'],['bailar','tańczyć'],['la cuerda','struna'],['el ritmo','rytm']];

/* ---------- dźwięk: prawdziwe struny, skóra i klaskanie ---------- */
let BUF=null,od=0,idzie=null;const zywy=()=>{const c=window.Glosnia?.ctx?.();return c&&(c.state==='running'||c.startRendering)?c:null};
const wczytaj=()=>idzie??=fetch(new URL('dzwieki/musica.mp3',import.meta.url)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>new Promise((t,n)=>{let c;try{c=new OfflineAudioContext(1,1,32000)}catch{c=new OfflineAudioContext(1,1,44100)}c.decodeAudioData(a,t,n)})).then(b=>{const d=b.getChannelData(0),n=b.sampleRate*.25|0;let i=0;while(i<n&&abs(d[i])<.25)i++;od=i<n?i/b.sampleRate-.103:0;BUF=b}).catch(()=>{setTimeout(()=>{idzie=null},9000)});
function nuta(c,[a,b],v,g,t,wy){const s=c.createBufferSource(),w=c.createGain();s.buffer=BUF;s.playbackRate.value=v;w.gain.value=g;s.connect(w);w.connect(wy);s.onended=()=>{s.disconnect();w.disconnect()};s.start(max(t,c.currentTime),max(0,a+od),b)}
/* pojedyncza struna dla innych (film): c – dźwięk, m – wysokość, g – głośność, t – chwila, wy – dokąd */
export const wczytajStruny=()=>{if(!BUF)wczytaj()},struny=(c,m,g,t,wy)=>{if(!BUF){wczytaj();return}const [s,v]=struna(m);nuta(c,s,v,g,t,wy)};
const struna=m=>{let i=0;STRUNY.forEach((q,j)=>{if(abs(q-m)<abs(STRUNY[i]-m))i=j});return[NAGR.g[i],Math.pow(2,(m-STRUNY[i])/12)]};
/* jedno wyjście na instrument: głośność, strona i barwa zależą od tego, gdzie stoi osoba grająca */
const wyj={};function wyjscie(c,n,p,g0){const k=X.kam.position,D=hypot(p.x-k.x,p.y+.5-k.y,p.z-k.z),e=X.kam.matrixWorld.elements,W=wyj[n]?.c===c?wyj[n]:wyj[n]=(()=>{const f=c.createBiquadFilter(),g=c.createGain(),s=c.createStereoPanner?c.createStereoPanner():null;f.type='lowpass';g.gain.value=0;f.connect(g);if(s){g.connect(s);s.connect(c.destination)}else g.connect(c.destination);return{c,f,g,s}})(),t=c.currentTime;
  W.g.gain.setTargetAtTime(g0*(D>58?0:1/(1+pow2(D/6.5))*(1-kl((D-44)/14,0,1))),t,.12);W.f.frequency.setTargetAtTime(mix(13000,1500,kl((D-6)/44,0,1)),t,.2);W.s?.pan.setTargetAtTime(kl(((p.x-k.x)*e[0]+(p.z-k.z)*e[2])/max(D,2),-.8,.8),t,.1);return W.f}
const pow2=x=>x*x;

export function stworzMusica({npc,ja,P,zapisz,poznaj,mow,czasGry,cicho=()=>false}){
  /* gdzie leżą instrumenty: w układzie domu; s – odchylenie od pionu */
  const RZ={duende:{dom:'duende',a:3.22,b:3.26,buduj(){bebenek();pasekLezy()},es:'el tambor',pl:'bębenek',co:'Tócalo',zd:['La piel responde bajito, como si durmiera.','Skóra odpowiada cicho, jakby spała.']},
    luis:{dom:'luis',a:-3.35,b:3.17,buduj(){gitara()},es:'la guitarra',pl:'gitara',co:'Toca una cuerda',zd:['Una sola cuerda, y la plaza se queda escuchando.','Jedna struna i cały plac słucha.']}};
  const ma={},R={};let T=0,ost=-1,pop=null;
  function zbuduj(){for(const id in RZ){const r=RZ[id],D=DOMY[r.dom],p=D.na(r.a,r.b,0),g=grupa(r.buduj);const y=X.H(p.x,p.z);if(id==='luis'){g.rotation.set(-.20,D.ry,PI/2,'YXZ');g.position.set(p.x,y+.205,p.z)}else{g.position.set(p.x,y,p.z);g.rotation.y=D.ry+.3}g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});scena.add(g);
      const n=D.na(r.a,r.b+.72,0);R[id]={g,p:V(p.x,y,p.z),st:{x:n.x,z:n.z,k:D.ry+PI},plecy:null}}}
  const gram=(dz,h)=>jestDzien(dz)&&h>=GRA&&h<DO;
  /* kto dokąd idzie w dniu grania */
  function plan(id,C){const m=GDZIE[id];if(!m||!R.luis||!jestDzien(C.dz)||C.h<OD||C.h>ODLOZ)return null;if(id==='luis'||id==='duende'){if(C.h<GRA&&!ma[id]||C.h>=DO&&(ma[id]||C.proba))return{...R[id].st,pilne:1};if(C.h>=DO)return null}else if(C.h<GRA-.08||C.h>=DO)return null;return{...m,pilne:1,zaj:C.h>=GRA?Z[id]:undefined}}
  /* instrument na plecach, dopóki się nie gra */
  function niesie(id,q){const r=R[id],gra=q.zaj===Z[id]&&q.zajS>.2,wid=!!ma[id]&&!gra&&q.jest;if(!r.plecy&&wid){r.plecy=grupa(RZ[id].buduj===RZ.luis.buduj?gitara:bebenek);r.plecy.traverse(m=>{if(m.isMesh)m.castShadow=true})}if(!r.plecy)return;if(wid&&r.plecy.parent!==q.b.m){q.b.m.add(r.plecy);const s=1/q.s;r.plecy.scale.setScalar(id==='luis'?1.06:s);if(id==='luis'){r.plecy.position.set(.03,.40,-.345);r.plecy.rotation.set(.10,PI,1.05,'YXZ')}else{r.plecy.position.set(0,.36*s,-.28*s);r.plecy.rotation.set(-PI/2,0,0)}}r.plecy.visible=wid}
  function solo(){/* Duende gra sam przed domem: dźwięk idzie za dłonią */const q=npc.duende,f=zagrane.f;if(q.zaj?.m!=='duende1'||!(q.zajS>.6)||f===pop){pop=f;return}const c=zywy(),p=pop;pop=f;if(!c||p===null||cicho())return;if(!BUF){wczytaj();return}for(const [o,s,w] of [[.06,'bajo',1],[.44,'suave',.7],[.69,'alto',.6]])if(p<o&&f>=o||p>f&&(p<o||f>=o))nuta(c,NAGR[s][Math.random()*2|0],.97+.06*Math.random(),w,c.currentTime,wyjscie(c,'duende',q,.34))}
  function muzyka(){const c=zywy();if(!c||cicho()){ost=-1;return}const k=X.kam.position;if(hypot(k.x,k.z+5)>62){ost=-1;return}if(!BUF){wczytaj();return}const q=npc,na={g:q.luis,d:q.duende,p0:q.luz,p1:q.paco},jest={g:q.luis?.zaj===Z.luis,d:q.duende?.zaj===Z.duende,p0:q.luz?.zaj===Z.luz,p1:q.paco?.zaj===Z.paco},w={};
    for(const n in na)if(jest[n])w[n]=wyjscie(c,n,na[n],{g:.62,d:.34,p0:.16,p1:.14}[n]);const do_=MT+.22;if(ost<0||ost<MT-.5||ost>do_+.5)ost=MT;const KON=(DO-GRA)*GODZ-1.2;
    for(let n=floor(ost/UTWOR.dl);n<=floor(do_/UTWOR.dl);n++)for(const e of UTWOR.l){const t=e.t+n*UTWOR.dl;if(t<ost||t>=do_||t>KON)continue;const r=(Math.random()-.5),T0=c.currentTime+(t-MT)+.012*r,kan=e.co==='p'?'p'+e.i:e.co;if(!w[kan])continue;if(e.co==='g'){const[s,v]=struna(e.m);nuta(c,s,v,e.w*(1+.16*r),T0,w.g)}else nuta(c,NAGR[e.co==='d'?e.s:'palma'][e.co==='d'?Math.random()*2|0:(e.i?2:0)+(Math.random()*2|0)],1+.05*r,e.w*(1+.2*r),T0,w[kan])}ost=do_}
  return{plan,trwa:()=>{const C=czasGry();return gram(C.dz,C.h)},
    tyk(dt){if(!R.luis){if(!DOMY.duende||!DOMY.luis)return;zbuduj()}T+=dt;const{dz,h}=czasGry(),dzis=jestDzien(dz)&&h>OD&&h<ODLOZ+.3,g=gram(dz,h);
      for(const id in R){const q=npc[id],r=R[id],d=hypot(q.x-r.st.x,q.z-r.st.z);if(!dzis)ma[id]=0;else if(!ma[id]&&(h<DO&&d<.55||g&&h>GRA+.12))ma[id]=1;else if(ma[id]&&h>=DO&&(d<.55||h>ODLOZ+.2))ma[id]=0;niesie(id,q);r.g.visible=!ma[id]&&!(id==='duende'&&q.jest&&q.zaj?.m==='duende1')}
      if(g){MT=(h-GRA)*GODZ;muzyka()}else{ost=-1;solo()}},
    oferty(daje,patrzy,of){for(const id in R){const r=R[id],z=RZ[id];if(!r.g.visible||abs(r.p.x-ja.x)>4||abs(r.p.z-ja.z)>4)continue;const y=r.p.y+(id==='luis'?.34:.12);daje(patrzy(r.p.x,y,r.p.z,3,.2,id==='luis'?[.14,.30,.14]:[.16,.14,.16]),()=>of(z.es,z.pl,z.co,()=>{const c=zywy();if(c){if(!BUF)wczytaj();else if(id==='luis')nuta(c,...struna(57),.30,c.currentTime,c.destination);else nuta(c,NAGR.bajo[0],1,.22,c.currentTime,c.destination)}poznaj(z.es,z.pl,z.zd)}))}},
    opcje(id){const C=czasGry();return GDZIE[id]&&gram(C.dz,C.h)&&P.musOd?.[id]!==C.dz?[{es:'Tocáis muy bien.',pl:'Bardzo ładnie gracie.',f:()=>{(P.musOd??={})[id]=C.dz;zapisz();mow(id,...ODP[id])}}]:[]},
    cele(){const l=[];for(const id in R){const r=R[id],z=RZ[id];if(r.g.visible)l.push({es:z.es,pl:z.pl,p:V(r.p.x,r.p.y+(id==='luis'?.34:.12),r.p.z),r:id==='luis'?.24:.16})}if(trwaTu())for(const [id,es,pl,y] of [['luis','la guitarra','gitara',.45],['duende','el tambor','bębenek',.38]]){const q=npc[id];if(q.zaj===Z[id])l.push({es,pl,p:V(q.x+sin(q.k)*.36,q.y+y,q.z+cos(q.k)*.36),r:.15,zyje:1})}return l},
    stan:()=>({MT,ma:{...ma},buf:!!BUF,rz:Object.fromEntries(Object.entries(R).map(([i,r])=>[i,[r.p.x,r.p.y,r.p.z,r.g.visible,!!r.plecy?.visible]]))}),Z};
  function trwaTu(){const C=czasGry();return gram(C.dz,C.h)}}
