# atls

**Tu atlas personal de lugares visitados.** Un mapa mundial oscuro para marcar los países, ciudades y puntos que has visitado, ver fotos reales de cada sitio con su autoría y guardar tus notas en un atlas privado.

![atls — atlas personal de lugares visitados](public/images/og-cover.jpg)

## Qué hace

- **Mapa mundial propio** con MapLibre y teselas vectoriales de [OpenFreeMap](https://openfreemap.org) (OpenStreetMap): estilo monocromo oscuro, retícula cada 30°, fronteras finas y etiquetas en español.
- **Tres formas de marcar** un lugar:
  - **Países** (relleno marrón claro `kraft`).
  - **Ciudades** y **lugares/puntos** libres (rombos sobre el mapa).
  - Marcar una ciudad o un lugar cuenta automáticamente su país como visitado (suma al porcentaje y lo agrupa en la lista). En el mapa, un país con ciudades visitadas pero sin marcar el país entero se muestra **rayado** en diagonal: se distingue sin depender solo del color.
- **Selección directa en el mapa**: pulsa un país o, con más zoom, una ciudad o punto (geocodificación inversa con Nominatim). El botón superior derecho sobre el zoom (+/−) desenfoca la selección y vuelve a la vista mundial.
- **Buscador accesible** (Mantine `Combobox`): Photon como fuente principal, con respaldo en Nominatim para exónimos en español («Kioto», «Nueva York», «Torre Eiffel»). Resultados agrupados en Países · Ciudades · Lugares.
- **Panel de lugar** con hoja de contactos de fotos de **Wikidata + Wikimedia Commons**, siempre con autor, licencia y enlace al archivo original.
- **Nota y fecha de visita** opcionales por lugar.
- **Lista de lugares visitados jerárquica**: cada país agrupa debajo sus ciudades y lugares, con buscador, filtro por tipo, ordenación y cifras compactas en mono (`N PAÍSES · N CIUDADES · X % DEL MUNDO`). En móvil la lista ocupa todo el alto disponible y su scroll no arrastra la página.
- **Login solo con Google** (Firebase Auth). La primera vez que entras te pide un **nombre visible**, que se guarda en tu perfil (`users/{uid}`) y es el que se muestra en la app. Sin Firebase configurado queda el **modo demo** local.
- **Diseño editorial** plano: tinta cálida casi negra, papel, arena y un único acento `kraft`; tipografía Spectral + Atkinson Hyperlegible + IBM Plex Mono; esquinas de 2 px, sin sombras ni degradados (salvo la barra flotante *liquid glass* del móvil).
- **Responsive y accesible**: en móvil la hoja de detalle es arrastrable y la navegación inferior Mapa/Lista es una barra flotante de vidrio esmerilado; Lista es una página propia (`/lista`). En escritorio hay panel lateral y lista colapsables; atajos de teclado, `aria-live`, objetivos táctiles amplios y `prefers-reduced-motion`.

## Stack

| Pieza | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Estilos | Tailwind CSS v4 con tokens propios (`@theme`) |
| Mapa | MapLibre GL JS + `react-map-gl/maplibre` + OpenFreeMap |
| Buscador | Mantine `Combobox` (solo capa de componentes; el resto es UI propia) |
| Estado | Zustand (selección) + hooks propios (lugares) |
| Autenticación y datos | Firebase Auth (solo Google) y Cloud Firestore; respaldo `localStorage` en modo demo |
| Animación | `motion` para la hoja inferior y animaciones CSS propias para entradas breves |
| Iconos | `lucide-react` |
| Validación | `zod` |
| Despliegue | Cloudflare Workers con `@opennextjs/cloudflare` + cron diario |
| Geocodificación | Photon (búsqueda) + Nominatim (respaldo y geocodificación inversa) |
| Fotos | Wikidata (P18, P373, SPARQL UNESCO) + Wikipedia en español (`media-list`) + Wikimedia Commons |

## Puesta en marcha

Requisitos: Node.js ≥ 20.9 y npm.

```bash
git clone https://github.com/AlvaroMartinCrespo/atls.git
cd atls
npm install
cp .env.example .env.local
npm run dev
```

Los scripts `predev` y `prebuild` copian automáticamente el worker de MapLibre a `public/maplibre/` para servirlo desde el propio dominio (Turbopack no resuelve el worker por defecto).

Abre <http://localhost:3000>. Sin ninguna variable de Firebase configurada, la app funciona en **modo demo**: el acceso «Entrar en modo demo» crea una sesión local y guarda tus lugares en `localStorage` (`atls:places:demo-user`), por lo que el flujo completo se puede probar al instante.

### Variables de entorno

Todas son opcionales para desarrollo; para sincronizar de verdad necesitas las públicas de Firebase y, opcionalmente, `NEXT_PUBLIC_SITE_URL`.

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL pública para metadata, canonical, Open Graph, sitemap y RSS. En Vercel se detecta automáticamente. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Configuración web de Firebase. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Configuración web de Firebase. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Configuración web de Firebase. |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Configuración web de Firebase. |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Configuración web de Firebase. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Configuración web de Firebase. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Verificación de Google Search Console (opcional). |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Verificación de Bing Webmaster Tools (opcional). |

Sin variables de Firebase la app **no falla**: arranca en modo demo, el login con Google queda desactivado (se ofrece el acceso demo) y `/api/health` responde `200` con `firebaseConfigured: false`. En Cloudflare las `NEXT_PUBLIC_*` se incrustan en el build, así que si las añades después hay que relanzar el despliegue.

Las claves web de Firebase (`NEXT_PUBLIC_FIREBASE_*`) son de configuración pública del cliente, no secretos de servidor; aun así conviene añadirlas tú en `.env.local` y en Cloudflare, y restringir el dominio en Google Cloud/Firebase. No hace falta pegarlas en el chat ni en el repositorio.

### Configurar Firebase (modo real)

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com) y añade una app web.
2. Copia los valores de la app web a `.env.local` (`NEXT_PUBLIC_FIREBASE_*`).
3. En **Authentication → Sign-in method**, activa **Google** (elige un correo de soporte). No hace falta Email/Password.
4. En **Authentication → Settings → Authorized domains**, añade tu dominio de producción y `localhost`.
5. Crea la base de datos **Cloud Firestore** (modo producción) y publica las reglas de `firestore.rules` (con Firebase CLI: `firebase deploy --only firestore:rules`).
6. Reinicia `npm run dev`. El formulario de login mostrará únicamente «Entrar con Google» y, tras entrar, pedirá el nombre visible.

