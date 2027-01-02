/* Nić rozmowy po zwierzętach i lalce: po «¿Tienes animales?» pytania «¿Cómo se llaman?», «¿Cuántos años tienen?», «¿Muerden?», «¿Dan leche?» dotyczą ich,
   a nie jakiejś osoby ani nazwy miejsca. Same słowa, bez ekranu; używa tego hilo.js. Kwestie są już nagrane; kto nie wie, mówi to zwykłym zdaniem. */
const RZ='perr[oa]s?|perritos?|cachorros?|gat[oa]s?|gatitos?|vacas?|terneras?|gallinas?|gallos?|pollitos?|cabras?|ovejas?|corderos?|caballos?|burr[oa]s?|cerdos?|conejos?|patos?|gaviotas?|palomas?|pajaros?|loros?|peces|pez|tortugas?|ranas?|ratones|raton|abejas?|erizos?|animal(?:es)?|mascotas?|munec[oa]s?|pepa';
const SZ=new RegExp(` (?:(mis?|tengo|tus?|tienes|su|sus) )?(?:(?:a )?(?:un|una|unos|unas|el|la|los|las|algun|alguna|dos|tres|cuatro|muchos|muchas|otro|otra|mi|mis|tu|tus) )?(${RZ})(?= )`,'g'),OGOLNE=/^(?:animal|mascota)/;
const mn=n=>/s$|^peces$/.test(n),zen=n=>/^(?:perra|gata|vaca|ternera|gallina|cabra|oveja|burra|gaviota|paloma|tortuga|rana|abeja|mascota|muneca|pepa)/.test(n),ZN={munec:'muñec',pajaro:'pájaro',raton:'ratón',ratónes:'ratones'};
const pisz=n=>Object.entries(ZN).reduce((a,[x,y])=>a.replace(x,y),n);
const ostatni=g=>{const l=[...` ${g} `.matchAll(SZ)];if(!l.length)return null;const m=l.at(-1);return{n:m[2],w:m[1]||''}};
/* zd: co mówi osoba grająca, es: co mieszkaniec (oba bez akcentów i znaków) → {n: rzeczownik, ja: zwierzę osoby grającej} albo null */
export function bichoZ(zd,es=''){const a=ostatni(zd),b=ostatni(es);if(!a&&!b)return null;if(a&&!b&&/^no /.test(es)&&/ (?:tienes|teneis) /.test(` ${zd} `))return null;
  const ja=!!a&&/^(?:mis?|tengo)$/.test(a.w)&&(!b||/^(?:tus?|tienes)$/.test(b.w)||!b.w&&b.n===a.n),w=b&&!OGOLNE.test(b.n)?b:a&&!OGOLNE.test(a.n)?a:a||b;return{n:w.n,ja}}
const NIE=['Eso no lo sé.','Pues no lo sé.'],DAJE=/ (?:vacas?|cabras?) leche | (?:gallinas?|patos?) huevos | ovejas? (?:lana|leche) | abejas? miel /;
const SWOJE={maria:[/^vaca/,{dan:'Mucha leche. Y con música, todavía más.',jak:'Las vacas están bien. Comen mucho y hablan poco.',gryzie:'Las vacas están bien. Comen mucho y hablan poco.',donde:'Al lado del establo. Así las oigo.'}],trini:[/^(?:munec|pepa)/,{jak:'Pepa está bien, pero hoy no quiere cenar.'}]};
const P=[['imie',/^(?:(?:como se llaman?|que nombres? tienen?)|tienen? nombres?)$/],['lat',/^(?:cuantos anos|que edad) tienen?$|^(?:es|son) (?:muy |ya )?(?:viej[oa]s?|jovene?s?|mayor(?:es)?)$/],['gryzie',/^(?:no )?(?:muerden?|pican?|aranan?|ladran?|atacan?)(?: mucho| a la gente)?$|^(?:es|son) (?:muy )?(?:peligros[oa]s?|mal[oa]s?|brav[oa]s?)$/],
 ['dan',/^(?:te |os |nos )?(?:dan?|ponen?) (?:mucha |mucho |muchos |bastantes? |buena )?([a-z]+)$/],['jak',/^(?:que|cuanto) comen?(?: mucho)?$|^comen? mucho$|^como (?:estan?|es|son)$|^(?:esta|estan) bien$/],['donde',/^donde (?:estan?|viven?|duermen?|andan?)$/],['ile',/^cuant[oa]s (?:tienes|hay|son)$/],['inne',/^(?:es|son|corren?|juegan?|duermen?|beben?|vuelan?|nadan?|cantan?|saltan?|hablan?|trabajan?)(?: (?:muy|mucho|bien|mal|poco|contigo))?(?: [a-z]+)?$|^de que color (?:es|son)$|^que (?:hacen?|beben?)$/]];
/* g: zdanie bez akcentów, znaków i „y” na początku; k: ile razy ta osoba już tu nie wiedziała → {t: pełne pytanie, es?: gotowa odpowiedź, nw} */
export function oBichu(g,b,id,k=0){const s=g.replace(/ (?:ell[oa]s?|el|ahora|hoy|aqui|alli|todos|todas)$/,'').replace(/^(?:ell[oa]s?) /,''),q=P.find(p=>p[1].test(s));if(!q)return null;const l=mn(b.n),n=pisz(b.n),ten=b.n==='pepa'?'Pepa':`${l?(zen(b.n)?'las':'los'):zen(b.n)?'la':'el'} ${n}`,co=q[0];
  /* „¿es de aquí?”, „¿es la hora?” mówi o czymś innym; liczba musi się zgadzać, chyba że ktoś pyta ogólnie */
  if(co==='inne'&&(/ (?:de|a|la|las|hora|tarde|verdad|posible|normal|importante|caro|cara)$/.test(s)&&!/^de que color/.test(s)||/^(?:es|son) /.test(s)&&/^son /.test(s)!==l))return null;
  const t=co==='imie'?`¿Cómo se llama${l?'n':''} tu${l?'s':''} ${b.n==='pepa'?'muñeca':n}?`:co==='ile'?`¿Cuánt${zen(b.n)?'a':'o'}s ${l?n:n+'s'} tienes?`:`¿${s[0].toUpperCase()+s.slice(1)} ${ten}?`,w=x=>({t,es:x}),nie=()=>({t,es:NIE[id==='luz'?0:k%2],nw:1});
  if(b.ja)return nie();const m=SWOJE[id],moje=m?.[0].test(b.n)?m[1][co]:null;
  if(co==='dan'){const c=s.match(q[1])[1];return DAJE.test(` ${b.n} ${c} `)?w(c==='leche'&&moje||'Claro que sí.'):nie()}
  if(moje)return w(moje);if(co==='ile')return{t};
  /* imiona: swoje psy i koty zna każdy, krowy María, lalkę Trini; o innych mówi się «No tienen nombre.» */
  if(co==='imie')return/^(?:perr|gat|animal|mascota|cachorro)/.test(b.n)||m?.[0].test(b.n)||l&&!/^(?:vaca|munec|pepa)/.test(b.n)?{t}:nie();return nie()}
