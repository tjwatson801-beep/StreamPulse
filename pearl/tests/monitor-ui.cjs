const {app, BrowserWindow, ipcMain}=require('electron');
const path=require('node:path');
const assert=require('node:assert/strict');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const {registerAppearance,fitMonitor,rememberMonitor,monitorBounds}=require('../dist-electron/monitorWindow');
const fs=require('node:fs');
const sandbox=fs.mkdtempSync(path.join(app.getPath('temp'),'pearl-hud-test-'));
app.setPath('userData',sandbox);
let panel;
app.on('window-all-closed',()=>{});
app.whenReady().then(async()=>{
  try {
    const recover=registerAppearance(()=>panel);
    const {globalShortcut}=require('electron');
    const shortcut='CommandOrControl+Shift+F10';
    assert.deepEqual(fitMonitor({x:3600,y:-200,width:720,height:1200},
      {x:-1280,y:0,width:1280,height:960}),{x:-720,y:0,width:720,height:960});
    ipcMain.handle('analytics:read',()=>({
      online:true,history:[],viewers:83,rate:12,
      current:{start:Date.now()-120000,end:Date.now(),peak:110,likes:300,giftDiamonds:150,unknownGiftUnits:2,trend:[],
        markers:[{at:Date.now(),reason:'likes spike · 300 vs 40 last minute'}]}
    }));
    const js=code=>panel.webContents.executeJavaScript(code);
    async function open(){
      panel=new BrowserWindow({show:false,frame:false,width:720,height:760,minWidth:340,
        webPreferences:{partition:'dashboard-test',preload:path.resolve('dist-electron/monitor.js'),backgroundThrottling:false}});
      panel.once('closed',recover);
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
    const click=async text=>{
      await js(`[...document.querySelectorAll('button')].find(b=>b.textContent===${JSON.stringify(text)}).click()`);
      await wait(200);
    };
    await js(`{
      const input=document.querySelector('[aria-label="Likes opacity"]');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'55');
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }`);
    await js("document.querySelector('.layoutChoice input').click()");
    assert(await js("document.querySelector('.tileOptions').disabled && !document.querySelector('.tileLarge').draggable"));
    await js(`{
      const goal=document.querySelectorAll('.pulseEdit input[type=number]')[3];
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(goal,'100');
      goal.dispatchEvent(new Event('input',{bubbles:true}));
    }`);
    assert(await js("[...document.querySelectorAll('.tileGoal')].some(t=>t.textContent.includes('Gift Diamonds') && t.textContent.includes('150 +'))"));
    await click('Borderless');
    assert(await js("!document.querySelector('.hudTitle')"));
    panel.destroy();
    await open();
    assert(await js("document.querySelector('.tileLarge').style.opacity==='0.55' && document.querySelector('.tileOptions').disabled"));
    await js("document.querySelector('.hudReveal').click()");
    await click('Auto fade');
    await wait(8900);
    assert(Math.abs(panel.getOpacity()-.325)<.02,'idle opacity');
    await js("window.dispatchEvent(new MouseEvent('mousemove'))");
    await wait(250);
    assert(Math.abs(panel.getOpacity()-.65)<.02,'wake opacity');
    assert(globalShortcut.register(shortcut,()=>{}));
    await click('Click-through');
    assert(await js("!!document.querySelector('.hudTools [role=alert]')"));
    globalShortcut.unregister(shortcut);
    await click('Click-through');
    assert(globalShortcut.isRegistered(shortcut));
    assert(await js("!!document.querySelector('.hudTools [role=status]')"));
    recover();
    await wait(150);
    assert(!globalShortcut.isRegistered(shortcut));
    assert(await js("!document.querySelector('.hudTools [role=status]')"));
    rememberMonitor(panel);
    panel.setBounds({x:24,y:36,width:460,height:480});
    await wait(300);
    const actual=panel.getNormalBounds();
    panel.close();
    await wait(200);
    assert.deepEqual(monitorBounds(),fitMonitor(actual,require('electron').screen.getDisplayMatching(actual).workArea));
    console.log('PASS HUD position, lock, tile opacity, borderless, idle/wake, click-through, shortcut conflict and recovery');
    console.log('PASS monitor controls, layout migration, resizing, signals, compact width and reopen');
    app.exit(0);
  }catch(error){console.error(error);app.exit(1);}
});
