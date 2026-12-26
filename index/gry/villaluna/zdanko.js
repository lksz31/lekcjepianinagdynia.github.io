/* Zdanie powiedziane na głos, zanim usłyszy je rozmówca. Pojawia się na kartce i rośnie, dopóki się mówi: pauza na oddech niczego nie ucina.
   Cisza niczego nie wysyła (życzenie OP): zdanie idzie dopiero po słowie «punto», a «perdona» wyrzuca je i zaczyna od nowa (punto.js).
   To samo robią przyciski z tymi słowami oraz Enter i Backspace; ołówkiem można poprawić jedno słowo. */
import {brzmi,odl} from './rozumie.js';import {koniecZdania} from './punto.js';
const PISTA='Di «punto» para terminar o «perdona» para empezar de nuevo.';
/* porównuje się brzmienie, dlatego «vez» to tutaj „bes” */
const slowa=t=>brzmi(t.replace(/[^\p{L}\s]+/gu,' ')).split(/\s+/).filter(Boolean),gol=t=>slowa(t).join('');
const podobne=(a,b)=>{const m=Math.floor(Math.max(a.length,b.length)*.3);return odl(a,b,m)<=m},zaczyna=(a,b)=>b.length>0&&b.every((x,i)=>a[i]===x);
/* przeglądarka powtarza czasem to, co już oddała, a osoba grająca poprawia się, mówiąc od nowa: wtedy zdanie się zastępuje, a nie podwaja */
export function dopisz(cz,t){const n=slowa(t[0]),g=n.join(''),cal=cz.map(q=>q[0]).join(' '),w=cz.at(-1);
  if(w){if(zaczyna(n,slowa(cal))||n.length>1&&podobne(g,gol(cal)))return[t];if(zaczyna(n,slowa(w[0]))||n.length>2&&podobne(g,gol(w[0])))return[...cz.slice(0,-1),t]}
  return[...cz,t]}
export function stworzZdanko({el,gzik,Sluch,DZ,P,zapisz}){
  let Z=null;
  const zyje=()=>!!Z&&Z.d.isConnected&&!Z.d.closest('[hidden]')&&(Z.cz.length>0||!!Z.dalej);
  /* slysz(teksty, true): co z tym zrobi rozmówca; pocz: słowa, które padły, zanim zaczęła się rozmowa */
  function nowe(slysz,pocz){
    const q={cz:[],zeg:0,pod:0,d:el('div','zdanko'),p:el('p','moje'),w:el('p','pista',PISTA)};Z=q;q.p.lang=q.w.lang='es';q.d.hidden=q.w.hidden=true;
    const tekst=()=>{const t=q.cz.map(x=>x[0].trim()).join(' ');return t&&t[0].toUpperCase()+t.slice(1)};
    const lista=()=>{if(q.cz.length<2)return q.cz[0]||[];const pocz=q.cz.slice(0,-1).map(x=>x[0]).join(' ');return q.cz.at(-1).map(x=>`${pocz} ${x}`)};
    const r=el('div','rzad');r.append(gzik('Punto',()=>wyslij(),'wazny'),gzik('Perdona',()=>znowu()));q.d.append(q.p,q.w,r);
    const rys=(dalej='')=>{q.dalej=dalej;const t=tekst();q.p.replaceChildren();if(t)q.p.append(t);if(dalej)q.p.append(t?' ':'',el('em','',dalej));r.hidden=!t;q.d.hidden=!t&&!dalej;/* gdy po zdaniu zapada cisza, kartka przypomina oba słowa; kto już je zna, widzi to dopiero po dłuższej chwili */clearTimeout(q.pod);q.w.hidden=true;if(t&&!dalej)q.pod=setTimeout(()=>{if(Z===q&&q.d.isConnected)q.w.hidden=false},(P.punto||0)<4?1800:9000)};
    /* słowa, których rozpoznawanie jeszcze nie zamknęło, też się liczą */const domknij=()=>{if(q.dalej){q.cz=dopisz(q.cz,[q.dalej]);q.dalej=''}};
    const czysc=()=>{clearTimeout(q.zeg);q.cz=[];rys()};
    function wyslij(){if(q.juz)return false;domknij();if(!q.cz.length)return false;q.juz=1;const l=lista();clearTimeout(q.zeg);clearTimeout(q.pod);if(slysz(l,true)){Sluch.konczy(f);return true}q.juz=0;DZ.nie();czysc();return false}
    function znowu(){czysc();Sluch.znowu(f)}
    /* r: co padło, już bez słowa-polecenia; «perdona» na pustej kartce to zwykłe „przepraszam” */
    function rob(r,t){if(r.co==='perdona'&&(q.cz.length||r.t.length))return czysc();const l=r.co==='perdona'?t:r.t;if(l.length)q.cz=dopisz(q.cz,l);rys();if(r.co==='punto'&&wyslij()){P.punto=(P.punto||0)+1;zapisz()}}
    /* co: polecenie rozpoznane wcześniej (własny słuch gry sprawdza zdanie dwa razy) */
    function f(t,k,co){t=t.filter(x=>x&&x.trim());if(!t.length&&!co||q.juz)return false;clearTimeout(q.zeg);const w=co?{co,t}:koniecZdania(t,k);
      /* polecenie w zdaniu, które przeglądarka jeszcze poprawia: liczy się, gdy przez chwilę nic po nim nie padnie («punto de vista») */
      if(!k){rys((w.co?w.t[0]||'':t[0]).trim());if(w.co)q.zeg=setTimeout(()=>{if(q.juz||Z!==q||!q.d.isConnected)return;q.dalej='';if(Sluch.domknij(f))q.zeg=setTimeout(()=>{if(!q.juz)rob(w,t)},1600);else{rob(w,t);if(w.co==='perdona')Sluch.znowu(f)}},650);return false}
      rob(w,t);return false}
    f.zdanko=1;f.czekaj=()=>clearTimeout(q.zeg);f.mam=()=>q.cz.length>0;if(pocz){q.cz=[[pocz]];rys()}Object.assign(q,{f,tekst,domknij,wyslij,znowu,czysc});return q}
  return{nowe,
    /* ołówek: usłyszane zdanie przechodzi do pola pisania, żeby poprawić w nim jedno słowo */
    zabierz(){if(!zyje())return'';Z.domknij();const t=Z.tekst();Z.czysc();return t},
    klawisz(e){if(!zyje()||e.repeat||e.ctrlKey||e.metaKey)return false;if(e.key==='Enter')Z.wyslij();else if(e.key==='Backspace')Z.znowu();else return false;e.preventDefault();return true},
    stan:()=>Z&&{t:Z.tekst(),n:Z.cz.length,widac:!Z.d.hidden}}}
