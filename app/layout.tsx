import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import ClientThemeProvider from "@/components/providers/client-theme-provider";
import { FirstVisitGate } from "@/components/legal/first-visit-gate";
import { LanguageProvider } from "@/lib/language-provider";
import { BRAND_NAME, BRAND_DESCRIPTION, BRAND_MARK_PATH } from "@/lib/config";
import "./globals.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#7957e8" };

export const metadata: Metadata = {
  title: `${BRAND_NAME} — Intelligence concurrentielle`,
  description: BRAND_DESCRIPTION,
  icons: {
    icon: BRAND_MARK_PATH,
    apple: [BRAND_MARK_PATH],
  },
  openGraph: {
    siteName: BRAND_NAME,
    title: `${BRAND_NAME} — Intelligence concurrentielle`,
    description: BRAND_DESCRIPTION,
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("marketscope-theme");
    var isDark = saved ? saved === "dark" : true;
    var root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
    }
  } catch (e) {}
})();
`;

const swRegisterScript = `
(function() {
  if (
    "serviceWorker" in navigator &&
    (window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    navigator.serviceWorker.register("/sw.js").then(function(reg) {
      if (reg && typeof reg.update === "function") {
        reg.update().catch(function() {});
      }
    }).catch(function() {});
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="MarketScope" />
      </head>
      <body
        className={`font-jakarta bg-dyvox-dark text-dyvox-text antialiased selection:bg-dyvox-brand selection:text-white`}
      >
        <ClientThemeProvider>
          <LanguageProvider>
            <FirstVisitGate>{children}</FirstVisitGate>
          </LanguageProvider>
        </ClientThemeProvider>
        <script dangerouslySetInnerHTML={{ __html: swRegisterScript }} />
      </body>
    </html>
  );
}
