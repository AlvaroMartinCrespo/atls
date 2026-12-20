# Trazos — Guía de diseño y construcción paso a paso

> Nombre provisional: **Trazos**. Una aplicación para marcar los países, ciudades y lugares que has visitado en un mapa, y ver fotos de cada sitio al marcarlo.

---

## 1. Visión del producto

**Qué es:** un mapa del mundo en modo oscuro donde vas dejando constancia de dónde has estado. Seleccionas un lugar (clic en el mapa o buscador), lo marcas como visitado y la app te muestra fotos del sitio.

**Qué NO es:** una red social, un dashboard con gráficos decorativos ni un buscador de viajes. Es una herramienta personal, rápida y útil.

### Funcionalidades (MVP)

1. Login con Firebase Auth (Google + email).
2. Mapa del mundo a pantalla completa.
3. Seleccionar un lugar de dos formas:
   - **Clic/tap en el mapa** (país, ciudad o punto libre).
   - **Buscador** (países, ciudades, lugares concretos), también por teclado.
4. Marcar como **visitado** / desmarcar.
5. Al seleccionar un lugar, **panel con fotos**:
   - Ciudad o punto → fotos de ese lugar.
   - País → fotos de lo más importante del país (patrimonio, monumentos).
6. Lista de lugares visitados (con filtro y búsqueda) y contadores simples.
7. Totalmente responsive y accesible por teclado/lector de pantalla.

### Fuera del MVP (más adelante)

- Fecha de visita y notas por lugar.
- Lista "quiero ir".
- Exportar como imagen/JSON.
- Perfil público compartible.

---

## 2. Dirección de estilo

### Concepto: «cuaderno de campo nocturno»

La interfaz se siente como una **lámina cartográfica impresa sobre papel oscuro**: líneas finas, retícula de coordenadas, tipografía con carácter editorial y un único color cálido (marrón claro, tono kraft) que sirve para marcar lo que has recorrido.

Lo que lo hace distinto a una interfaz «genérica de IA»:

| Se evita | Se usa en su lugar |
|---|---|
| Degradados morados/azules, brillos, *glow* | Superficies planas, un solo acento cálido |
| Glassmorphism y desenfoques | Capas opacas separadas por líneas de 1 px |
| Tarjetas muy redondeadas con sombras | Esquinas casi rectas (2 px), reglas y bordes finos |
| Emojis e iconos decorativos | Iconos de línea solo cuando aportan significado |
| Tipografía sans genérica en todo | Serif editorial para títulos + mono para datos/coordenadas |
| Estadísticas con gráficos coloridos | Cifras tipográficas con numeración tipo registro («N.º 014») |

### Principios

1. **El mapa es el protagonista.** Todo lo demás son paneles discretos a su alrededor.
2. **Un solo color de acento.** Lo visitado = marrón claro. Lo no visitado = casi invisible.
3. **Datos en monoespaciada.** Coordenadas, contadores y códigos de país parecen anotaciones de campo.
4. **Cero ruido.** Sin sombras, sin degradados, animaciones breves y con propósito.
5. **Accesible desde el diseño**, no como parche posterior.

### Paleta de colores

Fondo cálido casi negro (no negro puro ni gris azulado) + papel + marrón claro.

| Token | Nombre | Hex | Uso |
|---|---|---|---|
| `tinta` | Tinta | `#14110F` | Fondo principal / océanos |
| `tinta-2` | Tinta elevada | `#1C1815` | Paneles, barra, drawer |
| `tinta-3` | Tinta alta | `#26211C` | Hover de filas, inputs |
| `linea` | Línea | `#3A332B` | Bordes de 1 px, retícula |
| `papel` | Papel | `#E8DCC8` | Texto principal |
| `arena` | Arena | `#9A8B77` | Texto secundario / etiquetas |
| `kraft` | **Marrón claro (acento)** | `#C8A27A` | Visitado, botón primario, foco |
| `kraft-suave` | Kraft suave | `#8A6D4E` | Estado hover/pressed, países «solo ciudades» |
| `ladrillo` | Ladrillo | `#B5523B` | Acciones destructivas / errores |

**Contraste (WCAG):**
- `papel` sobre `tinta`: > 13:1
- `kraft` sobre `tinta`: ≈ 7.9:1 (AAA para texto grande y AA para normal)
- `arena` sobre `tinta`: ≈ 5.6:1 (AA)
- Texto sobre botón `kraft`: usar `tinta` (≈ 7.9:1).

