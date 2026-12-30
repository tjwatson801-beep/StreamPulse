import type { LiveEvent } from './providers/LiveProvider';

import { change, mark, record, Marker, Minute } from './intelligence';
export type Signal = { viewers: number } | { share: true };
export function roomSignal(kind: string, data: any): Signal | undefined {
  if (kind === 'share') return { share: true };
  if (kind !== 'roomuser' && kind !== 'roomUser') return;
  const raw = data?.viewerCount ?? data?.total;
  if (!['string','number','bigint'].includes(typeof raw) || !/^\d+$/.test(String(raw))) return;
  if (Number.isSafeInteger(Number(raw))) return { viewers: Number(raw) };
}

const fresh = 60000;
function session(start: number, direct:boolean) {
  return { giftDiamonds: direct ? 0 : null, unknownGiftUnits:0, start, end:start, chats:0, chatters:0, likes:0, follows:0, gifts:0, shares:0,
    minutes:[] as Minute[], markers:[] as Marker[], peak:null as number|null, area:0, coverage:0, trend:[] as {at:number,value:number}[] };
}
export type Summary = ReturnType<typeof session>;
export class Analytics {
  current?: Summary;
  history: Summary[] = [];
  private room = '';
  private completedGiftIds = new Set<string>();
  private users = new Set<string>();
  private recent:number[] = [];
  private sample?: {at:number,value:number};
  private cursor = 0;
  private online = false;

  start(room = '', now = Date.now(), direct=false) {
    if (room && this.room && this.room !== room) this.finish(now);
    if (room) this.room = room;
    this.current ??= session(now,direct);
    this.online = true;
  }
  private advance(now:number) {
    const s = this.current;
    if (!s || !this.online) return;
    s.end = now;
    if (this.sample) {
      const ms = Math.max(0, Math.min(now,this.sample.at+fresh)-this.cursor);
      s.area += ms*this.sample.value;
      s.coverage += ms;
    }
    this.cursor = now;
  }
  pause(now = Date.now()) {
    this.advance(now);
    this.sample = undefined;
    this.online = false;
  }
  finish(now = Date.now()) {
    this.pause(now);
    if (this.current) this.history = [this.current,...this.history].slice(0,30);
    this.current = undefined;
    this.room = '';
    this.completedGiftIds.clear();
    this.users.clear();
    this.recent = [];
  }
  signal(input:Signal, now = Date.now()) {
    const s = this.current;
    if (!s || !this.online) return;
    if ('share' in input) { s.shares++; record(s,now,'shares'); return; }
    this.advance(now);
    const delta = change(s,now,input.viewers);
    if(delta !== null && delta>=10 && delta >= (input.viewers-delta)*0.5)
      mark(s,now,'Viewer surge · +'+delta+' in about a minute');
    this.sample = {at:now,value:input.viewers};
    s.peak = Math.max(s.peak ?? 0,input.viewers);
    const last = s.trend[s.trend.length-1];
    if (last && Math.floor(last.at/10000) === Math.floor(now/10000)) s.trend.pop();
    s.trend.push(this.sample);
    if (s.trend.length > 90) s.trend.shift();
  }
  event(e:LiveEvent, now = Date.now()) {
    const s = this.current;
    if (!s || !this.online) return;
    if (e.type === 'Chat') {
      s.chats++; record(s,now,'chat');
      const user = e.user.trim().toLowerCase().replace(/^@/,'');
      if (user) this.users.add(user);
      s.chatters = this.users.size;
      this.recent.push(now);
      this.trim(now);
    }
    if (e.type === 'Follow') { s.follows++; record(s,now,'follows'); }
    const units = e.type === 'Like' ? e.likeCount : e.count ?? 1;
    if (!units || units < 1 || !Number.isSafeInteger(units)) return;
    if (e.type === 'Like') { s.likes += units; record(s,now,'likes',units); }
    if (e.type === 'Gift' && e.comboComplete !== false) {
      if(s.giftDiamonds !== null){
        // Decoder resets on reconnect. Keep completed IDs in memory until the session ends.
        if(e.id && this.completedGiftIds.has(e.id))return;
        if(e.id)this.completedGiftIds.add(e.id);
        const value=e.giftDiamondsPerUnit;
        if(value && value>0 && Number.isSafeInteger(value) &&
           Number.isSafeInteger(s.giftDiamonds + units*value)){
          s.giftDiamonds+=units*value;
        }else s.unknownGiftUnits+=units;
      }
      s.gifts += units;
      record(s,now,'gifts',units);
    }
  }
  private trim(now:number) {
    while (this.recent.length && this.recent[0] <= now-60000) this.recent.shift();
  }
  snapshot(now = Date.now()) {
    this.advance(now);
    this.trim(now);
    return {delta:this.current && this.sample && now-this.sample.at<fresh ? change(this.current,now,this.sample.value) : null,current:this.current, online:this.online, rate:this.recent.length,
      viewers:this.sample && now-this.sample.at < fresh ? this.sample.value : null};
  }
}
