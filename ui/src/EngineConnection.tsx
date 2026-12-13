import React,{useEffect,useRef,useState} from "react";
const endpoint=(import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? "https://trialbridge.onrender.com/api" : "/api")).replace(/\/+$/, "")+"/health";
export default function EngineConnection({children}:{children:React.ReactNode}){
 const [state,setState]=useState("checking"),[revision,setRevision]=useState(0);
 const active=useRef<AbortController|null>(null);
 const ready=useRef(false);
 async function probe(manual:boolean){
  if(active.current)return;const c=new AbortController();active.current=c;
  if(manual)setState("connecting");const timer=setTimeout(()=>c.abort(),manual?120000:12000);
  try{
   do{
    try{const r=await fetch(endpoint,{signal:c.signal,cache:"no-store"});if(!r.ok)throw Error();const j=await r.json();if(j.ok!==true&&!["ok","up","healthy"].includes(String(j.status).toLowerCase()))throw Error();if(active.current===c){setState("ready");if(!ready.current){ready.current=true;setRevision(v=>v+1)}}return}
    catch{if(!manual||c.signal.aborted)break;await new Promise(r=>setTimeout(r,3000))}
   }while(!c.signal.aborted);
   if(active.current===c){ready.current=false;setState("idle")}
  }finally{clearTimeout(timer);if(active.current===c)active.current=null}
 }
 useEffect(()=>{void probe(false);const interval=setInterval(()=>void probe(false),30000);return()=>{clearInterval(interval);active.current?.abort();active.current=null}},[]);
 return <><section aria-label="Backend connection" style={{margin:"12px auto",maxWidth:1200,padding:"12px 16px",border:"1px solid currentColor",borderRadius:10,background:"transparent",color:"inherit",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><strong role="status" aria-live="polite">{state==="ready"?"Backend connected":state==="connecting"?"Starting backend…":state==="checking"?"Checking backend…":"Analysis engine"}</strong><div style={{display:"flex",alignItems:"center",gap:12}}><a href="https://trialbridge.onrender.com/api/health" target="_blank" rel="noopener noreferrer" style={{color:"inherit",textDecoration:"underline"}}>Open backend ↗</a>{state!=="ready"&&<button type="button" disabled={state==="connecting"} onClick={()=>void probe(true)} style={{border:"1px solid currentColor",borderRadius:7,padding:"8px 14px",background:"transparent",color:"inherit",fontWeight:600,cursor:"pointer"}}>{state==="connecting"?"Connecting…":"Start backend"}</button>}</div></section><React.Fragment key={revision}>{children}</React.Fragment></>;
}
