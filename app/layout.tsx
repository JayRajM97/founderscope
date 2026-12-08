import type { Metadata, Viewport } from "next";
import { Archivo, Changa_One, Chivo_Mono, Instrument_Serif, Inter, Inter_Tight, JetBrains_Mono, Public_Sans } from "next/font/google";
import { DEFAULT_DESIGN, DESIGN_BOOT_SCRIPT } from "@/components/DesignSwitcher";
import Ticker from "@/components/Ticker";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const pop = Changa_One({ subsets: ["latin"], weight: "400", variable: "--font-pop" });
const focal = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-focal" });
const ui = Public_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-ui" });
const chivo = Chivo_Mono({ subsets: ["latin"], weight: "400", variable: "--font-chivo" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} · Tech horoscopes`, template: `%s · ${SITE_NAME}` },
  description: SITE_TAGLINE,
  openGraph: { siteName: SITE_NAME, type: "website", images: ["/api/og"] },
  twitter: { card: "summary_large_image", images: ["/api/og"] },
};

export const viewport: Viewport = { themeColor: "#fbfaf9", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable} ${display.variable} ${pop.variable} ${focal.variable} ${ui.variable} ${chivo.variable}`} data-design={DEFAULT_DESIGN} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: DESIGN_BOOT_SCRIPT }} />
      </head>
      <body>
        <Ticker />
        {children}
        <footer className="footer">
          <p>
            For fun. Fan-made and not affiliated with or endorsed by anyone named here. Horoscope text is ours; every quote is
            verbatim and linked to its source. Planet positions computed with{" "}
            <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noopener noreferrer">
              astronomy-engine
            </a>
            .
          </p>
        </footer>
      </body>
    </html>
  );
}
