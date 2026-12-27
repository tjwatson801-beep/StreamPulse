import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("streamPulseCore", {
  monitor: () => ipcRenderer.invoke('analytics:monitor'),
  analytics: () => ipcRenderer.invoke('analytics:read'),
  credits: { export: (html: string) => ipcRenderer.invoke('credits:export', html), load: () => ipcRenderer.invoke('credits:load'), edit: (args: unknown) => ipcRenderer.invoke('credits:edit', args), start: () => ipcRenderer.invoke('credits:start'), end: () => ipcRenderer.invoke('credits:end'), onChange: (handler: (state: any) => void) => { const listener = (_: unknown, state: any) => handler(state); ipcRenderer.on('credits:changed', listener); return () => ipcRenderer.removeListener('credits:changed', listener); } },
  spotify: {
    status: () => ipcRenderer.invoke("spotify:status"),
    connect: (clientId: string) => ipcRenderer.invoke("spotify:connect", clientId),
    disconnect: () => ipcRenderer.invoke("spotify:disconnect"),
    enable: (enabled: boolean) => ipcRenderer.invoke("spotify:enable", enabled),
    resolve: (id: string) => ipcRenderer.invoke("spotify:resolve", id),
    approve: (id: string) => ipcRenderer.invoke("spotify:approve", id),
    dismiss: (id: string) => ipcRenderer.invoke("spotify:dismiss", id),
    preview: (id: string) => ipcRenderer.invoke("spotify:preview", id),
    onChange: (handler: (state: unknown) => void) => {
      const listener = (_: unknown, state: unknown) => handler(state);
      ipcRenderer.on("spotify:changed", listener);
      return () => ipcRenderer.removeListener("spotify:changed", listener);
    },
  },
  video: {
    status: () => ipcRenderer.invoke('video:status'),
    analyze: (id: string) => ipcRenderer.invoke('video:analyze', id),
    speechTools: () => ipcRenderer.invoke('video:speech-tools'),
    speechStatus: () => ipcRenderer.invoke('video:speech-status'),
    transcribe: (args: unknown) => ipcRenderer.invoke('video:transcribe', args),
    search: (args: unknown) => ipcRenderer.invoke('video:search', args),
    montage: (args: unknown) => ipcRenderer.invoke('video:montage', args),
    tools: () => ipcRenderer.invoke('video:tools'),
    import: () => ipcRenderer.invoke('video:import'),
    export: (args: unknown) => ipcRenderer.invoke('video:export', args),
    preview: (args: unknown) => ipcRenderer.invoke('video:preview', args),
    cancel: () => ipcRenderer.invoke('video:cancel'),
    onProgress: (handler: (progress: number) => void) => { const listener = (_: unknown, progress: number) => handler(progress); ipcRenderer.on('video:progress', listener); return () => ipcRenderer.removeListener('video:progress', listener); }
  },
  onFlushSettings: (handler: () => Promise<void>) => {
    const listener = async (_: unknown, token: string) => {
      try { await handler(); ipcRenderer.send('core:settings-flushed', {token}); }
      catch (error) { ipcRenderer.send('core:settings-flushed', {token, error: error instanceof Error ? error.message : 'Settings could not be saved.'}); }
    };
    ipcRenderer.on('core:flush-settings', listener);
    return () => ipcRenderer.removeListener('core:flush-settings', listener);
  },
  load: () => ipcRenderer.invoke("core:load"), save: (state: unknown) => ipcRenderer.invoke("core:save", state),
  credentialStatus: () => ipcRenderer.invoke("core:credential-status"), credentialSave: (value: string) => ipcRenderer.invoke("core:credential-save", value),
  connect: (username: string, mode?: string) => ipcRenderer.invoke("core:connect", username, mode), disconnect: () => ipcRenderer.invoke("core:disconnect"),
  mock: (kind: "Chat" | "Gift" | "Follow" | "SuperFanJoin") => ipcRenderer.invoke("core:mock", kind), overlayTest: (body: string) => ipcRenderer.invoke("core:overlay-test", body),
  overlayShow: (args: unknown) => ipcRenderer.invoke("core:overlay-show", args),
  webhook: (args: unknown) => ipcRenderer.invoke("core:webhook", args),
  updateStatus: () => ipcRenderer.invoke("core:update-status"), updateCheck: () => ipcRenderer.invoke("core:update-check"), updateDownload: () => ipcRenderer.invoke("core:update-download"), updateInstall: () => ipcRenderer.invoke("core:update-install"),
  health: () => ipcRenderer.invoke("core:health"), backupList: () => ipcRenderer.invoke("core:backup-list"), backupCreate: () => ipcRenderer.invoke("core:backup-create"), backupRestore: (id: string) => ipcRenderer.invoke("core:backup-restore", id),
  soundLibrary: (folder: string) => ipcRenderer.invoke('core:sound-library', folder),
  pickSoundFolder: () => ipcRenderer.invoke('core:pick-sound-folder'),
  setSoundHotkeys: (clips: unknown) => ipcRenderer.invoke('core:sound-hotkeys', clips),
  onSoundHotkey: (handler: (path: string) => void) => { const listener = (_: unknown, path: string) => handler(path); ipcRenderer.on('core:sound-hotkey', listener); return () => ipcRenderer.removeListener('core:sound-hotkey', listener); },
  pickSound: () => ipcRenderer.invoke("core:pick-sound"),
  pickImage: () => ipcRenderer.invoke("core:pick-image"),
  giftCatalog: () => ipcRenderer.invoke("core:gift-catalog"),
  resetLikes: () => ipcRenderer.invoke("core:likes-reset"),
  diagnostics: () => ipcRenderer.invoke("core:diagnostics"),
  info: () => ipcRenderer.invoke("core:info"),
  restartSecureTunnel: () => ipcRenderer.invoke("core:tunnel-restart"),
  configurePermanentTunnel: (value: string, hostname: string) => ipcRenderer.invoke("core:tunnel-configure", value, hostname),
  onEvent: (handler: (event: unknown) => void) => { const listener = (_: unknown, event: unknown) => handler(event); ipcRenderer.on("core:event", listener); return () => ipcRenderer.removeListener("core:event", listener); },
  onStatus: (handler: (status: unknown) => void) => { const listener = (_: unknown, status: unknown) => handler(status); ipcRenderer.on("core:status", listener); return () => ipcRenderer.removeListener("core:status", listener); }
});
