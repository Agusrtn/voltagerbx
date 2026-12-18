 "use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Dashboard() {
  const [user,setUser]=useState<{email?:string;name?:string}|null>(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{ const supabase=createClient(); supabase.auth.getUser().then(({data})=>{ if(!data.user){window.location.href="/login";return;} setUser({email:data.user.email,name:data.user.user_metadata?.full_name||"Miembro"}); setLoading(false); }); },[]);
  async function logout(){const supabase=createClient();await supabase.auth.signOut();window.location.href="/";}
  if(loading)return <main className="dashboard"><p className="muted">Cargando tu espacio…</p></main>;
  return <main className="dashboard"><nav className="nav"><Link className="brand" href="/"><span className="brand-mark">V</span> VOLTAGE<span className="brand-dot">.</span></Link><button className="logout" onClick={logout}>Cerrar sesión ↗</button></nav><section className="dash-welcome"><span className="section-kicker">VOLTAGE / MEMBER AREA</span><h1>Hola, {user?.name}<span className="red">.</span></h1><p>Este es tu espacio dentro del universo VOLTAGE.</p><div className="dash-grid"><article><span>CUENTA</span><h2>Activa</h2><p>{user?.email}</p></article><article><span>ACCESO</span><h2>Miembro</h2><p>Tu perfil está conectado correctamente.</p></article><article><span>PRÓXIMAMENTE</span><h2>Tu espacio</h2><p>Novedades, proyectos y herramientas de VOLTAGE.</p></article></div></section></main>;
}