/* Korzenie dookoła pnia. maleza.js ma jeden punkt „la raíz” na całe drzewo, a korzeni jest sześć, więc przy pozostałych karteczka mówiła „el árbol”.
   Tu liczy się miejsce, na które pada wzrok: jeśli to ziemia między pniem a końcami korzeni, chodzi o korzeń. Z siekierą w łapie nic się nie zmienia, bo rąbie się także przy samej ziemi. */
import {SLOWA} from './maleza.js';
const {hypot,sin,cos,tan}=Math;
export function stworzRaices({ja,kam,maleza,S,poznaj,zna,doSiebie}){
  const nazwa=()=>SLOWA.raiz.s[0];
  return{oferty(daje,patrzy,of,wsk){if(ja.jask||ja.narz==='hacha')return;const l=maleza.lista();if(!l)return;
    for(const o of l){if(o.k!=='raiz'||hypot(o.x-ja.x,o.z-ja.z)>3.4||o.d&&o.d.id in (S().ciete||{}))continue;let x,z;
      if(wsk){if(!wsk.z)continue;x=wsk.z.x;z=wsk.z.z}else{if(ja.g>-.25)continue;const r=(kam.position.y-o.y)/tan(-ja.g);x=kam.position.x+sin(ja.k)*r;z=kam.position.z+cos(ja.k)*r}
      const d=hypot(x-o.x,z-o.z);if(d<.30*o.s||d>1.25*o.s||hypot(x-ja.x,z-ja.z)>2.8)continue;const [es,pl,,,,,zd]=nazwa();patrzy.p=[x,o.y+.12,z];patrzy.c=[x,z,2.5];
      daje(.985,()=>{const k=of(es,pl,'Mira',()=>{poznaj(es,pl);doSiebie(zd)});if(zna(es))k.cicho=1;return k})}}}}
