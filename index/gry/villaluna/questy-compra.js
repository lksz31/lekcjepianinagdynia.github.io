/* Krótkie zadanie u Loli: zakupy całym zdaniem. Lola robi dosłownie to, co usłyszy, waga (bascula.js) naprawdę waży,
   rzeczy idą do prawdziwego koszyka (cesta.js), a płaci się prawdziwymi monetami. Po zadaniu zostaje zamawianie na głos i okrzyk. */
import {MIEJSCE} from './obejscia.js';
import {ZAJECIA,przyMiejscu} from './zajecia.js';
import {PESA,NA_KILO} from './bascula.js';
const KRAM={x:-6.6,z:9.6,k:2.5},{min,max,round,hypot,sin,cos}=Math,duza=t=>t[0].toUpperCase()+t.slice(1),h0=[8.5,18.8];
const sw=(a,b)=>[KRAM.x+a*cos(KRAM.k)+b*sin(KRAM.k),KRAM.z-a*sin(KRAM.k)+b*cos(KRAM.k)];
const lola=E=>{const w=E.G.handel().bascula.trwa(),p=przyMiejscu(ZAJECIA.kram[0]);return p?[p.x,p.z,p.k,{y:p.y,wej:p.wej,podl:p.podl,zaj:w?PESA:p.zaj,dokl:1}]:null};

/* towar: [z rodzajnikiem, wiele, końcówka przymiotnika, polskie: jeden, wiele (czego?)], inne słowa */
const CO={tomate:['el tomate','tomates','os','pomidor','pomidorów'],naranja:['la naranja','naranjas','as','pomarańcza','pomarańczy'],melocoton:['el melocotón','melocotones','os','brzoskwinia','brzoskwiń'],pimiento:['el pimiento','pimientos','os','papryka','papryk'],
  calabacin:['el calabacín','calabacines','os','cukinia','cukinii'],berenjena:['la berenjena','berenjenas','as','bakłażan','bakłażanów'],lechuga:['la lechuga','lechugas','as','sałata','sałat'],cereza:['la cereza','cerezas','as','czereśnia','czereśni'],uva:['la uva','uvas','as','winogrono','winogron'],higo:['el higo','higos','os','figa','fig'],huevo:['el huevo','huevos','os','jajko','jajek']},
  NAZWY=Object.keys(CO),czCO=NAZWY.map(k=>[k,CO[k][1],CO[k][4],[CO[k][0],...(k==='uva'?['racimos de uvas','racimo de uvas']:[])],[CO[k][0],CO[k][3]]]);
const LICZBY=['dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'],PL_L=['dwa','trzy','cztery','pięć','sześć','siedem','osiem','dziewięć','dziesięć','jedenaście','dwanaście'];
/* ilości: klucz, słowa; w: część kilograma, n: sztuki */
const ILE=[['w.25','un cuarto de kilo','ćwierć kilo',[],['un cuarto de kilo','ćwierć kilo']],['w.5','medio kilo','pół kilo',[],['medio kilo','pół kilo']],['w1','un kilo','kilo',[],['un kilo','kilo']],['w1.5','un kilo y medio','półtora kilo',['kilo y medio']],['w2','dos kilos','dwa kilo'],['n6','media docena','pół tuzina',[],['media docena','pół tuzina']],['n12','una docena','tuzin',['docena'],['una docena','tuzin']],
  ...LICZBY.map((t,i)=>['n'+(i+2),t,PL_L[i]])],opisI=k=>ILE.find(q=>q[0]===k);
const rodz=(k,t)=>CO[k][2]==='as'?t.replace(/os$/,'as').replace(/os\b/g,'as'):t;

/* zamówienie albo pytanie o cenę rzucone w zwykłej rozmowie */
const zamawia=(E,t)=>t.find(x=>{const s=E.G.slowaZ(x).join(' ');return E.parsuj(x,[ILE,czCO])||/\bcuanto (cuestan?|valen?|vale)\b|\bmas barat/.test(s)&&E.parsuj(x,[czCO])});

