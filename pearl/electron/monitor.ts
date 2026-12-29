import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('streamPulseCore',{
  appearance:(prefs:unknown)=>ipcRenderer.invoke('analytics:appearance',prefs),
  analytics:()=>ipcRenderer.invoke('analytics:read')});
