/* Dymek z tłumaczeniem przy jednym słowie na tablicy: wisi tuż nad napisem, dwie kropelki prowadzą do słowa.
   Znika, gdy tylko ktoś ruszy z miejsca albo kliknie jeszcze raz. */
import {THREE} from './silnik.js';
import {obwod,losD} from './dymki.js';
const REKA='Caveat,"Segoe Print","Bradley Hand",cursive',W=640,H=250;
export function stworzDymekSlowa(scena){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,H/W).translate(0,(H/2-34)/W,0),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false}));m.renderOrder=30;m.frustumCulled=false;m.visible=false;scena.add(m);
  let d=null;const wiersze=(s,px,max)=>{g.font=`700 ${px}px ${REKA}`;const l=[''];for(const w of s.split(' ')){const n=(l.at(-1)+' '+w).trim();if(g.measureText(n).width>max&&l.at(-1))l.push(w);else l[l.length-1]=n}return l};
  function maluj(pl){g.clearRect(0,0,W,H);let px=74,l=wiersze(pl,px,W-150);while(px>34&&(l.length>2||l.some(q=>g.measureText(q).width>W-150)))l=wiersze(pl,px-=4,W-150);const w=Math.max(...l.map(q=>g.measureText(q).width)),z=losD(pl.length*3.1),a=Math.min(W/2-12,w/2+58),b=l.length>1?88:62,y=100;
    g.save();g.shadowColor='#2a1a1066';g.shadowBlur=10;g.shadowOffsetY=3;obwod(g,W/2,y,a,b,z,.022);g.fillStyle='#fdf7e8';g.fill();for(const [x,v,r] of [[0,y+b+22,11],[4,y+b+44,6]]){g.beginPath();g.arc(W/2+x,Math.min(H-9,v),r,0,7);g.fill()}g.restore();
    for(const [q,al,dz] of [[3.4,.62,0],[1.8,.38,.13]]){obwod(g,W/2,y,a-1,b-1,z+dz,.022);g.lineWidth=q;g.strokeStyle=`rgba(96,70,50,${al})`;g.stroke()}
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#4a3a2c';l.forEach((q,i)=>g.fillText(q,W/2,y+3+(i-(l.length-1)/2)*px*.92));t.needsUpdate=true}
  return{
    /* p: punkt świata tuż nad słowem, ry: ustawienie deski, od: jak daleko stoi osoba, ja: skąd patrzy */
    pokaz(es,pl,p,ry,od,ja){if(d&&!d.gasnie&&d.es===es){d.gasnie=1;return}maluj(pl);d={es,pl,a:0,x:ja.x,z:ja.z,s:Math.min(2.6,Math.max(.9,od*.52))};m.position.copy(p);m.rotation.set(0,ry,0)},
    schowaj(){if(d)d.gasnie=1},
    tyk(dt,ja,jas){if(!d){m.visible=false;return}if(Math.hypot(ja.x-d.x,ja.z-d.z)>.30)d.gasnie=1;d.a=Math.max(0,Math.min(1,d.a+(d.gasnie?-dt/.35:dt/.22)));if(d.gasnie&&!d.a){d=null;m.visible=false;return}
      const e=1-Math.pow(1-d.a,3);m.visible=true;m.scale.setScalar(d.s*(d.gasnie?1:.75+.25*e));m.material.opacity=e;m.material.color.setScalar(jas)},
    stan:()=>d?{es:d.es,pl:d.pl,gasnie:!!d.gasnie,a:d.a}:null}}
