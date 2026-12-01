import type { Metadata } from "next";
import { Jost, Cinzel, Cinzel_Decorative, Noto_Sans_Runic } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MagicLayer from "@/components/layout/MagicLayer";
import CookieNotice from "@/components/layout/CookieNotice";
import { SiteProfileProvider } from "@/components/layout/SiteProfile";
import { I18nProvider } from "@/i18n";
import { getContentOverrides, getSeoSettings, getSiteProfile } from "@/lib/content";

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const cinzelDecorative = Cinzel_Decorative({
  subsets: ["latin"],
  variable: "--font-cinzel-decorative",
  weight: ["400", "700", "900"],
});

const runic = Noto_Sans_Runic({
  subsets: ["runic"],
  variable: "--font-runic",
  weight: "400",
  display: "swap",
});

const DEFAULT_TITLE = "Dracon — Ilustração & Animação Mística";
const DEFAULT_DESCRIPTION =
  "Portfólio de ilustração e animação — arte mística, fantasia e mundos arcanos. Criando universos visuais onde magia e imaginação se encontram.";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();
  const title = seo.title || DEFAULT_TITLE;
  const description = seo.description || DEFAULT_DESCRIPTION;

  return {
    title: {
      default: title,
      template: "%s | Dracon",
    },
    description,
    keywords: [
      "ilustração",
      "animação",
      "concept art",
      "arte digital",
      "fantasia",
      "magia",
      "portfólio",
      "dracon",
      "arte mística",
    ],
    authors: [{ name: "Dracon" }],
    openGraph: {
      title,
      description,
      url: "https://dracon.art",
      siteName: "Dracon",
      locale: "pt_BR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [overrides, profile] = await Promise.all([getContentOverrides(), getSiteProfile()]);

  return (
    <html lang="pt-BR" className="scroll-smooth overflow-x-hidden">
      <body
        className={`${jost.variable} ${cinzel.variable} ${cinzelDecorative.variable} ${runic.variable} antialiased cosmic-bg min-h-screen overflow-x-hidden`}
      >
        <I18nProvider overrides={overrides}>
          <SiteProfileProvider profile={profile}>
            <MagicLayer />
            <Navbar />
            <main id="conteudo" className="relative z-10">
              {children}
            </main>
            <Footer />
            <CookieNotice />
          </SiteProfileProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
