'use client'
import React,{useState,useEffect} from 'react'
import {BookOpen,Check,Star,Plus,PenLine,Trash2,ExternalLink,Newspaper,ChevronLeft,Search} from 'lucide-react'
import {Forest,Tree,Card,Branch,lex,related,key,norm} from './words'
import {Art,Sound,Modal,useOnline,describe,wordFor} from './support'
export type Props={data:Forest,tree:Tree,en:boolean,close:()=>void,save:(d:Forest)=>void,word:string,open:(w:string,add?:boolean)=>void,add:(w:string,rel:string,a?:Card)=>void,edit:(w:string)=>void,remove:(w:string)=>void}
export const flip=(list:string[],w:string)=>list.includes(key(w))?list.filter(a=>a!==key(w)):[...list,key(w)]
const dictionaryLink=(w:string)=>"https://fr.wiktionary.org/wiki/"+encodeURIComponent(w)
const google=(w:string)=>"https://news.google.com/search?q="+encodeURIComponent(w)+"&hl=fr&gl=FR&ceid=FR:fr"
function empty(w:string){return {w,zh:'',en:'',pos:'',ipa:'',fr:'',cn:'',eng:'',note:'',tip:''}}
function normalize(w:string,r:any){
 const a=empty(w)
 return {...a,zh:r?.zh||'',en:r?.en||'',pos:r?.pos||'',ipa:(r?.ipa||'').replaceAll('/',''),fr:r?.examples?.[0]||''}
}
export function Detail(p:Props){
 const {word:w,data,tree,save,close,en}=p,a=wordFor(data,w)
 const [more,expand]=useState(!a.fr)
 const remote=useOnline('dictionary',lex.has(key(w))?'':w,en)
 const examples=useOnline(more?'examples':'',w,en)
 useEffect(()=>{
  if(!remote)return
  const fresh=normalize(w,remote)
  const saved={...a}
  for(const k of ['en','zh','ipa','pos','fr'] as const)if(!a[k]&&fresh[k])saved[k]=fresh[k]
  if(JSON.stringify(saved)!==JSON.stringify(a))save({...data,edits:{...data.edits,[key(w)]:saved}})
 },[remote,w])
 const meaning=(en?a.en:a.zh)||(en?remote?.en:remote?.zh)||describe(data,w,en)
 const star=data.stars.includes(key(w)),learned=data.learned.includes(key(w))
 const n=tree.nodes.find(n=>n.w===w)
 const ipa=a.ipa||remote?.ipa?.replaceAll('/','')
 const pos=a.pos||remote?.pos
 const sentence=a.fr||remote?.examples?.[0]
 return <Modal close={close} title={n?.parent?n.parent+'  /  '+(n.rel||'联想词'):'词汇详情'}>
  <div className="intro">
   <Art word={w} size={98}/><div className="grow"><div className="row"><h1 lang="fr">{w}</h1><Sound word={w}/></div>
   <div className="muted">{pos} {ipa&&'/'+ipa+'/'}</div></div>
   <button aria-label={star?'取消收藏':'收藏词汇'} className={'ico star '+(star?'gold':'')} onClick={()=>save({...data,stars:flip(data.stars,w)})}><Star size={21} fill={star?'currentColor':'none'}/></button>
  </div>
  <p className="meaning">{meaning||(remote===null?'正在查词…':'暂无释义，可编辑补充')}</p>
  <h3>例句</h3>
  {sentence&&<div className="example"><div><span lang="fr">{sentence}</span><Sound word={sentence}/></div>{(en?a.eng:a.cn)&&<p>{en?a.eng:a.cn}</p>}</div>}
  {!more?<button className="textbtn" onClick={()=>expand(true)}><BookOpen size={15}/>更多在线例句</button>:<>
  {examples===null?<small>正在查询 Tatoeba…</small>:examples?.length?examples.map((s:any)=><div className="example" key={s.id}><div><span>{s.fr}</span><Sound word={s.fr}/></div><p>{s.translation}</p><small>Tatoeba · <a target="_blank" rel="noreferrer" href={'https://tatoeba.org/sentences/show/'+s.id}>{String(s.by?.username||s.by||s.id)}</a> / <a target="_blank" rel="noreferrer" href={'https://tatoeba.org/sentences/show/'+s.tid}>{String(s.tby?.username||s.tby||s.tid)}</a> · <a target="_blank" href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a></small></div>):<small>{examples===false?'在线语料暂时无法连接。':'暂无匹配的双语例句。'} <a href={'https://tatoeba.org/en/sentences/search?from=fra&to='+(en?'eng':'cmn')+'&query='+encodeURIComponent(w)} target="_blank">在 Tatoeba 中查找</a></small>}
  </>}
  {(en?a.tip:a.note)&&<><h3>用法与笔记</h3><p>{en?a.tip:a.note}</p></>}
  <div className="row spread minor">
   <a href={dictionaryLink(w)} target="_blank" rel="noreferrer">Wiktionnaire <ExternalLink size={13}/></a>
   <button onClick={()=>p.edit(w)}><PenLine size={15}/>编辑词卡</button>
   {n?.parent&&<button onClick={()=>p.remove(w)} title="移除分支" aria-label="移除分支"><Trash2 size={16}/></button>}
  </div>
  {!lex.has(key(w))&&<small>在线参考 · <a target="_blank" href={'https://en.wiktionary.org/wiki/'+encodeURIComponent(w)}>Wiktionary</a> (CC BY-SA 4.0) / MyMemory</small>}
  <div className="actions"><button className={'secondary '+(learned?'done':'')} onClick={()=>save({...data,learned:flip(data.learned,w)})}><Check size={18}/>{learned?'已掌握':'标记掌握'}</button><button className="primary" onClick={()=>p.open(w,true)}><Plus size={18}/>扩展联想</button></div>
 </Modal>
}
export function Form({p,type}:{p:Props,type:string}){
 const {data,word,tree,close,en}=p
 const create=type==='create',editing=type==='edit'
 const [input,change]=useState(editing?word:''),[title,setTitle]=useState(''),[rel,link]=useState(''),[extra,more]=useState(editing)
 const [values,write]=useState<Partial<Card>>({})
 const name=input.trim()
 const local=lex.get(key(name))|| (Object.hasOwn(data.edits,key(name))?data.edits[key(name)]:null)
 const remote=useOnline('dictionary',local?'':name,en)
 const a={...normalize(name,remote),...(local?wordFor(data,name):{}),...values,w:editing?word:local?.w||name}
 const matches=[...lex.values()].filter(b=>name&&norm(b.w).startsWith(norm(name))&&key(b.w)!==key(name)).slice(0,5)
 const duplicate=!editing&&!create&&tree.nodes.some(n=>key(n.w)===key(name))
 function submit(e:React.FormEvent){
  e.preventDefault();if(!name||duplicate)return
  if(editing){p.save({...data,edits:{...data.edits,[key(name)]:a}});p.open(name);return}
  p.add(a.w,create?title.trim()||a.w:rel.trim(),a)
 }
 function field(k:keyof Card,label:string){
   return <label key={k}>{label}<input maxLength={450} value={a[k]||''} onChange={e=>write({...values,[k]:e.target.value})}/></label>
 }
 return <Modal title={create?'新建词树':editing?'编辑词卡 · '+word:'从 '+word+' 自由联想'} close={close}>
  <form onSubmit={submit}>
   {create&&<label>词树名称<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} maxLength={32} placeholder="例如，法国之旅（可选）"/></label>}
   {!editing&&<label>{create?'中心词':'法语词汇'}<input autoFocus={!create} required value={input} onChange={e=>{change(e.target.value);write({})}} maxLength={54} placeholder="输入法语单词或短语" pattern={String.raw`[\p{L}\p{M} ’'\-–]+`} title="请输入法语字母、空格、撇号或连字符"/></label>}
   {!editing&&<div className="chips">{(name?matches.map(m=>m.w):create?['voyage','Paris','mer','maison','chat']:[]).map(t=><button key={t} type="button" onClick={()=>{change(t);write({})}}>{t}</button>)}</div>}
   {!editing&&!create&&<label>联想关系<input value={rel} onChange={e=>link(e.target.value)} placeholder="例如，产地、颜色、回忆" maxLength={18}/></label>}
   {name&&!local&&<small>{remote===null?'正在查询在线词典…':remote?'Wiktionary / MyMemory · 请核对自动释义':'未获取到在线释义，可自行填写'}</small>}
   {duplicate&&<p>这个词已在树中。</p>}
   <div className="twocol">{field('zh','中文释义')}{field('en','英文释义')}</div>
   {!extra?<button type="button" className="textbtn" onClick={()=>more(true)}>补充例句和笔记</button>:<>
    <div className="twocol">{field('pos','词性')}{field('ipa','音标')}</div>
    {field('fr','法语例句')}{field('cn','中文译文')}{field('eng','英文译文')}{field('note','中文笔记')}{field('tip','英文笔记')}
   </>}
   <div className="actions"><button type="button" className="secondary" onClick={close}>取消</button><button disabled={!name||duplicate} className="primary">{create?'创建词树':editing?'保存词卡':'添加到词树'}</button></div>
  </form>
 </Modal>
}
const tabs=['推荐','属性','常识','近期新闻','自由联想']
export function Extend(p:Props){
 const {data,tree,en,word:w,close}=p
 const [tab,switchTo]=useState(0)
 const remote=useOnline(tab===2?'links':tab===3?'news':tab===0&&!lex.has(key(w))?'dictionary':'',w,en)
 const list=related(w,tab===1)
 const exist=(word:string)=>tree.nodes.some(n=>key(n.w)===key(word))
 function pick(t:string,rel:string,trans=''){
  if(exist(t))return
  p.add(t,rel,trans&&!lex.has(key(t))?{...empty(t),[en?'en':'zh']:trans}:undefined)
 }
 function choice(t:string,rel:string,via='',translation=''){
  return <button className="choice" key={key(t)} disabled={exist(t)} onClick={()=>pick(t,rel,translation)}><span>{t}</span><small>{describe(data,t,en)||translation||via}</small>{exist(t)?<Check size={16}/>:<Plus size={17}/>}</button>
 }
 if(tab===4)return <Form p={p} type="manual"/>
 const vocab=[...new Set([...list,...(remote?.synonyms||[])])].filter(t=>!exist(t))
 const defaults=['chaud','frais','doux','amer','sucré','blanc','bleu','rouge','croustillant'].filter(t=>!exist(t))
 return <Modal title="扩展联想" close={close} wide>
  <div className="intro"><Art word={w} size={75}/><div><h1>{w}</h1><span>{describe(data,w,en)}</span></div></div>
  <div className="tabs">{tabs.map((name,i)=><button key={i} onClick={()=>switchTo(i)} className={i===tab?'selected':''}>{name}</button>)}</div>
  {tab<2&&<>
   {tab===1&&!vocab.length&&<p>这个词有哪些特征？从下面选择，或写下自己的联想。</p>}
   <div className="grid">{(tab===1&&!vocab.length?defaults:vocab).map(t=>choice(t,tab?'属性':'联想'))}</div>
   {!tab&&!vocab.length&&<p>{remote===null?'正在查找近义词…':'暂无更多推荐，试试常识或近期新闻。'}</p>}
   {!tab&&<button className="textbtn" onClick={()=>switchTo(2)}><Search size={15}/>查找更多在线关联</button>}
  </>}
  {tab===2&&<>
   <div className="grid">{related(w).filter(t=>!exist(t)).slice(-4).map(t=>choice(t,'常识'))}</div>
   <h3>在线知识关联</h3>
   <div className="grid">{remote?.length?remote.filter((r:any)=>!exist(r.w)&&!related(w).includes(r.w)).map((r:any)=>choice(r.w,'常识',r.via,r.translation)):null}</div>
   {!remote?.length&&<p>{remote===null?'正在检索知识库…':remote===false?'在线知识库暂时无法连接。':'未找到更多关联。'}</p>}
   <small><a href={'https://conceptnet.io/c/fr/'+encodeURIComponent(w.toLowerCase().replaceAll(' ','_'))} target="_blank">ConceptNet 5</a> · <a href={'https://fr.wikipedia.org/wiki/'+encodeURIComponent(w)} target="_blank">Wikipédia</a> · CC BY-SA</small>
  </>}
  {tab===3&&<>
   <p>选择 GDELT 近 30 天收录的法语新闻标题中的词，加入当前分支。</p>
   {!remote?.length?<small>{remote===null?'正在读取新闻…':remote===false?'新闻源暂时无法连接。可以打开 Google 新闻，再用自定义联想添加词汇。':'近 30 天没有匹配的报道。'}</small>:remote.map((a:any)=><article key={a.url}>
   <a href={a.url} target="_blank" rel="noreferrer">{a.title} <ExternalLink size={14}/></a>
   <small>{new Date(a.date).toLocaleDateString('zh-CN')}</small>
   <div className="chips">{[...new Set<string>(a.title.split(' - ')[0].match(/[\p{L}]{4,}/gu)||[])].filter(t=>!exist(t)&&!['pour','dans','avec','cette','sans','plus','être','mais','elle','leur','sont','comme','nous','vous','fait','quand'].includes(key(t))).slice(0,6).map(t=><button key={t} onClick={()=>pick(t,'新闻')}>+ {t}</button>)}</div></article>)}
   <a href={google(w)} target="_blank" className="textbtn"><Newspaper size={16}/>打开 Google 法语新闻</a>
  </>}
  <div className="actions"><button className="secondary" onClick={()=>p.open(w)}><ChevronLeft size={16}/>词卡</button><button className="primary" onClick={()=>switchTo(4)}><Plus size={17}/>自定义联想</button></div>
 </Modal>
}
