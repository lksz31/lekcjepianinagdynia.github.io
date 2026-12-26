/* Dymki z tematami przy głowie rozmówcy: jedno słowo, o którym można porozmawiać, namalowane akwarelą w powietrzu.
   Leżą na tej samej płaszczyźnie co kartki w łapach, ale trzymają się głowy: rozsuwają się na boki i nad nią, omijają napis
   na dole i brzegi ekranu. Kliknięty dymek tłumaczy słowo; rozmowę prowadzi się głosem albo pismem. */
import {THREE} from './silnik.js';
const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',WYS=150,WMAX=640,TAU=Math.PI*2;
export const losD=n=>los(n);const los=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)};
/* nierówny owal jak od mokrego pędzla */
export function obwod(g,x,y,a,b,z,dr){g.beginPath();for(let i=0;i<=44;i++){const t=i/44*TAU,c=Math.cos(t),s=Math.sin(t),k=Math.pow(Math.pow(Math.abs(c),2.7)+Math.pow(Math.abs(s),2.7),-1/2.7),r=k*(1+dr*(Math.sin(t*3+z*6)*.6+Math.sin(t*5+z*11)*.4));g[i?'lineTo':'moveTo'](x+c*a*r,y+s*b*r)}g.closePath()}
export function stworzDymki(grupa){
  const pula=[];let lista=[],ul=null,zajete=null,uklad0=0,klucz='',strona=0,czas0=0,gl={x:0,y:0,rx:.05,ry:.06,jest:false},ulozony='';
  const kropka=(()=>{const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');obwod(g,24,24,17,16,.3,.05);g.fillStyle='#fffaf0';g.fill();g.lineWidth=3;g.strokeStyle='#6b5240b0';g.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
  const mat=(map,rz)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,fog:false}));m.renderOrder=rz;m.frustumCulled=false;m.visible=false;grupa.add(m);return m};
  const nowy=()=>{const c=document.createElement('canvas');c.width=WMAX;c.height=WYS;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return{c,g:c.getContext('2d'),t,m:mat(t,21),k:[mat(kropka,20),mat(kropka,20)],x:0,y:0,s:0,nad:0}};
  function maluj(d,o,n){const g=d.g,z=los(n+o.t.length*7.3);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,WMAX,WYS);let r=o.maly?58:68;g.font=`700 ${r}px ${REKA}`;let w=g.measureText(o.t).width;if(w>WMAX-120){r*=(WMAX-120)/w;g.font=`700 ${r}px ${REKA}`;w=WMAX-120}
    const W=Math.max(132,w+92),a=W/2-8,b=WYS/2-13,x=WMAX/2,y=WYS/2;d.w=W/WYS;g.save();g.shadowColor='#2a1a1055';g.shadowBlur=9;g.shadowOffsetY=3;obwod(g,x,y,a,b,z,.022);g.fillStyle='#fdf7e8';g.fill();g.restore();
    /* zacieki farby w środku */g.save();obwod(g,x,y,a,b,z,.022);g.clip();for(let i=0;i<5;i++){const u=x+(los(z*9+i)-.5)*W*.9,v=y+(los(z*5+i*3)-.5)*b*1.6,q=30+los(i+z)*60,p=g.createRadialGradient(u,v,4,u,v,q);p.addColorStop(0,i%2?'#efd9a240':'#dfe7ea50');p.addColorStop(.8,i%2?'#efd9a22c':'#dfe7ea30');p.addColorStop(1,'#efd9a200');g.fillStyle=p;g.fillRect(0,0,WMAX,WYS)}g.restore();
    /* obrys: dwa przejścia cienkim pędzlem */for(const [l,al,dz] of [[3.4,.62,0],[1.8,.38,.13]]){obwod(g,x,y,a-1,b-1,z+dz,.022);g.lineWidth=l;g.strokeStyle=`rgba(96,70,50,${al})`;g.stroke()}
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=o.maly?'#6a5a4c':'#1c4f9c';g.fillText(o.t,x,y+3);if(d.pod){g.globalAlpha=.7;g.fillStyle='#a43a22';g.fillRect(x-w/2,y+r*.42,w,3.4);g.globalAlpha=1}d.t.needsUpdate=true}
  /* co pokazać: przyciski z listy odpowiedzi; po stronie naraz tyle, ile mieści się wokół głowy */
  function zbierz(ile){const b=ul?[...ul.querySelectorAll('button')].filter(x=>!x.hidden&&x.dataset.tem):[];if(b.length<=ile+1){strona=0;return b.map(x=>({b:x,t:x.dataset.tem,pl:x.dataset.tpl,maly:!!x.dataset.maly}))}
    const st=b.filter(x=>x.dataset.maly),gl0=b.filter(x=>!x.dataset.maly),n=Math.max(2,ile-1),str=Math.ceil(gl0.length/n);strona%=str;return[...gl0.slice(strona*n,strona*n+n),...st].map(x=>({b:x,t:x.dataset.tem,pl:x.dataset.tpl,maly:!!x.dataset.maly})).concat({t:'más temas',pl:'więcej tematów',maly:1,dalej:1})}
  /* miejsce dla każdego dymka: najbliżej głowy, bez nachodzenia na siebie, na twarz i na napis */
  function rozloz(vw,vh,dol,H){/* w prawym górnym rogu wisi znak zapytania (ayuda.js) */const st=[{x:vw/2-.03,y:vh/2-.03,w:.06,h:.06},...(zajete?[zajete]:[])],x1=vw/2-.010,y1=vh/2-.012;let bok=0;lista.forEach((o,i)=>{const d=pula[i],h=H*(o.maly?.84:1),w=h*d.w;let naj=null;
      for(let r=0;r<9;r++)for(let k=0;k<26;k++){const a=k/26*TAU+r*.09,c=Math.cos(a),s=Math.sin(a),x=gl.x+c*(gl.rx+w/2+.006+r*.017),y=gl.y+s*(gl.ry+h/2+.006+r*.017);if(Math.abs(x)+w/2>x1||y+h/2>y1||y-h/2<dol)continue;if(gl.jest&&Math.abs(x-gl.x)<gl.rx*.93+w/2&&Math.abs(y-gl.y)<gl.ry*.86+h/2)continue;if(st.some(q=>Math.abs(q.x-x)<(q.w+w)/2+.007&&Math.abs(q.y-y)<(q.h+h)/2+.006))continue;const ko=Math.hypot(x-gl.x,(y-gl.y)*1.25)+(s<-.25?.16:0)+.10*Math.abs(bok+Math.sign(x-gl.x)*w)+(o.maly?-.06*(y-gl.y):0);if(!naj||ko<naj.ko)naj={x,y,w,h,ko}}
      if(!naj){let y=y1-h/2,x=-x1+w/2;for(let p=0;p<60&&st.some(q=>Math.abs(q.x-x)<(q.w+w)/2+.005&&Math.abs(q.y-y)<(q.h+h)/2+.004);p++){x+=.02;if(x+w/2>x1){x=-x1+w/2;y-=h+.006}}naj={x,y,w,h}}
      bok+=Math.sign(naj.x-gl.x)*naj.w;st.push(naj);Object.assign(d,{dx:naj.x-gl.x,dy:naj.y-gl.y,W:naj.w,H:naj.h})})}
  function schowaj(){for(const d of pula){d.m.visible=false;d.s=0;for(const k of d.k)k.visible=false}lista=[];klucz='';ulozony=''}
  return{
    /* nowa kwestia: ul to schowana lista odpowiedzi */
    ustaw(e){ul=e;strona=0;klucz=''},schowaj,
    /* prostokąt, którego dymki nie zasłaniają: dziennik w łapie (libreta.js) */omijaj(r){if(!r!==!zajete){zajete=r;ulozony=''}else zajete=r},
    /* glowa: {x,y,z,r} w świecie albo null; dol: górna krawędź napisu na dole */
    tyk(kam,glowa,f,vw,vh,dol,dt,t,jas){if(!ul||!ul.isConnected||ul.hidden||ul.closest('[hidden]')||ul.parentElement?.closest('[hidden]'))return schowaj();
      const pion=vw<vh,ile=pion?6:8,H=pion?.041:.054;const l=zbierz(ile),k=l.map(o=>o.t+(o.maly?'.':'')).join('|')+strona;
      if(k!==klucz){klucz=k;lista=l;ulozony='';czas0=t;while(pula.length<l.length)pula.push(nowy());pula.forEach((d,i)=>{d.pod=0;d.s=0;if(i<l.length)maluj(d,l[i],i);else{d.m.visible=false;for(const q of d.k)q.visible=false}})}else lista=l;
      const v=glowa&&new THREE.Vector3(glowa.x,glowa.y,glowa.z).applyMatrix4(kam.matrixWorldInverse);let n;if(v&&v.z<-.35){const q=.6/(-v.z*f),r=glowa.r*q;n={x:v.x*q,y:v.y*q,rx:r*1.02,ry:r*1.12,jest:true};if(Math.abs(n.x)>vw/2+n.rx||Math.abs(n.y)>vh/2+n.ry)n=null}
      n??={x:0,y:Math.min(vh*.12,(dol+vh/2)/2),rx:.02,ry:.01,jest:false};/* głowa się rusza, dymki płyną za nią z lekkim opóźnieniem *//* gdy skręca kamera, nadążają szybciej */const e=ulozony?1-Math.exp(-dt*(7+110*Math.hypot(n.x-gl.x,n.y-gl.y))):1;for(const p of ['x','y','rx','ry'])gl[p]+=(n[p]-gl[p])*e;gl.jest=n.jest;
      const siatka=[Math.round(gl.x/.03),Math.round(gl.y/.035),Math.round(gl.rx/.02),Math.round(dol/.03),vw.toFixed(2)].join();if(!ulozony||ulozony!==siatka&&t-czas0<1.2||Math.hypot(gl.x-(gl.ux??0),gl.y-(gl.uy??0))>.055||t-uklad0>.3&&/* głowa urosła albo się przesunęła i dymek leży na twarzy */gl.jest&&lista.some((o,i)=>{const d=pula[i];return Math.abs(d.dx)<gl.rx*.80+d.W/2&&Math.abs(d.dy)<gl.ry*.74+d.H/2})){uklad0=t;rozloz(vw,vh,dol,H);ulozony=siatka;gl.ux=gl.x;gl.uy=gl.y}
      lista.forEach((o,i)=>{const d=pula[i],p=Math.max(0,Math.min(1,(t-czas0-i*.07)*3.6)),s=p>=1?1:p<=0?0:1-Math.pow(1-p,3)*Math.cos(p*4.2),z=i*1.7;if(!s){d.m.visible=false;for(const q of d.k)q.visible=false;return}
        const x=gl.x+d.dx+Math.sin(t*.8+z)*.0016,y=gl.y+d.dy+Math.sin(t*1.1+z*2)*.0022;if(!d.s||p<1){d.x=x;d.y=y}else{const a=1-Math.exp(-dt*(8+110*Math.hypot(x-d.x,y-d.y)));d.x+=(x-d.x)*a;d.y+=(y-d.y)*a}d.s=s;const w=1+.05*d.nad,h=d.H*s*w;d.m.visible=true;d.m.scale.set(h*WMAX/WYS,h,1);d.m.position.set(d.x,d.y,-.6);d.m.rotation.z=(los(z+3)-.5)*.05;d.m.material.color.setScalar(jas);
        /* dwie kropelki prowadzą od dymka do głowy */const ax=gl.x-d.x,ay=gl.y-d.y,L=Math.hypot(ax,ay)||1,ux=ax/L,uy=ay/L,od=Math.min(d.W/2/Math.max(.01,Math.abs(ux)),d.H/2/Math.max(.01,Math.abs(uy)))*.94,dg=Math.min(gl.rx/Math.max(.01,Math.abs(ux)),gl.ry/Math.max(.01,Math.abs(uy)))*.86,lu=L-od-dg;d.k.forEach((q,j)=>{q.visible=gl.jest&&lu>.006;const a=od+Math.min(lu,.05)*(j?.72:.28),m=(j?.0062:.0098)*s*(vw<vh?.85:1);q.position.set(d.x+ux*a,d.y+uy*a,-.6);q.scale.set(m,m,1);q.material.color.setScalar(jas)})})},
    traf(prom){for(let i=lista.length-1;i>=0;i--){const d=pula[i];if(!d.m.visible)continue;const r=prom.intersectObject(d.m,false)[0];if(r&&Math.abs(r.uv.x-.5)<d.w*WYS/WMAX/2+.01)return{o:lista[i],i}}return null},
    nad(i){pula.forEach((d,j)=>{const n=i===j?1:0;if(d.nad!==n){d.nad=n;if(j<lista.length){d.pod=n;maluj(d,lista[j],j)}}})},
    dalej(){strona++;klucz=''},stan:()=>({n:lista.length,l:lista.map((o,i)=>({t:o.t,x:+pula[i].x.toFixed(3),y:+pula[i].y.toFixed(3),w:pula[i].W,h:pula[i].H,wid:pula[i].m.visible})),gl})}}
