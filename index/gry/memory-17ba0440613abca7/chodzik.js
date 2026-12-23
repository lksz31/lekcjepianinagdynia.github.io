/* Bieganie własną postacią po grach otwartych w świecie (Memory, quiz, Powiedz słowo, karty, pojedynek z mieszkańcem).
   Strzałki albo WASD, spacja lub Enter wybiera to, na czym stoi postać; na telefonie postać biegnie tam, gdzie się dotknie.
   Pozycje są w procentach planszy, więc u innych osób postać stoi na tej samej karcie. „Bieg do słowa” ma własne bieganie. */
window.stworzChodzik=function(api){
'use strict';
const {$,el}=api,G=()=>api.stan(),KL={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',a:'l',d:'r',w:'u',s:'d'},SZYBKO=360;
let ludzie={},klawisze=new Set(),cel=null,klatka=0,czas=0,wyslano=0,krokOd=0,klucz='',pod=null,klawiatura=false;
function pole(){
  const g=G();if(!g||$('gra').hidden)return null;
  if(g.tryb==='swiat'){const o=$('swOkno');return !o.hidden&&o.classList.contains('karty')?o:null}
  if(g.tryb==='fabula')return g.faza==='czeka'||g.faza==='wstep'||g.faza==='koniec'?null:$('fabula');
  if(!g.zeSwiata||g.faza==='koniec'||!$('koniec').hidden)return null;
  return g.tryb==='memory'?(g.nauka?null:$('plansza')):g.tryb==='quiz'?$('quiz'):g.tryb==='mowa'?(g.faza==='start'?null:$('mowa')):g.tryb==='karty'?$('karty'):null;
}
const nowy=i=>({x:14+i*14,y:96,cx:null,cy:null,e:null,i});
function postac(i){
  const e=el('div','biegacz');e.setAttribute('aria-hidden','true');e.append(api.postac(i));if(api.inni().length)e.append(el('b','',api.nick(i)));return e;
}
function start(){
  const p=pole();if(!p)return;
  const g=G(),k=g.id+p.id;if(k!==klucz){klucz=k;sprzatnij();cel=null;ludzie={[api.ja()]:nowy(api.ja())};podpis(p)}
  if(!klatka){czas=performance.now();klatka=requestAnimationFrame(petla)}
}
function podpis(p){
  if(api.trwale('biegPodpis')>2)return;api.trwale('biegPodpis',(api.trwale('biegPodpis')||0)+1);
  const t=el('p','',matchMedia('(pointer:coarse)').matches?'Dotknij planszy, a Twoja postać tam pobiegnie':'Biegaj strzałkami, spacja wybiera');t.id='biegPodpis';p.append(t);setTimeout(()=>t.remove(),4500);
}
function zaznacz(b){if(b===pod)return;if(pod)pod.classList.remove('podNogami');pod=b;if(b)b.classList.add('podNogami')}
function sprzatnij(){for(const i in ludzie)if(ludzie[i].e)ludzie[i].e.remove();zaznacz(null)}
function petla(t){
  const p=pole();if(!p||!klucz){klatka=0;sprzatnij();klucz='';klawisze.clear();return}
  const dt=Math.min(.05,(t-czas)/1000||0),W=p.scrollWidth,H=p.id==='plansza'?p.scrollHeight:p.clientHeight,ja=ludzie[api.ja()]=ludzie[api.ja()]||nowy(api.ja());czas=t;
  let dx=0,dy=0;for(const k of klawisze){dx+=k==='l'?-1:k==='r'?1:0;dy+=k==='u'?-1:k==='d'?1:0}
  if(dx||dy)cel=null;else if(cel){dx=(cel[0]-ja.x)*W/100;dy=(cel[1]-ja.y)*H/100}
  const d=Math.hypot(dx,dy),byl=ja.idzie;ja.idzie=d>0;
  if(d){
    const s=cel?Math.min(d,SZYBKO*1.5*dt):SZYBKO*dt;ja.x+=dx/d*s/W*100;ja.y+=dy/d*s/H*100;ja.lewo=dx<0||!dx&&ja.lewo;if(cel&&d<=SZYBKO*1.5*dt)cel=null;
    ja.x=Math.max(2,Math.min(98,ja.x));ja.y=Math.max(Math.min(50,5500/H),Math.min(99.5,ja.y));
  }
  if((ja.idzie||byl)&&(t-wyslano>90||!ja.idzie)&&p.id!=='swOkno'){wyslano=t;api.wyslij({t:'chod',x:+ja.x.toFixed(2),y:+ja.y.toFixed(2),g:G().id})}
  const tu=api.inni();
  for(const i in ludzie){
    const o=ludzie[i];if(+i!==api.ja()){
      if(!tu.includes(+i)){if(o.e)o.e.remove();delete ludzie[i];continue}
      const a=o.cx-o.x,b=o.cy-o.y,k=Math.min(1,dt*11);o.idzie=Math.hypot(a,b)>.5;if(Math.abs(a)>.3)o.lewo=a<0;o.x+=a*k;o.y+=b*k;
    }
    if(!o.e)o.e=postac(+i);if(o.e.parentNode!==p)p.append(o.e); // widok kart i quizu buduje się od nowa po każdym ruchu
    o.e.style.transform=`translate(${o.x*W/100}px,${o.y*H/100}px)`;o.e.classList.toggle('idzie',!!o.idzie);o.e.classList.toggle('lewo',!!o.lewo);
  }
  if(ja.idzie&&t-krokOd>250){krokOd=t;api.Dzwiek.ciszej(.6,()=>api.Dzwiek.krok())}
  if(klawiatura){
    const r=ja.e.getBoundingClientRect(),x=r.left+27,y=r.top+50;let g=null;
    for(const [a,c] of [[0,0],[0,-9],[0,9],[-9,0],[9,0]]){const b=document.elementFromPoint(x+a,y+c),q=b&&b.closest('button');if(q&&p.contains(q)&&!q.disabled){g=q;break}} // szczeliny między polami nie gubią wyboru
    zaznacz(g);
    if(klawisze.size&&(r.top<70||r.bottom>innerHeight||r.left<0||r.right>innerWidth))ja.e.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  klatka=requestAnimationFrame(petla);
}
addEventListener('keydown',e=>{
  if(!klucz||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT)$/.test(e.target.tagName))return;
  const k=KL[e.key]||KL[e.key.toLowerCase()];
  if(k){e.preventDefault();klawisze.add(k);klawiatura=true}
  else if((e.key===' '||e.key==='Enter')&&klawiatura&&pod&&!e.repeat){e.preventDefault();e.stopPropagation();const b=pod;zaznacz(null);b.click()}
},true);
addEventListener('keyup',e=>klawisze.delete(KL[e.key]||KL[e.key.toLowerCase()]));
addEventListener('blur',()=>klawisze.clear());
document.addEventListener('pointerdown',e=>{
  const p=klucz&&pole();if(!p||!p.contains(e.target))return;klawiatura=false;zaznacz(null);
  const r=p.getBoundingClientRect(),H=p.id==='plansza'?p.scrollHeight:p.clientHeight;cel=[(e.clientX-r.left+p.scrollLeft)/p.scrollWidth*100,Math.min(99,(e.clientY-r.top+p.scrollTop+18)/H*100)];
},true);
setInterval(start,250);
return {odbierz(d,od){
  const g=G();if(!g||!klucz||d.g!==g.id||od===api.ja()||!Number.isFinite(d.x)||!Number.isFinite(d.y))return;
  const o=ludzie[od]=ludzie[od]||Object.assign(nowy(od),{x:d.x,y:d.y});o.cx=Math.max(0,Math.min(100,d.x));o.cy=Math.max(0,Math.min(100,d.y));
},get ludzie(){return ludzie}};
};
