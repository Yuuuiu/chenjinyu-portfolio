const mediaBase=location.protocol==='file:'?'':'https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/exhibit-33ddc8d918/lotus04/';
const $=s=>document.querySelector(s),sc=$('#scene'),spots=$('#spots'),inside=$('#inside'),dlg=$('dialog'),task=$('#task'),mobile=()=>matchMedia('(max-width:700px)').matches;
const halls=[
 [6,'序厅','启程',90,'沿脚边的卵石带走到崖壁前。天光落进佛龛，石头上的颗粒也亮了起来。',[[38,'天光下的佛龛',82,32,'先看崖面的粗糙和佛龛里柔和的光，再回头看入口的卵石。'],[39,'入口地图',26,23,'从地图上找到敦煌，顺着这条路线走进洞窟。']]],
 [42,'寻源厅','一线入窟',170,'圆拱把视线收在洞口。抬头看，飞天的衣带化成了天花上的纱幕。',[[43,'抬头看纱带',48,23,'纱带沿着飞天衣带的弧线转弯，把视线从拱门带向右侧的崖壁。'],[44,'沿崖壁走',79,37,'在展陈设想里，观众选中屏幕上的洞口，崖体模型的对应位置随之点亮。']]],
 [47,'艺术厅','壁上万象',220,'先在壁画上找一道衣褶，再到展柜前看同样的转折。画上是一根线，到了彩塑上，就成了阴影。',[[48,'近看壁画',73,29,'沿着人物的肩头向下看，曲线让薄薄的衣料有了重量。'],[49,'走近彩塑',42,40,'展柜上方的光斜落下来，衣褶的凹凸就显了出来。']]],
 [52,'莲华厅','云起见莲',280,'四个光点代表四处感应区。依次点亮，让脚下的光汇入花心。',[]],
 [63,'数字遗产厅','重现石窟',190,'光点勾出轮廓，设色让眉眼显现。滑动分界线，观察一尊造像从数据到图像的过程。',[[64,'滑动对照',38,30,'沿分界线对照点云与设色展示，感受两种表现方式。']]],
 [68,'共创厅','续写长卷',150,'长卷在这里留了一块空白。用手指或鼠标画一笔，让花瓣沿着花心展开。',[[69,'画一瓣花',53,33,'']]]
];
const pad=n=>String(n).padStart(2,'0'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
let idx=-1,lit=new Set(),stamps=[],last=null;
function petals(path,color,n=12){return Array.from({length:n},(_,k)=>'<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width=".85" transform="rotate('+k*360/n+' 22 22)"/>').join('')}
$('.seal svg').innerHTML=petals('M22 22 Q14 15 22 2 Q30 15 22 22','#ffe1aa');
$('.rail').innerHTML=halls.map(([id,n],i)=>'<button aria-label="'+n+'"><img alt="" src="'+mediaBase+id+'s.webp"><i>'+pad(i)+'</i>'+n+'</button>').join('');
[...$('.rail').children].forEach((btn,i)=>btn.onclick=()=>go(i));
function dialog(title,html){
 if(!dlg.open)last=document.activeElement;
 $('.top span').textContent=title;inside.innerHTML=html;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function exit(){dlg.close()}
$('#close').onclick=exit;dlg.onclose=()=>{inside.replaceChildren();if(last?.isConnected)last.focus({preventScroll:true})};
dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)exit()};
function film(){dialog('云起见莲　/　03′00″','<video autoplay controls playsinline src="'+mediaBase+'walk.mp4"></video>')}
$('#movie').onclick=film;
function map(){
 let coords=[[34,70],[26,50],[26,22],[55,42],[81,25],[82,59]];
 dialog('序厅与五个展厅　/　点击选厅','<div class="map"><img alt="展厅路线图" src="'+mediaBase+'28.webp">'+halls.map((h,i)=>'<button style="left:'+coords[i][0]+'%;top:'+coords[i][1]+'%">'+h[1]+'</button>').join('')+'</div><p>《云起见莲》敦煌文化数字艺术展　·　陈锦育　/　大四策展设计课程<br>空间与交互为概念模拟，整体展陈面积估算约 1,100 ㎡。莲华厅另有 9 × 9 × 6 米的局部演示方案。</p><div class="actions"><button id="layers">空间分解</button><button id="boards">双页展板</button><button id="demo">悬莲装置</button></div>');
 document.querySelectorAll('.map button').forEach((b,i)=>b.onclick=()=>{exit();go(i)});
 $('#layers').onclick=()=>detail(31,'空间分解','曲墙分开六个空间，悬莲在中心。透过纱幕还能看见前一个展厅。');
 $('#boards').onclick=()=>board(1);
 $('#demo').onclick=()=>detail(60,'悬莲装置 · 局部演示','在边长 9 米、净高 6 米的演示空间里，地面光环直径 6 米，悬莲直径 3.6 米，最低处距地 2.8 米。');
}
$('#plan').onclick=map;
function board(n){
 dialog('云起见莲　/　展板 0'+n,'<img src="'+(mediaBase?'https://chenjinyu-portfolio.oss-cn-shanghai.aliyuncs.com/edition04/exhibit-33ddc8d918/':'../')+'assets/shelf04/lotusboard/'+n+'.webp" alt="展板"><div class="actions"><button id="zoom">放大阅读</button><button id="switch">第 '+(3-n)+' 张 →</button></div>');
 $('#switch').onclick=()=>board(3-n);
 $('#zoom').onclick=()=>{const i=$('#inside img');i.style.maxHeight=i.style.maxHeight?'':'none';i.style.width=i.style.width?'':'max(100%,880px)';$('#zoom').textContent=i.style.width?'适合窗口':'放大阅读'};
}
function detail(id,title,desc){dialog(title,'<img src="'+mediaBase+id+'.webp" alt="'+title+'"><p>'+desc+'</p>')}
function scan(){
 dialog('数字遗产厅　/　点云与设色','<div class="scan"><img alt="彩色复原展示" src="'+mediaBase+'65.webp"><img alt="点云" src="'+mediaBase+'64.webp"><i></i></div><input aria-label="点云层占比" type="range" min="0" max="100" value="50"><p>向左拖动，展开设色展示。向右拖动，观察光点的疏密。两幅图为展厅概念稿。</p>');
 $('#inside input').oninput=e=>{let n=e.target.value;$('.scan img+img').style.clipPath='inset(0 '+(100-n)+'% 0 0)';$('.scan i').style.left=n+'%'}
}
function draw(){
 dialog('共创厅　/　画一瓣花','<canvas id="ink" width="640" height="640" aria-label="绘制一笔，或使用示范莲瓣"></canvas><div class="actions"><button id="sample">示范莲瓣</button><button id="color">换色</button><button id="add">添进长卷　↗</button></div><p>从中心向外画一笔，十二瓣会同时展开。重新落笔即可重画。</p>');
 const c=$('#ink'),ctx=c.getContext('2d'),colors=['#ffe09d','#8df0e3','#ffaea2'];let points=[],color=0,drag=false;
 function render(){
  ctx.clearRect(0,0,640,640);ctx.save();ctx.translate(320,320);ctx.strokeStyle=colors[color];ctx.lineWidth=3;ctx.lineCap='round';
  for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();if(points.length){points.forEach(([x,y])=>ctx.lineTo(x,y))}else{ctx.globalAlpha=.35;ctx.moveTo(0,0);ctx.quadraticCurveTo(-110,-120,0,-284);ctx.quadraticCurveTo(110,-120,0,0)}ctx.stroke()}ctx.restore()
 }
 function point(e){let r=c.getBoundingClientRect();points.push([(e.clientX-r.x)/r.width*640-320,(e.clientY-r.y)/r.height*640-320]);render()}
 c.onpointerdown=e=>{drag=true;c.setPointerCapture(e.pointerId);points=[];point(e)};
 c.onpointermove=e=>{if(drag)point(e)};c.onlostpointercapture=()=>drag=false;
 $('#color').onclick=()=>{color=(color+1)%3;render()};
 $('#sample').onclick=()=>{points=Array.from({length:101},(_,i)=>[51*Math.sin(i*Math.PI/50),-278*Math.sin(i*Math.PI/100)]);render()};
 $('#add').onclick=()=>{
  if(points.length<2)$('#sample').click();
  const path='M'+points.map(([x,y])=>(22+x/16).toFixed(2)+' '+(22+y/16).toFixed(2)).join('L');
  stamps.push(petals(path,colors[color]));if(stamps.length>4)stamps.shift();wall();exit()
 };render()
}
function wall(){
 $('#stamps').innerHTML=idx===5?stamps.map((s,i)=>'<svg style="left:'+[36,67,18,83][i]+'%;top:'+[33,37,28,26][i]+'%" viewBox="0 0 44 44">'+s+'</svg>').join(''):'';
 if(idx===5)$('#task span').textContent=stamps.length?'已入画 '+stamps.length+' 朵':'';
}
function spot(x,y,label,fn,cls=''){
 const b=document.createElement('button');b.className=cls;b.style.left=x+'%';b.style.top=y+'%';b.innerHTML=label;b.onclick=fn;spots.append(b);return b
}
function glow(){
 sc.style.filter=idx===3?'brightness('+(0.42+lit.size*.185)+') saturate('+(0.7+lit.size*.12)+')':'';
 if(idx!==3)return;
 [...spots.querySelectorAll('button')].forEach((b,j)=>b.setAttribute('aria-pressed',String(lit.has(j))));
 $('#task span').textContent=(lit.size===4?'悬莲合亮　':'')+lit.size+' / 4';
}
function pulse(b,j){
 if(lit.has(j))lit.delete(j);else lit.add(j);glow();
 if(reduced.matches||!lit.has(j))return;
 let x=b.offsetLeft,y=b.offsetTop,dx=spots.clientWidth/2-x,dy=spots.clientHeight*(mobile()?.235:.36)-y;
 for(let k=0;k<28;k++){
  const dot=document.createElement('i');dot.style.cssText='position:absolute;width:4px;height:4px;border-radius:50%;background:#fff4c5;box-shadow:0 0 13px 3px #ffb33f;opacity:0;left:'+x+'px;top:'+y+'px';spots.append(dot);
  dot.animate(Array.from({length:22},(_,a)=>{let t=a/21;return{transform:'translate('+(dx*t+Math.sin(t*10+k*.08)*45*Math.sin(t*Math.PI))+'px,'+(dy*t+6*Math.cos(t*8+k))+'px)',opacity:Math.sin(Math.PI*t)}}),{duration:1250,delay:k*18}).onfinish=()=>dot.remove()
 }
}
function go(i){
 idx=i;const [image,name,title,area,copy,items]=halls[i];lit.clear();spots.replaceChildren();task.replaceChildren();
 sc.src=mediaBase+image+'.webp';sc.alt=name+' · 空间概念图';
 if(!reduced.matches)sc.animate([{opacity:.28,transform:'scale(1.045)'},{opacity:1,transform:'none'}],{duration:890,easing:'ease-out'});
 $('#chapter').textContent='云起见莲　/　'+pad(i)+' '+name+'　·　约 '+area+' ㎡';
 $('h1').textContent=title;$('.copy p').textContent=copy;
 [...$('.rail').children].forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));
 $('#next').textContent=i===5?'回到序厅　↺':'下一厅　'+halls[i+1][1]+'　→';
 if(i===3){
  task.innerHTML='<span aria-live="polite"></span><button>重置光环　↺</button>';$('#task button').onclick=()=>{lit.clear();glow()};
  [[28,51],[43,58],[57,58],[72,51]].forEach(([x,y],j)=>{let b=spot(x,mobile()?y*.76:y,'<b>'+pad(j+1)+'</b>',()=>pulse(b,j),'sensor');b.setAttribute('aria-label','感应区 '+(j+1))})
 }else{
  if(i===5){task.innerHTML='<span aria-live="polite"></span><button>清空长卷</button>';$('#task button').onclick=()=>{stamps=[];wall()}}
  items.forEach(([id,label,x,y,desc])=>spot(mobile()?Math.min(74,Math.max(26,x)):x,y,'<b>+</b>'+label,()=>i===4?scan():i===5?draw():detail(id,label,desc)));
 }
 glow();wall();
 try{history.replaceState(null,'','#room'+i)}catch{}
}
$('#next').onclick=()=>go((idx+1)%6);
document.onkeydown=e=>{if(dlg.open)return;if(e.key==='ArrowRight')go((idx+1)%6);if(e.key==='ArrowLeft')go((idx+5)%6)};
const watch=location.hash==='#film';go(Number(location.hash.match(/^#room([0-5])$/)?.[1]||0));if(watch)film();
matchMedia('(max-width:700px)').addEventListener('change',()=>go(idx));
