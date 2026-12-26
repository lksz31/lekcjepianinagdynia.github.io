/* Słowa, których nie widać na zdjęciu.
   Zdjęcie zdania: Inés podaje zdanie, a kadr ma pokazać dokładnie to, co ono mówi.
   Prawdziwy napis: na tabliczce zostaje tylko zdanie, które zgadza się ze światem. Kiedy świat się zmieni, napis spływa.
   Dzięki temu widać różnicę między «es» i «está», «ya» i «todavía», a nikt nie musi jej tłumaczyć. */
import * as X from './silnik.js';
import * as W from './swiat.js';
import {ZAJECIA} from './zajecia.js';
import {Pismo,kapnij} from './pismo.js';
import {PIEKARNIA,POCZTA,SZKOLA} from './questy-dane.js';
const {THREE,V,w,macierz,daj,klocek,MOST}=X;
const JASNE=['#f2efe4','#f7f3da','#e8eef0'],PORA=h=>h<12?['por la mañana','rano']:h<15?['a mediodía','w południe']:h<18?['por la tarde','po południu']:['al final de la tarde','pod wieczór'];
const obrot=(kat,ry=0)=>kat+Math.PI+ry;
/* opt: [zdanie, po polsku, kiedy jest prawdą, słowo do zapamiętania, odpowiedź mieszkańca] */
const robocze=(npc,id)=>!!npc[id]?.zaj;
export const TABLICZKI={
 pan:{kto:'paco',g:()=>[...PIEKARNIA(-.40,4.55),obrot(.68,.1)],opt:[
  ['El pan está caliente.','Chleb jest (teraz) gorący.',s=>s.h>=7.5&&s.h<12.5,['caliente','gorący'],['¿Caliente? Sí. ¡Y todavía se lee!','Gorący? Tak. I dalej da się to przeczytać!']],
  ['El pan está frío.','Chleb jest (teraz) zimny.',s=>s.h>=12.5||s.h<7.5,['frío','zimny'],['Frío, sí. Pero bueno también.','Zimny, owszem. Ale też dobry.']],
  ['El pan es caliente.','Chleb jest gorący (z natury).',()=>0,null,['No siempre. Por la tarde ya no.','Nie zawsze. Po południu już nie.']],
  ['El pan está cansado.','Chleb jest zmęczony.',()=>0,null,['¿Cansado, el pan? El cansado soy yo.','Zmęczony chleb? To ja jestem zmęczony.']]]},
 pozo:{kto:null,g:()=>[-24.25,68.5,Math.atan2(1,.35)],opt:[
  ['El pozo es profundo.','Studnia jest głęboka.',()=>1,['profundo','głęboki']],
  ['El pozo está profundo.','Studnia jest (teraz) głęboka.',()=>0],
  ['El pozo está seco.','Studnia jest wyschnięta.',()=>0,['seco','suchy']],
  ['El pozo tiene sueño.','Studni chce się spać.',()=>0]]},
 puente:{kto:null,g:()=>[MOST.a-2.1,MOST.z-2.2,-Math.PI/2-.3],opt:[
  ['El puente es estrecho.','Most jest wąski.',()=>1,['estrecho','wąski']],
  ['El puente es ancho.','Most jest szeroki.',()=>0,['ancho','szeroki']],
  ['El puente está cerrado.','Most jest zamknięty.',()=>0,['cerrado','zamknięty']],
  ['El puente está estrecho.','Most jest (teraz) wąski.',()=>0]]},
 casa:{kto:'duende',g:()=>{const k=-1.3,R=18.4,c=Math.cos(k+Math.PI),s=Math.sin(k+Math.PI);return[Math.sin(k)*R+1.55*c+4.95*s,Math.cos(k)*R-1.55*s+4.95*c,obrot(k,.1)]},opt:[
  ['La casa está vacía.','Dom jest pusty.',()=>1,['vacío','pusty'],['Vacía, sí. Pero no siempre estuvo vacía.','Pusty, tak. Ale nie zawsze taki był.']],
  ['La casa es vacía.','Dom jest pusty (z natury).',()=>0,null,['Ninguna casa es así. Las casas se quedan así.','Żaden dom taki nie jest. Domy takie się stają.']],
  ['La casa está llena.','Dom jest pełny.',()=>0,['lleno','pełny']],
  ['En la casa ya vive alguien.','W tym domu ktoś już mieszka.',()=>0]]},
 puesto:{kto:'kram',g:()=>[-3.20,9.92,2.35]/* obok otwartej walizki Loli (linterna.js), nie przed nią */,opt:[
  ['El puesto está abierto.','Stragan jest otwarty.',s=>robocze(s.npc,'kram'),['abierto','otwarty'],['Abierto. ¡Pasen y miren!','Otwarty. Proszę podejść i popatrzeć!']],
  ['El puesto está cerrado.','Stragan jest zamknięty.',s=>!robocze(s.npc,'kram'),['cerrado','zamknięty'],['Cerrado. Hasta las conejas descansan.','Zamknięty. Nawet zajęczyce odpoczywają.']],
  ['El puesto es abierto.','Stragan jest otwarty (z natury).',()=>0,null,['¿Es? No, hija, no. Está o no está.','Z natury? O nie. Albo jest teraz, albo nie.']],
  ['El puesto está en el mar.','Stragan jest na morzu.',()=>0]]},
 clase:{kto:'luis',g:()=>[...SZKOLA(-2.35,4.95),obrot(-.68,-.2)],opt:[
  ['Ahora hay clase.','Teraz jest lekcja.',s=>robocze(s.npc,'luis'),['ahora','teraz'],['Ahora, sí. Silencio, por favor.','Teraz, tak. Proszę o ciszę.']],
  ['Ahora no hay clase.','Teraz nie ma lekcji.',s=>!robocze(s.npc,'luis'),['ahora','teraz'],['Ahora no. Pero vuelvo enseguida.','Teraz nie. Ale zaraz wracam.']],
  ['Todavía es de día.','Jeszcze jest dzień.',s=>s.h>=7&&s.h<20.5,['todavía','jeszcze, wciąż'],['Todavía. Qué palabra tan paciente.','Jeszcze. Jakie cierpliwe słowo.']],
  ['Ya es de noche.','Już jest noc.',s=>s.h>=20.5||s.h<7,['ya','już'],['Ya. Y tú aún despierto, como yo.','Już. A ty jeszcze nie śpisz, tak jak ja.']]]},
 silla:{kto:'pedro',g:()=>{const c=Math.cos(-2.35),s=Math.sin(-2.35),a=-1.95,b=5.1;return[31+a*c+b*s,24-a*s+b*c,-2.35+.25]},opt:[
  ['La silla está rota.','Krzesło jest zepsute.',()=>1,['roto','zepsuty, złamany'],['Rota. Por ahora.','Zepsute. Na razie.']],
  ['La silla es rota.','Krzesło jest zepsute (z natury).',()=>0,null,['Nadie es roto para siempre. Se está roto, y se arregla.','Nikt nie jest zepsuty na zawsze. Coś się psuje i da się to naprawić.']],
  ['La silla ya está lista.','Krzesło jest już gotowe.',()=>0,['listo','gotowy']],
  ['La silla canta muy bien.','Krzesło pięknie śpiewa.',()=>0]]},
 agua:{kto:'mar',g:()=>[73.92,-65.3,Math.PI/2+.5,X.MORZE+1.14],opt:[
  ['El agua del mar es salada.','Woda morska jest słona.',()=>1,['salado','słony'],['Salada. Y hoy, además, tranquila.','Słona. A dziś także spokojna.']],
  ['El agua del mar está salada.','Woda morska jest (teraz) słona.',()=>0,null,['¿Hoy? Lo es siempre.','Dzisiaj? Zawsze taka jest.']],
  ['El agua del mar es dulce.','Woda morska jest słodka.',()=>0,['dulce','słodki']],
  ['El agua del mar está dormida.','Woda morska śpi.',()=>0]]},
 coche:{kto:null,g:()=>[MOST.b+6.2,MOST.z+7.2,2.6],opt:[
  ['El coche está averiado.','Samochód jest zepsuty.',()=>1,['averiado','zepsuty (o maszynie)']],
  ['El coche es averiado.','Samochód jest zepsuty (z natury).',()=>0],
  ['El coche es nuevo.','Samochód jest nowy.',()=>0,['nuevo','nowy']],
  ['El coche todavía funciona.','Samochód jeszcze działa.',()=>0]]}};
