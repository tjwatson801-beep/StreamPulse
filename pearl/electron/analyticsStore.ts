import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { Analytics } from './analytics';

export class AnalyticsStore extends Analytics {
  warning = '';
  private file:string;
  private blocked = false;
  constructor(folder:string) {
    super();
    this.file = join(folder,'live-analytics.json');
    try {
      mkdirSync(folder,{recursive:true});
      const saved = JSON.parse(readFileSync(this.file,'utf8'));
      if (!Array.isArray(saved) || !saved.every(s => s && Number.isFinite(s.start) && Array.isArray(s.trend))) throw Error();
      this.history = saved.slice(0,30);
    } catch (e:any) {
      if (e.code !== 'ENOENT') {
        this.blocked = true;
        this.warning = 'Cannot read live-analytics.json. History saving is paused to protect the original.';
      }
    }
  }
  save() {
    if (this.blocked) return;
    try {
      const rows = this.current ? [this.snapshot().current,...this.history] : this.history;
      writeFileSync(this.file+'.tmp',JSON.stringify(rows.slice(0,30)));
      renameSync(this.file+'.tmp',this.file);
      this.warning = '';
    } catch { this.warning = 'Could not save analytics history. Check available disk space and permissions.'; }
  }
  override finish(now = Date.now()) {
    if (!this.current) return;
    super.finish(now);
    this.save();
  }
}
