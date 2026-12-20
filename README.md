# Orion

Plantilla base para productos web con **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Mantine** y **Firebase** (Auth + Firestore). El SEO técnico sigue la guía [`guia-seo-nextjs.md`](./guia-seo-nextjs.md): metadata única por página, Open Graph, Twitter Cards, JSON-LD, sitemap, robots, manifest, RSS y `llms.txt`.

Incluye:

- Landing pública en `/` (indexable, con JSON-LD y enlazado interno).
- Login en `/login` con Firebase Auth (email/contraseña), acceso demo sin credenciales y `noindex`.
- Dashboard privado en `/dashboard` protegido por `AuthGuard` y `noindex`.
- Cliente web + SDK Admin de Firebase, capa de datos tipada para Firestore y reglas de seguridad.

## Stack de UI

| Uso                                | Librería                             | Instalación                                   |
| ---------------------------------- | ------------------------------------ | --------------------------------------------- |
| Componentes generales              | [shadcn/ui](https://ui.shadcn.com)   | `npx shadcn@latest add <componente>`          |
| Diseños y efectos visuales         | [React Bits](https://reactbits.dev)  | `npx shadcn@latest add @react-bits/<Nombre>-TS-TW` |
| Landing pages modernas             | [Magic UI](https://magicui.design)   | `npx shadcn@latest add @magicui/<componente>` |
| Efectos 3D y espectaculares        | [Aceternity UI](https://ui.aceternity.com) | `npx shadcn@latest add @aceternity/<componente>` |
| Aplicaciones completas             | [Mantine](https://mantine.dev)       | `npm install @mantine/core @mantine/hooks`    |
| Animaciones elegantes              | [Motion Primitives](https://motion-primitives.com) | `npx shadcn@latest add @motion-primitives/<componente>` |

Los registries de shadcn están declarados en `components.json`. Los componentes de shadcn, React Bits, Magic UI, Aceternity y Motion Primitives se copian como código fuente en `src/components/`. Mantine se usa a través de su provider.

### Primitivas disponibles

- **shadcn/ui**: `button`, `card`, `badge`, `input`, `label` → `src/components/ui/`
- **React Bits**: `Aurora`, `SplitText`, `SpotlightCard`, `GradientText` → `src/components/react-bits/`
- **Magic UI**: `marquee`, `number-ticker` → `src/components/ui/`
- **Aceternity UI**: `3d-card`, `background-beams` → `src/components/ui/`
- **Motion Primitives**: `text-effect`, `in-view`, `magnetic` → `src/components/ui/`

## SEO técnico

Todo el sistema está centralizado para que cada proyecto nuevo solo tenga que cambiar datos en `src/lib/site.ts`.

### Piezas implementadas

| Pieza | Dónde | Notas |
| --- | --- | --- |
| Configuración del sitio | `src/lib/site.ts` | `url`, título, descripción, keywords, autor, redes, imagen OG. Única fuente de verdad. |
| Metadata global | `src/app/layout.tsx` | `metadataBase`, template de título, autores, keywords, icons, verification, robots, Open Graph, Twitter y viewport. |
| Metadata por página | `src/lib/seo/metadata.ts` | `createPageMetadata()` genera title, description, canonical, robots, OG y Twitter. `noIndex: true` para páginas privadas. |
| JSON-LD raíz | `src/lib/seo/json-ld.ts` + `src/components/seo/json-ld.tsx` | `Person` + `WebSite` en `@graph`, inyectado una vez en el layout. |
| JSON-LD por tipo | `src/lib/seo/json-ld.ts` | `buildWebPageJsonLd`, `buildBreadcrumbJsonLd`, `buildCollectionPageJsonLd`, `buildArticleJsonLd`. |
| Breadcrumbs | `src/components/seo/breadcrumbs.tsx` | Migas visibles + `BreadcrumbList` para páginas con jerarquía. |
| `robots.txt` | `src/app/robots.ts` | Permite `/` y bloquea `/dashboard`, `/login`, `/admin`, `/api/`. Referencia al sitemap. |
| `sitemap.xml` | `src/app/sitemap.ts` | Combina `publicRoutes` + posts de Firestore. Usa `escapeXml` en imágenes externas. |
| Manifest PWA | `src/app/manifest.ts` | Iconos 192/512, colores y `lang`. |
| RSS | `src/app/feed.xml/route.ts` | Se rellena automáticamente con los posts publicados en Firestore. |
| `llms.txt` (GEO) | `src/app/llms.txt/route.ts` | Markdown con páginas públicas y posts recientes. |
| Imágenes | `next.config.ts` + `public/` | `image/avif` y `image/webp`, cache TTL, `remotePatterns` listo para añadir dominios. |
| Cabeceras | `next.config.ts` | Seguridad (`nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) y caché inmutable de assets. |
| `noindex` | `login/page.tsx`, `dashboard/page.tsx` | `createPageMetadata({ noIndex: true })` + `disallow` en robots. |
| Verificación | `.env.example` + `layout.tsx` | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` y `NEXT_PUBLIC_BING_SITE_VERIFICATION`. |
| Assets de marca | `public/` | `favicon.svg`, favicons 16/32, `apple-icon.png`, `icon-192/512.png`, `images/og-cover.jpg` (1200×630). |

### Añadir una página pública nueva

1. Crea la página como Server Component y usa `createPageMetadata`:

```tsx
// src/app/(marketing)/sobre-mi/page.tsx
import type { Metadata } from "next";

import { JsonLd } from "@/components/seo/json-ld";
import { buildWebPageJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Sobre mí",
  description: "Descripción única de 140-160 caracteres para esta página.",
  path: "/sobre-mi",
  keywords: ["sobre mí", "autor"],
  type: "profile",
});

export default function AboutPage() {
  return (
    <main id="contenido">
      <JsonLd
        data={buildWebPageJsonLd({
          path: "/sobre-mi",
          name: `Sobre mí | ${siteConfig.name}`,
          description: "Descripción única de 140-160 caracteres para esta página.",
        })}
      />
      {/* contenido */}
    </main>
  );
}
```

2. Regístrala en `publicRoutes` (`src/lib/seo/public-routes.ts`) para que aparezca en `sitemap.xml` y `llms.txt`.
3. Si tiene jerarquía, añade `<Breadcrumbs items={[...]} />`.
4. Usa siempre `next/image` con `alt` descriptivo y `width`/`height` o `sizes`.

### Contenido dinámico (blog, proyectos, catálogo...)

La capa de datos ya está preparada en `src/lib/db/posts.ts` (colección Firestore `posts`):

- `getAllPosts()`, `getPostBySlug(slug)`, `getRelatedPosts(post, limit)`.
- Para una ruta `/blog/[slug]`, usa `generateMetadata` + `generateStaticParams`, `createPageMetadata` con los datos reales del post, `buildArticleJsonLd` y `Breadcrumbs`.
- Para un listado `/blog`, usa `createPageMetadata` + `buildCollectionPageJsonLd` con todos los posts.
- Enlaces internos: `getRelatedPosts` para posts relacionados y filtros por tag (`/blog?tag=x`).
- `sitemap.xml`, `feed.xml` y `llms.txt` ya consumen `getAllPosts()` automáticamente.
- Las páginas privadas nuevas deben usar `createPageMetadata({ ..., noIndex: true })` y añadirse al `disallow` de `src/app/robots.ts`.

### Verificación y lanzamiento SEO

1. Rellena `src/lib/site.ts` con los datos reales del proyecto y define `NEXT_PUBLIC_SITE_URL` con el dominio final (en Vercel se usa `VERCEL_PROJECT_PRODUCTION_URL` como fallback).
2. Sustituye los iconos de `public/` y `public/images/og-cover.jpg` si cambia la marca.
3. Añade las variables de verificación y da de alta el dominio en Google Search Console y Bing Webmaster Tools.
4. Envía `sitemap.xml` manualmente la primera vez.
5. Valida con [Rich Results Test](https://search.google.com/test/rich-results) y [Schema Markup Validator](https://validator.schema.org/).

## Autenticación y base de datos (Firebase)

- **Auth** (`src/lib/firebase/client.ts` + `src/components/providers/auth-provider.tsx`): email/contraseña, sesión persistente y acceso demo local sin credenciales. `AuthGuard` protege `(dashboard)` y redirige a `/login`.
- **Firestore web** (`getFirebaseDb()`): para lecturas/escrituras desde componentes cliente respetando `firestore.rules`.
- **Firebase Admin** (`src/lib/firebase/admin.ts`, solo servidor): `getAdminApp()`, `getAdminAuth()`, `getAdminDb()`. Se activa con `FIREBASE_SERVICE_ACCOUNT_KEY` (JSON de la service account en base64 o plano) o `GOOGLE_APPLICATION_CREDENTIALS`.
- **Capa de datos** (`src/lib/db/`): tipos + consultas tipadas. Si Admin no está configurado devuelven `[]`/`null` para no romper el build.
- **Reglas** (`firestore.rules` + `firebase.json`): posts públicos solo lectura de publicados, datos de usuario solo para su dueño, denegado por defecto. Despliega con:

```bash
npx firebase-tools deploy --only firestore:rules
```

### Configurar Firebase paso a paso

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com).
2. Activa **Authentication → Sign-in method → Email/Password** y crea un usuario de prueba.
3. Activa **Firestore Database** (modo producción).
4. Copia `.env.example` a `.env.local` y rellena las claves de la app web (`NEXT_PUBLIC_FIREBASE_*`).
5. Para el SDK Admin, genera una service account en **Configuración del proyecto → Cuentas de servicio** y pásala a base64:

```bash
base64 -i service-account.json | tr -d '\n'
```

Pega el resultado en `FIREBASE_SERVICE_ACCOUNT_KEY`.

Sin variables de Firebase, la app sigue funcionando en modo demo (login automático y dashboard); el login real muestra un aviso de que Firebase no está configurado.

## Requisitos

- Node.js `>=20.9` (recomendado `24`, ver `.nvmrc`)
- npm `>=10`

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # opcional
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Scripts

| Script              | Descripción                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Servidor de desarrollo                       |
| `npm run build`     | Build de producción                          |
| `npm run start`     | Servidor de producción (tras `build`)        |
| `npm run lint`      | Comprobación con ESLint                      |
| `npm run typecheck` | Comprobación de tipos con TypeScript         |

## Estructura

```text
.
├── .github/
│   └── workflows/ci.yml       # Lint + typecheck + build en cada push/PR
├── public/                    # Assets de marca (favicons, iconos PWA, OG image)
├── src/
│   ├── app/                   # App Router: rutas, layouts, estilos globales
│   │   ├── (auth)/
│   │   │   └── login/page.tsx # Login (noindex)
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx     # AuthGuard para rutas privadas
│   │   │   └── dashboard/page.tsx # Dashboard (noindex)
│   │   ├── (marketing)/
│   │   │   ├── layout.tsx     # Header + footer públicos
│   │   │   └── page.tsx       # Landing pública "/"
│   │   ├── feed.xml/route.ts  # RSS generado desde Firestore
│   │   ├── llms.txt/route.ts  # Resumen markdown para LLMs (GEO)
│   │   ├── globals.css        # Tailwind v4, tokens del tema y animaciones
│   │   ├── layout.tsx         # Metadata global, JSON-LD raíz y providers
│   │   ├── manifest.ts        # Manifest PWA
│   │   ├── robots.ts          # robots.txt dinámico
│   │   └── sitemap.ts         # sitemap.xml dinámico
│   ├── components/
│   │   ├── auth/              # LoginForm, AuthGuard, AuthLoading
│   │   ├── dashboard/         # DashboardView
│   │   ├── icons/             # Iconos propios (GitHub)
│   │   ├── layout/            # Container, SiteHeader, SiteFooter
│   │   ├── providers/         # Providers globales (Mantine, Auth)
│   │   ├── react-bits/        # Componentes de React Bits
│   │   ├── seo/               # JsonLd, Breadcrumbs
│   │   └── ui/                # shadcn/ui + registries
│   ├── hooks/
│   │   └── use-auth.ts        # Hook de acceso a la sesión
│   └── lib/
│       ├── auth/              # Tipos, contexto, errores y sesión demo
│       ├── db/                # Tipos y consultas de Firestore
│       ├── firebase/          # Configuración, cliente web y Admin SDK
│       ├── seo/               # Metadata, JSON-LD, rutas públicas, XML
│       ├── site.ts            # Configuración central del sitio
│       └── utils.ts           # Helper cn()
├── AGENTS.md                  # Reglas para agentes de IA (generado por Next.js)
├── components.json            # Configuración de shadcn y registries
├── eslint.config.mjs
├── firebase.json              # Config de Firebase CLI (reglas de Firestore)
├── firestore.rules            # Reglas de seguridad de Firestore
├── guia-seo-nextjs.md         # Guía SEO/GEO de referencia
├── next.config.ts             # Imágenes y cabeceras HTTP
├── package.json
├── postcss.config.mjs         # Tailwind v4 + plugins de Mantine
├── tsconfig.json
├── .editorconfig
├── .env.example
├── .gitignore
└── .nvmrc
```

El alias `@/*` apunta a `src/*`: `import { Button } from "@/components/ui/button"`.

### Dónde va cada cosa cuando el proyecto crezca

- `src/app/` → rutas y layouts. Los grupos `(marketing)`, `(auth)` y `(dashboard)` separan páginas públicas, de acceso y privadas.
- `src/components/ui/` → primitivas de UI sin lógica de negocio.
- `src/components/<dominio>/` → componentes propios por dominio (`auth/`, `dashboard/`, `seo/`, `layout/`, `providers/`).
- `src/lib/seo/` → helpers SEO reutilizables (metadata, JSON-LD, rutas, XML).
- `src/lib/firebase/` y `src/lib/db/` → clientes de Firebase y capa de datos.
- `src/hooks/` y `src/types/` → custom hooks y tipos compartidos.
- `public/` → recursos estáticos servidos tal cual.

## Tema y estilos

- **Tailwind CSS v4** se configura desde CSS en `src/app/globals.css` (no hay `tailwind.config`).
- Los tokens de shadcn (`--background`, `--foreground`, `--primary`, etc.) están en `globals.css`. La app usa el tema oscuro (`.dark` en `<html>`).
- **Mantine** se inicializa en `src/app/layout.tsx` (`ColorSchemeScript`, `mantineHtmlProps`) y `src/components/providers/mantine-provider.tsx` (`MantineProvider` con `forceColorScheme="dark"`).
- `postcss.config.mjs` carga `@tailwindcss/postcss` y los plugins de Mantine.
- Los componentes de los registries están exentos de algunas reglas estrictas de ESLint en `eslint.config.mjs`.

## Variables de entorno

Copia `.env.example` a `.env.local` y ajusta los valores. Los ficheros `.env*` locales están ignorados por Git.

| Variable                                   | Descripción                                              | Por defecto             |
| ------------------------------------------ | -------------------------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_SITE_URL`                     | URL pública del sitio (canonical, OG, sitemap...)        | `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`     | Código de verificación de Google Search Console          | —                       |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION`       | Código `msvalidate.01` de Bing Webmaster Tools           | —                       |
| `NEXT_PUBLIC_FIREBASE_API_KEY`             | API key de la app web de Firebase                        | —                       |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`         | Auth domain de Firebase                                  | —                       |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`          | Project ID de Firebase                                   | —                       |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`      | Storage bucket de Firebase                               | —                       |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Messaging sender ID de Firebase                          | —                       |
| `NEXT_PUBLIC_FIREBASE_APP_ID`              | App ID de Firebase                                       | —                       |
| `FIREBASE_SERVICE_ACCOUNT_KEY`             | Service account JSON en base64/plano para el Admin SDK   | —                       |
| `CRON_SECRET`                              | Secreto para endpoints de cron/automatización            | —                       |

En Vercel, si `NEXT_PUBLIC_SITE_URL` no está definida, se usa `VERCEL_PROJECT_PRODUCTION_URL` como URL canónica. Define igualmente `NEXT_PUBLIC_SITE_URL` con tu dominio final.

## Automatización de contenido (opcional)

Si el proyecto necesita un blog con generación automática (sección 14 de la guía):

1. Crea un endpoint protegido con `Authorization: Bearer ${CRON_SECRET}` y prográmalo con Vercel Cron.
2. Genera con un LLM JSON estricto: `title`, `excerpt` (≤160 caracteres), `contentHtml`, `tags` (3-5).
3. Busca imagen y crédito, genera slug único y guarda el documento en la colección `posts` con `published: true`.
4. Las rutas `/blog/[slug]`, `sitemap.xml`, `feed.xml` y `llms.txt` ya leen de Firestore y aplican el SEO automáticamente.

## Despliegue

El proyecto funciona en [Vercel](https://vercel.com) sin configuración extra: importa el repositorio y define las variables de entorno. Sin variables de Firebase, el acceso demo sigue funcionando.
