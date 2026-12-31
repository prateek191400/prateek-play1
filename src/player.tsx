import {createContext,useContext,useEffect,useRef,useState,ReactNode} from 'react';
import {SONGS} from './songs';
import {MediaSession} from '@capgo/capacitor-media-session';
import * as db from './db';import type {Song,Saved,Playlist} from './db';
type Q={list:string[];base:string[];i:number;n:number};
export type Repeat='off'|'all'|'one';
const prefs=(()=>{try{return JSON.parse(localStorage.getItem('ember')||'{}')}catch{return{}}})();
export const audio=new Audio();
const mix=<T,>(a:T[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
function useStore(){
 const [songs,setSongs]=useState<Song[]>([]),[lists,setLists]=useState<Playlist[]>([]),[ready,setReady]=useState(false);
 const [q,setQ]=useState<Q>({list:[],base:[],i:0,n:0});
 const [playing,setPlaying]=useState(false),[msg,setMsg]=useState('');
 const [shuffle,setShuffle]=useState<boolean>(!!prefs.shuffle),[repeat,setRepeat]=useState<Repeat>(prefs.repeat||'off');
 const [volume,setVolume]=useState<number>(prefs.volume??1),[muted,setMuted]=useState(false),[name,setName]=useState<string>(prefs.name==='Listener'?'':prefs.name??''),[birthday,setBirthday]=useState<string>(prefs.birthday??''),[onboarded,setOnboarded]=useState<boolean>(!!prefs.onboarded);
 const want=useRef(false);
 const current=songs.find(s=>s.id===q.list[q.i]);
 const fail=(e:unknown)=>setMsg(e instanceof DOMException&&e.name==='QuotaExceededError'?'Storage is full. Delete some songs and try again.':'Could not save or load your library.');
 useEffect(()=>{Promise.all([db.all<Saved>('songs'),db.all<Playlist>('playlists')]).then(([s,l])=>{setSongs(SONGS.map(([id,title,keys],index)=>{const o=s.find(x=>x.id===id);const folder=index<Math.ceil(SONGS.length/2)?'songs-1':'songs-2';return{id,title,keys,url:`/${folder}/${id}.mp3`,liked:!!o?.liked,plays:o?.plays||0,last:o?.last||0}}));setLists(l)}).catch(fail).finally(()=>setReady(true));navigator.storage?.persist?.();},[]);
 useEffect(()=>{localStorage.setItem('ember',JSON.stringify({shuffle,repeat,volume,name,birthday,onboarded}))},[shuffle,repeat,volume,name,birthday,onboarded]);
 useEffect(()=>{audio.volume=volume;audio.muted=muted},[volume,muted]);
 const save=(s:Song)=>{setSongs(a=>a.map(x=>x.id===s.id?s:x));db.put('songs',{id:s.id,liked:s.liked,plays:s.plays,last:s.last}).catch(fail)};
 const play=()=>{want.current=true;audio.play().catch(e=>{if(e.name!=='AbortError'){setPlaying(false);setMsg('Playback could not start. Tap play again.')}})};
 const pause=()=>{want.current=false;audio.pause()};
 useEffect(()=>{if(!current)return;audio.src=current.url;if(want.current){play();save({...current,plays:current.plays+1,last:Date.now()})}
  MediaSession.setMetadata({title:current.title,artist:'',album:''}).catch(()=>{})},[q.n,current?.id]);
 const go=(i:number)=>{want.current=true;setQ(v=>({...v,i,n:v.n+1}))};
 const restart=()=>{audio.currentTime=0;play()};
 const next=(auto=false)=>{if(auto&&repeat==='one')return restart();if(q.i+1<q.list.length)go(q.i+1);else if(repeat==='all'&&q.list.length)go(0);else{pause();audio.currentTime=0}};
 const prev=()=>audio.currentTime>3||q.i===0?restart():go(q.i-1);
 useEffect(()=>{audio.onended=()=>next(true);const report=(on:boolean)=>{setPlaying(on);MediaSession.setPlaybackState({playbackState:on?'playing':'paused'}).catch(()=>{});position()};
  const position=()=>{if(Number.isFinite(audio.duration))MediaSession.setPositionState({duration:audio.duration,position:audio.currentTime,playbackRate:1}).catch(()=>{})};
  audio.onplay=()=>report(true);audio.onpause=()=>report(false);audio.onseeked=position;audio.onloadedmetadata=position;
  audio.onerror=()=>{if(current){setPlaying(false);setMsg(`"${current.title}" can't be played. Check your connection and try again.`)}};
  MediaSession.setActionHandler({action:'play'},play).catch(()=>{});MediaSession.setActionHandler({action:'pause'},pause).catch(()=>{});
  MediaSession.setActionHandler({action:'nexttrack'},()=>next()).catch(()=>{});MediaSession.setActionHandler({action:'previoustrack'},()=>prev()).catch(()=>{});
  MediaSession.setActionHandler({action:'seekto'},d=>{if(d.seekTime!=null)audio.currentTime=d.seekTime}).catch(()=>{})});
 /** Start a new playback context. Order is kept unless shuffled. */
 const playAll=(ids:string[],start?:string,shuf=shuffle)=>{if(!ids.length)return;setShuffle(shuf);const first=start??(shuf?ids[Math.random()*ids.length|0]:ids[0]);const list=shuf?[first,...mix(ids.filter(x=>x!==first))]:ids;want.current=true;setQ(v=>({list,base:ids,i:list.indexOf(first),n:v.n+1}))};
 const toggle=()=>{if(!current)return playAll(songs.map(s=>s.id));playing?pause():play()};
 const toggleShuffle=()=>{const on=!shuffle;setShuffle(on);setQ(v=>{const id=v.list[v.i];if(on)return{...v,list:[...v.list.slice(0,v.i+1),...mix(v.list.slice(v.i+1))]};const list=[...v.base];return{...v,list,i:Math.max(0,list.indexOf(id))}})};
 const enqueue=(id:string,first=false)=>{if(!q.list.length)return playAll([id]);if(id===current?.id)return;setQ(v=>{const cur=v.list[v.i];const list=v.list.filter(x=>x!==id);const i=list.indexOf(cur);list.splice(first?i+1:list.length,0,id);return{...v,list,i,base:v.base.includes(id)?v.base:[...v.base,id]}});setMsg(first?'Playing next':'Added to queue')};
 const setUpcoming=(u:string[])=>setQ(v=>{const list=[...v.list.slice(0,v.i+1),...u];return{...v,list,base:list}});
 const drop=(id:string)=>setQ(v=>{const at=v.list.indexOf(id),list=v.list.filter(x=>x!==id);return{list,base:v.base.filter(x=>x!==id),i:Math.min(at>-1&&at<v.i?v.i-1:v.i,Math.max(0,list.length-1)),n:v.n}});
 const savePL=(p:Playlist)=>{setLists(a=>a.some(x=>x.id===p.id)?a.map(x=>x.id===p.id?p:x):[...a,p]);db.put('playlists',p).catch(fail)};
 const removePL=(id:string)=>{setLists(a=>a.filter(x=>x.id!==id));db.del('playlists',id).catch(fail)};
 return{songs,lists,ready,q,current,playing,msg,setMsg,shuffle,repeat,volume,muted,name,setName,birthday,setBirthday,onboarded,setOnboarded,setVolume,setMuted,
  cycleRepeat:()=>setRepeat(r=>r==='off'?'all':r==='all'?'one':'off'),seek:(t:number)=>{audio.currentTime=t},
  next,prev,toggle,playAll,go,toggleShuffle,enqueue,setUpcoming,drop,save,savePL,removePL};
}
const Ctx=createContext<ReturnType<typeof useStore>>(null!);
export const PlayerProvider=({children}:{children:ReactNode})=><Ctx.Provider value={useStore()}>{children}</Ctx.Provider>;
export const usePlayer=()=>useContext(Ctx);
/** Only the seek bar re-renders while a song plays. */
export function useTime(){const read=()=>({time:audio.currentTime,dur:audio.duration||0});const [t,set]=useState(read);
 useEffect(()=>{const f=()=>set(read()),ev=['timeupdate','durationchange','emptied'];ev.forEach(e=>audio.addEventListener(e,f));return()=>ev.forEach(e=>audio.removeEventListener(e,f))},[]);return t}
