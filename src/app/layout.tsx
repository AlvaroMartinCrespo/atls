import "@mantine/core/styles.css";
import "./globals.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { Geist } from "next/font/google";

import { AuthProvider } from "@/components/providers/auth-provider";
import { MantineProvider } from "@/components/providers/mantine-provider";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteImageUrl } from "@/lib/seo/metadata";
import { buildRootJsonLd } from "@/lib/seo/json-ld";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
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
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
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
      className={cn("dark font-sans", geist.variable)}
    >
      <head>
        <ColorSchemeScript forceColorScheme="dark" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title={`Blog de ${siteConfig.name}`}
          href="/feed.xml"
        />
        <JsonLd id="json-ld-root" data={rootJsonLd} />
      </head>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        <MantineProvider>
          <AuthProvider>{children}</AuthProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
