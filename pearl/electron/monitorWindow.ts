import {app,BrowserWindow,globalShortcut,ipcMain,screen,Rectangle} from 'electron';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const shortcut='CommandOrControl+Shift+F10';
const positionFile=()=>join(app.getPath('userData'),'monitor-position.json');

export function fitMonitor(bounds:Rectangle, area:Rectangle):Rectangle {
  const width=Math.min(area.width,Math.max(340,bounds.width));
  const height=Math.min(area.height,Math.max(420,bounds.height));
  const x=Math.min(area.x+area.width-width,Math.max(area.x,bounds.x));
  const y=Math.min(area.y+area.height-height,Math.max(area.y,bounds.y));
  return {x,y,width,height};
}

export function monitorBounds():Partial<Rectangle> {
  try {
    const b=JSON.parse(readFileSync(positionFile(),'utf8'));
    if([b.x,b.y,b.width,b.height].every(Number.isSafeInteger))
      return fitMonitor(b,screen.getDisplayMatching(b).workArea);
  } catch { /* First run or unavailable saved display. */ }
  return {width:720,height:Math.min(820,screen.getPrimaryDisplay().workArea.height)};
}

export function rememberMonitor(panel:BrowserWindow) {
  const save=()=>{
    if(panel.isDestroyed() || panel.isMinimized() || panel.isMaximized()) return;
    try {writeFileSync(positionFile(),JSON.stringify(panel.getNormalBounds()));}
    catch {console.warn('Cannot save monitor position');}
  };
  function reposition(){
    if(!panel.isDestroyed() && !panel.isMaximized()){
      const b=panel.getBounds();
      panel.setBounds(fitMonitor(b,screen.getDisplayMatching(b).workArea));
    }
  }
  panel.on('moved',save);
  panel.on('resized',save);
  panel.on('close',save);
  screen.on('display-removed',reposition);
  panel.once('closed',()=>screen.off('display-removed',reposition));
}

export function registerAppearance(current:()=>BrowserWindow|undefined) {
  let ignoring:BrowserWindow|undefined;
  let registered=false;
  function recover(){
    const panel=ignoring;
    ignoring=undefined;
    if(registered){globalShortcut.unregister(shortcut);registered=false;}
    if(panel && !panel.isDestroyed()){
      panel.setIgnoreMouseEvents(false);
      panel.webContents.send('analytics:interactive');
    }
  }
  ipcMain.handle('analytics:window',(event,action)=>{
    const panel=current();
    if(!panel || panel.isDestroyed() || event.sender!==panel.webContents)return false;
    switch(action){
      case 'pass':
        if(ignoring===panel)return true;
        if(!globalShortcut.register(shortcut,recover))return false;
        registered=true;
        ignoring=panel;
        panel.setIgnoreMouseEvents(true,{forward:true});
        break;
      case 'recover': recover(); break;
      case 'minimize': panel.minimize(); break;
      case 'maximize': panel.isMaximized()?panel.unmaximize():panel.maximize(); break;
      case 'close': panel.close(); break;
      default:return false;
    }
    return true;
  });
  let animation:ReturnType<typeof setInterval>|undefined;
  const widths=new WeakMap<BrowserWindow,number>();
  ipcMain.handle('analytics:appearance', (event, prefs) => {
    const panel = current();
    if (!panel || panel.isDestroyed() || event.sender !== panel.webContents ||
        typeof prefs?.pin !== 'boolean' || typeof prefs.compact !== 'boolean' ||
        !Number.isFinite(prefs.opacity)) return false;
    if(panel.isAlwaysOnTop()!==prefs.pin)panel.setAlwaysOnTop(prefs.pin);
    clearInterval(animation);
    const base=Math.min(1,Math.max(.4,prefs.opacity/100));
    if(prefs.idle===true){
      const start=panel.getOpacity();
      const since=Date.now();
      animation=setInterval(()=>{
        if(panel.isDestroyed()){clearInterval(animation);return;}
        const progress=Math.min(1,(Date.now()-since)/300);
        panel.setOpacity(start+(base/2-start)*progress);
        if(progress===1)clearInterval(animation);
      },16);
    }else panel.setOpacity(base);
    const normalWidth = widths.get(panel);
    if (prefs.compact !== (normalWidth !== undefined)) {
      if (panel.isMaximized()) panel.unmaximize();
      const [width, height] = panel.getSize();
      const target = prefs.compact ? 354 : normalWidth ?? 720;
      if (prefs.compact) widths.set(panel,width<=354?720:width);
      else widths.delete(panel);
      const b={...panel.getBounds(),width:target,height};
      panel.setBounds(fitMonitor(b,screen.getDisplayMatching(b).workArea));
    }
    return true;
  });
  return recover;
}
