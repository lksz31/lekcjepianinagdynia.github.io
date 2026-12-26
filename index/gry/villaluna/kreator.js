/* Karta pasażera: na końcu czołówki każda osoba tworzy swoją postać. Nikt tu nic nie czyta na głos, gra tylko spokojna
   muzyka, słychać fale i mewy (przystan.js). Postać stoi na pomoście, można ją obracać,
   a przy grze we dwoje obok stoi druga osoba i widać, co właśnie zmienia. */
import {WYB,ZAKR,czystyWyg,FUTRA,MATERIALY,OCZY} from './wyglad.js';
/* płótna, z których szyje się plecaki */const PLOTNA=[['verde oliva','oliwkowy',0x74774f],['ocre','ochra',0xa9823f],['teja','ceglasty',0x9a5236],['azul marino','granatowy',0x3c5470],['burdeos','bordowy',0x7a3a40],['gris','szary',0x7d7b74]];
const ZW=[['C','el oso','miś'],['G','el panda','panda'],['H','el conejo','królik'],['F','el pato','kaczka'],['A','el cocodrilo','krokodyl'],['D','el dinosaurio','dinozaur'],['E','el elefante','słoń']];
const N={la:{'':['nada','bez wzoru'],manchas:['las manchas','łaty'],rayas:['las rayas','paski'],calcetines:['los calcetines','skarpetki'],antifaz:['el antifaz','maska']},
 ub:{'':['nada','nic'],camiseta:['la camiseta','koszulka'],marinera:['la marinera','koszulka w paski'],peto:['el peto','ogrodniczki'],vestido:['el vestido','sukienka']},
 sz:{'':['nada','nic'],panuelo:['el pañuelo','chustka'],bufanda:['la bufanda','szalik'],lazo:['el lazo','kokarda'],collar:['el collar','korale']},
 na:{'':['nada','nic'],sombrero:['el sombrero','kapelusz'],gorra:['la gorra','czapka z daszkiem'],boina:['la boina','beret'],gorro:['el gorro','czapka'],flor:['la flor','kwiat']},
 ok:{'':['nada','nic'],gafas:['las gafas','okulary'],sol:['las gafas de sol','okulary słoneczne']},
 lu:{'':['todo un poco','wszystko po trochu'],mar:['el mar','morze'],huerto:['el huerto','warzywnik'],montana:['la montaña','góry'],cocina:['la cocina','gotowanie'],musica:['la música','muzyka'],libros:['los libros','książki']}};
