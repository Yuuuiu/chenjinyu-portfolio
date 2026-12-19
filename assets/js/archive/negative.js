(()=>{
'use strict';
let t0=0;const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const home=$('#home'), leader=$('#leader'), menu=$('#drawers'), links=all('#chapterList a'),proof=$('#proof');
function skip(){if(!leader.hidden){leader.hidden=true;t0=performance.now()-510}}
leader.onclick=skip;leader.onanimationend=e=>{if(e.target===leader)skip()};
$('#replay').onclick=()=>{leader.hidden=false;leader.focus({preventScroll:true})};
addEventListener('keydown',e=>{if(!leader.hidden&&['Escape','Tab'].includes(e.key))skip()});
addEventListener('wheel',skip,{passive:true});addEventListener('touchmove',skip,{passive:true});
$('#indexKey').onclick=()=>{menu.showModal();preview(links.findIndex(a=>a.classList.contains('here')))};
$('#shut').onclick=()=>menu.close();
menu.onclick=e=>{if(e.clientX>menu.offsetWidth||e.target.closest('a'))menu.close()};
const pics=['works/portrait-echo-bw.png','posters/ai_xiuzhang.jpg','posters/itd_shange_v2.jpg','posters/film_hucheng.jpg','gallery/ip_jiangcang_v2.jpg','film-notes/xiuzhang-44.jpg','film-notes/yangyangtang-53.jpg','posters/itd_xinmai.jpg','works/portrait-echo-bw.png'];
function preview(i){proof.src=(!pics[i] || pics[i]===pics[0])?photo.src:'images/'+pics[i];if(!reduced)proof.animate([{opacity:.2,transform:'perspective(760px) rotateY(-31deg) translateX(6%) scale(.84)'},{opacity:1,transform:'none'}],{duration:510,easing:'cubic-bezier(.2,.7,.1,1)'})}
links.forEach((a,i)=>{
 a.onpointerenter=a.onfocus=()=>preview(i);
 const r=document.createElement('a');r.href=a.hash;r.innerHTML='<span>'+a.textContent+'</span>';r.setAttribute('aria-label',a.textContent);$('#ruler').appendChild(r);
});
const rail=all('#ruler a'),chapters=links.map(a=>$(a.hash)),poem=$('#directions'),lines=all('#directions a');
let current=-1,chosen=0,hero=true,reading=false,hoverLine=-1;
function move(){
 const h=innerHeight;let i=chapters.reduce((n,s,i)=>s.getBoundingClientRect().top<h*.33?i:n,0);
 if(i!==current){current=i;[rail,links].forEach(items=>items.forEach((a,k)=>a.classList.toggle('here',k===i)))}
 const r=poem.getBoundingClientRect();$('#mast').classList.toggle('paper',r.bottom<=42);home.classList.toggle('under-mast',r.top<158);hero=r.top>0;reading=r.top<h&&r.bottom>0;
 if(reading){chosen=hoverLine>=0?hoverLine:Math.min(2,Math.max(0,Math.floor((h*.5-r.top)*3/r.height)));lines.forEach((a,k)=>a.classList.toggle('lit',k===chosen))}
}
lines.forEach((a,i)=>{a.onpointerenter=a.onfocus=()=>{hoverLine=i;move()};a.onpointerleave=a.onblur=()=>{hoverLine=-1;move()}});
addEventListener('scroll',move,{passive:true});move();
const ink=$('#ink'),focusKey=$('#focusKey'),exposure=$('#exposure');
let raw=false,draw=!reduced;
focusKey.onclick=()=>{raw=!raw;home.classList.toggle('raw',raw);
 if(raw && !exposure.querySelector('.source-photo')) {
   const full=new Image();
   full.alt=''; full.className='source-photo';full.hidden=true;
   full.onload=()=>{full.hidden=false;};
   full.src='images/works/portrait-echo-bw.png';
   exposure.appendChild(full);
 }focusKey.textContent=raw?'返回粒子　－':'查看原照　＋';focusKey.setAttribute('aria-pressed',raw)};
ink.onclick=()=>{draw=!draw;ink.innerHTML='<span></span>画笔'+(draw?'开':'关');ink.setAttribute('aria-pressed',draw);trail=[];paint(performance.now())};
let W,H,F,D,PX,PY,ratio,rx=0,ry=0,cloud;
const dots=$('#dots'),tide=$('#tide'),brush=$('#brush'),rings=$('#rings'),photo=$('#exposure img');
const lightMode=matchMedia('(max-width:700px), (pointer:coarse)').matches;
let staticFace=false;
function fit(c,w,h,d=1){c.width=Math.round(w*d);c.height=Math.round(h*d);const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return g}
function field(){
 const n=F<600?660:900,m=Math.round(n*1402/1122),tmp=document.createElement('canvas'),g=fit(tmp,n,m);
 g.drawImage(photo,0,0,n,m);const data=g.getImageData(0,0,n,m).data;
 cloud=document.createElement('canvas');const c=fit(cloud,n,m,1.7);let seed=442;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const step=n/277;
 c.fillStyle='#f6faff';
 for(let y=0;y<m;y+=step*.91)for(let x=0;x<n;x+=step){
 const l=Math.max(0,(data[(Math.floor(y)*n+Math.floor(x))*4]-13)/242);
 if(l<.014||rand()>Math.min(.99,l*5+.13))continue;
 const t=Math.pow(l,.64),smear=Math.pow(Math.max(0,Math.abs(x/n-.5)-.14)*5,2);
 const u=x+Math.sin(y/19+x/57)*1.8+(rand()-.5)*(.92+smear*13),v=y+Math.cos(x/31+y/63)*2.3+(rand()-.5)*(.9+smear*8);
 c.globalAlpha=Math.min(1,(.17+1.12*t)*(.75+rand()*.55));
 c.beginPath();c.arc(u,v,step*(.115+.324*t)*(.85+rand()*.3),0,7);c.fill();
 }
 exposure.classList.add('ready');t0=performance.now();
}
let a,b,c,d,trail=[],mx=-900,my=-900,last=-1e4,active=false,pressed=false,gridX=.5,gridY=.5;
function resize(){
 W=home.clientWidth;H=home.clientHeight;F=exposure.clientWidth;D=exposure.clientHeight;const q=exposure.getBoundingClientRect();PX=q.left;PY=q.top-home.getBoundingClientRect().top;
 ratio=Math.min(devicePixelRatio,lightMode?1.45:1.65);
 a=fit(dots,F,D,ratio);b=fit(tide,W,H,ratio);c=fit(brush,W,H,ratio);d=fit(rings,poem.clientWidth,poem.clientHeight,ratio);
 staticFace=false;move();if(photo.complete&&photo.naturalWidth&&!cloud)field();frame(performance.now(),true)
}
photo.addEventListener('load',resize,{once:true});
let resizeId;addEventListener('resize',()=>{clearTimeout(resizeId);resizeId=setTimeout(resize,140)});
home.addEventListener('pointermove',e=>{
 const n=performance.now(),x=e.clientX,y=e.clientY-home.getBoundingClientRect().top;
 active=!e.target.closest('a,button')&&!reduced;
 mx=x;my=y;last=n;
 if(active&&draw&&e.pointerType!=='touch'){
 const p=trail[trail.length-1];
 if(p&&Math.hypot(x-p.x,y-p.y)<2)return;
 trail.push({x,y,n,down:pressed,start:!p||n-p.n>115||Math.hypot(x-p.x,y-p.y)>190});if(trail.length>150)trail.shift();
 }
});
home.onpointerdown=e=>{pressed=!e.target.closest('button,a')};
addEventListener('pointerup',()=>pressed=false);home.onpointerleave=()=>{active=false;pressed=false};
poem.onpointermove=e=>{gridX=e.clientX/W;gridY=(e.clientY-poem.getBoundingClientRect().top)/poem.clientHeight};
function paint(n){
 c.clearRect(0,0,W,H);
 trail=trail.filter(p=>n-p.n<(p.down?2300:680));
 c.lineCap='round';c.lineJoin='round';
 for(let i=1;i<trail.length;i++){
 const p=trail[i-1],q=trail[i];if(q.start)continue;
 const opacity=1-(n-q.n)/(q.down?2300:680);
 const width=(q.down?31:9)*Math.min(1,i/6)*opacity;
 c.strokeStyle='rgba(182,211,255,'+(.86*opacity)+')';c.lineWidth=Math.max(.2,width);
 c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();
 }
}
function face(n,t){
 if(!cloud||raw)return;
 const p=active?Math.max(0,Math.min(1,(last+1450-n)/650)):0,u=mx-PX,v=my-PY;
 const enter=reduced?0:Math.max(0,1-(n-t0)/1100)**3;
 if(!p&&enter<=.002&&staticFace)return;
 staticFace=!p&&enter<=.002;
 a.clearRect(0,0,F,D);
 if(enter>.002){
 const strips=lightMode?64:108;
 for(let i=0;i<strips;i++){let width=cloud.width/strips,offset=Math.sin(i*73)*enter*F*.41;
 a.drawImage(cloud,i*width,0,width,cloud.height,i*F/strips,offset,F/strips+.5,D)}
 }else a.drawImage(cloud,0,0,F,D);
 if(p&&u>-80&&u<F+80){
 const r=(pressed?175:112)*p;
 const mask=a.createRadialGradient(u,v,0,u,v,r);mask.addColorStop(0,'#000');mask.addColorStop(.53,'#000d');mask.addColorStop(1,'#0000');
 a.globalCompositeOperation='destination-out';a.fillStyle=mask;a.fillRect(u-r,v-r,2*r,2*r);a.globalCompositeOperation='source-over';
 a.fillStyle='#fff';
 for(let i=0;i<420;i++){const ang=i*21.97+.23*t,s=r*(.58+.64*Math.sin(i*.74+t*.88)**2);a.globalAlpha=.34+.28*Math.cos(i+t);a.fillRect(u+Math.sin(ang)*s,v+Math.cos(ang)*s,i%3+.4,1.6)}
 a.globalAlpha=1;
 }
}

// A single strip arrives, its registration edges disappear as the image settles.
function splice(n){
 if(raw||reduced||!cloud)return;
 const age=n-t0-1420;
 if(age<0)return;
 const cycle=Math.floor(age/2980),u=(age%2980)/1590;
 if(u>=1)return;
 const vertical=cycle%2===1, span=vertical?F:D, long=vertical?D:F;
 const at=[.34,.57,.47,.38,.25,.66,.55,.48][cycle%8]*span;
 const thick=span*(cycle%3===1?.069:.041);
 const dir=vertical?-1:(cycle%4===0?1:-1);
 const t=1-Math.pow(1-u,4),offset=dir*long*(1-t)*.82;
 const strength=Math.min(1,u*7,(1-u)*4);
 a.save();
 if(vertical){a.beginPath();a.rect(at,0,thick,D);a.clip()}
 else{a.beginPath();a.rect(0,at,F,thick);a.clip()}
 a.globalAlpha=strength*.84;a.fillStyle='#060710';a.fillRect(0,0,F,D);
 a.globalAlpha=strength;
 a.drawImage(cloud,vertical?0:offset,vertical?offset:0,F,D);
 a.globalCompositeOperation='source-atop';
 a.globalAlpha=strength*.75;a.fillStyle='#345dff';a.fillRect(0,0,F,D);
 a.globalCompositeOperation='source-over';
 a.globalAlpha=strength*.48;a.fillStyle='#7aeaff';
 if(vertical)a.fillRect(at,0,1,D);else a.fillRect(0,at,F,1);
 a.restore();
 staticFace=false;
}
function waves(t){
 if(raw)return;
 b.clearRect(0,0,W,H);
 const sm=W<=700||W/H<.8;
 const cx=sm?W*.56:W*.68,cy=sm?H*.32:H*.46;
 b.font='10px monospace';
 for(let k=0;k<36;k++){
 const x=W*((k*.618033)%1);if((!sm&&x<W*.415)||Math.abs(x-cx)<F*.22)continue;
 for(let l=0;l<14;l++){
 const y=((t*23+k*187+l*13)%(H+285))-145;
 b.fillStyle='rgba(213,227,250,'+(.36*Math.pow(l/14,2)*(k%4===1?1:.5))+')';
 b.fillText('01+· .⟋×'[Math.floor(k*23+l*7+t)%8],x,y)
 }}
 b.strokeStyle='#eff5ff';b.lineWidth=.7;
 for(let line=0;line<35;line++){
 b.beginPath();b.globalAlpha=(line%7===1?.58:.25)*Math.sin((line+1)/36*Math.PI);
 const samples=lightMode?108:205;
 for(let i=0;i<=samples;i++){
 const x=W*((sm?-.2:.21)+i/samples*(sm?1.24:.84)),q=(x-cx)/F;
 const e=Math.sin(t*.48+q*19+line*.084),f=Math.cos(q*34-t*.26+line*.112);
 const y=(sm?.5:.765)*H+line*H*.006+F*(.051*e+.026*f+.009*Math.cos(78*q+t+line*.21)+.005*Math.cos(139*q-t)+.016*Math.sin(8*q+t)+.055*Math.exp(-q*q*25));
 if(!i)b.moveTo(x,y);else b.lineTo(x,y)
 }b.stroke()
 }
 b.globalAlpha=1;
 const marks=sm?[.12,.89]:[.445,.895];
 for(const x of marks){b.strokeStyle='#fffa';b.beginPath();b.moveTo(x*W-7,cy);b.lineTo(x*W+7,cy);b.moveTo(x*W,cy-7);b.lineTo(x*W,cy+7);b.stroke()}
}
let gx=.5,gy=.5;
function screen(t){
 const h=poem.clientHeight;gx+=(gridX-gx)*.11;gy+=(gridY-gy)*.11;
 const R=Math.min(W*.29,h*.35),step=R/18,X=W*gx,Y=h*gy;
 d.clearRect(0,0,W,h);d.lineWidth=1.6;
 for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
 const r=Math.hypot(i,j)/18,w=Math.sin(i*.34+t*1.22)*Math.cos(j*.26-t*.7);
 if(r>1+.16*w)continue;
 d.globalAlpha=Math.min(.9,(1+.16*w-r)*2.1);d.strokeStyle=w>.84?'#788bfe':w>.02?'#e2e2e4':'#a1a1a3';d.beginPath();d.arc(X+i*step,Y+j*step,step*(.21+.14*w),0,7);d.stroke()
 }
 d.globalAlpha=1
}
let prev=0;
function frame(n,force){
 if(!force&&n-prev<31)return;
 prev=n;const t=reduced?0:n/1000;
 if(hero){face(n,t);if(!force)splice(n);waves(t);if(trail.length)paint(n)}
 if(reading||(force&&reduced)){
  screen(t);
  const edge=$('#blueEdge');
  let path='M0 60';
  for(let i=0;i<=80;i++){
    const y=31+9*Math.sin(i*.31+t)+3*Math.cos(i*.92-t*1.7)+3*Math.sin(i*2.4+t*.62);
    path+='L'+i*15+' '+y.toFixed(1);
  }
  edge.setAttribute('d',path+'V90H0Z')
 }
}
function tick(n){
 if(!document.hidden&&!menu.open&&!$('#reel31Dialog').open&&$('#playerModal').getAttribute('aria-hidden')!=='false'&&(hero||reading))frame(n,false);
 requestAnimationFrame(tick)
}
if(!reduced&&matchMedia('(pointer:fine)').matches){
 all('.work-card .cover').forEach(el=>{
  el.addEventListener('pointermove',e=>{
   const rect=el.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   const vars={tiltX:((x-.5)*6)+'deg',tiltY:((.5-y)*6)+'deg',trackX:((x-.5)*rect.width*.45)+'px',trackY:((y-.5)*rect.height*.45)+'px',hotX:x*100+'%',hotY:y*100+'%'};
   for(const k in vars)el.style.setProperty('--'+k,vars[k])
  });
  el.addEventListener('pointerleave',()=>['tiltX','tiltY','hotX','hotY','trackX','trackY'].forEach(k=>el.style.removeProperty('--'+k)))
 })
}
resize();if(!reduced)requestAnimationFrame(tick);
})();