> No uses `kraft-suave` para texto pequeño sobre `tinta`: no llega a AA.

### Tipografía

| Rol | Fuente | Por qué |
|---|---|---|
| Títulos / nombres de lugares | **Spectral** (serif) | Carácter editorial, aspecto de atlas |
| Cuerpo / interfaz | **Atkinson Hyperlegible** | Diseñada para máxima legibilidad (accesibilidad) |
| Datos / coordenadas / etiquetas | **IBM Plex Mono** | Aspecto de anotación de campo |

Escala sugerida: 12 / 14 / 16 / 20 / 28 / 44 px. Cuerpo mínimo 16 px. Etiquetas en mono con `uppercase` y `tracking-wider` a 12 px.

### Forma y espaciado

- Radio: `2px` en todo (botones, inputs, imágenes). Nada de `rounded-xl` ni `rounded-full`, salvo el punto de una ciudad.
- Bordes: `1px solid var(--linea)`.
- Sombras: **ninguna**. La elevación se expresa con el cambio de tono (`tinta` → `tinta-2`).
- Espaciado en múltiplos de 4 px; paneles con 16 px (móvil) y 24 px (escritorio).
- Objetivos táctiles de mínimo **44 × 44 px**.

### El mapa (lo más importante)

- Base monocroma: océanos `tinta`, tierra `#1A1613`, fronteras `linea` a 0.5 px.
- **Retícula** de meridianos/paralelos cada 30° con `linea` a baja opacidad (efecto lámina de atlas).
- **País visitado:** relleno `kraft` al 85 %.
- **País con solo ciudades visitadas:** relleno rayado diagonal en `kraft-suave` (se distingue sin depender solo del color).
- **Ciudad / punto visitado:** marcador cuadrado girado 45° (rombo) de 10 px, relleno `kraft`, borde `tinta`.
- **Selección actual:** anillo de 1 px `papel` + etiqueta en mono con las coordenadas.
- Esquinas del mapa con anotaciones en mono: coordenadas del cursor, zoom y escala.
- Sin etiquetas de países por defecto; aparecen al acercar zoom o al pasar el cursor.

### Componentes

- **Botón primario:** fondo `kraft`, texto `tinta`, hover `kraft-suave`, sin sombra, 2 px de radio.
- **Botón secundario:** transparente, borde `linea`, texto `papel`, hover borde `kraft`.
- **Input / buscador:** fondo `tinta-3`, borde `linea`, foco con borde `kraft` y *outline* de 2 px visible.
- **Filas de lista:** separadas por línea de 1 px, número de registro en mono a la izquierda.
- **Fotos:** *hoja de contactos* (rejilla con 1 px de separación), sin esquinas redondeadas, pie de foto en mono con autor y licencia.
- **Foco visible:** `outline: 2px solid var(--kraft); outline-offset: 2px;` en todo elemento interactivo.

### Movimiento

- Duraciones de 150–250 ms, curva `ease-out`. Sin rebotes.
- Panel entra deslizándose; los puntos del mapa aparecen con un breve escalado.
- Respetar siempre `prefers-reduced-motion` (desactivar o reducir al mínimo).

### Responsive

| Pantalla | Layout |
|---|---|
| Móvil (< 768 px) | Mapa a pantalla completa (`100dvh`); buscador arriba; **hoja inferior** (bottom sheet) para fotos y acciones con 3 alturas (cerrada / media / completa); lista en pestaña aparte |
| Tablet (768–1024 px) | Mapa + panel lateral colapsable de 360 px |
| Escritorio (> 1024 px) | Mapa + panel lateral fijo de 400 px a la derecha; lista a la izquierda colapsable |
| Pantallas grandes (> 1600 px) | El panel mantiene ancho máximo; el mapa gana espacio |

Usa `dvh` (no `vh`) por las barras del navegador móvil, y `env(safe-area-inset-*)` para notch/gestos.

### Accesibilidad (checklist de diseño)

