/* Polecenia dla Bruna: jak brzmią, co z nich zostaje w dzienniku i co mówi przy nich Quique. Zachowanie psa: perro-ordenes.js.
   Tryb rozkazujący jest tu celem nauki, więc na „siéntese”, „sentarse” i „quieta” pies też jakoś odpowiada, a Quique mówi, co jest nie tak.
   Nowe polecenie: wiersz w ORDENES (r – wzór na całym zdaniu bez akcentów i bez imienia), zdania w sluch/zdania.txt, temat w tematy.js.
   Quique mówi: [po hiszpańsku, po polsku]; nagrania: sesje/nagrania-ordenes.txt */
export const ORDENES={
 ven:{r:/^(ven|ven aqui|ven aca|aqui|ven conmigo|ven ven|ven chico|a mi lado|acercate)$/,ud:/^(venga aqui|venga aca|acerquese)$/,inf:/^(venir|venir aqui)$/,es:'¡Ven!',sl:['ven','chodź'],zd:['Bruno, ven aquí.','Bruno, chodź tutaj.']},
 sienta:{r:/^(sientate|sienta|sientate ahi|sientate aqui|sientate bruno)$/,ud:/^(sientese|sientese aqui)$/,inf:/^(sentar|sentarse|sentarte)$/,es:'¡Siéntate!',sl:['siéntate','usiądź; siad!'],zd:['¡Siéntate, Bruno!','Siad, Bruno!']},
 quieto:{r:/^(quieto|quieto ahi|quieto aqui|espera|espera ahi|espera aqui|esperame|esperame aqui|quedate|quedate ahi|quedate aqui|quedate quieto|estate quieto|no te muevas)$/,ud:/^(espere|espere aqui|quedese ahi|quedese aqui)$/,inf:/^(esperar|quedarse|quedarse quieto)$/,ona:/^(quieta|quieta ahi|quedate quieta|estate quieta)$/,es:'¡Quieto!',sl:['quieto','nie ruszaj się; zostań!'],zd:['Quieto, Bruno. Espera.','Zostań, Bruno. Czekaj.']},
 tumba:{r:/^(tumbate|tumba|tumbate ahi|tumbate aqui|echate|acuestate|al suelo|abajo)$/,ud:/^(tumbese|echese|acuestese)$/,inf:/^(tumbar|tumbarse|echarse|acostarse)$/,es:'¡Túmbate!',sl:['túmbate','połóż się'],zd:['Bruno, túmbate un rato.','Bruno, połóż się na chwilę.']},
 pata:{r:/^(la pata|la patita|pata|dame la pata|dame la patita|da la pata|dame la mano|choca)$/,ud:/^(deme la pata)$/,inf:/^(dar la pata)$/,es:'¡La pata!',sl:['dame la pata','daj łapę'],zd:['Bruno, dame la pata.','Bruno, daj łapę.']},
 busca:{r:/^(busca|busca el palo|buscalo|trae|trae el palo|traelo|traemelo|busca busca|corre busca|ve a por el palo|ve a por el)$/,ud:/^(busque|busque el palo|traiga el palo)$/,inf:/^(buscar|traer|buscar el palo)$/,es:'¡Busca!',sl:['busca','szukaj!'],zd:['¡Busca el palo, Bruno!','Szukaj patyka, Bruno!']},
 vete:{r:/^(vete|vete con quique|con quique|ve con quique|vuelve con quique|ya puedes irte|libre|vete a casa|a casa|fuera)$/,ud:/^(vayase|vaya con quique)$/,inf:/^(ir|irse|irse con quique)$/,es:'¡Vete!',sl:['vete','idź sobie; idź już'],zd:['Vete con Quique, Bruno.','Idź do Quique, Bruno.']},
 bien:{r:/^(muy bien |bien |asi )*(muy bien|bien|que bien|bien hecho|asi|buen perro|muy buen perro|buen chico|que bueno eres|que buen perro|que perro mas bueno|eres muy bueno|perro bueno|guapo|que guapo|bravo)$/,ona:/^(buena perra|buena chica|muy buena perra)$/,es:'¡Muy bien!',sl:['buen perro','dobry pies'],zd:['¡Muy bien! ¡Buen perro!','Bardzo dobrze! Dobry pies!']}};
/* „ty” i „pan”: tak mówi się do Bruna i tak mówi się do kogoś obcego */
const TU={ven:['ven','venga'],sienta:['siéntate','siéntese'],quieto:['espera','espere'],tumba:['túmbate','túmbese'],pata:['dame','deme'],busca:['busca','busque'],vete:['vete','váyase']},
 INF={ven:'Venir',sienta:'Sentarse',quieto:'Esperar',tumba:'Tumbarse',pata:'Dar la pata',busca:'Buscar',vete:'Irse'};
