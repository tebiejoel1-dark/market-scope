import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { useLanguage, type Language } from "@/lib/language-provider";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-dyvox-dark text-dyvox-text">
      <PublicHeader language={language} setLanguage={setLanguage} />
      <main className="flex-1">{children}</main>
      <PublicFooter language={language} setLanguage={setLanguage} />
    </div>
  );
}
