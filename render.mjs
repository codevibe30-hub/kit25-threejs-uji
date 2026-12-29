import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [from,to]=[+process.argv[2],+process.argv[3]];
fs.mkdirSync('frames',{recursive:true});
const browser=await puppeteer.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage();
await page.setViewport({width:1080,height:1920});
page.on('pageerror',e=>{console.error('PAGEERROR',e.message);process.exit(1)});
await page.goto('file://'+process.cwd()+'/scene.html');
await page.waitForFunction('window.__ready===true',{timeout:60000});
for(let f=from;f<to;f++){
  await page.evaluate(fr=>window.renderFrame(fr),f);
  await page.screenshot({path:`frames/f${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:88});
}
await browser.close();
console.log('done',from,to);
