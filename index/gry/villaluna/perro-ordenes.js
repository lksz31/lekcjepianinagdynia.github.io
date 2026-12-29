/* Bruno słucha poleceń (decyzja OP). Mówi się do niego jak do psa: krótko, bez rozmowy i bez «punto»; z bliska zwykłym głosem, z daleka trzeba zawołać.
   Słowa przychodzą z uszy.js (slysz) albo, gdy nikt nie słucha, z dymków przy jego głowie (dotknięty pies; przytrzymanie działa zawsze).
   Osoba, która mówi, liczy u siebie, czy pies posłucha: kto go częściej głaszcze i chwali (P.perro: z – dni, ok – pochwały), tego słucha szybciej.
   Potem wszystko idzie jedną wiadomością przez gospodarza ({ord}), więc każde urządzenie widzi to samo, a nowsze polecenie zastępuje starsze.
   Ważniejsze od poleceń są miska, sen, lekcja i Quique, który odchodzi. Quique podpowiada, mówi polecenie sam, a czasem pokazuje je bez pytania.
   Wiadomość: {co, od: numer osoby albo 'quique', ok, rd: po ilu sekundach reaguje, tr: ile wytrzyma, x, z, k, pw: powód odmowy, q: kwestia Quique,
   po: co Quique powie po niej sam, pal: patyk}. Same słowa: perro-ordenes-dane.js. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {trasa} from './chodzenie.js';
import {zawczasu} from './zawczasu.js';
import {stworzDymki} from './dymki.js';
import {temat} from './tematy.js';
import {ORDENES,R_USTED,R_INF,R_ONA,R_NIE,R_OBCY,R_NIEZNA,R_POWOD,R_BRAWO,POKAZ,DALEKO,rozkaz} from './perro-ordenes-dane.js';
const {THREE,V,scena,grupa,daj}=X,{sin,cos,PI,abs,hypot,min,max,atan2,random:L}=Math;
const SLYCHAC={szept:4,zwykle:10,glosno:22,krzyk:55},STOI=new Set(['sienta','quieto','tumba','pata']),MOZE=new Set([...Object.keys(ORDENES),'mira','nie','palo']);
const lag=(t,dt)=>1-Math.exp(-dt*t),kat=a=>atan2(sin(a),cos(a)),odl=(a,b)=>hypot(a.x-b.x,a.z-b.z),z2=x=>+x.toFixed(2),los=l=>l[L()*l.length|0];
export function stworzOrdenes({pies,ja,P,S,nr,osoby,npc,LUDZIE,kam,grupa2D,el,zrob,powiedz,gosc,rzuca,doSiebie,poznaj,zapisz,DZ,wewn,otwarte,uczy,liczy,obecni,slucha,zamknij}){
  const {B:cialo,T,G,droga,idz,wolne,grunt,szczek,podepnij}=pies,Q=()=>npc.quique;let pal=null,ost=-99,pokazZa=70+L()*60,pokazN=0;const proby={};
  const kto=od=>od==='quique'?Q():od===nr()?ja:osoby[od]||null,zn=()=>(P.perro?.z||0)+min(3,(P.perro?.ok||0)/4);
  /* dymki: niżej */let D=null,ul=null,widac=0,schowajD=null;
  /* ---------- patyk ---------- */
  let km=null;const patyk=()=>{if(!km){km=grupa(()=>{const k=0x8a6a48;daj('kora',new THREE.CylinderGeometry(.011,.014,.34,8),0,0,0,0,0,PI/2,k);daj('kora',new THREE.CylinderGeometry(.005,.009,.09,6),.055,.030,.012,0,.3,-.7,k)});km.visible=false;scena.add(km)}return km};zawczasu('patyk Bruna',()=>[()=>patyk()]);
  function palTyk(dt){if(!pal)return;const m=patyk();m.visible=!ja.jask;
    if(pal.m==='lot'){pal.t+=dt/.95;const t=min(1,pal.t),a=pal.a;m.position.set(a.x+(pal.x-a.x)*t,a.y+(pal.y-a.y)*t+sin(t*PI)*1.5,a.z+(pal.z-a.z)*t);m.rotation.set(0,pal.k+t*9,t*5);if(t>=1){pal.m='zie';DZ.krok('')}}
    else if(pal.m==='zie'){m.position.set(pal.x,pal.y+.016,pal.z);m.rotation.set(0,pal.k,0);if((pal.w=(pal.w||0)+dt)>240&&odl(pal,ja)>18){pal=null;m.visible=false}}}
  /* w pysku: w poprzek, tuż za nosem; wołane po ustawieniu kości */
  const _p=V(),_q=new THREE.Quaternion(),_o=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),0);
  function poRys(){if(pal?.m!=='pysk')return;const K=cialo().kot,m=patyk(),k=K.k[5];k.updateWorldMatrix(true,false);k.getWorldPosition(_p);k.getWorldQuaternion(_q);m.quaternion.copy(_q).multiply(_o);m.position.set(0,.002,.046*K.g.scale.x).applyQuaternion(_q).add(_p);m.visible=K.g.visible}
  /* gdzie leży patyk: ten, którym się bawimy, albo gałązka pod najbliższym drzewem */
  function znajdz(B){if(pal&&pal.m!=='pysk'&&odl(pal,B)<45)return{x:pal.x,z:pal.z};const l=[...W.DRZEWA.filter(d=>!(d.id in S().ciete))].map(d=>({x:d.x,z:d.z,d:odl(d,B)})).filter(d=>d.d<24).sort((a,b)=>a.d-b.d).slice(0,5);
    for(const d of l)for(let i=0;i<8;i++){const a=atan2(B.x-d.x,B.z-d.z)+(i%2?1:-1)*i*.35,x=d.x+sin(a)*1.25,z=d.z+cos(a)*1.25;if(abs(grunt(x,z)-W.ziemia(x,z))>.3)continue;const t=trasa(B.x,B.z,x,z);if(t?.length&&odl(t.at(-1),{x,z})<.6)return{x,z}}return null}
  function rzut(){if(pal?.m!=='zie')return;for(const r of [9,7,5,3.5]){const x=ja.x+sin(ja.k)*r,z=ja.z+cos(ja.k)*r,y=grunt(x,z,ja.y+1);if(abs(y-ja.y)>2.2)continue;const t=trasa(ja.x,ja.z,x,z);if(!t?.length||odl(t.at(-1),{x,z})>.5)continue;poznaj('lanzar','rzucać',['Le lanzo el palo a Bruno.','Rzucam Brunowi patyk.'],true);DZ.zamach?.();return zrob('ord',{co:'palo',x:z2(x),z:z2(z)})}doSiebie('Aquí no hay sitio para lanzarlo.')}
  /* ---------- co widzi i robi pies ---------- */
  const koniec=B=>{B.od=null;B.m=null;B.za=0;B.c=null;B.sl=[];B.prz=0;B.patrzy=null;if(pal?.m==='pysk')upusc(B)};
  function upusc(B){const x=B.x+sin(B.k)*.42,z=B.z+cos(B.k)*.42;pal={m:'zie',x,z,y:grunt(x,z,B.y+.3),k:B.k+PI/2+.3}}
  const trzyma=()=>{const o=cialo()?.od;return o?.t==='orden'&&o.f==='robi'&&STOI.has(o.d.co)};
  function przyjmij(d){const B=cialo();if(!B)return;
    if(d.co==='palo'){const a=kto(d.od);if(!a)return;const y=grunt(d.x,d.z,(a.y??B.y)+1);pal={m:'lot',t:0,a:{x:a.x+sin(a.k)*.4,y:(a.y??B.y)+1.15,z:a.z+cos(a.k)*.4},x:d.x,z:d.z,y,k:a.k||0};if(odl(a,B)<12&&!d.pw)d={...d,co:'mira',ok:1,rd:.2,tr:4,pal:1};else return}
    B.wita=max(B.wita,90);const st=B.od?.t==='orden'?B.od:B.od?.po;
    /* pochwała w trakcie „quieto” niczego nie przerywa */if(d.co==='bien'&&d.ok&&st&&trzymaO(st)){st.brawo=T()+2.4;return}
    if(pal?.m==='pysk'&&d.co!=='ven'&&d.co!=='mira'&&d.co!=='bien'&&d.ok)upusc(B);
    const p=B.poza,lezy=/^(lezy|spi|brzuch)$/.test(p);B.od={t:'orden',d,u:T(),do:1e9,f:'slucha',spal:p==='spi',baza:lezy?'lezy':/^(siedzi|mizia|lapa|drapie)$/.test(p)?'siedzi':p==='je'?'je':'stoi',str:(d.x*7|0)%2?1:-1};B.sl=[]}
  const trzymaO=o=>o.f==='robi'&&STOI.has(o.d.co);
  function krok(dt,c,h){const B=cialo(),o=B.od,d=o.d,u=T()-o.u,q=Q(),kt=kto(d.od);B.patrzy=kt;const obr=(p,s=5)=>{if(p)B.k+=kat(atan2(p.x-B.x,p.z-B.z)-B.k)*lag(s,dt)},stop=()=>{B.v=B.v<.03?0:B.v+(0-B.v)*lag(9,dt)},prz=(v)=>{B.prz=(B.prz||0)+(v-(B.prz||0))*lag(7,dt)};
    if(!kt){koniec(B);return'stoi'}const zajety=d.pw==='misa'||d.pw==='spi';
    if(o.f==='slucha'){stop();if(!zajety&&u>.12)obr(kt,o.baza==='lezy'?0:5);prz(!zajety&&u>.3&&d.rd>.7?o.str:0);
      if(u>=d.rd){o.f=d.ok?'robi':'nie';o.t0=T();o.kon=T()+(d.tr||8);if(d.q)mowi(d.q)}return zajety?(d.pw==='misa'?'je':u>.5?'lezy':'spi'):o.baza}
    const t=T()-o.t0;
    /* nie rozumie albo nie teraz: patrzy, przekrzywia głowę na drugą stronę i wraca do swoich spraw */
    if(o.f==='nie'){stop();if(d.pw==='palo'){prz(t>2.6?o.str:0);if(t>4){koniec(B)}return t<2.6?'weszy':'stoi'}if(!zajety)obr(kt,o.baza==='lezy'?0:4);prz(zajety?0:t<1.5?-o.str:0);
      if(t>(d.po?2.6:zajety?1.6:1.9)){if(d.po&&q&&!q.iz&&!q.wDomu&&odl(q,B)<14)przyjmij({co:d.po,od:'quique',ok:1,rd:.3,tr:10,x:B.x,z:B.z,k:B.k,...(d.pal?{pal:d.pal}:{})});else koniec(B)}return d.pw==='misa'?'je':d.pw==='spi'?'lezy':o.baza}
    prz(0);
    /* miska, wieczór i Quique, który odchodzi, są ważniejsze */
    if(c?.n==='misa'||c?.n==='koc'&&c.p==='spi'&&(h>20.7||h<6.9)||c?.n==='klasa'&&(d.co==='ven'||d.co==='busca')&&t>1){koniec(B);return'stoi'}
    if(STOI.has(d.co)&&q&&!q.iz&&!q.wDomu&&odl(q,B)>12)o.kon=min(o.kon,T()+(d.co==='quieto'?8:2));
    if(T()>o.kon&&d.co!=='busca'){if(d.br&&q)mowi(los(R_BRAWO));koniec(B);return'siedzi'}
    const brawo=o.brawo&&T()<o.brawo;
    if(STOI.has(d.co)){/* na każdym urządzeniu w tym samym miejscu */if(!o.na){if(!o.dr){o.dr=1;if(odl(d,B)>.4&&odl(d,B)<30)droga({x:d.x,z:d.z})}if(B.sl.length&&!idz(dt,2.6))return null;o.na=T()}stop();const n=T()-o.na;if(o.baza!=='lezy'&&d.co!=='tumba')obr(kt,2.5);
      if(d.co==='tumba')return n<.45&&o.baza==='stoi'?'siedzi':brawo?'lezyM':'lezy';if(brawo)return o.baza==='lezy'?'lezyM':'mizia';if(d.co==='sienta')return'siedzi';if(d.co==='pata')return n<.7?'siedzi':n<4.6?'lapa':'mizia';
      /* „quieto” w miejscu, w którym był; po dłuższej chwili siada, ale nie odchodzi */return o.baza==='lezy'?'lezy':o.baza==='siedzi'||n>13?'siedzi':'quieto'}
    if(d.co==='ven'){const D=odl(kt,B);if(!o.cel||odl(o.cel,kt)>1&&D>1.7){o.cel={x:kt.x,z:kt.z};o.na=0;const a=atan2(B.x-kt.x,B.z-kt.z);if(D>1.15)droga({x:kt.x+sin(a)*.95,z:kt.z+cos(a)*.95})}
      if(B.sl.length&&!idz(dt,D>6?4.2:D>2.5?2.9:1.4))return null;if(!o.na){o.na=T();if(!o.byl){o.byl=1;if(L()<.5)szczek(.7)}o.kon=max(o.kon,T()+6)}stop();obr(kt);if(pal?.m==='pysk'){upusc(B)}return T()-o.na<2.2||brawo?'mizia':'siedzi'}
    if(d.co==='mira'){stop();obr(kt);return d.pal?'prosi':o.baza==='lezy'?'lezy':t<1.6||o.baza==='siedzi'?o.baza==='stoi'?'quieto':'siedzi':'mizia'}
    if(d.co==='bien'){stop();obr(kt);return o.baza==='lezy'?'lezyM':'mizia'}
    if(d.co==='vete'){koniec(B);B.wita=200;return null}
    if(d.co==='busca'){if(t>45){koniec(B);return null}
      if(!o.e){o.e='po';droga(d.pal);if(!pal||odl(pal,d.pal)>1){pal={m:'zie',x:d.pal.x,z:d.pal.z,y:grunt(d.pal.x,d.pal.z),k:2.1}}}
      if(o.e==='po'){if(pal?.m==='lot'){stop();return'prosi'}if(!idz(dt,3.9)&&B.sl.length)return null;o.e='bierze';o.t2=T()}
      if(o.e==='bierze'){stop();if(T()-o.t2<1.1)return'weszy';if(!pal){koniec(B);return null}pal={m:'pysk'};o.e='niesie'}
      if(o.e==='niesie'){const D=odl(kt,B);if(!o.cel||odl(o.cel,kt)>1){o.cel={x:kt.x,z:kt.z};const a=atan2(B.x-kt.x,B.z-kt.z);droga({x:kt.x+sin(a)*1.05,z:kt.z+cos(a)*1.05})}if(B.sl.length&&!idz(dt,D>3?3.3:1.6))return null;o.e='oddaje';o.t2=T()}
      stop();obr(kt);const n=T()-o.t2;if(n>.8&&pal?.m==='pysk')upusc(B);if(n>6)koniec(B);return n<.8?'siedzi':n<3.4?'mizia':'siedzi'}
    koniec(B);return null}
  podepnij({krok,po:poRys,trzyma,cicho:()=>cialo()?.od?.t==='orden'||widac>0||T()-ost<8});
  /* ---------- Quique ---------- */
  function mowi([es,pl]){const q=Q();if(!q||q.iz||q.wDomu||odl(q,ja)>15||otwarte()||P.intro<2||wewn())return;const B=cialo();if(!q.siad&&!q.cel&&B)q.k0=atan2(B.x-q.x,B.z-q.z);rzuca('quique',es,pl,true)}
  const obokQ=B=>{const q=Q();return!!q&&!q.iz&&!q.wDomu&&odl(q,B)<9&&abs((q.y??B.y)-B.y)<2&&!liczy()&&!uczy()};
  /* ta sama rada nie częściej niż co dwie godziny gry */
  const rada=(k,l)=>{const t=S().dz*24+S().h,R=G().rad??={};if(t-(R[k]??-9)<2)return null;R[k]=+t.toFixed(1);return l};
  /* ---------- ktoś powiedział polecenie ---------- */
  function wydaj(r){const B=cialo(),c=B.cel,h=S().h,z=zn(),co=r.co,m={co:co||(r.sam?'mira':'nie'),ok:1,x:z2(B.x),z:z2(B.z),k:z2(B.k)},Qo=obokQ(B),g=G();ost=T();if(schowajD)schowajD();
    m.rd=z2(z>=4?.35+L()*.35:z>=2?.7+L()*.6:1+L()*1.1);if(B.poza==='spi')m.rd+=1;
    if(co){const s=ORDENES[co];poznaj(s.sl[0],s.sl[1],s.zd,false);if(co==='bien'){/* chwali się za coś, więc liczy się najwyżej raz na polecenie */if(g.za){g.za=0;g.ok=min(40,(g.ok||0)+1)}}}
    const pw=c?.n==='misa'?'misa':h>20.7||h<6.9?(B.poza==='spi'||c?.n==='koc'?'spi':null):c?.n==='klasa'&&co&&!['sienta','tumba','quieto','bien'].includes(co)?'klasa':null;
    if(pw&&co!=='bien'){m.ok=0;m.pw=pw;m.rd=min(m.rd,.9);if(Qo||pw==='klasa'&&!uczy())m.q=rada(pw,R_POWOD[pw])}
    else if(m.co==='nie'){m.ok=0;if(Qo)m.q=rada('nic',R_NIEZNA)}
    else if(m.co==='mira'){m.rd=.35;m.tr=4}
    else if(r.jak==='ud'||r.jak==='inf'){m.ok=0;if(Qo){m.q=rada(r.jak+co,(r.jak==='ud'?R_USTED:R_INF)(co));m.po=co}}
    else{const p=proby[co]&&T()-proby[co].t<45?proby[co].n:0;if(r.jak==='ona'&&Qo)m.q=rada('ona'+co,R_ONA[co]);
      m.tr=z2(co==='quieto'?10+z*6:co==='tumba'?13+z*3:co==='sienta'?9+z*2.5:co==='pata'?6:co==='bien'?2.6:25);
      if(co!=='bien'&&L()>.32+.22*z+.32*p){/* jeszcze nie słucha: Quique podpowiada, a potem mówi to sam */m.ok=0;proby[co]={n:p+1,t:T()};if(Qo&&!m.q){const obcy=z<1&&rada('obcy',R_OBCY);if(obcy)m.q=obcy;else{m.q=rada('nie'+co,R_NIE[co]);if(m.q)m.po=co}}}
      else{delete proby[co];if(co!=='bien'){g.za=1;g.n2=(g.n2||0)+1}}}
    if(!m.q)delete m.q;
    if(co==='busca'&&(m.ok||m.po)){const p=znajdz(B);if(p)m.pal={x:z2(p.x),z:z2(p.z)};else{m.ok=0;m.pw='palo';delete m.po;delete m.q;const l=Qo&&rada('palo',R_POWOD.palo);if(l)m.q=l}}
    zapisz();zrob('ord',m);return true}
  /* jak daleko od środka spojrzenia; 1 = brzeg tego, na co się patrzy */
  const _d=V(),_c=V();function wzrok(x,y,z,r){kam.getWorldDirection(_d);_c.set(x,y,z).sub(kam.position);const d=_c.length();return _c.angleTo(_d)/(.13+atan2(r,max(.4,d)))}
  const ludzik=()=>{let n=9;for(const id in LUDZIE){const q=npc[id];if(q&&q.jest&&!q.iz&&!q.wDomu&&odl(q,ja)<14)n=min(n,wzrok(q.x,(q.y||0)+(q.h||1.4)*.68,q.z,.42))}return n};
  const WOLA=/socorro|auxilio|ayuda|fuego|ladr[oó]n/i,CZESC=/^¡?(hola|buenos d[ií]as|buenas( tardes| noches)?|eh)[!. ]*$/i;
  /* → true: to było do psa */
  function slysz(t,glos='zwykle'){const B=cialo();if(!B||P.intro<2||wewn()||!B.kot.g.visible||WOLA.test(t))return false;const d=hypot(B.x-ja.x,B.z-ja.z,(B.y-ja.y)*1.5),zas=SLYCHAC[glos]||10,w=wzrok(B.x,B.y+.35,B.z,.38);let r=rozkaz(t);
    if(!r){/* patrzy się psu w oczy i mówi coś, czego nie zna */if(d>5||w>.8||w>ludzik()*.7)return false;r={imie:false,co:null,jak:'',sam:CZESC.test(t.trim())}}
    else if(!r.imie){const l=ludzik();if(!(w<1&&w<l||(d<2.6||T()-ost<14&&d<zas)&&w<3.2&&l>1.1)||d>zas)return false}
    else if(!r.co&&!r.sam){/* zdanie, w którym pada jego imię, jest zwykle o nim, a nie do niego */if(/[¿?]/.test(t)||d>6||w>1||w>ludzik()*.8)return false}
    if(d>zas*1.15){if(d>70)return false;doSiebie(DALEKO);return true}
    return wydaj(r)}
  /* polecenie dla psa powiedziane w środku rozmowy z kimś: kartka się zamyka, a pies słucha */
  function wRozmowie(t){const B=cialo(),r=rozkaz((Array.isArray(t)?t[0]:t)||'');if(!B||!r?.imie||!r.co||wewn()||odl(B,ja)>9)return false;zamknij();return wydaj(r)}
  function regula(od,d){if(!MOZE.has(d.co)||d.co==='palo'&&![d.x,d.z].every(Number.isFinite))return false;const n=(x,a,b,z)=>Number.isFinite(x)?min(b,max(a,x)):z,o={co:d.co,od,ok:d.ok?1:0,rd:n(d.rd,.1,5,.6),tr:n(d.tr,1,90,8),x:n(d.x,-999,999,0),z:n(d.z,-999,999,0),k:n(d.k,-99,99,0)};
    if(['misa','spi','klasa','palo'].includes(d.pw))o.pw=d.pw;if(ORDENES[d.po])o.po=d.po;if(Array.isArray(d.q))o.q=d.q.slice(0,2).map(x=>String(x).slice(0,140));if(d.pal&&[d.pal.x,d.pal.z].every(Number.isFinite))o.pal={x:d.pal.x,z:d.pal.z};if(o.co==='busca'&&o.ok&&!o.pal)return false;pokazZa=max(pokazZa,60);powiedz('*',{ord:o});return false}
  /* Quique sam pokazuje polecenie komuś, kto stoi blisko; wybiera gospodarz */
  function pokaz(dt){if(gosc())return;pokazZa-=dt;if(pokazZa>0)return;pokazZa=4;const B=cialo(),q=Q(),h=S().h;if(!B||!q||B.od||B.cel||B.v>.1||(q.v_||0)>.15||q.siad||q.zaj||h<7.5||h>20.2||!obokQ(B)||odl(q,B)>3.5||!obecni().some(o=>{const x=o===nr()?ja:osoby[o];return x&&odl(x,B)<7}))return;
    const l=Object.keys(POKAZ),co=l[(S().dz+pokazN++)%l.length];pokazZa=230+L()*160;powiedz('*',{ord:{co,od:'quique',ok:1,rd:.7,tr:co==='ven'?3:8,x:z2(B.x),z:z2(B.z),k:z2(B.k),q:POKAZ[co],br:1}})}
  function wiesc(d){const B=cialo();if(!B)return;przyjmij(d);/* kto stoi obok i słyszy Quique, ten poznaje słowo */const co=d.br?d.co:d.po,s=ORDENES[co];if(s&&d.q&&odl(ja,B)<10&&!wewn()&&P.intro>1)poznaj(s.sl[0],s.sl[1],s.zd,true)}
  /* ---------- dymki przy głowie psa: gdy gra nie słucha, wystarczy go dotknąć; przytrzymany pokazuje je zawsze ---------- */
  function rob(){if(D)return;D=stworzDymki(grupa2D());const d=el('div','sr');d.setAttribute('aria-hidden','true');ul=el('ul');d.append(ul);document.body.append(d);schowajD=()=>{widac=0;ul.hidden=true;D.schowaj()};ul.hidden=true}
  function dymki(){const B=cialo();if(!B||ja.jask||wewn()||odl(B,ja)>8)return false;rob();const st=trzyma(),co=st?B.od.d.co:'',l=['ven',...(co==='sienta'?[]:['sienta']),...(co==='quieto'?[]:['quieto']),...(co==='tumba'?[]:['tumba']),'pata',st?'vete':'busca',...(G().za?['bien']:[])].slice(0,7);
    ul.replaceChildren(...l.map(c=>{const b=el('button'),es=ORDENES[c].es,t=temat(es);b.type='button';b.tabIndex=-1;b.dataset.tem=t.t;b.dataset.tpl=t.pl;b.dataset.es=es;b.onclick=()=>{schowajD();DZ.wez();wydaj({imie:false,co:c,jak:''})};const li=el('li');li.append(b);return li}));D.ustaw(ul);ul.hidden=false;widac=11;return true}
  return{slysz,wRozmowie,regula,wiesc,rzut,
    /* pies dotknięty: głaszcze się go jak dotąd, a gdy nikt nie słucha, pokazują się też słowa */
    dotkniety(){if(!slucha())dymki()},dlugo:k=>k==='b0'&&dymki(),
    traf:pr=>widac>0&&D?D.traf(pr)?.o||null:null,
    uloz(kam,f,vw,vh,dol,dt,t,jas){if(!D||!widac)return;const B=cialo();widac-=dt;if(widac<=0||otwarte()||ja.jask||wewn()||odl(B,ja)>9)return schowajD();kam.updateMatrixWorld();B.kot.k[4].getWorldPosition(_p);D.tyk(kam,{x:_p.x,y:_p.y+.03,z:_p.z,r:.20},f,vw,vh,dol,dt,t,jas)},
    oferty(daje,patrzy,of,wn){if(wn||pal?.m!=='zie'||odl(pal,ja)>2.8)return;const s=patrzy(pal.x,pal.y+.05,pal.z,2.6,.3,[.22,.10,.22]);patrzy.p=[pal.x,pal.y+.25,pal.z];daje(s,()=>of('el palo','patyk, kij','Lánzalo',rzut))},
    cele:()=>pal?.m==='zie'?[{es:'el palo',pl:'patyk, kij',p:V(pal.x,pal.y+.03,pal.z),r:.18,dal:10,zyje:1}]:[],
    /* obcy szum w słuchu, gdy patrzy się psu w oczy: ktoś mówi w innym języku */obce(){const B=cialo();if(!B||B.od||P.intro<2||wewn()||T()-ost<6)return;if(hypot(B.x-ja.x,B.z-ja.z)<4&&wzrok(B.x,B.y+.35,B.z,.38)<.8&&ludzik()>1.2)wydaj({imie:false,co:null,jak:'',sam:false})},
    tyk(dt){palTyk(min(.1,dt));pokaz(dt)},stan:()=>{const B=cialo();return{od:B?.od?.t==='orden'?{co:B.od.d.co,f:B.od.f,ok:B.od.d.ok,pw:B.od.d.pw,kto:B.od.d.od,q:B.od.d.q?.[0],po:B.od.d.po}:null,prz:z2(B?.prz||0),pal:pal&&{...pal},zn:zn(),d:D?.stan(),widac}},pokazTeraz(){pokazZa=0},dymki}}
