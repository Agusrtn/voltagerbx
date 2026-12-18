 "use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function Register() {
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { const supabase=createClient(); const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name}}}); if(error) throw error; setMessage("Cuenta creada. Revisa tu correo para confirmar el registro."); }
    catch(err) { setMessage(err instanceof Error ? err.message : "No se pudo crear la cuenta."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><Link className="brand auth-brand" href="/"><span className="brand-mark">V</span> VOLTAGE<span className="brand-dot">.</span></Link><section className="auth-card"><span className="section-kicker">VOLTAGE / MEMBERS</span><h1>Join the<br /><span className="muted">movement.</span></h1><p>Crea tu cuenta para acceder a la comunidad VOLTAGE.</p><form onSubmit={submit}><label>Nombre<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Tu nombre"/></label><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="tu@email.com"/></label><label>Contraseña<input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo 8 caracteres"/></label><button className="form-button" disabled={busy}>{busy?"CREANDO…":"CREAR CUENTA ↗"}</button></form>{message&&<p className="form-message">{message}</p>}<p className="auth-switch">¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link></p></section><span className="auth-foot">VOLTAGE — PRIVATE ACCESS</span></main>;
}