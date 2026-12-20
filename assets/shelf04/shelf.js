(()=>{
const pages={"ironfire_storyboard": [1.4142, 1.4142, 1.4142, 1.4142], "ironfire_ai_tools": [0.7727, 0.7727, 0.7727, 0.7727], "daozang_worldbuilding": [0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071], "xiuzang_pv_storyboard": [0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078, 0.7078], "xiuzang_script": [0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071], "qiehuang_script": [0.7071, 0.7071, 0.7071], "zaoba_script": [0.7071, 0.7071, 0.7071], "douyin_operations_report": [0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071], "shiyun_business_plan": [0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071], "dunhuang_project_plan": [0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071, 0.7071], "yumeng_studio_ip_plan": [1.7777, 1.7777, 1.7777, 1.7777, 1.7777, 1.7777, 1.7777, 1.7777, 1.7777, 1.7777], "yumeng_jinxi_storyboard": [0.7067], "wdboard": [0.45, 0.45], "wdbox": [1.4141, 1.4141], "lotusboard": [0.7071, 0.7071], "wdcards": [0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647, 0.7647]},folder=window.mediaExhibit+'assets/shelf04/',D=document,$=s=>D.querySelector(s);
const ui=D.createElement('dialog');ui.id='shelfView';ui.setAttribute('aria-label','站内阅读器');
ui.innerHTML='<header><strong></strong><button aria-label="关闭阅读器" autofocus>×</button></header><div class="sv-body" tabindex="0"><img alt=""><article hidden></article></div><div class="sv-bar"><button aria-label="上一页">←</button><label><input type="number" min="1" inputmode="numeric" aria-label="页码"> / <span></span></label><button aria-label="下一页">→</button><button aria-label="缩小">−</button><button aria-label="适合页宽">100%</button><button aria-label="放大">＋</button><button hidden>纯文字</button></div>';
D.body.append(ui);
const [close,prev,next,less,fit,plus,mode]=ui.querySelectorAll('button'),pane=ui.querySelector('.sv-body'),pic=pane.querySelector('img'),paper=pane.querySelector('article'),input=ui.querySelector('input'),head=ui.querySelector('strong');
let paths,from,num=1,zoom=1,word=false,doc='',txt=null,firstTouch;
const books={};window.shelfText=(id,t)=>{books[id]=t;if(doc===id&&ui.open){txt=t;mode.hidden=!t.some(s=>s.length>4)}};
const scale=x=>{
 zoom=Math.min(4,Math.max(.6,Math.round(x*100)/100));
 pic.style.cursor=zoom>1?'zoom-out':'zoom-in';pic.style.width=Math.round(Math.min(pane.clientWidth-18,1120)*zoom)+'px';
 paper.style.fontSize=18*zoom+'px';fit.textContent=Math.round(100*zoom)+'%';
 less.disabled=zoom<=.6;plus.disabled=zoom>=4;
};
function paint(n){
 num=Math.max(1,Math.min(paths.length,Math.round(n)||1));input.value=num;
 const name=head.textContent+' · 第 '+num+' 页';
 pic.alt=name;pic.hidden=word;paper.hidden=!word;mode.textContent=word?'原版':'纯文字';
 if(word){
  paper.replaceChildren();
  for(const line of (txt[num-1]||'本页为图像，请切回原版查看。').split('\n')){
   const title=/^#+\s*/.test(line),row=D.createElement(title?'h3':'div');
   if(doc==='daozang_worldbuilding'&&/^(基本信息|外貌特征|人物关系|性格特征|人物小传|角色定位|核心能力|人物弧光)$/.test(line))row.className='sv-sub';
   row.textContent=line.replace(/^#+\s*/,'');paper.append(row)
  }
 }
 else{pic.src=paths[num-1];pic.style.aspectRatio=pages[doc]?.[num-1]||'auto'}
 prev.disabled=num===1;next.disabled=num===paths.length;
 scale(zoom);pane.scrollTo(0,0)
}
function open(file,title,el,p=1){
 from=el;doc=Array.isArray(file)?'':file;paths=doc?pages[doc].map((_,i)=>folder+doc+'/'+(i+1)+'.webp'):file;
 head.textContent=title;input.max=paths.length;ui.querySelector('label span').textContent=paths.length;
 txt=books[doc];mode.hidden=!txt;word=false;zoom=1;
 ui.showModal();D.documentElement.classList.add('shelf-open');paint(p);
 if(!txt&&["daozang_worldbuilding", "xiuzang_script", "dunhuang_project_plan", "shiyun_business_plan", "douyin_operations_report", "ironfire_ai_tools", "yumeng_jinxi_storyboard"].includes(doc)){
 const script=D.createElement('script');script.src='assets/shelf04/'+doc+'/words.js';D.head.append(script)}
}
window.openCourseBook=open;
D.addEventListener('click',e=>{
 const card=e.target.closest('[data-read]');
 if(!card)return;
 e.preventDefault();open(card.dataset.read,card.dataset.caption||card.querySelector('.doc-title').textContent,card,Number(card.dataset.page)||1)
});
close.onclick=()=>ui.close();prev.onclick=()=>paint(num-1);next.onclick=()=>paint(num+1);
input.onchange=()=>paint(+input.value);input.onfocus=()=>input.select();input.onkeydown=e=>{if(e.key==='Enter'){paint(+input.value);input.blur()}};
plus.onclick=()=>scale(zoom+.25);less.onclick=()=>scale(zoom-.25);fit.onclick=()=>scale(1);
pic.ondblclick=e=>{
 const box=pic.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
 scale(zoom>1?1:2.25);
 const area=pane.getBoundingClientRect(),now=pic.getBoundingClientRect();
 pane.scrollBy(now.left+x*now.width-area.left-pane.clientWidth/2,now.top+y*now.height-area.top-pane.clientHeight/2)
};
mode.onclick=()=>{word=!word;zoom=1;paint(num)};
ui.onkeydown=e=>{e.stopPropagation();if(e.target!==input){
 if(e.key==='ArrowRight')paint(num+1);if(e.key==='ArrowLeft')paint(num-1)
}};
ui.onclose=()=>{if(ui.open)return;D.documentElement.classList.remove('shelf-open');pic.removeAttribute('src');paper.textContent='';from?.focus({preventScroll:true})};
window.addEventListener('resize',()=>{if(ui.open)scale(zoom)});
pane.ontouchstart=e=>{firstTouch=e.touches.length===1?e.touches[0]:null};
pane.ontouchend=e=>{const t=e.changedTouches[0];if(firstTouch&&zoom<=1&&window.visualViewport?.scale<=1&&Math.abs(t.clientX-firstTouch.clientX)>75&&Math.abs(t.clientY-firstTouch.clientY)<38)paint(num+(t.clientX<firstTouch.clientX?1:-1));firstTouch=null};
const rail=$('#wdTrail'),face=$('#wdImage'),copy=$('#wdCopy');
const hours=['卯','辰','巳','午','未','申','酉'],names=['复真诵经','玄剑护身','玄武抱龟','太极听风','寻鹤云游','清香养道','金顶问天'];
const stories=['风比我先翻了一页。','山门口起了风。','溪边遇见一只小龟。','山风从另一边袖口钻了出去。','白鹤在臂弯里睡着了。','雨停了，檐下有股松木香。','山顶的云散开了。'];
const lines=['小道童坐在太子坡的青石阶上，砚台压住书角，衣领的一点朱红从灰袍里露出来。','剑还在鞘里。让披风和马尾一起扬起，金线沿着肩甲和黑袍勾出站姿。','把玄武的龟蛇放到一顶帽子上。蛇盘在帽顶，龟甲弯成帽檐，手心还捧着一只小龟。','手腕绕着半透明的球转，双脚一前一后。动作快收住了，袖口还落在后面。','白衣和鹤羽几乎融在一起，只留鹤顶的一点红，从领口下面探出来。','让玄小游双手捧起香炉。艾绿的发冠、暖棕的袍子，把雨后山林的颜色带在身上。','七卷的隐藏款。金殿留到山行的最后一程，飞檐和龙首托起白袍，莲花收在冠顶。'];
let selected=0,side=0;
function choose(i,m=0){
 selected=i;side=m;
 [...rail.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 face.src=m?folder+'wdcards/'+(i*2+m)+'.webp':folder+'wd'+(i+1)+'.webp';
 face.alt=names[i]+[' · 角色效果图',' · 身份卡正面',' · 身份卡背面'][m];
 copy.innerHTML='<small>第'+('一二三四五六七'[i])+'卷　/　'+hours[i]+'时'+(i===6?'　·　隐藏款':'')+'</small><h3>'+names[i]+'</h3><b>'+stories[i]+'</b><p>'+lines[i]+'</p>';
 $('#wdFlip').textContent=['看身份卡　↗','翻到背面　↻','回到角色　↺'][m];
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)face.animate([{opacity:.3,transform:m?'perspective(650px) rotateY(-54deg)':'translateY(8px)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'})
}
rail.innerHTML=names.map((v,i)=>'<button type="button" aria-label="'+v+'"><img loading="lazy" alt="" src="'+folder+'wd'+(i+1)+'s.webp"><span>'+hours[i]+'</span></button>').join('');
[...rail.children].forEach((b,i)=>b.onclick=()=>choose(i));choose(0);
$('#wdFlip').onclick=()=>choose(selected,(side+1)%3);
$('#wdFocus').onclick=e=>side?open('wdcards','山行七卷 · 身份卡',e.currentTarget,selected*2+side):open(names.map((_,i)=>folder+'wd'+(i+1)+'.webp'),'玄小游 · 山行七卷',e.currentTarget,selected+1);
const products=[['随身与居家','wd',[8,9,10,11,12,13,14],['平安符包挂','断魔小剑','玄武小龟','寻鹤云游','复真陪读','金顶祥云抱枕','无火扩香石礼盒']],['包装与草图','mix',[0,1,2],['盲盒与身份卡','站读与坐读','龟甲与挂扣']],['老君山 · 山里有人','lj',[0,1,2,3,4,5,6],['阿檐','牯叔','叠屏','抱云婆','听瀑','篓娘','雪巡']]];
const filters=$('#wdFilter'),collection=$('#wdGallery');
function selectGroup(j){
 const [name,prefix,idx,labels]=products[j],urls=idx.map(i=>folder+(prefix==='mix'?(i?'sk'+(i-1):'wd0'):prefix+i)+'.webp');
 [...filters.children].forEach((b,i)=>b.setAttribute('aria-pressed',j===i));
 $('#wdInfo').textContent=['武当寻道记　/　从包挂到抱枕，按使用场景调整尺寸和触感。','武当寻道记　/　从两张造型草图到盲盒包装。','老君山　/　另一组独立的盲盒概念试稿，把屋檐、山石和瀑布做成角色。'][j];
 collection.innerHTML=urls.map((u,i)=>'<button type="button"><img src="'+u+'" loading="lazy" alt=""><span>'+labels[i]+'　↗</span></button>').join('');
 [...collection.children].forEach((b,i)=>b.onclick=()=>open(urls,name,b,i))
}
filters.innerHTML=products.map(x=>'<button type="button">'+x[0]+'</button>').join('');
[...filters.children].forEach((b,i)=>b.onclick=()=>selectGroup(i));selectGroup(0);
if(['#lotusFeature','#processDocs','#writing','#wd04'].includes(location.hash)){
 const tag=location.hash;
 let watching=true;
 const stop=()=>{watching=false;observer.disconnect()};
 const align=()=>{
 const el=$(tag);
 if(!el||!watching||location.hash!==tag)return;
 for(let node=el;node;node=node.parentElement)if(node.matches('.reveal'))node.classList.add('force-visible');
 if(tag==='#writing')el.querySelectorAll('.reveal').forEach(node=>node.classList.add('force-visible'));
 window.scrollTo({top:el.getBoundingClientRect().top+scrollY-(tag==='#writing'?0:100),behavior:'instant'})};
 const observer=new ResizeObserver(align);
 observer.observe(D.body);requestAnimationFrame(align);[180,500,950,1500].forEach(t=>setTimeout(align,t));
 for (const evt of ['pointerdown','wheel','touchstart','keydown'])window.addEventListener(evt,stop,{once:true,passive:true});
 setTimeout(stop,2200)
}
})();
