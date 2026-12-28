/* Rozmowy przez telefon na korbkę (telefono.js). Odpowiedzi zależą od tego, co się naprawdę dzieje: C – stan świata
   {gdzie: z którego aparatu mówi Marina ('faro' | 'choza'), h, dz, d: deszcz(dz,h), barco: S.barco,
    ladunek: czy na pokładzie coś leży, swieci, naciag: ile godzin temu nakręcono mechanizm lampy, samo: noc, w którą Marina tam nie dyżuruje}.
   W noce, w które Marina zostaje na dole, o lampie w ogóle się tu nie mówi. */
const pora=C=>C.h>=20.5||C.h<6?'noche':'dia';
/* ile zostało: do pełnych słów, bo Marina nie patrzy na zegarek co do minuty */
const deszczT=C=>{const {d}=C;if(d.pada>0)return C.gdzie==='faro'?['Aquí está lloviendo. El agua golpea los cristales.','Tu pada. Woda uderza o szyby.']:['Está lloviendo. Lo oigo en el tejado.','Pada. Słyszę to na dachu.'];
  if(d.idzie!=null&&d.idzie<2.5)return['Hay nubes oscuras. Va a llover dentro de poco.','Są ciemne chmury. Niedługo będzie padać.'];
  if(d.po!=null&&d.po<3)return['Ya no llueve, pero todo está mojado.','Już nie pada, ale wszystko jest mokre.'];
  if(d.idzie!=null)return pora(C)==='noche'?['Ahora no llueve. Pero huele a lluvia.','Teraz nie pada. Ale pachnie deszczem.']:['Ahora hace bueno. Más tarde va a llover.','Teraz jest ładnie. Później będzie padać.'];
  return pora(C)==='noche'?['No llueve. Se ven las estrellas.','Nie pada. Widać gwiazdy.']:['Hace buen tiempo. El mar está tranquilo.','Jest ładna pogoda. Morze jest spokojne.']};
const barcaT=C=>{const b=C.barco||{},nie=C.dz%2===1,jest=b.dz===C.dz&&b.e!==1&&b.e!==2;if(jest)return C.ladunek?['Sí, ya está en el muelle. Hay cajas en la cubierta.','Tak, stoi już przy pomoście. Na pokładzie są skrzynki.']:['Sí, ya está en el muelle. Está vacía.','Tak, stoi już przy pomoście. Jest pusta.'];
  if(nie&&C.h<9.2)return['Todavía no. Salgo esta mañana y vuelvo a mediodía.','Jeszcze nie. Wypływam dziś rano i wracam w południe.'];
  return nie?['Hoy la barca no sale. Está en el muelle.','Dziś barka nie wypływa. Stoi przy pomoście.']:['Hoy la barca no sale. Mañana voy a por mercancía.','Dziś barka nie wypływa. Jutro płynę po towar.']};
