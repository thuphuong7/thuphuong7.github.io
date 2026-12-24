import {readFileSync as read,readdirSync,mkdirSync,writeFileSync} from 'node:fs'
const assets=Object.fromEntries(readdirSync('..').filter(f=>/\.(html|css|js|woff2|txt|svg)$/.test(f)).map(f=>[f,read('../'+f,'base64')]))
const catalogue=Array.from(read('../engine.js','utf8').split('const samples')[0].matchAll(/\['([^']+)','([^']+)',/g),m=>({name:m[1],sku:m[2]}))
if(!catalogue.length)throw Error('missing gear')
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+', catalogue='+JSON.stringify(catalogue)+';\n'+read('worker/index.js','utf8'))
