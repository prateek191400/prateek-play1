import {useState,ReactNode} from 'react';
import {Play,Pause,Bookmark,MoreHorizontal,Music2} from 'lucide-react';
import {usePlayer} from './player';import type {Song} from './db';
export const Art=({className=''}:{className?:string})=><span className={'art '+className}><Music2/></span>;
export const Btn=({label,onClick,children,className=''}:{label:string;onClick:()=>void;children:ReactNode;className?:string})=><button aria-label={label} title={label} className={'round '+className} onClick={e=>{e.stopPropagation();onClick()}}>{children}</button>;
export function Row({s,ctx,onRemove}:{s:Song;ctx:string[];onRemove?:()=>void}){
 const p=usePlayer(),[menu,set]=useState(false),on=p.current?.id===s.id;
 const start=()=>on?p.toggle():p.playAll(ctx,s.id);
 return<div><div className={'glass row '+(on?'on':'')} onClick={start}>
  <Art className="thumb"/><div className="grow min-w-0"><b>{s.title}</b></div>
  <Btn label={s.liked?'Unlike':'Like'} onClick={()=>p.save({...s,liked:!s.liked})}><Bookmark size={17} fill={s.liked?'#e0264c':'none'}/></Btn>
  <Btn label="More options" onClick={()=>set(!menu)}><MoreHorizontal size={17}/></Btn>
  <Btn label={on&&p.playing?'Pause':'Play'} onClick={start}>{on&&p.playing?<Pause size={17}/>:<Play size={17} fill="white"/>}</Btn></div>
  {menu&&<div className="flex flex-wrap gap-2 p-2">
   <button className="chip" onClick={()=>{p.enqueue(s.id,true);set(false)}}>Play next</button>
   <button className="chip" onClick={()=>{p.enqueue(s.id);set(false)}}>Add to queue</button>
   <select className="chip" aria-label="Add to playlist" value="" onChange={e=>{const l=p.lists.find(x=>x.id===e.target.value);if(l&&!l.ids.includes(s.id))p.savePL({...l,ids:[...l.ids,s.id]});p.setMsg('Added to '+l?.name);set(false)}}><option value="">{p.lists.length?'Add to playlist':'Create a playlist in Library first'}</option>{p.lists.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select>
   {onRemove&&<button className="chip" onClick={onRemove}>Remove from playlist</button>}</div>}</div>;
}