/* ---------- lada: rozmowa, w której można pytać o ceny, porównywać, zamawiać i płacić ---------- */
/* o: h, moja(i) – czy tę cenę znamy, po(suma) – co po zapłacie, wst – pierwsze słowa, od – zdanie, od którego się zaczęło */
function lada(E,o={}){
  const G=E.G,H=G.handel(),K=H.kosz,B=H.bascula,moja=o.moja||(()=>true),cena=n=>K.cena(n),mon=K.mon,znam=n=>moja(NAZWY.indexOf(n)%2);let ile=null,co=null;
  const slowa=x=>G.slowaZ(x).join(' '),jedno=x=>E.parsuj(x,[czCO])?.[0];
  const dymki=()=>{if(co&&!ile)return(co==='huevo'?['n6','n12','n2']:['w.25','w.5','w1','n2']).map(k=>{const q=opisI(k);return{es:q[1],pl:q[2],tem:q[4]||[q[1],q[2],''],hist:1,nieMow:1,f:()=>{ile=k;dalej()}}});
    const dz=(G.S().dz*3)%7,l=['tomate','huevo','naranja','uva','cereza','melocoton','lechuga','pimiento','higo'],w=[l[dz],l[(dz+2)%9],l[(dz+4)%9],l[(dz+7)%9]];
    return[...w.map(k=>({es:CO[k][1],pl:CO[k][4],tem:[CO[k][0],CO[k][3],''],hist:1,nieMow:1,f:()=>{co=k;dalej()}})),{es:'¿Cuánto cuesta?',pl:'Ile kosztuje?',tem:['el precio','cena',''],hist:1,nieMow:1,f:()=>mow('¿El precio? Dime de qué.','Cena? Powiedz, czego.')},
      ...(K.mam()?[{es:'Nada más. ¿Cuánto es?',pl:'To wszystko. Ile płacę?',tem:['nada más','nic więcej',''],hist:1,nieMow:1,f:placa}]:[])]};
  const mow=(es,pl)=>{if(o.h)E.trwam(o.h);G.mow('kram',es,pl,[...dymki(),{es:'Ahora no.',pl:'Nie teraz.',hist:1,nieMow:1,f:()=>E.koniec()}],{hist:1,probuj:slysz,slowa:[...ILE.map(q=>q[1]),...NAZWY.map(k=>CO[k][1]),'cuánto cuesta','cuánto es','nada más','quiero','ponme']})};
  const powiem=(es,pl)=>{G.naGlos('kram',es,pl);mow(es,pl)};
  function placa(){if(!K.mam())return powiem('¿Cuánto es? Cero. La cesta está vacía.','Ile płacisz? Zero. Koszyk jest pusty.');E.koniec();K.plac(o.po)}
  const cenaJ=n=>`${duza(CO[n][0])} cuesta ${n==='uva'?mon(cena(n))+' el racimo':mon(cena(n))}.`,cenaPl=n=>`${duza(CO[n][3])}${n==='uva'?' (kiść)':''}: ${cena(n)} monet.`;
  function slysz(t,k){for(const x of t){const s=slowa(x);
      if(/\bmas (barat|car)|\b(cuesta|cuestan|vale|valen|es|son) (mas|menos)\b/.test(s)){const dw=E.parsuj(x,[czCO,czCO]);if(dw&&dw[0]!==dw[1]){G.przestan();const [a,b]=dw,nie=[a,b].find(n=>!znam(n));if(nie)return powiem(...OBOK(nie)),true;const t2=cena(a)===cena(b),[n,d]=cena(a)<=cena(b)?[a,b]:[b,a];
        return powiem(t2?`Cuestan lo mismo: ${mon(cena(a))}.`:`${duza(CO[n][0])}, ${mon(cena(n))}. ${duza(CO[d][0])}, ${mon(cena(d))}. ${duza(CO[n][0])} es más ${CO[n][2]==='as'?'barata':'barato'}.`,t2?`Kosztują tyle samo: ${cena(a)} monet.`:`${duza(CO[n][3])}: ${cena(n)} monet. ${duza(CO[d][3])}: ${cena(d)}. Pierwsza cena jest niższa.`),true}}
      if(/\bcuanto (cuestan?|valen?|vale|es|son|pago)\b|\bque precio\b|\ba cuanto\b/.test(s)){const n=jedno(x);if(n){G.przestan();return(znam(n)?powiem(cenaJ(n),cenaPl(n)):powiem(...OBOK(n))),true}if(!k)continue;G.przestan();if(K.mam())placa();else powiem('¿Cuánto cuesta qué? Tengo muchas cosas.','Ile kosztuje co? Mam tu mnóstwo rzeczy.');return true}
      const z=E.parsuj(x,[ILE,czCO]);if(z){if(!k&&t.length<2)return false;G.przestan();[ile,co]=z;dalej();return true}
      if(k&&/\bnada mas\b|\beso es todo\b|\bquiero pagar\b|\bla cuenta\b|\bya esta\b|\bcobra/.test(s)){G.przestan();placa();return true}}
    if(!k)return false;for(const x of t){const s=slowa(x),i=E.parsuj(x,[ILE])?.[0],c=jedno(x);if(!i&&!c)continue;G.przestan();if(i)ile=i;if(c){co=c;/* „un tomate” */if(!i&&/\b(un|una|uno)\b/.test(s))ile='n1'}dalej();return true}return false}
  const OBOK=n=>[`El precio de ${CO[n][0].replace(/^el /,'l ').replace(/^la /,' la ')}`.replace('de l ','del ').replace('  ',' ')+' se lo he dicho al oído a la otra persona. Pregúntale.','Tę cenę szepnęłam do ucha drugiej osobie. Zapytaj ją.'];
  function dalej(){G.DZ.wez();if(!co)return powiem('¿De qué? Dime.','Czego? Mów.');if(!ile)return powiem(co==='huevo'?'¿Cuántos? Los huevos van por docenas.':`¿${rodz(co,'Cuántos')}? ¿Medio kilo, un kilo?`,co==='huevo'?'Ile? Jajka liczy się na tuziny.':'Ile? Pół kilo, kilo?');zamow()}
  /* to, co padło, dzieje się dosłownie */
  function zamow(){const i=ile,c=co,q=opisI(i),w=i[0]==='w'?+i.slice(1):0,n0=w?max(1,round(NA_KILO[c]*w)):+i.slice(1),wiele=CO[c][1],zdanie=i==='n1'?`${CO[c][2]==='as'?'Una':'Un'} ${CO[c][0].replace(/^(el|la) /,'')}`:w||i==='n12'&&q[0]==='n12'||q[1]==='media docena'?`${duza(q[1])} de ${wiele}`:`${duza(q[1])} ${wiele}`,zdPl=i==='n1'?duza(CO[c][3]):`${duza(q[2])} ${CO[c][4]}`;
    G.naGlos(null,zdanie+', por favor.',zdPl+', proszę.');ile=co=null;E.koniec();
    if(c==='huevo'&&w)return rzuca('huevo',min(8,n0),{},`${duza(q[1])} de huevos…`,`${duza(q[2])} jajek…`,()=>{B.zdejmij();co='huevo';powiem('Ocho huevos no llegan a medio kilo, y nueve son demasiado. ¿Corto uno? No. Los huevos se cuentan.','Osiem jajek to jeszcze nie pół kilo, a dziewięć to za dużo. Mam jedno przekroić? Nie. Jajka się liczy.')});
    if(c==='uva'&&!w&&n0<9)return rzuca('uva',1,{kg:.004*n0},zdanie+'…',zdPl+'…',()=>{B.zdejmij();powiem(`${duza(n0===1?'una uva':G.liczba(n0)+' uvas')}. La aguja ni se mueve. Eso es un beso, no una compra. ¿Medio kilo?`,`${n0===1?'Jedno winogrono':'Tyle winogron'}. Wskazówka ani drgnie. To całus, a nie zakupy. Może pół kilo?`)});
    if(n0>K.wolne())return powiem('En esa cesta no cabe nada más.','W tym koszyku nic się już nie zmieści.');
    rzuca(c,n0,{},zdanie+'. Allá van.',zdPl+'. Już lecą.',()=>{const m=B.miejsca();B.zdejmij();m.forEach(p=>K.wez(c,p));const kg=n0/NA_KILO[c];
      setTimeout(()=>{if(G.otwarte())return;const sz=n0===1?`${CO[c][2]==='as'?'una':'un'} ${c==='uva'?'racimo':CO[c][0].replace(/^(el|la) /,'')}`.replace('una racimo','un racimo'):`${G.liczba(n0)} ${c==='uva'?'racimos':wiele}`;
        powiem(w?`${duza(sz)}. Es justo lo que has dicho. ¿Algo más?`:kg>2?'La aguja ha dado una vuelta entera. ¿Algo más?':`${duza(sz)}. ¿Algo más?`,w?`${n0} szt. Dokładnie tyle, ile było w zamówieniu. Coś jeszcze?`:kg>2?'Wskazówka obiegła całą tarczę. Coś jeszcze?':`${n0} szt. Coś jeszcze?`)},900)})}
  function rzuca(n,ile,op,es,pl,po){G.zamknij();G.rzuca('kram',es,pl,1);B.waz(n,ile,po,{...op,moje:1});o.zawiadom?.(n,ile)}
  if(!K.lola()||hypot(G.ja.x-KRAM.x,G.ja.z-KRAM.z)>5.5)return G.mow('kram','Vamos al puesto. Allí están la fruta y la báscula.','Chodźmy do straganu. Tam są owoce i waga.',[{es:'Vamos.',pl:'Chodźmy.',f(){}}],{hist:1});
  /* pierwsze zdanie mogło już być zamówieniem */
  if(o.od&&slysz([o.od],true))return;
  mow(...(o.wst||['¿Qué te pongo?','Co podać?']))}

