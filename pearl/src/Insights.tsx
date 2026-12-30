import {useState,useEffect} from 'react';
import type {Stats} from './Dashboard';

const key='pearl.dashboard.22';
const names=['My layout','Gaming','Chatting','Events'];
type Layout={locked?:boolean,opacity?:Record<string,number>,order:string[],hidden:string[],large?:string[],wide:string[],goals:number[]};
const initial:Layout={order:[],hidden:[],wide:[],goals:[100,10000,25,0]};
type Library={active:string;layouts:Record<string,Layout>};
function read():Library {
  let original=initial;
  try {
    const saved=JSON.parse(localStorage.getItem(key)||localStorage.getItem('pearl.dashboard.21')||'null');
    if(saved && names.includes(saved.active) && names.every(n=>saved.layouts?.[n]))return saved;
    original=JSON.parse(localStorage.getItem('pearl.dashboard.20')||'null') ?? initial;
  } catch { /* use defaults */ }
  return {active:names[0],layouts:{
    'My layout':original,
    Gaming:{...initial,order:['Viewers now','Likes','Follows'],wide:['Viewers now'],hidden:['Average viewers','Unique chatters']},
    Chatting:{...initial,order:['Chat · last 60s','Messages','Unique chatters'],wide:['Chat · last 60s'],hidden:['Gift units','Shares']},
    Events:{...initial,order:['Gift units','Follows','Shares','Peak viewers'],wide:['Gift units','Follows']}
  }};
}
const signals:Record<string,string>={chat:'Messages',likes:'Likes',gifts:'Gift units',shares:'Shares',follows:'Follows',Viewer:'Viewers now'};
function toggle(list:string[],id:string){return list.includes(id)?list.filter(x=>x!==id):[...list,id];}

export function Widgets({cells,data}:{cells:string[][];data?:Stats}) {
  const [library,set]=useState(read);
  const {active,layouts}=library;
  const layout=layouts[active];
  useEffect(()=>{
    const sync=()=>set(read());
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[]);
  function persist(next:Library){
    set(next);
    localStorage.setItem(key,JSON.stringify(next));
  }
  function save(patch:Partial<Layout>){
    persist({active,layouts:{...layouts,[active]:{...layout,...patch}}});
  }
  function resize(id:string,size:string){
    const wide=layout.wide.filter(k=>k!==id);
    const large=(layout.large??[]).filter(k=>k!==id);
    if(size==='wide')wide.push(id);
    if(size==='large')large.push(id);
    save({wide,large});
  }
  const values=new Map(cells.map(([k,v])=>[k,v]));
  const order=Array.from(new Set([...layout.order,...values.keys()])).filter(k=>values.has(k));
  function move(id:string,target:number){
    if(layout.locked||!order.includes(id)||target<0||target>=order.length)return;
    const next=order.filter(x=>x!==id);
    next.splice(target,0,id);
    save({order:next});
  }
  const goals=['Peak viewers','Likes','Follows','Gift Diamonds'];
  const targets=goals.map((_,i)=>layout.goals[i]??0);
  const totals=[data?.current?.peak,data?.current?.likes,data?.current?.follows,data?.current?.giftDiamonds];
  const met=goals.flatMap((name,i)=>layout.goals[i]>0 && (totals[i]??0)>=layout.goals[i]?[name+' · '+layout.goals[i].toLocaleString()]:[]);
  const latest=data?.current?.markers?.at(-1);
  const spike=latest && data?.online && Date.now()-latest.at<60000
    ? signals[latest.reason.split(' ')[0]] : undefined;
  return <>
    <div className="layoutChoice"><label>Layout
      <select value={active} onChange={e=>persist({...library,active:e.target.value})}>
        {names.map(name=><option key={name}>{name}</option>)}
      </select>
    </label>
    <label><input type="checkbox" checked={!!layout.locked} onChange={()=>save({locked:!layout.locked})}/> Lock layout
    </label></div>
    <details className="pulseEdit"><summary>Customize widgets and goals</summary>
      <p>Changes save to the selected layout. Drag cards to reorder or use the arrows. Set a goal to zero to disable its alert.</p>
      <p>Gift Diamonds counts reported gift values on Direct TikTok. A plus sign indicates missing values. Creator earnings may differ.</p>
      <div className="row">{goals.map((name,i)=><label key={name}>{name}<input type="number" min="0" value={targets[i]} onChange={e=>save({goals:targets.map((n,j)=>i===j?Math.max(0,Math.floor(Number(e.target.value))):n)})}/></label>)}</div>
      <fieldset className="tileOptions" disabled={layout.locked}>
      {order.map((id,i)=><div key={id} className="pulseLine">
        <label><input type="checkbox" checked={!layout.hidden.includes(id)} onChange={()=>save({hidden:toggle(layout.hidden,id)})}/> {id}</label>
        <label className="tileAlpha">Opacity
          <input type="range" min="30" max="100" step="5" aria-label={id+' opacity'}
            value={layout.opacity?.[id]??100}
            onChange={e=>save({opacity:{...layout.opacity,[id]:Number(e.target.value)}})}/>
          <output>{layout.opacity?.[id]??100}%</output>
        </label>
        <span><select aria-label={id+' size'} value={layout.large?.includes(id)?'large':layout.wide.includes(id)?'wide':'standard'}
          onChange={e=>resize(id,e.target.value)}>
          <option value="standard">Standard</option><option value="wide">Wide</option><option value="large">Large</option>
        </select>
        <button disabled={!i} aria-label={'Move '+id+' earlier'} onClick={()=>move(id,i-1)}>↑</button>
        <button disabled={i===order.length-1} aria-label={'Move '+id+' later'} onClick={()=>move(id,i+1)}>↓</button></span>
      </div>)}
      <button onClick={()=>save({...initial,large:[],opacity:{}})}>Reset selected layout</button>
      </fieldset>
    </details>
    <div role="status" className="pulseGoals">{met.length?'Goal reached · '+met.join('  /  '):''}</div>
    {spike && <div role="status" className="spikeNotice">↑ {latest?.reason}</div>}
    <div className="pulseGrid">{order.filter(id=>!layout.hidden.includes(id)).map(id=>
      <div key={id} draggable={!layout.locked} style={{opacity:(layout.opacity?.[id]??100)/100}} onDragStart={e=>e.dataTransfer.setData('text/plain',id)} onDragOver={e=>e.preventDefault()}
        onDrop={e=>{e.preventDefault();move(e.dataTransfer.getData('text/plain'),order.indexOf(id));}}
        className={[layout.large?.includes(id)?'tileLarge':layout.wide.includes(id)?'tileWide':'',
          spike===id?'tileSpike':'',met.some(m=>m.startsWith(id+' ·'))?'tileGoal':''].join(' ')}>
        <small>{id}</small><strong>{values.get(id)}</strong>
        {id==='Gift Diamonds' && <small>{data?.current?.giftDiamonds==null?'Direct TikTok only':
          data.current.unknownGiftUnits ? 'Units missing a value · '+data.current.unknownGiftUnits.toLocaleString():'Reported gift value'}</small>}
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