- Todo lo que se puede hacer con el mapa se puede hacer **sin ratón**: buscador + lista cubren la selección y el marcado.
- Navegación por teclado completa; orden de foco lógico; atajo `/` para enfocar el buscador y `Esc` para cerrar el panel.
- El estado visitado no depende solo del color (rayado, rombo, texto «Visitado»).
- Imágenes con `alt` descriptivo («Vista del puente de Brooklyn», no «foto»).
- Región `aria-live="polite"` que anuncia «Madrid marcado como visitado».
- Soporta zoom del navegador al 200 % sin perder contenido.
- Textos del mapa y controles de zoom con botones reales (+ / −), no solo gestos.

---

## 3. Stack técnico

| Necesidad | Elección | Nota |
|---|---|---|
| Framework | Next.js (App Router) | Ya lo tienes |
| Auth + datos | Firebase Auth + Firestore | Ya tienes Auth |
| Mapa | **MapLibre GL JS** + `react-map-gl` (entrada `react-map-gl/maplibre`) | Código abierto, sin clave obligatoria, estilo 100 % personalizable |
| Teselas vectoriales | OpenFreeMap o MapTiler (plan gratuito) | Verifica términos y límites actuales antes de producción |
| Polígonos de países | Natural Earth (GeoJSON 50m) | Para colorear países visitados |
| Buscador de lugares | Photon (komoot) en desarrollo; MapTiler Geocoding o similar en producción | Respeta límites de uso |
| Geocodificación inversa | Nominatim (con *debounce* y 1 petición/segundo) | Política de uso estricta: no abusar |
| Fotos | **Wikidata + Wikimedia Commons** (gratis, sin clave) | Con autor y licencia; fallback: Pexels/Unsplash |
| Estado cliente | Zustand (opcional) o React Context | Solo selección actual y UI |
| Validación | Zod | Para datos de Firestore y respuestas de API |

### Reparto de responsabilidades de las librerías de CSS (importante)

Tienes cuatro sistemas de estilos; para que no se pisen, asigna un papel a cada uno:

| Librería | Papel en este proyecto |
|---|---|
| **Tailwind v4** | Fuente de verdad de los **tokens** (`@theme`) y maquetación de todo el layout |
| **shadcn/ui** | Componentes propios del diseño: `Button`, `Input`, `Sheet`/`Drawer`, `Dialog`, `Command`, `Tooltip` |
| **Mantine** | Solo donde ahorre trabajo accesible complejo (p. ej. `Combobox`/`Autocomplete` del buscador, `Skeleton`). Forzar modo oscuro y mapear su tema a tus tokens |
| **tw-animate-css** | Entradas/salidas simples de paneles y diálogos |
| **motion** | Transiciones de la hoja inferior/panel y aparición de puntos |
| **gsap** | Opcional: animación de entrada del mapa (zoom inicial). Si no lo necesitas, no lo uses |
| **lucide-react** | Iconos de línea (grosor 1.5), pocos y con significado |

> Regla de oro: **un componente = una librería.** No mezcles un `Button` de Mantine con uno de shadcn en la misma pantalla.

---

## 4. Estructura de carpetas propuesta

```
src/
├─ app/
│  ├─ layout.tsx
│  ├─ globals.css
│  ├─ (auth)/login/page.tsx
│  ├─ (app)/
│  │  ├─ layout.tsx            ← protege la ruta (usuario logueado)
│  │  └─ page.tsx              ← pantalla del mapa
│  └─ api/
│     ├─ photos/route.ts       ← fotos de ciudad/punto/país
│     └─ geocode/route.ts      ← proxy a buscador (opcional)
├─ components/
│  ├─ ui/                      ← shadcn
│  ├─ map/
│  │  ├─ WorldMap.tsx
│  │  ├─ map-style.ts          ← estilo MapLibre personalizado
│  │  ├─ VisitedLayers.tsx
│  │  └─ MapCorners.tsx        ← anotaciones en mono
│  ├─ search/PlaceSearch.tsx
│  ├─ place/PlacePanel.tsx
│  ├─ place/PhotoGrid.tsx
│  └─ list/VisitedList.tsx
├─ lib/
│  ├─ firebase/client.ts
│  ├─ firebase/places.ts       ← CRUD Firestore
│  ├─ geo/countries.ts         ← utilidades GeoJSON / ISO
│  ├─ photos/wikidata.ts
│  ├─ photos/commons.ts
│  └─ utils.ts                 ← cn()
├─ hooks/
│  ├─ useAuth.ts
│  └─ useVisitedPlaces.ts
├─ stores/selection.ts
└─ types/place.ts
public/
└─ data/countries.geojson      ← Natural Earth simplificado
```

