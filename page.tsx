'use client'
import React,{useEffect,useState} from 'react'
import {BookOpen,GalleryVerticalEnd,Languages,Plus,ChevronDown,Search,HardDrive,TriangleAlert,Check,CircleHelp,Ellipsis,PenLine,Trash2,Star,Download,Sprout,GitFork,Layers,Volume2,RotateCcw,Network,X} from 'lucide-react'
import {Branch,Card,Forest,Tree,key,norm,lex} from './words'
import {Art,Sound,child,describe,Modal,useForest,wordFor} from './support'
import Backup from './backup'
import {cacheKey} from './storage'
import MapView from './map'
import {Detail,Form,Extend,Props,flip} from './study'
function TreeIcon(){return <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none"><path d="M12 9v4M5 17v-2q0-2 2-2h10q2 0 2 2v2M12 13v4"/><circle cx="12" cy="6" r="3"/>{[5,12,19].map(x=><circle key={x} cx={x} cy="19" r="2.2"/>)}</svg>}
export default function Page(){
 const {data,set,status}=useForest()
 const tree=data.trees.find(t=>t.id===data.active)!
 const [en,english]=useState(false),[menu,toggle]=useState(''),[modal,popup]=useState(''),[word,select]=useState(''),[q,type]=useState(''),[focus,show]=useState({w:''}),[filter,choose]=useState(0),[quiz,start]=useState<string[]>([]),[index,next]=useState(0),[reveal,turn]=useState(false),[correct,score]=useState(0),[message,notify]=useState('')
 useEffect(()=>{
  try{english(localStorage.getItem(cacheKey+'-lang')==='en')}catch{}
  function keys(e:KeyboardEvent){
   if(e.key==='Escape')toggle('')
   if(e.key==='/'&&!document.querySelector('dialog')&&!(e.target instanceof HTMLInputElement)){e.preventDefault();openModal('search')}
  }
  document.addEventListener('keydown',keys);return()=>document.removeEventListener('keydown',keys)
 },[])
 useEffect(()=>{if(!message)return;const t=setTimeout(()=>notify(''),2300);return()=>clearTimeout(t)},[message])
 const total=tree.nodes.length,count=tree.nodes.filter(n=>data.learned.includes(key(n.w))).length
 const all=Array.from(new Map(data.trees.flatMap(t=>t.nodes.map(n=>[key(n.w),n.w] as const))).values())
 function saveTree(t:Tree,base=data){set({...base,trees:base.trees.map(o=>o.id===t.id?t:o)})}
 function openModal(m:string){toggle('');popup(m);type('');choose(0)}
 function open(w:string,add=false){select(w);openModal(add?'extend':'card')}
 function close(){popup('');toggle('')}
 function changeLang(b:boolean){english(b);try{localStorage.setItem(cacheKey+'-lang',b?'en':'zh')}catch{};toggle('')}
 function go(id:string,w=''){set({...data,active:id});show({w});close();if(w)open(w)}
 function find(w:string){
  const t=[tree,...data.trees].find(t=>t.nodes.some(n=>key(n.w)===key(w)))!
  go(t.id,t.nodes.find(n=>key(n.w)===key(w))!.w)
 }
 const affected=new Set([word])
 for(const n of tree.nodes)if(affected.has(n.parent))affected.add(n.w)
 function add(w:string,rel:string,a?:Card){
  const base=a?{...data,edits:{...data.edits,[key(w)]:a}}:data
  if(modal==='create'){
   const id=(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)),nodes=[{w,x:0,y:0,parent:'',rel:'',c:-1}]
   set({...base,active:id,trees:[...data.trees,{id,title:rel,nodes}]})
   show({w:''});close();if(!describe(base,w,en))open(w);else notify('已创建「'+rel+'」');return
  }
  const n=child(tree.nodes,tree.nodes.find(n=>n.w===word)!,w,rel)
  saveTree({...tree,nodes:[...tree.nodes,n]},base);close();show({w});notify('已添加 '+w)
  if(!lex.has(key(w))&&!describe(base,w,en))open(w)
 }
 const p:Props={data,word,tree,close,save:set,en,open,add,edit:()=>openModal('edit'),remove:()=>openModal('remove')}
 const match=(w:string)=>[w,wordFor(data,w).zh,wordFor(data,w).en].some(v=>norm(v).includes(norm(q)))
 const results=all.filter(w=>match(w)&&(filter===0||filter===1&&data.stars.includes(key(w))||filter===2&&!data.learned.includes(key(w))||filter===3&&data.learned.includes(key(w))))
 function begin(list:string[]){
  const words=[...list]
  for(let i=words.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[words[i],words[j]]=[words[j],words[i]]}
  start(words);next(0);score(0);turn(false);openModal('quiz')
 }
 function answer(yes:boolean){
  const w=quiz[index]
  if(yes)score(correct+1)
  if(data.learned.includes(key(w))!==yes)set({...data,learned:flip(data.learned,w)})
  next(index+1);turn(false)
 }
 const current=quiz[index],card=current&&wordFor(data,current)
 const drop=(m:string)=>toggle(menu===m?'':m)
 const available=all.filter(w=>describe(data,w,en))
 return <main>
  {menu&&<div className="dismiss" onClick={()=>toggle('')}/>}
  <header>
   <div className="brand"><img src={document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href} alt=""/>Rameau</div>
   <nav>
    <button className="current" onClick={()=>{close();show({w:tree.nodes[0].w})}}><TreeIcon/>联想词树</button>
    <button onClick={()=>openModal('book')}><BookOpen size={19}/>词汇本</button>
    <button onClick={()=>openModal('review')}><GalleryVerticalEnd size={19}/>闪卡复习</button>
   </nav>
   <div className="headright">
    <div className="anchor">
     <button className="lang" onClick={()=>drop('lang')} aria-label="切换注释语言"><Languages size={19}/><span>{en?'英文注释':'中文注释'}</span><ChevronDown size={15}/></button>
     {menu==='lang'&&<div className="menu right"><button onClick={()=>changeLang(false)}>中文注释 {!en&&<Check size={16}/>}</button><button onClick={()=>changeLang(true)}>英文注释 {en&&<Check size={16}/>}</button></div>}
    </div>
    <i/>
    <button className="primary create" onClick={()=>openModal('create')}><Plus size={19}/>新建词树</button>
   </div>
  </header>
  <section className="workspace">
   <MapView key={tree.id} tree={tree} data={data} en={en} open={open} move={nodes=>saveTree({...tree,nodes})} focus={focus}/>
   <div className="treehead">
    <div className="row">
     <button className="tree-title" onClick={()=>drop('trees')}><span>{tree.title}</span><ChevronDown size={18}/></button>
     <button className="ico more" aria-label="词树管理" onClick={()=>drop('actions')}><Ellipsis size={19}/></button>
    </div>
    <div className="summary"><span>{total} 个词汇</span><span className="divider">·</span><span>已掌握 {count}</span><span className="progress"><span style={{width:(count/total)*100+'%'}}/></span></div>
    {menu==='trees'&&<div className="menu trees"><small>我的词树</small>{data.trees.map(t=><button key={t.id} onClick={()=>go(t.id)}><TreeIcon/><span>{t.title}</span>{t.id===data.active?<Check size={16}/>:<small>{t.nodes.length}</small>}</button>)}<button className="new" onClick={()=>openModal('create')}><Plus size={17}/>新建词树</button></div>}
    {menu==='actions'&&<div className="menu"><button onClick={()=>{openModal('rename');type(tree.title)}}><PenLine size={16}/>重命名</button>
     <button onClick={()=>openModal('storage')}><Download size={16}/>备份与恢复</button>
     <button className="danger" disabled={data.trees.length===1} title={data.trees.length===1?'至少保留一棵词树':''} onClick={()=>openModal('delete')}><Trash2 size={16}/>删除词树</button></div>}
   </div>
   <button className="finder float" onClick={()=>openModal('search')} aria-label="搜索词汇"><Search size={17}/><span>搜索词汇</span><kbd>/</kbd></button>
   <button className="sync" onClick={()=>openModal('storage')}>{status==='已存本机'?<HardDrive size={17}/>:<TriangleAlert size={17}/>}<span>{status}</span></button>
   <button className="help float" aria-label="使用帮助" onClick={()=>openModal('help')}><CircleHelp size={20}/></button>
   {message&&<div className="toast"><Check size={17}/>{message}</div>}
  </section>
  {modal==='card'&&<Detail {...p}/>}
  {modal==='extend'&&<Extend {...p}/>}
  {(modal==='create'||modal==='edit')&&<Form p={p} type={modal}/>}
  {modal==='rename'&&<Modal close={close} title="重命名词树"><form onSubmit={e=>{e.preventDefault();if(q.trim()){saveTree({...tree,title:q.trim()});close()}}}><label>词树名称<input autoFocus maxLength={32} required value={q} onChange={e=>type(e.target.value)}/></label><div className="actions"><button className="primary" disabled={!q.trim()}>保存</button></div></form></Modal>}
  {(modal==='remove'||modal==='delete')&&<Modal close={close} title={modal==='remove'?'移除分支':'删除词树'}><p>{modal==='remove'?'将从本树移除 '+word+' 和它的下级分支，共 '+affected.size+' 个词汇。':'将删除「'+tree.title+'」及其中的 '+total+' 个词汇。'}此操作无法撤销。</p><div className="actions"><button className="secondary" onClick={close}>取消</button><button className="primary red" onClick={()=>{
   if(modal==='remove')saveTree({...tree,nodes:tree.nodes.filter(n=>!affected.has(n.w))})
   else {const trees=data.trees.filter(t=>t.id!==tree.id);set({...data,trees,active:trees[0].id})}
   close()
  }}>确认{modal==='remove'?'移除':'删除'}</button></div></Modal>}
  {(modal==='search'||modal==='book')&&<Modal title={modal==='book'?'词汇本 · '+all.length:'搜索词汇'} close={close}>
    <input autoFocus placeholder="输入法语、中文或英文" value={q} onChange={e=>type(e.target.value)}/>
    {modal==='book'&&<div className="tabs">{['全部','已收藏','学习中','已掌握'].map((name,i)=><button key={i} className={filter===i?'selected':''} onClick={()=>choose(i)}>{name}</button>)}</div>}
    <div className="list">{results.map(w=><div className="entry" key={w}><button className="grow" onClick={()=>find(w)}><b>{w}</b><span>{describe(data,w,en)}</span>{data.learned.includes(key(w))&&<Check size={16}/>}</button><Sound word={w}/><button className="ico" aria-label="收藏" onClick={()=>set({...data,stars:flip(data.stars,w)})}><Star size={17} className={data.stars.includes(key(w))?'gold':''} fill={data.stars.includes(key(w))?'currentColor':'none'}/></button></div>)}
    {!results.length&&<p>没有符合条件的词汇。</p>}</div>
    {modal==='book'&&<div className="actions"><button className="primary" disabled={!results.some(w=>describe(data,w,en))} onClick={()=>begin(results.filter(w=>describe(data,w,en)))}>复习这些词</button></div>}
  </Modal>}
  {modal==='review'&&<Modal title="闪卡复习" close={close}><p>先回想词义，再翻开卡片自测。复习结果会更新掌握进度。</p>
  {['当前词树','还没掌握','我的收藏','所有词汇'].map((s,i)=>{
   const list=available.filter(w=>i===0?tree.nodes.some(n=>key(n.w)===key(w)):i===1?!data.learned.includes(key(w)):i===2?data.stars.includes(key(w)):true)
   return <button className="choice" key={s} disabled={!list.length} onClick={()=>begin(list)}><GalleryVerticalEnd size={18}/>{s}<small>{list.length} 个词汇</small></button>
  })}{available.length<all.length&&<small>缺少释义的词汇暂不参与复习。</small>}</Modal>}
  {modal==='quiz'&&<Modal close={close} title={'闪卡复习 · '+Math.min(index+1,quiz.length)+' / '+quiz.length}>
  {card?<><div className="quiz"><h1>{current}</h1><Sound word={current}/>{reveal&&<><h3>{describe(data,current,en)}</h3><p>{card.fr}</p><small>{en?card.eng:card.cn}</small></>}</div>
  <div className="actions">{!reveal?<button className="primary" onClick={()=>turn(true)}>查看释义</button>:<><button className="secondary" onClick={()=>answer(false)}>再练习</button><button className="primary" onClick={()=>answer(true)}>已掌握</button></>}</div></>:<><div className="quiz"><Sprout size={42}/><h2>复习完成</h2><p>本轮掌握 {correct} / {quiz.length} 个词汇</p></div><div className="actions"><button className="secondary" onClick={close}>返回词树</button><button className="primary" onClick={()=>begin(quiz)}><RotateCcw size={16}/>再来一轮</button></div></>}
  </Modal>}
  {modal==='help'&&<Modal close={close} title="如何使用 Rameau">
   <h3>点开一个词</h3><p>查看例句和用法，用扬声器听法语发音。右上角可切换中英文注释。</p>
   <h3>让联想生长</h3><p>点击词旁的 ＋，按属性、常识或新闻添加词汇，也可以自由联想。拖动节点会带着下级分支移动。</p>
   <h3>探索画布</h3><p>在空白处拖动，滚轮或双指缩放。底部工具栏可以适应画布、隐藏释义。点击左上角的树名切换词树。</p>
   <h3>在线数据</h3><p>扩展和查词时会按需向第三方查询当前单词。在线内容需自行核对。发音依赖设备的法语语音。</p>
   <small>内置例句为原创。在线词义参考 FreeDictionaryAPI、Wiktionary 和 MyMemory。双语例句来自 Tatoeba，按句署名。新闻来自 GDELT，亦可跳转到 Google 新闻。百科与关联来自 Wikipédia 和 ConceptNet 5。</small>
   <p><small>This work includes data from <a target="_blank" href="https://conceptnet.io/">ConceptNet 5</a>, compiled by the Commonsense Computing Initiative. ConceptNet and Wiktionary data are available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank">CC BY-SA 4.0</a>.</small></p>
  </Modal>}
  {modal==='storage'&&<Backup data={data} status={status} close={close} restore={d=>{set(d);show({w:''});select('');close();notify('已导入 '+d.trees.length+' 棵词树')}}/>}
 </main>
}
