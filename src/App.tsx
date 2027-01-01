
import {useEffect,useState} from 'react';
import {AnimatePresence,motion} from 'framer-motion';
import {Home,Search,Library,User,SlidersHorizontal,Play,Pause,Shuffle,ArrowLeft,Bookmark} from 'lucide-react';
import {usePlayer} from './player';
import {Art,Btn,Row} from './ui';
import NowPlaying from './NowPlaying';
import {Welcome,Dialog,Details,type Ask} from './Welcome';
import type {Song,Playlist} from './db';

const tabs=[['home',Home],['search',Search],['library',Library],['profile',User]] as const;

export default function App(){
 const p=usePlayer();

 const [tab,setTab]=useState('home');
 const [open,setOpen]=useState<string|null>(null);
 const [full,setFull]=useState(false);
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('All');
 const [az,setAz]=useState(false);
 const [ask,setAsk]=useState<Ask|null>(null);

 useEffect(()=>{
  if(!p.msg)return;
  const t=setTimeout(()=>p.setMsg(''),3500);
  return()=>clearTimeout(t);
 },[p.msg]);

 const ids=(a:Song[])=>a.map(s=>s.id);

 const rows=(a:Song[])=>(
  <div className="stack">
   {a.map(s=><Row key={s.id} s={s} ctx={ids(a)}/>)}
  </div>
 );

 const byId=(a:string[])=>a.flatMap(i=>p.songs.find(s=>s.id===i)??[]);
 const liked=p.songs.filter(s=>s.liked);
 const recent=p.songs.filter(s=>s.last).sort((a,b)=>b.last-a.last);
 const top=[...p.songs].sort((a,b)=>b.plays-a.plays);

 const view=(t:string)=>{
  setTab(t);
  setOpen(null);
 };

 const newPL=()=>setAsk({
  title:'New playlist',
  value:'',
  ok:'Create',
  run:name=>p.savePL({id:crypto.randomUUID(),name,ids:[]})
 });

 const plRow=(l:Playlist)=>(
  <div key={l.id} className="glass row" onClick={()=>setOpen(l.id)}>
   <Art className="thumb"/>
   <div className="grow min-w-0">
    <b>{l.name}</b>
    <small>{l.ids.length} songs</small>
   </div>
   <Btn label={'Play '+l.name} onClick={()=>p.playAll(l.ids,undefined,false)}>
    <Play size={17} fill="white"/>
   </Btn>
  </div>
 );

 const controls=(a:string[])=>(
  <div className="flex gap-2 my-3">
   <button className="chip on" disabled={!a.length} onClick={()=>p.playAll(a,undefined,false)}>Play all</button>
   <button className="chip" disabled={!a.length} onClick={()=>p.playAll(a,undefined,true)}>
    <Shuffle size={16} className="inline mr-2"/>Shuffle
   </button>
  </div>
 );

 const rail=(title:string,a:Song[])=>a.length>0&&(
  <>
   <h2>{title}</h2>
   <div className="rail">
    {a.slice(0,10).map(s=>(
     <div key={s.id} className="glass card" onClick={()=>p.playAll(ids(a),s.id)}>
      <Art className="cover"/>
      <Btn label={s.liked?'Unlike':'Like'} className="fav" onClick={()=>p.save({...s,liked:!s.liked})}>
       <Bookmark size={16} fill={s.liked?'#e0264c':'none'}/>
      </Btn>
      <div className="flex items-center gap-2">
       <div className="grow min-w-0"><b>{s.title}</b></div>
       <Btn label="Play" onClick={()=>p.playAll(ids(a),s.id)}>
        <Play size={16} fill="white"/>
       </Btn>
      </div>
     </div>
    ))}
   </div>
  </>
 );

 const pl=p.lists.find(l=>l.id===open);
 const q=query.trim().toLowerCase();
 const has=(t:string)=>t.toLowerCase().includes(q);
 const hits=p.songs.filter(s=>has(s.title)||has(s.keys));
 const plHits=p.lists.filter(l=>has(l.name));
 const shown=filter==='Liked'?liked:filter==='Recent'?recent:top;

 let body;

 if(pl){
  const a=byId(pl.ids);

  body=(
   <>
    <header>
     <Btn label="Back" onClick={()=>setOpen(null)}><ArrowLeft/></Btn>
     <b>{pl.name}</b>
     <span className="w-11"/>
    </header>

    <Art className="hero"/>
    {controls(ids(a))}

    <div className="flex gap-2 flex-wrap mb-3">
     <button className="chip" onClick={()=>setAsk({
      title:'Rename playlist',
      value:pl.name,
      ok:'Save',
      run:name=>p.savePL({...pl,name})
     })}>Rename</button>

     <button className="chip" onClick={()=>setAsk({
      title:`Delete “${pl.name}”?`,
      ok:'Delete',
      run:()=>{
       p.removePL(pl.id);
       setOpen(null);
      }
     })}>Delete playlist</button>
    </div>

    <div className="stack">
     {a.map(s=>(
      <Row key={s.id} s={s} ctx={ids(a)}
       onRemove={()=>p.savePL({...pl,ids:pl.ids.filter(x=>x!==s.id)})}/>
     ))}
    </div>

    {!a.length&&(
     <p className="empty">
      No songs yet. Open a song’s ••• menu and choose Add to playlist.
     </p>
    )}
   </>
  );
 }

 else if(tab==='home'){
  body=(
   <>
    <header>
     <button className="glass pill" onClick={()=>view('profile')}>
      <span className="avatar">{Array.from(p.name.trim()||'Listener')[0]}</span>
      <span>
       <small>Welcome back</small>
       <b>{p.name.trim()||'Listener'}</b>
      </span>
     </button>
    </header>

    <div className="flex gap-3">
     <button className="glass search grow" onClick={()=>view('search')}>
      <Search size={18}/>Search here...
     </button>
     <Btn label={az?'Sort by most played':'Sort A to Z'} className={az?'on':''} onClick={()=>setAz(!az)}>
      <SlidersHorizontal size={20}/>
     </Btn>
    </div>

    <div className="rail my-3">
     {['All','Liked','Recent'].map(f=>(
      <button key={f} className={'chip '+(filter===f?'on':'')} onClick={()=>setFilter(f)}>
       {f}
      </button>
     ))}
    </div>

    {filter!=='All'||az ? (
     shown.length ? rows(az?[...shown].sort((a,b)=>a.title.localeCompare(b.title)):shown) :
     <p className="empty">Nothing here yet.</p>
    ) : (
     <>
      {top.length>0 ? (
       <div className="stacked">
        <div className="trend" onClick={()=>p.playAll(ids(top),top[0].id)}>
         <Art className="fill"/>
         <span className="chip tag">Trending</span>
         <div className="caption">
          <div className="min-w-0 grow"><b>{top[0].title}</b></div>
          <Btn label="Play trending" onClick={()=>p.playAll(ids(top),top[0].id)}>
           <Play fill="white"/>
          </Btn>
         </div>
        </div>
       </div>
      ) : (
       <p className="empty">Your songs are loading...</p>
      )}

      <div className="flex justify-between items-center">
       <h2>Top play list</h2>
       <button className="muted" onClick={()=>view('library')}>View all</button>
      </div>

      <div className="stack">
       {p.lists.length ? p.lists.slice(0,3).map(plRow) :
        <button className="chip" onClick={newPL}>Create your first playlist</button>}
      </div>

      {rail('Trending songs',top)}
      {rail('Recently played',recent)}
      {rail('Recommended for you',[...p.songs].sort((a,b)=>a.plays-b.plays))}
     </>
    )}
   </>
  );
 }

 else if(tab==='search'){
  body=(
   <>
    <h1>Search</h1>
    <input autoFocus className="glass search w-full" placeholder="Search songs or playlists" value={query} onChange={e=>setQuery(e.target.value)}/>
    <div className="stack mt-3">{q&&plHits.map(plRow)}</div>
    {q?rows(hits):rows(p.songs)}
    {(q?!hits.length&&!plHits.length:!p.songs.length)&&(
     <div className="glass empty">
      <h2>No results found</h2>
      <p>Try a different song name.</p>
     </div>
    )}
   </>
  );
 }

 else if(tab==='library'){
  body=(
   <>
    <h1>Library</h1>
    <div className="flex gap-2 flex-wrap">
     <button className="chip" onClick={newPL}>New playlist</button>
    </div>
    <h2>Playlists</h2>
    <div className="stack">
     {p.lists.map(plRow)}
     {!p.lists.length&&<p className="muted">No playlists yet.</p>}
    </div>
    <h2>Liked songs</h2>
    {controls(ids(liked))}
    {rows(liked)}
    <h2>All songs</h2>
    {rows(p.songs)}
   </>
  );
 }

 else {
  body=(
   <>
    <h1>Profile</h1>
    <Details/>
    <h2>Playback</h2>
    <div className="flex gap-2 flex-wrap">
     <button className={'chip '+(p.shuffle?'on':'')} onClick={p.toggleShuffle}>
      Shuffle {p.shuffle?'on':'off'}
     </button>
     <button className="chip" onClick={p.cycleRepeat}>
      Repeat {p.repeat}
     </button>
    </div>
    <label className="block mt-3">
     Volume
     <input className="w-full" type="range" min={0} max={1} step={.05} value={p.volume} onChange={e=>p.setVolume(+e.target.value)}/>
    </label>
    <h2>About</h2>
    <p className="muted">Version 1.0</p>
   </>
  );
 }

 const c=p.current;

 if(!p.onboarded)return <Welcome/>;

 return(
  <div className="app">
   <nav>
    {tabs.map(([t,I])=>(
     <button key={t} className={tab===t?'on':''} onClick={()=>view(t)}>
      <I size={22}/>
      <span>{t[0].toUpperCase()+t.slice(1)}</span>
     </button>
    ))}
   </nav>

   <main>
    <motion.div key={open??tab} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>
     {p.ready?body:<p className="empty">Loading your library…</p>}
    </motion.div>
   </main>

   {c&&(
    <div className="glass mini" onClick={()=>setFull(true)} role="button" tabIndex={0}
     onKeyDown={e=>e.key==='Enter'&&setFull(true)}>
     <Art className="thumb"/>
     <div className="grow min-w-0"><b>{c.title}</b></div>
     <Btn label={p.playing?'Pause':'Play'} onClick={p.toggle}>
      {p.playing?<Pause/>:<Play fill="white"/>}
     </Btn>
    </div>
   )}

   <AnimatePresence>
    {full&&<NowPlaying close={()=>setFull(false)}/>}
   </AnimatePresence>

   {ask&&<Dialog ask={ask} close={()=>setAsk(null)}/>}
   {p.msg&&<div role="status" className="toast">{p.msg}</div>}
  </div>
 );
}
