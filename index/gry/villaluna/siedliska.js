/* Gdzie żyją drobne zwierzęta (życzenie OP: „zwierzęta typu żółw czy mrówki nie mają być w jednym losowym miejscu”).
   Każdy skrawek ziemi ma swoje siedlisko (klasa): brzeg wody, łąka krów, trawa, kwiaty, ziemia pod drzewem, gaj oliwny, sucha ziemia, droga, błoto, piasek, bruk.
   Kto tam teraz wychodzi, zależy od siedliska, pory dnia i pogody (SIEDL). Ślimaki po deszczu i w rosie, świerszcze wieczorem w trawie, żuki u krów, żaby przy wodzie.
   Wszystko wynika z numeru dnia, godziny i miejsca, więc dwie osoby obok siebie widzą to samo i nic nie idzie siecią. Rysuje robaczki.js, miejsca stałe: siedliska-dane.js. */
import {deszcz} from './lluvia.js';
import {trawaTu,odDrogi,PLAC,MORZE} from './silnik.js';
import {mokroD} from './dorzecze.js';import {jezD,bagD} from './kras.js';import {LAKA} from './obora.js';import {MURY,ZABY} from './siedliska-dane.js';
const {sin,cos,floor,hypot}=Math;
export const h3=(a,b,c)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s)};
/* pora dla zwierząt: 'deszcz', 'mokro' (do pięciu godzin po nim), 'noc', 'rano' (rosa) albo 'dzien' */
export function stan(dz,h){const T=dz*24+h;dz=floor(T/24);h=T-dz*24;const d=deszcz(dz,h);return d.pada>.12?'deszcz':d.po!==null&&d.po<5||d.pada?'mokro':h>20.2||h<5.3?'noc':h<9.2?'rano':'dzien'}
/* doba zwierząt zmienia się przed świtem, nie o północy */
export const doba=(dz,h)=>floor((dz*24+h-4.8)/24);
/* pięć zegarów, które różnią się o pół godziny: zwierzęta chowają się i wychodzą po kolei, a nie wszystkie naraz */
export const ZEGARY=5,zegary=(dz,h)=>Array.from({length:ZEGARY},(_,i)=>{const H=h+(i-2)*.24;return{st:stan(dz,H),d:doba(dz,H)}});

/* siedlisko → pora → [jak gęsto, kto] */
const E=(s,l)=>({s,l:l.split(' ')});
const PIASEK=E(.12,'cangrejo cangrejo mosca'),BLOTO=E(.5,'lombriz gusano lombriz mosca escarabajo'),BLOTO_N=E(.5,'lombriz babosa lombriz gusano rana'),BRUK=E(.03,'mosca arana'),BRUK_M=E(.05,'caracol lombriz');
const SIEDL={
  brzeg:{rano:E(.18,'rana rana caracol libelula'),dzien:E(.17,'rana rana libelula'),noc:E(.20,'rana rana rana babosa'),mokro:E(.26,'rana rana caracol babosa'),deszcz:E(.22,'rana rana caracol')},
  laka:{rano:E(.24,'escarabajo escarabajo caracol mariquita'),dzien:E(.28,'escarabajo escarabajo escarabajo mosca saltamontes'),noc:E(.22,'grillo grillo escarabajo'),mokro:E(.26,'lombriz caracol escarabajo babosa'),deszcz:E(.18,'lombriz caracol')},
  trawa:{rano:E(.24,'caracol mariquita saltamontes arana babosa'),dzien:E(.25,'saltamontes saltamontes mariquita mariposa oruga arana'),noc:E(.17,'grillo grillo arana babosa escarabajo'),mokro:E(.28,'caracol caracol babosa lombriz mariquita'),deszcz:E(.22,'caracol caracol lombriz babosa')},
  kwiaty:{rano:E(.26,'mariquita caracol oruga'),dzien:E(.32,'mariposa mariposa mariquita saltamontes'),noc:E(.18,'grillo arana'),mokro:E(.28,'caracol mariquita babosa'),deszcz:E(.18,'caracol babosa')},
  las:{rano:E(.20,'babosa oruga escarabajo arana'),dzien:E(.20,'escarabajo ciempies arana oruga'),noc:E(.20,'ciempies babosa escarabajo'),mokro:E(.28,'babosa caracol ciempies lombriz'),deszcz:E(.20,'babosa caracol lombriz')},
  gaj:{rano:E(.18,'caracol mariquita saltamontes'),dzien:E(.20,'saltamontes mariposa arana oruga'),noc:E(.17,'grillo grillo escarabajo arana'),mokro:E(.28,'caracol caracol babosa lombriz'),deszcz:E(.20,'caracol lombriz')},
  ziemia:{rano:E(.14,'escarabajo caracol arana'),dzien:E(.13,'saltamontes escarabajo arana'),noc:E(.13,'grillo escarabajo ciempies arana'),mokro:E(.20,'lombriz lombriz caracol ciempies'),deszcz:E(.18,'lombriz caracol')},
  droga:{rano:E(.07,'escarabajo caracol'),dzien:E(.06,'escarabajo saltamontes'),noc:E(.08,'escarabajo grillo'),mokro:E(.18,'lombriz caracol'),deszcz:E(.14,'lombriz caracol')},
  bloto:{rano:BLOTO,dzien:BLOTO,noc:BLOTO_N,mokro:BLOTO_N,deszcz:BLOTO_N},piasek:{rano:PIASEK,dzien:PIASEK,noc:PIASEK,mokro:PIASEK,deszcz:PIASEK},bruk:{rano:BRUK,dzien:BRUK,noc:BRUK,mokro:BRUK_M,deszcz:BRUK_M}};
{let n=1;for(const k in SIEDL)for(const p in SIEDL[k])SIEDL[k][p].nr??=n++}
/* kto mieszka w komórce (a,b); każdy skrawek łąki (6 × 6 komórek) ma danego dnia swoich dwóch, trzech stałych bywalców */
export function lokator(kl,a,b,{st,d}){const q=SIEDL[kl]?.[st];if(!q||h3(a,b,d*3.7+q.nr*5.3)>q.s)return null;const u=floor(a/6),v=floor(b/6),i=floor(h3(a,b,d*1.3+q.nr)*3);return q.l[floor(h3(u*1.7+i*5.3,v*2.3+i,d*2.9+q.nr)*q.l.length)]}

