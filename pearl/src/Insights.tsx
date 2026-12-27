import {useState,useEffect} from 'react';
import type {Stats} from './Dashboard';

const key='pearl.dashboard.20';
type Layout={order:string[],hidden:string[],wide:string[],goals:number[]};
const initial:Layout={order:[],hidden:[],wide:[],goals:[100,10000,25]};
function read():Layout {
  try { return JSON.parse(localStorage.getItem(key)||'null') ?? initial; } catch {return initial;}
}
function toggle(list:string[],id:string){return list.includes(id)?list.filter(x=>x!==id):[...list,id];}

export function Widgets({cells,data}:{cells:string[][];data?:Stats}) {
  const [layout,set]=useState(read);
  useEffect(()=>{
    const sync=()=>set(read());
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[]);
  function save(patch:Partial<Layout>){
    const next={...layout,...patch};
    set(next);
    localStorage.setItem(key,JSON.stringify(next));
  }
  const values=new Map(cells.map(([k,v])=>[k,v]));
  const order=Array.from(new Set([...layout.order,...values.keys()])).filter(k=>values.has(k));
  function move(id:string,target:number){
    if(!order.includes(id)||target<0||target>=order.length)return;
    const next=order.filter(x=>x!==id);
    next.splice(target,0,id);
    save({order:next});
  }
  const goals=['Peak viewers','Likes','Follows'];
  const totals=[data?.current?.peak,data?.current?.likes,data?.current?.follows];
  const met=goals.flatMap((name,i)=>layout.goals[i]>0 && (totals[i]??0)>=layout.goals[i]?[name+' · '+layout.goals[i].toLocaleString()]:[]);
  return <>
    <details className="pulseEdit"><summary>Customize widgets and goals</summary>
      <p>Drag cards to reorder or use the arrows. Set a goal to zero to disable its alert.</p>
      <div className="row">{goals.map((name,i)=><label key={name}>{name}<input type="number" min="0" value={layout.goals[i]} onChange={e=>save({goals:layout.goals.map((n,j)=>i===j?Math.max(0,Math.floor(Number(e.target.value))):n)})}/></label>)}</div>
      {order.map((id,i)=><div key={id} className="pulseLine">
        <label><input type="checkbox" checked={!layout.hidden.includes(id)} onChange={()=>save({hidden:toggle(layout.hidden,id)})}/> {id}</label>
        <span><button aria-pressed={layout.wide.includes(id)} onClick={()=>save({wide:toggle(layout.wide,id)})}>{layout.wide.includes(id)?'Compact':'Widen'}</button>
        <button disabled={!i} aria-label={'Move '+id+' earlier'} onClick={()=>move(id,i-1)}>↑</button>
        <button disabled={i===order.length-1} aria-label={'Move '+id+' later'} onClick={()=>move(id,i+1)}>↓</button></span>
      </div>)}
      <button onClick={()=>save(initial)}>Reset dashboard</button>
    </details>
    <div role="status" className="pulseGoals">{met.length?'Goal reached · '+met.join('  /  '):''}</div>
    <div className="pulseGrid">{order.filter(id=>!layout.hidden.includes(id)).map(id=>
      <div key={id} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',id)} onDragOver={e=>e.preventDefault()}
        onDrop={e=>{e.preventDefault();move(e.dataTransfer.getData('text/plain'),order.indexOf(id));}}
        style={{gridColumn:layout.wide.includes(id)?'span 2':undefined}}>
        <small>{id}</small><strong>{values.get(id)}</strong>
        {id==='Viewers now' && data?.delta!=null && <small>{data.delta>0?'+':''}{data.delta} vs ~1 min ago</small>}
      </div>)}</div>
  </>;
}

export function Heat({data}:{data?:Stats}){
  const s=data?.current;
  if(!s)return null;
  const minutes=s.minutes??[];
  const last=Math.max(0,Math.floor((s.end-s.start)/60000));
  const bins=Array.from({length:Math.min(60,last+1)},(_,i)=>{
    const index=Math.max(0,last-59)+i;
    const m=minutes.find(v=>v.index===index);
    return {index,count:m?m.chat+m.likes+m.gifts+m.shares+m.follows:0};
  });
  const best=bins.reduce((a,b)=>a.count>=b.count?a:b);
  const previous=data.history[0];
  const compare=previous && previous.peak!=null && s.peak!=null ? s.peak-previous.peak : null;
  const latest=s.markers?.[s.markers.length-1];
  return <div className="pulseHeat">
    <h3>Engagement · latest {bins.length} min</h3>
    <div className="pulseTiles">{bins.map(b=><span key={b.index} title={'Minute '+(b.index+1)+' · '+b.count+' interactions'} style={{opacity:0.13+0.87*b.count/Math.max(1,best.count)}}/>)}</div>
    <p>{best.count?'Busiest minute in view · '+(best.index+1)+' with '+best.count.toLocaleString()+' interactions':'No activity recorded in this window.'}</p>
    <small>Oldest to newest · One tile per minute. Each like, message, gift unit, follow or share counts once.</small>
    {compare!==null && <p>Peak vs previous session · {compare>0?'+':''}{compare.toLocaleString()} viewers</p>}
    {latest && <p>Golden Moments · {new Date(latest.at).toLocaleTimeString()} · {latest.reason}</p>}
  </div>;
}

export function Bookmarks({duration,seek}:{duration?:number;seek:(t:number)=>void}){
  const [rows,setRows]=useState<Stats>();
  const [offset,setOffset]=useState('0');
  const [error,setError]=useState(false);
  async function refresh(){
    try{setRows(await window.streamPulseCore?.analytics?.());setError(false);}catch{setError(true);}
  }
  const sessions=rows?[...(rows.current?[rows.current]:[]),...rows.history].filter(r=>r.markers?.length):[];
  return <details className="card" onToggle={e=>{if(e.currentTarget.open)void refresh();}}>
    <summary>Automatic LIVE bookmarks</summary>
    <p>Import the matching recording. Enter how many seconds into the recording Pearl connected. Use a negative number if recording began later.</p>
    <div className="row"><label>Offset in seconds<input type="number" value={offset} onChange={e=>setOffset(e.target.value)}/></label><button onClick={refresh}>Refresh bookmarks</button></div>
    {error?'Unable to read bookmarks.':!sessions.length?'No spikes recorded yet.':sessions.map(s=><section key={s.start}>
      <h3>{new Date(s.start).toLocaleString()}</h3>
      {s.markers.map(m=>{
        const t=(m.at-s.start)/1000+Number(offset);
        return <p key={m.at}><button disabled={!duration||t<0||t>=duration} onClick={()=>seek(t)}>Jump to {Math.round(t)}s</button> {m.reason}</p>;
      })}
    </section>)}
  </details>;
}
