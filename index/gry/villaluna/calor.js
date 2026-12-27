/* Kiedy jest upał. Sama pogoda, tak jak w lluvia.js: wynika z numeru dnia, więc każda osoba ma tę samą, a siecią nic nie idzie.
   upalnie(dz) – czy to dzień upału: mniej więcej co trzeci, nigdy w dzień deszczu ani zaraz po nocnym deszczu.
   upal(dz,h) → 0…1, jak gorąco jest teraz; zar(dz,h) – pora, w której domy są zamknięte przed słońcem.
   Ludzi w upale prowadzi siesta.js, okna ventanas.js. W próbach: window.UPAL=1 (każdy suchy dzień) albo 0 (nigdy). */
import {deszczDnia} from './lluvia.js';
const los=(...a)=>{let h=2166136261;for(const c of a.join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296},gl=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
const BLOK=3,OD=2;
const sucho=dz=>{const w=deszczDnia(dz-1);return!deszczDnia(dz)&&!(w&&w.do>dz*24-1)};
export function upalnie(dz){if(dz<OD||!sucho(dz))return false;const W=globalThis.UPAL;if(W!==undefined)return!!W;
  /* w każdej trójce dni jeden: wylosowany, a gdy wtedy pada, następny suchy */
  const b=Math.floor((dz-OD)/BLOK),p=OD+b*BLOK,s=Math.floor(los(b,'upal')*BLOK);for(let i=0;i<BLOK;i++){const d=p+(s+i)%BLOK;if(sucho(d))return d===dz}return false}
export const upal=(dz,h)=>upalnie(dz)?gl(9.3,12,h)*(1-gl(18,20.2,h)):0;
export const zar=(dz,h)=>h>=11.2&&h<19.5&&upalnie(dz);
/* bezchmurne niebo przez cały upalny dzień; rano i wieczorem przechodzi płynnie w zwykłe */
export const czysto=(dz,h)=>upalnie(dz)?gl(4.5,8,h)*(1-gl(20.5,23.8,h)):0;
/* ---------- obraz: wyblakłe niebo, ostre słońce, zamglona dal ---------- */
export function praz(p,c){if(c<.01)return p;const o={...p},l=q=>q.r*.3+q.g*.59+q.b*.11,L=l(p.hor),b=p.hor.clone().setRGB(1.10*L,1.0*L,.86*L);
  o.hor=p.hor.clone().lerp(b,c*.62);o.zen=p.zen.clone().lerp(p.hor,c*.20);o.sl=p.sl.clone().lerp(b.clone().setRGB(1,.93,.78),c*.45);o.mo=p.mo*(1+c*.07);o.mg=p.mg+c*.00034;o.eks=p.eks*(1+c*.05);return o}
/* Powietrze drży nad rozgrzaną ziemią: przesunięcie obrazu tylko tam, gdzie jest daleko i blisko linii horyzontu. Dokłada je przejście `kopia`
   w malarstwo.js, więc nie kosztuje żadnego rysowania; dalM pochodzi z KOD_MGLY. */
export const ZAR={uZa:{value:0},uZt:{value:0}};
export const KOD_ZAR=`uniform float uZa,uZt;
  vec2 zar(vec2 uv,sampler2D tg,mat4 odwr,mat4 swi){if(uZa<.01)return uv;float z=dalM(textureLod(tg,uv,0.).r,odwr);vec4 q=odwr*vec4(uv*2.-1.,1.,1.);vec3 d=normalize((swi*vec4(q.xyz/q.w,0.)).xyz);
    float a=uZa*smoothstep(16.,70.,z)*smoothstep(.13,.01,abs(d.y+.015));if(a<.01)return uv;float az=atan(d.x,d.z),y=d.y;
    float w=sin(y*430.-uZt*5.2+1.7*sin(az*47.+uZt*.9))+.6*sin(y*910.-uZt*8.1+az*83.);
    vec2 o=uv+vec2(.00135,.0008)*w*a;return dalM(textureLod(tg,o,0.).r,odwr)<z*.55?uv:o;}`;
