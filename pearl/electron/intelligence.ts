import type { Summary } from './analytics';

export type Minute = { index:number; chat:number; likes:number; gifts:number; shares:number; follows:number };
export type Marker = { at:number; reason:string };
export function record(s:Summary, now:number, key:Exclude<keyof Minute,'index'>, units=1) {
  const index = Math.floor((now-s.start)/60000);
  const last = s.minutes[s.minutes.length-1];
  if (last && last.index>index) return;
  if (!last || last.index!==index) {
    s.minutes.push({index,chat:0,likes:0,gifts:0,shares:0,follows:0});
    if(s.minutes.length>240) s.minutes.shift();
  }
  const m = s.minutes[s.minutes.length-1];
  m[key]+=units;
  const previous = s.minutes[s.minutes.length-2];
  const baseline = previous?.index===index-1 ? previous[key] : 0;
  const minimum = {chat:10,likes:100,gifts:5,shares:5,follows:5};
  const threshold = Math.max(minimum[key],3*baseline);
  if(index>0 && m[key]-units<threshold && m[key]>=threshold)
    mark(s,now,key+' spike · '+m[key]+' vs '+baseline+' last minute');
}
export function change(s:Summary,now:number,value:number) {
  const prior = [...s.trend].reverse().find(p=>now-p.at>=60000 && now-p.at<=80000);
  return prior ? value-prior.value : null;
}
export function mark(s:Summary,at:number,reason:string) {
  const last=s.markers[s.markers.length-1];
  if(last && at-last.at<60000) return;
  s.markers.push({at,reason});
  if(s.markers.length>120) s.markers.shift();
}