Reglas de seguridad incluidas:

- Cada usuario solo puede leer y escribir `users/{uid}` (perfil con `displayName`) y `users/{uid}/places/{placeId}`.
- La creación/actualización de lugares valida campos, tipos, rangos de coordenadas y longitudes.
- Todo lo no contemplado se deniega.

### Tiempo real (WebSockets) y persistencia

- **WebSockets / tiempo real:** no hace falta montar un servidor WebSocket propio. Firestore usa `onSnapshot` en `src/lib/firebase/places.ts`, que mantiene un canal en tiempo real (WebSocket gestionado por Firebase, con *long-polling* automático si la red bloquea WebSockets) y sincroniza los lugares al instante entre pestañas/dispositivos. Como el navegador conecta directamente con Firebase, funciona igual detrás de Cloudflare Workers.
- **¿Se duerme la base de datos?** No. Cloud Firestore es un servicio gestionado *serverless* y no se pausa ni borra datos por inactividad (ni en el plan gratuito Spark). No necesitas un *keepalive* para que siga disponible.
- **Cron diario (opcional):** aun así hay un Cron Trigger de Cloudflare (`wrangler.jsonc` → `triggers.crons`, 06:00 UTC) que invoca el handler `scheduled` de `worker.mjs` y llama a `GET /api/health`. Sirve como chequeo de salud y para mantener vigilado el worker. Si algún día usas una base de datos que sí se suspenda por inactividad, ese cron ya está listo para hacer el ping diario.

## Modelo de datos

El perfil del usuario (nombre visible) vive en `users/{uid}`:

```ts
{
  displayName: string;     // 2–40 caracteres, elegido tras iniciar sesión
  createdAt: number;       // ms
  updatedAt: number;       // ms
}
```

Cada lugar visitado es un documento en Firestore:

```
users/{uid}/places/{placeId}
```

Los IDs son deterministas para evitar duplicados:

