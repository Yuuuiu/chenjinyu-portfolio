// Shared perspective model for the live echo corridor and the rendered film.
const SedimentSpace=(()=>{
 const sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2
 const clamp=x=>Math.max(0,Math.min(1,x))
 function rng(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
 const rand=rng(1011)
 const grains=Array.from({length:2700},()=>[rand(),rand(),rand(),rand(),rand()])
 function path(c,p,closed=false){
  c.beginPath()
  for(let i=0;i<p.length;i++){const a=p[i];if(i)c.lineTo(a[0],a[1]);else c.moveTo(a[0],a[1])}
  if(closed)c.closePath()
 }
 function glow(c,width,color,power){
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=color
  const a=c.globalAlpha
  for(const [size,amount] of [[12,.06],[5,.13],[1,1]]){
   c.lineWidth=size*width;c.globalAlpha=a*clamp(power*amount);c.stroke()
  }
  c.restore()
 }
 function dust(c,w,h,t,force=0,limit=540){
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<limit;i++){
   let [x,y,z,p,r]=grains[i],f=.19+z*z
   const xx=((x+.012*f*t+.023*sin(t*.7+p*8)+1)%1)*w
   const yy=((y-.017*t*f+.035*cos(x*8+t*.46+p*TAU)+100)%1)*h
   const s=(.5+r*1.35+force*1.5)*f*w/1500
   c.globalAlpha=clamp((.17+.48*(.5+.5*sin(t*1.1+7*p))+force*.3)*f)
   c.fillStyle=i%3?'#cfffb8':'#80ddb0'
   c.fillRect(xx,yy,s,s);if(i%5===0){c.globalAlpha*=.14;c.fillRect(xx-s,yy-s,3*s,3*s)}
  }c.restore()
 }
 // Ripples run along the longitudinal axis. A near plane clips the passing ribs.
 function corridor(c,w,h,t,amp=0,mx=.5,my=.5,travel=t*.8,detail=1){
  const focal=Math.max(w*.75,h*1.03),nx=(mx-.5)*.84,ny=(my-.5)*.63
  const rings=[],density=detail?106:66
  const phase=travel%1, first=Math.floor(travel)
  const vanX=w*(.5+sin(t*.27)*.045+nx*.13),vanY=h*(.48+cos(t*.2)*.034+ny*.13)
  const sky=c.createRadialGradient(vanX,vanY,0,vanX,vanY,w*.72)
  sky.addColorStop(0,'#f4fff2');sky.addColorStop(.045,'#c0efd4');sky.addColorStop(.12,'#459177');sky.addColorStop(.4,'#172c24');sky.addColorStop(1,'#060908')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<=56;i++){
   const k=first+i,z=.55+(i-phase)*.46,scale=focal/z
   const shiftX=.47*sin(k*.133+t*.083)+.15*sin(k*.27)+nx
   const shiftY=.2*cos(k*.12)+ny
   const pulse=Math.pow(Math.max(0,cos(k*.385-t*2.1)),8)
   const p=[]
   for(let j=0;j<density;j++){
    const a=TAU*j/density,sa=sin(a),ca=cos(a)
    const r=1+.072*sin(5*a+k*.083)+.038*cos(9*a-.043*k)+.02*cos(14*a+.13*k)+.075*cos(k*.19+2*a)+.062*sin(a*3-k*.22+t*.17)+pulse*amp*.15
    const x=vanX+scale*(1.54*ca*r+shiftX+.16*sin(4*sa+k*.06))
    const y=vanY+scale*(2.09*sa*r+shiftY)
    p.push([x,y])
   }
   rings.push({p,pulse,z,k})
  }
  c.save();c.lineJoin='round'
  for(let i=rings.length-2;i>=0;i--){
   const {p,pulse,z,k}=rings[i],q=rings[i+1].p
   const depth=i/55,fade=clamp((z-.42)*.48),light=depth**2.77
   if(z<.69)continue
   const l=6+light*130+(sin(k*.66)+1)*4+amp*7
   c.globalAlpha=fade
   c.beginPath()
   for(const [x,y] of p)c.lineTo(x,y)
   c.closePath();c.moveTo(q[0][0],q[0][1])
   for(const [x,y] of q)c.lineTo(x,y)
   c.closePath()
   c.fillStyle='rgb('+l*.75+','+(l*1.38+5)+','+(l*1.17+4)+')'
   c.fill('evenodd')
   path(c,p,true)
   c.strokeStyle='rgba(161,201,171,'+(.26+depth*.25)+')';c.lineWidth=1.2*w/1500;c.stroke()
   if(i<27&&detail){
    c.beginPath()
    for(let j=0;j<p.length;j++){
     const [x,y]=p[j];c.moveTo(x,y);c.lineTo(q[j][0],q[j][1])
    }
    c.strokeStyle='rgba(146,203,164,.10)';c.lineWidth=.8;c.stroke()
   }
   if(pulse>.02||k%7===0){
    glowRing(c,p,(1.1+amp*1.8)*w/1440,pulse*(.49+.51*amp)+(k%7===0?.16:0))
   }
  }
  for(let j of [.01,.061,.43,.49,.59,.9]){
   c.beginPath()
   for(let i=1;i<rings.length;i++){
    const p=rings[i].p,offset=((j+.02*sin(i*.18+t*.5)+1)%1)*density,idx=Math.floor(offset),q=p[(idx+1)%density]
    const point=[p[idx][0]+(q[0]-p[idx][0])*(offset-idx),p[idx][1]+(q[1]-p[idx][1])*(offset-idx)]
    c.lineTo(point[0],point[1])
   }
   glow(c,w*.0009,'#a4ffc0',.48+amp*.68)
  }
  c.restore()
  const bloom=c.createRadialGradient(vanX,vanY,0,vanX,vanY,Math.min(w,h)*.44)
  bloom.addColorStop(0,'rgba(220,255,213,.65)');bloom.addColorStop(.26,'rgba(161,241,180,.23)');bloom.addColorStop(1,'rgba(57,106,92,0)')
  c.fillStyle=bloom;c.fillRect(0,0,w,h)
  dust(c,w,h,t,amp,detail?1550:470)
 }
 function glowRing(c,p,w,a){path(c,p,true);glow(c,w,'#79ffac',a)}
 function contours(c,w,h,t,amp=0,mx=.5,my=.5,dense=1){
  c.save();c.globalCompositeOperation='lighter'
  const n=dense?102:38
  for(let j=0;j<n;j++){
   const z=j/n
   c.beginPath()
   for(let x=-.06;x<=1.08;x+=dense?.003:.006){
    const a=x*8+t*.28+z*3
    const hill=.16*cos(a)+.075*cos(a*2.02+t*.2)+.017*sin(a*6+z*7)+.009*cos(a*13-z*19+t*.4)
    const r=(x-mx)**2+.48*(z-.43)**2
    const lift=Math.exp(-r*10)*(.16+amp*.28)*(.75+(.5-my))
    const y=.36+z*.5+hill*(.54+z*.6)-lift+.015*sin(t*.85+x*18+z*17)
    c.lineTo(x*w,y*h)
   }
   const v=Math.max(0,cos(z*10-t*1.8))**16
   c.globalAlpha=.22+.22*(1-z)+v*.45
   c.lineWidth=(.57+v*1.55)*w/1500;c.strokeStyle=j%6?'#7fcbb1':'#cbffbd';c.stroke()
  }
  c.restore()
 }
 return {corridor,dust,contours,rng,glow}
})()
if(typeof module!=='undefined')module.exports=SedimentSpace
