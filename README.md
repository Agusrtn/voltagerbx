# VOLTAGE

Plataforma audiovisual construida con Next.js 15, React 19 y Supabase.

## Aplicación React de televisión

La implementación Vite/React de la TV 24/7 se encuentra en `react-tv/`; esta carpeta conserva la aplicación Next.js existente en la raíz.

Para ejecutarla localmente:

```bash
cd react-tv
npm install
npm run dev
```

## Secciones
- `/` — portal principal VOLTAGE.
- `/tv` — canales y emisiones en directo.
- `/play` — experiencia de catálogo bajo demanda (VOLTAGE PLAY).
- `/admin` — control de canales (requiere `profiles.role = 'admin'`).
- `/login` y `/register` — autenticación Supabase.

## Configuración
Copia `.env.example` a `.env.local` y define:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (puedes poner aquí la publishable key `sb_publishable_...` si el proyecto Supabase usa las claves nuevas).

En Supabase SQL Editor ejecuta `supabase/schema.sql`. El esquema añade las tablas de catálogo, temporadas, episodios y progreso de VOLTAGE PLAY, con políticas RLS.

## Desarrollo
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## YouTube — VOLTAGE PLAY
La página `/play` incorpora un catálogo conectado al canal `@voltagerbx`. La lista se actualiza en servidor cada 30 minutos y el reproductor se abre dentro de VOLTAGE mediante el embed oficial de YouTube.

1. En Google Cloud Console, crea/selecciona un proyecto y habilita **YouTube Data API v3**.
2. Crea una API key y restríngela a YouTube Data API v3.
3. Añade `YOUTUBE_API_KEY` en `.env.local` y en Vercel → Project → Settings → Environment Variables.
4. Mantén `YOUTUBE_CHANNEL_HANDLE=@voltagerbx` (o cambia el handle si el canal cambia).
5. Haz un nuevo deploy. No uses `NEXT_PUBLIC_` para la API key: solo se consulta desde el servidor.

Sin la API key, la página muestra un estado de configuración y no inventa contenido. La integración usa `channels.list` para resolver la playlist de subidas y `playlistItems.list` para recuperar vídeos públicos.
