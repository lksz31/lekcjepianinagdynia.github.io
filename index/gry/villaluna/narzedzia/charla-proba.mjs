/* Sprawdza dane rozmowy (rozmowa-dane.js): wzory, komplet odpowiedzi, tłumaczenia i powtórki.
   node index/gry/villaluna/narzedzia/charla-proba.mjs */
import * as D from '../rozmowa-dane.js';
const ALL='rosa paco benito carmen nico trini maria ines luis pedro mar duende luz ladron kram salva nuria quique remedios'.split(' ');
let z=0,prz=0,przeciw=0;const blad=(...a)=>{z++;console.log('✗',...a)};
const ton=t=>D.TONO.find(e=>e.wz.test(D.norm(t)))?.id??null;
const ktory=(l,t)=>l.find(e=>e.wz.test(D.norm(t)))?.id??null;
const temat=t=>Object.entries(D.TEMAS).find(([,e])=>e.wz.test(D.norm(t)))?.[0]??null;
/* [zdanie, oczekiwane id albo null] */
const proba=(nazwa,f,lista)=>{for(const [t,id] of lista){id===null?przeciw++:prz++;const r=f(t);if(r!==id)blad(nazwa,JSON.stringify(t),'→',r,'zamiast',id)}};

proba('ton',ton,[
 ['Mi abuela ha muerto','muerte'],['Mi abuelo murió ayer','muerte'],['Se ha muerto mi tío','muerte'],['Mi padre está muerto','muerte'],
 ['Mi perro ha muerto','muerte_animal'],['Se murió mi gato','muerte_animal'],
 ['Me muero de hambre',null],['Estoy muerto de sueño','cansancio'],['Estoy muerta de hambre',null],['Estamos muertos de risa',null],['¿Quién ha muerto?',null],['¿Tu abuelo murió?',null],
 ['Mi madre está enferma','enfermo_otro'],['Mi hermano está en el hospital','enfermo_otro'],['Mi perro está enfermo','enfermo_otro'],['Mi madre no está enferma',null],['¿Tu madre está enferma?',null],
 ['Mi amiga está muy triste','triste_otro'],['Mi hijo está llorando','triste_otro'],
 ['Me gusta mi perro',null],['Mi abuela cocina bien',null],['Mi madre es enfermera',null],
 ['Me duele la cabeza','dolor'],['Estoy enfermo','dolor'],['Tengo fiebre','dolor'],['No me duele nada',null],['No estoy mal',null],
 ['Tengo miedo','miedo'],['Me da mucho miedo el mar','miedo'],['No tengo miedo',null],['¿Tienes miedo?',null],
 ['Estoy cansada','cansancio'],['Tengo mucho sueño','cansancio'],['No estoy cansado',null],
 ['Estoy triste','tristeza'],['Estoy muy sola','tristeza'],['Echo de menos a mi madre','tristeza'],['No estoy triste',null],['Estoy solo un poco cansado',null],['Solo quiero pan',null],['Estoy solo aquí','tristeza'],['Me gusta el sol',null],
 ['Estoy muy contento','alegria'],['He aprobado el examen','alegria'],['Tengo buenas noticias','alegria'],['No estoy contento',null],['¿Estás contento?',null],
 ['Hace mucho calor',null],['Quiero un pan',null],['Hola, ¿qué tal?',null]]);

proba('temat',temat,[
 ['¿Qué hiciste ayer?','ayer'],['¿Qué tal ayer?','ayer'],['Ayer fui al río',null],
 ['¿Qué vas a hacer mañana?','manana'],['¿Qué haces mañana?','manana'],['¿Qué haces por la mañana?',null],
 ['¿Qué has comido?','comida'],['¿Qué comes hoy?','comida'],['¿Qué comiste ayer?',null],
 ['¿Cuál es tu color favorito?','color'],['¿Qué color te gusta?','color'],['Mi color favorito es el azul',null],
 ['¿Te gusta la música?','musica'],['¿Sabes bailar?','musica'],['A mí me gusta la música',null],
 ['¿Tienes perro?','animal'],['¿Tienes animales?','animal'],['Tengo un gato',null],['¿Cuántas gallinas tienes?',null],
 ['¿Sabes cocinar?','cocinar'],['¿Sabes nadar?','nadar'],['¿Y nadas?','nadar'],['No sé nada',null],
 ['¿Café o té?','cafe'],['¿Prefieres té o café?','cafe'],['¿Te doy un café?',null],
 ['¿El mar o la montaña?','mar'],['¿Mar o montaña?','mar'],['Hay un barco en el mar',null]]);

