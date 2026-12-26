/* Schowane książki. Tamtej nocy pismo spłynęło wszędzie, gdzie ktoś na nie patrzył; zostało tylko to, co było schowane przed
   wzrokiem. Kto szpera, znajduje książkę z trudniejszymi słowami. Druk zostaje na stronie, a słowo do zapamiętania ktoś kiedyś zakreślił
   ołówkiem: powiedziane na głos jest już poznane. */
import {PRZEPISY,brudOkladki} from './brud.js';
import * as X from './silnik.js';
import {SCHOWKI} from './obejscia.js';import {POLKA} from './swiat.js';

const {THREE,V}=X;
/* Od OP 25.12: na mapie nie ma już tych książek, zostają tylko książki z historią (ksiega.js). Kto znalazł którąś wcześniej, ma ją nadal na półce u cioci. */
const NA_MAPIE=false;
/* s – strony: [zdanie z *słowem*, słowo, po polsku, objaśnienie po hiszpańsku, zdanie po polsku] */
export const KSIAZKI={
 paco:{t:['El pan que no tenía prisa','Chleb, któremu się nie spieszyło'],k:0x9a5a2e,d:['Para Paco. Tu madre.','Dla Paca. Mama.'],co:['el saco','worek','Mete la pata en la harina'],s:[
  ['La panadera mezcló harina, agua y una pizca de *levadura*.','la levadura','drożdże','Algo vivo y muy pequeño que hace crecer el pan.','Piekarka zmieszała mąkę, wodę i szczyptę drożdży.'],
  ['Tapó la masa con un paño y la dejó *reposar* toda la noche.','reposar','odpoczywać, leżakować','Quedarse quieto para descansar.','Przykryła ciasto ściereczką i zostawiła na noc, żeby odpoczęło.'],
  ['La *corteza* salió dorada y crujía como las hojas secas.','la corteza','skórka (chleba), kora','La parte dura de fuera, en el pan y en los árboles.','Skórka wyszła złocista i chrupała jak suche liście.'],
  ['Nadie habló hasta la última *miga*.','la miga','okruszek, miękisz','Un trocito muy pequeño de pan.','Nikt się nie odezwał aż do ostatniego okruszka.']],
  o:['¡El libro de mi madre! Lo escondí en la harina y olvidé dónde. Quédatelo y léemelo los domingos.','Książka mojej mamy! Schowałem ją w mące i zapomniałem gdzie. Zatrzymaj ją i czytaj mi w niedziele.']},
 pedro:{t:['El carpintero paciente','Cierpliwy stolarz'],k:0x4a5a3a,d:['Pedro, aprendiz.','Pedro, uczeń stolarza.'],co:['la leña','drewno na opał','Mira detrás de los troncos'],s:[
  ['Antes de cortar, el viejo carpintero medía dos veces y *suspiraba* una.','suspirar','wzdychać','Soltar aire despacio, por pena o por alivio.','Przed cięciem stary stolarz mierzył dwa razy i raz wzdychał.'],
  ['*Lijaba* la madera hasta que parecía agua.','lijar','szlifować papierem ściernym','Frotar la madera para dejarla suave.','Szlifował drewno, aż wyglądało jak woda.'],
  ['Una silla *coja* también cuenta una historia.','cojo','kulawy, chwiejny','Que tiene una pata más corta que las otras.','Kulawe krzesło też opowiada jakąś historię.'],
  ['Y nunca tiraba las *astillas*: con ellas encendía el fuego.','la astilla','drzazga, szczapa','Un trozo fino de madera.','I nigdy nie wyrzucał szczap: rozpalał nimi ogień.']],
  o:['Mi primer libro del oficio. Lo leía cuando nadie miraba. ¿Una silla coja? Yo hice una.','Moja pierwsza książka o tym fachu. Czytałem ją, kiedy nikt nie patrzył. Kulawe krzesło? Sam takie zrobiłem.']},
 rosa:{t:['Remedios de la abuela','Domowe sposoby babci'],k:0x7a3a5a,d:['Rosa, no lo pierdas otra vez.','Roso, nie zgub go znowu.'],co:['la cama','łóżko','Mira debajo de la cama'],s:[
  ['Para la *tos*, miel, limón y silencio.','la tos','kaszel','El ruido que hace una garganta enferma.','Na kaszel: miód, cytryna i cisza.'],
  ['Para el *mareo*, mira al horizonte y respira.','el mareo','zawroty głowy, choroba morska','Cuando todo parece dar vueltas.','Na zawroty głowy: patrz na horyzont i oddychaj.'],
  ['Para un corazón roto no hay *jarabe*, pero ayuda el caldo.','el jarabe','syrop','Una medicina dulce que se bebe.','Na złamane serce nie ma syropu, ale pomaga rosół.'],
  ['Y para la *nostalgia*, una canción vieja con la ventana abierta.','la nostalgia','tęsknota, nostalgia','La pena dulce de recordar algo que ya pasó.','A na tęsknotę: stara piosenka przy otwartym oknie.']],
  o:['¡Debajo de la cama! Claro. Allí guardo lo que no quiero perder. Quédatelo, cariño.','Pod łóżkiem! No tak. Tam chowam to, czego nie chcę zgubić. Zatrzymaj ją, skarbie.']},
 mar:{t:['Cuaderno de mareas','Zeszyt pływów'],k:0x2a5a7a,d:['Marina, siete años.','Marina, siedem lat.'],co:['la nasa','kosz na homary','Mira dentro de la nasa'],s:[
  ['El mar respira dos veces al día: eso es la *marea*.','la marea','pływ, przypływ i odpływ','El agua que sube y baja en la costa.','Morze oddycha dwa razy na dobę: to właśnie pływ.'],
  ['Un barco *zarpa* y el puerto se queda más pequeño.','zarpar','odbijać od brzegu, wypływać','Salir del puerto en barco.','Statek wypływa, a port robi się mniejszy.'],
  ['Si *remas* con un solo brazo, das vueltas.','remar','wiosłować','Mover una barca con los remos.','Jeśli wiosłujesz jedną ręką, kręcisz się w kółko.'],
  ['En la *orilla*, el mar devuelve casi todo.','la orilla','brzeg','Donde termina el agua y empieza la tierra.','Na brzegu morze oddaje prawie wszystko.']],
  o:['Lo escribí a los siete años, con faltas y todo. En la nasa no entraba el sol. Ni nadie.','Napisałam to, kiedy miałam siedem lat, z błędami. Do kosza nie zaglądało słońce. Ani nikt inny.']},
 ines:{t:['Cartas sin prisa','Listy bez pośpiechu'],k:0xb08a1c,d:['A quien lo encuentre.','Dla osoby, która to znajdzie.'],co:['el buzón','skrzynka na listy','Mira detrás'],s:[
  ['Una carta sin *remite* es una pregunta.','el remite','adres nadawcy','El nombre de la persona que envía la carta.','List bez nadawcy jest pytaniem.'],
  ['El *destinatario* vivía tan lejos que la carta llegó en otra estación.','el destinatario','adresat','La persona que recibe la carta.','Adresat mieszkał tak daleko, że list doszedł o innej porze roku.'],
  ['La cartera no leía las cartas, pero *adivinaba* las penas por el peso.','adivinar','zgadywać','Saber algo sin que nadie te lo diga.','Listonoszka nie czytała listów, ale po wadze zgadywała smutki.'],
  ['La última carta estaba vacía, y aun así *conmovió* a todo el pueblo.','conmover','wzruszać','Tocar el corazón de alguien.','Ostatni list był pusty, a mimo to wzruszył całą wieś.']],
  o:['¿Detrás del buzón? Todas las cartas tardan. Esta, por fin, ha llegado: es para ti.','Za skrzynką? Każdy list trochę idzie. Ten wreszcie doszedł: jest do ciebie.']},
 luis:{t:['Lecciones de un búho','Lekcje pewnej sowy'],k:0x3a4a7a,d:['Maestro Luis, primer curso.','Nauczyciel Luis, pierwsza klasa.'],co:['la pizarra','tablica','Mira detrás'],s:[
  ['El búho no repetía la lección: la *susurraba*.','susurrar','szeptać','Hablar muy bajo, casi sin voz.','Sowa nie powtarzała lekcji, tylko ją szeptała.'],
  ['Si alguien se equivocaba, decía: «Qué error tan *valioso*».','valioso','cenny','Que vale mucho.','Kiedy ktoś się mylił, mówiła: „Jaki cenny błąd”.'],
  ['Un día confesó que también él *dudaba*.','dudar','wątpić, wahać się','No estar seguro de algo.','Pewnego dnia przyznała, że ona też ma wątpliwości.'],
  ['Desde entonces, la clase fue mucho más *atenta*.','atento','uważny','Que mira y escucha con cuidado.','Od tamtej pory klasa słuchała o wiele uważniej.']],
  o:['Detrás de la pizarra. Ningún alumno mira ahí. Tú sí. Qué error tan valioso, perderlo.','Za tablicą. Żaden uczeń tam nie zagląda. A ty tak. Jaki cenny błąd, że ją zgubiłem.']},
 luz:{t:['Sombras en la pared','Cienie na ścianie'],k:0x4a3066,d:['Luz, para las noches largas.','Luz, na długie noce.'],co:['las velas','świece','Mira debajo de la mesa'],s:[
  ['El mago encendió la *mecha* y pidió silencio.','la mecha','knot','El hilo de la vela, lo que se quema.','Magik zapalił knot i poprosił o ciszę.'],
  ['En la pared, su mano *se convirtió* en un lobo.','convertirse','zamieniać się (w coś)','Pasar a ser otra cosa.','Na ścianie jego dłoń zamieniła się w wilka.'],
  ['Los niños gritaron, pero el lobo era *inofensivo*.','inofensivo','niegroźny','Que no puede hacer daño.','Dzieci krzyknęły, ale wilk był niegroźny.'],
  ['La vela se apagó, y todos *echaron de menos* al lobo.','echar de menos','tęsknić','Estar triste porque alguien no está.','Świeca zgasła i wszyscy zatęsknili za wilkiem.']],
  o:['A oscuras se lee mejor, ¿verdad? La luz se lo come todo. Incluso mi nombre.','Po ciemku czyta się lepiej, prawda? Światło wszystko zjada. Nawet moje imię.']},
 ladron:{t:['Fábulas de un zorro honrado','Bajki uczciwego lisa'],k:0xb04a1e,d:['Propiedad del Zorro. ¡No tocar!','Własność Lisa. Nie dotykać!'],co:['el barril','beczka','Mira detrás del barril'],s:[
  ['Había una vez un zorro tan *astuto* que decía la verdad.','astuto','przebiegły','Que sabe engañar y no se deja engañar.','Był sobie raz lis tak przebiegły, że mówił prawdę.'],
  ['Como nadie le creía, nunca tuvo que *mentir*.','mentir','kłamać','No decir la verdad.','Nikt mu nie wierzył, więc nigdy nie musiał kłamać.'],
  ['Un día *devolvió* una gallina, y lo llamaron ladrón.','devolver','oddawać, zwracać','Dar una cosa a su dueño.','Pewnego dnia oddał kurę i nazwali go złodziejem.'],
  ['Moraleja: la *fama* corre más que el zorro.','la fama','sława, reputacja','Lo que la gente dice de ti.','Morał: reputacja biegnie szybciej niż lis.']],
  o:['¡Eh! Ponía «no tocar». Bueno, si ya lo has leído, somos cómplices.','Ej! Było napisane „nie dotykać”. No dobra, skoro już przeczytane, to jesteśmy wspólnikami.']},
 duende:{t:['El tambor que escuchaba','Bębenek, który słuchał'],k:0x5a5a60,d:['Del Duende, para el Duende.','Od Duendego dla Duendego.'],co:['la campana','dzwonnica','Mira junto a la puerta'],s:[
  ['El músico tocaba sin *partitura*, de memoria.','la partitura','nuty, partytura','El papel donde se escribe la música.','Muzyk grał bez nut, z pamięci.'],
  ['Primero siguió el *latido* de su propio corazón.','el latido','bicie serca','Cada golpe del corazón.','Najpierw podążał za biciem własnego serca.'],
  ['Luego, el público empezó a *aplaudir* al mismo ritmo.','aplaudir','klaskać','Dar palmas porque algo te gusta.','Potem publiczność zaczęła klaskać w tym samym rytmie.'],
  ['Al final, nadie sabía quién tocaba y quién *callaba*.','callar','milczeć','No decir nada.','W końcu nikt nie wiedział, kto gra, a kto milczy.']],
  o:['Pum, pum. Ese libro suena. ¿Lo has oído tú también?','Bum, bum. Ta książka gra. Też to słychać?']},
 maria:{t:['Quesos y estaciones','Sery i pory roku'],k:0xc8a860,d:['María. Receta de la casa.','María. Przepis domowy.'],co:['la lechera','kanka na mleko','Mira detrás'],s:[
  ['La leche recién *ordeñada* huele a hierba.','ordeñar','doić','Sacar la leche de una vaca o de una oveja.','Świeżo wydojone mleko pachnie trawą.'],
  ['Para hacer queso hay que *cuajar* la leche, y la paciencia.','cuajar','ścinać się, zsiadać','Pasar de líquido a sólido.','Żeby zrobić ser, trzeba ściąć mleko. I cierpliwość.'],
  ['En la *bodega*, los quesos envejecen mejor que las personas.','la bodega','piwnica (na wino, ser)','Un sitio fresco para guardar vino o queso.','W piwnicy sery starzeją się lepiej niż ludzie.'],
  ['El queso más *apestoso* siempre se acaba primero.','apestoso','śmierdzący','Que huele muy mal.','Najbardziej śmierdzący ser zawsze kończy się pierwszy.']],
  o:['La receta de mi casa. Me la sé con las manos, pero contigo suena mejor.','Mój domowy przepis. Znam go na pamięć w rękach, ale u ciebie brzmi ładniej.']},
 kram:{t:['El arte de regatear','Sztuka targowania się'],k:0xc83a2a,d:['Lola. Copia única, precio a convenir.','Lola. Jedyny egzemplarz, cena do uzgodnienia.'],co:['las sandías','arbuzy','Mira detrás de las sandías'],s:[
  ['Primero di que es caro; luego, *sonríe*.','sonreír','uśmiechać się','Reír sin ruido, solo con la boca.','Najpierw powiedz, że drogo, a potem się uśmiechnij.'],
  ['Nunca *regatees* con hambre.','regatear','targować się','Hablar para pagar menos.','Nigdy nie targuj się na głodniaka.'],
  ['Un buen trato deja a los dos un poco *satisfechos*.','satisfecho','zadowolony','Contento con el resultado.','Po dobrej umowie obie strony są trochę zadowolone.'],
  ['Y recuerda: lo *barato* sale caro.','barato','tani','Que cuesta poco dinero.','I pamiętaj: tanie wychodzi drogo.']],
  o:['¿Cuánto me das por él? Es broma. Bueno, medio en broma. Quédatelo.','Ile mi za nią dasz? Żartuję. No, pół żartem. Zatrzymaj ją.']},
 coche:{t:['Guía de caminos','Przewodnik po drogach'],k:0x4a7a6a,d:['Para leer cuando se acaba la carretera.','Do czytania tam, gdzie kończy się szosa.'],co:['el coche','samochód','Mira entre las flores'],s:[
  ['Todo *atajo* esconde una cuesta.','el atajo','skrót (drogi)','Un camino más corto.','Każdy skrót kryje jakieś podejście.'],
  ['Si el coche *se avería*, siéntate y mira el paisaje.','averiarse','psuć się (o maszynie)','Dejar de funcionar.','Jeśli auto się zepsuje, usiądź i popatrz na krajobraz.'],
  ['El mejor *equipaje* cabe en una mano.','el equipaje','bagaż','Las maletas y bolsas de un viaje.','Najlepszy bagaż mieści się w jednej ręce.'],
  ['Y cuando no haya carretera, *atrévete* a andar.','atreverse','odważyć się','Tener valor para hacer algo.','A kiedy zabraknie szosy, odważ się iść pieszo.']]},
 molino:{t:['Los nombres del viento','Imiona wiatru'],k:0x6a8aa8,d:['El molinero.','Młynarz.'],co:['la puerta','drzwi','Mira junto a la puerta'],s:[
  ['El viento del norte *despeja* el cielo y las ideas.','despejar','rozjaśniać, oczyszczać','Quitar las nubes, o lo que molesta.','Wiatr z północy oczyszcza niebo i myśli.'],
  ['El del sur trae polvo y gente *inquieta*.','inquieto','niespokojny','Que no puede estar tranquilo.','Ten z południa niesie kurz i niespokojnych ludzi.'],
  ['El del este *empuja* las puertas sin llamar.','empujar','pchać','Mover algo con fuerza hacia delante.','Ten ze wschodu pcha drzwi bez pukania.'],
  ['Y al del oeste nadie lo *nombra*, pero todos lo esperan.','nombrar','wymieniać z imienia','Decir el nombre de alguien o de algo.','A tego z zachodu nikt nie nazywa, ale wszyscy na niego czekają.']]}};
