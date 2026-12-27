/* Pisanie na maszynie u Luisa: siada się przy biurku i dotyka klawiszy samej maszyny. Klawiatura komputera nic tu nie robi, bo tak ma być.
   Klawisz wciska się pod palcem, a uderza, gdy palec go puści; można jeszcze zsunąć palec na sąsiednią literę. */
import * as THREE from 'three';import {stworzMaszyne,KLAW,KOL,CP,LP,ARK,WAL,DRUK,naKartce,GORA,jestZnak} from './maquina-model.js';
const {PI,sin,cos,tan,min,max,abs,exp,hypot,atan2}=Math,kl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
export const DLUG=340,WIERSZY=18;const OSTRY={a:'á',e:'é',i:'í',o:'ó',u:'ú',A:'Á',E:'É',I:'Í',O:'Ó',U:'Ú'},KROPKI={u:'ü',U:'Ü'};
/* tekst rozłożony na wiersze: całe wyrazy przechodzą niżej; miejsca[i] mówi, gdzie stoi i-ty znak */
export function uloz(t){const zn=[],m=[];let r=0,k=0,i=0;const n=t.length;while(i<n){const z=t[i];if(z==='\n'){m[i]=[r,min(k,KOL)];r++;k=0;i++;continue}if(z===' '){m[i]=[r,k];if(k<KOL)k++;i++;continue}let j=i;while(j<n&&t[j]!==' '&&t[j]!=='\n')j++;if(k>0&&k+j-i>KOL){r++;k=0}for(;i<j;i++){if(k>=KOL){r++;k=0}m[i]=[r,k];zn.push({z:t[i],r,k,i,n:i});k++}}m[n]=k>=KOL?[r+1,0]:[r,k];return{zn,m,w:m[n][0]+1}}
export function stworzMaquina({ja,kam,karty,graj,lapa=()=>{},gdzie,hoja,zapisz,gotowa,mysl=()=>{},wstal=()=>{},siadl=()=>{}}){
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);let M=null,cel=0,we=0,G=null,cien=null,widok=0,wid=0,H=null,gr=null,pat={y:0,g:0};
  /* kolejka uderzeń: żadna litera nie ginie, nawet przy bardzo szybkim pisaniu */
  let kolej=[],czek=0,may=0,akc='',palce=new Map(),ciag=null,U=uloz(''),dzw=-1,sam=null,wyjeta=0;
  const swiat=(x,y,z,o=V())=>{const c=cos(G.k),s=sin(G.k);return o.set(G.x+x*c+z*s,G.y+y,G.z-x*s+z*c)};
  const _p=V(),pr=new THREE.Raycaster(),_n=new THREE.Vector2(),ekran=(x,y,z)=>{swiat(x,y,z,_p).project(kam);return[(_p.x*.5+.5)*innerWidth,(.5-_p.y*.5)*innerHeight]};
  const promien=m=>{pr.setFromCamera(_n.set(m.x/innerWidth*2-1,1-m.y/innerHeight*2),kam);const c=cos(-G.k),s=sin(-G.k),o=pr.ray.origin,d=pr.ray.direction,a=o.x-G.x,b=o.z-G.z;return new THREE.Ray(V(a*c+b*s,o.y-G.y,-a*s+b*c),V(d.x*c+d.z*s,d.y,-d.x*s+d.z*c))};
  const pudla=[[V(-.16,0,-.155),V(.16,.125,.185)],[V(-.17,.10,-.11),V(.17,.155,-.045)]].map(([a,b])=>new THREE.Box3(a,b)),_b=new THREE.Box3();
  function gdzieJest(m){/* 'klawisz' | 'kartka' | 'wozek' | 'maszyna' | '' */
    const R=promien(m),q=naKartce(.03),nrm=V(0,sin(.44),cos(.44)),pl=new THREE.Plane().setFromNormalAndCoplanarPoint(nrm,V(0,q[0],q[1])),t=R.intersectPlane(pl,V());
    if(t){const u=.03+hypot(t.y-q[0],t.z-q[1])*(t.y<q[0]?-1:1),g=M.wier*LP+ARK.gora+M.wyc;if(abs(t.x-M.x)<ARK.w/2+.004&&u>-.004&&u<g+.006)return{co:'kartka',x:t.x-M.x,u}}
    const i=klawisz(m);if(i>=0)return{co:'klawisz',i};
    _b.copy(pudla[1]).translate(V(M.x,0,0));if(R.intersectsBox(_b))return{co:'wozek'};if(R.intersectsBox(pudla[0]))return{co:'maszyna'};return{co:''}}
  function klawisz(m,luz=1){let naj=1e9,co=-1;const [ax]=ekran(KLAW[0].x,KLAW[0].y,KLAW[0].zz),[bx]=ekran(KLAW[1].x,KLAW[1].y,KLAW[1].zz),p=abs(bx-ax);KLAW.forEach((k,i)=>{const [x,y]=ekran(k.x,k.y,k.zz),h=k.z===' '||k.z==='may'||k.z==='<'?(k.a-.0085)/.020*p:0,dx=max(0,abs(m.x-x)-h),d=hypot(dx,(m.y-y)*.86);if(d<naj){naj=d;co=i}});return naj<p*.86*luz?co:-1}
  /* ---------- tekst ---------- */
  const t=()=>H.t;function odswiez(skok){const w0=U.m[H.c]?.[0];U=uloz(H.t);const [r,k]=U.m[H.c];M.pas=H.pas||[];const l=U.zn.slice();if(akc)l.push({z:akc,r,k,n:9999});M.pisz(l);if(!widok){M.doWiersza(r);M.doKol(k)}else{M.doWiersza(max(r,U.w-1));M.cx=0}
    if(skok&&r>w0){graj('carro',.5);dzw=-1}else if(skok&&k===KOL-5&&dzw!==r){dzw=r;graj('timbre',.34)}else if(k<KOL-7&&dzw===r)dzw=-1}
  function wstaw(z){const n=H.t.slice(0,H.c)+z+H.t.slice(H.c);if(n.length>DLUG||uloz(n).w>WIERSZY){graj('timbre',.4);if(!H.pelna){H.pelna=1;mysl(['Ya no cabe más.','Więcej się nie zmieści.'])}return false}H.t=n;H.c+=z.length;return true}
  const zamien=z=>{H.t=H.t.slice(0,H.c-1)+z+H.t.slice(H.c)};
  /* akcent: najpierw akcent, potem samogłoska, jak na prawdziwej maszynie; dopisany po samogłosce też trafia na miejsce */
  function zAkcentem(z){if(!akc)return z;const T=akc==='´'?OSTRY:KROPKI,a=akc;akc='';if(T[z])return T[z];const p=H.t[H.c-1];if(T[p])zamien(T[p]);return z}
  function uderzenie(i){const k=KLAW[i];if(k.z==='may'){may=may===1&&teraz-mayT<.45?2:may?0:1;mayT=teraz;graj('atras',.22);return}
    if(k.z==='<')return cofnij();const gora=may>0;let z=k.z;if(GORA[z])z=gora?GORA[z]:z;else if(/\p{L}/u.test(z)&&!gora)z=z.toLowerCase();if(may===1)may=0;
    if(z===' '){graj('espacio',.5);z=zAkcentem(z);wstaw(z);odswiez(1);zmiana();return}
    M.uderz(i);graj('tecla',.62);if(z==='´'||z==='¨'){akc=akc===z?'':z;setTimeout(()=>M&&H&&odswiez(),45);return}
    z=zAkcentem(z);if(wstaw(z))setTimeout(()=>M&&H&&odswiez(1),42);zmiana()}
  function cofnij(){graj('atras',.45);if(akc){akc='';return odswiez()}if(!H.c)return;const [r,k]=uloz(H.t).m[H.c-1],z=H.t[H.c-1];H.t=H.t.slice(0,H.c-1)+H.t.slice(H.c);H.c--;if(z!==' '&&z!=='\n')(H.pas??=[]).push({r,k});if(H.pas?.length>22)H.pas.shift();odswiez();zmiana()}
  function nowy(){if(akc)zAkcentem('');graj('carro',.55);setTimeout(()=>graj('rodillo',.3),260);dzw=-1;if(wstaw('\n'))odswiez();zmiana()}
  let teraz=0,mayT=-9,zmT=0;const zmiana=()=>{zmT=1.2};
  /* ---------- palec ---------- */
  const pus=id=>{const f=palce.get(id);if(f){M.wcis(f.i,0);palce.delete(id)}return f},pisz=i=>{if(widok&&!'may<'.includes(KLAW[i].z)){widok=0;odswiez()}kolej.push(i)};
  function dol(m,id,dot){if(!M||we<.6||wyjeta)return;if(sam){while(sam.l.length)sam.l.length=0;sam=null}const g=gdzieJest(m);
    if(g.co==='klawisz'){/* drugi kciuk zatwierdza literę pierwszego, zanim ten się podniesie */for(const [k,f] of [...palce])if(!f.po){f.po=1;pisz(f.i)}palce.set(id,{i:g.i,po:0});M.wcis(g.i,1);return}
    ciag={id,m,g,dx:0,dy:0,x0:m.x,y0:m.y,dot}}
  function ruch(m,id,dot){if(!M)return;const f=palce.get(id);if(f&&!f.po){const i=klawisz(m,1.4);if(i>=0&&i!==f.i){M.wcis(f.i,0);f.i=i;M.wcis(i,1)}return}
    if(ciag&&ciag.id===id){ciag.dx=m.x-ciag.x0;ciag.dy=m.y-ciag.y0;if(ciag.g.co==='kartka'){if(!ciag.kier&&hypot(ciag.dx,ciag.dy)>10)ciag.kier=abs(ciag.dy)>abs(ciag.dx)?'gora':'bok';if(ciag.kier==='gora'){const w=max(0,-ciag.dy)/innerHeight*.46;M.cwyc=M.wyc=min(w,.20);if(w>.02&&!ciag.z){ciag.z=1;graj('rodillo',.34)}}lapa('trzyma')}
      else if(!ciag.g.co||ciag.g.co==='maszyna'){const s=.0022;pat.y=kl(pat.y+(m.x-ciag.m.x)*s,-.55,.55);pat.g=kl(pat.g+(m.y-ciag.m.y)*s,-.35,.45)}ciag.m=m;return}
    if(!dot){const g=gdzieJest(m).co;lapa(g?'palec':'');}}
  function gora(m,id,bez){if(!M)return;const f=pus(id);if(f){if(!f.po&&!bez)pisz(f.i);return}if(!ciag||ciag.id!==id)return;const c=ciag;ciag=null;lapa('');const d=hypot(c.dx,c.dy);
    if(c.g.co==='kartka'){if(c.kier==='gora'){if(!bez&&-c.dy/innerHeight>.16)return wyjmij();M.cwyc=0;return}if(c.kier==='bok'){if(!bez&&c.dx>innerWidth*.10)nowy();return}if(bez)return;return stuk(m,c.g)}
    if(bez||d>9)return;if(c.g.co==='wozek')return nowy();if(c.g.co==='')return wstan()}
  /* dotknięty wyraz: wózek wraca do niego i można go poprawić; puste miejsce na kartce pokazuje całą stronę */
  function stuk(m){let naj=1e9,co=null;for(const q of U.zn){const [y,z]=naKartce((M.wier-q.r)*LP+M.wyc+.003),[x,Y]=ekran(M.x+M.LX(q.k),y,z),d=hypot(x-m.x,(Y-m.y)*.8);if(d<naj){naj=d;co=q}}const [a]=ekran(M.x,DRUK.y,DRUK.z),[b]=ekran(M.x+CP,DRUK.y,DRUK.z);
    if(co&&naj<max(16,abs(b-a)*1.5)){let e=co.i;while(e<H.t.length&&!/[ \n]/.test(H.t[e]))e++;/* znak po wyrazie zostaje za kursorem */while(e>co.i+1&&/[.,;:!?]/.test(H.t[e-1])&&co.i<e-1)e--;if(H.c===e&&!widok)H.c=H.t.length;else H.c=e;widok=0;akc='';graj('rodillo',.28);odswiez();return}
    if(widok){H.c=H.t.length;widok=0}else widok=1;graj('rodillo',.22);odswiez()}
  function wyjmij(){if(akc)zAkcentem('');if(!H.t.replace(/Querida abuela:/,'').trim()){M.cwyc=0;mysl(['Todavía está en blanco.','Jeszcze nic tu nie ma.']);return}wyjeta=.01;graj('carro',.3);graj('kartka',.3)}
  /* ---------- wejście i wyjście ---------- */
  function siadaj(){if(M)return false;G=gdzie();if(!G)return false;H=hoja();H.c=kl(H.c??H.t.length,0,H.t.length);cel=1;we=0;widok=0;wid=0;wyjeta=0;kolej=[];palce.clear();ciag=null;may=0;akc='';pat={y:0,g:0};dzw=-1;
    M=stworzMaszyne();gr=new THREE.Group();gr.position.set(G.x,G.y,G.z);gr.rotation.y=G.k;gr.add(M.gr);cien??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,18,64,64,64);q.addColorStop(0,'rgba(24,18,16,.62)');q.addColorStop(.55,'rgba(24,18,16,.38)');q.addColorStop(1,'rgba(24,18,16,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.Mesh(new THREE.PlaneGeometry(.46,.50).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}))})();cien.position.set(0,.0012,.01);gr.add(cien);gr.visible=false;karty.add(gr);
    odswiez();M.x=M.cx;M.wier=M.cw;ja.stol={kamera,zyje:()=>!!M};ja.stolP=G.siad;siadl();
    if(!H.t)sam={t:.6,l:[...'Querida abuela:','\n','\n']};return true}
  function wstan(){if(!M||!cel)return;cel=0;zapisz();palce.clear();ciag=null;lapa('')}
  function koniec(){gr.remove(cien);M.zwolnij();gr.removeFromParent();M=null;gr=null;ja.stolP=null;wstal()}
  /* ---------- klatka ---------- */
  function tyk(dt){if(!M)return;teraz+=dt;const nie=ja.jask||ja.lezy;if(nie&&cel)wstan();gr.visible=we>.72;G.widac?.(!gr.visible);
    if(sam&&we>.95){sam.t-=dt;if(sam.t<=0){const z=sam.l.shift();if(z==null)sam=null;else{if(z==='\n'){graj('carro',.5);wstaw(z);odswiez()}else{const D=z.toUpperCase(),i=KLAW.findIndex(k=>k.z===z||k.z===D||GORA[k.z]===z);if(i>=0){M.wcis(i,1);setTimeout(()=>M?.wcis(i,0),70);if(z===' ')graj('espacio',.5);else{M.uderz(i);graj('tecla',.55)}}wstaw(z);setTimeout(()=>M&&odswiez(),42)}sam.t=z==='\n'?.42:.085+(sam.l.length%4)*.022}zmiana()}}
    czek-=dt;if(kolej.length&&czek<=0){czek=.055;uderzenie(kolej.shift())}
    for(const [i,k] of KLAW.entries())if(k.z==='may'){const w=[...palce.values()].some(f=>f.i===i);M.wcis(i,may||w?1:0)}
    if(zmT>0&&(zmT-=dt)<=0)zapisz();
    if(wyjeta){wyjeta+=dt;M.cwyc=min(.34,.06+wyjeta*.75);M.bezZnaku=1;if(wyjeta>.62){const w={t:H.t.replace(/[ \n]+$/,'').replace(/ +\n/g,'\n'),pas:H.pas};H.t='';H.c=0;H.pas=[];H.pelna=0;zapisz();M.pisz([]);M.wyc=M.cwyc=0;wyjeta=0;cel=0;gotowa(w)}}else M.bezZnaku=sam||widok?1:0;
    M.tyk(dt);if(!cel&&we<=0)koniec()}
  /* kamera: na wąskim ekranie odsuwa się tak, żeby zmieścił się cały rząd klawiszy */
  const _kp=V(),_kq=new THREE.Quaternion(),_m4=new THREE.Matrix4(),_c=V(),_t=V();
  function kamera(k,dt){we=kl(we+(cel?dt/1.05:-dt/.7));const e=we*we*(3-2*we);wid+=((widok?1:0)-wid)*(1-exp(-dt*7));const as=k.aspect,waski=as<1,fov=waski?52:mix(46,40,kl(as-1)),tg=tan(fov*PI/360),D=kl(.112/(tg*as),.44,.70),kat=mix(waski?.74:.80,.40,wid),
      cy=mix(waski?.112:.082,.215,wid),cz=mix(waski?-.012:.020,-.115,wid),L=mix(D*(waski?1.06:1.14),max(.44,(ARK.w/2+.012)/(tg*as)),wid);
    swiat(0,cy+sin(kat+pat.g)*L,cz+cos(kat+pat.g)*L,_c);swiat(0,cy,cz,_t);_c.x+=0;const kx=cos(G.k)*sin(pat.y)*.12,kz=-sin(G.k)*sin(pat.y)*.12;_c.x+=kx;_c.z+=kz;_m4.lookAt(_c,_t,V(0,1,0));_kq.setFromRotationMatrix(_m4);if(!ciag){pat.y*=exp(-dt*1.6);pat.g*=exp(-dt*1.6)}
    k.position.lerp(_c,e);k.quaternion.slerp(_kq,e);const f=mix(k.fov,fov,e);if(abs(f-k.fov)>.02){k.fov=f;k.updateProjectionMatrix()}k.updateMatrixWorld();const d=k.getWorldDirection(_t);return{k:atan2(d.x,d.z),g:Math.asin(kl(d.y,-1,1))}}
  return{siadaj,wstan,tyk,dol,ruch,gora,kolko(d){if(M&&!!widok!==d<0){widok=d<0?1:0;odswiez()}},przyStole:()=>!!M,test:()=>({chw:null,M,H,U,we,klaw:z=>{const i=KLAW.findIndex(k=>k.z===z);return ekran(KLAW[i].x,KLAW[i].y,KLAW[i].zz)},kartka:(r,k)=>{const [y,z]=naKartce((M.wier-r)*LP+M.wyc+.003);return ekran(M.x+M.LX(k),y,z)},widok:()=>widok,may:()=>may,akc:()=>akc,wyjmij,kolej:()=>kolej.length,sam:()=>!!sam,lewar:()=>ekran(M.x-.143,WAL.y,WAL.z+.018),pralka:()=>ekran(M.x+.143,WAL.y,WAL.z+.018)})}}
