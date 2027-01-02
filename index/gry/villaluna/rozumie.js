/* Rozumienie tego, co mówi osoba grająca. Nie trzeba mówić ani pisać idealnie: literówki, zły rodzajnik, bezokolicznik zamiast
   odmiany czy „soy hambre” da się zrozumieć. Kiedy sens jest tylko prawdopodobny, mieszkaniec dopytuje «¿Quieres decir…?».
   Wszystko liczy się na urządzeniu, ze słownika gry i z listy wzorów poniżej.

   Zasada pierwsza: poprawnego zdania nie rusza się nigdy. Lepiej przeoczyć błąd, niż poprawić coś dobrego. Dlatego rozumienie i poprawianie
   to dwie osobne rzeczy. Zgadywać podobne słowo albo podstawiać wzór wolno tylko po to, żeby zrozumieć (pole zd), a nie po to, żeby poprawić.
   Poprawia się wyłącznie to, co opisują reguły w popraw():
     waga 2  pewny błąd z zamkniętej listy (soy hambre, soy cansado, yo gusto, yo tener, cuántos años eres, cuatro año): mieszkaniec mówi na głos, jak jest dobrze
     waga 1  drobiazg (rodzajnik, zgoda przymiotnika i liczby): poprawka cicha, widać ją tylko w napisie, nikt o niej nie mówi
     waga 0  nic do poprawienia; akcenty, wielkie litery, znaki i pisownia się nie liczą
   popraw(t) → {popr i napis: zdanie po poprawkach (bez zgadywania, zawsze całe), sens: to samo ze zgadniętymi słowami, do rozpoznawania, waga, cicho, slowa, nz, niep, blis, n, pis: zdanie do zapisania kredą, ze wszystkimi drobiazgami, akcentami i znakami}
   rozum(t)  → {typ, zd: zdanie do zrozumienia (może być wzorem o tym samym znaczeniu), popr: zdanie do powiedzenia na głos, tylko przy wadze 2, inaczej '',
               cicho: to samo przy wadze 1, inaczej '', napis: co pokazać nad odpowiedzią (słowa osoby grającej po poprawkach), waga, slowa}
   slowa: [jak powiedziano, jak ma być, waga poprawki albo 0], słowo po słowie, zawsze dla pola napis */
import {PRAWDZIWE} from './prawdziwe.js';
const bez=t=>/^[a-zñ ]*$/.test(t)?t:t.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0302\u0308]/g,'').normalize('NFC');
/* zapis upraszcza się do brzmienia: „yamas” i „llamas”, „kiero” i „quiero” to to samo */
export const brzmi=t=>bez(t).replace(/ch/g,'x').replace(/h/g,'').replace(/ll/g,'y').replace(/w/g,'u').replace(/v/g,'b').replace(/q(u(?=[ei]))?/g,'k').replace(/gu(?=[ei])/g,'g').replace(/g(?=[ei])/g,'j').replace(/z|c(?=[ei])/g,'s').replace(/c/g,'k').replace(/ny(?=[aeou])|ñ/g,'n').replace(/([a-z])\1/g,'$1');
/* odległość z przestawieniem sąsiednich liter */
export function odl(a,b,max=9){if(Math.abs(a.length-b.length)>max)return max+1;let p=null,w=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const n=[i];let m=i;for(let j=1;j<=b.length;j++){n[j]=Math.min(w[j]+1,n[j-1]+1,w[j-1]+(a[i-1]!==b[j-1]));if(p&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n[j]=Math.min(n[j],p[j-2]+1);if(n[j]<m)m=n[j]}if(m>max)return max+1;p=w;w=n}return w[b.length]}
/* wzór | inne wersje; {n} rzecz, {o} osoba. Wersja z „=” też jest poprawna, innych mieszkaniec nie powtarza, tylko mówi pierwszą */
export const WZORY=`Hola.
Buenos días.|bueno dia
Buenas tardes.|bueno tarde
Buenas noches.|bueno noche
¿Qué tal?|=como andas|=como va|=que tal estas
¿Cómo estás?|como tu estas|como estas tu hoy|=que tal estas hoy
Gracias.
Muchas gracias.|=gracias mucho|muy gracias|mucho gracias
Lo siento.|lo sentir|yo siento
Hasta luego.|=hasta pronto|=nos vemos|=me voy
Hasta mañana.|=nos vemos mañana
¿Cómo te llamas?|como es tu nombre|=cual es tu nombre|que es tu nombre|que nombre tienes|como llamas|tu nombre
¿Quién eres?|quien tu eres|tu quien
¿Cuántos años tienes?|cuantos años eres|=que edad tienes|=cual es tu edad|que es tu edad|cuanto años tienes
¿De dónde eres?|donde eres|=de donde vienes|=de que pais eres|donde tu eres de|=donde naciste
¿Dónde vives?|donde es tu casa|=donde esta tu casa|donde tu vivir|=en que casa vives|=cual es tu casa
¿Qué estás haciendo?|=que haces ahora|que tu haces ahora|que hacer ahora|que estas hacer
¿En qué trabajas?|=que trabajo tienes|=cual es tu trabajo|que es tu trabajo|=donde trabajas|que trabajas|=a que te dedicas
¿Tienes familia?|=tienes hijos|=tienes hermanos|=como es tu familia|=donde esta tu familia|=estas casado|=tienes mujer|=tienes marido
¿Qué comes?|=que te gusta comer|que es tu comida|que comida comes|=cual es tu comida favorita|que tu comer
¿A qué hora te acuestas?|=cuando duermes|=cuando vas a dormir|que hora duermes|=cuando te acuestas
¿A qué hora te levantas?|=cuando te levantas|=cuando te despiertas|que hora te despiertas
¿De qué tienes miedo?|que miedo tienes|=que te da miedo|=a que tienes miedo|=tienes miedo
¿Qué te gustaría hacer?|=cual es tu sueño|que es tu sueño|=que quieres hacer en la vida|=que sueñas
¿Estás triste?|=por que estas triste|eres triste|tu triste
¿Estás contento?|=eres feliz|eres contento|=estas feliz
¿Qué hora es?|que es la hora|que horas son|=que hora tenemos|cuanta hora es|que hora esta|=tienes hora
¿Qué tiempo hace?|=como es el tiempo|=como esta el tiempo|que tiempo es|=va a llover|que tiempo hoy
¿Dónde estamos?|=donde estoy|=que lugar es este|donde soy
¿Cómo se llama este pueblo?|=que pueblo es este|=que nombre tiene el pueblo|=cual es el nombre del pueblo
¿Qué día es hoy?|=que dia tenemos|=que fecha es
¿Dónde está {n}?|donde {n}|donde es {n}|=donde hay {n}|=busco {n}|donde encontrar {n}|=donde puedo encontrar {n}|yo buscar {n}|=donde se encuentra {n}|=como voy a {n}|como llegar a {n}|como ir a {n}|=como llego a {n}|=quiero ir a {n}|=en que lugar esta {n}
¿Dónde está {o}?|donde {o}|donde es {o}|=busco a {o}|=donde vive {o}|=has visto a {o}|=quiero hablar con {o}
¿Conoces a {o}?|conoces {o}|=sabes quien es {o}
¿Qué piensas de {o}?|=quien es {o}|=como es {o}|=que opinas de {o}|=te gusta {o}|=que sabes de {o}|=hablame de {o}
¿Qué te gusta?|que gustas|=que cosas te gustan|que es tu favorito|=que te gusta mas|=que te gusta hacer
¿Qué no te gusta?|=que odias|=que cosas no te gustan
¿Te gusta {n}?|gustas {n}|tu gusta {n}|te gustas {n}|tu gustar {n}|amas {n}
Me gusta {n}.|yo gusto {n}|me gusto {n}|a mi gusta {n}|yo me gusta {n}|=amo {n}|yo gustar {n}|=me encanta {n}
No me gusta {n}.|yo no gusto {n}|no gusto {n}|=odio {n}
¿Tienes {n}?|tu tener {n}|=hay {n}|tienes tu {n}|=puedo tener {n}
¿Vendes {n}?|=quiero comprar {n}|=puedo comprar {n}|=donde compro {n}|vender {n}
¿Cuánto cuesta?|=cuanto es|=que precio tiene|=cuanto vale|=cuanto cuesta {n}|cuanto costar|que precio es
¿Para qué sirve {n}?|=que significa {n}|para que es {n}|=que hace {n}|para que {n}|=que es {n}|=que se hace con {n}
¿Puedes ayudarme?|=ayuda|=ayudame|=necesito ayuda|=necesito tu ayuda|=me ayudas|puedes ayudar me
¿Puedo ayudarte?|=puedo ayudar|=quieres ayuda|=necesitas ayuda|=te ayudo|=en que puedo ayudar|=que puedo hacer para ti|=puedo hacer algo
¿Qué puedo hacer aquí?|=que hago aqui|=que hay que hacer|que hacer aqui|=que puedo hacer
¿Qué hay aquí?|=que hay en el pueblo|=que cosas hay aqui|=que puedo ver aqui
¿Por qué?|=por que es asi|=por que si|=por que no
¿Y tú?|=y a ti|=y usted
Tengo hambre.|soy hambre|=quiero comer|estoy hambre|yo hambre
Tengo sed.|soy sed|=quiero beber|estoy sed|=quiero agua
Tengo frío.|soy frio|estoy frio
Tengo sueño.|=quiero dormir|soy sueño|estoy sueño
Estoy cansado.|soy cansado|tengo cansado
Estoy bien.|=yo bien|soy bien|=muy bien
Estoy mal.|soy mal|=me siento mal|=no estoy bien
Estoy triste.|soy triste|=me siento triste
No entiendo.|=no comprendo|yo no entender|=no te entiendo|=que dices
¿Puedes repetir?|=repite|=otra vez por favor|=puedes decir otra vez|=como dices
Más despacio, por favor.|=habla despacio|=mas lento|=puedes hablar mas despacio
Hablo un poco de español.|=estoy aprendiendo español|=hablo poco español|=mi español es malo|=aprendo español|=no hablo bien español
Soy de Polonia.|=vengo de polonia|estoy de polonia|yo polonia|=soy polaco|=soy polaca
No lo sé.|=no se|no saber|=yo no se
Me gusta este pueblo.|=me gusta aqui|=es bonito aqui|=el pueblo es bonito|=que bonito pueblo
¿Me cuentas algo?|=cuentame algo|=cuenta una historia|=dime algo|=habla conmigo
¿Quieres hablar conmigo?|=podemos hablar|=quiero hablar contigo|=tienes tiempo`.split('\n').map(l=>l.split('|'));
const PYT={/* bez tego «constructor» trafiałby we własność obiektu */__proto__:null,que:'qué',quien:'quién',quienes:'quiénes',donde:'dónde',adonde:'adónde',cuando:'cuándo',como:'cómo',cual:'cuál',cuales:'cuáles',cuanto:'cuánto',cuanta:'cuánta',cuantos:'cuántos',cuantas:'cuántas'};
const SKROTY={__proto__:null,k:'que',q:'que',xq:'por que',pq:'por que',porq:'porque',tb:'también',tmb:'también',xfa:'por favor',porfa:'por favor',porfavor:'por favor',d:'de',dnd:'donde',ke:'que',ki:'quien',ok:'vale',okay:'vale',muchagracias:'muchas gracias',nose:'no sé',aver:'a ver',anos:'años',ano:'año',manana:'mañana',espanol:'español',espana:'España',senor:'señor',senora:'señora',nino:'niño',nina:'niña',donda:'donde',esque:'es que'};
const OSB={__proto__:null,yo:0,tu:1,ella:2,usted:2,nosotros:3,nosotras:3,ellos:5,ellas:5,ustedes:5},OSN=['yo','tú','él / ella','nosotros','vosotros','ellos / ellas'];
const STAN=/^(cansad|enfadad|content|enferm|perdid|ocupad|preocupad|sentad|dormid|mojad|asustad|nervios|sol)([oa]s?)$|^(triste|bien|mal)s?$/,MIEC=/^(hambre|sed|frio|calor|sueño|miedo|prisa|años)$/;
const OBCE=/^(jest|gdzie|nie|tak|dzien|dobry|dobre|czesc|jak|ile|kto|mam|chce|prosze|poprosze|dziekuje|gdy|sie|czy|the|is|where|what|how|are|you|hello|please|thank|thanks|am|want|good|morning|my|je|suis|ich|bin|wo|ist)$/,KRAJ=/^(polonia|francia|alemania|italia|inglaterra|portugal|ucrania|europa|varsovia|cracovia|madrid|barcelona|sevilla|villaluna)$/;
const ZERO=new Set('agua sal azucar pan leche harina aceite vino queso miel arena dinero te cafe hierba madera cera sopa comida fruta papel tiempo hambre sed sueño frio calor prisa ayuda miedo casa correos clase noche'.split(' '));

