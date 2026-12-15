import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import ClientThemeProvider from "@/components/providers/client-theme-provider";
import { FirstVisitGate } from "@/components/legal/first-visit-gate";
import { LanguageProvider } from "@/lib/language-provider";
import { BRAND_NAME, BRAND_DESCRIPTION, BRAND_MARK_PATH } from "@/lib/config";
import "./globals.css";

export const dynamic = "force-dynamic";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND_NAME} — Intelligence concurrentielle`,
  description: BRAND_DESCRIPTION,
  icons: {
    icon: BRAND_MARK_PATH,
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${plusJakarta.variable} ${jetbrainsMono.variable} font-jakarta bg-dyvox-dark text-dyvox-text antialiased selection:bg-dyvox-brand selection:text-white`}
      >
        <ClientThemeProvider>
          <LanguageProvider>
            <FirstVisitGate>{children}</FirstVisitGate>
          </LanguageProvider>
        </ClientThemeProvider>
      </body>
    </html>
  );
}