/* zdanie bez słowa, ze słowem i sama jego forma w zdaniu */
const cz=z=>{const [a,b,c]=z.split('*');return{pelne:a+b+c,forma:b,a,c}};
export const SLOWA_KSIAZEK=()=>Object.values(KSIAZKI).flatMap(k=>k.s.map(s=>[s[1],s[2]]));

/* ---------- książka jako rzecz: okładka, grzbiet i kartki ---------- */
const kartki=new THREE.MeshStandardMaterial({color:0xf0e4c4,roughness:.9});
/* zabrudzona okładka leżącej książki: ten sam przepis co w łapach, w małym rozmiarze */
const brudne=new Map(),brudna=(k,nr)=>{const i=k+'|'+nr;let m=brudne.get(i);if(!m){const c=document.createElement('canvas');c.width=128;c.height=180;const g=c.getContext('2d');g.fillStyle='#'+k.toString(16).padStart(6,'0');g.fillRect(0,0,128,180);brudOkladki(g,128,180,nr);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;brudne.set(i,m=new THREE.MeshStandardMaterial({map:t,roughness:.85}))}return m};
/* grzbiet z tytułem (życzenie OP): druk tym samym krojem co strony, u góry i u dołu linie introligatora. Czyta się go z góry na dół, więc na książce leżącej okładką do góry
   też jest prosty. lit: u góry zostaje miejsce na literę z ukrytego zdania */
