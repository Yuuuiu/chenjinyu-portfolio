'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const S=SedimentSpace,reduce=matchMedia('(prefers-reduced-motion: reduce)')
const fmt=n=>String(n).padStart(2,'0'),timecode=t=>fmt(Math.floor(t/60))+':'+fmt(Math.floor(t%60))
const clamp=n=>Math.min(1,Math.max(n,0))
const header=$('header'),viewer=$('#viewer'),music=$('#stream'),portal=$('#portal')
const sound=$('#sound'),mic=$('#mic'),journey=$('#journey'),listen=$('#listen')
const rock=$('#rock'),surface=$('#surface'),feature=$('#feature')
const pages=all('main>section'),links=all('nav a')
function icon(el,name,label){el.innerHTML=glyphs[name];if(label)el.setAttribute('aria-label',label)}
all('[data-icon]').forEach(el=>icon(el,el.dataset.icon))
const mark=$('#mark').getContext('2d')
mark.strokeStyle='#e4efff';mark.lineWidth=4.7;mark.lineCap='round'
for(let i=0;i<5;i++){
 mark.beginPath()
 for(let x=6;x<140;x++){
  const y=52+i*12-32*Math.exp(-((x-48-i*1.3)**2)/395)-47*Math.exp(-((x-98+i*1.3)**2)/535)
  mark.lineTo(x,y)
 }mark.stroke()
}
function menu(open){
 header.classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',open);icon($('#menu'),open?'close':'menu')
}
$('#menu').onclick=()=>menu(!header.classList.contains('open'))
header.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)})
function track(){
 header.classList.toggle('solid',scrollY>24)
 let i=pages.findLastIndex(page=>page.getBoundingClientRect().top<=innerHeight*.38)
 links.forEach((l,k)=>l.classList.toggle('current',k===i))
}
window.addEventListener('scroll',track,{passive:true});track()
const slides=all('.vista'),active=new Set()
let slide=0
function syncVideos(){
 for(const v of [slides[1],rock,feature.querySelector('video')]){
  const needed=v===slides[1]?active.has('home')&&slide===1:v===rock?active.has('strata'):active.has('film')
  if(!needed||viewer.open||document.hidden||reduce.matches)v.pause()
  else v.play().catch(()=>{})
 }
}
function changeSlide(step){
 slide=(slide+step+3)%3
 slides.forEach((s,i)=>s.classList.toggle('active',i===slide))
 $('#slideTitle').textContent=['林间书页','层岩流水','回声廊道'][slide]
 $('#slideNo').textContent=fmt(slide+1);$('progress').value=slide+1
 syncVideos()
}
all('[data-slide]').forEach(b=>b.onclick=()=>changeSlide(+b.dataset.slide))
function swipe(target,fn){
 let point
 target.addEventListener('touchstart',e=>point=e.touches.length===1?e.touches[0]:null,{passive:true})
 target.addEventListener('touchend',e=>{
  if(!point||e.target.closest('video,button,a,input')||e.changedTouches.length!==1)return
  const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)fn(dx<0?1:-1)
  point=null
 },{passive:true})
}
swipe($('#home'),changeSlide)
function pointer(el,e){
 const r=el.getBoundingClientRect()
 return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]
}
let mouse=[.7,.44],aim=[.7,.44]
$('#home').onpointermove=e=>mouse=pointer($('#home'),e)
const air=$('#air'),wall=$('#wall'),mask=$('#reveal')
function size(cv,maxWidth){
 const r=cv.getBoundingClientRect()
 if(!r.width||!r.height)return
 const scale=Math.min(devicePixelRatio,1.6,maxWidth/r.width,1220/r.height)
 cv.width=Math.round(r.width*scale);cv.height=Math.round(r.height*scale)
}
function resize(){size(air,1750);size(wall,1350);size(mask,1220);drawRock();paintWall();track()}
function atmosphere(t){
 const c=air.getContext('2d'),w=air.width,h=air.height
 c.clearRect(0,0,w,h);S.dust(c,w,h,t,level*.45,360)
 aim=aim.map((v,i)=>v+(mouse[i]-v)*.07)
 const x=aim[0]*w,y=aim[1]*h
 const g=c.createRadialGradient(x,y,0,x,y,w*.21)
 g.addColorStop(0,'rgba(206,226,255,.09)');g.addColorStop(1,'rgba(206,226,255,0)')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 if(slide!==0)return
 const mobile=innerWidth<=760
 c.save();c.globalCompositeOperation='lighter'
 for(let j=0;j<17;j++){
  c.beginPath()
  for(let i=0;i<=130;i++){
   const u=i/130,dx=u-aim[0]
   let f=(mobile?.49:.76)-u*(mobile?.18:.36)+.018*Math.sin(u*14+t*.52+j*.18)+.009*Math.cos(u*32-t*.3)
   f+=(j-8)*.0028*(1+.56*Math.sin(u*18-t*.9))+Math.exp(-dx*dx*50)*(aim[1]-.45)*.24
   c.lineTo(u*w,f*h)
  }
  c.globalAlpha=(.07+.06*Math.cos(j*.7+t*.38))*(.92+level)
  c.strokeStyle='#cddfff';c.lineWidth=j===8?2:1;c.stroke()
 }
 c.restore()
}
const samples=[
 ['悬崖层理','https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/media/p15.jpg','先从远处看。植被沿着石缝攀升，横向的岩层把陡峭的崖面分成许多页。'],
 ['中尺度层理','https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/art/17.webp','顺着岩石的明暗转折移动，褶皱与断口组成一组疏密不同的线。'],
 ['碎屑与基质','https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/art/14.webp','再向里一步。细砂填进碎石的间隔，颗粒的尺度成了图像里的像素尺寸。'],
 ['化石痕迹','https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/art/18.webp','叶脉、贝壳与骨骼以线描留下轮廓。你能在碎片之间认出几种形态？'],
 ['生态表面','https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/art/19.webp','根系盘绕在岩壁表面。岩石的缝隙，也是植物向前生长的路径。'],
 ['人的阅读层','https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/art/20.webp','水纹和光线覆盖旧有的纹理。此刻经过画面的手势，也成为这本书的一页。']
]
let pick=1,material=null,lock=false,whole=false,target=[.59,.48],spot=[.59,.48],lastInput=0
const list=$('#strataList')
function selectLayer(i){
 pick=(i+samples.length)%samples.length
 list.querySelectorAll('button').forEach((el,n)=>el.setAttribute('aria-pressed',pick===n))
 $('#note').textContent=samples[pick][2];$('#sampleNo').textContent=fmt(pick+1)
 const img=new Image(),selected=pick
 img.onload=()=>{if(selected===pick){material=img;drawRock()}}
 img.src=samples[pick][1];lastInput=performance.now()
}
samples.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<span>'+fmt(i+1)+'</span>'+name+glyphs.diagonal
 b.onclick=()=>selectLayer(i);list.appendChild(b)
})
selectLayer(pick)
function drawRock(){
 if(!material)return
 const c=mask.getContext('2d'),w=mask.width,h=mask.height
 const s=Math.max(w/material.width,h/material.height),iw=s*material.width,ih=s*material.height
 c.clearRect(0,0,w,h);c.save()
 if(!whole){
  const step=Math.max(12,Math.round(w/36)),x=spot[0]*w,y=spot[1]*h,r=Math.min(w,h)*.389
  c.beginPath()
  for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step){
   const d=Math.hypot(i+step/2-x,j+step/2-y)/r
   const jitter=Math.sin(i*74+j*97+11*pick)*.27
   if(d<1+jitter)c.rect(i,j,step-(d>.79?1:0),step-(d>.79?1:0))
  }
  c.clip()
 }
 c.filter=pick===0?'grayscale(1) contrast(1.3)':'none'
 c.drawImage(material,(w-iw)/2,(h-ih)/2,iw,ih);c.restore()
 if(!whole){
  c.strokeStyle='#eef4ff';c.lineWidth=1.4;c.beginPath();c.arc(w*spot[0],h*spot[1],12,0,Math.PI*2);c.stroke()
 }
}
function hint(){
 $('#revealHint').textContent=whole?'整幅纹理 · 点击返回':lock?'显影已锁定 · 点击解锁':'滑过岩壁，显露纹理'
 $('#compare').setAttribute('aria-pressed',whole);drawRock()
}
$('#compare').onclick=()=>{whole=!whole;hint()}
surface.onpointermove=e=>{if(!lock&&!whole){target=pointer(surface,e);lastInput=performance.now()}}
surface.onclick=e=>{
 if(e.target.closest('button'))return
 if(whole)whole=false
 else{lock=!lock;target=pointer(surface,e);lastInput=performance.now()}
 hint()
}
surface.onkeydown=e=>{
 if(e.target!==surface)return
 const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
 if(dx||dy){e.preventDefault();target=[clamp(target[0]+dx*.08),clamp(target[1]+dy*.08)];lastInput=performance.now()}
 if(e.key==='Enter'){lock=!lock;hint()}
}
const refs=[
 ['沉积之书','代码生成短片','sediments','gen4','00:48'],
 ['文山 · 项目原片','原始作品','project','p1','00:59'],
 ['图层遮罩','TouchDesigner  /  01','mask','p2','00:27'],
 ['像素重组','TouchDesigner  /  02','blocks','p6','00:21'],
 ['层岩流水','岩壁动态素材','cliff','p15','00:06'],
 ['地层分解','分层示意','stack','p21','00:06']
]
const plates=[['林间书页 · 空间概念',10],['地层与表面 · 纹理研究',9],['回音壁 · 结构拆解',7],['回音壁 · 声光反馈',8]]
let reel=0,mode='film',current=0,restoreMusic=false
function preview(i){
 if(i!==reel){
  reel=i;const v=$('#feature video');v.poster='https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/media/'+refs[i][3]+'.jpg';v.src='https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/media/'+refs[i][2]+'.mp4'
  syncVideos()
 }
 feature.dataset.film=i;$('.featureLabel').textContent=refs[i][0]+'　 /　'+refs[i][4]
 all('#reels button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
}
refs.forEach(([name,desc,file,poster,duration],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<span><b>'+name+'</b><small>'+desc+'</small></span><time>'+duration+'</time>'+glyphs.play
 b.onmouseenter=()=>preview(i);b.onfocus=()=>preview(i)
 b.onclick=()=>openView('film',i);$('#reels').appendChild(b)
})
preview(0)
all('[data-film]').forEach(b=>b.onclick=()=>openView('film',+b.dataset.film))
plates.forEach(([name,n],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<img src="https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/art/'+n+'s.webp" alt="" loading="lazy"><span><small>0'+(i+1)+'</small>'+name+glyphs.plus+'</span>'
 b.onclick=()=>openView('image',i);$('#plates').appendChild(b)
})
const box=$('.lightbox')
function zoom(){
 const state=box.classList.toggle('zoomed')
 $('#zoom').textContent=state?'适应屏幕':'放大原图'
 box.scrollLeft=state?(box.scrollWidth-box.clientWidth)*.5:0;box.scrollTop=0
}
$('#zoom').onclick=zoom
function openView(kind,i){
 mode=kind
 const film=kind==='film',items=film?refs:plates
 current=(i+items.length)%items.length
 if(!viewer.open){
  restoreMusic=!music.paused;music.pause();stopMic();viewer.showModal();syncVideos()
 }
 const item=items[current];$('#viewTitle').textContent=item[0]
 $('#count').textContent=fmt(current+1)+' / '+fmt(items.length)
 $('#zoom').hidden=film;$('#zoom').textContent='放大原图'
 box.classList.remove('zoomed');box.replaceChildren()
 if(film){
  const v=document.createElement('video')
  v.controls=true;v.playsInline=true;v.poster='https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/media/'+item[3]+'.jpg'
  v.src='https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/media/'+item[2]+'.mp4';box.appendChild(v);v.play().catch(()=>{})
 }else{
  const img=new Image();img.alt=item[0];img.src='https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/Wenshan/art/'+item[1]+'.webp';img.onclick=zoom;box.appendChild(img)
 }
}
all('[data-nav]').forEach(b=>b.onclick=()=>openView(mode,current+Number(b.dataset.nav)))
swipe(box,step=>{if(!box.classList.contains('zoomed'))openView(mode,current+step)})
$('#close').onclick=()=>viewer.close()
viewer.onclose=()=>{box.replaceChildren();if(restoreMusic)playMusic(true);syncVideos()}

let inputStream=null,audio=null,analyser=null,bins=null,micTicket=0
let level=0,held=false,press=0,position=[.5,.5],view=[.5,.5],time=0,auto=false,paused=reduce.matches
let elapsed=0,travel=0,preMusic=false
function context(){
 if(!audio)audio=new AudioContext()
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 return audio
}
async function playMusic(state){
 if(!state)music.pause()
 else{
  music.volume=.52
  try{await music.play()}catch{ $('#soundLabel').textContent='重试播放';return }
 }
 sound.setAttribute('aria-pressed',!music.paused)
 $('#soundLabel').textContent=music.paused?'开启声音':'关闭声音'
}
sound.onclick=()=>playMusic(music.paused)
function stopMic(){
 micTicket++
 inputStream?.getTracks().forEach(t=>t.stop());analyser?.disconnect()
 inputStream=null;analyser=null;mic.disabled=false
 mic.setAttribute('aria-pressed',false)
 mic.querySelector('span').textContent='开启麦克风'
 listen.textContent='声音仅在本机分析，不会录制或上传。'
}
mic.onclick=async()=>{
 if(inputStream){stopMic();return}
 const n=++micTicket
 mic.disabled=true;listen.textContent='请在浏览器中选择是否允许麦克风。'
 let stream
 try{
  const ctx=context()
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
  if(n!==micTicket||!active.has('echo')){stream.getTracks().forEach(t=>t.stop());return}
  inputStream=stream;analyser=ctx.createAnalyser()
  analyser.fftSize=1024;bins=new Uint8Array(analyser.fftSize)
  ctx.createMediaStreamSource(stream).connect(analyser)
  stream.getAudioTracks()[0].onended=stopMic
  mic.querySelector('span').textContent='关闭麦克风';mic.setAttribute('aria-pressed',true)
  listen.textContent='聆听中 · 轻声哼唱或拍手，观察光线变化。'
  if(paused)setPause(false)
 }catch{
  if(n!==micTicket)return
  stopMic();listen.textContent='麦克风不可用，按住画面也能触发回声。'
 }finally{mic.disabled=false}
}
function strike(x,y){
 if(!window.AudioContext)return
 const ctx=context(),f=[131,147,165,196,220,262][Math.min(5,Math.floor(x*6))]
 for(let i=0;i<4;i++){
  const osc=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  const start=ctx.currentTime+i*.19
  osc.frequency.value=f*(i===1?1.5:i===3?2:1)
  gain.gain.setValueAtTime(.0001,start)
  gain.gain.exponentialRampToValueAtTime(.105*(1-.16*i)*(1.3-y*.7),start+.028)
  gain.gain.exponentialRampToValueAtTime(.0001,start+2.45)
  pan.pan.value=(x-.5)*(i%2?-1:1)
  osc.connect(gain).connect(pan).connect(ctx.destination);osc.start(start);osc.stop(start+2.5)
 }
}
function pressWall(){
 held=true;press=1
 if(paused)setPause(false)
 strike(...position)
}
portal.onpointermove=e=>{if(!e.target.closest('button,input'))position=pointer(portal,e)}
portal.onpointerdown=e=>{
 if(e.target.closest('button,.instruments,.echoBtns')||e.button!==0)return
 portal.setPointerCapture(e.pointerId);position=pointer(portal,e);pressWall()
}
portal.onpointerup=portal.onlostpointercapture=portal.onpointercancel=()=>held=false
portal.onkeydown=e=>{
 if(e.code==='Space'&&e.target===portal){e.preventDefault();if(!e.repeat)pressWall()}
}
portal.onkeyup=e=>{if(e.code==='Space')held=false}
function setPause(value){
 paused=value;icon($('#pause'),paused?'play':'pause',paused?'继续光廊':'暂停光廊')
 if(paused){held=false;stopMic();if(auto)setTour(false)}
}
setPause(paused)
$('#pause').onclick=()=>setPause(!paused)
function fullLabel(){
 const on=document.fullscreenElement||portal.classList.contains('expanded')
 icon($('#expand'),on?'shrink':'full',on?'退出全屏':'沉浸全屏')
 requestAnimationFrame(resize)
}
document.addEventListener('fullscreenchange',fullLabel)
$('#expand').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(portal.classList.contains('expanded')){portal.classList.remove('expanded');fullLabel();return}
 try{await portal.requestFullscreen()}catch{portal.classList.add('expanded');fullLabel()}
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(header.classList.contains('open'))menu(false)
  if(portal.classList.contains('expanded')){portal.classList.remove('expanded');fullLabel()}
 }
 if(viewer.open&&e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key))openView(mode,current+(e.key==='ArrowLeft'?-1:1))
})
const slider=$('.clock input'),stops=all('.route button')
function showTime(){
 slider.value=Math.floor(time);slider.style.setProperty('--pos',time/2.4+'%')
 $('#timer').textContent=timecode(time)+' / 04:00'
 stops.forEach((el,i)=>el.classList.toggle('active',Math.min(3,Math.floor(time/60))===i))
}
function seek(n){
 time=n;travel=time*.95
 if(paused)setPause(false)
 if(auto&&music.readyState)music.currentTime=n%120
 showTime();paintWall()
}
slider.oninput=()=>seek(+slider.value)
stops.forEach(b=>b.onclick=()=>{seek(Number(b.dataset.time));press=1})
function setTour(value){
 if(value===auto)return
 auto=value
 journey.classList.toggle('active',auto)
 journey.querySelector('span').textContent=auto?'暂停漫游':time>0&&time<240?'继续漫游':'四分钟漫游'
 icon(journey.querySelector('i'),auto?'pause':'play')
 if(auto){
  preMusic=!music.paused
  if(time>=240)time=0
  setPause(false)
  music.currentTime=time%120;playMusic(true)
 }else if(!preMusic)playMusic(false)
}
journey.onclick=()=>setTour(!auto)
showTime()
function paintWall(){
 const c=wall.getContext('2d'),w=wall.width,h=wall.height
 if(!w||!h)return
 const stage=Math.min(3,Math.floor(time/60))
 const amount=clamp(level+press*.84)
 c.save();c.translate(w/2,h/2)
 const turn=[-.012,.032,-.054,.016][stage]
 c.rotate(turn+.014*Math.sin(elapsed*.31))
 const scale=1.14+amount*.082+.09*stage
 c.scale(scale,scale);c.translate(-w/2,-h/2)
 S.corridor(c,w,h,elapsed,amount,view[0],view[1],travel,0)
 c.restore()
}
const observe=new IntersectionObserver(entries=>{
 for(const e of entries){
  const id=e.target.id
  if(e.isIntersecting&&(id!=='echo'||e.intersectionRatio>=.2))active.add(id)
  else{
   active.delete(id)
   if(id==='echo'){stopMic();setTour(false);held=false}
  }
 }
 syncVideos()
},{threshold:[0,.2]})
pages.forEach(p=>observe.observe(p))
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopMic();setTour(false);held=false}
 syncVideos()
})
window.addEventListener('pagehide',stopMic)
window.addEventListener('resize',resize)
reduce.addEventListener('change',()=>{setPause(reduce.matches);syncVideos()})
resize()
let last=0,rockTime=0
function animate(ms){
 requestAnimationFrame(animate)
 if(document.hidden||viewer.open||ms-last<32)return
 const dt=Math.min((ms-last)/1000,.1);last=ms
 let loudness=music.paused?0:(amplitude[Math.floor(music.currentTime*20)]||0)/365
 if(analyser){
  analyser.getByteTimeDomainData(bins)
  let rms=0
  for(const n of bins)rms+=(n-128)**2
  loudness=Math.max(loudness,clamp(Math.sqrt(rms/bins.length)/13))
 }
 level+=(loudness-level)*.28
 if(active.has('home'))atmosphere(reduce.matches?0:ms/1000)
 if(active.has('strata')&&!whole){
  if(!lock&&!reduce.matches&&ms-lastInput>2600)target=[.5+.27*Math.sin(ms*.00049),.5+.21*Math.sin(ms*.00076)]
  spot=spot.map((x,i)=>x+(target[i]-x)*.15)
  if(ms-rockTime>45){drawRock();rockTime=ms}
 }
 if(active.has('echo')&&!paused){
  if(auto){
   time=Math.min(240,time+dt);showTime()
   if(time>=240)setTour(false)
  }
  elapsed+=dt
  const gain=[.51,1.15,1.81,-.62][Math.min(3,Math.floor(time/60))]
  travel+=dt*gain*(1+level*2.35+press*2.95)
  press=held?.86+.14*Math.sin(elapsed*7):Math.max(0,press-dt*.58)
  view=view.map((x,i)=>x+(position[i]-x)*.09)
  paintWall()
 }
}
requestAnimationFrame(animate)

