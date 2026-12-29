import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('streamPulseCore',{
  windowControl:(action:string)=>ipcRenderer.invoke('analytics:window',action),
  onInteractive:(fn:()=>void)=>{
    const listener=()=>fn();
    ipcRenderer.on('analytics:interactive',listener);
    return ()=>{ipcRenderer.removeListener('analytics:interactive',listener);};
  },
  appearance:(prefs:unknown)=>ipcRenderer.invoke('analytics:appearance',prefs),
  analytics:()=>ipcRenderer.invoke('analytics:read')});
