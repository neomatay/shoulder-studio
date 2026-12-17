import {sections,exercises as moves} from './plan.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],by=id=>document.getElementById(id);
const paths={
 clock:'M10 2h4M12 5v1M18 8l2-2M12 10v4l3 1M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
 reset:'M3 5v6h6M3 11a9 9 0 1 1 2.6 7',list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
 close:'M5 5l14 14M5 19 19 5',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',
 check:'M4 12l5 5L20 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',arrow:'M4 12h16M13 5l7 7-7 7',
 home:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 orbit:'M7 8C-1 10 0 16 10 17h5m-3-3 3 3-3 3M17 8c6 1 7 5 2 7M9 11V5l3-2 3 2v6l-3 2z',
 expand:'M3 9V4h6M15 4h6v5M3 15v5h6M15 20h6v-5',loop:'M16 2l4 4-4 4M20 6H7a4 4 0 0 0-4 4v3M8 22l-4-4 4-4M4 18h13a4 4 0 0 0 4-4v-3',
 target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8M17 7V3l-1 1M17 7h4l-1 1',
 joint:'M3 3l5 5a3 3 0 1 1-3 3L2 8M21 21l-5-5a3 3 0 1 1 3-3l3 3M13 3a8 8 0 0 1 8 6M11 21a8 8 0 0 1-8-6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.3',
 pause:'M6 4h4v16H6zM14 4h4v16h-4z',play:'M6 4v16l13-8z'
};
function icon(k){return '<svg width="24" height="24" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
all('i[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
const num=n=>String(n).padStart(2,'0'), key='form-shoulder-1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
let index=moves[saved.index]?saved.index:0,done=new Set(Array.isArray(saved.done)?saved.done.filter(n=>moves[n]):[]);
const save=()=>{try{localStorage.setItem(key,JSON.stringify({index,done:[...done]}))}catch{}};
let toastId;
function toast(text){clearTimeout(toastId);by('toast').textContent=text;toastId=setTimeout(()=>by('toast').textContent='',2100)}
function notice(title,content,button,act){
 $('#notice h2').textContent=title;by('message').innerHTML=content;by('confirm').textContent=button;
 $('#notice .square').hidden=!act;
 by('confirm').onclick=()=>{by('notice').close();act?.()};by('notice').showModal()
}
all('.dismiss').forEach(e=>e.onclick=()=>e.closest('dialog').close());
by('more').onclick=()=>notice('计划说明','<p>按原计划依次练习 3 个热身动作和 5 个超级组。“掌心朝前”是单＋双推肩的握法提示。动作简写的示范版本标在要领下方。</p><p>绿色标注为主要发力区域示意。动画循环时长仅供观察，不代表训练次数或速度。次数、重量和休息时长请按自己的计划安排。</p><p>进度仅保存在当前浏览器中。点击目录右侧圆圈可单独标记或取消完成。</p><p>动作参考 · <a href="https://www.acefitness.org/resources/everyone/exercise-library/body-part/shoulders/" target="_blank" rel="noopener">ACE</a>　<a href="https://www.strengthlog.com/arnold-press/" target="_blank" rel="noopener">StrengthLog</a>　<a href="https://www.health.harvard.edu/exercise-and-fitness/coming-full-circle" target="_blank" rel="noopener">Harvard Health</a></p>','知道了');
const list=by('list'), wave='<span class="wave"><i></i><i></i><i></i></span>';
for(const [label,start,end] of sections){
 const box=document.createElement('section');
 box.innerHTML='<button class="section" aria-expanded="true">'+label+'<small></small>'+icon('down')+'</button><div>'+moves.slice(start,end).map(([name],k)=>{
  let n=k+start;
  return '<div class="row"><button class="pick"><small>'+num(n+1)+'</small><img src="assets/'+(n+1)+'.webp" alt="">'+name+'</button><button class="check"></button></div>'
 }).join('')+'</div>';
 box.firstChild.onclick=()=>{let hide=box.lastChild.hidden=!box.lastChild.hidden;box.firstChild.setAttribute('aria-expanded',String(!hide))};
 list.append(box)
}
const rows=all('.row');
function showRow(){
 let row=rows[index];row.parentElement.hidden=false;row.parentElement.previousElementSibling.setAttribute('aria-expanded','true');
 const r=row.getBoundingClientRect(),p=list.getBoundingClientRect();
 if(r.bottom>p.bottom-10||r.top<p.top+20)list.scrollTop+=r.top-p.top-p.height*.33
}
function menu(open){document.body.classList.toggle('menuOpen',open);if(open){showRow();by('closeMenu').focus()}else by('menu').focus()}
by('menu').onclick=()=>menu(true);by('closeMenu').onclick=by('shade').onclick=()=>menu(false);
matchMedia('(max-width:900px)').addEventListener('change',()=>document.body.classList.remove('menuOpen'));
function refresh(){
 by('count').textContent=done.size;by('mobileCount').textContent='已完成 '+done.size+' / '+moves.length;
 by('meter').innerHTML=moves.map((_,i)=>'<i class="'+(i<done.size?'on':'')+'"></i>').join('');
 rows.forEach((r,n)=>{
  const active=index===n,ok=done.has(n),check=r.lastChild;
  r.classList.toggle('active',active);r.firstChild.setAttribute('aria-current',String(active));r.querySelector('small').innerHTML=active?wave:num(n+1);
  check.classList.toggle('checked',ok);check.innerHTML=ok?icon('check'):'';
  check.setAttribute('aria-label',(ok?'取消完成':'标记完成')+' '+moves[n][0]);check.setAttribute('aria-pressed',String(ok))
 });
 all('.section small').forEach((el,i)=>{const [,a,b]=sections[i];el.textContent=[...done].filter(n=>n>=a&&n<b).length+' / '+(b-a)});
 by('done').innerHTML=done.size===moves.length?'查看完成记录':(done.has(index)?'继续训练':index===moves.length-1?'完成动作':'完成并继续')+icon('arrow');
 save()
}
function finished(){notice('训练完成','13 个动作均已完成。可以保留本次进度，或清空记录开始下一轮。','再练一轮',restart);$('#notice .square').textContent='保留进度'}
function restart(){done.clear();select(0)}
by('reset').onclick=by('mobileReset').onclick=()=>{notice('重置训练进度','清除本轮完成标记，回到第一个热身动作？','重置',restart);$('#notice .square').textContent='取消'};
rows.forEach((r,i)=>{
 r.firstChild.onclick=()=>select(i);
 r.lastChild.onclick=()=>{done.has(i)?done.delete(i):done.add(i);refresh();if(done.size===moves.length)finished()}
});
by('previous').onclick=()=>select(index-1);
by('next').onclick=()=>select(index+1);
by('done').onclick=()=>{
 done.add(index);refresh();
 if(done.size===moves.length)return finished();
 let n=index;do{n=(n+1)%moves.length}while(done.has(n));select(n)
};
const stage=by('stage'),canvas=by('visual'),video=$('video'),seek=by('seek');
let model,lib,useVideo=false,playing=true,loop=true,rate=1,t=0,yaw=0,pitch=0,zoom=1,dirty=true,drag=null,last=0;
function home(){yaw=pitch=0;zoom=1;dirty=true}
function play(on){
 if(on&&t>=1){t=0;if(useVideo)video.currentTime=0}
 playing=on;document.body.classList.toggle('paused',!on);
 by('play').innerHTML=icon(on?'pause':'play');by('play').setAttribute('aria-label',on?'暂停':'播放');
 if(useVideo){
  if(on)video.play().catch(e=>{if(e.name==='NotAllowedError')play(false)});
  else video.pause()
 }
}
function useFile(){
 useVideo=true;model=null;canvas.hidden=true;video.hidden=false;
 by('mode').textContent='动作演示';by('drag').hidden=$('.viewbar').hidden=true;
 video.src='assets/'+(index+1)+'.mp4';video.poster=by('poster').src;video.muted=true;video.playbackRate=rate;video.loop=loop;
 by('poster').hidden=true;play(playing)
}
video.onended=()=>{t=1;play(false)};
function select(n){
 if(!moves[n])return;
 index=n;
 if(document.body.classList.contains('menuOpen'))menu(false);
 const [name,muscles,joints,a,b,c,v]=moves[n];
 by('group').textContent=sections.find(([,start,end])=>n>=start&&n<end)[0];
 by('position').textContent=num(n+1)+' / '+moves.length;
 by('name').textContent=$('.fullName').textContent=name;
 by('muscles').textContent=muscles;by('joints').textContent=joints;
 $('ol').innerHTML=[a,b,c].map(t=>'<li>'+t+'</li>').join('');
 by('version').textContent=v||'';by('previous').disabled=n===0;by('next').disabled=n===moves.length-1;
 by('poster').src='assets/'+(n+1)+'.webp';by('poster').alt=name;video.setAttribute('aria-label',name+'动作演示');
 refresh();showRow();home();t=0;
 if(useVideo)useFile();play(true);
 if(stage.getBoundingClientRect().top<0)window.scrollTo(0,0)
}
function resize(){
 if(!model)return;
 const ratio=Math.min(devicePixelRatio||1,2,1750/stage.clientWidth);
 model.resize(Math.round(stage.clientWidth*ratio),Math.round(stage.clientHeight*ratio));dirty=true
}
new ResizeObserver(resize).observe(stage);
by('home').onclick=home;
by('plus').onclick=()=>{zoom=Math.min(2,zoom+.15);dirty=true};
by('minus').onclick=()=>{zoom=Math.max(.55,zoom-.15);dirty=true};
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch}};
canvas.onpointermove=e=>{
 if(!drag)return;
 yaw=drag.yaw-(e.clientX-drag.x)*5/canvas.clientWidth;pitch=Math.max(-.68,Math.min(.68,drag.pitch+(e.clientY-drag.y)*2/canvas.clientHeight));dirty=true
};
canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null;
canvas.addEventListener('webglcontextlost',()=>useFile());
by('play').onclick=()=>play(!playing);
by('speed').onclick=()=>{const speeds=[1,.75,.5,1.25,1.5];rate=speeds[(speeds.indexOf(rate)+1)%speeds.length];video.playbackRate=rate;by('speed').textContent=(rate===1?'1.0':rate)+'×'};
by('loop').onclick=()=>{loop=!loop;video.loop=loop;by('loop').setAttribute('aria-pressed',String(loop));toast(loop?'循环播放':'单次播放')};
by('expand').onclick=()=>{
 let full=stage.classList.toggle('full');
 const title=full?'退出全屏':'全屏演示';
 by('expand').setAttribute('aria-label',title);by('expand').title=title;by('expand').innerHTML=icon(full?'close':'expand');resize()
};
function progress(){seek.value=Math.round(t*1000);seek.style.setProperty('--pct',t*100+'%')}
let resume=false;
seek.onpointerdown=()=>{resume=playing;play(false)};
seek.onpointerup=seek.onpointercancel=()=>{if(resume)play(true);resume=false};
seek.oninput=()=>{t=Number(seek.value)/1000;if(useVideo&&video.duration)video.currentTime=t*video.duration;dirty=true;progress()};
function tick(now){
 requestAnimationFrame(tick);
 if(document.hidden||now-last<1000/45)return;
 const dt=Math.min(.08,(now-last)/1000);last=now;
 if(useVideo){if(video.duration)t=video.currentTime/video.duration}
 else if(model&&(playing||dirty)){
  if(playing){
   t+=dt*rate/lib.seconds[index];
   if(t>=1){if(loop)t%=1;else{t=1;play(false)}}
  }
  try{model.draw(index,t,lib.angles[index]+yaw,zoom,pitch);by('poster').hidden=true;dirty=false}catch{useFile()}
 }
 progress()
}
select(index);
requestAnimationFrame(tick);
(async()=>{
 try{
  const [pkg,data]=await Promise.all([import('./coach.js'),fetch('athlete.json').then(r=>r.json())]);
  lib=pkg;model=lib.createCoach(canvas,data);resize()
 }catch{useFile()}
})();
document.addEventListener('keydown',e=>{
 if($('dialog[open]'))return;
 if(e.key==='Escape'){if(stage.classList.contains('full'))by('expand').click();else if(document.body.classList.contains('menuOpen'))menu(false)}
 if(e.target.matches('input,button,a')||document.body.classList.contains('menuOpen'))return;
 if(e.key===' '){e.preventDefault();play(!playing)}
 if(e.key==='ArrowRight')by('next').click();if(e.key==='ArrowLeft')by('previous').click()
});
let duration=60,remaining=60,deadline=0;
function timerUI(){
 const text=num(Math.floor(remaining/60))+':'+num(remaining%60);
 by('time').textContent=text;
 by('startTime').textContent=deadline?'暂停':remaining===0?'重新计时':remaining<duration?'继续':'开始计时';
 by('clock').classList.toggle('running',!!deadline||remaining!==duration);
 $('#clock span').textContent=deadline||remaining!==duration?text:'休息计时'
}
by('clock').onclick=()=>by('timer').showModal();
by('clearTime').onclick=()=>{deadline=0;remaining=duration;timerUI()};
all('.choices button').forEach(b=>b.onclick=()=>{
 $('.choices .chosen').classList.remove('chosen');b.classList.add('chosen');duration=parseInt(b.textContent);by('clearTime').click()
});
by('startTime').onclick=()=>{
 if(deadline)deadline=0;
 else{if(!remaining)remaining=duration;deadline=Date.now()+remaining*1000}
 timerUI()
};
setInterval(()=>{
 if(!deadline)return;
 remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 if(!remaining){deadline=0;if(!by('timer').open)toast('休息结束');navigator.vibrate?.([160,90,160])}
 timerUI()
},100);