export const SLOWA_TABLICZEK=()=>Object.values(TABLICZKI).flatMap(t=>t.opt.map(o=>o[3]).filter(Boolean));

export function stworzZdania({przestan,P,S,ja,npc,LUDZIE,zycie,el,esT,gzik,arkusz,mikrofon,mow,rzuca,lubGo,dostan,poznaj,zapisz,zrob,rozglos,gosc,DZ,$,tasuj}){
  /* ---------- prawdziwy napis ---------- */
  const T={},swiat=()=>({h:S().h,dz:S().dz,npc});let zegar=0;
  function postaw(){for(const id in TABLICZKI){const [x,z,k,y0]=TABLICZKI[id].g(),y=y0??W.ziemia(x,z),c=document.createElement('canvas');c.width=512;c.height=300;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
      const g=X.grupa(()=>{for(const q of [-1,1]){w(macierz(q*.29,0,.10,0,-.20),()=>daj('drewno',klocek(.035,.86,.03),0,.43,0,0,0,0,0x8a6440));w(macierz(q*.24,0,-.26,0,.24),()=>daj('drewno',klocek(.03,.82,.025),0,.41,0,0,0,0,0x7a5636))}
        w(macierz(0,.60,-.022,0,-.20),()=>{daj('drewno',klocek(.66,.42,.025),0,0,.012,0,0,0,0x8a6440);daj('kolor',klocek(.60,.36,.01),0,0,.024,0,0,0,0x2a332e);daj('drewno',klocek(.50,.018,.05),0,-.215,.04,0,0,0,0x94714c);daj('kolor',X.walec(.008,.008,.06,7).rotateZ(Math.PI/2),.10,-.198,.045,.3,0,0,0xf4f2ea)})});
      const m=new THREE.Mesh(new THREE.PlaneGeometry(.60,.36),new THREE.MeshStandardMaterial({map:t,roughness:.9}));m.applyMatrix4(macierz(0,.60,-.022,0,-.20).multiply(macierz(0,0,.0305)));m.receiveShadow=true;g.add(m);g.position.set(x,y,z);g.rotation.y=k;g.updateMatrixWorld(true);X.scena.add(g);
      const p=new Pismo(c,t,(q,A,B)=>{q.fillStyle='#26302b';q.fillRect(0,0,A,B);q.globalAlpha=.10;q.strokeStyle='#dfe8e2';q.lineWidth=26;for(let i=0;i<4;i++){q.beginPath();q.moveTo(-20,40+i*78);q.quadraticCurveTo(A*.5,10+i*78+(i%2)*50,A+20,52+i*70);q.stroke()}q.globalAlpha=1},{kol:JASNE[0],mg:30,kap:u=>kapnij(V((u-.5)*.6,.40,.10).applyMatrix4(g.matrixWorld),y+.01)});
      T[id]={g,p,x,y,z,k,n:-1};const b=X.przeszkody;b.push({x,z,r:.26})}}
  const lam=t=>{const a=t.split(' '),n=Math.ceil(a.length/2);return a.length<4?t:a.slice(0,n).join(' ')+'\n'+a.slice(n).join(' ')};
  /* napis na tabliczce i to, co z nim robi świat */
  function pokaz(id,n,od){const t=T[id],o=TABLICZKI[id].opt[n];if(!t||!o)return;t.n=n;t.p.pisz(lam(o[0]),{reka:1,kol:JASNE[0],czas:1.6},()=>{if(t.n!==n)return;if(o[2](swiat()))return;t.n=-1;setTimeout(()=>t.p.splyn(),700)});DZ.kreda?.();const k=TABLICZKI[id].kto,q=k&&npc[k];if(od&&o[4]&&q&&q.jest&&Math.hypot(q.x-t.x,q.z-t.z)<13)setTimeout(()=>rzuca(k,o[4][0],o[4][1]),4200)}
  function ustaw(){if(!Object.keys(T).length)postaw();const s=S().napisy||{};for(const id in T){const t=T[id],n=s[id];if(n===undefined){if(t.n>=0&&t.p.stan==='jest'){t.n=-1;t.p.splyn()}}else if(t.n!==n&&t.p.stan!=='pisze'){t.n=n;t.p.ustaw(lam(TABLICZKI[id].opt[n][0]),{reka:1,kol:JASNE[0]})}}}
  function tabliczka(id){const d=el('div','deska'),h=el('h2','maly','¿Qué escribes?');h.lang='es';const u=el('ul','odp');for(const n of tasuj([0,1,2,3])){const o=TABLICZKI[id].opt[n],li=el('li'),b=gzik('Escribir',()=>{$('arkusz').hidden=true;wpisz(id,n)},'decir',o[0]);li.append(esT(o[0]),b);u.append(li)}d.append(h,u,mikrofon(),gzik('Ahora no',()=>{$('arkusz').hidden=true}));arkusz(d)}
  function wpisz(id,n){const o=TABLICZKI[id].opt[n],k=TABLICZKI[id].kto;pokaz(id,n,1);const tak=!!o[2](swiat());zrob('napis',{id,n});if(o[3])poznaj(o[3][0],o[3][1],null,true);if(!tak)return;(P.zd??={})[o[3]?.[0]||o[0]]=[o[0],o[1]];if(!(P.tabl??={})[id+n]){P.tabl[id+n]=1;setTimeout(()=>{DZ.slowo();dostan({monety:3},true);if(k)lubGo(k,1)},1900)}zapisz()}
  /* reguła gospodarza: zapisuje się tylko prawda */
  function regula(kto,d){const o=TABLICZKI[d.id]?.opt[d.n|0],s=S();if(!o)return;s.napisy??={};if(o[2](swiat()))s.napisy[d.id]=d.n|0;else delete s.napisy[d.id]}
  function tyk(dt){zegar+=dt;if(zegar<2||gosc())return;zegar=0;const s=S();let z=0;for(const id in s.napisy||{}){const o=TABLICZKI[id]?.opt[s.napisy[id]];if(!o||!o[2](swiat())){delete s.napisy[id];z=1}}if(z)rozglos()}

  /* ---------- zdjęcie zdania ---------- */
  function wybor(){const s=S(),l=[],by=new Set();for(let h=s.h+.35;h<20.5;h+=.5)for(const id in ZAJECIA){if(id==='ines')continue;const p=zycie()?.plan(id,h,s.dz);if(!p?.zaj)continue;const z=p.zaj;if(by.has(z.zd[0])||P.poczt?.some(q=>q.zd[0]===z.zd[0]))continue;by.add(z.zd[0]);l.push({z,h,id})}
    const nowe=l.filter(q=>!P.slowa[q.z.v[0]]);return tasuj(nowe.length?nowe:l)[0]||null}
  const cudz=t=>t.replace(/\.$/,'');
  function zlec(){const w0=wybor();if(!w0)return mow('ines','Hoy ya es tarde. Vuelve mañana y te busco una frase.','Dziś już późno. Przyjdź jutro, znajdę ci jakieś zdanie.');P.enc={v:w0.z.v,zd:w0.z.zd,h:w0.h,id:w0.id,dz:S().dz};zapisz();
    mow('ines',`Busco una foto para una postal. Escucha: «${cudz(w0.z.zd[0])}». Solo eso, nada más.`,`Szukam zdjęcia na pocztówkę. Posłuchaj: „${cudz(w0.z.zd[1])}”. Tylko to, nic więcej.`,[{es:'¿Cuándo puedo verlo?',pl:'Kiedy mogę to zobaczyć?',f:kiedy},{es:'Voy a buscarla.',pl:'Idę szukać.',f:()=>{}},{es:'La postal tiene hambre.',pl:'Pocztówka jest głodna.',f:()=>mow('ines','¿Hambre? Las postales solo comen sellos.','Głodna? Pocztówki jedzą tylko znaczki.')}])}
  function kiedy(){const [a,b]=PORA(P.enc.h);mow('ines',P.enc.dz===S().dz?`Hoy, ${a}. Pero la gente cambia de idea. Mira bien.`:`Casi todos los días, ${a}. Mira bien.`,P.enc.dz===S().dz?`Dziś, ${b}. Ale ludzie zmieniają zdanie. Przyjrzyj się dobrze.`:`Prawie codziennie, ${b}. Przyjrzyj się dobrze.`)}
  /* kadr pasuje, gdy widać na nim dokładnie tę czynność */
  function zdjecie(l,c){const e=P.enc;if(!e||e.f||!l.some(q=>q.c.zd&&q.c.zd[0]===e.zd[0]))return false;const m=document.createElement('canvas');m.width=300;m.height=216;m.getContext('2d').drawImage(c,0,0,300,216);e.f=m.toDataURL('image/jpeg',.72);zapisz();return true}
  function oddaj(){const e=P.enc,imie=LUDZIE[e.id].i,inni=Object.keys(ZAJECIA).filter(i=>i!==e.id&&i!=='ines'),kto=LUDZIE[inni[(e.h*7|0)%inni.length]].i,dobre=e.zd[0],osoba=dobre.replace(imie,kto),ser=dobre.replace(/ está /,' es ');
    const goly=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),pien=goly(e.v[0]).split(' ')[0].replace(/(ar|er|ir)(se)?$/,'').slice(0,5),imiona=Object.values(LUDZIE).map(l=>l.i).filter(x=>x!==imie);
    /* własne zdanie też jest dobre, byle mówiło, kto i co robi */const pom={quiz:1,podp:[[imie,imie],[e.v[0],e.v[1]]],probuj:(t,k)=>{if(!k)return false;for(const x of t){const s=' '+goly(x).replace(/[^a-z ]/g,'')+' ';if(!s.includes(' '+pien)||/ es /.test(s))continue;const inny=imiona.find(i=>s.includes(' '+goly(i)+' '));przestan?.();if(inny)zle(`¿${inny}? No lo veo en la foto. Mira otra vez.`,`${inny}? Nie widzę tu tej osoby. Spójrz jeszcze raz.`)();else gotowe();return true}return false}},zle=(es,pl)=>()=>mow('ines',es,pl,odp(),pom),odp=()=>tasuj([{es:dobre,tem:[imie+' está',imie+' właśnie…',''],pl:e.zd[1],f:gotowe},{es:osoba,tem:[kto+' está',kto+' właśnie…',''],pl:e.zd[1].replace(LUDZIE[e.id].i,kto),f:zle(`¿${kto}? No lo veo en la foto. Mira otra vez.`,`${kto}? Nie widzę tu tej osoby. Spójrz jeszcze raz.`)},...(ser!==dobre?[{es:ser,tem:[imie+' es',imie+' jest (jaki, jaka)',''],pl:'(tak się nie mówi: tu potrzebne jest «está»)',f:zle('¿«Es»? ¿O «está»? Lo hace ahora mismo.','„Es” czy „está”? Przecież to się dzieje właśnie teraz.')}]:[])]);
    mow('ines','A ver esa foto… ¿Qué pasa aquí? Dímelo tú, que yo lo escribo.','Pokaż no to zdjęcie… Co się tu dzieje? Powiedz, a ja zapiszę.',odp(),pom)}
  function gotowe(){const e=P.enc;P.enc=null;P.poczt=[...(P.poczt||[]),{f:e.f,zd:e.zd,v:e.v}].slice(-6);poznaj(e.v[0],e.v[1],null,true);(P.zd??={})[e.v[0]]=e.zd;zapisz();lubGo('ines',1);dostan({monety:8});wieszaj();mow('ines','¡Exacto! La cuelgo en el tablón, que la vea todo el pueblo.','Właśnie tak! Wieszam na tablicy, niech cała wieś zobaczy.')}
  function opcje(id){if(id!=='ines')return[];const e=P.enc;return e?e.f?[{es:'Tengo tu foto.',pl:'Mam Twoje zdjęcie.',f:oddaj}]:[{es:'¿Cómo era la frase?',pl:'Jak brzmiało to zdanie?',f:()=>mow('ines',`«${cudz(e.zd[0])}». Con esas palabras.`,`„${cudz(e.zd[1])}”. Dokładnie tymi słowami.`,[{es:'¿Cuándo puedo verlo?',pl:'Kiedy mogę to zobaczyć?',f:kiedy},{es:'Ya me acuerdo.',pl:'Już pamiętam.',f:()=>{}}])}]:[{es:'¿Necesitas alguna foto?',pl:'Potrzebujesz jakiegoś zdjęcia?',f:zlec}]}
  /* tablica korkowa przy poczcie: ostatnie pocztówki tej osoby */
  let tab=null;function wieszaj(){if(!tab){const [x,z]=POCZTA(-3.46,3.075);tab=new THREE.Group();tab.add(X.grupa(()=>{daj('drewno',klocek(.84,1.16,.03,.9),0,0,0,0,0,0,0x8a6440);daj('kolor',klocek(.75,1.07,.012),0,0,.018,0,0,0,0xb98a5a)}));tab.position.set(x,W.ziemia(x,z)+1.62,z);tab.rotation.y=obrot(1.92);tab.k=new THREE.Group();tab.add(tab.k);X.scena.add(tab)}
    tab.k.clear();(P.poczt||[]).forEach((q,i)=>{const im=new Image();im.onload=()=>{const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;const g=new THREE.Group(),r=(i*37%11-5)*.012;const tlo=new THREE.Mesh(new THREE.PlaneGeometry(.33,.28),new THREE.MeshStandardMaterial({color:0xfaf6ea,roughness:.8})),z=new THREE.Mesh(new THREE.PlaneGeometry(.30,.216),new THREE.MeshStandardMaterial({map:t,roughness:.6})),p=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),new THREE.MeshStandardMaterial({color:[0xc8301c,0x2f6a9a,0xe0a020][i%3],roughness:.4}));z.position.set(0,.022,.002);p.position.set(0,.125,.008);g.add(tlo,z,p);g.position.set(-.18+(i%2)*.36,.35-(i/2|0)*.35,.028+i*.0005);g.rotation.z=r;tab.k.add(g)};im.src=q.f})}
  function oferty(daje,patrzy,of,wn){if(wn)return;for(const id in T){const t=T[id];if(Math.hypot(t.x-ja.x,t.z-ja.z)>5||Math.abs(t.y-ja.y)>2)continue;const w1=patrzy(t.x,t.y+.6,t.z,3.4,.5,[.35,.3,.5]);patrzy.p=[t.x,t.y+1.34,t.z];daje(w1,()=>of('la pizarra','tablica','Escribe',()=>tabliczka(id)))}}
  return{ustaw(){ustaw();wieszaj()},zastosuj:ustaw,oferty,opcje,zdjecie,regula,tyk,tabliczka,wpisz,wybor,zlec,T,
    zadanie:()=>P.enc?[P.enc.f?'Lleva la foto a Inés:':'Inés busca esta foto:',P.enc.zd[0]]:null}}