/* ---------- okrzyk ---------- */
const GO=['tomate','naranja','melocoton','cereza','huevo'].map(k=>[k,CO[k][1],CO[k][4],[],[CO[k][1],CO[k][4]]]),
  JAKIE={barato:['más baratos','tańsze',['más baratas'],['barato','tani']],grande:['más grandes','większe',['más grande'],['grande','duży']],dulce:['más dulces','słodsze',['más dulce'],['dulce','słodki']],fresco:['más frescos','świeższe',['más frescas'],['fresco','świeży']]},
  NIZ={ayer:['que ayer','niż wczoraj',[],['ayer','wczoraj']],casa:['que una casa','niż dom',['que la casa','que mi casa','que casa'],['la casa','dom']],miel:['que la miel','niż miód',[],['la miel','miód']],mar:['que el mar','niż morze',[],['el mar','morze']],pan:['que el pan de Paco','niż chleb Paca',['que el pan'],['el pan de Paco','chleb Paca']]};
const cz=o=>Object.entries(o).map(([k,[es,pl,inne,tem]])=>[k,es,pl,inne,tem]);
export const okrzyk=([g,j,n])=>[`¡${duza(CO[g][1])} ${rodz(g,JAKIE[j][0])} ${NIZ[n][0]}!`,`${duza({tomate:'pomidory',naranja:'pomarańcze',melocoton:'brzoskwinie',cereza:'czereśnie',huevo:'jajka'}[g])} ${JAKIE[j][1]} ${NIZ[n][1]}!`];
/* kto usłyszał, przychodzi z pytaniem */
const PRZYSZEDL={ayer:['¿Más que ayer? Ayer no compré nada. ¿Cuánto cuestan hoy?','Bardziej niż wczoraj? Wczoraj obyło się bez zakupów. Ile kosztują dziś?'],casa:['¿Más que una casa? Solo tengo una bolsa pequeña. ¿Cuánto cuesta cada pieza?','Bardziej niż dom? Mam tylko małą torbę. Ile kosztuje jedna sztuka?'],miel:['¿Más que la miel? Eso lo quiero probar. ¿Cuánto cuesta cada pieza?','Bardziej niż miód? Muszę spróbować. Ile kosztuje jedna sztuka?'],mar:['¿Más que el mar? ¿Y también tienen sal? ¿Cuánto cuesta cada pieza?','Bardziej niż morze? I też są słone? Ile kosztuje jedna sztuka?'],pan:['¿Más que el pan de Paco? Que no te oiga Paco. ¿Cuánto cuesta cada pieza?','Bardziej niż chleb Paca? Oby Paco tego nie usłyszał. Ile kosztuje jedna sztuka?']},
  PACO=['¿Más que mi pan? ¡Lola, te he oído desde el horno! A ver, ¿cuánto cuesta cada pieza?','Bardziej niż mój chleb? Lola, słyszałem cię aż przy piecu! No dobrze, ile kosztuje jedna sztuka?'];
