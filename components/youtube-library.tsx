"use client";

import { useMemo, useState } from "react";
import type { YouTubeVideo } from "@/lib/youtube";

function dateLabel(value: string) {
  if (!value) return "VOLTAGE";
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export function YouTubeLibrary({ videos, configured }: { videos: YouTubeVideo[]; configured: boolean }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<YouTubeVideo | null>(null);
  const filtered = useMemo(() => videos.filter((video) => video.title.toLowerCase().includes(query.toLowerCase())), [videos, query]);

  return <>
    <section className="yt-library" aria-label="Vídeos del canal VOLTAGE">
      <div className="yt-library-head">
        <div><span className="eyebrow">EL CANAL, DENTRO DE VOLTAGE</span><h2>Últimos <em>vídeos.</em></h2><p>Todo el contenido público de @voltagerbx, actualizado automáticamente.</p></div>
        <label className="yt-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar en el catálogo" aria-label="Buscar vídeos" /></label>
      </div>
      {!configured ? <div className="yt-empty"><span className="yt-empty-mark">VTE</span><h3>El catálogo está preparado.</h3><p>Falta conectar la clave de YouTube Data API para importar automáticamente los vídeos del canal.</p><small>Configura YOUTUBE_API_KEY en las variables de entorno de Vercel.</small></div> : filtered.length ? <div className="yt-grid">{filtered.map((video, index) => <button className="yt-card" key={video.id} onClick={() => setActive(video)} style={{ "--card-index": index } as React.CSSProperties}>
        <span className="yt-thumb"><img src={video.thumbnail} alt="" loading="lazy"/><span className="yt-card-play">▶</span><span className="yt-card-index">{String(index + 1).padStart(2, "0")}</span></span>
        <span className="yt-card-copy"><strong>{video.title}</strong><small>{dateLabel(video.publishedAt)} <i>·</i> {video.channelTitle}</small></span>
      </button>)}</div> : <div className="yt-empty"><h3>No hay resultados.</h3><p>Prueba con otro término.</p></div>}
      <div className="yt-library-foot"><span>VOLTAGE PLAY <i> / </i> YOUTUBE ARCHIVE</span><a href="https://www.youtube.com/@voltagerbx" target="_blank" rel="noreferrer">VER CANAL EN YOUTUBE ↗</a></div>
    </section>
    {active && <div className="yt-modal" role="dialog" aria-modal="true" aria-label={active.title} onMouseDown={(event) => { if (event.target === event.currentTarget) setActive(null); }}>
      <div className="yt-modal-panel"><div className="yt-modal-top"><div><span>REPRODUCIENDO EN VOLTAGE PLAY</span><strong>{active.title}</strong></div><button onClick={() => setActive(null)} aria-label="Cerrar reproductor">×</button></div><div className="yt-player"><iframe src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&rel=0`} title={active.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div><p>{active.description}</p></div>
    </div>}
  </>;
}
