import { WorkspaceLoader } from "@/components/ui/page-loader";
import { BRAND_NAME } from "@/lib/config";

export default function RootLoading() {
  return (
    <WorkspaceLoader
      fullScreen
      title={`Initialisation de ${BRAND_NAME}`}
      subtitle="Préparation de votre environnement de veille…"
    />
  );
}