/* zwykłe słowa, których nie ma w słowniku gry: znane, więc nikt nie zgaduje zamiast nich innych. Czasowniki z wymianą samogłoski jak w slownik-origen.js */
const ZW_M='tipo pacto gesto enfermero ingeniero arquitecto abogado cocinero secretario fontanero peluquero escritor actor músico pintor esposo programador informático psicólogo veterinario traductor empresario conductor marinero bailarín fotógrafo científico químico físico jardinero director camarero profesor médico baloncesto tenis ciclismo esquí yoga teatro violín móvil sofá apartamento desierto clima febrero junio noviembre pasaporte avión taxi dolor hospital restaurante menú plátano pollo salmón yogur mono tiburón euro descuento supermercado instituto ejercicio vocabulario proyecto equipo gol adulto anciano grupo dios espíritu par hobby pasatiempo senderismo camping gimnasio garaje champú sonido placer internet baño piso desayuno partido saludo odio enfado',
ZW_F='enfermera ingeniera arquitecta abogada cocinera secretaria peluquera escritora actriz música pintora esposa programadora informática psicóloga veterinaria farmacéutica traductora empresaria conductora azafata marinera bailarina fotógrafa científica bióloga química física jardinera directora camarera profesora médica maestra fontanera dependienta geografía literatura exposición televisión flauta revista avenida temperatura reserva recepción autopista farmacia clínica ambulancia fiebre gripe alergia herida sangre cafetería propina pizza hamburguesa pera salchicha gamba pimienta cerveza serpiente carnicería librería universidad reunión tristeza muerte salud guerra libertad sociedad política religión iglesia cultura tradición cantidad temporada afición mascota lavadora amabilidad risa consecuencia parada pasta duda despedida',
ZW_P='alegre muerto parecido conocido jubilado divertido trabajador generoso flaco hermoso lindo moderno grueso áspero complicado necesario fantástico incorrecto típico privado soltero divorciado sano sabroso delicioso frito honesto cariñoso orgulloso hablador cómico cómodo italiano ruso ucraniano americano europeo mexicano argentino vegetariano vegano alérgico quinto físico grato ridículo absurdo lógico histórico religioso político económico inteligente egoísta cobarde débil simple probable inútil emocionante increíble genial terrible picante brillante responsable sociable actual nacional internacional natural artificial mental social cultural',
ZW_C='rehacer||*=hacer retener||*=tener exponer||*=poner reponer||*=poner intervenir||*=venir extraer||*=traer maldecir||*=decir;t=maldice bendecir||*=decir;t=bendice deducir||pr=deduj prever||*=ver cosechar enfermar divorciar fracasar temer suceder facturar deletrear adelgazar congelar publicar lamentar obligar atacar restar calcular analizar criticar reclamar afirmar anunciar informar comentar mencionar definir aclarar resumir completar decorar aterrizar detestar devorar diseñar educar emigrar escalar espiar||a=í examinar excavar fallar formar fundar habitar hornear identificar ignorar impresionar indicar inspirar instalar insultar interrumpir invadir juzgar madurar narrar negociar operar patinar premiar programar reemplazar reflejar reflexionar rellenar rodear seducir||pr=seduj situar||a=í subrayar tragar transformar triunfar variar||a=í violar',
ZW_D='incluso anteayer acá ambos ambas cuyo cuya ante ustedes quinientos quinientas chao inglés inglesa alemán alemana portugués portuguesa electricista dentista periodista cantante pianista estudiante contable taxista piloto trabajadora habladora';
/* częste czasowniki bez własnego hasła: nie wiadomo o nich nic poza tym, że są prawdziwe, więc żadnej ich formy nie wolno wziąć za literówkę innego słowa */
const ZW_B=new Set('abaratar abarcar abatir abordar abrasar abreviar absolver acentuar aclamar acobardar acomodar acompasar acosar actualizar adentrar adjuntar adornar afianzar agrandar agravar agrietar agrupar agujerear ahogar ahorcar ahumar aislar alabar alargar alborotar alegar alejar alentar alertar aligerar alisar aliviar alterar amargar amenazar amontonar ampliar anclar anotar ansiar anticipar aparentar apelar apenar apestar apilar aplastar aplazar aplicar apodar aportar apresurar aproximar arrebatar arrestar arriesgar arrimar arrodillar arrojar arrollar articular asaltar ascender asentir asfixiar asignar asimilar asociar asombrar aspirar asumir aterrar atrasar atribuir ausentar autorizar aventurar avergonzar avistar balancear barajar blanquear bordar brindar bromear burlar calcar callejear calmar cancelar capacitar captar capturar carecer causar cautivar ceder censurar cepillar cercar certificar cesar chismear chupar circular citar civilizar clasificar coexistir coincidir colaborar colonizar colorear comandar combatir combinar cometer compadecer compensar complacer complicar comportar comprimir computar comunicar concebir conceder concentrar concertar concordar condensar confiscar confrontar confundir conquistar consentir considerar consistir conspirar constituir consumir contactar contaminar contemplar contentar contraer contraponer contrastar contratar cooperar coordinar coronar corromper cotillear cotizar cuestionar culminar culpar cursar custodiar danzar debatir debilitar decaer decepcionar declinar decolorar decrecer deformar degustar delatar delegar delimitar demandar denegar denominar denunciar depositar deprimir derivar derrochar derrotar derrumbar desabrochar desafiar desagradar desahogar desalojar desanimar desaprobar desarmar desarrollar descalzar descartar descender descifrar descomponer desconectar descontar descuidar desdoblar desechar desembarcar desempeñar desengañar desenredar desentender desenvolver desfilar desgarrar desgastar deshelar designar desmentir desmontar desnudar desobedecer desocupar desordenar despachar despedazar despistar desplazar desplegar despojar despreciar desprender destacar destapar desterrar destinar destrozar desvanecer desvelar desvestir desviar detallar detectar deteriorar determinar dictar diferenciar diferir difundir digerir dimitir discriminar diseminar disfrazar disgustar disparar dispersar disputar distanciar doblegar domar dominar donar dorar dotar dramatizar drogar duplicar editar efectuar ejecutar ejercer ejercitar elaborar elevar elogiar embarazar embarcar embellecer emborrachar emitir emocionar empacar empapar emparejar empatar empeorar empeñar emplear empobrecer emprender encabezar encaminar encarcelar encariñar encerrar enchufar encolar endulzar endurecer enflaquecer enfocar enfurecer enjabonar enjaular enjuagar enloquecer enmarcar enmendar enredar enriquecer enrojecer ensanchar entablar entonar entornar entrelazar entrevistar entristecer entrometer entusiasmar enumerar envasar envenenar equilibrar equipar equivaler erigir eructar escasear esclavizar escurrir espantar esparcir especificar especular estacionar estafar estallar estimar estimular estorbar estrechar estrellar estremecer estresar estrujar evacuar evaluar evaporar evocar evolucionar exaltar excitar exclamar excluir excusar exhibir expirar explotar exportar expulsar exterminar extinguir extraviar facilitar fascinar fastidiar fatigar favorecer fermentar festejar fichar figurar filmar filtrar financiar fluir fomentar forjar formular fortalecer fracturar fruncir frustrar fugar fundir fusilar galopar garantizar gemir generalizar generar germinar gesticular graduar granizar gruñir habilitar habituar halagar helar hinchar hipnotizar hojear holgazanear honrar humillar hurgar hurtar idealizar idear igualar ilusionar ilustrar impartir implicar implorar imponer impulsar inaugurar incendiar incitar incomodar incorporar incrementar indignar inducir infectar inflar ingresar iniciar injertar inmigrar inscribir insinuar instruir integrar interpretar interrogar intimidar intrigar intuir inundar invertir inyectar irritar jadear justificar lastimar legalizar liar liberar librar ligar lucir machacar maltratar manifestar manipular maquillar maravillar marchitar martillar mascar matricular mecer medicar meditar memorizar menear merodear mimar moderar modernizar modificar moralizar motivar multar multiplicar murmurar mutilar naufragar nublar numerar nutrir obrar obsequiar obsesionar obstruir ocasionar ocultar omitir ondular optar orar originar orinar oscilar oscurecer otorgar padecer paralizar patear pecar pedalear peligrar penetrar percatar perdurar perforar perfumar perjudicar perseverar persistir persuadir pisotear plantear platicar plegar poblar podar ponderar portar poseer potenciar precipitar precisar predicar predominar pregonar prender prensar prescindir prescribir presenciar presentir presidir presionar presumir pretender privar procesar proclamar procurar profundizar progresar prolongar pronosticar propagar prosperar provenir proyectar pudrir purificar racionar rallar raptar rasgar raspar rastrear rasurar razonar reaccionar reaparecer rebajar rebanar rebasar rebelar reblandecer recaer recalentar recapacitar recargar recaudar recetar reciclar recitar reclutar recobrar recomponer reconciliar recopilar recostar recrear rectificar recurrir redactar redondear reembolsar reencontrar reformar refrigerar refugiar reglamentar rehusar reinar reiterar relacionar relatar relevar relucir rematar remediar remojar remolcar remontar rentar repeler replicar reportar reprender reprimir reprochar reproducir requerir resaltar reseñar resfriar residir resonar resoplar respaldar restaurar restregar restringir resucitar resurgir retar retorcer retratar retroceder revelar reventar revivir reñir ridiculizar rimar rizar rondar rozar rugir saborear saciar sacrificar sanar sancionar santiguar satisfacer sazonar segar seleccionar sepultar sermonear silenciar simbolizar simpatizar simplificar simular sobornar sobrepasar sobresalir sofocar soldar sollozar someter sorber sortear suavizar subsistir sumergir suministrar superar supervisar suplicar suprimir surgir surtir sustentar sustraer talar tambalear tantear tatuar telefonear televisar tensar testificar timar tintar tolerar topar torear tornar torturar traficar traicionar tramar tramitar transcurrir transferir transitar transportar trasladar traspasar trasplantar trazar tributar triplicar triturar tronar ubicar ultimar unificar urgir vacunar vagar validar valorar vegetar vendar venerar vengar verificar vibrar viciar vincular visualizar vocear volcar vulnerar zambullir zumbar zurcir'.split(' '));
/* te są tylko znane: rodzaju się nie pamięta, więc żadna reguła ich nie rusza */
const ZW_Z='demora chisme rumbo apodo prolijo falacia cedo solaz baladí riesgo tedio frágil enigma burla atisbo matiz vínculo indicio desdén osadía aprendiz atenta fábula propiedad arte inquieta canas descalzo tercer socorro auxilio incendio provecho imperativo ladera milagro artículo obligación negación condición modesto mayúscula minúscula pizca trocito palma líquido resultado avería paisaje indignado encargo interrogación anís contratiempo acorde cintura octavo tramo socia vámonos muchísimo aéreo ave paraíso poyo pilón errático colgante aplique aceitera ciro picaporte buganvilla canasto vasija cazuela mazo frutero bol tazón gas volante recogedor fósforo tijera santo limonero chumbera revisión actividad ambiente aparato apellido aspecto atención belleza bienvenido bruja calidad capaz categoría celebración centímetro cima cita comedor comercio cómic comunicación concurso conjunto contacto contenido control coro crisis cuero cumbre danza década defecto descripción diálogo dificultad disco distancia documento efecto elemento energía entrevista época escena escenario especie espectáculo estatua estilo estudios evento excelente excursión extranjero fantasía formación fortuna guapísimo guitarrista habilidad hambriento humano humilde idéntico identidad iluminación imagen imaginación infancia información interés interior joya jugo justicia kiosco lema leve lluvioso locura máscara materia máximo ministro moreno rubio movimiento multa naturaleza norma soleado ocasión oferta onda ópera operación oportunidad oración palacio pasajero patio peatón peligro peluche pensamiento pésimo personaje personalidad pijama planeta población poeta popular posibilidad prensa presidente prisión probador producto profesión programa propietario protección provincia pulsera quiosco realidad rey relación relato remedio responsabilidad reto ruta sabio santuario satisfacción selva senda serie símbolo sistema situación soledad talento teclado tempestad templo terremoto territorio texto torpe tráfico transporte turista turismo variedad vaqueros vecindario velocidad voluntad voluntario zona ático albañil anochecer anfitrión armonía artesano asombroso atractivo audaz bondad cabina calamar canguro cebra cerámica chófer cocodrilo cuervo destino diablo disfraz empate entusiasmo espantoso extraordinario fastidio fecundo ferrocarril festival fiel filete frijol grosero guión harapos huérfano idiota imán insoportable jirafa jornada juventud vejez llanto llanura lodo loro maldito mendigo miedoso misa obstáculo ombligo ovalado pellejo peregrino polen portátil pulga pulmón rabia rebaño remolino renta reptil rescate rugido sapo sensible sesión silbato simpatía sonriente susurro tacón telescopio tenso ternura travieso ubicación unicornio vacuna veneno vestuario viñedo yegua zapatilla entretanto mediante asimismo viceversa aposta';
/* dwa rodzaje naraz (la artista, el artista; la capital, el capital): rodzajnika i przymiotnika przy nich się nie poprawia */
const DWURODZ=/(ista|ante|ente|crata)s?$|^(guia|policia|testigo|modelo|piloto|juez|medico|cliente|colega|joven|capital|orden|cometa|cura|corte|frente|mar|arte|artes|azucar|sarten|radio|margen|editorial|pez|cabeza|camara|busca|trompeta|pendiente|parte|panda|contable|atleta|interprete|persona|bebe|radio|calor|puente|internet|moto|punto|mama|papa|nadie|canguro|espada|batería|bateria)(s|es)?$/;
/* rzeczownik żeński, który w liczbie pojedynczej bierze „el” */const ELA=/^(agua|aguila|alma|hambre|ala|ancla|arma|hacha|aula|area|hada|habla|arpa|ama|asma|alga|ansia|asa|acta|alba|haba|haya|aspa|ave)$/;
const LICZ=/^(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieci\w+|veint\w*|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien)$/,CYFRY=/^([2-9]|[1-9]\d|1\d\d)$/;
const NIEPOL=/^(agua|sal|azucar|leche|harina|aceite|miel|arena|dinero|hierba|madera|cera|hambre|sed|sueño|frio|calor|prisa|ayuda|miedo|gente|ropa|fruta|suerte|paciencia|mañana|tarde|noche|favor|hoy|ya|punto)$/,MASA=/^(hambre|sed|prisa|gente|agua|leche|fruta|comida|ropa|lluvia|nieve|suerte|sal|miel|carne|harina|fiebre|energia|paciencia|ayuda|musica)$/;
const MIEJSCE=/^(playa|mercado|puerto|plaza|pueblo|ciudad|iglesia|escuela|tienda|panaderia|molino|faro|torre|bosque|rio|lago|montaña|campo|parque|fuente|estacion|banco|hospital|farmacia|restaurante|bar|cafeteria|cine|teatro|museo|biblioteca|oficina|huerto|granja|cocina|baño|muelle|isla|cueva|mina|cementerio|lavadero|taller|universidad|supermercado|piscina|aeropuerto|hotel|cabaña|establo|jardin|puesto|calle|carniceria|libreria)$/;
/* co może stać po skończonej myśli; po innych słowach reguła się nie odzywa */
const DALEJ=/^(y|e|o|u|pero|porque|que|cuando|si|hoy|ahora|aqui|ya|siempre|tambien|todavia|aun|por|en|con|para|esta|este|ayer|despues|antes|desde|gracias|mucho|muchisimo|otra|a|al|como|tampoco|no|tu|mama|papa|senora|señora|señor|amigo|amiga)$/;
const KONIECZNE=/^(hambre|sed|sueño|miedo|prisa)$/,CZUCIE=/^(hambre|sed|sueño|miedo|prisa|frio|calor)$/,CZUCIE_F=/^(hambre|sed|prisa)$/;
/* przymiotniki, które po rzeczowniku mogą opisywać osobę, a nie rzecz: «He dormido en el sofá vestida» */
const OSTAN=/^(sol|tranquil|descalz|desnud|junt|vestid|sentad|dormid|callad|quiet|despiert|list|segur|atent|rapid|baj|alt|clar|direct|encantad|cansad|enfadad|content|enferm|perdid|ocupad|preocupad|mojad|asustad|nervios|muert|viv|primer|ultim|mism|divertid|aburrid|medi|dormid|acompañad)[oa]s?$/,CZASU=/^(dia|mañana|tarde|noche|semana|mes|año|rato|hora|vez|minuto|momento|verano|invierno|otoño|primavera|siglo|domingo|sabado|lunes|martes|miercoles|jueves|viernes)(s|es)?$/;
const PO_DZIS=/^(ayer|anoche|anteayer)$/,PRZED_YO=/^(como|que|y|e|ni|o|segun|entre|excepto|menos|salvo|incluso|para|sin|hasta|quien)$/,PRZYS=/^(no|me|te|se|lo|la|le|los|las|les|nos|ya|tambien|tampoco|siempre|nunca|hoy|ahora|mañana|solo|casi|todavia|aun|aqui|normalmente|ayer|anoche)$/;
/* czasowniki, przy których osoba jest dopełnieniem: me gusta, me duele */const ODWR=/^(gustar|encantar|doler|parecer|importar|interesar|faltar|molestar|apetecer|aburrir|sobrar|pasar|quedar|caer|sorprender|preocupar|dar)$/;
/* po tych czasownikach „tú” z formą „él” to pomyłka, a nie polecenie («Tú espera aquí» jest dobrze) */const NIE_ROZKAZ=/^(querer|poder|vivir|saber|conocer|necesitar|hablar|trabajar|preferir|creer|estudiar|tener|entender|pensar|estar)$/;
/* słowa, o które pyta się w innym języku: po nich nic się nie zmienia */const DOSL=/\b(c[oó]mo (?:se (?:dice|escribe|pronuncia|traduce|puede decir)|digo|dec[ií]s|dices|dec[ií]mos|puedo decir)|qu[eé] (?:significan?|quiere decir)|traducir|la palabra)\s+/i;
const WYDARZ=/^(fiesta|clase|boda|concierto|reunion|cena|comida|partido|examen|baile|cita|entierro|leccion|musica)$/;