---

## 5. Modelo de datos (Firestore)

Colección por usuario, para que las reglas de seguridad sean sencillas:

```
users/{uid}/places/{placeId}
```

```ts
// types/place.ts
export type PlaceType = "country" | "city" | "point";

export interface VisitedPlace {
  id: string;            // determinista, ver abajo
  type: PlaceType;
  name: string;          // "Kioto"
  countryCode: string;   // ISO alpha-2: "JP"
  countryName: string;   // "Japón"
  lat: number;
  lng: number;
  wikidataId?: string;   // "Q34600": útil para fotos
  visitedAt?: string;    // ISO date, opcional
  note?: string;
  createdAt: number;     // Date.now()
}
```

**ID determinista** para evitar duplicados:

- País: `country:JP`
- Ciudad/punto con Wikidata: `city:Q34600`
- Punto libre sin Wikidata: `point:${lat.toFixed(3)}_${lng.toFixed(3)}`

**Reglas de seguridad** (`firestore.rules`):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/places/{placeId} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

---

## 6. Guía paso a paso

### Paso 0 — Revisar el punto de partida

1. Comprueba que `npm run dev` arranca sin errores.
2. Verifica que el login con Firebase funciona (aunque sea una página de prueba).
3. Crea un archivo `.env.local` con las claves públicas de Firebase (`NEXT_PUBLIC_FIREBASE_*`).
4. Instala dependencias nuevas:

```bash
npm i maplibre-gl react-map-gl zustand zod firebase
npm i -D @types/geojson
```

(Si `firebase` ya está instalado, omítelo.)

---

### Paso 1 — Tokens de diseño en Tailwind v4

En `src/app/globals.css`, define el orden de capas (evita que Mantine y Tailwind se pisen) y tus tokens:

```css
@layer theme, base, mantine, components, utilities;

@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@theme {
  --color-tinta: #14110f;
  --color-tinta-2: #1c1815;
  --color-tinta-3: #26211c;
  --color-linea: #3a332b;
  --color-papel: #e8dcc8;
  --color-arena: #9a8b77;
  --color-kraft: #c8a27a;
  --color-kraft-suave: #8a6d4e;
  --color-ladrillo: #b5523b;

  --font-display: var(--font-spectral), serif;
  --font-sans: var(--font-atkinson), system-ui, sans-serif;
  --font-mono: var(--font-plex-mono), ui-monospace, monospace;

  --radius-base: 2px;
}

:root {
  color-scheme: dark;
  --background: var(--color-tinta);
  --foreground: var(--color-papel);
}

html, body {
  height: 100%;
  background: var(--color-tinta);
  color: var(--color-papel);
  font-family: var(--font-sans);
}

:focus-visible {
  outline: 2px solid var(--color-kraft);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

Mapea las variables de shadcn (`--background`, `--primary`, `--border`, `--ring`, etc.) a tus tokens: `--primary: var(--color-kraft)`, `--primary-foreground: var(--color-tinta)`, `--border: var(--color-linea)`, `--ring: var(--color-kraft)`, `--radius: 2px`. La clase `dark` debe estar siempre en `<html>`.

---

### Paso 2 — Tipografías y layout raíz

En `src/app/layout.tsx`:

```tsx
import { Spectral, Atkinson_Hyperlegible, IBM_Plex_Mono } from "next/font/google";
import { MantineProvider, ColorSchemeScript, createTheme } from "@mantine/core";
import "@mantine/core/styles.layer.css";   // versión en capas, compatible con Tailwind v4
import "./globals.css";

const spectral = Spectral({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-spectral" });
const atkinson = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-atkinson" });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono" });

