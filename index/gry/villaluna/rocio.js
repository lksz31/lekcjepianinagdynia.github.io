/* Rosa. Osiada przed świtem na każdym źdźble, srebrzy łąki i wysycha przed dziesiątą. Kto przez nią przejdzie, strąca krople:
   zostaje ciemniejszy ślad, więc rano widać, kto był przed nami i dokąd poszedł. Krople rysuje ten sam materiał co trawę (silnik.js, trawa),
   ślady są w małej teksturze, która zawija się co 64 m, więc wystarcza jedna na cały świat. */
import {THREE,ROSA,ROSA_M,dotyk,kl,gl,trawaTu,scena} from './silnik.js';
import {pogodaMgly,mgla} from './mgla.js';
const {hypot,sin,cos,max,min,floor}=Math,N=dotyk?256:512,PX=N/ROSA_M;
/* co mówi bohater, gdy przyjrzy się śladom: zwierzę, imię */
const CZYJE={rosa:['oveja','Rosa'],paco:['erizo','Paco'],benito:['cabra','Benito'],carmen:['oveja','Carmen'],nico:['cabrito','Nico'],trini:['cordero','Trini'],maria:['vaca','María'],ines:['tigre','Inés'],luis:['búho','Luis'],pedro:['burro','Pedro'],mar:['foca','Marina'],duende:['lirón','Duende'],luz:['gato','la maga Luz'],ladron:['zorro','el Zorro'],kram:['conejo','Lola'],salva:['tejón','Salvador'],nuria:['ardilla','Nuria'],quique:['tejón','Quique'],remedios:['foca','Remedios']};
export const SLOWA_ROSY=()=>[['la niebla','mgła'],['el rocío','rosa'],['la gota','kropla'],['la huella','ślad'],['el zapato','but'],['el tigre','tygrys'],['el burro','osioł'],['el conejo','królik']];
export function stworzRocio({ja,P,zapisz,poznaj,doSiebie,wDomu,cicho}){
  const d=new Uint8Array(N*N),t=new THREE.DataTexture(d,N,N,THREE.RedFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;ROSA.uSl_.value=t;
  let l=[],brud=false,od=0,sx=1e9,sz=1e9,mokre=0;const ost=new Map();
  /* odcisk: dwie stopy obok siebie, a w wysokiej trawie strącona smuga wzdłuż kroku */
  const odbij=m=>{const s=sin(m.k),c=cos(m.k),R=.34*m.w,r=Math.ceil(R*PX)+1,X=(m.x+m.b*c*.10)*PX,Z=(m.z-m.b*s*.10)*PX;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const a=floor(X)+i,b=floor(Z)+j,u=(a+.5-X)/PX,v=(b+.5-Z)/PX,p=u*s+v*c,q=u*c-v*s,e=hypot(p/(R*1.15),q/(R*.52));if(e<1){const n=((b%N+N)%N)*N+(a%N+N)%N;d[n]=max(d[n],255*gl(1,.55,e))}}brud=true};
  const odNowa=()=>{d.fill(0);sx=ja.x;sz=ja.z;for(const m of l)if(hypot(m.x-sx,m.z-sz)<ROSA_M*.5-1)odbij(m);brud=true};
  function idzie(id,x,z,w,im){const o=ost.get(id);if(!o){ost.set(id,{x,z,b:1});return 0}const a=x-o.x,b=z-o.z,dl=hypot(a,b);if(dl<.42)return 0;o.x=x;o.z=z;if(dl>4)return 0;o.b=-o.b;if(!(trawaTu(x,z)>.15))return 0;
    const m={x,z,k:Math.atan2(a,b),b:o.b,w,id,im};l.push(m);if(l.length>7000)l=l.slice(-6000);if(hypot(x-sx,z-sz)<ROSA_M*.5-1)odbij(m);return dl}
  const ile=()=>ROSA.uRo.value;
  return{ile,slady:()=>l,
    /* kto: [{id,x,z,w,poz}] wszyscy, którzy chodzą po trawie */
    tyk(dt,h,dz,ludzie,oko){const g=pogodaMgly(5.9,dz)[0],r=h>12?0:gl(2.6,5,h)*(1-gl(8.3,10.4,h))*(.55+.45*min(1,g));ROSA.uRo.value=r;if(ROSA.krople)ROSA.krople.visible=r>.03&&!ja.jask&&!wDomu();
      if(r<=.01){if(l.length){l=[];ost.clear();odNowa()}mokre=0;return}
      if(hypot(ja.x-sx,ja.z-sz)>9)odNowa();
      for(const q of ludzie)idzie(q.id,q.x,q.z,q.w||1,q.im);
      if(!ja.jask&&!wDomu()&&!(ja.sk>0)){const e=idzie('ja',ja.x,ja.z,1);if(e&&r>.35)mokre+=e;
        if(mokre>14&&P.rosaD!==dz){P.rosaD=dz;const znam=P.rosaR;P.rosaR=1;zapisz();poznaj('el rocío','rosa',null,true);if(!znam)doSiebie('Tengo los zapatos empapados de rocío.')}}
      if(!P.mglaR&&!cicho()&&mgla.tu(ja.x,ja.z)>.42&&h>5&&!wDomu()&&!ja.jask){P.mglaR=1;zapisz();poznaj('la niebla','mgła',null,true);doSiebie('Qué niebla. Hoy el pueblo se ha escondido.')}
      od-=dt;if(brud&&od<0){od=.12;brud=false;t.needsUpdate=true}},
    /* mokra trawa pod butem brzmi niżej */
    but:()=>ile()>.3&&trawaTu(ja.x,ja.z)>.15,
    oferty(daje,patrzy,of,Y){if(ile()<.25||ja.jask||wDomu())return;let n=null,b=0;for(let i=l.length-1,k=0;i>=0&&k<2500;i--,k++){const m=l[i];if(m.id==='ja'&&l.length-i<40)continue;const o=hypot(m.x-ja.x,m.z-ja.z);if(o>2.4||o<.7)continue;const p=patrzy(m.x,Y(m.x,m.z)+.05,m.z,2.4,.16,[.16,.06,.16])*(m.id==='ja'?.6:1);if(p>b){b=p;n=m}}
      if(n){const m=n,g=patrzy(m.x,Y(m.x,m.z)+.05,m.z,2.4,.16,[.16,.06,.16]);daje(g*.9,()=>of('la huella','ślad','¿Quién ha pasado?',()=>{poznaj('la huella','ślad',null,true);const c=CZYJE[m.id];doSiebie(m.id==='ja'?'Son mis propias huellas. Doy vueltas como un gato.':c?`Son huellas de ${c[0]}. Por aquí ha pasado ${c[1]}.`:m.im?`Por aquí ha pasado ${m.im}.`:'Alguien ha pasado por aquí.')}))}},
    kadr(f,Y){const w=[];if(ile()>.25&&!ja.jask&&!wDomu())for(let i=0;i<9;i++){const a=i*2.4,r=.9+i*.42,x=ja.x+sin(a)*r,z=ja.z+cos(a)*r;if(trawaTu(x,z)<.35)continue;w.push(i%3?f('el rocío','rosa',x,Y(x,z)+.28,z,.10):f('la gota','kropla',x,Y(x,z)+.34,z,.05))}
      if(ile()>.25)for(let i=l.length-1,k=0;i>=0&&k<4;i--){const m=l[i];if(hypot(m.x-ja.x,m.z-ja.z)<5){w.push(f('la huella','ślad',m.x,Y(m.x,m.z)+.04,m.z,.2));i-=6;k++}}
      if(mgla.ile>.25&&!wDomu())for(let i=0;i<8;i++){const a=i*.785,x=ja.x+sin(a)*26,z=ja.z+cos(a)*26;if(mgla.tu(x,z)>.28)w.push(f('la niebla','mgła',x,max(Y(x,z),-25)+1.2,z,2.4))}
      return w}}}
