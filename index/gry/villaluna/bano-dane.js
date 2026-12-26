/* Poranna kąpiel w jeziorze: kto, kiedy, którędy i jak pływa oraz co wtedy mówi. Sam ruch liczy bano.js.
   Godziny: t0 – wychodzi z domu, out – wychodzi z wody. brz: brzeg, przy którym się wchodzi; tor: środek, półosie i szybkość pływania (m/s). */
const los=(dz,s)=>{const x=Math.sin(dz*12.9898+s*78.233)*43758.5453;return x-Math.floor(x)};
/* Tylko czasem, a nie co rano. Carmen idzie z koleżankami, kiedy nie ma prania (colada-dane.js: dni parzyste). Pedro pływa bez towarzystwa, a Zorro wtedy, gdy nikogo już nie ma. */
export function kapiel(dz){const r=los(dz,1),l=[];if(r<.30){l.push('maria','ines');if(dz%2===0)l.push('carmen')}else if(r<.52)l.push('pedro');if(los(dz,2)<.26)l.push('ladron');return l}
export const OSOBY={
  maria:{t0:7.55,out:10.25,dom:'maria',bok:1.2,brz:[30.6,70.15],tor:{x:28.0,z:76.3,a:3.7,b:2.4,v:.50},typ:'zabka',kol:[0xd8482e,0xf4ecd8],tw:.59},
  ines:{t0:7.65,out:10.15,dom:'ines',bok:1.2,brz:[31.8,70.45],tor:{x:31.0,z:75.6,a:.9,b:.7,v:.10},typ:'grzbiet',kol:[0x2f6fa0,0xf4ecd8],tw:.335},
  carmen:{t0:8.10,out:10.40,v:2.05,dom:'benito',bok:-1.2,brz:[32.9,70.9],tor:{x:32.7,z:74.0,a:.25,b:.2,v:.05},typ:'chlapie',kol:[0xe0a830,0xf4ecd8],tw:.135},
  pedro:{t0:7.40,out:9.20,dom:'pedro',bok:1.2,brz:[30.4,70.1],tor:{x:27.2,z:80.5,a:6.6,b:1.3,v:.80,kat:2.05},typ:'kraul',kol:[0x4d7a48,0xf4ecd8],tw:.76},
  ladron:{t0:10.25,out:12.15,brz:[36.6,75.4],tor:{x:28.5,z:84.0,a:3.0,b:1.9,v:.32},typ:'oczy'}};
export const CZYN={
  maria:{v:['nadar','pływać'],zd:['María está nadando.','María pływa.']},
  ines:{v:['flotar','unosić się na wodzie'],zd:['Inés está flotando boca arriba.','Inés unosi się na plecach.']},
  carmen:{v:['salpicar','chlapać, pryskać'],zd:['Carmen está salpicando a sus amigas.','Carmen chlapie koleżanki.']},
  pedro:{v:['nadar','pływać'],zd:['Pedro está nadando deprisa.','Pedro szybko pływa.']},
  ladron:{v:['esconderse','chować się'],zd:['El Zorro se está escondiendo en el agua.','El Zorro chowa się w wodzie.']}};
export const WIESZA=n=>({v:['colgar','wieszać'],zd:[`${n} está colgando la toalla.`,`${n} wiesza ręcznik.`]});
export const KLADZIE=n=>({v:['dejar','zostawiać, odkładać'],zd:[`${n} está dejando la toalla en la puerta.`,`${n} zostawia ręcznik przy drzwiach.`]});
export const WCHODZI=n=>({v:['entrar','wchodzić'],zd:[`${n} está entrando en el agua.`,`${n} wchodzi do wody.`]}),WYCHODZI=n=>({v:['salir','wychodzić'],zd:[`${n} está saliendo del agua.`,`${n} wychodzi z wody.`]}),OTRZASA=n=>({v:['sacudirse','otrząsać się'],zd:[`${n} se está sacudiendo el agua.`,`${n} otrząsa się z wody.`]});
/* rano, zanim pójdzie: zaproszenie */
export const ZAPROSZENIA={
  maria:['Hoy nos bañamos en el lago, Inés y yo. ¿Te vienes?','Dziś kąpiemy się w jeziorze, Inés i ja. Idziesz z nami?'],
  ines:['Esta mañana toca lago. El correo puede esperar.','Dziś rano jezioro. Poczta może poczekać.'],
  carmen:['Dejo el molino un rato. Me voy al lago.','Zostawiam na chwilę młyn. Idę nad jezioro.'],
  pedro:['Antes de serrar, un baño en el lago.','Przed piłowaniem kąpiel w jeziorze.']};
/* z wody, do kogoś na brzegu */
export const Z_WODY={
  maria:['¡Métete, que está buenísima!','Właź, woda jest świetna!'],
  ines:['Yo floto. Nadar es otra cosa.','Ja się unoszę. Pływanie to co innego.'],
  carmen:['¡Cuidado, que salpico!','Uwaga, bo chlapię!'],
  pedro:['Aquí no cubre. Un poco más allá, sí.','Tu jest płytko. Kawałek dalej już nie.'],
  ladron:['Aquí no hay nadie. Soy un tronco.','Tu nikogo nie ma. Jestem kłodą.']};
export const PO_KAPIELI={ladron:['No has visto nada.','Niczego tu nie było.']};
export const ZIMNA={
  maria:['Fría, sí. A los tres minutos ni te acuerdas.','Zimna, owszem. Po trzech minutach już się o tym nie pamięta.'],
  ines:['Para las cartas, mala. Para mí, perfecta.','Dla listów zła. Dla mnie idealna.'],
  carmen:['Un poco. Por eso me muevo tanto.','Trochę. Dlatego tyle się ruszam.'],
  pedro:['Fresca. Despierta mejor que el café.','Chłodna. Budzi lepiej niż kawa.'],
  ladron:['Baja la voz. Los troncos no hablan.','Ciszej. Kłody nie mówią.']};
export const CZY_PLYWA={
  maria:['Algunas mañanas, con Inés. Antes de que el sol pique.','Czasem rano, z Inés. Zanim słońce zacznie piec.'],
  ines:['Cuando María me convence. Y me convence casi siempre.','Kiedy María mnie namówi. A namawia prawie zawsze.'],
  carmen:['Si no hay colada, voy con María e Inés.','Jeśli nie ma prania, idę z Maríą i Inés.'],
  pedro:['Algún día, temprano. Así se me va el serrín.','Czasem, wcześnie rano. Spłukuję wtedy trociny.'],
  ladron:['¿Yo? No. ¿Quién te lo ha dicho?','Ja? Nie. Skąd ten pomysł?']};
export const KTO={mar:['En el lago, no sé. Yo tengo el mar entero.','W jeziorze, nie wiem. Ja mam całe morze.'],'*':['María e Inés, algunas mañanas. Vuelven con el pelo mojado.','María i Inés, czasem rano. Wracają z mokrym futrem.']};
