import {BrowserWindow,ipcMain} from 'electron';

export function registerAppearance(current:()=>BrowserWindow|undefined) {
  const widths=new WeakMap<BrowserWindow,number>();
  ipcMain.handle('analytics:appearance', (event, prefs) => {
    const panel = current();
    if (!panel || panel.isDestroyed() || event.sender !== panel.webContents ||
        typeof prefs?.pin !== 'boolean' || typeof prefs.compact !== 'boolean' ||
        !Number.isFinite(prefs.opacity)) return false;
    panel.setAlwaysOnTop(prefs.pin);
    panel.setOpacity(Math.min(1, Math.max(.4, prefs.opacity / 100)));
    const normalWidth = widths.get(panel);
    if (prefs.compact !== (normalWidth !== undefined)) {
      if (panel.isMaximized()) panel.unmaximize();
      const [width, height] = panel.getSize();
      const target = prefs.compact ? 354 : normalWidth ?? 720;
      if (prefs.compact) widths.set(panel,width);
      else widths.delete(panel);
      panel.setSize(target, height);
    }
    return true;
  });
}
