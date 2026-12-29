const {app, BrowserWindow, ipcMain}=require('electron');
const path=require('node:path');
const assert=require('node:assert/strict');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const {registerAppearance}=require('../dist-electron/monitorWindow');
let panel;
app.on('window-all-closed',()=>{});
app.whenReady().then(async()=>{
  try {
    registerAppearance(()=>panel);
    ipcMain.handle('analytics:read',()=>({
      online:true,history:[],viewers:83,rate:12,
      current:{start:Date.now()-120000,end:Date.now(),peak:110,likes:300,trend:[],
        markers:[{at:Date.now(),reason:'likes spike · 300 vs 40 last minute'}]}
    }));
    const js=code=>panel.webContents.executeJavaScript(code);
    async function open(){
      panel=new BrowserWindow({show:false,width:720,height:760,minWidth:340,
        webPreferences:{partition:'dashboard-test',preload:path.resolve('dist-electron/monitor.js'),backgroundThrottling:false}});
      await panel.loadFile(path.resolve('dist/index.html'),{hash:'monitor'});
      await wait(450);
    }
    await open();
    await js(`localStorage.setItem('pearl.dashboard.20',JSON.stringify({order:['Likes'],wide:[],hidden:[],goals:[100,10000,25]}))`);
    panel.destroy();
    await open();
    assert.equal(await js("document.querySelector('.pulseGrid small').textContent"),'Likes');
    assert(await js("!!document.querySelector('.tileSpike') && !!document.querySelector('.tileGoal')"));
    await js(`
      document.querySelectorAll('.monitorBar button').forEach(b=>b.click());
      const input=document.querySelector('.monitorBar input');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'65');
      input.dispatchEvent(new Event('input',{bubbles:true}));
    `);
    await wait(300);
    assert(panel.isAlwaysOnTop());
    assert(Math.abs(panel.getOpacity()-.65)<.02);
    assert(Math.abs(panel.getSize()[0]-354)<3);
    const choose=(selector,value)=>js(`{
      const select=document.querySelector(${JSON.stringify(selector)});
      select.value=${JSON.stringify(value)};
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }`);
    await choose('.layoutChoice select','Gaming');
    await js("document.querySelector('.pulseEdit').open=true");
    await choose('[aria-label="Likes size"]','large');
    assert(await js("!!document.querySelector('.tileLarge')"));
    assert(await js("document.documentElement.scrollWidth<=innerWidth"));
    await choose('.layoutChoice select','Chatting');
    assert.equal(await js("document.querySelector('.tileLarge')===null"),true);
    await choose('.layoutChoice select','Gaming');
    panel.destroy();
    await open();
    assert(await js("!!document.querySelector('.compactBoard .tileLarge')"));
    assert(panel.isAlwaysOnTop());
    await js("document.querySelectorAll('.monitorBar button').forEach(b=>b.click())");
    await wait(300);
    assert(!panel.isAlwaysOnTop());
    assert(Math.abs(panel.getSize()[0]-720)<3);
    console.log('PASS monitor controls, layout migration, resizing, signals, compact width and reopen');
    app.exit(0);
  }catch(error){console.error(error);app.exit(1);}
});