const theme = createTheme({
  primaryColor: "kraft",
  colors: {
    kraft: ["#f6eee3","#eadcc8","#ddc7a8","#d0b189","#c8a27a","#b88f63","#9c764f","#7e5e3f","#604630","#42302a"],
  },
  defaultRadius: "xs",
  fontFamily: "var(--font-atkinson), system-ui, sans-serif",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`dark ${spectral.variable} ${atkinson.variable} ${plex.variable}`} suppressHydrationWarning>
      <head><ColorSchemeScript forceColorScheme="dark" /></head>
      <body>
        <MantineProvider theme={theme} forceColorScheme="dark">
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
```

> Si ves conflictos con el *reset* de Tailwind, revisa que el orden de capas del Paso 1 esté arriba del todo y que solo importes `styles.layer.css` (no `styles.css`).

---

### Paso 3 — Firebase: Auth y Firestore

1. En la consola de Firebase, activa **Authentication** (Google y email/contraseña) y crea la base **Firestore** en modo producción.
2. Pega las reglas del apartado 5.
3. `src/lib/firebase/client.ts`:

```ts
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const app = getApps()[0] ?? initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
export const db = getFirestore(app);
```

4. `hooks/useAuth.ts`: escucha `onAuthStateChanged` y expone `{ user, loading }`.
5. En `(app)/layout.tsx`: si no hay usuario y no está cargando → redirigir a `/login`.
6. Página `/login`: un solo botón «Entrar con Google» + formulario email. Diseño sobrio: nombre de la app en Spectral grande, una línea de texto y un botón. Nada más.

---

### Paso 4 — Capa de datos de lugares

`lib/firebase/places.ts`:

- `subscribePlaces(uid, cb)` → `onSnapshot` de `users/{uid}/places`.
- `markVisited(uid, place)` → `setDoc` con el ID determinista.
- `unmarkVisited(uid, placeId)` → `deleteDoc`.

`hooks/useVisitedPlaces.ts` devuelve:

```ts
{
  places: VisitedPlace[];
  visitedCountryCodes: Set<string>;       // países marcados directamente
  countriesWithCities: Set<string>;       // países con ciudades pero sin marcar el país
  isVisited(id: string): boolean;
  toggle(place: VisitedPlace): Promise<void>;
}
```

---

### Paso 5 — El mapa base

1. Importa los estilos: `import "maplibre-gl/dist/maplibre-gl.css";` (dentro del componente cliente del mapa).
2. Descarga **Natural Earth Admin 0 – Countries (50m)** en GeoJSON, simplifícalo (con `mapshaper`) hasta ~300–600 KB y guárdalo en `public/data/countries.geojson`.
   - Usa como clave el código ISO alpha-2. En Natural Earth algunos países salen con `-99` en `ISO_A2` (Francia, Noruega…): usa `ISO_A2_EH` o `ADM0_A3` y normaliza en `lib/geo/countries.ts`.
3. Crea `components/map/map-style.ts` con un **estilo propio** (JSON de estilo MapLibre) usando las teselas vectoriales elegidas, con:
   - `background`: `#14110f`
   - capa `land`: `#1a1613`
   - capa `boundary`: `#3a332b`, 0.5 px
   - **sin** carreteras ni POI a zoom bajo; calles solo a partir de zoom ≈ 11.
   - etiquetas en `Atkinson Hyperlegible`/`arena` (si usas *glyphs* propios, genera las fuentes con `fontnik` o usa las que ofrezca tu proveedor).
4. `WorldMap.tsx` (componente cliente, importado con `next/dynamic` y `ssr: false`):

```tsx
"use client";
import Map, { Source, Layer, Marker, NavigationControl } from "react-map-gl/maplibre";
import { mapStyle } from "./map-style";

export default function WorldMap() {
  return (
    <Map
      initialViewState={{ longitude: 10, latitude: 25, zoom: 1.6 }}
      minZoom={1}
      maxZoom={16}
      mapStyle={mapStyle}
      style={{ width: "100%", height: "100dvh" }}
      attributionControl={{ compact: true }}
      dragRotate={false}
      touchPitch={false}
    >
      <NavigationControl showCompass={false} />
      {/* VisitedLayers + marcadores */}
    </Map>
  );
}
```

5. **Retícula**: genera un GeoJSON de líneas cada 30° (meridianos y paralelos) y añádelo como capa `line` con `linea` y opacidad 0.4.
6. Rotación y *pitch* desactivados: es un mapa de lectura, no de navegación.

---

### Paso 6 — Pintar lo visitado

`VisitedLayers.tsx`:

1. Carga `countries.geojson` como `Source` con `promoteId: "iso2"`.
2. Capa `fill` con expresión según el conjunto de países:

```ts
const fillPaint = {
  "fill-color": [
    "case",
    ["in", ["get", "iso2"], ["literal", visitedCountryCodes]], "#c8a27a",
    "rgba(0,0,0,0)",
  ],
  "fill-opacity": 0.85,
};
```

3. Para los países con solo ciudades: registra un patrón rayado con `map.addImage("hatch", ...)` (dibujado en un `<canvas>` de 8×8 px con línea diagonal `#8a6d4e`) y úsalo en `fill-pattern`.
4. **Ciudades/puntos**: un `Marker` por lugar con un `<button>` accesible:

```tsx
<Marker longitude={p.lng} latitude={p.lat} anchor="center">
  <button
    aria-label={`${p.name}, visitado. Abrir detalle`}
    onClick={() => select(p)}
    className="size-3 rotate-45 border border-tinta bg-kraft focus-visible:outline-2"
  />
</Marker>
```

   Si el usuario acumula cientos de puntos, pasa a una capa `circle`/`symbol` nativa de MapLibre en vez de `Marker` HTML.

---

### Paso 7 — Seleccionar un lugar en el mapa

1. Store de selección (`stores/selection.ts`) con `selected: PlaceCandidate | null`, `select()`, `clear()`.
2. En `onClick` del mapa:
   - Consulta `map.queryRenderedFeatures(point, { layers: ["countries-fill"] })`.
   - **Zoom bajo (< 5):** se interpreta como selección de **país** → candidato `type: "country"` con su código ISO, nombre y centroide.
   - **Zoom alto (≥ 5):** *geocodificación inversa* de las coordenadas (con *debounce* de 400 ms y caché) → devuelve ciudad/localidad/lugar. Candidato `type: "city"` o `"point"`.
3. Mientras se resuelve, mostrar un *skeleton* en el panel y un anillo temporal en el punto pulsado.
4. En móvil el *tap* abre la hoja inferior; en escritorio, el panel lateral.
5. Muestra en la esquina del mapa las coordenadas del cursor con `font-mono` (en móvil, las del punto seleccionado).

---

### Paso 8 — Buscador

`components/search/PlaceSearch.tsx`:

1. Combobox accesible (Mantine `Combobox`/`Autocomplete` o `Command` de shadcn; **elige uno**).
2. Petición con *debounce* de 300 ms y cancelación con `AbortController`.
3. Mínimo 2 caracteres. Resultados agrupados: Países · Ciudades · Lugares.
4. Al elegir un resultado: `map.flyTo({ center, zoom })` y se abre el panel del lugar.
5. Atajo `/` para enfocar; `Esc` para limpiar; flechas para navegar resultados; `Enter` para elegir.
6. Mensajes claros de estado: «Sin resultados», «Buscando…», «Error de red. Reintentar» (con `role="status"`).
7. Para países, resuelve el código ISO y el `wikidataId`; para ciudades, guarda también `countryCode`.

---

### Paso 9 — Marcar como visitado

`PlacePanel.tsx` es el corazón de la app. Estructura:

```
┌ Nombre del lugar (Spectral, 28 px) ─────────┐
│ Ciudad · Japón · 35.01°N 135.77°E (mono)    │
│                                             │
│ [ Marcar como visitado ]  ← botón primario  │
│                                             │
│ ── Fotos ───────────────────────────────    │
│  (rejilla de contactos)                     │
│                                             │
│ ── Nota / fecha (opcional) ─────────────    │
└─────────────────────────────────────────────┘
```

- Botón alterna entre «Marcar como visitado» y «Visitado ✓ · Quitar» (con texto, no solo icono).
- Al marcar: guardar en Firestore, **actualización optimista**, anunciar con `aria-live`, animación breve del punto.
- Si marcas una **ciudad**, no marca el país automáticamente; el país pasa a estado «rayado» (tiene ciudades). El usuario puede marcar el país entero aparte.
- Confirmación solo al **quitar** un lugar con nota guardada.

---

### Paso 10 — Fotos del lugar

Fuente: **Wikidata + Wikimedia Commons** (gratuitas, sin clave, y con autoría y licencia). Todo pasa por una **ruta de API propia** para cachear y no exponer lógica en el cliente.

`GET /api/photos?type=city&q=Kioto&lat=35.01&lng=135.77&wikidataId=Q34600`

#### 10.1 Ciudad o punto concreto

1. Si hay `wikidataId`, obtener la **imagen principal** (propiedad `P18`) y la **categoría de Commons** (`P373`).
2. Completar la galería con fotos de Commons cercanas (`geosearch`):

```
https://commons.wikimedia.org/w/api.php
  ?action=query&format=json&origin=*
  &generator=geosearch&ggscoord={lat}|{lng}&ggsradius=5000&ggsnamespace=6&ggslimit=30
  &prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=800
```

3. Filtrar: solo `image/jpeg`, ancho ≥ 1000 px, sin diagramas/mapas/escudos (descartar por nombre: `map`, `flag`, `coat`, `logo`, `plan`).
4. Quedarse con 8–12 fotos; la imagen `P18` va primero.

#### 10.2 País: «lo más importante»

Consulta SPARQL a Wikidata (`https://query.wikidata.org/sparql`) para obtener **Patrimonio Mundial de la UNESCO** del país con imagen, ordenado por popularidad (número de artículos en Wikipedia):

```sparql
SELECT ?item ?itemLabel ?img ?links WHERE {
  ?item wdt:P1435 wd:Q9259 ;      # Patrimonio de la Humanidad
        wdt:P17 wd:Q17 ;          # ← reemplaza Q17 por el QID del país (Japón = Q17)
        wdt:P18 ?img ;
        wikibase:sitelinks ?links .
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
}
ORDER BY DESC(?links)
LIMIT 8
```

- Si devuelve menos de 6, completar con atracciones turísticas (`wdt:P31 wd:Q570116`) o monumentos del país con la misma ordenación.
- Cada foto se muestra con el **nombre del monumento** como pie de foto.
- Si la consulta es lenta, hacerla con `LIMIT` y caché agresiva (ver 10.4).

#### 10.3 Atribución y licencias (obligatorio)

De `extmetadata` obtén `Artist`, `LicenseShortName` y `LicenseUrl`. Muestra en cada foto, en mono y 12 px: `Autor · CC BY-SA 4.0`, con enlace a la página del archivo en Commons. Sin esto, incumples la licencia.

#### 10.4 Caché y rendimiento

- En la ruta: `export const revalidate = 60 * 60 * 24 * 7;` (una semana) o `fetch(..., { next: { revalidate } })`.
- Redimensiona con la miniatura de Commons (`iiurlwidth`) y usa `next/image` con `remotePatterns` para `upload.wikimedia.org`.
- Cabecera `User-Agent` propia y descriptiva en las peticiones a Wikimedia (lo piden sus políticas de uso).
- Fallback si no hay fotos: mensaje claro («No hay fotos disponibles de este lugar») y, opcionalmente, búsqueda en Pexels/Unsplash con su atribución.

#### 10.5 Presentación

`PhotoGrid.tsx`: rejilla de 2 columnas en móvil y 3 en escritorio, 1 px de separación `linea`, *hero* ocupando 2 columnas. Al pulsar una foto, `Dialog` de shadcn con la imagen grande, el pie y los controles anterior/siguiente accesibles por teclado. `loading="lazy"`, `width/height` definidos para evitar saltos de maquetación y `alt` descriptivo.

---

### Paso 11 — Lista de lugares visitados

`VisitedList.tsx`:

- Filas con número de registro en mono (`014`), nombre en Spectral, país y tipo en `arena`.
- Ordenar por: más reciente · nombre · país. Filtro por tipo (países / ciudades / todos).
- Al pulsar una fila: `flyTo` + abrir panel.
- Cabecera con cifras sobrias en mono: `12 PAÍSES · 47 CIUDADES · 5 % DEL MUNDO` (calculado sobre 195 países, aclarando el criterio en un tooltip).
- Estado vacío útil: «Aún no has marcado nada. Busca un lugar o pulsa en el mapa.»

---

### Paso 12 — Responsive

1. **Móvil:** `100dvh`, buscador flotante arriba (altura 48 px), hoja inferior con `motion` + gestos de arrastre (o `Sheet` de shadcn con `side="bottom"`). Pestañas «Mapa / Lista» abajo.
2. **Tablet/escritorio:** panel lateral con `grid-template-columns: 1fr 400px`, colapsable con botón y atajo de teclado.
3. Controles del mapa (zoom) a 44 × 44 px.
4. Prueba en: 360 × 640, 390 × 844, 768 × 1024, 1280 × 800, 1920 × 1080 y en horizontal en móvil.
5. Evita *hover* como única vía de acceso a información (en táctil no existe).

---

### Paso 13 — Accesibilidad (verificación)

- [ ] Se puede marcar un lugar solo con teclado (buscador → Enter → botón «Marcar»).
- [ ] Orden de tabulación: buscador → controles de mapa → panel → lista.
- [ ] El mapa tiene `aria-label` («Mapa mundial de lugares visitados») y una alternativa textual (la lista).
- [ ] Contraste verificado con las herramientas de DevTools / axe.
- [ ] `aria-live="polite"` para confirmaciones.
- [ ] Todas las imágenes con `alt`; iconos decorativos con `aria-hidden`.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Lighthouse accesibilidad ≥ 95 y revisión con un lector de pantalla (VoiceOver/NVDA).

---

### Paso 14 — Rendimiento

- Carga el mapa con `next/dynamic` (`ssr: false`) y muestra un fondo `tinta` con la retícula mientras carga (sin *spinner* genérico).
- GeoJSON de países simplificado (< 600 KB) y servido con compresión.
- Suscripción a Firestore solo tras autenticación; índices simples (no necesitas consultas complejas).
- `debounce` en buscador y geocodificación inversa; caché en memoria de resultados ya consultados.
- Imágenes con `sizes` correcto en `next/image`.
- Evita renderizar cientos de `Marker` HTML: pasar a capa nativa si hay más de ~150 puntos.

---

### Paso 15 — Despliegue

1. Variables de entorno en tu plataforma (`NEXT_PUBLIC_FIREBASE_*`, claves de geocodificación/teselas si las usas).
2. Añade el dominio a **Authorized domains** en Firebase Auth.
3. Revisa los términos de uso de teselas, Nominatim/Photon y Wikimedia antes de publicar (límites de peticiones y atribución).
4. Atribuciones visibles: «© OpenStreetMap contributors», proveedor de teselas, y créditos de fotos de Wikimedia.
5. Despliega (Vercel es lo más directo para Next.js) y prueba el flujo completo con un usuario nuevo.

---

## 7. Orden de trabajo recomendado

| Fase | Contenido | Resultado |
|---|---|---|
| 1 | Pasos 1–2 | Tokens, fuentes y layout oscuro listos |
| 2 | Pasos 3–4 | Login + guardado/lectura en Firestore |
| 3 | Pasos 5–6 | Mapa propio con países y puntos pintados |
| 4 | Pasos 7–9 | Seleccionar por mapa y buscador, marcar visitado |
| 5 | Paso 10 | Fotos de ciudades y países |
| 6 | Pasos 11–12 | Lista y adaptación a todas las pantallas |
| 7 | Pasos 13–15 | Accesibilidad, rendimiento y despliegue |

---

## 8. Criterios de «hecho» (Definition of Done)

- [ ] Inicio de sesión funcional y datos privados por usuario.
- [ ] Puedo marcar un país, una ciudad y un punto libre; se guardan y reaparecen al recargar.
- [ ] Al seleccionar cada tipo de lugar veo fotos coherentes con atribución.
- [ ] El mapa distingue visitado / solo ciudades / no visitado sin depender únicamente del color.
- [ ] Se usa bien en móvil, tablet y escritorio.
- [ ] Todo el flujo es posible con teclado.
- [ ] Estética: plana, sin degradados ni sombras, marrón claro como único acento, tipografía serif + mono.
- [ ] Atribuciones y términos de las fuentes externas cumplidos.

---

## 9. Errores típicos a evitar

1. **Mezclar componentes de Mantine y shadcn** para lo mismo → estilos inconsistentes.
2. **Importar `@mantine/core/styles.css`** junto con Tailwind v4 sin capas → el reset pisa estilos. Usa `styles.layer.css` y el orden de capas.
3. **Códigos ISO `-99`** en Natural Earth → países que «no se pintan» (Francia, Noruega, Kosovo…).
4. **Abusar de Nominatim** (sin *debounce* o con autocompletado) → bloqueo de IP.
5. **Olvidar la atribución** de OpenStreetMap y de las fotos de Commons.
6. **Usar `vh`** en móvil → el mapa se corta bajo la barra del navegador. Usa `dvh`.
7. **Depender del hover** para mostrar nombres de países → inaccesible en táctil.
8. **Cargar el mapa en el servidor** → falla por `window`/WebGL; usa `dynamic` con `ssr: false`.
