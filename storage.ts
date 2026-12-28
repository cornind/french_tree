import {Forest,fresh,key} from './words'
import {useState, useEffect} from 'react'
const isText=(s:unknown)=>typeof s==='string'&&s.length<10000
export function parseBackup(s:string):Forest {
 const input=JSON.parse(s)
 const x:Forest=input?.data?.trees?input.data:input
 const fail=()=>{throw Error("无法识别此备份，请选择 Rameau 导出的 JSON 文件。")}
 if(!x||!Array.isArray(x.trees)||!x.trees.length||!x.edits||typeof x.edits!=='object'||Array.isArray(x.edits))fail()
 for(const list of [x.learned,x.stars])if(!Array.isArray(list)||!list.every(isText))fail()
 const ids=new Set()
 for(const t of x.trees){
  if(!t||!isText(t.id)||!t.id||ids.has(t.id)||!isText(t.title)||!Array.isArray(t.nodes)||!t.nodes.length||t.nodes.length>15000)fail()
  ids.add(t.id)
  const words=new Set(),seen=new Set()
  for(const [i,n] of t.nodes.entries()){
   if(!n||!isText(n.w)||!n.w.trim()||seen.has(key(n.w))||!isText(n.rel)||!isText(n.parent)||!Number.isInteger(n.c)||!Number.isFinite(n.x)||!Number.isFinite(n.y))fail()
   if(i===0?n.parent!=='':!words.has(n.parent))fail()
   words.add(n.w);seen.add(key(n.w))
  }
 }
 if(!ids.has(x.active))fail()
 for(const a of Object.values(x.edits)){
  if(!a||!Object.values(a).every(isText)||![a.w,a.zh,a.en,a.fr,a.cn,a.eng,a.pos,a.ipa].every(isText))fail()
 }
 return x
}
export const cacheKey='rameau-pages-v1:'+location.pathname.replace(/index\.html$/,'')
export function useForest(){
 const [loaded]=useState(()=>{
  try{
   const text=localStorage.getItem(cacheKey)
   if(text)return {data:parseBackup(text),status:'已存本机'}
   const data=fresh()
   localStorage.setItem(cacheKey,JSON.stringify(data))
   return {data,status:'已存本机'}
  }catch{return {data:fresh(),status:'暂未保存'}}
 })
 const [data,show]=useState(loaded.data)
 const [status,state]=useState(loaded.status)
 function set(next:Forest){
   show(next)
   try{localStorage.setItem(cacheKey,JSON.stringify(next));state('已存本机')}
   catch{state('暂未保存')}
 }
 useEffect(()=>{
  function sync(e:StorageEvent){
   if(e.key!==cacheKey||!e.newValue)return
   try{show(parseBackup(e.newValue));state('已存本机')}catch{}
  }
  window.addEventListener('storage',sync)
  return()=>window.removeEventListener('storage',sync)
 },[])
 return {data,set,status}
}
