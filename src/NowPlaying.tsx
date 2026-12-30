import {useState} from 'react';import {Reorder,motion} from 'framer-motion';
import {ArrowLeft,Bookmark,Shuffle,SkipBack,SkipForward,Play,Pause,Repeat,Repeat1,ListMusic,Volume2,VolumeX,X,GripVertical} from 'lucide-react';
import {usePlayer,useTime} from './player';import {Art,Btn} from './ui';
const fmt=(t:number)=>`${t/60|0}:${String(t%60|0).padStart(2,'0')}`;
export default function NowPlaying({close}:{close:()=>void}){
 const {time,dur}=useTime(),p=usePlayer(),s=p.current,[queue,setQueue]=useState(false);
 const find=(id?:string)=>p.songs.find(x=>x.id===id);
 const upcoming=p.q.list.slice(p.q.i+1),seed=s?s.id.charCodeAt(0)+s.id.charCodeAt(1):1;
 return<motion.section className="now" initial={{y:'100%'}} animate={{y:0}} exit={{y:'100%'}} transition={{type:'tween',duration:.3}}>
  <header><Btn label="Back" onClick={()=>queue?setQueue(false):close()}><ArrowLeft/></Btn><b>{queue?'Queue':''}</b>
   {s?<Btn label={s.liked?'Unlike':'Like'} onClick={()=>p.save({...s,liked:!s.liked})}><Bookmark fill={s.liked?'#e0264c':'none'}/></Btn>:<span/>}</header>
  {!s?<p className="empty">Nothing is playing. Pick a song to start.</p>:queue?<div className="grow overflow-y-auto">
    <div className="glass row on"><Art className="thumb"/><div className="grow min-w-0"><b>{s.title}</b><small>Now playing</small></div></div>
    <div className="flex justify-between items-center my-3"><b>Up next</b><button className="chip" onClick={()=>p.setUpcoming([])}>Clear queue</button></div>
    <Reorder.Group axis="y" values={upcoming} onReorder={p.setUpcoming}>{upcoming.map(id=>{const x=find(id);return x&&<Reorder.Item key={id} value={id} className="glass row touch-none"><GripVertical size={18}/><div className="grow min-w-0" onClick={()=>p.go(p.q.list.indexOf(id))}><b>{x.title}</b></div><Btn label="Remove from queue" onClick={()=>p.drop(id)}><X size={16}/></Btn></Reorder.Item>})}</Reorder.Group>
    {!upcoming.length&&<p className="empty">No upcoming songs.</p>}</div>
  :<><h1 className="title">{s.title}</h1>
    <div className="stage"><Art className="side left"/><div className={'rings '+(p.playing?'glow':'')}><Art className="disc"/></div><Art className="side right"/></div></>}
  <div className="glass panel">
   <div className={'wave '+(p.playing?'live':'')}>{Array.from({length:48},(_,k)=><i key={k} className={k/48<time/(dur||1)?'done':''} style={{height:`${25+((k*seed*37)%75)}%`,animationDelay:`${k%8*.12}s`}}/>)}
    <input aria-label="Seek" type="range" min={0} max={dur||0} step={.1} value={time} onChange={e=>p.seek(+e.target.value)}/></div>
   <div className="flex justify-between text-xs"><span>{fmt(time)}</span><span>{fmt(dur)}</span></div>
   <div className="flex justify-between items-center mt-2">
    <Btn label="Shuffle" className={p.shuffle?'on':''} onClick={p.toggleShuffle}><Shuffle size={18}/></Btn>
    <Btn label="Previous" onClick={p.prev}><SkipBack size={20}/></Btn>
    <Btn label={p.playing?'Pause':'Play'} className="big" onClick={p.toggle}>{p.playing?<Pause size={26}/>:<Play size={26} fill="white"/>}</Btn>
    <Btn label="Next" onClick={()=>p.next()}><SkipForward size={20}/></Btn>
    <Btn label={'Repeat '+p.repeat} className={p.repeat!=='off'?'on':''} onClick={p.cycleRepeat}>{p.repeat==='one'?<Repeat1 size={18}/>:<Repeat size={18}/>}</Btn></div>
   <div className="flex items-center gap-3 mt-3"><Btn label={p.muted?'Unmute':'Mute'} onClick={()=>p.setMuted(!p.muted)}>{p.muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</Btn>
    <input className="grow" aria-label="Volume" type="range" min={0} max={1} step={.05} value={p.volume} onChange={e=>p.setVolume(+e.target.value)}/>
    <Btn label="Queue" className={queue?'on':''} onClick={()=>setQueue(!queue)}><ListMusic size={18}/></Btn></div>
  </div></motion.section>;
}
