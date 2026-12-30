export type Song={id:string;title:string;keys:string;url:string;liked:boolean;plays:number;last:number};
export type Saved={id:string;liked:boolean;plays:number;last:number};
export type Playlist={id:string;name:string;ids:string[]};
type S='songs'|'playlists';
let p:Promise<IDBDatabase>|undefined;
const open=()=>p??=new Promise((ok,no)=>{const r=indexedDB.open('ember',1);r.onupgradeneeded=()=>{r.result.createObjectStore('songs',{keyPath:'id'});r.result.createObjectStore('playlists',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function tx<T>(s:S,mode:IDBTransactionMode,f:(o:IDBObjectStore)=>IDBRequest){const d=await open();return new Promise<T>((ok,no)=>{const t=d.transaction(s,mode),r=f(t.objectStore(s));t.oncomplete=()=>ok(r.result);t.onabort=t.onerror=()=>no(t.error)})}
export const all=<T,>(s:S)=>tx<T[]>(s,'readonly',o=>o.getAll());
export const put=(s:S,v:Saved|Playlist)=>tx(s,'readwrite',o=>o.put(v));
export const del=(s:S,id:string)=>tx(s,'readwrite',o=>o.delete(id));
export const clear=(s:S)=>tx(s,'readwrite',o=>o.clear());
