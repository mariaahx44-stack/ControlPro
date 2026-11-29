import fs from 'node:fs';
fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true});
const source=fs.readFileSync('worker.mjs','utf8').replace('export default','const vehicleApi ='),wrapper=fs.readFileSync('entry.mjs','utf8').replace("import vehicleApi from './worker.mjs';",'');
fs.writeFileSync('dist/server/index.js',source+'\n'+wrapper);fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