const gdzieT=C=>C.gdzie==='faro'?['En el faro, abajo. Estoy al lado de la mesa.','W latarni, na dole. Stoję przy stole.']:['En casa, al lado de la estufa. ¿Y tú? ¿En el faro?','W domu, obok piecyka. A ty? W latarni?'];
const lampaT=C=>C.swieci?['Está encendida y da vueltas. Todo va bien.','Pali się i się kręci. Wszystko w porządku.']:C.gdzie==='faro'?['Todavía está apagada. La enciendo al anochecer.','Jeszcze jest zgaszona. Zapalam ją o zmierzchu.']:C.naciag>9?['De día está apagada. Pero la pesa ya está abajo. ¿Le das cuerda?','W dzień jest zgaszona. Ale ciężar jest już na dole. Nakręcisz mechanizm?']:['De día está apagada. Por la tarde subo y la enciendo.','W dzień jest zgaszona. Po południu wchodzę na górę i ją zapalam.'];
/* klucz: {zdanie gracza, kiedy je w ogóle podsuwać, wzór na inne sposoby powiedzenia tego samego, odpowiedź} */
export const TEMATY_TEL={
  tiempo:{es:'¿Qué tiempo hace ahí?',pl:'Jaka jest tam pogoda?',w:/\b(tiempo hace|llueve|lloviendo|llover|lluvia|nubes?|hace (sol|frío|calor|bueno|viento)|estrellas)\b/,o:deszczT},
  barca:{es:'¿Ha llegado la barca?',pl:'Czy przypłynęła barka?',w:/\b(barca|barcaza|barco)\b/,o:barcaT},
  lampara:{es:'¿Cómo está la lámpara?',pl:'Co słychać u lampy?',jest:C=>!C.samo,w:/^(?!.*\bqui[eé]n)(?=.*\b(l[aá]mpara|luz|pesa|mecanismo)\b)(?=.*\b(c[oó]mo|est[aá]|funciona|va|gira|encendida|apagada|cuerda)\b)(?!.*\b(he dado|he girado|ya est[aá])\b)/,o:lampaT},
  cuerda:{es:'Ya le he dado cuerda a la lámpara.',pl:'Mechanizm lampy jest już nakręcony.',jest:C=>!C.samo&&C.gdzie==='choza'&&C.naciag<2.5,w:/\b(he dado cuerda|he girado la manivela)\b/,o:C=>C.naciag<2.5?['Gracias. Así esta tarde subo con calma.','Dzięki. To po południu wejdę na górę bez pośpiechu.']:['Desde aquí no lo veo. Gira la manivela de arriba.','Stąd tego nie widać. Zakręć korbą na górze.']},
  donde:{es:'¿Dónde estás?',pl:'Gdzie jesteś?',w:/\b(d[oó]nde est[aá]s|est[aá]s en (casa|el faro|el puerto))\b/,o:gdzieT},
  oir:{es:'¿Me oyes bien?',pl:'Dobrze mnie słychać?',w:/\b(me oyes|se oye|me escuchas|no te oigo|te oigo)\b/,o:()=>['Te oigo, pero suenas como dentro de una botella.','Słyszę, tylko brzmisz jak z wnętrza butelki.']},
  venir:{es:'¿Vienes al faro?',pl:'Przyjdziesz do latarni?',jest:C=>!C.samo&&C.gdzie==='choza'&&C.h>6.9&&C.h<17,w:/\b(vienes|ven|puedes venir|vas a venir)\b/,o:C=>!C.samo&&C.gdzie==='choza'&&C.h>6.9&&C.h<17?['Más tarde. Subo a las cinco y pico, como siempre.','Później. Idę na górę kilka minut po piątej, jak zawsze.']:['Ahora no puedo. Hablamos mañana.','Teraz nie mogę. Pogadamy jutro.']},
  volver:{es:'¿Cuándo vuelves a casa?',pl:'Kiedy wracasz do domu?',jest:C=>C.gdzie==='faro',w:/\b(cu[aá]ndo vuelves|vuelves a casa|a qu[eé] hora vuelves)\b/,o:C=>C.gdzie==='faro'?['Por la mañana, cuando apago la lámpara.','Rano, kiedy zgaszę lampę.']:['Ya estoy en casa. Aquí está el teléfono.','Już jestem w domu. Tu jest telefon.']},
  para:{es:'¿Con quién habla este teléfono?',pl:'Z kim łączy ten telefon?',w:/\btel[eé]fono\b/,o:C=>C.gdzie==='faro'?['Solo con mi casa del puerto. Es un cable muy corto.','Tylko z moim domem w porcie. To bardzo krótki kabel.']:['Solo con el faro. Es un cable muy corto.','Tylko z latarnią. To bardzo krótki kabel.']},
};
/* Marina dzwoni sama: najwyżej raz dziennie i tylko wtedy, gdy jest po co. Skąd dzwoni, kiedy, co mówi po «¿Diga?» */
export const LLAMADAS=[
  {id:'lluvia',z:'choza',jest:C=>C.d.pada===0&&C.d.idzie!=null&&C.d.idzie<2.2&&C.d.idzie>.25,es:['Soy Marina. Va a llover dentro de poco. Cierra bien la puerta.','Tu Marina. Niedługo będzie padać. Zamknij dobrze drzwi.']},
  {id:'lluviaF',z:'faro',jest:C=>C.d.pada===0&&C.d.idzie!=null&&C.d.idzie<2.2&&C.d.idzie>.25,es:['Soy Marina. Desde el faro veo nubes. Va a llover.','Tu Marina. Z latarni widać chmury. Będzie padać.']},
  {id:'barca',z:'choza',jest:C=>C.barco?.e!==2&&C.barco?.dz===C.dz&&C.barco.prz&&C.dz*24+C.h-C.barco.prz<3.5&&C.dz*24+C.h>C.barco.prz+.2,es:['Soy Marina. Ya está aquí la barca. ¿La ves desde arriba?','Tu Marina. Barka już jest. Widać ją z góry?']},
  {id:'barcaF',z:'faro',jest:C=>C.dz%2===0&&C.h>20.9,es:['Soy Marina. Mañana salgo temprano con la barca. ¿Quieres venir al muelle?','Tu Marina. Jutro wcześnie wypływam barką. Przyjdziesz na pomost?']},
  {id:'lampara',z:'choza',jest:C=>!C.samo&&C.naciag>9&&C.h>8&&C.h<17,es:['Soy Marina. La pesa de la lámpara está abajo. ¿Le das cuerda arriba?','Tu Marina. Ciężar od lampy jest na dole. Nakręcisz mechanizm na górze?']},
];
export const TEL={diga:['¿Diga?','Słucham?'],nadie:'No contesta nadie.',ocupado:'El teléfono está ocupado.',adios:'Hasta luego.',colgo:'Ha colgado.',nada:'Solo se oye el cable.'};
export const SLOWA_TELEFONU=()=>[['la horquilla','widełki (telefonu)'],['la llamada','rozmowa telefoniczna, telefon (do kogoś)'],['descolgar','podnieść słuchawkę'],['colgar','odłożyć słuchawkę'],['contestar','odebrać, odpowiedzieć'],['llamar por teléfono','zadzwonić'],['¿Diga?','Słucham? (przez telefon)'],['girar la manivela','kręcić korbą'],['dar cuerda','nakręcić (mechanizm)'],['la cubierta','pokład'],['temprano','wcześnie'],['ocupado','zajęty'],['la estufa','piecyk'],['mojado','mokry'],['la pesa','ciężar'],['la barca','barka, łódź']];
