/* Czy każde słowo z kwestii mieszkańców ma hasło w słowniku (dotknięte coś pokazuje). Uruchomienie:
     node narzedzia/slowa-proba.mjs                       pytania.js, saber.js, krewni.js i rozmowa-dane.js z folderu gry
     node narzedzia/slowa-proba.mjs plik.js plik2.js      inne pliki, np. wyjęte z cudzej gałęzi przez git show
   Brak choć jednego hasła kończy próbę kodem 1. */
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {basename} from 'node:path';
import {GRA,Slownik} from './slownik-node.mjs';
const podane=process.argv.slice(2),pliki=podane.length?podane:['pytania.js','saber.js','krewni.js','rozmowa-dane.js'].map(p=>fileURLToPath(new URL(p,GRA)));
const bezA=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0303\u0308]/g,''),GOLE=new Set([...Slownik.wszystkie().keys()].map(bezA));
/* wszystkie napisy z pliku, bez komentarzy; wstawki ${…} wypadają, bo to nazwy i imiona brane skądinąd */
const NAPIS=/\/\*[\s\S]*?\*\/|'((?:\\.|[^'\\\n])*)'|`((?:\\.|[^`\\])*)`/g,bezWstawek=t=>{for(let p='';p!==t;){p=t;t=t.replace(/\$\{[^{}]*\}/g,' ')}return t.replace(/\\(.)/g,'$1')};
/* wzory, kod, polskie tłumaczenia i polecenie dla modelu to nie kwestie */
const obce=t=>/[ąćęłńśźż„”=|\[\]{}<>]|\(\?|^(NF[DC]$|\.\/|Eres\s+,|\(Ya has )/.test(t)||!/\p{L}{2}/u.test(t),jest=w=>Slownik.znajdz(w).length>0;
/* skróty z kodu: osoba, początek słowa we wzorze, klucz rzeczy */const KLUCZE=new Set(['kram','content','prismatico','ustan']);
let braki=0,razem=0;
for(const p of pliki){if(!fs.existsSync(p)){console.log(basename(p)+': nie ma go na tej gałęzi, pominięty');continue}
  const B=new Map(),zr=fs.readFileSync(p,'utf8');let n=0,kon=-9;/* kon: gdzie skończył się ostatni napis po hiszpańsku */
  for(const m of zr.matchAll(NAPIS)){const t=bezWstawek(m[1]??m[2]??'').trim();if(obce(t))continue;
    const sl=t.match(/\p{L}+/gu),duza=/^[\s«…]*[¿¡A-ZÁÉÍÓÚÑ]/.test(t);if(!duza&&sl.length<2)continue;
    /* zdanie małą literą bywa kluczem pisanym bez akcentów, więc tam wystarcza słowo różniące się akcentem */
    const zle=sl.filter(w=>!jest(w)&&!KLUCZE.has(w)&&(duza||!GOLE.has(bezA(w)))),para=/^\s*,\s*(pl:)?\s*$/.test(zr.slice(kon,m.index));
    /* po polsku: kilka obcych słów naraz albo drugi napis z pary [hiszpański, polski] */
    if(zle.length>1&&zle.length*3>=sl.length||para&&zle.length*2>=sl.length)continue;
    n++;kon=m.index+m[0].length;for(const w of zle)if(!B.has(w.toLowerCase()))B.set(w.toLowerCase(),t)}
  console.log(`${basename(p)}: napisów po hiszpańsku ${n}, słów bez hasła ${B.size}`);for(const [w,z] of B)console.log('  '+w+' | '+z.slice(0,90));razem+=n;braki+=B.size}
if(!razem)console.log('nie znaleziono żadnej kwestii: sprawdź ścieżki');
process.exit(braki||!razem?1:0);
