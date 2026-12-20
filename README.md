# atls

**Tu atlas personal de lugares visitados.** Un mapa mundial oscuro para marcar los países, ciudades y puntos que has visitado, ver fotos reales de cada sitio con su autoría y guardar tus notas en un atlas privado.

![atls — atlas personal de lugares visitados](public/images/og-cover.jpg)

## Qué hace

- **Mapa mundial propio** con MapLibre y teselas vectoriales de [OpenFreeMap](https://openfreemap.org) (OpenStreetMap): estilo monocromo oscuro, retícula cada 30°, fronteras finas y etiquetas en español.
- **Tres formas de marcar** un lugar:
  - **Países** (relleno marrón claro `kraft`).
  - **Ciudades** y **lugares/puntos** libres (rombos sobre el mapa).
  - Marcar una ciudad o un lugar cuenta automáticamente su país como visitado (suma al porcentaje y lo agrupa en la lista). En el mapa, un país con ciudades visitadas pero sin marcar el país entero se muestra **rayado** en diagonal: se distingue sin depender solo del color.
- **Selección directa en el mapa**: pulsa un país o, con más zoom, una ciudad o punto (geocodificación inversa con Nominatim).
- **Buscador accesible** (Mantine `Combobox`): Photon como fuente principal, con respaldo en Nominatim para exónimos en español («Kioto», «Nueva York», «Torre Eiffel»). Resultados agrupados en Países · Ciudades · Lugares.
- **Panel de lugar** con hoja de contactos de fotos de **Wikidata + Wikimedia Commons**, siempre con autor, licencia y enlace al archivo original.
- **Nota y fecha de visita** opcionales por lugar.
- **Lista de lugares visitados jerárquica**: cada país agrupa debajo sus ciudades y lugares, con buscador, filtro por tipo, ordenación y cifras en mono: `N PAÍSES · N CIUDADES · X % DEL MUNDO` (sobre 195 países).
- **Login** con Google, email/contraseña o **modo demo** local (sin configurar Firebase).
- **Diseño editorial** plano: tinta cálida casi negra, papel, arena y un único acento `kraft`; tipografía Spectral + Atkinson Hyperlegible + IBM Plex Mono; esquinas de 2 px, sin sombras ni degradados.
- **Responsive y accesible**: móvil con hoja inferior arrastrable y pestañas Mapa/Lista; escritorio con panel lateral y lista colapsables; atajos de teclado, `aria-live`, objetivos táctiles de 44 px y `prefers-reduced-motion`.

## Stack

| Pieza | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Estilos | Tailwind CSS v4 con tokens propios (`@theme`) |
| Mapa | MapLibre GL JS + `react-map-gl/maplibre` + OpenFreeMap |
| Buscador | Mantine `Combobox` (solo capa de componentes; el resto es UI propia) |
| Estado | Zustand (selección) + hooks propios (lugares) |
| Autenticación y datos | Firebase Auth (Google + email) y Cloud Firestore; respaldo `localStorage` en modo demo |
| Animación | `motion` para la hoja inferior y animaciones CSS propias para entradas breves |
| Iconos | `lucide-react` |
| Validación | `zod` |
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

### Configurar Firebase (modo real)

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com) y añade una app web.
2. Copia los valores de la app web a `.env.local` (`NEXT_PUBLIC_FIREBASE_*`).
3. En **Authentication → Sign-in method**, activa **Google** (elige un correo de soporte) y **Email/Password**.
4. En **Authentication → Settings → Authorized domains**, añade tu dominio de producción y `localhost`.
5. Crea la base de datos **Cloud Firestore** (modo producción) y publica las reglas de `firestore.rules` (con Firebase CLI: `firebase deploy --only firestore:rules`).
6. Reinicia `npm run dev`. El formulario de login habilitará Google y email/contraseña automáticamente.

Reglas de seguridad incluidas:

- Cada usuario solo puede leer y escribir `users/{uid}` y `users/{uid}/places/{placeId}`.
- La creación/actualización de lugares valida campos, tipos, rangos de coordenadas y longitudes.
- Todo lo no contemplado se deniega.

## Modelo de datos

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
- **`GET /api/photos?type=country&countryCode=JP`** — fotos de un país: imagen principal (`P18`), categoría de Commons (`P373`) e imágenes de la página de Wikipedia en español en paralelo; después un único lote a Commons para obtener autoría y licencia. Si no reúne suficientes, completa con la categoría de Commons y, como último respaldo, SPARQL a Wikidata de Patrimonio de la Humanidad (`P1435 = Q9259`, `P17 = país`) y atracciones turísticas (`P31 = Q570116`).
- **`GET /api/photos?type=city&q=Kioto&lat=...&lng=...&wikidataId=Q34600`** — fotos de una ciudad o punto: imagen principal (`P18`), categoría de Commons (`P373`) y página de Wikipedia en paralelo; lote de metadatos a Commons y, si faltan fotos, categoría de Commons y geosearch en 3–5 km.
- Filtros de calidad: solo JPEG de 1000 px de ancho o más, sin mapas, banderas, escudos, logos, planos ni diagramas.
- Caché: `revalidate` de una semana en las rutas y en los `fetch` a Wikimedia/Nominatim, más cabeceras `Cache-Control` con `stale-while-revalidate`.
- Tiempos de espera de 4,5–5 s por petición externa (3 s en SPARQL): una fuente lenta se descarta sin bloquear el resto y las fotos se devuelven en cuanto hay suficientes.
- Cada respuesta de fotos incluye `author`, `license`, `licenseUrl` y `descriptionUrl` extraídos de `extmetadata` de Commons.