export const R_USTED=co=>[`«${TU[co][1][0].toUpperCase()+TU[co][1].slice(1)}» es para el médico. A Bruno, «${TU[co][0]}».`,`„${TU[co][1]}” mówi się do lekarza. Do Bruna „${TU[co][0]}”.`],
 R_INF=co=>[`«${INF[co]}» no es una orden. «${ORDENES[co].es}», sí.`,`„${INF[co]}” to nie jest polecenie. „${ORDENES[co].es}” już tak.`],
 R_ONA={quieto:['«Quieta» es para una perra. Bruno es chico: «quieto».','„Quieta” mówi się do suczki. Bruno to chłopak: „quieto”.'],bien:['«Buena perra», no. «Buen perro». Se ha puesto rojo.','Nie „buena perra”, tylko „buen perro”. Aż się zaczerwienił.']},
 /* pies zna słowo, ale jeszcze nie słucha: Quique mówi je sam */
 R_NIE={ven:['Una palabra y ya: «¡Ven!».','Jedno słowo i już: „¡Ven!”.'],sienta:['Fuerte al principio y suave al final: «¡Siéntate!».','Mocno na początku, a lekko na końcu: „¡Siéntate!”.'],quieto:['Sin reírte, que se entera: «¡Quieto!».','Bez śmiechu, bo on to widzi: „¡Quieto!”.'],tumba:['A la primera se hace el sordo. «¡Túmbate!».','Za pierwszym razem udaje, że nie słyszy. „¡Túmbate!”.'],pata:['Siempre da la misma. La otra la guarda. «¡La pata!».','Zawsze daje tę samą. Drugą oszczędza. „¡La pata!”.'],busca:['Dilo como si fuera un secreto: «¡Busca!».','Powiedz to jak tajemnicę: „¡Busca!”.'],vete:['¡Bruno, conmigo!','Bruno, do mnie!']},
 R_OBCY=['Todavía no te conoce mucho. Tócale la cabeza y díselo otra vez.','Jeszcze mało Cię zna. Pogłaszcz go po głowie i powiedz jeszcze raz.'],
 R_NIEZNA=['Esa palabra no la sabe. Sabe ocho. Las tengo contadas.','Tego słowa nie zna. Zna osiem. Mam je policzone.'],
 R_POWOD={misa:['Está comiendo. Ahora no oye a nadie.','Je. Teraz nikogo nie słyszy.'],spi:['Está dormido. Te contesta mañana.','Śpi. Odpowie Ci jutro.'],klasa:['En clase, no. Luis nos está mirando.','Na lekcji nie. Luis na nas patrzy.'],palo:['Aquí no hay palos. Ya los ha buscado él.','Tu nie ma patyków. On już sprawdzał.']},
 R_BRAWO=[['¡Muy bien, Bruno!','Bardzo dobrze, Bruno!'],['¡Buen perro!','Dobry pies!'],['¡Muy bien! Van tres hoy.','Bardzo dobrze! To już trzeci raz dzisiaj.']],
 /* pokazuje sam */POKAZ={sienta:['¡Bruno, siéntate!','Bruno, siad!'],tumba:['Bruno, túmbate.','Bruno, połóż się.'],pata:['Bruno, la pata. … La otra también vale.','Bruno, łapa. … Druga też może być.'],quieto:['Quieto, Bruno. Quieto… Uno, dos, tres.','Zostań, Bruno. Zostań… Raz, dwa, trzy.'],ven:['¡Bruno, ven aquí!','Bruno, chodź tutaj!']},
 DALEKO='Está lejos. Tengo que llamarlo más fuerte.';
const gol=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]+/g,' ').replace(/\s+/g,' ').trim();
/* słowa, które nic nie zmieniają: „oye, Bruno, ven aquí, por favor” to dalej „ven aqui” */
const DODATKI=/^(oye|eh|hola|anda|vamos|venga|va|a ver|mira|ahora|y|pero)$/,KONIEC=/ (por favor|porfa|anda|ya|ahora|chico|guapo|bonito|perrito|perro)$/;
/* → {imie, co, jak: '' | 'ud' | 'inf' | 'ona', sam: samo zawołanie} albo null, gdy nie ma w tym ani imienia, ani polecenia */
export function rozkaz(t){let g=gol(t),imie=false;if(/(^| )(bruno|brunito)( |$)/.test(g)){imie=true;g=g.replace(/(^| )(bruno|brunito)(?= |$)/g,' ').replace(/\s+/g,' ').trim()}
  const cale=g,jaki=x=>{for(const co in ORDENES){const o=ORDENES[co];if(o.r.test(x))return{co,jak:''};for(const k of ['ud','inf','ona'])if(o[k]?.test(x))return{co,jak:k}}return null};
  let w=jaki(g);if(!w){let l=g.split(' ');while(l.length>1&&DODATKI.test(l[0]))l=l.slice(1);g=l.join(' ');w=jaki(g);for(let i=0;!w&&i<3&&KONIEC.test(g);i++){g=g.replace(KONIEC,'');w=jaki(g)}
    /* „siéntate, siéntate” i „ven, siéntate”: liczy się ostatnie */if(!w&&l.length>1&&l.length<5&&l.every(x=>jaki(x)))w=jaki(l.at(-1))}
  if(w)return{imie,...w};return imie?{imie,co:null,jak:'',sam:!cale||l0(cale)}:null}
const l0=g=>g.split(' ').every(x=>DODATKI.test(x));
export const SLOWA_ORDENES=()=>[...Object.values(ORDENES).map(o=>o.sl),['espera','czekaj'],['muy bien','bardzo dobrze'],['la orden','polecenie, rozkaz'],['la patita','łapka'],['échate','połóż się'],['obedecer','słuchać (kogoś), być posłusznym']];