const wielokat=(l,x,z)=>{let w=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const [a,b]=l[i],[c,d]=l[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)w=!w}return w};
/* Drzewa i kwiaty stoją na telefonie gdzie indziej (jest ich mniej), dlatego siedlisko nie pyta o nie, tylko o obszar: inaczej dwie osoby widziałyby co innego.
   LASY: środek i promienie kęp drzew z rosliny() w swiat.js; GAJ: dwanaście oliwek pod wzgórzem; LAWENDA: pole przy kanionie. */
const LASY=[[-90,72,36,36],[-112,30,34,34],[42,84,30,24],[155,14,30,26],[-20,122,52,26],[-66,106,30,13],[18,106,26,15],[102,58,22,22],[68,122,30,20],[-88,8,24,18],[112,14,18,26],[-24,86,18,12],[170,110,36,46],[-150,0,50,50]],GAJ=[-75.5,-49,-9.5,11.5],LAWENDA=[36,56,-16.5,-2];
const wProst=([a,b,c,d],x,z)=>x>a&&x<b&&z>c&&z<d,wLesie=(x,z)=>LASY.some(([a,b,c,d])=>((x-a)/c)**2+((z-b)/d)**2<1)&&h3(floor(x/4.6),floor(z/4.6),31)<.6,wKwiatach=(x,z)=>wProst(LAWENDA,x,z)||h3(floor((x+z*.3)/6.5),floor((z-x*.3)/6.5),32)<.22;
/* siedlisko w tym miejscu; blota: kałuże błota z własną wysokością (na), woda(x,z): czy tam stoi woda */
export function siedlisko(x,z,y,blota,woda){const m=mokroD(x,z);if(m<.15)return null;for(const [a,b,r,na] of blota)if(hypot(x-a,z-b)<r*.9)return{kl:'bloto',na};if(m<.6)return{kl:'bloto'};
  if(hypot(x,z)<PLAC)return{kl:'bruk'};if(y<MORZE+.25)return null;if(y<MORZE+2.2&&z<-50)return{kl:'piasek'};
  if(m<2.6||x>10&&x<92&&z>45&&z<92&&(jezD(x,z)<2.4||bagD(x,z)<1.6))return{kl:'brzeg'};for(let i=0;i<6;i++){const X=x+cos(i*1.047)*1.7,Z=z+sin(i*1.047)*1.7;if(woda(X,Z)&&Z>-50)return{kl:'brzeg'}}
  if(wielokat(LAKA.l,x,z))return{kl:'laka'};if(odDrogi(x,z,1)<1.2)return{kl:'droga'};if(wProst(GAJ,x,z))return{kl:'gaj'};if(wLesie(x,z))return{kl:'las'};if(trawaTu(x,z)<.4)return{kl:'ziemia'};return{kl:wKwiatach(x,z)?'kwiaty':'trawa'}}

/* stali mieszkańcy murków, pni i poboczy (slowa.js) też mają swoje pory; kogo tu nie ma, ten jest zawsze */
const PORY={caracol:'rano noc mokro deszcz',babosa:'rano noc mokro deszcz',lombriz:'noc mokro deszcz',lagartija:'dzien',mariposa:'dzien',libelula:'rano dzien',avispa:'dzien',saltamontes:'rano dzien',mosca:'rano dzien',grillo:'noc',mariquita:'rano dzien noc mokro',oruga:'rano dzien noc mokro',arana:'rano dzien noc mokro'};
export const maPore=(n,kl,st)=>kl==='bloto'||!PORY[n]||PORY[n].includes(st);
/* mur nr i: jaszczurka, gdy grzeje w niego słońce (albo grzało przed chwilą), ślimak, gdy jest mokro; nigdy oboje naraz, bo to ten sam sprawdzony kawałek muru */
export function naMurze(n,i,{st,d},h){if(n==='lagartija'){if(st!=='dzien'||h3(i,d,3)>.72)return false;const m=MURY[i][6],g=floor(h)-7;return m[g]==='1'||m[g-1]==='1'&&h%1<.6}
  return h3(i,d,8)<(st==='mokro'||st==='deszcz'?.62:st==='rano'||st==='noc'?.20:0)}
/* mysz: w dzień rzadko, po zmroku częściej */
export const mysz=(i,{st,d})=>h3(i,d,14)<(st==='noc'?.8:st==='deszcz'?.1:.35);
/* do prób (narzedzia/zwierzeta.cjs) */export const TABELA=SIEDL;
export const zabyKolo=p=>ZABY.reduce((a,b)=>hypot(a[0]-p.x,a[1]-p.z)<hypot(b[0]-p.x,b[1]-p.z)?a:b);
