import { Widgets, Heat } from './Insights';
import { useEffect, useState } from 'react';
import type { Summary } from '../electron/analytics';
import './dashboard.css';

type Row = Omit<Summary,'trend'|'minutes'>;
export type Stats = {
  delta?:number|null; current?:Summary; online:boolean; rate:number; viewers:number|null;
  warning:string; history:Row[];
};
const format = (n?:number|null) => n == null ? '—' : n.toLocaleString();
const average = (s?:Row) => s?.coverage ? (s.area/s.coverage).toFixed(1) : '—';
function elapsed(ms:number) {
  const n = Math.max(0,Math.floor(ms/1000));
  return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':');
}

function Trend({session:s}:{session?:Summary}) {
  const points = s?.trend.filter(p=>s.end-p.at<=900000) ?? [];
  if (!s || !points.length) return <p className="muted">Waiting for viewer counts from the LIVE connection. Join events cannot measure concurrent viewers.</p>;
  const max = Math.max(1,...points.map(p=>p.value));
  const start = Math.max(s.start,s.end-900000);
  const x = (at:number)=> 6+588*(at-start)/Math.max(1,s.end-start);
  const y = (v:number)=> 96-88*v/max;
  return <>
    <svg role="img" aria-label={'Concurrent viewers over time, chart maximum '+max} viewBox="0 0 600 104" width="100%">
      {[8,52,96].map(h=><path key={h} d={'M6 '+h+'h588'} stroke="#36415a" strokeDasharray="4 5"/>)}
      {points.map(({at,value},i)=>{
        const prev = points[i-1];
        return <g key={at}>
          {prev && at-prev.at<=60000 && <line x1={x(prev.at)} y1={y(prev.value)} x2={x(at)} y2={y(value)} stroke="#84dbc9" strokeWidth="2"/>}
          <circle cx={x(at)} cy={y(value)} r="2.8" fill="#a8f4e6"><title>{new Date(at).toLocaleTimeString()} · {value} viewers</title></circle>
        </g>;
      })}
    </svg>
    <div className="pulseLine"><small>{new Date(start).toLocaleTimeString()}</small><small>Chart high {format(Math.max(...points.map(p=>p.value)))}</small><small>{new Date(s.end).toLocaleTimeString()}</small></div>
  </>;
}

const monitorKey='pearl.monitor.21';
function readMonitor(){
  try {
    const saved=JSON.parse(localStorage.getItem(monitorKey) || '{}');
    return {pin:saved.pin===true,compact:saved.compact===true,
      opacity:Number.isFinite(saved.opacity)?Math.max(40,Math.min(100,saved.opacity)):100};
  } catch {return {pin:false,compact:false,opacity:100};}
}

export default function Dashboard() {
  const appearance=window.streamPulseCore?.appearance;
  const [prefs,update]=useState(readMonitor);
  const [windowError,setWindowError]=useState(false);
  const compact=!!appearance && prefs.compact;
  useEffect(()=>{
    if(!appearance)return;
    let active=true;
    appearance(prefs).then(ok=>{if(active)setWindowError(!ok);})
      .catch(()=>{if(active)setWindowError(true);});
    try {localStorage.setItem(monitorKey,JSON.stringify(prefs));} catch {setWindowError(true);}
    return ()=>{active=false;};
  },[prefs,appearance]);
  const [data,setData] = useState<Stats>();
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    let stopped = false;
    let timer:number;
    async function poll() {
      try {
        const next = await window.streamPulseCore?.analytics?.();
        if (!stopped) { setData(next); setFailed(!next); }
      } catch { if (!stopped) setFailed(true); }
      if (!stopped) timer = window.setTimeout(poll,1000);
    }
    void poll();
    return ()=>{ stopped=true; window.clearTimeout(timer); };
  },[]);
  if (failed) return <p role="alert">Analytics unavailable. Retrying…</p>;
  const s = data?.current;
  const cells = [
    ['Viewers now',format(data?.viewers)],['Peak viewers',format(s?.peak)],['Average viewers',average(s)],
    ['Chat · last 60s',s ? format(data?.rate) : '—'],['Messages',format(s?.chats)],['Unique chatters',format(s?.chatters)],
    ['Likes',format(s?.likes)],['Follows',format(s?.follows)],['Shares',format(s?.shares)],['Gift units',format(s?.gifts)]
  ];
  return <div className={compact?'pulseBoard compactBoard':'pulseBoard'}>
    {appearance && <div className="monitorBar">
      <button aria-pressed={prefs.pin} onClick={()=>update(prev=>({...prev,pin:!prev.pin}))}>Always on top</button>
      <button aria-pressed={compact} onClick={()=>update(prev=>({...prev,compact:!prev.compact}))}>Compact mode</button>
      <label>Opacity <input type="range" min="40" max="100" step="5" value={prefs.opacity}
        onChange={e=>{const opacity=Number(e.target.value);update(prev=>({...prev,opacity}));}}/><output>{prefs.opacity}%</output></label>
      {windowError && <small role="alert">Window settings unavailable</small>}
    </div>}
    <section className="card">
      <div className="pulseLine"><h2>Live analytics</h2><strong>{s ? (data?.online?'Tracking':'Paused')+' · '+elapsed(s.end-s.start) : 'No active session'}</strong></div>
      {window.streamPulseCore?.monitor && <button onClick={()=>void window.streamPulseCore?.monitor?.()}>Pop out dashboard</button>}<Widgets cells={cells} data={data}/>
      {!compact && <><div className="pulseLine"><h3>Viewers · last 15 min</h3><small>Average coverage {elapsed(s?.coverage ?? 0)}</small></div>
      <Trend session={s}/><Heat data={data}/>
      <p className="muted">Totals reflect events Pearl received. Viewer counts expire after 60 seconds. The average excludes missing time.</p></>}
      {data?.warning && <p role="alert">{data.warning}</p>}
    </section>
    {!compact && <details className="card"><summary>Session history · {data?.history.length ?? 0} saved</summary>
      {data?.history.map(row=><div className="pulseRecord" key={row.start}>
        <strong>{new Date(row.start).toLocaleString()} · {elapsed(row.end-row.start)}</strong>
        <div>Peak {format(row.peak)} · Average {average(row)} · {row.chats} messages · {row.chatters} chatters</div>
        <small>{row.likes} likes · {row.follows} follows · {row.shares} shares · {row.gifts} gift units</small>
      </div>)}
      <p>Disconnect to finish a session. Pearl keeps the latest 30 sessions on this computer.</p>
    </details>}
  </div>;
}