const USZY={F:['el copete','czubek'],A:['la cresta','grzebień'],D:['la cresta','grzebień']};
const OBROT=.35;
export function stworzKreator({P,kam,el,$,figura,usunFigure,rusz,wzrok,zmiana,gotowe,inni,miejsce:pomost}){
  let miejsce=pomost;
  const k=$('kreator');let q=null,obr=.35,cel=.35,ciag=null,zak=0,pytane=0,odl=0,klucz='',kiedy=0,obok=[],otw=false;
  const W=()=>P.wyg??={};
  const przyc=(es,pl,jest,f)=>{const b=el('button','opcja');b.type='button';b.append(el('b','',es),el('small','',pl));b.firstChild.lang='es';b.setAttribute('aria-pressed',!!jest);b.onclick=()=>{f();rysuj();zmien()};return b};
  const grupa=(es,pl,...x)=>{const g=el('fieldset'),l=el('legend');const e=el('b','',es);e.lang='es';l.append(e,el('small','',pl));g.append(l,...x);return g};
  const wybor=(p,es,pl)=>{const r=el('div','opcje');for(const o of WYB[p])r.append(przyc(...N[p][o],(W()[p]||'')===o,()=>{o?W()[p]=o:delete W()[p]}));return grupa(es,pl,r)};
  const kolory=(p,lista,nat,es,pl)=>{const r=el('div','probki');if(nat)r.append(probka(p,null,'natural','naturalny',null));for(const [e,l,h] of lista)r.append(probka(p,h,e,l,h));return es?grupa(es,pl,r):r};
  function probka(p,h,es,pl,kol){const b=el('button','probka');b.type='button';if(kol===null)b.classList.add('nat');else b.style.background='#'+kol.toString(16).padStart(6,'0');b.title=`${es} · ${pl}`;b.setAttribute('aria-label',`${es}, ${pl}`);b.setAttribute('aria-pressed',(W()[p]??null)===h);b.onclick=()=>{h===null?delete W()[p]:W()[p]=h;rysuj();zmien()};return b}
  const suwak=(p,es,pl)=>{const i=el('input');i.type='range';i.min=ZAKR[p][0];i.max=ZAKR[p][1];i.step=.01;i.value=W()[p]??1;i.setAttribute('aria-label',`${es}, ${pl}`);i.oninput=()=>{W()[p]=+i.value;zmien(140)};const l=el('label','suwak');const e=el('b','',es);e.lang='es';l.append(e,el('small','',pl),i);return l};
  const STRONY=[['El animal','zwierzę',()=>{const r=el('div','opcje');for(const [z,e,l] of ZW)r.append(przyc(e,l,P.zw===z,()=>{P.zw=z}));const x=[grupa('¿Quién eres?','Kim jesteś?',r),kolory('f',FUTRA,true,'El pelaje','futro'),kolory('b',FUTRA,true,'La barriga y las patas','brzuch i łapy'),wybor('la','El dibujo','wzór')];if(W().la)x.push(kolory('lk',FUTRA,false,'El color del dibujo','kolor wzoru'));return x}],
   ['El cuerpo','budowa',()=>[grupa('La forma','kształt',suwak('wz','la altura','wzrost'),suwak('bu','el cuerpo','tusza'),suwak('gl','la cabeza','głowa'),suwak('us',...(USZY[P.zw]||['las orejas','uszy'])),suwak('oc','los ojos','oczy')),kolory('o',OCZY,true,'El color de los ojos','kolor oczu')]],
   ['La ropa','ubranie',()=>{const x=[wybor('ub','La ropa','ubranie')];if(W().ub)x.push(kolory('uk',MATERIALY,false));x.push(wybor('sz','En el cuello','na szyi'));if(W().sz)x.push(kolory('sk',MATERIALY,false));x.push(wybor('na','En la cabeza','na głowie'));if(W().na)x.push(kolory('nk',MATERIALY,false));x.push(wybor('ok','Las gafas','okulary'),kolory('mk',PLOTNA,false,'La mochila','plecak'));return x}],
   ['Yo','o mnie',()=>{const i=el('input');i.id='imieK';i.maxLength=14;i.autocomplete='off';i.value=P.imie;i.oninput=()=>{P.imie=i.value.trim();zmien(500)};const l=el('label','imieK');l.append(i);return[grupa('Me llamo','Mam na imię',l),wybor('lu','Lo que más me gusta','Co lubię najbardziej')]}]];
  function losowo(){const z=a=>a[Math.floor(Math.random()*a.length)],w={},s=(p,x=.6)=>{w[p]=1+(Math.random()-.5)*(ZAKR[p][1]-ZAKR[p][0])*x};P.zw=z(ZW)[0];for(const p of ['wz','bu','gl','us','oc'])s(p);if(Math.random()<.75){const f=z(FUTRA);w.f=f[2];if(Math.random()<.8)w.b=z(FUTRA.filter(x=>['crema','blanco','canela'].includes(x[0])))[2]}for(const p of ['la','ub','sz','na','ok'])w[p]=Math.random()<.45?'':z(WYB[p]);w.lk=z(FUTRA)[2];for(const p of ['uk','sk','nk'])w[p]=z(MATERIALY)[2];w.mk=z(PLOTNA)[2];if(Math.random()<.5)w.o=z(OCZY)[2];w.lu=W().lu;P.wyg=czystyWyg(w)}
  function rysuj(){const st=k.querySelector('.strona')?.scrollTop||0;k.replaceChildren();const n=el('header');const t=el('h2','',miejsce.dom?'Delante del espejo':'Tarjeta de pasajero');t.lang='es';n.append(t,el('p','maly',miejsce.dom?'Przed lustrem':'Karta pasażera. Marina pyta, kogo przywiozła.'));
    const z=el('div','zakl');z.setAttribute('role','tablist');STRONY.forEach(([e,l],i)=>{const b=el('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',i===zak);b.append(el('b','',e),el('small','',l));b.firstChild.lang='es';b.onclick=()=>{zak=i;rysuj();k.querySelector('.strona').scrollTop=0};z.append(b)});
    const s=el('div','strona');s.append(...STRONY[zak][2]());const d=el('footer'),a=el('button','','Al azar');a.type='button';a.append(el('small','','losuj'));a.onclick=()=>{losowo();rysuj();zmien()};const g=el('button','duzy','¡Listo!');g.type='button';g.append(el('small','','gotowe'));g.onclick=()=>{/* bez imienia: jeszcze zakładka „Yo”, raz; kto nie chce, idzie dalej */if((!P.imie||P.imie==='Visita')&&!pytane){pytane=1;zak=STRONY.length-1;rysuj();const i=k.querySelector('#imieK');i.value='';i.classList.add('trzesie');i.focus();return}zamknij();gotowe()};const l=el('p','maly obokN');d.append(a,g);k.append(n,z,s,l,d);s.scrollTop=st;ktoObok()}
  const ktoObok=()=>{const l=k.querySelector('.obokN');if(l){const i=miejsce.dom?[]:inni();l.textContent=i.length?`Obok stoi ${i.map(o=>o.imie).join(' i ')}. Widzicie nawzajem swoje postacie.`:'';l.hidden=!i.length}};
  function zmien(op=0){kiedy=performance.now()+op}
  function buduj(){P.wyg=czystyWyg(P.wyg);const m=P.zw+JSON.stringify(P.wyg);if(m===klucz)return;const nowa=figura(P.zw,1.35,P.wyg);if(q){nowa.f=q.f;usunFigure(q,true)}q=nowa;klucz=m;zmiana()}
  /* o.figura: postać już stoi w kadrze (koniec czołówki), więc tylko wjeżdża karta */
  function otworz(m,o={}){miejsce=m||pomost;otw=true;P.wyg??={};k.hidden=false;k.classList.toggle('wjezdza',!!o.figura);klucz='';odl='';rysuj();kiedy=1;obr=cel=OBROT;if(o.figura){P.wyg=czystyWyg(P.wyg);q=o.figura;klucz=P.zw+JSON.stringify(P.wyg);kiedy=0;zmiana()}}
  /* gdzie stoi kamera i postacie: z tego samego korzysta ostatnie ujęcie czołówki */
  function kadr(){const m=miejsce,pion=innerWidth<innerHeight,ob=m.dom?0:inni().slice(0,3).length,grup=ob?.62:0,bx=Math.cos(m.k),bz=-Math.sin(m.k),pole=pion?66:60;
    // panel zajmuje prawą stronę albo dół, więc kamera patrzy obok postaci
    const f=pole*Math.PI/360,wid=pion?3.9:2.5,d=Math.max(wid/2/Math.tan(f),ob?(pion?3.1:2.6)/2/Math.tan(f)/kam.aspect*(pion?1:1.7):0),sz=Math.tan(f)*kam.aspect*d,wy=Math.tan(f)*d,prz=sz*(m.dom?pion?0:.36:pion?.30:.56),dol=pion?wy*.47:0;
    return{f:pole,y:m.y,k:m.k+OBROT,ja:[m.x-bx*grup,m.z-bz*grup],inni:Array.from({length:ob},(_,n)=>{const s=grup+n*1.15;return[m.x+bx*s,m.z+bz*s,m.k-.25]}),p:[m.x+Math.sin(m.k)*d+bx*prz,m.y+.72+(pion?.12:.05)-dol*.35,m.z+Math.cos(m.k)*d+bz*prz],c:[m.x+bx*prz,m.y+.68-dol,m.z+bz*prz]}}
  function zamknij(){otw=false;k.hidden=true;if(q){usunFigure(q);q=null}for(const o of obok)usunFigure(o.q);obok=[];klucz=''}
  addEventListener('pointerdown',e=>{if(otw&&!e.target.closest('#kreator'))ciag=[e.clientX,cel]});addEventListener('pointermove',e=>{if(otw&&ciag)cel=ciag[1]+(e.clientX-ciag[0])*.011});addEventListener('pointerup',()=>ciag=null);
  return{otworz,zamknij,kadr,jest:()=>otw,figura:()=>q,odswiez(){rysuj();buduj()},
    tyk(t,dt){if(kiedy&&performance.now()>=kiedy){kiedy=0;buduj()}
      const K=kadr(),i=miejsce.dom?[]:inni().slice(0,3);obr+=(cel-obr)*(1-Math.exp(-dt*9));
      // druga osoba stoi obok; jej figura odświeża się, kiedy coś zmieni
      const kl=i.map(o=>o.zw+JSON.stringify(o.w||{})+o.imie).join('|');if(kl!==odl){odl=kl;for(const o of obok)usunFigure(o.q);obok=i.map((o,n)=>({q:figura(o.zw,1.35,o.w||{}),n}));ktoObok()}
      if(q){Object.assign(q,{x:K.ja[0],z:K.ja[1],y:K.y,k:miejsce.k+obr,jest:true});rusz(q,0,t/1000);const u=t/1000%8.5;wzrok(q,u<6?kam.position:u<7.2?[.5,.12]:kam.position,dt)}for(const o of obok){const [x,z,k]=K.inni[o.n];Object.assign(o.q,{x,z,k,y:K.y,jest:true});rusz(o.q,0,t/1000)}
      if(kam.fov!==K.f){kam.fov=K.f;kam.updateProjectionMatrix()}kam.position.set(...K.p);kam.lookAt(...K.c)}}}