| Tipo | ID | Ejemplo |
| --- | --- | --- |
| País | `country:{ISO2}` | `country:JP` |
| Ciudad con Wikidata | `city:{QID}` | `city:Q34600` |
| Punto / ciudad sin QID | `point:{lat3}_{lng3}` | `point:35.012_135.768` |

Campos de `VisitedPlace`:

```ts
{
  id: string;              // determinista
  type: "country" | "city" | "point";
  name: string;
  countryCode: string;     // ISO 3166-1 alpha-2: "JP"
  countryName: string;
  lat: number;
  lng: number;
  wikidataId?: string;     // "Q34600", útil para fotos
  visitedAt?: string;      // "YYYY-MM-DD"
  note?: string;           // hasta 600 caracteres
  createdAt: number;       // ms
}
```

Al marcar una ciudad o un lugar, su país cuenta automáticamente como visitado: se agrupa en la lista y suma al porcentaje. Si no marcas el país entero, en el mapa queda en estado «rayado» para distinguirlo de un país marcado completo.

## Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `/` | Enfoca el buscador. |
| `↑` `↓` | Navega por los resultados del buscador. |
| `Enter` | Elige el resultado activo. |
| `Esc` | Limpia la búsqueda o cierra el lugar seleccionado. |
| `P` | Muestra u oculta el panel lateral (escritorio). |
| `L` | Muestra u oculta la lista de lugares (escritorio ≥ 1024 px). |
| `←` `→` | Foto anterior/siguiente en el visor ampliado. |

## API propia

Todas las llamadas externas pasan por el servidor para cachear y no exponer lógica en el cliente.

- **`GET /api/geocode?q=...`** — búsqueda de países, ciudades y lugares.
  - Photon (`limit=15`, `lang=en`) como fuente principal, con coincidencia local en español para países.
  - Respaldo con Nominatim si Photon no devuelve una coincidencia relevante (consultas de 4+ caracteres), respetando un límite de ~1 petición/segundo.
- **`GET /api/geocode?lat=...&lng=...`** — geocodificación inversa con Nominatim (`zoom=10`, `accept-language=es`, `extratags=1`) que devuelve ciudad o punto con su QID de Wikidata.
- **`GET /api/health`** — healthcheck ligero (`{ ok, firebaseConfigured, timestamp }`). Responde también sin variables de Firebase y es lo que consulta el cron diario.
- **`GET /api/photos?type=country&countryCode=JP`** — fotos de un país: imagen principal (`P18`), categoría de Commons (`P373`) e imágenes de la página de Wikipedia en español en paralelo; después un único lote a Commons para obtener autoría y licencia. Si no reúne suficientes, completa con la categoría de Commons y, como último respaldo, SPARQL a Wikidata de Patrimonio de la Humanidad (`P1435 = Q9259`, `P17 = país`) y atracciones turísticas (`P31 = Q570116`).
- **`GET /api/photos?type=city&q=Kioto&lat=...&lng=...&wikidataId=Q34600`** — fotos de una ciudad o punto: imagen principal (`P18`), categoría de Commons (`P373`) y página de Wikipedia en paralelo; lote de metadatos a Commons y, si faltan fotos, categoría de Commons y geosearch en 3–5 km.
- Filtros de calidad: solo JPEG de 1000 px de ancho o más, sin mapas, banderas, escudos, logos, planos ni diagramas.
- Caché: `revalidate` de una semana en las rutas y en los `fetch` a Wikimedia/Nominatim, más cabeceras `Cache-Control` con `stale-while-revalidate`.
- Tiempos de espera de 4,5–5 s por petición externa (3 s en SPARQL): una fuente lenta se descarta sin bloquear el resto y las fotos se devuelven en cuanto hay suficientes.
- Cada respuesta de fotos incluye `author`, `license`, `licenseUrl` y `descriptionUrl` extraídos de `extmetadata` de Commons.

## Fuentes de datos y atribuciones

