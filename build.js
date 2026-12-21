import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const {outputFiles}=await build({entryPoints:['app.js'],bundle:true,minify:true,write:false})
const html=readFileSync('index.html','utf8')
  .replace('/*CSS*/',()=>readFileSync('style.css','utf8'))
  .replace('/*JS*/',()=>outputFiles[0].text)
const notices=['QR','DIJKSTRA','JSQR'].map(name=>readFileSync('docs/'+name+'-LICENSE.txt','utf8'))
writeFileSync('docs/index.html',html+'\n<!--\n'+notices.join('\n')+'\n-->\n')
