/* Granie: bębenek Duende stoi pod ścianą przy jego drzwiach, a znika stamtąd tylko wtedy, gdy Duende ma go w łapach. */
import * as X from './silnik.js';
import {DOMY} from './izby.js';
import {bebenek,pasekLezy} from './instrumentos.js';
const {scena,grupa,cele}=X;
export function stworzMusica({npc,poznaj}){
  let g=null;const GDZIE=[3.22,3.26];                      // przy ścianie obok drzwi Duende, w układzie domu
  function zbuduj(){if(!DOMY.duende)return;const p=DOMY.duende.na(GDZIE[0],GDZIE[1],0);g=grupa(()=>{bebenek();pasekLezy()});g.position.set(p.x,X.H(p.x,p.z),p.z);g.rotation.y=DOMY.duende.ry+.3;g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});scena.add(g)}
  const gra=q=>q?.zaj?.m==='duende1';
  return{tyk(){if(!g){zbuduj();if(!g)return}g.visible=!(gra(npc.duende)&&npc.duende.jest)},
    oferty(daje,patrzy,of){if(!g?.visible)return;const p=g.position;daje(patrzy(p.x,p.y+.12,p.z,3,.2,[.16,.14,.16]),()=>of('el tambor','bębenek','Tócalo',()=>poznaj('el tambor','bębenek',['La piel responde bajito, como si durmiera.','Skóra odpowiada cicho, jakby spała.'])))},
    cele:()=>g?.visible?[{es:'el tambor',pl:'bębenek',p:g.position.clone().setY(g.position.y+.12),r:.16}]:[],stan:()=>g&&{x:g.position.x,y:g.position.y,z:g.position.z,jest:g.visible}}}
