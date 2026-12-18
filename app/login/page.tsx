 "use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { const supabase=createClient(); const {error}=await supabase.auth.signInWithPassword({email,password}); if(error) throw error; window.location.href="/dashboard"; }
    catch(err) { setMessage(err instanceof Error ? err.message : "No se pudo iniciar sesión."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><Link className="brand auth-brand" href="/"><span className="brand-mark">V</span> VOLTAGE<span className="brand-dot">.</span></Link><section className="auth-card"><span className="section-kicker">VOLTAGE / MEMBERS</span><h1>Welcome<br /><span className="muted">back.</span></h1><p>Accede a tu espacio dentro de VOLTAGE.</p><form onSubmit={submit}><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="tu@email.com"/></label><label>Contraseña<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/></label><button className="form-button" disabled={busy}>{busy?"ENTRANDO…":"INICIAR SESIÓN ↗"}</button></form>{message&&<p className="form-message">{message}</p>}<p className="auth-switch">¿Aún no tienes cuenta? <Link href="/register">Crear cuenta</Link></p></section><span className="auth-foot">VOLTAGE — PRIVATE ACCESS</span></main>;
}