const $=s=>document.querySelector(s)
// Coordinates are percentages of the open sky, sizes are measured along its shorter edge.
const places=[
 [26,52,14.1,-11,1, 18,11,23],
 [50,14.2,11.8,14,1, 50,7,19],
 [55,79,11.8,18,.94, 82,12,22],
 [83,23,14,-16,.99, 34,29,23],
 [17,25,14.3,7,.99, 67,31,25],
 [67,13,8.2,-24,.79, 14,48,19],
 [91,54,9.8,11,.87, 48,50,22],
 [34,15,8.6,-8,.8, 83,50,20],
 [34,79,10.1,16,.88, 32,69,21],
 [12,73,13.8,-10,.97, 69,70,26],
 [73,48,12.5,8,.92, 16,88,21],
 [79,77,15.1,17,.98, 49,89,25],
 [8,48,8.5,-18,.77, 83,90,19]
]
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const handheld=matchMedia('(pointer:coarse), (max-width:700px)').matches
const nodes=[]
let active=null,leave
function highlight(index){
 clearTimeout(leave)
 if(active===index)return
 if(active!==null)nodes[active].classList.remove('active')
 active=index
 document.body.classList.toggle('inspect',index!==null)
 if(index===null)return
 const d=collection[index]
 nodes[index].classList.add('active')
 $('.focus em').textContent=d.id
}
function release(){clearTimeout(leave);leave=setTimeout(()=>highlight(null),90)}
for(const [i,s] of collection.entries()){
 const [x,y,size,r,lum,mx,my,ms]=places[i],a=document.createElement('a')
 a.href=s.id+'/index.html'
 if(location.protocol!=='file:')a.href=s.id+'/'
 a.className='flake'
 a.setAttribute('aria-label','查看雪晶 '+s.id)
 for(const [key,value] of Object.entries({x,y,s:size,r:r+'deg',lum,mx,my,ms,speed:(5+i%5*.81)+'s',lag:(-i*3.46)+'s'}))a.style.setProperty('--'+key,value)
 a.innerHTML='<div class="float"><img draggable="false" alt=""></div><span class="serial">'+s.id+'</span>'
 const img=a.querySelector('img')
 const sources=[...(!handheld?['media/'+s.id+'.webp']:[]),s.preview,
  'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-135 -135 270 270"><path d="'+s.path+'" fill="#95b7d8" fill-opacity=".6" stroke="white" stroke-width="3"/></svg>')]
 function loadImage(){if(sources.length)img.src=sources.shift()}
 img.onerror=loadImage
 loadImage()
 a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')highlight(i)})
 a.addEventListener('pointerdown',()=>highlight(i))
 a.addEventListener('pointerleave',release)
 a.addEventListener('focus',()=>highlight(i))
 a.addEventListener('blur',release)
 a.addEventListener('pointercancel',release)
 nodes.push(a);$('#field').append(a)
}
window.addEventListener('pageshow',()=>highlight(null))
const sky=$('#depth'),ctx=sky.getContext('2d')
function renderSky(){
 const w=sky.width=Math.round(innerWidth*Math.min(devicePixelRatio,handheld?1.5:2,2300/innerWidth))
 const h=sky.height=Math.round(innerHeight*w/innerWidth),short=Math.min(w,h)
 let seed=1288
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 function glow(x,y,r,color){
  const gradient=ctx.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent')
  ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 ctx.fillStyle='#030b18';ctx.fillRect(0,0,w,h)
 ctx.globalCompositeOperation='lighter'
 glow(.52*w,.47*h,short*.9,'#091931')
 glow(.89*w,.21*h,short*.71,'#0c1e40')
 glow(.11*w,.81*h,short*.77,'#0b1c36')
 glow(.12*w,.03*h,short*.45,'#081627')
 for(let i=0;i<105;i++){
  const x=rng()*w,y=(1-x/w)*.67*h+.13*h+(rng()+rng()-1)*.46*h
  glow(x,y,(.048+rng()*.23)*short,'#3565b006')
 }
 for(let i=0;i<Math.max(370,w*h/2100);i++){
  const x=rng()*w,y=rng()*h,bright=rng()**6
  const s=(.22+bright*1.18)*Math.min(1.6,short/720)
  ctx.globalAlpha=.22+rng()*.7
  glow(x,y,4.8*s,'#6ebcff75')
  glow(x,y,1.45*s,'#ecf8ff')
  if(bright>.78){
   ctx.save();ctx.translate(x,y);ctx.scale(.26,1)
   glow(0,0,5*s,'#d0eeff61')
   ctx.restore()
  }
 }
 ctx.globalAlpha=1
 for(let i=0;i<48;i++)glow(rng()*w,rng()*h,(.002+rng()*.013)*short,'#549eff29')
 ctx.globalCompositeOperation='source-over'
}
renderSky()
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(renderSky,120)})
if(!motion.matches){
 let pending=false,tx=0,ty=0
 document.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse')return
  tx=event.clientX/innerWidth-.5;ty=event.clientY/innerHeight-.5
  if(pending)return
  pending=true;requestAnimationFrame(()=>{
   for(const [i,a] of nodes.entries()){
    const k=places[i][2]-9
    a.style.marginLeft=(tx*k*2.2)+'px';a.style.marginTop=(ty*k*2.2)+'px'
   }
   pending=false
  })
 })
}