/* czy to odmieniony czasownik z ZW_B; cofa końcówkę, pisownię (busqué, recojo, conozco) i wymianę samogłoski (acierto, apruebo, repito) */
const FUT=['','e','as','a','emos','eis','an','ia','ias','iamos','iais','ian','lo','la','los','las','le','les','me','te','se','nos'],KON_A=new Set([...'o as a amos ais an e aste asteis aron aba abas abamos abais aban es emos eis en ado ada ados adas ando ad ara aras aramos arais aran'.split(' '),...FUT.map(x=>'ar'+x)]),
  KON_E=new Set([...'o es e emos eis en imos is i iste io isteis ieron yo yeron ia ias iamos iais ian a as amos ais an ido ida idos idas iendo yendo ed id iera ieras ieramos ierais ieran yera yeras yeramos yerais yeran'.split(' '),...FUT.flatMap(x=>['er'+x,'ir'+x])]);
/* te z ZW_C mają policzoną odmianę, tu dochodzą im tylko zaimki z tyłu: identificarme, explicártelo */const ZW_CI=new Set(ZW_C.split(' ').map(x=>x.split('|')[0])),DOKL=/^(.+[aei]r)(?:me|te|se|nos|os)?(?:me|te|se|nos|os|lo|la|los|las|le|les)$/;
const czesty=b=>{const dk=b.match(DOKL)?.[1];if(dk&&(ZW_CI.has(dk)||ZW_B.has(dk)))return true;for(let n=b.length-1;n>1;n--){const r0=b.slice(0,n),k=b.slice(n),e=[...(KON_A.has(k)?['ar']:[]),...(KON_E.has(k)?['er','ir']:[])];if(!e.length)continue;
  const P=new Set([[/$/,''],[/qu$/,'c'],[/gu$/,'g'],[/c$/,'z'],[/zc$/,'c'],[/z$/,'c'],[/j$/,'g'],[/y$/,''],[/g$/,'gu']].map(([x,y])=>r0.replace(x,y)));for(const r of [...P])for(const [x,y] of [['ie','e'],['ue','o'],['i','e'],['u','o']]){const q=r.lastIndexOf(x);if(q>=0)P.add(r.slice(0,q)+y+r.slice(q+x.length))}
  for(const r of P)if(e.some(x=>ZW_B.has(r+x)))return true}return false};

