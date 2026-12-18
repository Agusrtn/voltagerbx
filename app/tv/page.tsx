"use client";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { createClient } from "@/lib/supabase/client";
import { SiteNav, SiteFooter } from "@/components/site-nav";

type Channel = { id:string; name:string; category:string; color:string; streamUrl:string; description:string };
const initial:Channel[] = [
 {id:"vte",name:"VOLTAGE",category:"CANAL PRINCIPAL",color:"#e33b26",streamUrl:"",description:"La señal principal de VOLTAGE."},
 {id:"live",name:"VOLTAGE LIVE",category:"DIRECTOS",color:"#3158e8",streamUrl:"",description:"Eventos y retransmisiones en directo."},
 {id:"music",name:"VOLTAGE MUSIC",category:"MÚSICA",color:"#8c4bd9",streamUrl:"",description:"Sesiones, música y cultura."},
 {id:"plus",name:"VOLTAGE+",category:"EXCLUSIVOS",color:"#d39b35",streamUrl:"",description:"Formatos y contenidos especiales."},
];
const slots=[["09:00","VOLTAGE NEWS","Actualidad y novedades"],["10:00","PLAYLIST VOLTAGE","Música y cultura"],["12:00","VTE SESSIONS","Sesiones especiales"],["14:00","VOLTAGE LIVE","Conexiones en directo"],["16:00","THE PROJECT","Historias y proyectos"],["18:00","VTE PRIME","Lo mejor de VOLTAGE"]];
export default function TVPage(){
 const [channels,setChannels]=useState<Channel[]>(initial);
 useEffect(()=>{let mounted=true;(async()=>{try{const supabase=createClient();const {data,error}=await supabase.from("channels").select("*").order("sort_order");if(!error&&data&&data.length&&mounted){setChannels(data.map((c:any)=>({id:c.id,name:c.name,category:c.category,color:c.color,streamUrl:c.stream_url,description:c.description})));return}}catch{}try{const saved=localStorage.getItem("voltage_channels");if(saved&&mounted)setChannels(JSON.parse(saved))}catch{}})();return()=>{mounted=false}},[]);
 const [active,setActive]=useState("vte"),[mode,setMode]=useState<"player"|"mosaic"|"guide">("player");
 const current=channels.find(c=>c.id===active)||channels[0];
 const liveCount=channels.filter(c=>c.streamUrl).length;
 return <main className="tv-page"><div className="tv-top"><SiteNav active="tv"/><div className="tv-brandline"><span>VOLTAGE BROADCAST NETWORK</span><span>EST. 2026&nbsp; / &nbsp;GALICIA</span></div></div>
 <section className="tv-wrap">
  <div className="tv-heading"><div><span className="section-kicker">VOLTAGE / TELEVISIÓN</span><h1>Tu señal.<br/><em>Tu universo.</em></h1></div><div className="tv-heading-side"><span className="on-air"><i/> ON AIR</span><p>Una nueva forma de vivir el entretenimiento.<br/>Directos, formatos y contenido original.</p></div></div>
  <div className="tv-toolbar"><div className="tv-tabs"><button className={mode==="player"?"selected":""} onClick={()=>setMode("player")}>REPRODUCTOR</button><button className={mode==="mosaic"?"selected":""} onClick={()=>setMode("mosaic")}>MOSAICO</button><button className={mode==="guide"?"selected":""} onClick={()=>setMode("guide")}>PROGRAMACIÓN</button></div><span className="tv-signal">{liveCount?`${liveCount} SEÑALES CONFIGURADAS`:"SEÑAL EN CONFIGURACIÓN"}</span></div>
  {mode==="player"&&<div className="tv-layout"><section className="screen-column"><div className="tv-screen">{current?.streamUrl?<video key={current.id} controls autoPlay playsInline src={current.streamUrl}/>:<div className="screen-placeholder"><div className="screen-gridlines"/><div className="screen-logo"><span>V</span><b>VOLTAGE<span>.</span></b></div><p>{current?.name||"VOLTAGE"} <i/> {current?.category}</p><small>LA SEÑAL ESTÁ PREPARADA PARA EMITIR</small></div>}<div className="screen-corner">VTE / 001</div></div>
    <div className="now-playing"><div><span className="section-kicker">REPRODUCIENDO AHORA</span><h2>{current?.name}</h2><p>{current?.description}</p></div><span className="on-air"><i/> LIVE</span></div>
   </section><aside className="channel-panel"><div className="panel-title"><span>CANALES</span><span>0{channels.length}</span></div>{channels.map((c,i)=><button key={c.id} onClick={()=>setActive(c.id)} className={`channel-row ${active===c.id?"channel-active":""}`}><span className="channel-number">0{i+1}</span><span className="channel-symbol" style={{background:c.color}}>V</span><span className="channel-info"><b>{c.name}</b><small>{c.category}</small></span><span className="channel-arrow">↗</span></button>)}<div className="channel-note">Los canales se pueden configurar desde el panel de administración.</div><Link className="admin-shortcut" href="/admin">ADMINISTRAR CANALES ↗</Link></aside></div>}
  {mode==="mosaic"&&<div className="mosaic-grid">{channels.map((c,i)=><button key={c.id} className="mosaic-tile" onClick={()=>{setActive(c.id);setMode("player")}}><div className="mosaic-art" style={{"--tile":c.color} as CSSProperties}><span>V</span><small>VOLTAGE / 0{i+1}</small></div><div><b>{c.name}</b><span>ABRIR CANAL ↗</span></div></button>)}</div>}
  {mode==="guide"&&<div className="guide-panel"><div className="guide-head"><span>HORA</span><span>PROGRAMA</span><span>DESCRIPCIÓN</span><span>CANAL</span></div>{slots.map((s,i)=><div className="guide-row" key={s[0]}><b>{s[0]}</b><strong>{s[1]}</strong><span>{s[2]}</span><span className="guide-channel">{channels[i%channels.length]?.name}</span></div>)}</div>}
  <section className="tv-lower"><div><span className="section-kicker">VOLTAGE ORIGINALS</span><h2>Siempre hay<br/><em>algo que ver.</em></h2></div><div className="tv-lower-copy"><p>Una plataforma para descubrir nuestros proyectos, seguir los eventos en directo y disfrutar de contenidos creados por VOLTAGE.</p><Link className="tv-outline" href="/eventos">DESCUBRIR EVENTOS ↗</Link></div></section>
 </section><div className="tv-bottom"><SiteFooter/></div></main>
}
