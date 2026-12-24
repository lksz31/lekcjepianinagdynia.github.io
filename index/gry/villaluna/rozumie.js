/* Rozumienie tego, co mówi osoba grająca. Nie trzeba mówić ani pisać idealnie: literówki, zły rodzajnik, bezokolicznik zamiast
   odmiany czy „soy hambre” da się zrozumieć, a mieszkaniec powtarza zdanie poprawnie i dopiero potem odpowiada.
   Kiedy sens jest tylko prawdopodobny, dopytuje «¿Quieres decir…?». Kiedy go nie ma, mówi, że nie rozumie.
   Wszystko liczy się na urządzeniu, ze słownika gry i z listy wzorów poniżej. */
const bez=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0302\u0308]/g,'').normalize('NFC');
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
const PYT={que:'qué',quien:'quién',quienes:'quiénes',donde:'dónde',adonde:'adónde',cuando:'cuándo',como:'cómo',cual:'cuál',cuales:'cuáles',cuanto:'cuánto',cuanta:'cuánta',cuantos:'cuántos',cuantas:'cuántas'};
const SKROTY={k:'que',q:'que',xq:'por que',pq:'por que',porq:'porque',tb:'también',tmb:'también',xfa:'por favor',porfa:'por favor',porfavor:'por favor',d:'de',dnd:'donde',ke:'que',ki:'quien',ok:'vale',okay:'vale',muchagracias:'muchas gracias',nose:'no sé',aver:'a ver',anos:'años',ano:'año',manana:'mañana',espanol:'español',espana:'España',senor:'señor',senora:'señora',nino:'niño',nina:'niña',donda:'donde',esque:'es que'};
const OSB={yo:0,tu:1,ella:2,usted:2,nosotros:3,nosotras:3,ellos:5,ellas:5,ustedes:5},OSN=['yo','tú','él / ella','nosotros','vosotros','ellos / ellas'];
const STAN=/^(cansad|enfadad|content|enferm|perdid|ocupad|preocupad|sentad|dormid|mojad|asustad|nervios|sol)([oa]s?)$|^(triste|bien|mal)s?$/,MIEC=/^(hambre|sed|frio|calor|sueño|miedo|prisa|años)$/;
const OBCE=/^(jest|gdzie|nie|tak|dzien|dobry|dobre|czesc|jak|ile|kto|mam|chce|prosze|poprosze|dziekuje|gdy|sie|czy|the|is|where|what|how|are|you|hello|please|thank|thanks|am|want|good|morning|my|je|suis|ich|bin|wo|ist)$/,KRAJ=/^(polonia|francia|alemania|italia|inglaterra|portugal|ucrania|europa|varsovia|cracovia|madrid|barcelona|sevilla|villaluna)$/;
const ZERO=new Set('agua sal azucar pan leche harina aceite vino queso miel arena dinero te cafe hierba madera cera sopa comida fruta papel tiempo hambre sed sueño frio calor prisa ayuda miedo casa correos clase noche'.split(' '));

