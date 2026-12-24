/* „Miasto bez słów”, rozdział 1. Każde słowo zna jedna osoba z liter na szyldzie, a druga z opisu mieszkańca.
   maska: litery widoczne od razu; opis i wsp (wspomnienie) dostają Uszy, slad dostają Oczy. Wszystko: [po hiszpańsku, po polsku]. */
window.FABULA={
slowa:[
{es:'el pan',pl:'chleb',maska:'el p_n',kto:'paco',m:['La panadería','Piekarnia'],e:'🍞',kol:'#e9b872',op:'Viene del latín «panis». Un «compañero» es alguien con quien compartes el pan.',
 opis:['Lo hago con harina y agua. Por la mañana está caliente.','Robię to z mąki i wody. Rano jest ciepłe.'],wsp:['Aquella noche hice uno para alguien. ¿Para quién?','Tamtej nocy upiekłem jeden dla kogoś. Dla kogo?'],slad:['Hay una luna pequeña en la esquina.','W rogu szyldu jest mały księżyc.']},
{es:'la leche',maska:'la l_ch_',kto:'maria',m:['La lechería','Mleczarnia'],e:'🥛',kol:'#a9cbe8',
 opis:['Es blanca y viene de la vaca.','Jest białe i daje je krowa.'],wsp:['Yo estaba enferma. Todos hablaban de una medicina.','Byłam chora. Wszyscy mówili o jakimś lekarstwie.'],slad:['La misma luna y la misma pintura azul.','Ten sam księżyc i ta sama niebieska farba.']},
{es:'la carta',pl:'list',maska:'la c_rt_',kto:'ines',m:['Correos','Poczta'],e:'✉️',kol:'#f0cf5e',op:'Viene del latín «charta», papel. De ahí viene también la palabra polaca «karta».',
 opis:['La escribes, la metes en un sobre y la mandas.','Piszesz to, wkładasz do koperty i wysyłasz.'],wsp:['Escribí un informe sobre esa noche. Falta una página.','Napisałam raport o tamtej nocy. Brakuje jednej strony.'],slad:['La «a» tiene una cola larga, como una ola.','Litera „a” ma długi ogonek, jak fala.']},
{es:'el libro',pl:'książka',maska:'el l_br_',kto:'luis',m:['La escuela','Szkoła'],e:'📖',kol:'#b7d79a',op:'Viene del latín «liber», la corteza de un árbol: antes se escribía en ella.',
 opis:['Tiene muchas páginas y lo lees.','Ma dużo stron i się to czyta.'],wsp:['La campana sonó doce veces. En mi cuaderno hay trece rayas.','Dzwon zabił dwanaście razy. W moim notesie jest trzynaście kresek.'],slad:['Debajo de la pintura hay otra luna.','Pod farbą jest jeszcze jeden księżyc.']},
{es:'la llave',maska:'la ll_v_',kto:'pedro',m:['El taller','Warsztat'],e:'🗝️',kol:'#d9a58c',
 opis:['Es pequeña y de metal. Abre la puerta.','Jest mały i z metalu. Otwiera drzwi.'],wsp:['Cerré el taller y corrí al puerto. ¿Por qué corrí?','Zamknąłem warsztat i pobiegłem do portu. Dlaczego biegłem?'],slad:['La «a» es igual que en Correos.','Litera „a” jest taka sama jak na poczcie.']},
{es:'el pescado',maska:'el p_sc_d_',kto:'mar',m:['El puerto','Port'],e:'🐟',kol:'#86c5cf',
 opis:['Antes nadaba en el mar. Ahora está en el plato.','Wcześniej pływało w morzu. Teraz leży na talerzu.'],wsp:['Vi una luz en el agua. Después, nada.','Widziałam światło na wodzie. Potem nic.'],slad:['La luna está encima de unas olas.','Księżyc jest nad falami.']},
{es:'la flor',pl:'kwiat',maska:'la fl_r',kto:'rosa',m:['El jardín de Rosa','Ogród Rosy'],e:'🌹',kol:'#f0a9bd',op:'Viene del latín «flos, floris». De ahí vienen «florecer» y la palabra polaca «flora».',
 opis:['Huele bien y crece en el jardín.','Ładnie pachnie i rośnie w ogrodzie.'],wsp:['Cada noche pongo un plato de más. No sé por qué.','Co wieczór stawiam o jeden talerz za dużo. Nie wiem dlaczego.'],slad:['Detrás del letrero hay una huella azul.','Z tyłu szyldu jest odcisk palca w niebieskiej farbie.']},
{es:'la ventana',maska:'la v_nt_n_',kto:'duende',m:['La casa vacía','Pusty dom'],e:'🪟',kol:'#b9b3d9',
 opis:['Es de cristal. La abres y entra el aire.','Jest ze szkła. Otwierasz to i wpada powietrze.'],wsp:['Aquí vivía alguien. Cantaba mientras pintaba.','Ktoś tu mieszkał. Śpiewał przy malowaniu.'],slad:['Alguien escribió una letra en el cristal: «A».','Ktoś napisał na szybie jedną literę: „A”.']},
{es:'la vela',pl:'świeca',maska:'la v_l_',kto:'luz',m:['La tienda de Luz','Sklepik Luz'],e:'🕯️',kol:'#c9a6e4',op:'Viene de «velar»: pasar la noche sin dormir, con una luz encendida.',
 opis:['Tiene una llama pequeña. La enciendo por la noche.','Ma mały płomień. Zapalam to nocą.'],wsp:['Encendimos muchas y esperamos hasta el alba.','Zapaliliśmy ich wiele i czekaliśmy do świtu.'],slad:['Las letras se inclinan a la izquierda, como siempre.','Litery pochylają się w lewo, tak jak wszędzie.']},
{es:'la campana',pl:'dzwon',maska:'la c_mp_n_',kto:'ladron',m:['La torre','Wieża'],e:'🔔',kol:'#d8c79c',op:'Viene de Campania, una región de Italia famosa por su bronce.',
 opis:['Está en la torre, es de metal y hace «talán, talán».','Jest na wieży, z metalu, i robi „bim-bam”.'],wsp:['Yo no robé las palabras. Solo guardé un letrero.','Nie ukradłem słów. Schowałem tylko jeden szyld.'],slad:['Hay una firma, pero alguien la tapó con pintura.','Jest tu podpis, ale ktoś go zamalował.']}
],
/* rozmowa po piątym słowie: każda osoba ma dwie odpowiedzi, a pasuje tylko jedna z czterech; dobra: [osoba, która to odpowiedź] */
rozmowa:[
{q:['¿Qué hacéis aquí tan temprano?','Co tu robicie tak wcześnie?'],odp:[[['Tengo doce años de pan.','Mam dwanaście lat chleba.'],['Buscamos las palabras perdidas.','Szukamy zaginionych słów.']],[['Sí, con patatas, por favor.','Tak, z ziemniakami, poproszę.'],['El martes es muy alto.','Wtorek jest bardzo wysoki.']]],dobra:[0,1]},
{q:['¿Y quién pintó los letreros?','A kto namalował szyldy?'],odp:[[['Mide un metro y medio.','Ma półtora metra.'],['A las ocho y media.','O wpół do dziewiątej.']],[['Todavía no lo sabemos.','Jeszcze tego nie wiemy.'],['Me duele la mesa.','Boli mnie stół.']]],dobra:[1,0]}
],
nie:['¿Cómo? No entiendo nada.','Co? Nic nie rozumiem.'],
poRozmowie:['Tened cuidado. A veces es mejor no recordar.','Uważajcie. Czasem lepiej nie pamiętać.'],
wnioski:[
{q:'¿Qué tienen en común todos los letreros?',odp:['Son todos de la misma noche','Los pintó una sola persona','Cada uno pintó el suyo'],dobra:1},
{q:'¿Qué hacían los vecinos aquella noche?',odp:['Esperaban a alguien','Celebraban un cumpleaños','Huían del fuego'],dobra:0}
],
/* sekretny wybór na koniec: 0 zostawić, 1 zetrzeć */
finaly:{
 zostaw:{t:'Las dos personas dejan la letra',p:['Por la mañana hay otra letra al lado de la «A»: una «l». La pintura está mojada otra vez.','Paco se para delante de la tabla, se quita el gorro y no sabe por qué.']},
 zetrzyj:{t:'Las dos personas borran la letra',p:['La tabla está limpia. Rosa respira tranquila y pone un plato menos en la mesa.','A medianoche la campana suena una vez. Por la mañana la «A» ha vuelto, el doble de grande.']},
 roznie:{t:'Cada persona ve una cosa distinta',
  moje:[['Para ti la letra «A» sigue en la tabla, y la pintura brilla.','Paco también la ve. Dice en voz baja: «Yo la conocía».'],['Para ti la tabla está vacía. En tus dedos no queda pintura.','Rosa está a tu lado y dice: «Aquí nunca hubo nada».']],
  p:['Contaos lo que veis. El pueblo acaba de partirse en dos.']}
}};
