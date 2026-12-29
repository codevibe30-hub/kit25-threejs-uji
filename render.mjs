import puppeteer from 'puppeteer-core';
import fs from 'fs';
import http from 'http';
import path from 'path';
const [from,to]=[+process.argv[2],+process.argv[3]];
fs.mkdirSync('frames',{recursive:true});
const browser=await puppeteer.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage();
await page.setViewport({width:540,height:960});
page.on('pageerror',e=>console.error('PAGEERROR',e.message));
page.on('console',m=>console.log('CONSOLE',m.type(),m.text()));
page.on('requestfailed',r=>console.log('REQFAIL',r.url(),r.failure()?.errorText));
const srv=http.createServer((req,res)=>{const p=path.join(process.cwd(),decodeURIComponent(req.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':'text/html'});res.end(d)}})});
await new Promise(r=>srv.listen(8931,r));
await page.goto('http://127.0.0.1:8931/scene.html');
try{await page.waitForFunction('window.__ready===true',{timeout:30000})}catch(e){console.log('NOT READY',await page.evaluate(()=>document.documentElement.outerHTML.slice(0,500)));throw e}
const cdp=await page.createCDPSession();
for(let f=from;f<to;f++){
  await page.evaluate(fr=>window.renderFrame(fr),f);
  const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:88,fromSurface:true});
  fs.writeFileSync(`frames/f${String(f).padStart(5,'0')}.jpg`,Buffer.from(data,'base64'));
  if(f%20==0)console.log('frame',f);
}
await browser.close();
console.log('done',from,to);srv.close();process.exit(0);
