import {useRef,useState} from 'react'
import {Upload,Download} from 'lucide-react'
import {Forest} from './words'
import {parseBackup} from './storage'
import {Modal} from './support'

export default function Backup({data,status,close,restore}:{data:Forest,status:string,close:()=>void,restore:(d:Forest)=>void}){
 const file=useRef<HTMLInputElement>(null)
 const [pending,preview]=useState<Forest|null>(null)
 const [error,setError]=useState('')
 async function load(f?:File){
  if(!f)return
  preview(null);setError('')
  try{
   if(f.size>8*1024*1024)throw Error('文件超过 8 MB，请检查是否选对了文件。')
   preview(parseBackup(await f.text()))
  }catch{setError('读取失败。请选择 Rameau 导出的 JSON 备份，当前数据未修改。')}
 }
 function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url;a.download='Rameau-'+new Date().toISOString().slice(0,10)+'.json'
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
 }
 return <Modal title="备份与恢复" close={close}>
  <h3>{status} · {data.trees.length} 棵词树</h3>
  <p>{status==='已存本机'?'词树、词卡和学习进度保存在当前浏览器中。换设备、换网址或清理浏览器数据前，请先下载备份。':'当前浏览器无法保存进度。请在关闭页面前下载备份。'}</p>
  <p>可以导入网页版或 GitHub Pages 版导出的 JSON 备份。文件只在本机读取。</p>
  <input hidden style={{display:'none'}} ref={file} type="file" accept=".json,application/json" onChange={e=>{load(e.currentTarget.files?.[0]);e.currentTarget.value=''}}/>
  {error&&<p className="danger" role="alert">{error}</p>}
  {pending&&<><h3>即将恢复 {pending.trees.length} 棵词树</h3><p>当前词树和进度将被覆盖。建议先下载现有备份。</p><button className="secondary" onClick={()=>preview(null)}>取消导入</button></>}
  <div className="actions">
    <button className="secondary" onClick={download}><Download size={17}/>下载备份</button>
    {pending?<button className="primary" onClick={()=>restore(pending)}>确认替换</button>:<button className="primary" onClick={()=>file.current?.click()}><Upload size={17}/>导入备份</button>}
  </div>
 </Modal>
}
