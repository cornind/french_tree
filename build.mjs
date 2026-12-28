import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {dirname,resolve} from 'node:path'
const require=createRequire(import.meta.url)
const bundled=await build({
 entryPoints:['src/main.tsx'],bundle:true,platform:'browser',format:'iife',minify:true,
 target:'es2022',jsx:'automatic',charset:'utf8',write:false,legalComments:'inline',
 define:{'process.env.NODE_ENV':'"production"'}
})
const script=bundled.outputFiles[0].text
const src=(file,mime)=>'data:'+mime+';base64,'+readFileSync('src/'+file).toString('base64')
const icon=src('favicon.svg','image/svg+xml')
const styles=readFileSync('src/globals.css','utf8').replace('/atelier.png',src('atelier.png','image/png'))
const licenses=['react','react-dom','scheduler','lucide-react'].map(name=>{
  const dir=dirname(require.resolve(name+'/package.json'))
  return name+'\n'+readFileSync(resolve(dir,'LICENSE'),'utf8')
}).join('\n\n')
if(/<\/script/i.test(script)||/<\/style/i.test(styles))throw Error('Unescaped embedded file')
writeFileSync('index.html',`<!doctype html>
<html lang="zh-Hans">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#205843">
<meta name="description" content="从一个法语词出发，用联想、例句和闪卡生长自己的法语词汇树。">
<meta name="referrer" content="no-referrer">
<title>Rameau · 法语联想树</title>
<link rel="icon" href="${icon}">
<style>${styles}</style>
</head>
<body>
<div id="app"></div>
<noscript>请启用 JavaScript 使用法语联想树。</noscript>
<script>${script}</script>
<!--
${licenses.replaceAll('--','—')}
-->
</body>
</html>
`)
