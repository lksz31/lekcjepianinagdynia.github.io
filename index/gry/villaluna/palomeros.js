/* Rodzina z domu numer 10 (los Palomeros): plan dnia, remont i zupa pod drzwiami. Dom: palomeros-dom.js, teksty: palomeros-dane.js. */
import {WIEDZA,RETRETE} from './pytania.js';
import {WIEDZA_P,O_NICH} from './palomeros-dane.js';
Object.assign(WIEDZA,WIEDZA_P);for(const [a,b,t] of O_NICH)(WIEDZA[a].am??={})[b]=t;
Object.assign(RETRETE,{salva:'palomar',nuria:'palomar',quique:'palomar'});
