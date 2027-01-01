'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement, panel=$('#times'), mode=$('#mode'), avatar=$('#avatar'), actor=$('.actor'),scene=$('.scene');
function updateClock(){
 const h=new Date().getHours(),m=root.dataset.mode;
 root.toggleAttribute('data-night',m==='night'||(m==='auto'&&(h<6||h>=20)));
}
function setMode(m){
 const choice=all('[data-set]').find(b=>b.dataset.set===m)||$('[data-set="auto"]');
 root.dataset.mode=choice.dataset.set;
 mode.innerHTML=choice.querySelector('svg').outerHTML+'<span>'+choice.textContent+'</span><svg><use href="#chev"/></svg>';
 mode.setAttribute('aria-label','Время суток для скина — '+choice.textContent);
 all('[data-set]').forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
 updateClock();
}
function menu(show){panel.hidden=!show;mode.setAttribute('aria-expanded',String(show))}
mode.onclick=()=>menu(panel.hidden);
document.addEventListener('click',e=>{if(!e.target.closest('.mode'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){menu(false);mode.focus()}});
all('[data-set]').forEach(b=>b.onclick=()=>{
 setMode(b.dataset.set);menu(false);mode.focus();try{localStorage.setItem('ostrxfe-mode',b.dataset.set)}catch{}
});
let saved;try{saved=localStorage.getItem('ostrxfe-mode')}catch{}
setMode(saved);setInterval(updateClock,60000);
document.addEventListener('visibilitychange',updateClock);
let active,duelTimer,moveEnded=false;
function summon(){
 clearTimeout(duelTimer);
 actor.classList.toggle('flip',actor.offsetLeft<scene.clientWidth*.48);
 actor.classList.remove('summon');void actor.offsetWidth;actor.classList.add('summon');
 duelTimer=setTimeout(()=>actor.classList.remove('summon'),1700)
}
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
function position(x,y){
 const w=scene.clientWidth,h=scene.clientHeight,r=actor.offsetWidth/2,s=actor.offsetHeight/2;
 actor.style.left=100*clamp(x,r,w-r)/w+'%';actor.style.top=100*clamp(y,s,h-s)/h+'%';
 actor.classList.add('moved')
}
function reset(){actor.classList.remove('moved');actor.removeAttribute('style')}
avatar.onpointerdown=e=>{
 if(active||e.button!==0)return;
 moveEnded=false;active={x:e.clientX,y:e.clientY,a:actor.offsetLeft,b:actor.offsetTop,id:e.pointerId};
 avatar.setPointerCapture(e.pointerId)
};
avatar.onpointermove=e=>{
 if(!active||active.id!==e.pointerId)return;
 const dx=e.clientX-active.x,dy=e.clientY-active.y;
 if(!moveEnded&&Math.hypot(dx,dy)<5)return;
 moveEnded=true;position(active.a+dx,active.b+dy)
};
avatar.onlostpointercapture=avatar.onpointercancel=avatar.onpointerup=e=>{if(active?.id===e.pointerId)active=null};
avatar.onkeydown=e=>{
 let delta={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];
 if(delta){e.preventDefault();position(actor.offsetLeft+delta[0],actor.offsetTop+delta[1])}
 if(['Home','Escape'].includes(e.key))reset()
};
window.addEventListener('resize',()=>{if(actor.classList.contains('moved'))position(actor.offsetLeft,actor.offsetTop)});
$('.hero').addEventListener('click',e=>{if(!moveEnded||!e.target.closest('#avatar')||!e.detail)summon();moveEnded=false});
$('.brand').onclick=()=>{reset();summon()};
const preview=$('#preview'), install=$('#install');
all('[data-install]').forEach(b=>b.onclick=()=>install.showModal());
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{const box=d.getBoundingClientRect();if(e.target===d&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))d.close()}
});
$('.done').onclick=()=>install.close();
function showPack(card){
 const id=card.dataset.id,isCalmy=id==='calmy',singlePreview=id==='classic',ranked=id==='ranked';
 $('#pack-title').textContent=card.querySelector('h3').textContent;
 const benchmark=$('#benchmark'),gear=$('#gear'),buttons=$('.skies'),particles=$('#particles'),particlePreview=$('#particle-preview'),blockPreview=$('#block-preview'),blocks=$('#blocks');
 $('#ranked-boost').hidden=!ranked;
 benchmark.hidden=singlePreview||ranked;gear.hidden=false;buttons.hidden=false;buttons.replaceChildren();preview.className=id;
 particlePreview.hidden=!singlePreview&&!ranked;blockPreview.hidden=!singlePreview&&!ranked;
 $('#block-preview h3').textContent=ranked?'Как броня сидит на скине':'Блоки и материалы';
 if(ranked){
  blocks.src='ranked-armor.webp';
  blocks.alt='Схема спереди. Смокинг без брони, с железной, алмазной, золотой и кольчужной бронёй';
  particles.src='ranked-particles.webp';
  particles.alt='Обычный и магический критический удар';
  $('#details').textContent='Предметы 16×16 и пять однослойных мечей 64×64 стандартной длины. Шлем оставляет лицо открытым, а сквозь нагрудник виден скин. Блоки стандартные. Для смены неба включи Custom Sky в OptiFine.';
 }else if(singlePreview){
  blocks.src='classic-blocks.webp';blocks.alt='Текстуры блоков из Classic';
  particles.src=id+'-particles.webp';particles.alt='Критические частицы — '+$('#pack-title').textContent;
  $('#details').textContent='64x · В холодной палитре переработаны все 373 текстуры блоков и 227 текстур предметов, а также 42 GUI-текстуры, броня, частицы и большинство сущностей. Три неба 1024x на сторону (OptiFine). Шрифт остаётся ванильным. Прирост FPS пока не измерен.';
 }else{
  particles.removeAttribute('src');blocks.removeAttribute('src');
  $('#details').textContent=isCalmy?'16x + 256x · Ванильные блоки, три неба и золотые частицы в виде звёзд.':'64x · Голубой градиент, узкие мечи, анимированный фаербол и два неба.';
 }
 const asset=singlePreview?'competitive':id;
 gear.src=asset+'-gear.webp';gear.alt=ranked?'Пять мечей, инструменты, лук, яблоко, фаербол, жемчуг и броня':singlePreview?'Мечи, кирка, лук, золотое яблоко и эндер-жемчуг':'Мечи, кирка, фаербол, золотое яблоко и эндер-жемчуг';
 for(const [key,value] of Object.entries({morning:'Утро',day:'День',night:'Ночь'})){
  if(!isCalmy&&!singlePreview&&!ranked&&key==='morning')continue;
  const btn=document.createElement('button');btn.textContent=value;buttons.append(btn);
  btn.onclick=()=>{
   const img=$('#panorama img');img.src=asset+'-'+key+'.webp'+(ranked?'?v=fps1':'');img.alt=value+' — '+$('#pack-title').textContent;
   [...buttons.children].forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  };
 }
 buttons.children[(isCalmy||singlePreview||ranked)?1:0].click();
 $('.bottom').replaceChildren(card.querySelector('.download').cloneNode(true));
 preview.showModal()
}
all('.pack').forEach(card=>card.onclick=e=>{
 if(e.target.closest('.download'))return;
 showPack(card)
});
document.addEventListener('click',e=>{
 let link=e.target.closest('.download');if(!link)return;
 if(preview.open)preview.close();
 const target=link.closest('.pack')||$('.pack.'+preview.className);
 target.querySelector('.flash')?.remove();
 const flash=$('.duelist').cloneNode(true);flash.setAttribute('class','flash');
 target.append(flash);setTimeout(()=>flash.remove(),1700);summon()
});