const KROJ_G='"Ibarra Real Nova",Georgia,"Noto Serif",serif',tytuly=new Map(),jasnosc=k=>((k>>16&255)*.30+(k>>8&255)*.59+(k&255)*.11)/255;
const tytul=(k,t,lit)=>{const i=k+'|'+t+'|'+(lit?1:0);let m=tytuly.get(i);if(m)return m;const L=960,H=198,c=document.createElement('canvas');c.width=L;c.height=H;const g=c.getContext('2d'),tx=new THREE.CanvasTexture(c),ciemny=jasnosc(k)<.53,atr=ciemny?'#f6ead0':'#2a1c10';tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  const rysuj=()=>{let z=k%2147483647;const r=()=>(z=z*48271%2147483647)/2147483647;g.fillStyle='#'+k.toString(16).padStart(6,'0');g.fillRect(0,0,L,H);
    /* płótno i starte końce */for(let i=0;i<1500;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.05)':'rgba(255,250,235,.05)';if(r()<.5)g.fillRect(r()*L,r()*H,6+r()*22,1.4);else g.fillRect(r()*L,r()*H,1.4,6+r()*18)}for(let i=0;i<46;i++){g.fillStyle='rgba(240,228,200,.30)';const s=r()<.5;g.fillRect(s?r()*r()*16:L-r()*r()*16-6,r()*H,3+r()*7,2+r()*9)}
    const x0=lit?208:44,x1=L-44;g.fillStyle=atr;g.globalAlpha=.72;for(const x of lit?[14,x0-14,x1+14]:[x0-14,x1+14]){g.fillRect(x,0,5,H);g.fillRect(x+11,0,2,H)}g.globalAlpha=1;
    /* jeden wiersz albo dwa, zależnie od tego, w którym litery są większe */const W=x1-x0-34,sl=t.split(' '),mie=(w,p)=>{g.font=`700 ${p}px ${KROJ_G}`;return Math.max(...w.map(q=>g.measureText(q).width))};let uk=[[t]];for(let i=1;i<sl.length;i++)uk.push([sl.slice(0,i).join(' '),sl.slice(i).join(' ')]);let naj=null;for(const w of uk){const d=mie(w,100),p=Math.min(w.length>1?92:122,W/d*100);/* przy równych literach wygrywa podział na podobne wiersze */if(!naj||p>naj.p||p===naj.p&&d<naj.d)naj={w,p,d}}
    g.fillStyle=atr;g.textAlign='center';g.textBaseline='alphabetic';g.font=`700 ${naj.p|0}px ${KROJ_G}`;const n=naj.w.length;naj.w.forEach((w,i)=>g.fillText(w,(x0+x1)/2+4,H/2+naj.p*.30+(i-(n-1)/2)*naj.p*.94));tx.needsUpdate=true};
  rysuj();document.fonts?.load?.('700 90px "Ibarra Real Nova"').then(rysuj,()=>{});tytuly.set(i,m=new THREE.MeshStandardMaterial({map:tx,roughness:.7,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));return m};
export function tom(k,m=1,nr,t,lit){const g=new THREE.Group(),o=new THREE.MeshStandardMaterial({color:k,roughness:.7}),b=(a,h,c,mt,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,h,c),mt);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q)};
  b(.174,.011,.246,o,0,.0055,0);b(.174,.011,.246,o,0,.0455,0);b(.012,.051,.246,o,-.087,.0255,0);b(.157,.030,.228,kartki,.002,.0255,0);b(.03,.0015,.03,new THREE.MeshStandardMaterial({color:0xd8b45a,roughness:.4,metalness:.5}),0,.0513,-.03);if(nr&&PRZEPISY[nr]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.174,.246).rotateX(-Math.PI/2),brudna(k,nr));p.position.y=.0514;p.receiveShadow=true;g.add(p)}if(t){const p=new THREE.Mesh(new THREE.PlaneGeometry(.246,.051).rotateY(-Math.PI/2),tytul(k,t,lit));p.position.set(-.0934,.0255,0);p.receiveShadow=true;g.add(p)}g.scale.setScalar(m);return g}

