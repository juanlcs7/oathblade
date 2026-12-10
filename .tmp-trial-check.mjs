import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, extname } from 'node:path'
const server=createServer((req,res)=>{
 try {const path=resolve('dist',req.url==='/'?'index.html':'.'+req.url);res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html'})[extname(path)]??'text/plain');res.end(readFileSync(path))}
 catch{res.writeHead(404).end()}
}).listen(5199,'127.0.0.1')
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-pipe','--user-data-dir='+resolve('.tmp-trial-chrome'),'about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe']})
let seq=0,buffer='',pending=new Map()
chrome.stdio[4].on('data',data=>{buffer+=data.toString();while(buffer.includes('\0')){const i=buffer.indexOf('\0'),raw=buffer.slice(0,i);buffer=buffer.slice(i+1);if(!raw)continue;const msg=JSON.parse(raw);if(msg.id){pending.get(msg.id)?.(msg);pending.delete(msg.id)}}})
const call=(method,params={},sessionId)=>new Promise((yes,no)=>{const id=++seq;pending.set(id,m=>m.error?no(Error(JSON.stringify(m.error))):yes(m.result));chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')})
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const timeout=setTimeout(()=>{chrome.kill();server.close();process.exit(1)},45000)
try{
 const {targetId}=await call('Target.createTarget',{url:'about:blank'})
 const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true})
 const c=(method,params)=>call(method,params,sessionId)
 const js=async expression=>{const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
 await c('Page.enable')
 await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
 await c('Page.navigate',{url:'http://127.0.0.1:5199'});await pause(1000)
 await js(`(()=>{const el=document.querySelector('canvas');let f=el[Object.keys(el).find(k=>k.startsWith('__reactFiber'))];while(f&&!f.memoizedProps?.world)f=f.return;globalThis.world=f.memoizedProps.world;world.unlockSecretPassage('interact');world.closeInteraction();world.wizard.position={x:628,y:550}})()`)
 await pause(300)
 console.log('entered',await js('world.currentRoomId'))
 await js("document.querySelector('.interact-button').click()");await pause(200)
 console.log('altarFromInteraction',await js("document.querySelector('dialog')?.textContent.includes('Iniciar Provação Secreta')"))
 for(const [width,height] of [[390,844],[844,390],[1280,720]]){
  await c('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1024})
  await js('world.openSecretTrialAltar()');await pause(200)
  console.log('modal',width,height,await js(`(()=>{const d=document.querySelector('dialog');return {overflow:d.scrollWidth>d.clientWidth,rect:d.getBoundingClientRect().toJSON(),shortButtons:[...d.querySelectorAll('button')].filter(b=>b.offsetHeight<44).length}})()`))
  await js("document.querySelector('.secret-start').click()");await pause(150)
  await js('world.wizard.invulnerableTimer=100')
  await pause(400)
  console.log('active',width,height,await js(`(()=>{const d=document.querySelector('.secret-trial-hud'),r=d.getBoundingClientRect(),p=document.querySelector('.combat-hud').getBoundingClientRect();return {status:world.secretTrial.status,overflow:d.scrollWidth>d.clientWidth,pageOverflow:document.documentElement.scrollWidth>innerWidth,playerOverlap:r.x<p.right&&r.right>p.x&&r.y<p.bottom&&r.bottom>p.y,touchOverlap:[...document.querySelectorAll('.action-button')].some(e=>{const t=e.getBoundingClientRect();return r.x<t.right&&r.right>t.x&&r.y<t.bottom&&r.bottom>t.y}),rect:r.toJSON()}})()`))
  const shot=await c('Page.captureScreenshot',{format:'png'})
  writeFileSync('.tmp-trial-'+width+'.png',Buffer.from(shot.data,'base64'))
  await js("document.querySelector('.secret-trial-hud button').click()");await pause(150)
  console.log('abandon',await js('({status:world.secretTrial.status,hp:world.wizard.hp,rival:world.rival})'))
 }
 await c('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
 await js('world.startSecretTrial();world.rival.hp=0');await pause(200)
 console.log('reward',await js(`({dialog:document.querySelector('dialog')?.textContent,parts:world.wandInventory.filter(p=>p.templateId==='tip_legendary_mirror_oath').length})`))
 await js("[...document.querySelectorAll('dialog button')].find(b=>b.textContent==='Fechar').click()");await pause(150)
 await js('world.openQuestBoard()');await pause(150)
 console.log('quest',await js("document.querySelector('.secret-quest-card')?.textContent"))
}finally{clearTimeout(timeout);chrome.kill();server.close()}

