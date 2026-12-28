'use client'
import React,{useEffect,useState,useRef,useLayoutEffect} from 'react'
import {Minus,Plus,Scan,Hand,MousePointer2,Check,Eye,EyeOff,LocateFixed} from 'lucide-react'
import {Branch,Tree,Forest,arts,key} from './words'
import {Art,Sound,width,describe} from './support'
type Props={tree:Tree,data:Forest,en:boolean,open:(w:string,add?:boolean)=>void,move:(nodes:Branch[])=>void,focus:{w:string}}
const cap=(z:number)=>Math.max(.1,Math.min(2.5,z))
export default function MapView({tree,data,en,open,move,focus}:Props){
 const ref=useRef<HTMLDivElement>(null)
 const [v,view]=useState({x:0,y:0,z:1})
 const [mode,hand]=useState(false),[hide,hidden]=useState(false),[smooth,animate]=useState(true)
 const [temp,setTemp]=useState<Branch[]|null>(null)
 const points=useRef(new Map<number,{x:number,y:number}>()),d=useRef<any>(null),block=useRef(false)
 const nodes=temp||tree.nodes
 const latest=useRef(nodes)
 latest.current=nodes
 const [compact,portrait]=useState(false)
 function position(n:Branch){return compact?{...n,x:n.x*.82,y:n.y*1.56}:n}
 const shown=nodes.map(position)
 const byWord=new Map(shown.map(n=>[n.w,n]))
 function fit(initial=false){
  if(!ref.current)return
  const {clientWidth:w,clientHeight:h}=ref.current
  const small=w<660&&h>510
  portrait(small)
  const nodes=latest.current.map(n=>small?{...n,x:n.x*.82,y:n.y*1.56}:n)
  const left=Math.min(...nodes.map(n=>n.x-width(n)/2)),right=Math.max(...nodes.map(n=>n.x+width(n)/2))
  const top=Math.min(...nodes.map(n=>n.y-(n.parent?48:100))),bottom=Math.max(...nodes.map(n=>n.y+(n.parent?48:100)))
  const z=cap(Math.min(w<660?1:1.15,(w-(w<700?32:95))/(right-left),(h-(w<660?140:181))/(bottom-top)))
  if(small&&initial&&nodes.length>2){
   const zoom=Math.min(.86,Math.max(.55,(w-18)/590),(h-122)/670)
   view({x:-nodes[0].x*zoom,y:-nodes[0].y*zoom+7,z:zoom})
   return
  }
  const zoom=z>=.985&&z<1.08?1:z
  view({x:-(left+right)/2*zoom,y:-(top+bottom)/2*zoom+5,z:zoom})
 }
 useLayoutEffect(()=>{const resize=()=>fit(true);resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize)},[tree.id])
 useEffect(()=>{
   const n=shown.find(n=>n.w===focus.w)
   if(!n||!ref.current)return
   const {clientWidth:w,clientHeight:h}=ref.current
   animate(true)
   view(last=>{
    const z=Math.max(last.z,.85)
    const x=n.x*z+last.x, y=n.y*z+last.y
    if(focus.w&&z===last.z&&Math.abs(x)<w/2-125&&Math.abs(y)<h/2-130)return last
    return {z,x:-n.x*z,y:-n.y*z}
   })
 },[focus])
 function zoom(f:number,x=0,y=0){view(o=>{const z=cap(o.z*f);return {z,x:x+(o.x-x)*z/o.z,y:y+(o.y-y)*z/o.z}})}
 useEffect(()=>{
  const el=ref.current!
  function wheel(e:WheelEvent){
   e.preventDefault();animate(false)
   const b=el.getBoundingClientRect()
   zoom(Math.exp(-e.deltaY*.0015),e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)
  }
  el.addEventListener('wheel',wheel,{passive:false});return()=>el.removeEventListener('wheel',wheel)
 },[])
 const distance=()=>{const [a,b]=[...points.current.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 function down(e:React.PointerEvent<HTMLDivElement>){
  block.current=false
  if(e.button!==0||(e.target as Element).closest('.sound,.add'))return
  points.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const target=(e.target as Element).closest<HTMLElement>('.node')
  block.current=false;animate(false)
  d.current={x:e.clientX,y:e.clientY,v,node:!mode&&target?.dataset.w,dist:points.current.size>1?distance():0}
 }
 function drag(e:React.PointerEvent<HTMLDivElement>){
  if(!points.current.has(e.pointerId)||!d.current)return
  points.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const a=d.current,dx=e.clientX-a.x,dy=e.clientY-a.y
  if(Math.hypot(dx,dy)<4&&!block.current)return
  block.current=true
  e.currentTarget.setPointerCapture(e.pointerId)
  if(points.current.size>1){
   const z=cap(a.v.z*distance()/Math.max(1,a.dist))
   view({x:a.v.x*z/a.v.z,y:a.v.y*z/a.v.z,z});return
  }
  if(!a.node)view({x:a.v.x+dx,y:a.v.y+dy,z:a.v.z})
  else{
   const moving=new Set([a.node])
   const next=tree.nodes.map(n=>{
    if(moving.has(n.parent)&&a.node!==tree.nodes[0].w)moving.add(n.w)
    return moving.has(n.w)?{...n,x:n.x+dx/v.z/(compact?.82:1),y:n.y+dy/v.z/(compact?1.56:1)}:n
   })
   setTemp(next)
  }
 }
 function end(e:React.PointerEvent){
  points.current.delete(e.pointerId);d.current=null
  if(temp){move(temp);setTemp(null)}
 }
 return <>
 <div className={'canvas '+(mode?'pan':'')} ref={ref} onPointerDown={down} onPointerMove={drag} onPointerUp={end} onPointerCancel={end} onClickCapture={e=>{if(block.current&&e.detail){e.stopPropagation();block.current=false}}}
 style={{backgroundPosition:v.x+'px '+v.y+'px'}}>
 <div className={'plane '+(smooth?'smooth':'')} style={{transform:'translate('+v.x+'px,'+v.y+'px) scale('+v.z+')'}}>
  <svg className="links" width="1" height="1" aria-hidden>
   {shown.slice(1).map(n=>{
    const p=byWord.get(n.parent)!
    const dx=n.x-p.x,dy=n.y-p.y,side=Math.sign(dx)||1
    const x1=p.x+side*Math.min(width(p)/2-4,Math.abs(dx)*.32),x2=n.x-side*Math.min(width(n)/2-3,Math.abs(dx)*.28)
    const y1=p.y+(p.parent?0:Math.min(57,Math.max(-57,dy*.34)))
    const mid=(x1+x2)/2
    const y2=n.y
    const labelRoom=Math.abs(y2-y1)>70||Math.abs(dx)-(width(p)+width(n))/2>n.rel.length*14+28
    return <g key={n.w} className={'tone'+n.c}>
     <path d={'M'+x1+' '+y1+' C'+mid+' '+y1+' '+mid+' '+y2+' '+x2+' '+y2} fill="none" stroke="var(--line)" strokeWidth={p.parent?1.8:2.3} strokeLinecap="round"/>
     {n.rel&&labelRoom&&<g transform={'translate('+mid+' '+(y1+y2)/2+')'}><rect x={-Math.min(n.rel.length,6)*7-6} y="-12" width={Math.min(n.rel.length,6)*14+12} height="24" rx="7" fill="var(--paper)"/><text textAnchor="middle" y="5" fontSize="13.5" fill="var(--ink)">{n.rel.slice(0,6)}</text></g>}
    </g>
   })}
  </svg>
  {shown.map(n=>{
   const root=!n.parent, ill=arts.has(key(n.w)),learned=data.learned.includes(key(n.w))
   const meaning=describe(data,n.w,en)
   return <div key={n.w} data-w={n.w} className={'node tone'+n.c+(root?' root':ill?' mainnode':' leaf')+(n.x<0?' west':'')} style={{left:n.x,top:n.y,width:width(n)}}>
    <button className="face" onClick={()=>open(n.w)} aria-label={n.w+' '+(hide?'':meaning)}>
      <Art word={n.w} size={root?98:69}/>
      <span className="words"><strong lang="fr" style={n.w.length>17?{fontSize:18}:undefined}>{n.w}</strong>{!hide&&meaning&&<span title={meaning}>{meaning}</span>}</span>
    </button>
    {root&&<Sound word={n.w}/>}
    {learned&&<span className="learned"><Check size={12} strokeWidth={3}/></span>}
    <button className="add" title={'从 '+n.w+' 扩展'} aria-label={'从 '+n.w+' 扩展'} onClick={()=>open(n.w,true)}><Plus size={root?20:16}/></button>
   </div>
  })}
 </div>
 </div>
 <div className="toolbar float">
  <button className={!mode?'sel':''} title="选择与移动词汇" aria-label="选择与移动词汇" onClick={()=>hand(false)}><MousePointer2 size={19}/></button>
  <button className={mode?'sel':''} title="拖动画布" aria-label="拖动画布" onClick={()=>hand(true)}><Hand size={19}/></button>
  <i/>
  <button title="缩小" aria-label="缩小" onClick={()=>{animate(true);zoom(1/1.2)}}><Minus size={18}/></button>
  <button className="percent" title="还原至 100%" onClick={()=>{animate(true);zoom(1/v.z)}}>{Math.round(v.z*100)}%</button>
  <button title="放大" aria-label="放大" onClick={()=>{animate(true);zoom(1.2)}}><Plus size={18}/></button>
  <i/>
  <button title="适应画布" aria-label="适应画布" onClick={()=>{animate(true);fit()}}><Scan size={19}/></button>
  <button title={hide?'显示释义':'隐藏释义'} aria-label={hide?'显示释义':'隐藏释义'} onClick={()=>hidden(!hide)}>{hide?<EyeOff size={19}/>:<Eye size={19}/>}</button>
 </div>
 </>
}