/* inne częste słowa bez hasła (prawdziwe.js): bez akcentu → z akcentem. Liczba mnoga i rodzaj żeński wynikają z formy podstawowej */
let prawd=null;const czestySlowo=b=>{prawd??=new Map(PRAWDZIWE.split(' ').map(w=>[bez(w),w]));const w=prawd.get(b);if(w)return w;if(b.length<4)return'';
  return[[/s$/,''],[/es$/,''],[/ces$/,'z'],[/as?$/,'o'],[/os$/,'o'],[/as?$/,'']].some(([x,y])=>x.test(b)&&prawd.has(b.replace(x,y)))?b:''};

export function stworzRozumienie({Slownik,LUDZIE}){
  let I=null,ak=null,kub=null,ulub=null,wz=null,mnogie=null,wlasne=null;
  const FUN='el la los las un una unos unas de del al a en y o que por para con sin me te se mi tu su es no si lo le yo mas muy';
  /* indeks: słowo bez akcentu → zapis z akcentem; kubełki brzmień do szukania literówek */
  function buduj(){I=new Map(Slownik.wszystkie());wlasne=new Map();const gole=new Map(),bezS=f=>{let v=gole.get(f);if(v===undefined)gole.set(f,v=/[^a-zñ]/.test(f)?bez(f):f);return v};
    {const mn=t=>/[aeiouáéó]$/.test(t)?t+'s':bez(t).replace(/z$/,'c')+'es',dod=(f,h)=>{const l=I.get(f);if(!l)I.set(f,[h]);else if(h.r!=='c'&&!h.para&&l.every(x=>x.r==='c'))I.set(f,[h,...l])};
      for(const [k,r] of [[ZW_M,'el '],[ZW_F,'la ']])for(const s of k.split(' ')){const h={l:r+s,pl:'',o:'',r:'r'};dod(s,{...h,inf:''});if(!/s$/.test(s))dod(mn(s),{...h,inf:'plural'})}
      for(const s of ZW_P.split(' ')){const h={l:s,pl:'',o:'',r:'p'};dod(s,{...h,inf:''});if(/o$/.test(s)){const b=s.slice(0,-1);dod(b+'a',{...h,inf:'femenino'});dod(b+'os',{...h,inf:'plural'});dod(b+'as',{...h,inf:'femenino, plural'})}else dod(mn(s),{...h,inf:'plural'})}
      for(const s of ZW_D.split(' '))dod(s,{l:s,pl:'',o:'',r:'p',inf:''});
      for(const s of ZW_Z.split(' ')){const h={l:s,pl:'',o:'',r:'z',para:1,inf:''};dod(s,h);if(/[^s]$/.test(s))dod(mn(s),h);if(/o$/.test(s)){dod(s.slice(0,-1)+'a',h);dod(s.slice(0,-1)+'as',h)}}
      for(const s of ZW_C.split(' ')){const [l,z,op]=s.split('|');for(const [f,inf] of Slownik.odmien(l,z,op)){dod(f,{l,pl:'',o:'',r:'c',inf});for(const x of inf.split(' · '))if(!wlasne.has(l+'|'+x))wlasne.set(l+'|'+x,f)}}}
    /* drugi rodzaj tego samego słowa (panadera, huerta, almendro): znany, żeby nikt nie zgadywał zamiast niego panadero */
    {const jest=new Set([...I.keys()].map(bezS));for(const [f,l] of [...I])for(const h of l)if(h.r==='r'&&!h.inf&&/^(el|la) \S+$/.test(h.l)){const d=/o$/.test(f)?f.slice(0,-1)+'a':/[^aeiou]a$/.test(f)?f.slice(0,-1)+'o':/[dt]or$/.test(f)?f+'a':'';if(d&&!jest.has(bez(d))){const q={l:(/o$/.test(d)?'el ':'la ')+d,pl:'',o:'',r:'r',para:1};I.set(d,[{...q,inf:''}]);I.set(d+'s',[{...q,inf:'plural'}]);jest.add(bez(d))}break}}
    mnogie=new Map();for(const [f,l] of I)for(const h of l)if((h.r==='r'||h.r==='z')&&h.inf==='plural'&&!mnogie.has(h.l))mnogie.set(h.l,f);
    ak=new Map();kub=new Map();ulub=new Set();for(const w of WZORY)for(const t of w)for(const x of bez(t).replace(/\{.\}/g,' ').match(/[a-zñ]+/g)||[])ulub.add(x);
    const ran=f=>{const l=I.get(f)||[];return ulub.has(bezS(f))?0:l.some(h=>h.r==='r'&&!h.inf||h.r==='n')?1:l.some(h=>!h.inf)?2:l.some(h=>/presente|plural|femenino/.test(h.inf))?3:4};
    for(const f of I.keys()){if(f.includes(' '))continue;const b=bezS(f),r=ran(f);if(!ak.has(b)||f!==b&&!I.has(b)&&ak.get(b)===b||f===b)ak.set(b,I.has(b)?b:f);if(I.get(f)[0].para)continue;const z=brzmi(f);if(r<4||z.length>6)(kub.get(z.length)||kub.set(z.length,[]).get(z.length)).push([z,f,r,b])}
    const N={},D=WZORY.length;for(const w of WZORY)for(const x of new Set(w.flatMap(t=>bez(t).match(/[a-zñ]+/g)||[])))N[x]=(N[x]||0)+1;
    wz={waga:x=>x==='#'?1.6:Math.max(.25,Math.log(1+D/(1+(N[x]||0)))/2.2)*(FUN.split(' ').includes(x)?.4:1),l:WZORY.map(w=>({k:w[0],s:w.map((t,i)=>{const s=bez(t).replace(/^=/,'').replace(/ por favor/g,'').replace(/\{n\}/g,'#').replace(/\{o\}/g,'@').match(/[a-zñ]+|[#@]/g);s.pyt=t[0]==='¿';return s})}))}}
  const Z=t=>Slownik.znajdz(t),hasla=t=>I.get(t)||I.get(ak.get(bez(t)))||[];
  /* rzeczownik: rodzaj i liczba; tylko: nie jest przy tym czasownikiem, przymiotnikiem ani drobnym słowem; rodz: rodzaj jest pewny */
  const rzecz=t=>{const l=hasla(t);const q=l.filter(x=>(x.r==='r'||x.r==='z')&&/^(el|la|los|las) \S+$/i.test(x.l)),h=q[0];if(!h)return null;const a=h.l.match(/^\S+/)[0].toLowerCase(),l0=h.l.replace(/^\S+ /,''),ela=ELA.test(bez(l0)),mn=/plural/.test(h.inf)||/s$/.test(a),zen=/^la/.test(a)||/^el/.test(a)&&ela;const pl=I.get(ak.get(bez(t)))||l;
    return{h,l:h.l,zen,dziw:ela,mn,c:pl.some(x=>x.r==='c'),pd:pl.some(x=>x.r==='p'||x.r==='d'),tylko:!pl.some(x=>x.r==='c'||x.r==='p'||x.r==='d'),rodz:!DWURODZ.test(bez(t))&&q.every(x=>/^la/i.test(x.l)===/^la/i.test(h.l))}};
  const czas=t=>hasla(t).filter(x=>x.r==='c'),bezok=t=>czas(t).some(x=>!x.inf&&bez(x.l)===bez(t));
  const forma=(l,o,cz='presente')=>wlasne.get(l+'|'+OSN[o]+', '+cz)||Slownik.forma(l,OSN[o]+', '+cz);
  const imie=t=>{const b=bez(t);for(const id in LUDZIE)if(LUDZIE[id].i.toLowerCase().split(' ').map(bez).some(x=>x.length>2&&!['tia','maga'].includes(x)&&x===b))return id;return null};
  const art=(r,nieok)=>nieok?(r.mn?(r.zen?'unas':'unos'):r.zen&&!r.dziw?'una':'un'):r.mn?(r.zen?'las':'los'):r.zen&&!r.dziw?'la':'el';

  /* literówka → najbliższe znane słowo; [słowo, pewność 0–1] */
  const domysly=new Map(),blisko=t=>{if(!domysly.has(t)){if(domysly.size>500)domysly.clear();domysly.set(t,zgadnij(t))}return domysly.get(t)};
  function zgadnij(t){const b=bez(t),z=brzmi(t);if(!z)return null;const lim=z.length<3?0:z.length<5?1:z.length<9?2:3;let n=null,d2=null;
    for(let L=z.length-lim;L<=z.length+lim;L++)for(const [y,f,r,fb] of kub.get(L)||[]){const d=odl(z,y,lim);if(d>lim)continue;const c=d+r*.22+(y[0]!==z[0]?.45:0)+(odl(b,fb,4)>2?.3:0);if(!n||c<n[1]){if(n&&bez(n[0])!==fb)d2=n;n=[f,c,d]}else if((!d2||c<d2[1])&&fb!==bez(n[0]))d2=[f,c,d]}
    if(!n)return null;const p=(1-n[2]/(z.length+.5)*1.55)*(d2&&d2[1]-n[1]<.2?.8:1);return p>.42?[n[0],p]:null}

  /* zdanie na słowa: znane dostaje zapis ze słownika, nieznane zostaje takie, jak padło, a zg trzyma domysł do samego rozumienia */
  function slowaZ(tekst){const l=[],st={nz:0,niep:0,blis:0,n:0};let t0=tekst.replace(/\bpor\s?favor\b/gi,'por favor'),dosl=null;const q=t0.match(DOSL);
    if(q){const od=q.index+q[0].length,re=/\s+en\s+(español|espanol|castellano|polaco)\b/i,x=t0.slice(od),k=x.search(re);if(!/^en\s+(español|espanol|castellano|polaco)/i.test(x))dosl=[od,k<0?t0.length:od+k]}
    let kon0=0;const wstaw=(M,f)=>{const ile=l.length;f();const x=l[ile];if(x)x.g=t0.slice(kon0,M.index);kon0=M.index+M[0].length};
    for(const M of t0.matchAll(/[\p{L}]+|\d+|[^\p{L}\d\s]+/gu)){const m=M[0];if(!/[\p{L}\d]/u.test(m)){l.push({z:m});continue}wstaw(M,()=>{st.n++;const b=bez(m),p=l.filter(x=>x.s),po=bez(p.at(-1)?.s||''),po2=bez(p.at(-2)?.s||'');
      if(dosl&&M.index>=dosl[0]&&M.index<dosl[1]){l.push({t:m,s:m,wl:1,dosl:1});return}
      const po_imie=/^(llamo|nombre)$/.test(po)||po==='es'&&po2==='nombre';if(/^\d+$/.test(m)||imie(m)||po_imie&&!/^(es|no|y)$/.test(b)){l.push({t:m,s:po_imie&&!/^\d/.test(m)?m[0].toUpperCase()+m.slice(1):m,wl:po_imie?1:0});return}
      if(KRAJ.test(b)){l.push({t:m,s:m[0].toUpperCase()+m.slice(1)});return}
      if(SKROTY[b]&&!I.has(m.toLowerCase())){for(const x of SKROTY[b].split(' '))l.push({t:m,s:x});return}
      if(PYT[b]||I.has(m.toLowerCase())){l.push({t:m,s:m.toLowerCase()});return}if(ak.has(b)){l.push({t:m,s:ak.get(b)});return}if(Z(m).length){l.push({t:m,s:m.toLowerCase()});return}
      if(czesty(b)){l.push({t:m,s:m.toLowerCase()});return}
      if(/^\p{Lu}/u.test(m)&&st.n>1){l.push({t:m,s:m,obce:1});return}
      if(po==='soy'&&/^\p{Lu}/u.test(m)){l.push({t:m,s:m,wl:1});return}
      const cs=czestySlowo(b);if(cs){l.push({t:m,s:cs===b?m.toLowerCase():cs});return}
      const g=blisko(m),brzm=g&&brzmi(g[0])===brzmi(m);/* domysł co najmniej prawdopodobny; krótkich słów, które brzmią inaczej, się nie zgaduje */
      if(!g||!brzm&&(b.length<5||odl(b,bez(g[0]),2)>(b.length<8?1:2)||g[1]<.5)){st.nz++;l.push({t:m,s:m.toLowerCase(),obce:1});return}if(g[1]<.62)st.niep++;if(!brzm)st.blis++;l.push({t:m,s:m.toLowerCase(),zg:g[0]})})}
    return{l,...st,dosl,reszta:t0.slice(kon0)}}

  /* zdanie → to, co się w nim poprawia. zgad: pracować na słowach zgadniętych (do rozumienia) */
  function licz(tekst,zgad){if(!I)buduj();const {l,nz,niep,blis,n:n0,dosl,reszta}=slowaZ(tekst);let waga=0;if(zgad)for(const x of l)if(x.zg)x.s=x.zg;
    const W=()=>l.filter(x=>x.s),b=i=>{const w=W()[i];return w&&!w.dosl?bez(w.s):w?'·':''},N=()=>W().length,pyt0=/[?¿]/.test(tekst);if(!N())return{napis:'',zd:'',slowa:[],waga:0,niep:0,nz:0,n:0,blis:0};
    /* czy przed słowem i stoi znak (przecinek, kropka), czyli zaczyna się nowa myśl */
    const gr=i=>{const w=W();if(i<=0||i>=w.length)return true;return l.slice(l.indexOf(w[i-1])+1,l.indexOf(w[i])).some(x=>x.z)},kon=i=>i>=N()||gr(i)||DALEJ.test(b(i))||!!imie(W()[i].s);
    /* słowo jest odmienionym czasownikiem: „digo yo”, „díselo tú” to już całe zdanie */
    const orzecz=w=>{const q=Z(w.s);return q.length>0&&q.every(h=>h.r==='c'&&h.inf!=='gerundio')};
    /* zamiana n słów od i-tego na nowe; w: waga poprawki */
    const zam=(w0,i,n,...s)=>{const w=W(),j=w[i]?l.indexOf(w[i]):l.length,stare=w.slice(i,i+n),k=n?l.indexOf(w[i+n-1])+1:j,wolne=stare.slice();waga=Math.max(waga,w0);
      const nowe=s.map(x=>{const q=wolne.findIndex(y=>bez(y.s)===bez(x));if(q<0)return{t:'',s:x,zm:w0};wolne.splice(0,q).forEach(()=>0);const y=wolne.splice(0,1)[0];return{...y,s:x}});for(const y of stare)if(!nowe.some(x=>x.t===y.t)){const q=nowe.find(x=>!x.t);if(q)q.t=y.t}if(nowe[0]){const c=n?stare[0]:w[i];if(c){const g=c.g;nowe[0].g=g;if(!n)c.g=' '}for(const x of nowe.slice(1))x.g=' '}l.splice(j,k-j,...nowe)};
    if(!dosl){
      // „yo” i „tú” z czasownikiem w bezokoliczniku albo w cudzej osobie
      for(let i=0;i<N()-1;i++){const o=b(i)==='yo'?0:b(i)==='tu'?1:-1;if(o<0||i&&!gr(i)&&(PRZED_YO.test(b(i-1))||orzecz(W()[i-1]))||b(i+1)==='y'||gr(i+1))continue;const akc=/ú/i.test(W()[i].t);let j=i+1;while(j<N()&&!gr(j)&&PRZYS.test(b(j))&&!(o&&j===i+1&&!akc&&/^(lo|la|le)$/.test(b(j))))j++;if(j>=N()||gr(j))continue;
        const w=W()[j],c=czas(w.s),inf=bezok(w.s);if(!c.length||w.obce||c.every(h=>ODWR.test(h.l))&&(c[0].l==='gustar'||/^(me|te|le|se)$/.test(b(j-1))||!inf))continue;const inne=hasla(w.s).some(h=>h.r!=='c');
        if(!inf&&(hasla(w.s).some(h=>h.r==='d')&&!/^(quiere|es|esta|tiene|puede|va)$/.test(b(j))||o===1&&!akc&&inne&&!/^(es|quiere|esta|tiene)$/.test(b(j))))continue;
        const moje=h=>!h.inf||h.inf.split(' · ').some(x=>/^(participio|gerundio)/.test(x)||(o===0&&/^yo( \/|,)/.test(x))||(o===1&&/^tú,/.test(x)&&!(/imperativo/.test(x)&&h.inf.includes('él / ella, presente')&&(pyt0||NIE_ROZKAZ.test(h.l)))));
        if(!inf&&c.some(moje)||!inf&&!c.some(h=>/presente|pasado|futuro|imperfecto/.test(h.inf)))continue;
        const h=inf?c.find(x=>!x.inf):c.find(x=>/presente/.test(x.inf))||c[0],daw=[...Array(N()).keys()].some(k=>PO_DZIS.test(b(k))||/^pasad[oa]$/.test(b(k))),cz=inf?(daw?'pasado':'presente'):['presente','pasado','futuro','imperfecto'].find(x=>h.inf.includes(', '+x)&&!h.inf.includes('subjuntivo '+x)),f=forma(h.l,o,cz);if(!f||bez(f)===bez(w.s)||!inf&&bez(forma(h.l,o)||'')===bez(w.s))continue;
        if(b(j-1)==='se'&&inf)continue;if(b(j-1)==='se')zam(2,j-1,1,o?'te':'me');zam(2,j,1,f)}
      // „ella tener”, „ellos tiene”: pozostałe osoby po cichu i tylko na początku myśli, bo „para ella es…”, „¿cómo está usted?” są dobre
      for(let i=0;i<N()-1;i++){const o=OSB[b(i)];if(!(o>1)||!gr(i)&&!/^(pero|porque|hoy|ahora|si|cuando|siempre|ayer)$/.test(b(i-1))||gr(i+1))continue;let j=i+1;while(j<N()&&!gr(j)&&PRZYS.test(b(j)))j++;if(j>=N()||gr(j))continue;
        const w=W()[j],c=czas(w.s),inf=bezok(w.s),os=OSN[o];if(!c.length||w.obce||c.some(h=>ODWR.test(h.l))||hasla(w.s).some(h=>h.r!=='c')&&!/^(es|son|va|van|tiene|tienen|quiere|quieren)$/.test(b(j)))continue;
        if(!inf&&(c.some(h=>!h.inf||/participio|gerundio|subjuntivo|imperativo/.test(h.inf)&&!/presente/.test(h.inf)||h.inf.includes(os))||!c.some(h=>/, presente/.test(h.inf))))continue;
        /* „ella vigilo” to zwykle „ella vigiló” bez akcentu */if(!inf&&c.some(h=>bez(forma(h.l,o,'pasado')||'')===bez(w.s)))continue;
        const h=inf?c.find(x=>!x.inf):c.find(x=>/, presente/.test(x.inf)),daw=[...Array(N()).keys()].some(k=>PO_DZIS.test(b(k))||/^pasad[oa]$/.test(b(k))),f=forma(h.l,o,inf&&daw?'pasado':'presente');if(f&&bez(f)!==bez(w.s)&&b(j-1)!=='se')zam(1,j,1,f)}
      // „yo gusto el pan” → me gusta el pan. Samo „gusto” bywa rzeczownikiem, więc potrzebne jest „yo” albo początek zdania
      for(let i=0;i<N();i++){if(!/^(gusto|gusta|gustan|gustar|gustas)$/.test(b(i))||/ó/i.test(W()[i].t))continue;let a=i;while(a&&!gr(a)&&/^(no|me|te|tambien|tampoco|yo|tu|mi|ti|a)$/.test(b(a-1)))a--;const p=[];for(let k=a;k<i;k++)p.push(b(k));const yo=p.includes('yo'),tu=p.includes('tu')&&!yo,x=b(i),sam=!p.some(q=>q!=='no')&&gr(a)&&x==='gusto';
        let j=i+1;while(j<N()&&!gr(j)&&/^(mucho|muy|mas|poco|tambien|tampoco|muchisimo)$/.test(b(j)))j++;const jest=j<N()&&!gr(j),ma=jest&&/^(el|la|los|las|un|una|mi|mis|tu|tus|este|esta|estos|estas|su|sus|ese|esa|esos|esas)$/.test(b(j)),r=jest&&rzecz(W()[j+(ma?1:0)]?.s||''),in1=jest&&bezok(W()[j].s);
        if(/^(de|en|por|a)$/.test(b(i+1))&&!yo)continue;if(sam&&!(ma&&r||in1))continue;const mn=ma?/s$/.test(b(j)):!!(r&&r.mn&&!in1),f=mn?'gustan':'gusta';
        if(yo||sam||tu&&(p.includes('te')||x!=='gustas'||jest)){const os=yo||sam?'me':'te',tez=p.includes('tambien')?['a',yo?'mí':'ti','también']:p.includes('tampoco')?['a',yo?'mí':'ti','tampoco']:p[0]==='a'?['a',yo?'mí':'ti']:[];zam(yo||sam?2:1,a,i-a+1,...tez,...(p.includes('no')?['no']:[]),os,f);i=a+tez.length+1}
        else if(/^a (mi|ti)$/.test(p.slice(0,2).join(' '))&&!p.includes('me')&&!p.includes('te')&&/^gustan?$/.test(x))zam(1,i,0,p[1]==='mi'?'me':'te');}
      // „yo me duele”, „yo me encanta” → a mí me…
      for(let i=0;i<N()-2;i++)if(b(i)==='yo'&&b(i+1)==='me'&&gr(i)&&czas(W()[i+2].s).some(h=>ODWR.test(h.l)&&/^(encantar|doler|interesar|molestar|apetecer)$/.test(h.l)&&/él/.test(h.inf)))zam(1,i,1,'a','mí');
      // liczba gramatyczna przy me gusta
      for(let i=1;i<N()-1;i++){const x=b(i);if(!/^(gustan?|encantan?)$/.test(x)||!/^(me|te|le|nos|les|os)$/.test(b(i-1)))continue;let j=i+1;while(j<N()&&!gr(j)&&/^(mucho|muy|mas|poco|tambien|tampoco|muchisimo)$/.test(b(j)))j++;if(j>=N()||gr(j))continue;const q=x.replace(/n$/,''),a=b(j),w=W()[j+1],r1=rzecz(W()[j].s);
        if(/^(los|las)$/.test(a)&&q===x&&w&&rzecz(w.s)?.mn&&!CZASU.test(b(j+1))&&!/^fines$/.test(b(j+1)))zam(1,i,1,q+'n');else if(/^(el|la)$/.test(a)&&q!==x&&w&&rzecz(w.s)&&kon(j+2)&&!/^(y|e|o|u|ni)$/.test(b(j+2))&&![...Array(N()).keys()].some(k=>k>j&&/^(y|e|ni)$/.test(b(k))))zam(1,i,1,q);
        else if(r1&&r1.tylko&&r1.rodz&&!imie(a)&&!KRAJ.test(a)&&!CZASU.test(a)&&kon(j+1)&&!/^(punto|mama|papa|amigo|amiga|señor|señora)$/.test(a)){zam(1,j,0,art(r1));if(r1.mn!==(q!==x))zam(1,i,1,r1.mn?q+'n':q)}}
      // tener: hambre, sed, frío, sueño, miedo
      for(let i=0;i<N()-1;i++){const x=b(i),o={soy:0,estoy:0,eres:1,estas:1,esta:2,somos:3,estamos:3,estan:5}[x];if(o===undefined||gr(i+1))continue;let j=i+1;const po=b(j)==='un'&&b(j+1)==='poco'?(b(j+2)==='de'?3:2):0;if(po)j+=po;else if(/^(much[oa]|muy|tan|bastante)$/.test(b(j)))j++;const c=b(j);
        if(!(o===0?/^(hambre|sed|sueño|miedo|prisa|frio|calor)$/:KONIECZNE).test(c)||!kon(j+1)||/^(frio|calor)$/.test(c)&&b(j+1)==='como'||b(j+1)==='que'&&o)continue;const co=W()[j].s;zam(2,i,1,['tengo','tienes','tiene','tenemos',,'tienen'][o]);if(po===2)zam(2,j,0,'de');else if(!po&&j>i+1&&/^(muy|much[oa])$/.test(b(j-1)))zam(2,j-1,1,CZUCIE_F.test(c)?'mucha':'mucho');if(bez(co)==='frio')W()[j+(po===2?1:0)].s='frío'}
      for(let i=0;i<N()-2;i++)if(/^(tengo|tienes|tiene|tenemos|tienen|tenia|hace)$/.test(b(i))&&!gr(i+1)&&!gr(i+2)&&/^(muy|much[oa])$/.test(b(i+1))&&CZUCIE.test(b(i+2))&&kon(i+3)){const d=CZUCIE_F.test(b(i+2))?'mucha':'mucho';if(b(i+1)!==d)zam(1,i+1,1,d)}
      for(let i=0;i<N()-1;i++)if(/^(es|esta)$/.test(b(i))&&(gr(i)||/^(hoy|ahora|aqui|fuera|ya|no)$/.test(b(i-1)))&&!gr(i+1)){const m=/^(muy|mucho)$/.test(b(i+1)),c=b(i+1+(m?1:0));if((c==='calor'||c==='frio'&&b(i+1)==='mucho')&&kon(i+2+(m?1:0))){zam(1,i,1,'hace');if(b(i+1)==='muy')zam(1,i+1,1,'mucho')}}
      // estar: cansado na głos, inne stany po cichu. „Es cansado” o pracy jest dobrze, więc „es” tylko po osobie
      for(let i=0;i<N()-1;i++){const x=b(i);if(gr(i+1)||!/^(soy|eres|es|somos|tengo)$/.test(x))continue;let j=i+1;while(/^(muy|tan|bastante|mas|mucho)$/.test(b(j))&&!gr(j+1))j++;if(b(j)==='un'&&b(j+1)==='poco')j+=2;const c=b(j);if(!c||!(kon(j+1)||b(j+1)==='de'))continue;const f={soy:'estoy',eres:'estás',es:'está',somos:'estamos',tengo:'estoy'}[x];
        if(/^cansad[oa]s?$/.test(c)){if(x==='es'&&!/^(ella|el|usted)$/.test(b(i-1))||x==='tengo'&&/s$/.test(c))continue;if(b(j-1)==='mucho')zam(2,j-1,1,'muy');zam(2,i,1,f)}
        else if(/^(soy|eres|somos)$/.test(x)&&(/^((content|enfadad|preocupad|ocupad|perdid|sentad|asustad|enferm)[oa]|triste)s?$/.test(c)||/^(bien|mal)$/.test(c)&&(j+1>=N()||gr(j+1)||/^(gracias|hoy|y)$/.test(b(j+1)))))zam(1,i,1,f)}
      // lata: cuántos años eres, soy treinta años, cuatro año
      for(let i=0;i<N()-1;i++)if(/^cuant[oa]s?$/.test(b(i))&&/^años?$/.test(b(i+1))){if(b(i)!=='cuantos')zam(1,i,1,'cuántos');if(b(i+1)==='año')zam(1,i+1,1,'años');if(/^(eres|estas)$/.test(b(i+2))&&kon(i+3))zam(2,i+2,1,'tienes');else if(b(i+2)==='es'&&b(i+3)==='tu')zam(2,i+2,2,'tienes','tú')}
      {const licz=k=>LICZ.test(b(k))||CYFRY.test(b(k))||b(k)==='un'&&b(k-1)==='y'&&LICZ.test(b(k-2));for(let i=1;i<N();i++){if(!/^(año|ano|años)$/.test(b(i))||!licz(i-1)||gr(i))continue;if(b(i)!=='años')zam(2,i,1,'años');let k=i-1;while(k>0&&(licz(k-1)||b(k-1)==='y'&&licz(k-2)))k--;const x=b(k-1);if(k&&/^(soy|eres|estoy|estas)$/.test(x)&&!/^(mas|menos|mayor|menor|aqui|en|con|sin|trabajando|viviendo)$/.test(b(i+1)))zam(2,k-1,1,/^(soy|estoy)$/.test(x)?'tengo':'tienes')}
      // rzeczownik po liczebniku i po „muchos”
        for(let i=0;i<N()-1;i++){const x=b(i),L=licz(i)&&x!=='un'&&!/^(la|las|los|a|nosotros|ellos|ellas|somos|numero)$/.test(b(i-1)),M=/^(muchos|muchas|pocos|pocas|varios|varias|algunos|algunas|unos|unas|esos|esas|mis|tus|sus)$/.test(x),A=/^(los|las)$/.test(x);if(!L&&!M&&!A||gr(i+1))continue;const w=W()[i+1],r=rzecz(w.s),h=r?.h;if(!r||r.mn||h.inf||NIEPOL.test(b(i+1))||imie(w.s)||(A?!r.tylko:r.pd||czas(w.s).some(h=>/^yo,/.test(h.inf))))continue;const f=mnogie.get(r.l);if(f&&bez(f)!==bez(w.s))zam(1,i+1,1,f)}}
      // powitania i podziękowania
      for(let i=0;i<N()-1;i++){const x=b(i),y=b(i+1);if(gr(i+1))continue;if(/^buen[oa]s?$/.test(x)&&/^(dias?|tardes?|noches?)$/.test(y)&&(gr(i)||/^hola$/.test(b(i-1)))&&(i+2>=N()||gr(i+2)||imie(W()[i+2].s)||/^(señora?|a)$/.test(b(i+2)))){const c=/^d/.test(y)?['buenos','días']:/^t/.test(y)?['buenas','tardes']:['buenas','noches'];if((x!==c[0]||bez(c[1])!==y)&&!(x==='buena'&&/^(tarde|noche)$/.test(y)&&0))zam(1,i,2,...c)}
        if(/^(mucho|mucha|muchos|muy)$/.test(x)&&y==='gracias')zam(1,i,1,'muchas');
        /* „es mucho bonito” → muy; „mucho mejor” i „mucho frío” są dobre */if(x==='mucho'&&/^(es|soy|eres|son|somos|estoy|esta|estas|estan|estamos)$/.test(b(i-1))&&!gr(i)&&kon(i+2)){const h=hasla(W()[i+1].s);if(h.some(q=>q.r==='p')&&h.every(q=>q.r==='p'||q.r==='c'&&/participio/.test(q.inf))&&!/^(mejor|peor|mayor|menor|much\w*|frio|dulce|antes)$/.test(y))zam(1,i,1,'muy')}
        if(x==='mucho'&&MASA.test(y)&&rzecz(y)?.zen&&!/^(gustan?|encantan?)$/.test(b(i-1)))zam(1,i,1,'mucha')}
      // quiero, puedo + „yo” zamiast bezokolicznika: „quiero compro pan”
      for(let i=0;i<N()-1;i++){const j=/^(quiero|puedo|necesito|debo)$/.test(b(i))?i+1:b(i)==='voy'&&b(i+1)==='a'?i+2:0;if(!j||j>=N()||gr(j))continue;const s=W()[j].s,c=hasla(s);if(c.length&&c.every(h=>h.r==='c'&&/(^|· )yo, presente/.test(h.inf))&&!/^(tengo|soy|estoy|voy|creo|se|prefiero|quiero|puedo|necesito|debo)$/.test(b(j)))zam(1,j,1,c[0].l)}
      // rodzajnik zgadza się z rzeczownikiem
      for(let i=0;i<N()-1;i++){const x=b(i),w=W()[i+1];if(gr(i+1))continue;const r=rzecz(w.s);if(!r||r.pd||imie(w.s))continue;
        if(/^(el|la|los|las|un|una)$/.test(x)&&r.rodz&&!r.dziw&&!/^él$/i.test(W()[i].t)){const c=art(r,/^un/.test(x)),pewny=!r.c||/^un/.test(x)||/^(es|son|esta|estan|de)$/.test(b(i+2))||/^(en|de|con|a|para|por|sobre)$/.test(b(i-1));if(c!==x&&pewny&&r.mn===/s$/.test(x))zam(1,i,1,c)}
        else if(/^(la|una)$/.test(x)&&r.dziw&&r.tylko&&!r.mn&&/^(agua|aguila|alma|hambre|hacha|aula|ancla)$/.test(b(i+1)))zam(1,i,1,x==='la'?'el':'un');
        else if(x==='este'&&r.rodz&&r.tylko&&r.zen&&!r.dziw&&!r.mn)zam(1,i,1,'esta');
        else if(x==='ese'&&r.rodz&&r.tylko&&r.zen&&!r.dziw&&!r.mn)zam(1,i,1,'esa');
        /* „ir a playa”, „estoy en plaza”, „dónde está playa” */
        else if((x==='a'&&/^(voy|vamos|ir|vas|va|van|fui|fue|fuimos|llegar|llego|volver|vuelvo)$/.test(b(i-1))||x==='en'&&/^(estoy|esta|estas|estamos|estan)$/.test(b(i-1)))&&!gr(i)&&MIEJSCE.test(b(i+1))&&!r.mn)zam(1,i+1,0,art(r));
        else if(/^(esta|estan)$/.test(x)&&b(i-1)==='donde'&&(r.tylko||MIEJSCE.test(b(i+1)))&&!ZERO.has(b(i+1))&&!/^(mama|papa|dios)$/.test(b(i+1))){if(r.mn!==(x==='estan'))zam(1,i,1,r.mn?'están':'está');zam(1,i+1,0,art(r))}}
      // przymiotnik na -o obok rzeczownika
      for(let i=1;i<N()-1;i++){const d=b(i-1),L=LICZ.test(d)||CYFRY.test(d);if(gr(i)||!L&&!/^(el|la|los|las|un|una|unos|unas|mi|tu|su|mis|tus|sus|nuestr[oa]s?|est[ea]|ese|esa)$/.test(d)||gr(i+1))continue;const r=rzecz(W()[i].s);if(!r||!r.rodz||r.pd||imie(W()[i].s))continue;
        let j=i+1,jest=0;if(/^(es|son|esta|estan)$/.test(b(j))){jest=1;if(!(i===1||gr(i-1)||/^(que|porque|pero|hoy|ahora|si|cuando|aqui)$/.test(b(i-2)))||r.mn&&/^(es|esta)$/.test(b(j))||!r.mn&&/^(son|estan)$/.test(b(j)))continue;j++;while(/^(muy|mas|tan|bastante|demasiado)$/.test(b(j)))j++;if(b(j)==='un'&&b(j+1)==='poco')j+=2}else if(CZASU.test(b(i)))continue;
        if(j>=N()||gr(j)||/^(much|poc|tant|demasiad|tod|otr|mism|buen)[oa]s?$/.test(b(j))&&!(jest&&/^buen/.test(b(j))))continue;if(!jest&&OSTAN.test(b(j))||/^(y|claro|oscuro|vivo|e)$/.test(b(j+1)))continue;const p=hasla(W()[j].s),h=p.find(q=>q.r==='p');if(!h||p.some(q=>q.r==='r'||q.r==='z'||q.r==='d'||q.r==='c'&&!/participio/.test(q.inf))||!/o$/.test(h.l))continue;
        const f=h.l.slice(0,-1)+(r.zen?'a':'o')+(r.mn?'s':'');if(bez(f)!==bez(W()[j].s))zam(1,j,1,f)}
      // a + el, de + el
      for(let i=0;i<N()-2;i++)if(/^(a|de)$/.test(W()[i].s)&&W()[i+1].s==='el'&&!/él|El/.test(W()[i+1].t)&&!gr(i+1)&&rzecz(W()[i+2].s)&&!gr(i+2))zam(1,i,2,b(i)==='a'?'al':'del')}
    const ak1=[],napis=/[.!?¿¡…:]/.test(tekst)?zeZnakami(l,reszta):zloz(l,tekst,pyt0,1,ak1),slowa=W().map((x,i)=>[x.t,ak1[i]||x.s,x.zm||0]);
    /* niżej tylko do rozumienia: nikt tego nie zobaczy jako poprawki */
    if(dosl){const x=W().filter(w=>w.dosl).map(w=>w.t).join(' '),p=bez(tekst);if(x&&/como (se (dice|puede decir|traduce)|digo|decis|dices|decimos|puedo decir)/.test(p)&&!/en polaco/.test(p))return{napis,zd:`¿Cómo se dice ${x} en español?`,slowa,waga,nz:0,niep:0,blis:0,n:n0,dosl:1}}
    else{if(b(0)==='ola'&&(N()<4||l[1]?.z))zam(0,0,1,'hola');if(b(0)==='porque'&&(pyt0||N()<2))zam(0,0,1,'por','qué');
      for(let i=0;i<N()-1;i++)if(b(i)==='donde'&&/^(es|son|hay)$/.test(b(i+1))&&/^(el|la|los|las|mi|tu|su)$/.test(b(i+2))&&!WYDARZ.test(b(i+3)))zam(0,i+1,1,b(i+1)==='son'?'están':'está');
      const k=N()-1;if(pyt0&&k>1&&PYT[b(k)]&&b(k)!=='que'&&!gr(k)&&!/^(se|sabes|sabe|y|de|a)$/.test(b(k-1))&&![...Array(k).keys()].some(i=>PYT[b(i)]&&b(i)!=='como')){const x=W()[k].s;l.splice(l.indexOf(W()[k]),1);l.unshift({t:x,s:x});if(b(1)==='tu')zam(0,1,1)}}
    return{napis,zd:zloz(l,tekst,pyt0),slowa,waga,nz,niep,blis,n:n0,zgad:l.some(x=>x.zg),dosl:dosl?1:0}}

  /* zdanie ze znakami postawionymi przez osobę grającą: zmieniają się tylko poprawione słowa (i akcenty) */
  function zeZnakami(l,reszta){let w='';const s0=l.filter(x=>x.s),D=x=>x[0].toUpperCase()+x.slice(1);s0.forEach((x,i)=>{const nowa=!i||/[.!?¿¡…]/.test(x.g||''),s=!x.dosl&&imie(x.s)&&!x.wl?LUDZIE[imie(x.s)].i.split(' ').find(q=>bez(q)===bez(x.s))||x.s:x.s;w+=(x.g??(i?' ':''))+(nowa&&/^(\p{Lu}|$)/u.test(x.t||'')||!i?D(s):s)});return w+reszta}

  /* słowa na zdanie: akcenty w pytaniu, duża litera, znaki. To nie są poprawki, o których się mówi */
  function zloz(l0,tekst,pyt0,nap,wy){const l=l0.map(x=>({...x})),W=l.filter(x=>x.s),w=W,cos=/^(de|a|en|para|por|con|y|desde|hasta)$/,ma=/[.!]/.test(tekst);let p0=0;while(p0<w.length-1&&(cos.test(bez(w[p0].s))||/^(hola|perdona|perdon|oye|senor|senora|señor|señora|disculpa)$/.test(bez(w[p0].s))||imie(w[p0].s)))p0++;
    const q0=w[p0]&&bez(w[p0].s),n1=w[p0+1]?.s,q1=n1&&bez(n1),reszta=w.slice(p0+1).some(x=>czas(x.s).length&&!rzecz(x.s)&&!hasla(x.s).some(h=>h.r==='p'));
    /* „hay un gato en el tejado” bez znaków to stwierdzenie, „hay pan” to pytanie */
    /* bez znaków (z mikrofonu): „tienes…”, „te gusta…”, „puedes…” to pytania; «qué pena», «qué bonito» to okrzyki */
    /* „tienes unas naranjas muy buenas”: kto sam ocenia, ten chwali, a nie pyta */
    const ocena=w.some((x,i)=>i>p0+1&&/^(muy|tan)$/.test(bez(x.s))&&w[i+1]&&hasla(w[i+1].s).some(h=>h.r==='p'||h.r==='c'&&/participio/.test(h.inf)));
    const okrzyk=!pyt0&&q0==='que'&&(!reszta||CZUCIE.test(q1)||hasla(n1).some(h=>h.r==='p')&&!rzecz(n1))&&n1&&!/^(tal|hora|dia|edad|color|tipo|nombre|fecha|es|mas)$/.test(q1)&&!czas(n1).some(h=>/presente/.test(h.inf)&&!rzecz(n1)),pw2=!ma&&(!ocena&&w[p0]&&q1&&q1!=='muy'&&!/^(un|una|mi|tan|muy)$/.test(q0==='eres'||q0==='estas'?q1:'')&&czas(w[p0].s).some(h=>/(^|· )tú, presente/.test(h.inf))||q0==='te'&&/^gustan?$/.test(q1)||!nap&&q0==='hay'&&!p0&&!(w.slice(2).some(x=>bez(x.s)==='en')&&!/^(algo|alguien|algun[oa]?|que)$/.test(q1)));
    const slowko=!!PYT[q0]&&(pyt0||!ma)&&w.length>p0+(q0==='que'||q0==='como'?1:0)&&!(!pyt0&&q0==='como'&&!(/^(se|te|me|le|lo|os|nos|es|son|esta|estan|estas|eres|va|van|vas|voy|puedo|digo|llego|haces|hace|hago|dices|funciona|fue|ha|has)$/.test(q1)))&&!(!pyt0&&q1==='siempre')&&!(!pyt0&&q0==='cuando'&&w.slice(p0+1).some(x=>czas(x.s).some(h=>/imperfecto|subjuntivo/.test(h.inf))))&&!(!pyt0&&(okrzyk||q0==='que'&&n1&&czas(n1).length&&hasla(n1).every(h=>h.r==='c'&&/^[^·]*subjuntivo/.test(h.inf)))),pytanie=pyt0||pw2||slowko;
    if((slowko||okrzyk)&&PYT[q0]&&!w[p0].dosl)w[p0].s=PYT[q0];
    w.forEach((x,i)=>{if(x.dosl||x.wl)return;const c=bez(x.s),n=w[i+1]&&w[i+1].s,pn=n&&hasla(n)||[],akc=/[áéíóú]/i.test(x.t||'');if(akc&&bez(x.t)===c){x.s=x.t.toLowerCase();return}if(c==='estas'&&!(n&&rzecz(n)&&!czas(n).length))x.s='estás';if(c==='esta'&&(i&&/^(donde|como|quien)$/.test(bez(w[i-1].s))||!(n&&rzecz(n))||bez(n)==='cerca'))x.s='está';if(c==='estan')x.s='están';if(c==='tu'&&(!n||czas(n).length&&!rzecz(n)&&!pn.some(h=>h.r==='p')))x.s='tú';if(c==='mi'&&i&&bez(w[i-1].s)==='a'&&!(n&&rzecz(n)))x.s='mí';if(c==='si'&&!i&&(w.length===1||l[1]?.z))x.s='sí';if(c==='se'&&i&&/^(no|lo|yo)$/.test(bez(w[i-1].s))&&!n)x.s='sé'});
    if(wy)wy.push(...w.map(x=>x.s));
    /* duża litera na początku, znaki pytania wokół pytania */
    const sl=l.filter(x=>x.s||/[,;]/.test(x.z)).map(x=>x.s?x:{z:','}),pw=pytanie&&p0&&/^(hola|perdona|oye|disculpa)$/.test(bez(w[0].s))?w[p0]:null;while(sl.length&&!sl.at(-1).s)sl.pop();while(sl.length&&!sl[0].s)sl.shift();let wyn='';sl.forEach((x,i)=>{if(x===pw)wyn+=(wyn.endsWith(',')?'':',')+' ¿';wyn+=x.s?(wyn&&x!==pw?' ':'')+(imie(x.s)&&!x.wl&&!x.dosl?LUDZIE[imie(x.s)].i.split(' ').find(q=>bez(q)===bez(x.s))||x.s:x.s):','});wyn=wyn[0].toUpperCase()+wyn.slice(1);const wyk=(/!/.test(tekst)||okrzyk)&&!pytanie;return pw?wyn+'?':pytanie?`¿${wyn}?`:wyk?`¡${wyn}!`:wyn+'.'}

  /* zdanie poprawione, bez zgadywania słów */
  /* zdanie do zapisania na tablicy albo w zeszycie: także drobiazgi, akcenty, ¿ i kropka, a literówka wtedy, gdy słowo podobne do niej jest jedno.
     Gdzie słowa nie da się poznać, zdanie zostaje takie, jak je powiedziano */
  const czysto=tekst=>tekst.trim().split(/(?<=[.!?…])\s+/).map(z=>{const r=licz(z);if(r.niep||!r.n){const x=z.replace(/^[\s.,;]+|[\s.,;]+$/g,'');return x&&x[0].toUpperCase()+x.slice(1)+(/[.!?…]$/.test(x)?'':'.')}return r.zgad?licz(z,1).zd:r.zd}).filter(Boolean).join(' ');
  function popraw(tekst){const r=licz(tekst);return{get pis(){return czysto(tekst)},popr:r.napis,napis:r.napis,sens:r.zgad?licz(tekst,1).zd:r.zd,waga:r.waga,cicho:r.waga===1?r.napis:'',slowa:r.slowa,zmian:r.slowa.filter(x=>x[2]).length,niep:r.niep,nz:r.nz,blis:r.blis,n:r.n}}

  /* podobieństwo do wzorów: rzecz i osoba wchodzą w puste miejsca. kryje: wszystkie ważne słowa zdania są we wzorze i na odwrót */
  const MALE=new Set('a al de del el la los las un una unos unas y en yo tu muy mucho mucha hoy ahora aqui hola oye perdona'.split(' ')),WZM=new Set('a al de del el la los las un una en y yo'.split(' ')),DRUT=new Set('a al de del el la los las un una en y'.split(' '));
  const osoby=t=>new Set(czas(t).flatMap(h=>h.inf.split(' · ').map(x=>h.l+'|'+x)));
  const zgodne=(x,y)=>{if(x===y)return true;const a=czas(x),c=czas(y);if(!a.length||!c.length)return false;const wsp=a.some(h=>c.some(q=>q.l===h.l));if(!wsp)return false;if(bezok(x)!==bezok(y))return bezok(x);const p=osoby(y);return[...osoby(x)].some(q=>p.has(q))};
  function wzor(tekst){if(!I)buduj();const w=(bez(tekst).replace(/por favor/g,'').match(/[a-zñ]+|\d+/g)||[]);if(!w.length)return null;let osoba=null,rz=null,gubi=false;const s=[];
    for(let i=0;i<w.length;i++){const o=imie(w[i]);if(o){if(osoba)gubi=true;osoba=o;if(s.at(-1)==='tia')s.pop();s.push('@');continue}const r=!FUN.includes(' '+w[i]+' ')&&rzecz(w[i]);if(r&&!ulub.has(w[i])||r&&r.tylko&&!/^(nombre|hora|dia|tiempo|familia|edad|trabajo|gracias|años|hambre|sed|frio|calor|prisa|sueño|miedo|ayuda|pueblo|favor|comida|fecha|vida|cosa|cosas|historia|noche|noches|tarde|tardes|dias|mañana|precio|lugar|mujer|marido|hijos|hermanos)$/.test(w[i])){while(/^(el|la|los|las|un|una|mi|tu|su|al|del)$/.test(s.at(-1))){if(/^(mi|tu|su)$/.test(s.pop()))gubi=true}if(rz)gubi=true;rz=r;rz.w=w[i];s.push('#');continue}s.push(w[i])}
    const lem=x=>czas(x).map(h=>h.l),pam=new Map(),podob=(a,c)=>{if(a===c)return 1;if(a==='#'||a==='@'||c==='#'||c==='@')return 0;const k=a+' '+c;let v=pam.get(k);if(v===undefined)pam.set(k,v=a.length>4&&c.length>4&&!hasla(a).length&&odl(brzmi(a),brzmi(c),1)<=1?.8:a.length>2&&c.length>2&&lem(a).some(h=>lem(c).includes(h))?.85:0);return v};
    /* jednakowo zbliżone wzory rozstrzyga to, czy niczego nie gubią */
    let naj=[];for(const q of wz.l){let m=0,kryje=false;for(const c of q.s){if(c.includes('@')&&!osoba||c.includes('#')&&!rz)continue;const uz=new Set();let su=0,wa=0,wb=0,tresc=0;for(const x of s){const g=wz.waga(x);wa+=g;let n=0,k=-1;c.forEach((y,i)=>{if(uz.has(i))return;const p=podob(x,y);if(p>n){n=p;k=i}});if(k>=0){uz.add(k);su+=n*(g+wz.waga(c[k]));if(c[k]!=='#'&&c[k]!=='@')tresc+=n*g}}for(const y of c)wb+=wz.waga(y);const v=tresc<.2?0:su/(wa+wb),kr=!gubi&&s.every(x=>MALE.has(x)||c.some(y=>zgodne(x,y)))&&c.every(y=>WZM.has(y)||s.some(x=>zgodne(x,y)))&&(c.some(y=>!MALE.has(y))||s.join()===c.join());if(kr&&!kryje||v>m&&kr===kryje){m=v;kryje=kr}}if(m>.3)naj.push([m,q.k,kryje])}
    naj.sort((a,c)=>c[2]-a[2]||c[0]-a[0]);if(!naj.length)return null;const [m,k,kryje]=naj[0];let zd=k;if(osoba)zd=zd.replace('{o}',LUDZIE[osoba].i);if(zd.includes('{n}')){const a=/^¿(Tienes|Vendes)/.test(zd)?(rz.mn||ZERO.has(rz.w)?'':art(rz,1)+' '):art(rz)+' ',f=ak.get(rz.w)||rz.w;zd=zd.replace('{n}',a+f);if(rz.mn)zd=zd.replace('¿Dónde está','¿Dónde están').replace(/(e gusta|Me gusta)(?= )/,'$1n').replace('sirve','sirven')}
    /* propozycja do «¿Quieres decir…?» musi mieć w sobie wszystko, co ktoś powiedział, i nie dokładać wiele od siebie */
    const zdS=bez(zd).match(/[a-zñ]+/g),wlasne=w.filter(x=>!DRUT.has(x)),blisk=wlasne.filter(x=>!MALE.has(x)&&!/^(me|te|se|no|lo|le)$/.test(x)).length>1&&wlasne.every(x=>zdS.some(y=>zgodne(x,y)||x.length>4&&!hasla(x).length&&odl(x,y,1)<=1))&&zdS.filter(y=>!MALE.has(y)&&!w.some(x=>zgodne(x,y))).length<=1;
    return{m,zd,kryje,blisk,dr:naj[1]?.[0]||0}}

  /* opis wyniku: na górze pliku */
  function rozum(tekst,pewne){const r=licz(tekst);if(!r.n)return{typ:'nic'};const wsp={napis:r.napis,waga:r.waga,popr:r.waga===2?r.napis:'',cicho:r.waga===1?r.napis:'',slowa:r.slowa},odp=zd=>({typ:'odp',zd,...wsp});
    if(r.dosl)return odp(r.zd);
    // większość słów jest obca albo to nie jest hiszpański
    if(/[ąćęłńśźż]/i.test(tekst)&&!/c[oó]mo se (dice|llama)/i.test(tekst))return{typ:'nic',obcy:1};
    const wl=bez(tekst).match(/[a-zñ]+/g)||[],ob=wl.filter(x=>OBCE.test(x)).length;if(ob>1&&ob/r.n>=.3||ob&&ob/r.n>=.5||r.n>1&&r.blis/r.n>.5)return{typ:'nic',obcy:1};if(r.n>2&&new Set(wl).size===1)return{typ:'nic'};
    // słowa nieznane, ale podobne do znanych: domysł służy tylko do zrozumienia
    const o=pewne(r.zd),g=r.zgad&&!r.niep?licz(tekst,1):r,o2=g!==r?pewne(g.zd):o;if(o.gl&&!(o2.gl&&o2.temat&&!o.temat)&&r.nz/r.n<=.5)return odp(r.zd);if(r.zgad&&!r.niep&&o2.gl&&r.nz/r.n<=.34)return odp(g.zd);
    const w=wzor(g.zd),pyt=/¿/.test(g.zd);if(w&&/^¿/.test(w.zd)!==pyt&&w.m<.99)w.m-=.13;
    if(w&&w.kryje&&w.m>=.7&&r.niep<=(r.n>3?1:0)&&r.nz/r.n<=.34)return odp(w.zd);
    if(w&&w.blisk&&!r.niep&&w.m>=.46&&r.nz/r.n<=.5&&(r.nz||(pyt?w.m>=.58:!o2.temat&&w.m>=.6)))return{typ:'pyta',zd:w.zd,napis:r.napis,waga:0,popr:'',cicho:'',slowa:r.slowa};
    if(r.nz/r.n>.5||(r.nz+r.niep)/r.n>.6)return{typ:'nic'};
    if(o.temat)return odp(r.zd);if(o2.temat&&!r.niep)return odp(g.zd);
    return r.n>1?{...odp(r.zd),typ:'niewiem'}:{typ:'nic'}}
  return{rozum,popraw,wzor,WZORY}}
