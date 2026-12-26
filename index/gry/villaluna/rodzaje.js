/* Jeden materiał bywa wspólny dla zwykłych siatek, siatek powielanych (InstancedMesh) i takich, które się zginają. Każdy z tych rodzajów ma na karcie inny program,
   więc three przy każdej zmianie rodzaju układa cały opis programu od nowa, kilkadziesiąt razy na klatkę. Tutaj każdy rodzaj dostaje własne „rodzeństwo” materiału:
   obiekt, który wszystko dziedziczy po oryginale (kolory, tekstury, zmiany w trakcie gry), a karta pamięta jego program osobno. Obraz się nie zmienia. */
import {rend} from './silnik.js';
const RODZ=new WeakMap();
const rodzenstwo=(m,k)=>{let t=RODZ.get(m);if(!t)RODZ.set(m,t=[]);let s=t[k];if(!s){s=t[k]=Object.create(m,{_listeners:{value:{},writable:true}});m.addEventListener('dispose',()=>s.dispatchEvent({type:'dispose'}))}return s};
const stare=rend.renderBufferDirect;
rend.renderBufferDirect=function(c,s,g,m,o,gr){const k=(o.isInstancedMesh?o.instanceColor?2:1:o.isSkinnedMesh?3:0)+(g.attributes.color?.itemSize===4?4:0);return stare.call(rend,c,s,g,k&&!m.isShaderMaterial?rodzenstwo(m,k):m,o,gr)};
