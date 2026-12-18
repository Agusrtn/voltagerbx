import Link from "next/link";
export function SiteNav({ active = "" }: { active?: string }) {
  return <header className="site-header glass-nav"><Link className="brand" href="/"><span className="brand-mark">V</span> VOLTAGE<span className="brand-dot">.</span></Link>
    <nav className="site-links"><Link className={active==="tv"?"active":""} href="/tv">TV</Link><Link className={active==="play"?"active":""} href="/play">PLAY</Link><Link className={active==="proyectos"?"active":""} href="/proyectos">Proyectos</Link><Link className={active==="eventos"?"active":""} href="/eventos">Eventos</Link><Link className={active==="noticias"?"active":""} href="/noticias">Noticias</Link></nav>
    <Link className="site-account" href="/dashboard">MI CUENTA <span>↗</span></Link>
  </header>;
}
export function SiteFooter(){return <footer className="site-footer"><Link className="brand" href="/"><span className="brand-mark">V</span> VOLTAGE<span className="brand-dot">.</span></Link><span>© {new Date().getFullYear()} VOLTAGE GROUP</span><span>MEDIA · ENTERTAINMENT · DIGITAL</span></footer>}
