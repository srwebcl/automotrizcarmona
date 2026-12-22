import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmartWhatsAppButton from "@/components/SmartWhatsAppButton";
import ConsentGatedScripts from "@/components/ConsentGatedScripts";
import CookieConsent from "@/components/CookieConsent";
import { getLayoutBrands } from "@/lib/api/layoutBrands";
import { getMarketingScripts } from "@/lib/api/marketingScripts";
import { CONSENT_BOOTSTRAP_SCRIPT } from "@/lib/consentBootstrap";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Automotriz Carmona | Líderes en Venta de Autos Nuevos & Seminuevos",
  description: "Compra, vende o financia tu próximo auto con el respaldo de 30 años de trayectoria.",
  openGraph: {
    title: "Automotriz Carmona | Líderes en Venta de Autos",
    description: "Compra, vende o financia tu próximo auto con el respaldo de 30 años de trayectoria.",
    url: 'https://automotrizcarmona.cl',
    siteName: 'Automotriz Carmona',
    locale: 'es_CL',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Automotriz Carmona",
    description: "Compra, vende o financia tu próximo auto con el respaldo de 30 años de trayectoria.",
  }
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [layoutBrands, marketingScripts] = await Promise.all([
    getLayoutBrands(),
    getMarketingScripts(),
  ]);

  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Google Consent Mode v2 y bloqueo de Meta antes de cualquier script de marketing */}
        <script id="consent-bootstrap" dangerouslySetInnerHTML={{ __html: CONSENT_BOOTSTRAP_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "AutoDealer",
              "name": "Automotriz Carmona",
              "image": "https://www.automotrizcarmona.cl/images/logo-carmona.avif",
              "@id": "https://www.automotrizcarmona.cl",
              "url": "https://www.automotrizcarmona.cl",
              "telephone": "+56 51 220 0200",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Balmaceda 3681",
                "addressLocality": "La Serena",
                "addressRegion": "Coquimbo",
                "addressCountry": "CL"
              },
              "sameAs": [
                "https://www.instagram.com/carmonaycia.cl",
                "https://web.facebook.com/profile.php?id=61555852684093",
                "https://www.linkedin.com/company/carmonaycia"
              ]
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-white text-gray-900`}
        suppressHydrationWarning
      >
        <Navbar layoutBrands={layoutBrands} />
        {children}
        <SmartWhatsAppButton />
        <Footer />

        <CookieConsent />
        {/* Scripts de marketing (GTM, GA4, Ads, Meta Pixel, etc.): solo se cargan
            después de que el visitante acepta en el aviso de cookies (Ley 21.719). */}
        <ConsentGatedScripts scripts={marketingScripts} />
      </body>
    </html>
  );
}
