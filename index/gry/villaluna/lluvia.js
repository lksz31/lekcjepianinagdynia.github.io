/* Kiedy pada. Sama pogoda, bez obrazu i dźwięku: wynika z numeru dnia, więc każda osoba ma tę samą, a siecią nic nie idzie.
   deszcz(dz,h) → {pada: 0…1 (siła deszczu teraz), idzie: ile godzin gry do deszczu (0 = już pada, null = w ciągu 12 godzin nic),
                   po: ile godzin minęło od końca ostatniego (null = ponad 8), od, do: początek i koniec w godzinach od początku gry, moc: .5…1}
   Lato nad morzem: pada raz na mniej więcej cztery dni, po południu albo wieczorem, nigdy w porze lekcji, barki ani wspólnego grania.
   Ludzi przed deszczem prowadzi refugio.js. W próbach: window.DESZCZ={od,do,moc} (godziny od początku gry) zamiast losowania. */
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
/* 0: ludzie nie szykują się na deszcz, bo nie ma go jeszcze na obrazie; 1: działa wszystko */
export const JEST=0;
const BLOK=4,pamiec=new Map();
/* deszcz, który zaczyna się tego dnia: {od, do, moc} w godzinach od początku gry, albo null */
export function deszczDnia(dz){const W=globalThis.DESZCZ;if(W)return Math.floor(W.od/24)===dz?{moc:.8,...W}:null;if(!JEST||dz<3)return null;if(pamiec.has(dz))return pamiec.get(dz);
  const b=Math.floor((dz-3)/BLOK),u=n=>los(b,n,'deszcz');let r=null;if(dz===3+b*BLOK+Math.floor(u('d')*3)){const gra=dz%3===0,noc=!gra&&u('n')<.28,h=gra?14.95+u('h')*.5:noc?20.6+u('h')*2.2:15+u('h')*2.9,dl=gra?.9+u('l'):1.1+u('l')*1.5;r={od:dz*24+h,do:dz*24+h+dl,moc:.5+.5*u('m')}}
  if(pamiec.size>40)pamiec.clear();pamiec.set(dz,r);return r}
const kl=x=>x<0?0:x>1?1:x;
export function deszcz(dz,h){const T=dz*24+h,o={pada:0,idzie:null,po:null,od:null,do:null,moc:0};for(const d of [dz-1,dz,dz+1]){const r=deszczDnia(d);if(!r)continue;
    if(T>=r.od&&T<r.do)return{pada:kl(Math.min((T-r.od)/.3,(r.do-T)/.45))*r.moc,idzie:0,po:null,...r};
    if(T<r.od&&r.od-T<12&&o.idzie===null)Object.assign(o,{idzie:r.od-T,...r});else if(T>=r.do&&T-r.do<8)o.po=T-r.do}return o}
