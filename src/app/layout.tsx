import "@mantine/core/styles.layer.css";
import "./globals.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import {
  Atkinson_Hyperlegible,
  IBM_Plex_Mono,
  Spectral,
} from "next/font/google";

import { AuthProvider } from "@/components/providers/auth-provider";
import { MantineProvider } from "@/components/providers/mantine-provider";
import { ProfileProvider } from "@/components/providers/profile-provider";
import { JsonLd } from "@/components/seo/json-ld";
import { buildRootJsonLd } from "@/lib/seo/json-ld";
import { absoluteImageUrl } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const spectral = Spectral({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-spectral",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  creator: siteConfig.author.name,
  publisher: siteConfig.author.name,
  category: siteConfig.category,
  keywords: [...siteConfig.keywords],
  manifest: "/manifest.webmanifest",
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification
            ? { other: { "msvalidate.01": bingVerification } }
            : {}),
        },
      }
    : {}),
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
  alternates: {
    canonical: "/",
    languages: {
      [siteConfig.language]: "/",
      "x-default": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: absoluteImageUrl(siteConfig.ogImage.url),
        width: siteConfig.ogImage.width,
        height: siteConfig.ogImage.height,
        alt: siteConfig.ogImage.alt,
        type: siteConfig.ogImage.type,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    ...(siteConfig.twitter.site ? { site: siteConfig.twitter.site } : {}),
    ...(siteConfig.twitter.creator
      ? { creator: siteConfig.twitter.creator }
      : {}),
    title: siteConfig.title,
    description: siteConfig.description,
    images: [absoluteImageUrl(siteConfig.ogImage.url)],
  },
  ...(googleVerification
    ? { other: { "google-site-verification": googleVerification } }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: siteConfig.themeColor,
  colorScheme: "dark",
};

const rootJsonLd = buildRootJsonLd();

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang={siteConfig.language}
      {...mantineHtmlProps}
      suppressHydrationWarning
      className={cn(
        "dark font-sans",
        spectral.variable,
        atkinson.variable,
        plexMono.variable,
      )}
    >
      <head>
        <ColorSchemeScript forceColorScheme="dark" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`Novedades de ${siteConfig.name}`}
          href="/feed.xml"
        />
        <JsonLd id="json-ld-root" data={rootJsonLd} />
      </head>
      <body className="min-h-dvh bg-tinta text-papel antialiased">
        <MantineProvider>
          <AuthProvider>
            <ProfileProvider>{children}</ProfileProvider>
          </AuthProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
