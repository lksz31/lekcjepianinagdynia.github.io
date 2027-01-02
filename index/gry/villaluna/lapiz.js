/* Poprawki w rozmowie: ołówkiem i głosem. Same słowa, bez ekranu i bez importów poza danymi.
   Nad odpowiedzią mieszkańca stoi zawsze to, co naprawdę padło (całe zdanie, także gdy odpowiedź dostała tylko jego część), nigdy wzór,
   do którego gra dopasowała zdanie. Drobiazg (waga 1 z rozumie.js) poprawia sam ołówek. Pewny błąd (waga 2) mieszkaniec poprawia też głosem,
   osobnym krótkim zdaniem przed odpowiedzią: z listy CORREGIR, a gdy tam tego nie ma, «Te entiendo. Mira cómo se dice.» i wzrok na napis.
   Cytatu z poprawionym zdaniem nikt nie mówi, bo nie da się go nagrać. */
import {CORREGIR,CORREGIR_MAX,norm} from './rozmowa-dane.js';
export const MIRA='Te entiendo. Mira cómo se dice.';
const wz=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* wielkie litery z oryginału: «soy Ola» nie może zamienić się w „soy ola” (fala) */
const jak=(w,t)=>t.match(new RegExp(`(?<=[\\p{L}\\d,;:«"] ?)(?<![.!?…] )(?<![\\p{L}\\d])${wz(w)}(?![\\p{L}\\d])`,'iu'))?.[0]||w;
/* to, co widać w napisie i co słyszy druga osoba grająca; q: wynik Rozum.popraw(t) */
export const napis=(t,q)=>q?.napis?q.napis.replace(/[\p{L}]+/gu,w=>jak(w,t)):t;
/* napis w kawałkach: [„s” skreślone | „em” dopisane | '', tekst] */
export function olowek(t,q){const n=napis(t,q);if(!q?.waga||!q.slowa)return[['',n]];
  const o=[],dod=(k,x)=>{if(!x)return;const p=o.at(-1);if(p&&p[0]===k&&!k)p[1]+=x;else o.push([k,x])};let r=n,i=0;
  for(const [a,b,zm] of q.slowa){const A=a?(i?jak(a,t):a[0].toUpperCase()+a.slice(1)):'';i++;if(!b){if(zm&&A){const m=r.match(/^[^\p{L}\d]*/u)[0];dod('',m||(o.length?' ':''));r=r.slice(m.length);dod('s',A);if(r)dod('',' ')}continue}
    const j=r.toLowerCase().indexOf(b.toLowerCase());if(j<0||/[\p{L}\d]/u.test(r.slice(0,j)))return[['',n]];dod('',r.slice(0,j));const x=r.slice(j,j+b.length);r=r.slice(j+b.length);if(zm&&A.toLowerCase()!==x.toLowerCase()){if(A){dod('s',A);dod('',' ')}dod('em',x)}else dod('',x)}
  dod('',r);return o}
/* co mieszkaniec powie o błędzie. umie(id,es): czy lektor ma to w całości */
export function stworzPoprawki({umie=()=>true,teraz=()=>0}={}){const M={};
  return{/* nowa rozmowa */odnowa(id){delete M[id]},stan:id=>M[id],
    /* wołane przy każdej odpowiedzi mieszkańca, bo poprawki nie mogą iść jedna po drugiej. t: zdanie, q: Rozum.popraw(t), es: odpowiedź; cisza: smutek, strach, choroba */
    glos(id,t,q,es,cisza){let m=M[id];if(!m||teraz()-m.t>3||teraz()<m.t)m=M[id]={k:0,n:0,ost:-9};m.k++;m.t=teraz();if(cisza||q?.waga!==2||m.n>=CORREGIR_MAX||m.k-m.ost<2)return'';
      const s=norm(t),l=[CORREGIR.find(c=>c.wz.test(s))?.es,MIRA].filter(Boolean),/* kwestia bez nagrania nie może uciszyć odpowiedzi, którą słychać */slychac=umie(id,es),w=slychac?l.find(x=>umie(id,x+' '+es)):l[0];if(!w)return'';m.ost=m.k;m.n++;return w+' '}}}
