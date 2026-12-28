async function retrieve(url:string){
 const response=await fetch(url,{signal:AbortSignal.timeout(8000),credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw new Error('unavailable')
 return response
}
async function json(url:string):Promise<any>{return (await retrieve(url)).json()}
const clean=(s:string)=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,'').replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'").replace(/&amp;/g,"&").trim()
export async function lookup(kind:string,q:string,en:boolean){
 q=q.trim()
 if(!/^[\p{L}\p{M} ’'–-]{1,54}$/u.test(q))throw Error()
 const token=encodeURIComponent(q)
 const respond=(data:any)=>data
 if(kind==='news'){
   const params=new URLSearchParams({query:'"'+q+'" sourcelang:french',mode:'artlist',timespan:'30d',maxrecords:'20',sort:'datedesc',format:'json'})
   const response=await json('https://api.gdeltproject.org/api/v2/doc/doc?'+params)
   const articles=[]
   for(const a of response.articles||[]){
    if(typeof a.title!=='string'||!/^https:\/\//i.test(a.url)||!a.seendate)continue
    const date=String(a.seendate).replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,'$1-$2-$3T$4:$5:$6Z')
    const age=Date.now()-Date.parse(date)
    if(age>=0&&age<=30*86400000)articles.push({date,title:clean(a.title),url:a.url})
   }
   return articles.slice(0,8)
 }
 if(kind==='examples'){
  const lang=en?'eng':'cmn'
  const params=new URLSearchParams({lang:"fra",q,limit:'8','trans:lang':lang,'showtrans:lang':lang,'showtrans:is_direct':'yes','trans:is_direct':'yes','is_unapproved':'no'})
  const r=await json("https://api.tatoeba.org/v1/sentences?"+params)
  const examples=(r.data||[]).flatMap((s:any)=>{
   const t=s.translations?.flat().find((t:any)=>t.lang===lang && t.text)
   return t?[{fr:s.text,translation:t.text,id:s.id,tid:t.id,by:s.owner||s.user,tby:t.owner||t.user}]:[]
  })
  return respond(examples.slice(0,4))
 }
 if(kind==='links'){
  const id='/c/fr/'+q.toLowerCase().replaceAll(' ','_')
  const [cn,wiki]=await Promise.allSettled([
    json('https://api.conceptnet.io/query?node='+encodeURIComponent(id)+'&other=%2Fc%2Ffr&limit=55'),
    json('https://fr.wikipedia.org/w/api.php?origin=*&action=query&format=json&generator=links&titles='+token+'&redirects=1&gplnamespace=0&gpllimit=45&prop=langlinks&lllang='+(en?'en':'zh')+'&lllimit=50')
  ])
  if(cn.status==='rejected'&& (wiki.status==='rejected'||!wiki.value.query))throw Error()
  const out=new Map()
  function add(w:string,via:string,translation=''){
   if(w&&w.toLowerCase()!==q.toLowerCase()&&/^[\p{L} '’-]{2,32}$/u.test(w)&&!out.has(w))out.set(w,{w,via,translation})
  }
  if(cn.status==='fulfilled')for(const e of cn.value.edges||[]){
   const other=e.start['@id'].split('/').slice(0,4).join('/')===id?e.end:e.start
   if(other.language==='fr')add(other.label,'ConceptNet')
  }
  if(wiki.status==='fulfilled')for(const entry of Object.values(wiki.value.query?.pages||{}) as any[]){
    if(entry.langlinks?.length)add(entry.title,'Wikipédia',entry.langlinks[0]['*'])
  }
  return respond([...out.values()].slice(0,24))
 }
 if(kind==='dictionary'){
  const results=await Promise.allSettled([json('https://freedictionaryapi.com/api/v1/entries/fr/'+token+'?translations=true'),
  json('https://api.mymemory.translated.net/get?q='+token+'&langpair=fr%7Czh-CN')])
  const first=results[0].status==='fulfilled'?results[0].value.entries?.[0]:null
  const trans=results[1].status==='fulfilled'?results[1].value:null
  const sense=first?.senses?.[0]
  const zh=sense?.translations?.find((t:any)=>['zh','cmn'].includes(t.language.code))?.word||(trans?.responseStatus==200?clean(trans.responseData.translatedText):'')
  if(!first&&!zh)throw Error()
  return respond({zh,en:sense?.definition||'',pos:first?.partOfSpeech||'',ipa:first?.pronunciations?.find((t:any)=>t.type.toLowerCase()==='ipa')?.text||'',examples:sense?.examples?.slice(0,2)||[],synonyms:[...first?.synonyms||[],...sense?.synonyms||[]].slice(0,8)})
 }
 throw Error("Unknown query")
}