const KLIENCI=['paco','maria','pedro','ines','luis','rosa'],MIEJSCE_K=()=>{const [x,z]=sw(.55,2.55);return[x,z,KRAM.k+Math.PI]};
export const SC_COMPRA={
/* zakupy słowami */
mercado(E,h,e){const start=od=>lada(E,{h,od,moja:i=>E.moja(i),zawiadom:(n,ile)=>E.G.obecni().length>1&&E.zmien(h,{waga:[E.G.nr(),n,ile,Date.now()%1e6]}),po:s=>E.dalej(h,e,{w:{ile:s,pago:E.G.nr()}})});let ost=null;
  return{npc:()=>({kram:lola(E)}),opcje:id=>id==='kram'?[[['¿Me pesas una cosa?','Zważysz mi coś?'],()=>start()]]:[],slysz(id,t){const z=id==='kram'&&zamawia(E,t);if(!z)return false;E.G.przestan();start(z);return true},miejsce:()=>[KRAM.x,KRAM.z],start,
    /* druga osoba też widzi, jak Lola waży */
    tyk(){const w=E.c(h).m.waga;if(!w||w[3]===ost)return;ost=w[3];if(w[0]!==E.G.nr()){const B=E.G.handel().bascula;B.waz(w[1],w[2],()=>B.zdejmij())}}}},
/* Lola krzyczy dokładnie to, co usłyszy, a pierwsza osoba, którą to skusi, pyta o cenę */
pregon(E,h,e){const G=E.G,m=()=>E.c(h).m.pr,B=()=>G.handel().kosz;let czeka=0,juz=0;
  const start=()=>E.rozkaz(h,e,{kto:'kram',es:'Me falta una cosa: un pregón. Yo grito lo que tú digas. ¿Qué grito?',pl:'Brakuje mi jednego: okrzyku. Zawołam to, co powiesz. Co mam krzyczeć?',czesci:[GO,cz(JAKIE),cz(NIZ)],dopytaj:[['¿Qué vendo?','Co sprzedaję?'],['¿Y cómo son?','A jakie są?'],['¿Más que qué?','Bardziej niż co?']],
    zrob(s){const L=G.npc.kram,d=i=>{const q=G.npc[i];return!q||q.jest===false||q.wDomu||q.siad||q.siadQ?99:hypot(q.x-KRAM.x,q.z-KRAM.z)},k=[...KLIENCI].sort((a,b)=>d(a)-d(b))[0];return{wlasne(){E.koniec();G.zamknij();const o=okrzyk(s);G.rzuca('kram',...o,1);if(L)L.podskok=1;E.zmien(h,{pr:{s,kto:k}})}}}});
  const pytaj=()=>{const {s,kto}=m(),c=B().cena(s[0]),tu=G.npc[kto]&&hypot(G.npc[kto].x-KRAM.x,G.npc[kto].z-KRAM.z)<5.5,k=tu?kto:'kram',[es,pl]=!tu?['Nadie viene todavía. Vamos a practicar. ¿Cuánto cuesta cada pieza?','Nikt jeszcze nie idzie. Poćwiczmy. Ile kosztuje jedna sztuka?']:kto==='paco'&&s[2]==='pan'?PACO:PRZYSZEDL[s[2]],znam=E.moja(NAZWY.indexOf(s[0])%2);
    const cenaZ=t=>{const w=G.slowaZ(t);for(let n=60;n>0;n--){const q=G.slowaZ(G.liczba(n));for(let i=0;i+q.length<=w.length;i++)if(q.every((x,j)=>x===w[i+j]||x==='uno'&&/^una?$/.test(w[i+j])))return n}return 0};
    const koniec=(es,pl,p)=>{E.koniec();G.naGlos(k,es,pl);G.mow(k,es,pl,[{es:'¡Hasta mañana!',pl:'Do jutra!',f:()=>E.dalej(h,e,{w:{prg:s,precio:p}})}],{hist:1})},
      slysz=(t,ost)=>{for(const x of t){const n=cenaZ(x);if(!n||!ost)continue;G.przestan();G.naGlos(null,duza(B().mon(n))+'.',n+' monet.');
        if(n===c)koniec(`${duza(B().mon(n))}. Me parece bien. Lola, ponme uno de los más bonitos.`.replace('uno de los',CO[s[0]][2]==='as'?'una de las':'uno de los').replace('bonitos',CO[s[0]][2]==='as'?'bonitas':'bonitos'),`${n} monet. Niech będzie. Lola, poproszę jedną sztukę, najładniejszą.`,'bien');
        else if(n<c)koniec(`¿Solo ${B().mon(n)}? ¡Pues dame dos! … Lola, ¿por qué me miras así?`,`Tylko ${n}? To poproszę dwie sztuki! … Lola, czemu tak na mnie patrzysz?`,'barato');
        else koniec(`¿${duza(B().mon(n))}? Entonces solo miro. Mirar es gratis.`,`${n} monet? To ja tylko popatrzę. Patrzenie nic nie kosztuje.`,'caro');return true}return false};
    E.trwam(h);G.mow(k,es,pl,[{es:'Lola, ¿cuánto cuestan?',pl:'Lola, ile kosztują?',tem:['Lola','Lola','lola cuánto cuesta cuestan no lo sé'],hist:1,f(){const t=znam?[`${duza(CO[s[0]][0])} cuesta ${B().mon(c)}. Díselo tú, que tienes buena voz.`,`${duza(CO[s[0]][3])}: ${c} monet. Powiedz to ty, masz dobry głos.`]:['Eso lo sabe la otra persona. Se lo he dicho antes.','To wie druga osoba. Jej to już powiedziałam.'];G.naGlos('kram',...t);G.mow('kram',...t,[{es:'Vale.',pl:'Dobrze.',f:pytaj}],{hist:1})}},
      {es:'Un momento.',pl:'Chwileczkę.',tem:['un momento','chwila','espera ahora no'],hist:1,f:()=>{E.koniec();czeka=-20}}],{hist:1,probuj:slysz,slowa:[...LICZBY,'monedas','trece','quince','veinte']})};
  return{npc(){const p=m(),r={kram:lola(E)};if(p?.kto)r[p.kto]=[...MIEJSCE_K(),{v:3.1,smialo:1,dokl:1}];return r},
    opcje:id=>id==='kram'&&!m()?[[['¿Te ayudo a vender?','Pomóc Ci sprzedawać?'],start]]:id==='kram'||id===m()?.kto?[[['¿Cuánto cuestan?','O cenę chodzi?'],pytaj]]:[],miejsce:()=>[KRAM.x,KRAM.z],start,pytaj,
    tyk(dt){const p=m();if(!p||G.otwarte()||hypot(G.ja.x-KRAM.x,G.ja.z-KRAM.z)>5.5)return;czeka+=dt;if(czeka<2.5)return;const q=G.npc[p.kto],[x,z]=MIEJSCE_K();if(q&&hypot(q.x-x,q.z-z)<1.1||czeka>70){czeka=-15;pytaj()}}}}
};

