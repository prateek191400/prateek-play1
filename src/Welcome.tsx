import {useState} from 'react';import {motion} from 'framer-motion';import {usePlayer} from './player';
const today=new Date().toLocaleDateString('en-CA');
export function Welcome(){
 const p=usePlayer(),[name,setName]=useState(''),[day,setDay]=useState(''),[hello,setHello]=useState(false);
 if(hello)return<motion.div className="welcome" initial={{opacity:1}} animate={{opacity:[1,1,0]}} transition={{duration:3.4,times:[0,.82,1]}} onAnimationComplete={()=>p.setOnboarded(true)}>
  <motion.p initial={{opacity:0,letterSpacing:'.6em'}} animate={{opacity:1,letterSpacing:'.3em'}} transition={{duration:1.2}}>WELCOME</motion.p>
  <motion.h1 initial={{opacity:0,y:24,scale:.94}} animate={{opacity:1,y:0,scale:1}} transition={{delay:.7,duration:1}}>{name.trim()}</motion.h1>
  <motion.i initial={{scaleX:0}} animate={{scaleX:1}} transition={{delay:1.2,duration:1}}/></motion.div>;
 return<form className="welcome" onSubmit={e=>{e.preventDefault();if(!name.trim()||!day)return;p.setName(name.trim());p.setBirthday(day);setHello(true)}}>
  <label>What should we call you?<input className="glass search" value={name} maxLength={24} required placeholder="Your name" onChange={e=>setName(e.target.value)}/></label>
  <label>When’s your birthday?<input className="glass search" type="date" value={day} max={today} required onChange={e=>setDay(e.target.value)}/></label>
  <button className="chip on" disabled={!name.trim()||!day}>Continue</button></form>;
}
export function Details(){
 const p=usePlayer(),[name,setName]=useState(p.name),[day,setDay]=useState(p.birthday);
 return<form className="glass empty flex flex-col gap-3 text-left" onSubmit={e=>{e.preventDefault();p.setName(name.trim());p.setBirthday(day);p.setMsg('Saved')}}>
  <label>Your name<input className="glass search w-full mt-2" value={name} maxLength={24} required onChange={e=>setName(e.target.value)}/></label>
  <label>Birthday<input className="glass search w-full mt-2" type="date" value={day} max={today} onChange={e=>setDay(e.target.value)}/></label>
  <button className="chip on" disabled={!name.trim()}>Save</button></form>;
}
export type Ask={title:string;ok:string;value?:string;run:(v:string)=>void};
export function Dialog({ask,close}:{ask:Ask;close:()=>void}){
 const [v,set]=useState(ask.value??''),text=ask.value!==undefined;
 return<div className="scrim" onClick={close}><form role="dialog" aria-modal="true" className="sheet" onClick={e=>e.stopPropagation()} onKeyDown={e=>e.key==='Escape'&&close()} onSubmit={e=>{e.preventDefault();if(text&&!v.trim())return;ask.run(v.trim());close()}}>
  <h2>{ask.title}</h2>{text&&<input autoFocus className="glass search w-full" value={v} maxLength={40} placeholder="Playlist name" onChange={e=>set(e.target.value)}/>}
  <div className="flex gap-2 justify-end mt-4"><button type="button" className="chip" onClick={close}>Cancel</button><button className="chip on" autoFocus={!text} disabled={text&&!v.trim()}>{ask.ok}</button></div></form></div>;
}
