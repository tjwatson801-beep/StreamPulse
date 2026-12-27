import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('streamPulseCore',{analytics:()=>ipcRenderer.invoke('analytics:read')});
