/* Pisanie na maszynie u Luisa: siada się przy biurku i dotyka klawiszy samej maszyny. Klawiatura komputera nic tu nie robi, bo tak ma być.
   Klawisz wciska się pod palcem, a uderza, gdy palec go puści; można jeszcze zsunąć palec na sąsiednią literę.
   Koniec wiersza jak w prawdziwej maszynie: pięć liter wcześniej dzwoni dzwonek, a przy brzegu klawisze przestają uderzać. Trzeba stuknąć w bok maszyny:
   łapa popycha dźwignię, papier idzie w górę o wiersz, a wózek wraca na początek. W tekście jest wtedy „\v” (wiersz pełny, zdanie idzie dalej) albo „\n” (nowy akapit). */
import * as THREE from 'three';import {stworzDlonie,NADG} from './dlonie.js';import {stworzMaszyne,KLAW,KOL,CP,LP,ARK,WAL,DRUK,naKartce,GORA,jestZnak} from './maquina-model.js';
const {PI,sin,cos,tan,min,max,abs,exp,hypot,atan2}=Math,kl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
export const DLUG=340,WIERSZY=18;const OSTRY={a:'á',e:'é',i:'í',o:'ó',u:'ú',A:'Á',E:'É',I:'Í',O:'Ó',U:'Ú'},KROPKI={u:'ü',U:'Ü'};
/* tekst rozłożony na wiersze: całe wyrazy przechodzą niżej; miejsca[i] mówi, gdzie stoi i-ty znak */
export function uloz(t){const zn=[],m=[];let r=0,k=0,i=0;const n=t.length;while(i<n){const z=t[i];if(z==='\n'||z==='\v'){m[i]=[r,min(k,KOL)];r++;k=0;i++;continue}if(z===' '){m[i]=[r,k];if(k<KOL)k++;i++;continue}let j=i;while(j<n&&!/\s/.test(t[j]))j++;if(k>0&&k+j-i>KOL){r++;k=0}for(;i<j;i++){if(k>=KOL){r++;k=0}m[i]=[r,k];zn.push({z:t[i],r,k,i,n:i});k++}}m[n]=[r,k];/* przy brzegu wózek stoi i czeka na dźwignię */return{zn,m,w:m[n][0]+1}}
export function stworzMaquina({ja,kam,karty,graj,lapa=()=>{},gdzie,hoja,zapisz,gotowa,mysl=()=>{},wstal=()=>{},siadl=()=>{},wyglad=()=>({}),obok=()=>null,leer=()=>{}}){
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);let M=null,cel=0,we=0,G=null,cien=null,widok=0,wid=0,H=null,gr=null,pat={y:0,g:0};
  /* kolejka uderzeń: żadna litera nie ginie, nawet przy bardzo szybkim pisaniu */
  let kolej=[],czek=0,may=0,akc='',palce=new Map(),ciag=null,U=uloz(''),dzw=-1,sam=null,wyjeta=0;/* L – ruch dźwigni, blok – ile razy uderzono w klawisz przy brzegu, drg – dźwignia drży, żeby było ją widać, prz – przesunięcie obrazu w jej stronę */let L=null,blok=0,drg=0,prz=0,LP_=null;
  const swiat=(x,y,z,o=V())=>{const c=cos(G.k),s=sin(G.k);return o.set(G.x+x*c+z*s,G.y+y,G.z-x*s+z*c)};
  const _p=V(),pr=new THREE.Raycaster(),_n=new THREE.Vector2(),ekran=(x,y,z)=>{swiat(x,y,z,_p).project(kam);return[(_p.x*.5+.5)*innerWidth,(.5-_p.y*.5)*innerHeight]};
  const promien=m=>{pr.setFromCamera(_n.set(m.x/innerWidth*2-1,1-m.y/innerHeight*2),kam);const c=cos(-G.k),s=sin(-G.k),o=pr.ray.origin,d=pr.ray.direction,a=o.x-G.x,b=o.z-G.z;return new THREE.Ray(V(a*c+b*s,o.y-G.y,-a*s+b*c),V(d.x*c+d.z*s,d.y,-d.x*s+d.z*c))};
  const pudla=[[V(-.16,0,-.155),V(.16,.125,.185)],[V(-.17,.10,-.11),V(.17,.155,-.045)]].map(([a,b])=>new THREE.Box3(a,b)),_b=new THREE.Box3();
  function gdzieJest(m){/* 'klawisz' | 'kartka' | 'wozek' | 'maszyna' | '' */
    const R=promien(m),q=naKartce(.03),nrm=V(0,sin(.44),cos(.44)),pl=new THREE.Plane().setFromNormalAndCoplanarPoint(nrm,V(0,q[0],q[1])),t=R.intersectPlane(pl,V());
    if(t){const u=.03+hypot(t.y-q[0],t.z-q[1])*(t.y<q[0]?-1:1),g=M.wier*LP+ARK.gora+M.wyc;if(abs(t.x-M.x)<ARK.w/2+.004&&u>-.004&&u<g+.006)return{co:'kartka',x:t.x-M.x,u}}
    if(LI&&!widok){pr.setFromCamera(_n.set(m.x/innerWidth*2-1,1-m.y/innerHeight*2),kam);if(pr.intersectObject(LI,false).length&&!(klawisz(m)>=0))return{co:'list'}}
    const i=klawisz(m);if(i>=0)return{co:'klawisz',i};
    _b.copy(pudla[1]).translate(V(M.x,0,0));if(R.intersectsBox(_b))return{co:'wozek'};const w=R.intersectBox(pudla[0],V());if(w)return{co:abs(w.x)>.092||w.z<.040?'bok':'maszyna'};/* tuż obok maszyny, na wysokości wózka */const o=R.intersectPlane(new THREE.Plane(V(0,1,0),-.11),V());if(o&&abs(o.x)<.30&&o.z>-.16&&o.z<.06||blok&&m.x<innerWidth*.3)return{co:'bok'};return{co:''}}
  function klawisz(m,luz=1){let naj=1e9,co=-1;const [ax]=ekran(KLAW[0].x,KLAW[0].y,KLAW[0].zz),[bx]=ekran(KLAW[1].x,KLAW[1].y,KLAW[1].zz),p=abs(bx-ax);KLAW.forEach((k,i)=>{const [x,y]=ekran(k.x,k.y,k.zz),h=k.z===' '||k.z==='may'||k.z==='<'?(k.a-.0085)/.020*p:0,dx=max(0,abs(m.x-x)-h),d=hypot(dx,(m.y-y)*.86);if(d<naj){naj=d;co=i}});return naj<p*.86*luz?co:-1}
  /* ---------- tekst ---------- */
  const t=()=>H.t;function odswiez(skok){const w0=U.m[H.c]?.[0];U=uloz(H.t);const [r,k]=U.m[H.c];M.pas=H.pas||[];M.kola=kolka();M.brud=1;const l=U.zn.slice();if(akc)l.push({z:akc,r,k,n:9999});M.pisz(l);if(!widok){M.doWiersza(r);M.doKol(k)}else{M.doWiersza(max(r,U.w-1));M.cx=0}
    if(skok&&k===KOL-5&&dzw!==r){dzw=r;graj('timbre',.34)}else if(k<KOL-7&&dzw===r)dzw=-1}
  /* kółka po Luisie: [od, do) w tekście, jedno na każdy wiersz, w którym leży zakreślony kawałek */
  const kolka=()=>(H.kola||[]).flatMap(e=>{const l={};for(const z of U.zn)if(z.i>=e.od&&z.i<e.do){const q=l[z.r]??={r:z.r,k0:z.k,k1:z.k};q.k0=min(q.k0,z.k);q.k1=max(q.k1,z.k)}return Object.values(l)});
  function przesun(c,d){if(!H.kola?.length)return;for(const e of H.kola){if(d>0){if(e.od>=c)e.od+=d;if(e.do>=c)e.do+=d}else{if(e.od>=c-d)e.od+=d;else if(e.od>c)e.od=c;if(e.do>=c-d)e.do+=d;else if(e.do>c)e.do=c}}
    const g=s=>s.replace(/\s+/g,' ').trim().toLowerCase();H.kola=H.kola.filter(e=>{const s=g(H.t.slice(e.od,e.do));if(!s||e.jak&&s===g(e.jak)){graj('kartka',.12,{v:1.5});return false}return true})}
  const poprawia=()=>{if(H.c<H.t.length&&/\v/.test(H.t))H.t=H.t.replace(/\v/g,' ')};/* przy poprawkach wiersze układają się same */
  function wstaw(z){poprawia();const n=H.t.slice(0,H.c)+z+H.t.slice(H.c);if(n.length>DLUG||uloz(n).w>WIERSZY){graj('timbre',.4);if(!H.pelna){H.pelna=1;mysl(['Ya no cabe más.','Więcej się nie zmieści.'])}return false}H.t=n;H.c+=z.length;przesun(H.c-z.length,z.length);return true}
  const zamien=z=>{H.t=H.t.slice(0,H.c-1)+z+H.t.slice(H.c);przesun(H.c,0)};
  /* akcent: najpierw akcent, potem samogłoska, jak na prawdziwej maszynie; dopisany po samogłosce też trafia na miejsce */
  function zAkcentem(z){if(!akc)return z;const T=akc==='´'?OSTRY:KROPKI,a=akc;akc='';if(T[z])return T[z];const p=H.t[H.c-1];if(T[p])zamien(T[p]);return z}
  function uderzenie(i){const k=KLAW[i];if(L&&L.t<PCH)return kolej.unshift(i);if(k.z==='may'){may=may===1&&teraz-mayT<.45?2:may?0:1;mayT=teraz;graj('atras',.22);return}
    if(k.z==='<')return cofnij();const gora=may>0;let z=k.z;if(GORA[z])z=gora?GORA[z]:z;else if(/\p{L}/u.test(z)&&!gora)z=z.toLowerCase();if(may===1)may=0;
    if(z===' '){graj('espacio',.5);z=zAkcentem(z);wstaw(z);odswiez(1);zmiana();return}
    if(przyBrzegu(z))return zablokuj(i);M.uderz(i);graj('tecla',.62);if(z==='´'||z==='¨'){akc=akc===z?'':z;setTimeout(()=>M&&H&&odswiez(),45);return}
    z=zAkcentem(z);if(wstaw(z))setTimeout(()=>M&&H&&odswiez(1),42);zmiana()}
  function cofnij(){poprawia();blok=0;graj('atras',.45);if(akc){akc='';return odswiez()}if(!H.c)return;const [r,k]=uloz(H.t).m[H.c-1],z=H.t[H.c-1];H.t=H.t.slice(0,H.c-1)+H.t.slice(H.c);H.c--;przesun(H.c,-1);if(!/\s/.test(z))(H.pas??=[]).push({r,k});if(H.pas?.length>22)H.pas.shift();odswiez();zmiana()}
  /* pełny wiersz: litera już się nie zmieści, więc klawisz nie uderza */
  const przyBrzegu=z=>{const n=H.t.length;if(H.c<n)return false;const [r,k]=uloz(H.t).m[n];if(z==='´'||z==='¨')return k>=KOL;const T=akc==='´'?OSTRY[z]:0,u=uloz(H.t+(T||z));return u.zn[u.zn.length-1].r>r};
  function zablokuj(){blok++;drg=.7;graj('atras',.3);if(blok===3)mysl(['La palanca está a un lado de la máquina.','Dźwignia jest z boku maszyny.'])}
  /* uderzenie w bok: łapa pcha dźwignię, a z nią cały wózek */
  const SIE=.16,PCH=.60,KON=.92;
  function dzwignia(){if(L||wyjeta)return false;if(akc)zAkcentem('');const n=H.t.length,U0=uloz(H.t);let f,k1=0;
    if(H.c<n){/* poprawianie: tylko schodzi do następnego wiersza */let c=H.c;const r=U0.m[H.c][0];while(c<n&&U0.m[c][0]<=r)c++;f=()=>{H.c=c};k1=U0.m[c]?.[1]||0}
    else{const k=U0.m[n][1],pelny=k>=KOL-7;let t=H.t.replace(/ +$/,'');if(blok&&k>=KOL&&/\S$/.test(H.t)){/* niedokończony wyraz przechodzi niżej cały */const i=t.search(/ \S*$/);t=i>0&&U0.m[i][0]===U0.m[n][0]?t.slice(0,i)+'\v'+t.slice(i+1):t+'\v'}else t+=pelny?'\v':'\n';
      const u=uloz(t);if(u.w>WIERSZY||t.length>DLUG){graj('timbre',.4);if(!H.pelna){H.pelna=1;mysl(['Ya no cabe más.','Więcej się nie zmieści.'])}return false}k1=u.m[t.length][1];f=()=>{H.t=t;H.c=t.length}}
    if(widok){widok=0;odswiez()}L={t:0,x0:M.x,x1:-M.LX(k1),f,z:0};blok=0;drg=0;ubierz();return true}
  function ruchDzwigni(dt){if(!L){drg=max(0,drg-dt);M.palka(drg?-.10*sin(drg*34)*drg:0);if(LP_)LP_.g.visible=false;return}
    L.t+=dt;const t=L.t,p=kl((t-SIE)/(PCH-SIE)),e=p*p*(3-2*p),kat=kl((t-SIE*.8)/.12)*.44*(1-kl((t-PCH)/.14));
    if(t>=SIE&&!L.z){L.z=1;L.x0=M.x;graj('rodillo',.36);graj('carro',.55);dzw=-1;L.f();odswiez();zmiana()}
    if(L.z)M.x=M.cx=mix(L.x0,L.x1,e);M.palka(kat);lapaDzwigni(kl(t/SIE),kl((t-PCH)/(KON-PCH)),kat);if(t>=KON){L=null;LP_.g.visible=false}}
  /* własna łapa: podchodzi z lewej, łapie skrzydełko między kciuk a palec i pcha w prawo */
  function ubierz(){const w=wyglad()||{},k=JSON.stringify([w.zw,w.kol,w.wyg]);if(LP_?.k===k)return;LP_?.D.zwolnij();LP_?.g.removeFromParent();const D=stworzDlonie({zw:w.zw,kol:w.kol,wyg:w.wyg||{}}),g=new THREE.Group(),d=D.dlon(1,'luz'),r=D.ramie();g.add(d,r);gr.add(g);LP_={k,D,g,d,r}}
  const Fz=V(.34,-.30,-.89).normalize(),Fy=V(-.52,.82,-.24),Fx=V();Fy.addScaledVector(Fz,-Fy.dot(Fz)).normalize();Fx.crossVectors(Fy,Fz);const Fm=new THREE.Matrix4().makeBasis(Fx,Fy,Fz),Fq=new THREE.Quaternion().setFromRotationMatrix(Fm),_e=V(),_g=V(0,1,0);
  function lapaDzwigni(wej,wyj,kat){const {g,d,r}=LP_,[x,y,z]=M.skrzydelko(kat),a=1-wej*wej*(3-2*wej),b=wyj*wyj*(3-2*wyj),o=max(a,b);g.visible=true;d.quaternion.copy(Fq);d.position.set(x,y,z).addScaledVector(Fx,.054).addScaledVector(Fy,.006).addScaledVector(Fz,-.022);d.position.x-=.15*o;d.position.y+=.05*sin(o*PI)-.05*o;d.position.z+=.20*o;
    r.position.set(...NADG).applyQuaternion(d.quaternion).add(d.position);_e.set(-.30+x*.5,-.20,.44).sub(r.position);const l=_e.length();r.quaternion.setFromUnitVectors(_g,_e.multiplyScalar(1/l));r.rozciagnij(l)}
  let teraz=0,mayT=-9,zmT=0;const zmiana=()=>{zmT=1.2};
  /* ---------- palec ---------- */
  const pus=id=>{const f=palce.get(id);if(f){M.wcis(f.i,0);palce.delete(id)}return f},pisz=i=>{if(widok&&!'may<'.includes(KLAW[i].z)){widok=0;odswiez()}kolej.push(i)};
  function dol(m,id,dot){if(!M||we<.6||wyjeta)return;if(sam){/* dotknięcie kończy samoczynny nagłówek od razu */if(L){if(!L.z)L.f();L=null}H.t+=sam.l.join('');H.c=H.t.length;sam=null;odswiez();return}const g=gdzieJest(m);
    if(g.co==='klawisz'){/* drugi kciuk zatwierdza literę pierwszego, zanim ten się podniesie */for(const [k,f] of [...palce])if(!f.po){f.po=1;pisz(f.i)}palce.set(id,{i:g.i,po:0});M.wcis(g.i,1);return}
    ciag={id,m,g,dx:0,dy:0,x0:m.x,y0:m.y,dot}}
  function ruch(m,id,dot){if(!M)return;const f=palce.get(id);if(f&&!f.po){const i=klawisz(m,1.4);if(i>=0&&i!==f.i){M.wcis(f.i,0);f.i=i;M.wcis(i,1)}return}
    if(ciag&&ciag.id===id){ciag.dx=m.x-ciag.x0;ciag.dy=m.y-ciag.y0;if(ciag.g.co==='kartka'){if(!ciag.kier&&hypot(ciag.dx,ciag.dy)>10)ciag.kier=abs(ciag.dy)>abs(ciag.dx)?'gora':'bok';if(ciag.kier==='gora'){const w=max(0,-ciag.dy)/innerHeight*.46;M.cwyc=M.wyc=min(w,.20);if(w>.02&&!ciag.z){ciag.z=1;graj('rodillo',.34)}}lapa('trzyma')}
      else if(!ciag.g.co||ciag.g.co==='maszyna'||ciag.g.co==='bok'){const s=.0022;pat.y=kl(pat.y+(m.x-ciag.m.x)*s,-.55,.55);pat.g=kl(pat.g+(m.y-ciag.m.y)*s,-.35,.45)}ciag.m=m;return}
    if(!dot){const g=gdzieJest(m).co;lapa(g?'palec':'');}}
  function gora(m,id,bez){if(!M)return;const f=pus(id);if(f){if(!f.po&&!bez)pisz(f.i);return}if(!ciag||ciag.id!==id)return;const c=ciag;ciag=null;lapa('');const d=hypot(c.dx,c.dy);
    if(c.g.co==='kartka'){if(c.kier==='gora'){if(!bez&&-c.dy/innerHeight>.16)return wyjmij();M.cwyc=0;return}if(c.kier==='bok'){if(!bez&&c.dx>innerWidth*.10)dzwignia();return}if(bez)return;return stuk(m,c.g)}
    if(c.g.co==='list'){if(!bez&&d<14)leer();return}
    if(bez)return;if(c.g.co==='wozek'||c.g.co==='bok'){if(d<12||c.dx>18)dzwignia();return}if(d<=9&&c.g.co==='')return wstan()}
  /* dotknięty wyraz: wózek wraca do niego i można go poprawić; puste miejsce na kartce pokazuje całą stronę */
  function stuk(m){let naj=1e9,co=null;for(const q of U.zn){const [y,z]=naKartce((M.wier-q.r)*LP+M.wyc+.003),[x,Y]=ekran(M.x+M.LX(q.k),y,z),d=hypot(x-m.x,(Y-m.y)*.8);if(d<naj){naj=d;co=q}}const [a]=ekran(M.x,DRUK.y,DRUK.z),[b]=ekran(M.x+CP,DRUK.y,DRUK.z);
    if(co&&naj<max(16,abs(b-a)*1.5)){let e=co.i;while(e<H.t.length&&!/\s/.test(H.t[e]))e++;/* znak po wyrazie zostaje za kursorem */while(e>co.i+1&&/[.,;:!?]/.test(H.t[e-1])&&co.i<e-1)e--;if(H.c===e&&!widok||/^[\s.,;:!?]*$/.test(H.t.slice(e)))H.c=H.t.length;else H.c=e;blok=0;widok=0;akc='';graj('rodillo',.28);odswiez();return}
    if(widok){H.c=H.t.length;widok=0}else widok=1;graj('rodillo',.22);odswiez()}
  function wyjmij(){if(akc)zAkcentem('');if(!H.t.replace(/Querida abuela:/,'').trim()){M.cwyc=0;mysl(['Todavía está en blanco.','Jeszcze nic tu nie ma.']);return}wyjeta=.01;graj('carro',.3);graj('kartka',.3)}
  /* ---------- wejście i wyjście ---------- */
  function siadaj(){if(M)return false;G=gdzie();if(!G)return false;H=hoja();H.c=kl(H.c??H.t.length,0,H.t.length);cel=1;we=0;widok=0;wid=0;wyjeta=0;kolej=[];palce.clear();ciag=null;L=null;blok=0;drg=0;prz=0;may=0;akc='';pat={y:0,g:0};dzw=-1;
    M=stworzMaszyne();gr=new THREE.Group();gr.position.set(G.x,G.y,G.z);gr.rotation.y=G.k;gr.add(M.gr);cien??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,18,64,64,64);q.addColorStop(0,'rgba(24,18,16,.62)');q.addColorStop(.55,'rgba(24,18,16,.38)');q.addColorStop(1,'rgba(24,18,16,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.Mesh(new THREE.PlaneGeometry(.46,.50).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}))})();cien.position.set(0,.0012,.01);gr.add(cien);gr.visible=false;karty.add(gr);
    poloz();odswiez();M.x=M.cx;M.wier=M.cw;ja.stol={kamera,zyje:()=>!!M};ja.stolP=G.siad;siadl();
    if(!H.t)sam={t:.6,l:[...'Querida abuela:','\n','\n']};return true}
  /* list, na który się odpowiada: na szerokim ekranie leży po prawej, na wąskim wystaje spod przodu maszyny */
  let LI=null;function poloz(){const k=obok();if(!k)return;const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const pion=kam.aspect<1,w=pion?.105:.148,h=w*k.height/k.width,ge=new THREE.PlaneGeometry(w,h);if(!pion)ge.rotateX(-PI/2);LI=new THREE.Mesh(ge,new THREE.MeshBasicMaterial({map:t,color:0xe2d8c8}));/* na wąskim ekranie stoi oparty o ścianę za maszyną */if(pion){LI.position.set(-.050,.215,-.235);LI.rotation.set(-.30,.06,.05)}else{LI.position.set(.256,.002,.070);LI.rotation.y=-.07}gr.add(LI)}
  function wstan(){if(!M||!cel)return;cel=0;zapisz();palce.clear();ciag=null;lapa('')}
  function koniec(){if(LI){LI.material.map.dispose();LI.material.dispose();LI.geometry.dispose();LI=null}gr.remove(cien);LP_?.D.zwolnij();LP_=null;L=null;M.zwolnij();gr.removeFromParent();M=null;gr=null;ja.stolP=null;wstal()}
  /* ---------- klatka ---------- */
  function tyk(dt){if(!M)return;teraz+=dt;const nie=ja.jask||ja.lezy;if(nie&&cel)wstan();gr.visible=we>.72;G.widac?.(!gr.visible);
    if(sam&&we>.95){if(!L)sam.t-=dt;if(sam.t<=0&&!L){const z=sam.l.shift();if(z==null)sam=null;else{if(z==='\n')dzwignia();else{const D=z.toUpperCase(),i=KLAW.findIndex(k=>k.z===z||k.z===D||GORA[k.z]===z);if(i>=0){M.wcis(i,1);setTimeout(()=>M?.wcis(i,0),70);if(z===' ')graj('espacio',.5);else{M.uderz(i);graj('tecla',.55)}}wstaw(z);setTimeout(()=>M&&odswiez(),42)}sam.t=z==='\n'?.12:.085+(sam.l.length%4)*.022}zmiana()}}
    czek-=dt;if(kolej.length&&czek<=0){czek=.055;uderzenie(kolej.shift())}
    for(const [i,k] of KLAW.entries())if(k.z==='may'){const w=[...palce.values()].some(f=>f.i===i);M.wcis(i,may||w?1:0)}
    if(zmT>0&&(zmT-=dt)<=0)zapisz();
    if(wyjeta){wyjeta+=dt;M.cwyc=min(.34,.06+wyjeta*.75);M.bezZnaku=1;if(wyjeta>.62){const w={t:H.t.replace(/\s+$/,''),pas:H.pas};H.t='';H.c=0;H.pas=[];H.pelna=0;zapisz();M.pisz([]);M.wyc=M.cwyc=0;wyjeta=0;cel=0;gotowa(w)}}else M.bezZnaku=sam||widok?1:0;
    ruchDzwigni(dt);M.tyk(dt);if(!cel&&we<=0)koniec()}
  /* kamera: na wąskim ekranie odsuwa się tak, żeby zmieścił się cały rząd klawiszy */
  const _kp=V(),_kq=new THREE.Quaternion(),_m4=new THREE.Matrix4(),_c=V(),_t=V();
  function kamera(k,dt){we=kl(we+(cel?dt/1.05:-dt/.7));const e=we*we*(3-2*we);wid+=((widok?1:0)-wid)*(1-exp(-dt*7));const as=k.aspect,waski=as<1,fov=waski?52:mix(46,40,kl(as-1)),tg=tan(fov*PI/360),D=kl(.112/(tg*as),.44,.70),kat=mix(waski?.74:.80,.40,wid),
      cy=mix(waski?.112:.082,.215,wid),cz=mix(waski?-.012:.020,-.115,wid),Od=mix(D*(waski?1.06:1.14),max(.44,(ARK.w/2+.012)/(tg*as)),wid);
    /* na telefonie dźwignia wyjeżdża poza ekran, więc obraz przesuwa się za nią */{const pol=tg*as*Od,c=blok||L?min(0,M.x-.160+pol*.80):0;prz+=(c-prz)*(1-exp(-dt*(L?16:7)))}
    swiat(prz,cy+sin(kat+pat.g)*Od,cz+cos(kat+pat.g)*Od,_c);swiat(prz,cy,cz,_t);const kx=cos(G.k)*sin(pat.y)*.12,kz=-sin(G.k)*sin(pat.y)*.12;_c.x+=kx;_c.z+=kz;_m4.lookAt(_c,_t,V(0,1,0));_kq.setFromRotationMatrix(_m4);if(!ciag){pat.y*=exp(-dt*1.6);pat.g*=exp(-dt*1.6)}
    k.position.lerp(_c,e);k.quaternion.slerp(_kq,e);const f=mix(k.fov,fov,e);if(abs(f-k.fov)>.02){k.fov=f;k.updateProjectionMatrix()}k.updateMatrixWorld();const d=k.getWorldDirection(_t);return{k:atan2(d.x,d.z),g:Math.asin(kl(d.y,-1,1))}}
  return{siadaj,wstan,tyk,dol,ruch,gora,kolko(d){if(M&&!!widok!==d<0){widok=d<0?1:0;odswiez()}},przyStole:()=>!!M,test:()=>({chw:null,M,H,U,we,gr,li:LI,klaw:z=>{const i=KLAW.findIndex(k=>k.z===z);return ekran(KLAW[i].x,KLAW[i].y,KLAW[i].zz)},kartka:(r,k)=>{const [y,z]=naKartce((M.wier-r)*LP+M.wyc+.003);return ekran(M.x+M.LX(k),y,z)},widok:()=>widok,may:()=>may,akc:()=>akc,wyjmij,kolej:()=>kolej.length,sam:()=>!!sam,blok:()=>blok,ruchL:()=>!!L,lewar:()=>{const [x,y,z]=M.skrzydelko();return ekran(x,y,z)},bok:s=>ekran(s*.140,.07,.02),pralka:()=>ekran(M.x+.143,WAL.y,WAL.z+.018)})}}