/* książka stoi na półce grzbietem do pokoju, jedna obok drugiej; x: jej prawy bok, gr: grubość */
export const naPolke=(t,x,gr)=>{t.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,-1),new THREE.Vector3(1,0,0),new THREE.Vector3(0,-1,0)));t.scale.y=gr;t.position.set(x-.051*gr,.1235,.02)};
/* środki grzbietów stojących na półce: [która, gdzie] */
export const grzbiety=(p,co)=>{const l=[];p.updateWorldMatrix(true,false);for(const t of p.children)if(t.userData[co]!==undefined)l.push([t.userData[co],new THREE.Vector3(-.087,.0255,0).applyMatrix4((t.updateMatrix(),t.matrix)).applyMatrix4(p.matrixWorld)]);return l};

export function stworzKsiazki({P,el,gzik,esT,arkusz,sluchaj,przestan,mikrofon,napiszS,Mowa,Lektor,poznaj,DZ,zapisz,$,karta,wCioci,Yc,Ry,mow,lubGo,inne=()=>[],fraza=()=>null}){
  P.ksiazki??={};/* wPolce: te, które stoją już na półce u cioci, w kolejności wstawiania; ze starszych zapisów wszystkie */P.wPolce??=Object.keys(P.ksiazki);const g={},polka=new THREE.Group();
  /* stoją schowane, dopóki ta osoba ich nie znajdzie; znalezione nosi się w plecaku, aż ktoś wstawi je na półkę przy łóżku u cioci (estante.js) */
  function ustaw(){for(const id in KSIAZKI){const s=NA_MAPIE&&SCHOWKI[id];if(!s)continue;if(!g[id]){g[id]=tom(KSIAZKI[id].k,s.m||1,0,KSIAZKI[id].t[0]);s.mac.decompose(g[id].position,g[id].quaternion,new THREE.Vector3());X.scena.add(g[id])}g[id].visible=!(id in P.ksiazki)}
    if(!polka.parent){const [x,z]=wCioci(POLKA.x,POLKA.z);polka.position.set(x,Yc+.22+1.565,z);polka.rotation.y=Ry+POLKA.ry-Math.PI/2;X.scena.add(polka)}
    polka.clear();P.wPolce.forEach((id,i)=>{if(!KSIAZKI[id])return;const t=tom(KSIAZKI[id].k,1,0,KSIAZKI[id].t[0]);naPolke(t,naX(i),grub(i));t.userData.id=id;polka.add(t)})}
  const naX=i=>-.42+i*.062,grub=i=>.9+(i*7%5)*.05,czekaja=()=>Object.keys(P.ksiazki).filter(id=>KSIAZKI[id]&&!P.wPolce.includes(id)).map((id,j)=>{const i=P.wPolce.length+j;return{id,tom:[KSIAZKI[id].k,1,0,KSIAZKI[id].t[0]],x:naX(i),gr:grub(i),polka,postaw(){if(!P.wPolce.includes(id))P.wPolce.push(id);zapisz();ustaw()}}});
  const gdzie=id=>g[id]&&g[id].visible?g[id].position:null;
  function oferty(daje,patrzy,of,wn){for(const id in KSIAZKI){const p=gdzie(id);if(!p||(id==='rosa')!==(wn==='rosa'))continue;if(wn&&wn!=='rosa')continue;const [es,pl,czyn]=KSIAZKI[id].co;const w=patrzy(p.x,p.y+.06,p.z,2.9,.34,[.15,.25,.42]);patrzy.p=[p.x,p.y+.42,p.z];daje(w*1.02,()=>Object.assign(of(es,pl,czyn,()=>znajdz(id)),{tom:1}))}
    if(wn==='rosa')grzbiety(polka,'id').forEach(([id,q])=>{const w=patrzy(q.x,q.y,q.z,2.9,.085,[.11,.11,.075]);/* podpis pod deską, żeby nie zasłaniał grzbietów */patrzy.p=[q.x,q.y-.30,q.z];daje(w*1.25,()=>Object.assign(of(...KSIAZKI[id].t,'Lee otra vez',()=>otworz(id)),{tom:1,tytul:1}))});
    if(wn==='rosa'&&(P.wPolce.length||inne().length)){const p=polka.position,w=patrzy(p.x,p.y+.12,p.z,2.9,.4,[.1,.25,.5]);patrzy.p=[p.x,p.y-.18,p.z];daje(w,()=>of('los libros','książki','Lee otra vez',wybor))}}
  function znajdz(id){P.ksiazki[id]=0;zapisz();DZ.wez();ustaw();otworz(id)}
  function wybor(){const d=el('div','papier'),h=el('h2','','Los libros');h.lang='es';d.append(h);const u=el('ul');for(const id of P.wPolce){const li=el('li');li.append(esT(KSIAZKI[id].t[0]),gzik('Leer',()=>otworz(id)));u.append(li)}for(const q of inne()){const li=el('li');li.append(esT(q.es),gzik('Leer',()=>{$('arkusz').hidden=true;q.f()}));u.append(li)}const fr=fraza();if(fr)d.append(gzik('Di lo que dicen las letras',fr,'wazny'));d.append(u,gzik('Dejarlos aquí',()=>{$('arkusz').hidden=true}));arkusz(d)}
  const zamk=()=>{przestan();Lektor.stop();$('arkusz').hidden=true;ustaw()};
  /* okładka z dedykacją */
  function otworz(id){const K=KSIAZKI[id],d=el('div','papier tom'),h=el('h1','',K.t[0]);h.lang='es';const p=el('p','reka',K.d[0]);p.lang='es';const r=el('div','rzad');r.append(gzik('Abrir el libro',()=>strona(id,Math.min(P.ksiazki[id]||0,3)),'wazny'),gzik('Cerrar el libro',zamk));d.append(h,p,r);arkusz(d);Lektor.mow(K.t[0]+'. '+K.d[0])}
  function strona(id,n){
    const K=KSIAZKI[id],[z,es,pl,def,zpl]=K.s[n],{pelne,forma,a,c}=cz(z),d=el('div','papier tom'),h=el('h2','maly',K.t[0]);h.lang='es';let jest=(P.ksiazki[id]||0)>n;
    /* całe zdanie zostaje na stronie, a słowo do zapamiętania jest zakreślone ołówkiem */
    const t=el('p','druk');t.lang='es';t.append(a,el('i','olow',forma),c);
    const kon=el('div','rzad'),st=mikrofon(),f=el('form'),i=el('input');i.lang='es';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.maxLength=40;i.setAttribute('aria-label','La palabra en español');i.placeholder='o escribe';const bs=gzik('Comprobar',()=>{},'wazny');bs.type='submit';f.append(i,bs);
    const co=el('p','',def);co.lang='es';co.hidden=true;const tl=el('p','tlum',pl);tl.lang='pl';tl.hidden=true;
    const pyt=gzik('¿Qué significa?',()=>{if(co.hidden)co.hidden=false;else{tl.hidden=false;pyt.remove()}}),dal=()=>gzik(n<3?'Pasar la página':'Cerrar el libro',()=>n<3?strona(id,n+1):koniec(id),'wazny');
    const czyta=()=>{if(sluch)przestan();Lektor.mow(pelne,'nikt',{wolniej:1});if(sluch)sluchaj(sluch)};
    const ma=()=>{const z2=el('p','tlum',zpl);z2.lang='pl';kon.replaceChildren(gzik('Escuchar',()=>Lektor.mow(pelne)),dal(),...(n<3?[gzik('Cerrar el libro',zamk)]:[]));st.remove();f.remove();pyt.remove();co.hidden=false;tl.hidden=false;tl.textContent=pl;d.insertBefore(tl,co);d.insertBefore(z2,kon)};
    let sluch=null;const traf=x=>Mowa.pasuje(x,es,'es')||Mowa.pasuje(x,forma,'es');
    const ocen=(l,kon2)=>{if(jest||!l.some(traf)){if(kon2&&!jest){napiszS(`«${l[0]}»? Todavía no.`);DZ.nie()}return false}jest=true;sluch=null;przestan();P.ksiazki[id]=Math.max(P.ksiazki[id]||0,n+1);(P.zd??={})[es]=[pelne,zpl];poznaj(es,pl,null,true);DZ.slowo();zapisz();ma();return true};
    f.onsubmit=e=>{e.preventDefault();if(i.value.trim())ocen([i.value.trim()],true)};
    d.append(h,t);if(jest){d.append(co,tl,kon);ma()}else{d.append(st,f,co,tl,kon);kon.append(gzik('Escuchar',czyta),pyt,gzik('Cerrar el libro',zamk))}
    arkusz(d);if(jest)return;sluch=(l,k)=>ocen(l,k);Lektor.mow(pelne,'nikt',{wolniej:1});sluchaj(sluch)}
  function koniec(id){zamk();if((P.ksiazki[id]||0)>=4)DZ.slowo()}
  /* właścicielka albo właściciel poznaje swoją książkę */
  function opcje(id){const K=KSIAZKI[id];if(!K?.o||(P.ksiazki[id]||0)<4||P.oddane?.[id])return[];return[{es:'He encontrado un libro. ¿Es tuyo?',pl:'Ta książka była schowana. Czy to Twoja?',f:()=>{(P.oddane??={})[id]=1;lubGo(id,2);zapisz();mow(id,K.o[0],K.o[1])}}]}
  const cele=(PK,wn)=>Object.keys(KSIAZKI).flatMap(id=>{const p=gdzie(id);return p&&(id==='rosa')===(wn==='rosa')?[PK('el libro escondido','schowana książka',p.x,p.y+.03,p.z,.13)]:[]});
  return{ustaw,oferty,opcje,cele,czekaja,otworz,strona,znajdz,g,polka}}