/* ---------- pieniądze za źle wydaną resztę są prawdziwe ---------- */
function reszta(E,c,gra){const {P,DZ,zrob,kartka}=E.G,z=c.z;if(c.w.pago!==E.G.nr()&&!P.vlt)return;
  if(gra&&!P.vlt&&c.w.pago!==undefined){P.vlt=1;P.monety+=8;zrob('handel',{s:'kram',vu:8});DZ.moneta();E.G.zapisz();return}
  if(P.vlt===1&&(c.w.vuelta==='devuelta'||z.pl==='tak')){P.vlt=2;E.G.handel().place('kram',Math.min(8,P.monety));kartka('−8 monedas');E.G.zapisz()}}

let krzyk=60;
export const COMPRA=()=>({id:'compra',kto:'kram',maly:1,po:['plato'],t:['Medio kilo de palabras','Pół kilo słów'],wola:['Oye, ¿sabes pedir con palabras? Aquí todos señalan con el dedo.','Słuchaj, umiesz zamawiać słowami? Tu wszyscy pokazują palcem.'],nag:20,
 tykA:(E,c)=>reszta(E,c,1),
 et:[
 {c:['Lola quiere vender con palabras. Habla con ella en el mercado.','Lola chce sprzedawać słowami. Porozmawiaj z nią na targu.'],kto:'kram',h:h0,p:['¿Me vendes algo?','Sprzedasz mi coś?'],r:[
  ['kram','Las tarjetas de los precios están en blanco. Todos señalan con el dedo, y yo pregunto: «¿Este? ¿Ese? ¿Aquel?».','Karteczki z cenami są puste. Wszyscy pokazują palcem, a ja pytam: „Ten? Tamten? A może tamten dalej?”.',[
   ['Yo te lo pido con palabras.','Ja zamówię słowami.','a',{l:{kram:1}},'Si quieres, hoy te lo pido todo con palabras.'],['¿Y qué haces entonces?','I co wtedy robisz?','b',{},'¿Y qué haces cuando no entiendes el dedo?'],['Mi dedo vende tomates.','Mój palec sprzedaje pomidory.','?']]],
  ['@b','kram','Vendo lo que está más cerca del dedo. Ayer Pedro quería un tomate y se llevó una lechuga.','Sprzedaję to, co jest najbliżej palca. Pedro chciał wczoraj pomidora, a poszedł do domu z sałatą.'],
  ['@a','kram','¡Por fin! La báscula ya funciona. Dime cuánto y de qué, y yo peso exactamente eso.','Nareszcie! Waga już działa. Powiedz, ile i czego, a ja zważę dokładnie tyle.',[['Vale, vamos a probar.','Dobrze, spróbujmy.','>'],['Ahora no puedo.','Teraz nie mogę.','x']]]]},
 {c:['Compra algo en el puesto de Lola. Dile cuánto y de qué. También puedes preguntar los precios.','Kup coś na straganie Loli. Powiedz, ile i czego. Możesz też pytać o ceny.'],sc:'mercado',h:h0},
 {c:['Cuenta la vuelta que te ha dado Lola.','Policz resztę, którą wydała Ci Lola.'],scena:[KRAM.x,KRAM.z,6.5],h:[8,19.5],r:c=>[
  [null,'Lola deja la vuelta en el mostrador y ya mira a otro cliente. Cuentas las monedas: hay ocho de más.','Lola kładzie resztę na ladzie i patrzy już na kogoś innego. Liczysz monety: jest o osiem za dużo.',[
   ['Lola, me has dado ocho monedas de más.','Lola, w tej reszcie jest o osiem monet za dużo.','a',{w:{vuelta:'devuelta'},dec:1,l:{kram:2}},'Lola, creo que te has equivocado con la vuelta: sobran ocho monedas.'],['Gracias. ¡Que tengas un buen día!','Dziękuję. Miłego dnia!','b',{w:{vuelta:'guardada'},dec:1}],['La vuelta da la vuelta al mundo.','Reszta wyrusza dookoła świata.','?']]],
  ['@a','kram','¿Ocho de más? ¡Ay! La báscula pesa bien, pero yo no sé contar cuando hablo. Gracias.','O osiem za dużo? Ojej! Waga waży dobrze, ale ja nie umiem liczyć, kiedy mówię. Dziękuję.','>'],
  ['@b','kram','Igualmente. Qué bien pagas. Contigo da gusto.','Nawzajem. Świetnie płacisz. Miło się z Tobą handluje.','>']]},
 {c:c=>c.m.pr?['Alguien ha oído el pregón. Espera en el puesto y dile el precio.','Ktoś usłyszał okrzyk. Poczekaj przy straganie i powiedz cenę.']:['Ayuda a Lola a inventar un pregón. Ella grita lo que oye.','Pomóż Loli wymyślić okrzyk. Zawoła to, co usłyszy.'],sc:'pregon',h:h0}],
 kon:c=>[c.w.prg?[`Lola grita todos los días: «${okrzyk(c.w.prg)[0]}»`,`Lola woła codziennie: „${okrzyk(c.w.prg)[1]}”`]:['Lola ya vende con palabras.','Lola sprzedaje już słowami.'],
  {bien:['El precio era justo, y el primer cliente volvió por más.','Cena się zgadzała i pierwszy klient wrócił po więcej.'],barato:['Dijiste un precio muy bajo. Lola lo respetó, pero suspiró dos veces.','Cena była za niska. Lola jej dotrzymała, ale westchnęła dwa razy.'],caro:['Dijiste un precio muy alto. Desde entonces, todos vienen a mirar.','Cena była za wysoka. Odtąd wszyscy przychodzą popatrzeć.']}[c.w.precio],
  c.w.vuelta==='devuelta'?['Lola te da la vuelta sin mirar. Se fía de ti.','Lola wydaje Ci resztę bez patrzenia. Ufa Ci.']:['Lola cuenta la caja una y otra vez.','Lola raz po raz przelicza pieniądze w skrzynce.']].filter(Boolean),
 plotka:c=>c.w.vuelta==='guardada'?{kto:'paco',es:'Lola ha contado la caja cinco veces. Le faltan ocho monedas. ¿Tú sabes algo?',pl:'Lola pięć razy liczyła pieniądze. Brakuje jej ośmiu monet. Wiesz coś o tym?',
  tak:['Sí. Las tengo yo. Se las devuelvo.','Tak. Są u mnie. Oddam jej.',['Bien. Ocho monedas pesan poco, pero toda la noche.','Dobrze. Osiem monet waży mało, za to przez całą noc.']],
  brnie:['Habrá sido un ratón.','To pewnie mysz.',['¿Un ratón? Se lo digo a Lola. Ella tiene queso.','Mysz? Powiem Loli. Ona ma ser.']]}:null,
 potem:c=>({kram:c.w.vuelta==='guardada'&&c.z.pl==='brnie'?['He puesto queso al lado de la caja. El ratón no viene. El Zorro, sí.','Obok skrzynki z monetami leży ser. Mysz nie przychodzi. Zorro tak.']:c.w.vuelta==='guardada'&&c.z.pl!=='tak'?['Una, dos, tres… Me faltan ocho. Otra vez: una, dos, tres…','Jedna, dwie, trzy… Brakuje ośmiu. Od nowa: jedna, dwie, trzy…']:c.w.vuelta==='guardada'?['Las ocho monedas han vuelto solas a la caja. Qué educadas.','Osiem monet samo wróciło do skrzynki. Jakie dobrze wychowane.']:['Contigo no cuento la vuelta. ¿Qué te pongo?','Przy Tobie nie liczę reszty. Co podać?']}),
 /* po zadaniu zamawia się głosem zawsze, a okrzyk niesie się po placu */
 opcje:(E,c,id)=>id==='kram'&&E.pora(h0)?[{es:'¿Me pesas una cosa?',pl:'Zważysz mi coś?',f:()=>lada(E)}]:[],
 slysz(E,c,id,t){const z=id==='kram'&&E.pora(h0)&&zamawia(E,t);if(!z)return false;E.G.przestan();lada(E,{od:z});return true},
 zyje(E,c,dt){reszta(E,c);const G=E.G,L=G.npc.kram;if((krzyk-=dt)>0||!c.w.prg||G.otwarte()||!L||!E.pora([9.2,17.8])||hypot(L.x-KRAM.x,L.z-KRAM.z)>2.6)return;const d=hypot(G.ja.x-KRAM.x,G.ja.z-KRAM.z);if(d>16||d<3.2||G.ja.jask)return;krzyk=260;G.rzuca('kram',...okrzyk(c.w.prg),1)}});
