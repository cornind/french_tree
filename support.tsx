'use client'
import React,{useEffect,useState,useRef} from 'react'
import {Forest,fresh,arts,lex,key,Branch,Card} from './words'
import {Volume2,X,Check} from 'lucide-react'
export {useForest} from './storage'
import {lookup} from './lookup'
export function Art({word,size=68}:{word:string,size?:number}){
 const n=arts.get(key(word))
 if(n===undefined)return null
 return <span aria-hidden className={'art art'+n} style={{width:size,height:size,backgroundPosition:(n%3*50)+'% '+Math.floor(n/3)*50+'%'}}/>
}
export function Sound({word}:{word:string}){
 const [error,bad]=useState(false),[active,on]=useState(false)
 function speak(){
  if(!('speechSynthesis' in window)){bad(true);return}
  speechSynthesis.cancel();bad(false)
  const s=new SpeechSynthesisUtterance(word)
  s.lang='fr-FR';s.rate=.88
  const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('fr'))
  if(voice)s.voice=voice
  s.onstart=()=>on(true);s.onend=()=>on(false)
  s.onerror=e=>{on(false);if(!['canceled','interrupted'].includes(e.error))bad(true)}
  speechSynthesis.speak(s)
 }
 return <button className={'ico sound '+(active?'active':'')} onClick={speak} title="播放法语发音" aria-label={'朗读 '+word}><Volume2 size={18}/>{error&&<small>请启用法语语音</small>}</button>
}
export function Modal({title,close,children,wide=false}:{title:string,close:()=>void,children:React.ReactNode,wide?:boolean}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=dialog.current!;d.showModal();return()=>d.close()},[])
 return <dialog ref={dialog} aria-label={title} className={wide?'wide':''} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <div className="modal"><div className="modal-top"><b>{title}</b><button className="ico" onClick={close} aria-label="关闭"><X size={20}/></button></div>{children}</div>
 </dialog>
}
const responses=new Map<string,any>()
export function useOnline(kind:string,word:string,en:boolean){
 const [response,set]=useState<any>(null)
 const path=JSON.stringify([word,kind,en])
 useEffect(()=>{
  if(!word||!kind||responses.has(path))return
  let active=true
  const id=setTimeout(async()=>{
   try{
    const body=await lookup(kind,word,en)
    if(active){responses.set(path,body);set({path,body})}
   }catch{if(active)set({path,body:false})}
  },kind==='dictionary'?380:30)
  return ()=>{active=false;clearTimeout(id)}
 },[path,kind,word])
 if(!kind||!word)return false
 return responses.get(path)??(response?.path===path?response.body:null)
}
export function wordFor(data:Forest,w:string):Card{
 return Object.hasOwn(data.edits,key(w))?data.edits[key(w)]:lex.get(key(w))||{w,zh:'',en:'',fr:'',cn:'',eng:'',pos:'',ipa:''}
}
export function describe(data:Forest,w:string,en:boolean){
 const a=wordFor(data,w);return (en?a.en:a.zh)||(en?a.zh:a.en)||''
}
export function width(n:Branch){return n.parent?Math.min(290,Math.max(arts.has(key(n.w))?192:134,n.w.length*10+(arts.has(key(n.w))?118:37))):Math.min(305,Math.max(174,18*n.w.length+28))}
export function child(nodes:Branch[],p:Branch,w:string,rel:string):Branch{
 const i=nodes.filter(n=>n.parent===p.w).length
 const node={w,x:0,y:0,rel,parent:p.w,c:p.c<0?i%6:p.c}
 const start=p.parent?Math.atan2(p.y,p.x):[-.68,2.46,-2.46,.68,0,Math.PI][i%6]
 for(let r=1;r<100;r++)for(let j=0;j<24;j++){
  const a=start+(j%2===0?1:-1)*Math.ceil(j/2)*Math.PI/12
  node.x=p.x+Math.cos(a)*r*(width(p)/2+width(node)/2+108)
  node.y=p.y+Math.sin(a)*r*204
  if(nodes.every(n=>Math.abs(n.x-node.x)>(width(n)+width(node))/2+47||Math.abs(n.y-node.y)>(n.parent?122:178)))return node
 }
 return node
}
export function Label({yes}:{yes:boolean}){return yes?<Check size={16}/>:null}