## Fuentes de datos y atribuciones

- **Mapa base:** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), servido por [OpenFreeMap](https://openfreemap.org). La atribución queda visible en el control del mapa.
- **Geocodificación:** [Photon](https://photon.komoot.io) (Komoot) y [Nominatim](https://nominatim.openstreetmap.org) con `User-Agent` propio. Respeta las políticas de uso de ambos servicios.
- **Fronteras:** [Natural Earth](https://www.naturalearthdata.com) (Admin 0 – 50m, dominio público), simplificadas y enriquecidas con códigos ISO y QIDs en `public/data/countries.geojson`.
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
- Imágenes optimizadas con `next/image` y `sizes`, miniaturas de 800–960 px servidas por Wikimedia.

## Estructura del proyecto

```
src/
├─ app/
│  ├─ (app)/
│  │  ├─ layout.tsx          # AuthGuard + noindex
│  │  └─ page.tsx            # AtlasApp
│  ├─ (auth)/login/page.tsx  # Login (Google, email, demo)
│  ├─ (public)/
│  │  ├─ layout.tsx          # Header/footer editorial
│  │  └─ acerca/page.tsx     # Página pública indexable
│  ├─ api/
│  │  ├─ geocode/route.ts
│  │  └─ photos/route.ts
│  ├─ globals.css            # Tokens atls + Mantine + MapLibre
│  ├─ layout.tsx             # Fuentes, metadata y providers
│  ├─ manifest.ts, robots.ts, sitemap.ts, feed.xml, llms.txt
├─ components/
│  ├─ atlas/AtlasApp.tsx     # Shell responsive (móvil / tablet / escritorio)
│  ├─ atlas/MobilePlaceSheet.tsx
│  ├─ map/                   # WorldMap, VisitedLayers, MapStyle, MapCorners
│  ├─ place/                 # PlacePanel, PhotoGrid, PhotoDialog
│  ├─ search/PlaceSearch.tsx
│  ├─ list/VisitedList.tsx
│  ├─ auth/, layout/, providers/, seo/, icons/
├─ hooks/                    # useAuth, useVisitedPlaces, useMediaQuery
├─ lib/
│  ├─ auth/                  # Contexto, tipos, errores, demo
│  ├─ firebase/              # Cliente y CRUD de lugares
│  ├─ geo/                   # Países, búsqueda y geocodificación inversa
│  ├─ photos/                # Wikipedia, Wikidata, Commons y servicio de fotos
│  └─ seo/, site.ts, utils.ts
├─ stores/selection.ts       # Selección, punto pendiente, flyTo
└─ types/                    # Place, API
public/
├─ data/countries.geojson
├─ images/og-cover.jpg
└─ favicon.svg, icon-*.png, apple-icon.png
firestore.rules
scripts/copy-maplibre-worker.mjs  # copia el worker de MapLibre a public/maplibre/
```

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Copia el worker de MapLibre y arranca el servidor de desarrollo en <http://localhost:3000>. |
| `npm run build` | Copia el worker de MapLibre y genera el build de producción. |
| `npm run start` | Sirve el build de producción. |
| `npm run lint` | ESLint (incluye reglas de React Compiler y accesibilidad). |
| `npm run typecheck` | Comprobación de tipos con TypeScript. |

## Despliegue

1. Sube el repositorio a GitHub e impórtalo en [Vercel](https://vercel.com) (o cualquier plataforma que soporte Next.js 16).
2. Configura las variables `NEXT_PUBLIC_FIREBASE_*` y `NEXT_PUBLIC_SITE_URL` en el panel de la plataforma.
3. Añade el dominio final a **Authorized domains** en Firebase Auth y a los orígenes permitidos de la clave web si aplica.
4. Publica las reglas de Firestore (`firebase deploy --only firestore:rules`).
5. Comprueba el flujo completo con un usuario nuevo: login con Google, login con email, modo demo, marcar país/ciudad/punto, recargar y ver fotos.

## Créditos

Hecho por [Álvaro Martín Crespo](https://github.com/AlvaroMartinCrespo). Datos y fotos gracias a OpenStreetMap, OpenFreeMap, Natural Earth, Wikimedia Commons, Wikidata, Photon y Nominatim.
