import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PlayerProvider } from "@/contexts/PlayerContext";
import SiteBackground from "@/components/SiteBackground";
import PlayerDock from "@/components/player/PlayerDock";
import Nav from "@/components/Nav";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jbMono = JetBrains_Mono({
  variable: "--font-jb-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Rob Cazin — Full-Stack Developer, 3D Animator, Composer & Sound Designer",
    template: "%s — Rob Cazin",
  },
  description:
    "Portfolio for Rob Cazin — full-stack developer, Shopify specialist, 3D animator, composer, and sound designer. Bespoke Shopify themes, 3D animation since 1992, original scores, and sound design.",
  metadataBase: new URL("https://robcazin.com"),
  openGraph: {
    title: "Rob Cazin — Full-Stack Developer, 3D Animator, Composer & Sound Designer",
    description:
      "Bespoke Shopify themes, 3D animation since 1992, original scores, and sound design. Available for remote freelance work.",
    url: "https://robcazin.com",
    siteName: "Rob Cazin",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Rob Cazin — Full-Stack Developer, 3D Animator, Composer & Sound Designer",
    description:
      "Bespoke Shopify themes, 3D animation since 1992, original scores, and sound design.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jbMono.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <SiteBackground />
        <div className="site-shell">
          <PlayerProvider>
            <Nav />
            <main id="main-content">{children}</main>
            <PlayerDock />
          </PlayerProvider>
        </div>
      </body>
    </html>
  );
}
