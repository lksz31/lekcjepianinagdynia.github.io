/* Zdanie powiedziane na głos, zanim usłyszy je rozmówca. Pojawia się na kartce i rośnie, dopóki się mówi: pauza na oddech niczego nie ucina.
   Można je zatwierdzić («Eso es», Enter), powiedzieć jeszcze raz («Otra vez», Backspace) albo poprawić ołówkiem; oba polecenia da się też
   powiedzieć. Po chwili ciszy zdanie idzie samo, chyba że ktoś właśnie sprawdza w nim słowo. */
import {brzmi,odl} from './rozumie.js';
/* porównuje się brzmienie, dlatego «vez» to tutaj „bes” */
const slowa=t=>brzmi(t.replace(/[^\p{L}\s]+/gu,' ')).split(/\s+/).filter(Boolean),gol=t=>slowa(t).join(''),TAK=/^(si )?eso es$/,NIE=/^(no )?otra bes$/;
const podobne=(a,b)=>{const m=Math.floor(Math.max(a.length,b.length)*.3);return odl(a,b,m)<=m},zaczyna=(a,b)=>b.length>0&&b.every((x,i)=>a[i]===x);
/* przeglądarka powtarza czasem to, co już oddała, a osoba grająca poprawia się, mówiąc od nowa: wtedy zdanie się zastępuje, a nie podwaja */
export function dopisz(cz,t){const n=slowa(t[0]),g=n.join(''),cal=cz.map(q=>q[0]).join(' '),w=cz.at(-1);
  if(w){if(zaczyna(n,slowa(cal))||n.length>1&&podobne(g,gol(cal)))return[t];if(zaczyna(n,slowa(w[0]))||n.length>2&&podobne(g,gol(w[0])))return[...cz.slice(0,-1),t]}
  return[...cz,t]}
export function stworzZdanko({el,gzik,Sluch,DZ,zajete}){
  let Z=null;
  const zyje=()=>!!Z&&Z.d.isConnected&&!Z.d.closest('[hidden]')&&(Z.cz.length>0||!!Z.dalej);
  /* slysz(teksty, true): co z tym zrobi rozmówca; ocen(teksty) → jak bardzo to któraś ze spodziewanych odpowiedzi */
  function nowe(slysz,ocen){
    const q={cz:[],zeg:0,d:el('div','zdanko'),p:el('p','moje')};Z=q;q.p.lang='es';q.d.hidden=true;
    const tekst=()=>{const t=q.cz.map(x=>x[0].trim()).join(' ');return t&&t[0].toUpperCase()+t.slice(1)};
    const lista=()=>{if(q.cz.length<2)return q.cz[0]||[];const pocz=q.cz.slice(0,-1).map(x=>x[0]).join(' ');return q.cz.at(-1).map(x=>`${pocz} ${x}`)};
    const r=el('div','rzad');r.append(gzik('Eso es',()=>wyslij(),'wazny'),gzik('Otra vez',()=>znowu()));q.d.append(q.p,r);
    const rys=(dalej='')=>{q.dalej=dalej;const t=tekst();q.p.replaceChildren();if(t)q.p.append(t);if(dalej)q.p.append(t?' ':'',el('em','',dalej));r.hidden=!t;q.d.hidden=!t&&!dalej};
    const plan=ms=>{clearTimeout(q.zeg);q.zeg=setTimeout(()=>{if(Z!==q||!q.d.isConnected||q.d.closest('[hidden]'))return;zajete()?plan(1500):wyslij()},ms)},/* słowa, których rozpoznawanie jeszcze nie zamknęło, też się liczą */domknij=()=>{if(q.dalej){q.cz=dopisz(q.cz,[q.dalej]);q.dalej=''}};
    const czysc=()=>{clearTimeout(q.zeg);q.cz=[];rys()};
    function wyslij(){if(q.juz)return false;domknij();if(!q.cz.length)return false;q.juz=1;const l=lista();clearTimeout(q.zeg);if(slysz(l,true)){Sluch.konczy(f);return true}q.juz=0;DZ.nie();czysc();return false}
    function znowu(){czysc();Sluch.znowu(f)}
    function f(t,k){t=t.filter(x=>x&&x.trim());if(!t.length||q.juz)return false;
      if(!k){rys(t[0].trim());plan(6000);return false}
      const s=slowa(t[0]).join(' ');if(q.cz.length&&TAK.test(s)){wyslij();return false}if(q.cz.length&&NIE.test(s)){czysc();return false}
      q.cz=dopisz(q.cz,t);rys();plan(ocen(lista())>=.8?1700:3500);return false}
    f.zdanko=1;Object.assign(q,{f,tekst,domknij,wyslij,znowu,czysc});return q}
  return{nowe,
    /* ołówek: usłyszane zdanie przechodzi do pola pisania, żeby poprawić w nim jedno słowo */
    zabierz(){if(!zyje())return'';Z.domknij();const t=Z.tekst();Z.czysc();return t},
    klawisz(e){if(!zyje()||e.repeat||e.ctrlKey||e.metaKey)return false;if(e.key==='Enter')Z.wyslij();else if(e.key==='Backspace')Z.znowu();else return false;e.preventDefault();return true},
    stan:()=>Z&&{t:Z.tekst(),n:Z.cz.length,widac:!Z.d.hidden}}}