export function stworzRozumienie({Slownik,LUDZIE}){
  let I=null,ak=null,kub=null,ulub=null,wz=null;
  const FUN='el la los las un una unos unas de del al a en y o que por para con sin me te se mi tu su es no si lo le yo mas muy';
  /* indeks: słowo bez akcentu → zapis z akcentem; kubełki brzmień do szukania literówek */
  function buduj(){I=Slownik.wszystkie();ak=new Map();kub=new Map();ulub=new Set();for(const w of WZORY)for(const t of w)for(const x of bez(t).replace(/\{.\}/g,' ').match(/[a-zñ]+/g)||[])ulub.add(x);
    const ran=f=>{const l=I.get(f)||[];return ulub.has(bez(f))?0:l.some(h=>h.r==='r'&&!h.inf||h.r==='n')?1:l.some(h=>!h.inf)?2:l.some(h=>/presente|plural|femenino/.test(h.inf))?3:4};
    for(const f of I.keys()){if(f.includes(' '))continue;const b=bez(f),r=ran(f);if(!ak.has(b)||f!==b&&!I.has(b)&&ak.get(b)===b||f===b)ak.set(b,I.has(b)?b:f);const z=brzmi(f);if(r<4||z.length>6)(kub.get(z.length)||kub.set(z.length,[]).get(z.length)).push([z,f,r,b])}
    const N={},D=WZORY.length;for(const w of WZORY)for(const x of new Set(w.flatMap(t=>bez(t).match(/[a-zñ]+/g)||[])))N[x]=(N[x]||0)+1;
    wz={waga:x=>x==='#'?1.6:Math.max(.25,Math.log(1+D/(1+(N[x]||0)))/2.2)*(FUN.split(' ').includes(x)?.4:1),l:WZORY.map(w=>({k:w[0],s:w.map((t,i)=>{const s=bez(t).replace(/\{n\}/g,'#').replace(/\{o\}/g,'@').match(/[a-zñ]+|[#@]/g);s.zle=i>0&&t[0]!=='=';s.sam=!i;return s})}))}}
  const Z=t=>Slownik.znajdz(t),znane=t=>!!I.get(t)||ak.has(bez(t))||Z(t).length>0;
  const rzecz=t=>{const l=I.get(t)||I.get(ak.get(bez(t)))||[];const h=l.find(x=>(x.r==='r'||x.r==='z')&&/^(el|la|los|las) \S+$/.test(x.l));if(!h)return null;const [,a]=h.l.match(/^(\S+)/),mn=/plural/.test(h.inf)||/s$/.test(a),l0=h.l;/* el agua, el hacha: żeńskie z męskim rodzajnikiem */const pl=I.get(ak.get(bez(t)))||l;return{h,l:l0,zen:/^la/.test(a)||/^el (agua|hacha|aguila|águila|alma|hambre|ala|ancla|arma)$/.test(l0),dziw:/^el (agua|hacha|águila|alma|hambre|ala|ancla|arma)$/.test(l0),mn,tylko:!pl.some(x=>x.r==='c'||x.r==='p'||x.r==='d')}};
  const czas=t=>(I.get(t)||I.get(ak.get(bez(t)))||[]).filter(x=>x.r==='c'),bezok=t=>czas(t).some(x=>!x.inf&&bez(x.l)===bez(t));
  const forma=(l,o)=>Slownik.forma(l,OSN[o]+', presente');
  const imie=t=>{const b=bez(t);for(const id in LUDZIE)if(LUDZIE[id].i.toLowerCase().split(' ').map(bez).some(x=>x.length>2&&!['tia','maga'].includes(x)&&x===b))return id;return null};
  const art=(r,nieok)=>nieok?(r.mn?(r.zen?'unas':'unos'):r.zen&&!r.dziw?'una':'un'):r.mn?(r.zen?'las':'los'):r.zen&&!r.dziw?'la':'el';

  /* literówka → najbliższe znane słowo; [słowo, pewność 0–1] */
  function blisko(t,obok){const b=bez(t);if(SKROTY[b])return[SKROTY[b],1];const z=brzmi(t);if(!z)return null;const lim=z.length<3?0:z.length<5?1:z.length<9?2:3;let n=null,d2=null;
    for(let L=z.length-lim;L<=z.length+lim;L++)for(const [y,f,r,fb] of kub.get(L)||[]){const d=odl(z,y,lim);if(d>lim)continue;const c=d+r*.22+(y[0]!==z[0]?.45:0)+(odl(b,fb,4)>2?.3:0);if(!n||c<n[1]){if(n&&bez(n[0])!==fb)d2=n;n=[f,c,d]}else if((!d2||c<d2[1])&&fb!==bez(n[0]))d2=[f,c,d]}
    if(!n)return null;const p=(1-n[2]/(z.length+.5)*1.55)*(d2&&d2[1]-n[1]<.2?.8:1);return p>.42?[n[0],p]:null}

  /* zdanie → poprawione zdanie i to, co się zmieniło */
  function popraw(tekst){if(!I)buduj();
    let l=[],nz=0,niep=0,n0=0,blis=0;for(const m of tekst.replace(/\bpor\s?favor\b/gi,'por favor').match(/[\p{L}]+|\d+|[^\p{L}\d\s]+/gu)||[]){if(!/[\p{L}\d]/u.test(m)){l.push({z:m});continue}n0++;const b=bez(m);
      const po=l.at(-1)?.s,po2=l.at(-2)?.s;if(/^\d+$/.test(m)||imie(m)||po&&/^(llamo|nombre)$/.test(bez(po))||po&&bez(po)==='es'&&po2&&bez(po2)==='nombre'){l.push({t:m,s:/llamo|es/.test(po||'')&&!/^\d/.test(m)?m[0].toUpperCase()+m.slice(1):m,wl:/llamo|es/.test(po||'')?1:0});continue}
      if(KRAJ.test(b)){l.push({t:m,s:m[0].toUpperCase()+m.slice(1)});continue}
      if(SKROTY[b]){for(const x of SKROTY[b].split(' '))l.push({t:m,s:x,zm:1});continue}
      if(I.has(m.toLowerCase())){l.push({t:m,s:m.toLowerCase()});continue}if(ak.has(b)){l.push({t:m,s:ak.get(b)});continue}if(Z(m).length){l.push({t:m,s:m.toLowerCase()});continue}
      if(/^\p{Lu}/u.test(m)&&n0>1){l.push({t:m,s:m,obce:1});continue}
      if(po==='soy'){l.push({t:m,s:m[0].toUpperCase()+m.slice(1),wl:1});continue}const q=blisko(m);if(!q){nz++;l.push({t:m,s:m,obce:1});continue}if(q[1]<.62)niep++;if(brzmi(q[0])!==brzmi(m))blis++;l.push({t:m,s:q[0],zm:1})}
    const W=()=>l.filter(x=>x.s),b=i=>{const w=W()[i];return w?bez(w.s):''},pyt0=/[?¿]/.test(tekst);
    /* zamiana n słów od i-tego na nowe */
    const zam=(i,n,...s)=>{const w=W();const j=w[i]?l.indexOf(w[i]):l.length,stare=w.slice(i,i+n);const k=n?l.indexOf(w[i+n-1])+1:j;l.splice(j,k-j,...s.map((x,q)=>({t:stare[q]?.t||'',s:x,zm:(stare[q]&&bez(stare[q].s)===bez(x)?stare[q].zm:1)||0})))};
    const N=()=>W().length;if(!N())return{popr:'',slowa:[],zmian:0,niep:0,nz:0,n:0,blis:0};
    // „ola” na początku to powitanie
    if(b(0)==='ola'&&(N()<4||l[1]?.z))zam(0,1,'hola');
    {const k=N()-1;if(k>1&&PYT[b(k)]&&b(k)!=='que'&&![...Array(k).keys()].some(i=>PYT[b(i)]&&b(i)!=='como')){const x=W()[k].s;l.splice(l.indexOf(W()[k]),1);l.unshift({t:x,s:x,zm:1});if(b(1)==='tu')zam(1,1)}}
    // powitania i podziękowania
    for(let i=0;i<N();i++){const x=b(i),y=b(i+1);
      if(/^buen[oa]s?$/.test(x)&&/^(dias?|tardes?|noches?)$/.test(y)){const c=/^d/.test(y)?['buenos','días']:/^t/.test(y)?['buenas','tardes']:['buenas','noches'];if(!(i&&/^(un|una|el|la|en)$/.test(b(i-1)))&&(x!==c[0]||bez(c[1])!==y))zam(i,2,...c)}
      if(/^(much[oa]s?|muy|mas)$/.test(x)&&y==='gracias'&&x!=='muchas')zam(i,2,'muchas','gracias');if(x==='gracia'&&N()<3)zam(i,1,'gracias');
      if(x==='muy'&&/^much[oa]s?$/.test(y))zam(i,2,W()[i+1].s);
      if(x==='mucho'&&(I.get(W()[i+1]?.s)||[]).some(h=>h.r==='p')&&!rzecz(y))zam(i,1,'muy')}
    // tener: hambre, sed, frío, años
    for(let i=0;i<N();i++){const x=b(i),o={soy:0,estoy:0,eres:1,estas:1,es:2,esta:2,somos:3,estamos:3,son:5,estan:5}[x];if(o===undefined)continue;let j=i+1;while(/^(mucho|mucha|muy|un|poco|de)$/.test(b(j)))j++;const c=b(j);
      if(/^(hambre|sed|frio|calor|sueño|miedo|prisa)$/.test(c)&&(o<2||o===3)&&!/^(tu|mi|el|la)$/.test(b(j-1))){zam(i,1,['tengo','tienes','tiene','tenemos'][o]);if(b(i+1)==='muy')zam(i+1,1,/^(hambre|sed|prisa)$/.test(c)?'mucha':'mucho')}
      else if(x==='es'&&/^(frio|calor)$/.test(c)&&(!i||/^(hoy|ahora|aqui|fuera|ya|no)$/.test(b(i-1)))){zam(i,1,'hace');if(b(i+1)==='muy')zam(i+1,1,'mucho')}
      else if(c==='años'&&/^cuant/.test(b(i-1))||/^\d+$/.test(b(i+1))&&b(i+2)==='años'||b(i+2)==='años'&&o<2)zam(i,1,['tengo','tienes','tiene','tenemos',,'tienen'][o]);
      else if(STAN.test(c)&&/^(soy|eres|somos)$/.test(x)&&c!=='sol'&&!/^sol[oa]/.test(c))zam(i,1,{soy:'estoy',eres:'estás',somos:'estamos'}[x]);
      else if(x==='estoy'&&b(i+1)==='de'&&!/^(acuerdo|pie|vacaciones|viaje|visita)$/.test(b(i+2)))zam(i,1,'soy')}
    if(/^cuant[oa]s?$/.test(b(0))&&b(1)==='años'){if(b(0)!=='cuantos')zam(0,1,'cuántos');if(/^(eres|estas|tu|es)$/.test(b(2)))zam(2,1,'tienes')}
    // gdzie coś jest: está, nie es
    for(let i=0;i<N()-1;i++)if(b(i)==='donde'&&/^(es|son|hay)$/.test(b(i+1))&&/^(el|la|los|las|mi|tu|su)$/.test(b(i+2)))zam(i+1,1,b(i+1)==='son'?'están':'está');
    // gustar
    {let i=0;while(i<N()&&!/^(gusto|gustas|gusta|gustan|gustar)$/.test(b(i)))i++;if(i<N()){let a=i;while(a&&/^(yo|tu|me|te|no|a|mi|ti|le|se|tambien)$/.test(b(a-1)))a--;const pr=[];for(let k=a;k<i;k++)pr.push(b(k));const nie=pr.includes('no'),mi=pr.includes('me')||pr.includes('yo')||pr.includes('mi')||b(i)==='gusto'&&!pr.includes('tu'),ty=pr.includes('te')||pr.includes('tu')||pr.includes('ti')||b(i)==='gustas';if(mi||ty){const za=[];let j=i+1;while(/^(mucho|muy|mas|poco|tambien)$/.test(b(j)))j++;const ma=/^(el|la|los|las|un|una|mi|tu|este|esta|estos|estas|su)$/.test(b(j)),r=rzecz(b(j+(ma?1:0)));if(r&&!ma&&!bezok(b(j)))zam(j,0,art(r));
        const f=r&&r.mn&&!bezok(b(j))?'gustan':'gusta',c=[...(pr[0]==='a'?['a',mi?'mí':'ti']:[]),...(nie?['no']:[]),mi&&!ty?'me':mi&&pr.includes('me')?'me':'te',f],te=[];for(let k=a;k<=i;k++)te.push(b(k));if(c.map(bez).join()!==te.join())zam(a,i-a+1,...c)}}}
    // zaimek i czasownik muszą się zgadzać; bezokolicznik po „yo” dostaje odmianę
    for(let i=0;i<N()-1;i++){const o=OSB[b(i)];if(o===undefined)continue;let j=i+1;while(/^(no|me|te|se|lo|la|le|ya|tambien)$/.test(b(j))&&!(j===i+1&&/^(lo|la|le)$/.test(b(j))&&b(i)==='tu'))j++;const w=W()[j];if(!w)continue;const c=czas(w.s);if(!c.length)continue;const r=rzecz(w.s);if(b(i)==='tu'&&(r||(I.get(w.s)||[]).some(h=>h.r==='p'||h.r==='d')&&!bezok(w.s)))continue;if((I.get(w.s)||[]).some(h=>h.r==='d')&&(/^(como|para|sobre|entre|nada|cada|cerca|fuera|bajo|tarde|hasta|vale|este|esta|sal)$/.test(b(j))||!c.some(h=>/presente/.test(h.inf))))continue;
      const pas=c.some(h=>h.inf&&(h.inf.includes(OSN[o])||o===2&&/él/.test(h.inf)||/^yo \/ él/.test(h.inf)&&(o===0||o===2)));if(pas)continue;const f=forma(c[0].l,o);if(f&&bez(f)!==bez(w.s))zam(j,1,f)}
    // pytanie z samym bezokolicznikiem: «¿Dónde vivir?» zostaje, «dónde tú vivir» już ma odmianę
    // po quiero, puedo, voy a: bezokolicznik
    for(let i=0;i<N()-1;i++){let j=/^(quiero|quieres|quiere|queremos|puedo|puedes|puede|podemos|necesito|necesitas|debo|debes|prefiero|prefieres)$/.test(b(i))?i+1:/^(voy|vas|va|vamos)$/.test(b(i))&&b(i+1)==='a'?i+2:/^(tengo|tienes|hay)$/.test(b(i))&&b(i+1)==='que'?i+2:0;if(!j||!W()[j])continue;const s=W()[j].s,c=czas(s);if(c.length&&!bezok(s)&&!rzecz(s)&&!(I.get(s)||[]).some(h=>h.r!=='c')&&c.some(h=>/presente/.test(h.inf)))zam(j,1,c[0].l)}
    // rodzajnik zgadza się z rzeczownikiem; po „dónde está” i „a” nie może go zabraknąć
    for(let i=0;i<N();i++){const x=b(i),w=W()[i+1];if(!w)break;const r=rzecz(w.s);if(!r)continue;const ma=/^(el|la|los|las|un|una|unos|unas)$/.test(x);
      if(ma){const c=art(r,/^un/.test(x));if(c!==x&&(r.tylko||/^(el|la)$/.test(x)&&!czas(w.s).length))zam(i,1,c)}
      else if(/^(donde)$/.test(x)&&!ZERO.has(b(i+1))&&r.tylko)zam(i+1,0,r.mn?'están':'está',art(r));
      else if(/^(esta|estan)$/.test(x)&&b(i-1)==='donde'){if(r.mn!==(x==='estan'))zam(i,1,r.mn?'están':'está');zam(i+1,0,art(r))}
      else if(/^(a|en|de)$/.test(x)&&/^(voy|vamos|ir|vas|llegar|llego|estoy|esta|cerca|lejos|al lado)$/.test(b(i-1))&&r.tylko&&!r.mn&&!ZERO.has(b(i+1)))zam(i+1,0,art(r))}
    // przymiotnik obok rzeczownika
    for(let i=0;i<N()-1;i++){const r=rzecz(W()[i].s);if(!r||!/^(el|la|los|las|un|una|mi|tu|su|esta|este)$/.test(b(i-1)))continue;let j=i+1;if(/^(es|son|esta|estan)$/.test(b(j))){j++;while(/^(muy|mas|tan|bastante)$/.test(b(j)))j++}const w=W()[j];if(!w||/^(much|poc|tant|demasiad|tod)[oa]s?$/.test(b(j)))continue;const p=(I.get(w.s)||[]);const h=p.find(q=>q.r==='p');if(!h||p.some(q=>q.r==='r'||q.r==='d')||!/o$/.test(h.l))continue;const f=h.l.slice(0,-1)+(r.zen?'a':'o')+(r.mn?'s':'');if(bez(f)!==bez(w.s))zam(j,1,f)}
    // a + el, de + el
    for(let i=0;i<N()-1;i++)if(/^(a|de)$/.test(b(i))&&W()[i+1].s==='el'&&W()[i+2]&&rzecz(W()[i+2].s))zam(i,2,b(i)==='a'?'al':'del');
    // «por que» na początku pytania
    if(b(0)==='porque'&&(pyt0||N()<3))zam(0,1,'por','qué');
    // akcenty w pytaniu; same akcenty nie są błędem, o którym się mówi
    const w=W(),cos=/^(de|a|en|para|por|con|y|desde|hasta)$/;let p0=0;while(p0<w.length&&(cos.test(bez(w[p0].s))||/^(hola|perdona|perdon|oye|senor|senora|disculpa)$/.test(bez(w[p0].s))||imie(w[p0].s)))p0++;const q0=w[p0]&&bez(w[p0].s),q1=w[p0+1]&&bez(w[p0+1].s),/* bez znaków (z mikrofonu): „tienes…”, „te gusta…”, „puedes…” to pytania */pw2=!/[.!]/.test(tekst)&&(w[p0]&&q1&&q1!=='muy'&&!/^(un|una|mi|tan|muy)$/.test(q0==='eres'||q0==='estas'?q1:'')&&czas(w[p0].s).some(h=>/(^|· )tú, presente/.test(h.inf))||q0==='te'&&/^gustan?$/.test(q1)||/^(hay)$/.test(q0)&&!p0),pytanie=pyt0||pw2||!!PYT[q0]&&!(q0==='como'&&w.length>p0+1&&rzecz(w[p0+1].s)&&!czas(w[p0+1].s).length)&&w.length>p0+(q0==='que'||q0==='como'?1:0);
    if(pytanie&&PYT[q0])w[p0].s=PYT[q0];
    w.forEach((x,i)=>{const c=bez(x.s),n=w[i+1]&&w[i+1].s,pn=n&&(I.get(n)||[]);if(c==='estas'&&!(n&&rzecz(n)&&!czas(n).length))x.s='estás';if(c==='esta'&&(i&&/^(donde|como|quien)$/.test(bez(w[i-1].s))||!(n&&rzecz(n))))x.s='está';if(c==='estan')x.s='están';if(c==='tu'&&(!n||czas(n).length&&!rzecz(n)&&!pn.some(h=>h.r==='p')))x.s='tú';if(c==='mi'&&i&&bez(w[i-1].s)==='a')x.s='mí';if(c==='si'&&!i&&(w.length===1||l[1]?.z))x.s='sí';if(c==='se'&&i&&/^(no|lo|yo)$/.test(bez(w[i-1].s))&&!n)x.s='sé'});
    /* duża litera na początku, znaki pytania wokół pytania */
    const sl=l.filter(x=>x.s||/[,;]/.test(x.z)).map(x=>x.s?x:{z:','}),pw=pytanie&&p0&&/^(hola|perdona|oye|disculpa)$/.test(bez(w[0].s))?w[p0]:null;while(sl.length&&!sl.at(-1).s)sl.pop();let wyn='';sl.forEach((x,i)=>{if(x===pw)wyn+=(wyn.endsWith(',')?'':',')+' ¿';wyn+=x.s?(wyn&&x!==pw?' ':'')+(imie(x.s)&&!x.wl?LUDZIE[imie(x.s)].i.split(' ').find(q=>bez(q)===bez(x.s))||x.s:x.s):','});wyn=wyn[0].toUpperCase()+wyn.slice(1);const wyk=/!/.test(tekst)&&!pytanie;wyn=pw?wyn+'?':pytanie?`¿${wyn}?`:wyk?`¡${wyn}!`:wyn+'.';
    return{popr:wyn,slowa:W().map(x=>[x.t,x.s,x.zm?1:0]),zmian:W().filter(x=>x.zm).length,niep,nz,blis,n:n0}}

  /* podobieństwo do wzorów: rzecz i osoba wchodzą w puste miejsca */
  function wzor(tekst){if(!I)buduj();const w=(bez(tekst).match(/[a-zñ]+/g)||[]);if(!w.length)return null;let osoba=null,rz=null;const s=[];
    for(let i=0;i<w.length;i++){const o=imie(w[i]);if(o){osoba=o;if(s.at(-1)==='tia')s.pop();s.push('@');continue}const r=!FUN.includes(' '+w[i]+' ')&&rzecz(w[i]);if(r&&!ulub.has(w[i])||r&&r.tylko&&!/^(nombre|hora|dia|tiempo|familia|edad|trabajo|gracias|años|hambre|sed|frio|calor|prisa|sueño|miedo|ayuda|pueblo|favor|comida|fecha|vida|cosa|cosas|historia|noche|noches|tarde|tardes|dias|mañana|precio|lugar|mujer|marido|hijos|hermanos)$/.test(w[i])){while(/^(el|la|los|las|un|una|mi|tu|su|al|del)$/.test(s.at(-1)))s.pop();rz=r;rz.w=w[i];s.push('#');continue}s.push(w[i])}
    const lem=x=>czas(x).map(h=>h.l),podob=(a,c)=>a===c?1:a==='#'||a==='@'||c==='#'||c==='@'?0:a.length>4&&c.length>4&&odl(brzmi(a),brzmi(c),1)<=1?.8:a.length>2&&c.length>2&&lem(a).some(h=>lem(c).includes(h))?.85:0;
    let naj=[];for(const q of wz.l){let m=0,zle=false,sam=false;for(const c of q.s){if(c.includes('@')&&!osoba||c.includes('#')&&!rz)continue;const uz=new Set();let su=0,wa=0,wb=0,tresc=0;for(const x of s){const g=wz.waga(x);wa+=g;let n=0,k=-1;c.forEach((y,i)=>{if(uz.has(i))return;const p=podob(x,y);if(p>n){n=p;k=i}});if(k>=0){uz.add(k);su+=n*(g+wz.waga(c[k]));if(c[k]!=='#'&&c[k]!=='@')tresc+=n*g}}for(const y of c)wb+=wz.waga(y);const v=tresc<.2?0:su/(wa+wb);if(v>m){m=v;zle=c.zle;sam=c.sam}}if(m>.3)naj.push([m,q.k,zle,sam])}
    naj.sort((a,c)=>c[0]-a[0]);if(!naj.length)return null;const [m,k,zle,sam]=naj[0];let zd=k;if(osoba)zd=zd.replace('{o}',LUDZIE[osoba].i);if(zd.includes('{n}')){const a=/^¿(Tienes|Vendes)/.test(zd)?(rz.mn||ZERO.has(rz.w)?'':art(rz,1)+' '):art(rz)+' ',f=ak.get(rz.w)||rz.w;zd=zd.replace('{n}',a+f);if(rz.mn)zd=zd.replace('¿Dónde está','¿Dónde están').replace(/(e gusta|Me gusta)(?= )/,'$1n').replace('sirve','sirven')}
    return{m,zd,zle,sam,dr:naj[1]?.[0]||0}}

  /* → {typ:'odp'|'pyta'|'niewiem'|'nic', zd, popr: zdanie do powtórzenia albo '', slowa} */
  function rozum(tekst,pewne){const r=popraw(tekst);if(!r.n)return{typ:'nic'};const o=pewne(r.popr),zd=r.popr,pop=r.zmian?zd:'';
    // większość słów jest obca albo to nie jest hiszpański
    if(/[ąćęłńśźż]/i.test(tekst)&&!/c[oó]mo se (dice|llama)/i.test(tekst))return{typ:'nic',obcy:1};
    const wl=bez(tekst).match(/[a-zñ]+/g)||[],ob=wl.filter(x=>OBCE.test(x)).length;if(ob>1&&ob/r.n>=.3||ob&&ob/r.n>=.5||r.n>1&&r.blis/r.n>.5)return{typ:'nic',obcy:1};if(r.n>2&&new Set(wl).size===1)return{typ:'nic'};
    const w=wzor(zd);/* zdanie oznajmujące rzadko jest źle powiedzianym pytaniem */if(w&&w.m<.99&&/^¿/.test(w.zd)&&!/¿/.test(zd))w.m-=.13;const pewna=r.niep<=(r.n>3?1:0)&&r.nz/r.n<=.34,z=(x,p,sl)=>({typ:'odp',zd:x,popr:p,slowa:sl});
    // typowy błąd: mieszkaniec mówi, jak to się mówi naprawdę
    if(w&&w.m>.99&&w.sam&&pewna)return z(w.zd,r.zmian?w.zd:'',null);
    if(w&&w.zle&&pewna&&w.m>=(o.gl?.9:.76))return z(w.zd,w.zd,null);
    if(o.gl&&pewna)return z(zd,pop,r.slowa);
    if(w&&w.m>=.76&&pewna)return z(w.zd,pop,r.slowa);
    if(w&&w.m>=.46&&r.nz/r.n<=.5&&(r.niep||r.nz||(/¿/.test(zd)?w.m>=.58:!o.temat&&w.m>=.6)))return{typ:'pyta',zd:w.zd};if(o.gl&&r.nz/r.n<=.5)return{typ:'pyta',zd};
    if(r.nz/r.n>.34||r.niep/r.n>.5)return{typ:'nic'};
    if(o.temat)return z(zd,pop,r.slowa);
    return r.n>1?{typ:'niewiem',zd,popr:pop,slowa:r.slowa}:{typ:'nic'}}
  return{rozum,popraw,wzor,WZORY}}