proba('barca',t=>ktory(D.SUELTAS,t),[['¿De qué color es tu barca?','barca'],['¿De qué color es tu casa?',null]]);
proba('o_sobie',t=>ktory(D.SOBRE_MI,t),[['Soy profesora','profesor'],['Soy estudiante','estudiante'],['Estudio español','estudiante'],['Soy enfermero','sanidad'],['No tengo trabajo','sin_trabajo'],['Trabajo en una tienda','oficio'],['Soy vegetariana','vegetariano'],['No soy profesor',null],['¿Eres el maestro?',null]]);
proba('saludo',t=>ktory(D.SALUDOS,t),[['Mucho gusto','mucho_gusto'],['Encantada','mucho_gusto'],['Me llamo Ola','me_llamo'],['Bien, ¿y tú?','bien_y_tu'],['Muy bien, gracias, ¿y usted?','bien_y_tu'],['De nada','de_nada'],['No sé nada de nada',null],['¿Y tú?',null]]);
proba('lugar',t=>ktory(D.LUGARES,t),[['¿Hay un médico?','medico'],['¿Dónde está la iglesia?','iglesia'],['Soy médico',null]]);
proba('pan',t=>D.PAN.wz.test(D.norm(t))?'pan':null,[['Quiero pan','pan'],['¿Me das pan?','pan'],['No quiero pan',null],['Me gusta el pan',null]]);
const popr=t=>D.CORREGIR.find(e=>e.wz.test(D.norm(t)))?.id??null;
proba('poprawka',popr,[['Soy hambre','hambre'],['Estoy mucha sed','sed'],['Soy frío','frio'],['Estoy sueño','sueno'],['Tengo cansado','cansado'],['Soy muy cansada','cansada'],['Yo no gusto café','no_gusto'],['Yo gusto el mar','gusto'],['Yo ir a casa','yo_ir'],['¿Cuántos años eres?','anos_eres'],['Soy veinte años','soy_anos'],['Tú tener pan','tu_tener'],
 ['Mucho gusto',null],['Con mucho gusto',null],['Tengo hambre',null],['Estoy cansado',null],['Soy de hace años',null],['Me gusta el pan',null],['Tengo veinte años',null],['Hace mucho frío',null],['Soy profesora',null]]);
/* żadna poprawka nie może trafić w zwrot nietykalny */
for(const t of ['mucho gusto','encantada','el gusto es mío','hace mucho calor','tengo mucha sed','a mí también','yo tampoco','soy vegetariana','de nada','muy bien, ¿y tú?','me duele la cabeza','me llamo Ola','tengo veinte años','¿tienes frío?','lo siento','¡qué bien!']){przeciw++;
 if(!D.INTOCABLES.some(r=>r.test(D.norm(t))))blad('nietykalne nie łapie',t);if(popr(t))blad('poprawka w nietykalnym',t,popr(t))}

/* komplet i kształt */
const para=(g,q)=>{if(!Array.isArray(q)||q.length!==2||!String(q[0]??'').trim()||!String(q[1]??'').trim())blad('pusta kwestia albo tłumaczenie',g,JSON.stringify(q))};
const bezPowtorek=(g,l)=>{const s=new Set();for(const x of l){if(s.has(x))blad('powtórka',g,x);s.add(x)}};
for(const [t,e] of Object.entries(D.TEMAS)){
 for(const p of ALL)if(!e.odp[p])blad('brak odpowiedzi',t,p);else para(t+' '+p,e.odp[p]);
 for(const p of Object.keys(e.odp))if(!ALL.includes(p))blad('nieznana postać',t,p);
 bezPowtorek(t,Object.values(e.odp).map(q=>q[0]))}
bezPowtorek('id TONO',D.TONO.map(e=>e.id));
for(const e of [...D.TONO,{id:'sigue',...D.SIGUE}])for(const k of ['d','m']){if(!e[k]?.length)blad('pusta lista',e.id,k);else{e[k].forEach(q=>para(e.id,q));bezPowtorek(e.id+' '+k,e[k].map(q=>q[0]))}}
for(const e of [...D.SOBRE_MI,...D.LUGARES]){para(e.id,e.d);para(e.id,e.m);Object.values(e.osoba||{}).forEach(q=>para(e.id,q))}
for(const e of D.SALUDOS){para(e.id,e.m);para(e.id,e.f);Object.values(e.soy||{}).forEach(q=>para(e.id,q))}
for(const e of D.SUELTAS){para(e.id,e.odp);if(!ALL.includes(e.quien))blad('nieznana postać',e.id,e.quien)}
[D.PAN.paco,D.PAN.otros,...Object.values(D.PAN.osoba)].forEach(q=>para('pan',q));
for(const c of [...D.CORREGIR,...D.VACIO]){para(c.id,[c.es,c.pl]);if(c.m)para(c.id,c.m)}
bezPowtorek('poprawki',D.CORREGIR.map(c=>c.es));bezPowtorek('ogólniki',D.VACIO.map(c=>c.es));

if(prz+przeciw<60)blad('za mało przykładów',prz+przeciw);
console.log(`przykłady ${prz}, przeciwprzykłady ${przeciw}, postacie ${ALL.length}, tematy ${Object.keys(D.TEMAS).length}`);
console.log(z?z+' błędów':'wszystko w porządku');process.exit(z?1:0);