- **Mapa base:** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), servido por [OpenFreeMap](https://openfreemap.org). La atribución queda visible en el control del mapa.
- **Geocodificación:** [Photon](https://photon.komoot.io) (Komoot) y [Nominatim](https://nominatim.openstreetmap.org) con `User-Agent` propio. Respeta las políticas de uso de ambos servicios.
- **Fronteras:** [Natural Earth](https://www.naturalearthdata.com) (Admin 0 – 10m, dominio público), simplificadas preservando topología y enriquecidas con códigos ISO y QIDs en `public/data/countries.geojson`.
- **Fotos:** Wikimedia Commons, Wikidata y Wikipedia en español. Cada foto muestra autor, licencia y enlace al archivo; sin esa atribución no se muestran.
- **Nombres y datos de países:** [Wikidata](https://www.wikidata.org).

Las teselas de OpenFreeMap y las APIs de Wikimedia/Nominatim se usan en su instancia pública: revisa sus términos antes de un despliegue con tráfico alto.

## Accesibilidad y rendimiento

- Mapa con `aria-label`, texto alternativo en el propio mapa y lista textual equivalente.
- Atajo `/`, `Esc`, navegación con flechas/Enter, foco visible en `kraft` y orden de tabulación lógico.
- Regiones `aria-live="polite"` para confirmaciones y estados de carga/error; `role="alert"` en errores de red.
- Todos los controles táctiles miden al menos 44 px; el alto usa `100dvh` y se respetan `safe-area-inset-*`.
- `prefers-reduced-motion` desactiva transiciones, animaciones y el vuelo animado del mapa.
- Mapa cargado en cliente con `next/dynamic(..., { ssr: false })` y retícula de espera; si hay más de 150 puntos se usa una capa nativa de MapLibre en vez de cientos de marcadores HTML.
- GeoJSON de países de ~120 KB, búsqueda con *debounce* de 300 ms y `AbortController`, caché en memoria de búsquedas y geocodificación inversa.
- Imágenes con `next/image` y `sizes`, miniaturas de 800–960 px servidas directamente por Wikimedia con `images.unoptimized: true` para que funcionen en Cloudflare sin el binding de pago `IMAGES`.

## Estructura del proyecto

```
src/
├─ app/
│  ├─ (app)/
│  │  ├─ layout.tsx          # AuthGuard + ProfileGate + noindex
│  │  ├─ page.tsx            # AtlasApp
│  │  └─ lista/page.tsx      # Lista como página propia (móvil)
│  ├─ (auth)/login/page.tsx  # Login solo con Google (+ demo sin Firebase)
│  ├─ (public)/
│  │  ├─ layout.tsx          # Header/footer editorial
│  │  └─ acerca/page.tsx     # Página pública indexable
│  ├─ api/
│  │  ├─ health/route.ts     # Healthcheck para el cron de Cloudflare
│  │  ├─ geocode/route.ts
│  │  └─ photos/route.ts
│  ├─ globals.css            # Tokens atls + Mantine + MapLibre + liquid glass
│  ├─ layout.tsx             # Fuentes, metadata y providers
│  ├─ manifest.ts, robots.ts, sitemap.ts, feed.xml, llms.txt
├─ components/
│  ├─ atlas/AtlasApp.tsx     # Shell responsive (móvil / tablet / escritorio)
│  ├─ atlas/AtlasListPage.tsx
│  ├─ atlas/MobileTabBar.tsx # Barra flotante Mapa/Lista (liquid glass)
│  ├─ atlas/MobilePlaceSheet.tsx
│  ├─ auth/                  # LoginForm, NameSetup, ProfileGate, AuthGuard
│  ├─ map/                   # WorldMap, VisitedLayers, MapStyle, MapCorners
│  ├─ place/                 # PlacePanel, PhotoGrid, PhotoDialog
│  ├─ search/PlaceSearch.tsx
│  ├─ list/VisitedList.tsx
│  ├─ layout/, providers/, seo/, icons/
├─ hooks/                    # useAuth, useProfile, useVisitedPlaces, useMediaQuery
├─ lib/
│  ├─ auth/                  # Contexto, tipos, errores, demo
│  ├─ firebase/              # Cliente, perfil y CRUD de lugares
│  ├─ geo/                   # Países, búsqueda y geocodificación inversa
│  ├─ photos/                # Wikipedia, Wikidata, Commons y servicio de fotos
│  └─ seo/, site.ts, utils.ts
├─ stores/selection.ts       # Selección, punto pendiente, flyTo
└─ types/                    # Place, API
public/
├─ data/countries.geojson
├─ images/og-cover.jpg
├─ _headers                   # cabeceras de assets estáticos para Cloudflare
└─ favicon.svg, icon-*.png, apple-icon.png
firestore.rules
wrangler.jsonc                # Worker de Cloudflare, assets y cron diario
open-next.config.ts           # configuración de @opennextjs/cloudflare
worker.mjs                    # handler de OpenNext + scheduled (cron)
scripts/copy-maplibre-worker.mjs  # copia el worker de MapLibre a public/maplibre/
```

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Copia el worker de MapLibre y arranca el servidor de desarrollo en <http://localhost:3000>. |
| `npm run build` | Copia el worker de MapLibre y genera el build de OpenNext para Cloudflare (incluye `next build`). |
| `npm run build:next` | Copia el worker de MapLibre y genera solo el build de Next.js (sin empaquetar para Cloudflare). |
| `npm run start` | Sirve el build de producción en Node. |
| `npm run deploy` | Compila con OpenNext y despliega el Worker en Cloudflare. |
| `npm run preview` | Compila y sirve la app en el runtime local de Workers. |
| `npm run lint` | ESLint (incluye reglas de React Compiler y accesibilidad). |
| `npm run typecheck` | Comprobación de tipos con TypeScript. |

## Despliegue en Cloudflare Workers

El proyecto usa el adaptador oficial `@opennextjs/cloudflare`. En Cloudflare los archivos de `public/` se sirven como assets estáticos y `next.config.ts` no aplica sus cabeceras, por eso `public/_headers` añade el cacheo de `/_next/static/*` y `/data/*`.

1. Sube el repositorio a GitHub.
2. **Opción A — CLI:** ejecuta `npx wrangler login` y después `npm run deploy`.
3. **Opción B — Workers Builds (Git):** conecta el repo en Cloudflare Workers, usa `npx opennextjs-cloudflare build` (o `npm run build`, que ya genera `.open-next/`) como *build command* y `npx wrangler deploy` como *deploy command*. Un *build command* que solo ejecute `next build` provoca el error `Could not find compiled Open Next config`.
4. Configura en Cloudflare las variables `NEXT_PUBLIC_FIREBASE_*` y `NEXT_PUBLIC_SITE_URL` en **Build variables and secrets** (las `NEXT_PUBLIC_*` se incrustan al compilar). Puedes desplegar antes de tenerlas: la app funciona en modo demo y no falla.
5. Añade el dominio final (y `localhost` para desarrollo) a **Authentication → Settings → Authorized domains** en Firebase.
6. Publica las reglas de Firestore (`firebase deploy --only firestore:rules`).
7. Comprueba `/api/health`, el login con Google y la pantalla de nombre visible (o el modo demo si aún no hay claves), marcar país/ciudad/punto, recargar y ver fotos.

Notas específicas de Cloudflare:

- **Imágenes:** en Workers la optimización de `next/image` necesita el binding `IMAGES` (Cloudflare Images, de pago) o un *loader* propio; sin él `/_next/image` devuelve error y las fotos no cargan. Aquí se sirven directamente desde Wikimedia con `images.unoptimized: true`. Si más adelante activas Cloudflare Images puedes quitar esa opción y usar un loader `/cdn-cgi/image/...` o añadir el binding `IMAGES`.
- **Firestore en Workers:** el import de `firebase/firestore` es dinámico y solo ocurre en el navegador. Así se evita que el bundle de servidor evalúe `protobufjs` (usa `new Function`, prohibido en Workers).
- **Cron:** `wrangler.jsonc` define `triggers.crons` (`0 6 * * *`, 06:00 UTC). El handler `scheduled` de `worker.mjs` llama internamente a `/api/health`. Cámbialo o quítalo si no lo quieres.
- **Caché ISR/fetch:** sin R2/KV configurados la app funciona igualmente; si quieres caché persistente entre peticiones para las rutas con `revalidate`, añade un bucket R2 y configúralo en `open-next.config.ts` y `wrangler.jsonc`.

## Créditos

Hecho por [Álvaro Martín Crespo](https://github.com/AlvaroMartinCrespo). Datos y fotos gracias a OpenStreetMap, OpenFreeMap, Natural Earth, Wikimedia Commons, Wikidata, Photon y Nominatim.
