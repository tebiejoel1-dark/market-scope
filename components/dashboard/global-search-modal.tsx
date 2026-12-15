"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Brain,
  Clock,
  DollarSign,
  FileText,
  Search,
  Users,
  X,
  ArrowRight,
} from "lucide-react";
import { useSupabase, getCurrentWorkspaceId } from "@/lib/workspace";

interface SearchResultItem {
  id: string;
  kind: "competitor" | "change" | "offer" | "analysis" | "report";
  title: string;
  subtitle: string;
  href: string;
  meta?: string;
}

const KIND_FILTERS: Array<{ id: "all" | SearchResultItem["kind"]; label: string }> = [
  { id: "all", label: "Tout" },
  { id: "competitor", label: "Concurrents" },
  { id: "change", label: "Changements" },
  { id: "offer", label: "Offres & Prix" },
  { id: "analysis", label: "Analyses" },
  { id: "report", label: "Rapports" },
];

const KIND_META: Record<
  SearchResultItem["kind"],
  { label: string; icon: React.ReactNode }
> = {
  competitor: { label: "Concurrent", icon: <Users className="w-4 h-4 text-dyvox-yellow" /> },
  change: { label: "Changement", icon: <Clock className="w-4 h-4 text-blue-500" /> },
  offer: { label: "Offre / Prix", icon: <DollarSign className="w-4 h-4 text-emerald-500" /> },
  analysis: { label: "Analyse IA", icon: <Brain className="w-4 h-4 text-purple-500" /> },
  report: { label: "Rapport", icon: <FileText className="w-4 h-4 text-amber-500" /> },
};

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const supabase = useSupabase();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"all" | SearchResultItem["kind"]>("all");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<SearchResultItem[]>([]);

  useEffect(() => {
    if (!open || !supabase) return;
    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const wsId = await getCurrentWorkspaceId();
        if (!wsId || cancelled) {
          setItems([]);
          setLoading(false);
          return;
        }

        const [compRes, changeRes, offerRes, analysisRes, reportRes] = await Promise.all([
          supabase
            .from("competitors")
            .select("id, name, sector, website_url, personal_notes")
            .eq("workspace_id", wsId)
            .limit(40),
          supabase
            .from("change_events")
            .select("id, title, summary, category, importance, detected_at, personal_note")
            .eq("workspace_id", wsId)
            .order("detected_at", { ascending: false })
            .limit(60),
          supabase
            .from("offer_records")
            .select("id, offer_name, price_amount, currency, promotion_text")
            .eq("workspace_id", wsId)
            .order("last_observed_at", { ascending: false })
            .limit(40),
          supabase
            .from("ai_analyses")
            .select("id, observed_facts, recommendations, change_events(title)")
            .eq("workspace_id", wsId)
            .order("created_at", { ascending: false })
            .limit(30),
          supabase
            .from("reports")
            .select("id, title, schedule_type, created_at")
            .eq("workspace_id", wsId)
            .order("created_at", { ascending: false })
            .limit(20),
        ]);

        if (cancelled) return;

        const merged: SearchResultItem[] = [];

        (compRes.data ?? []).forEach((c: any) => {
          merged.push({
            id: `comp-${c.id}`,
            kind: "competitor",
            title: c.name,
            subtitle: [c.sector, c.website_url, c.personal_notes].filter(Boolean).join(" · ") || "Concurrent suivi",
            href: "/dashboard/competitors",
            meta: "Concurrent",
          });
        });

        (changeRes.data ?? []).forEach((ch: any) => {
          merged.push({
            id: `chg-${ch.id}`,
            kind: "change",
            title: ch.title,
            subtitle: [ch.summary, ch.personal_note].filter(Boolean).join(" — "),
            href: "/dashboard/changes",
            meta: ch.detected_at ? new Date(ch.detected_at).toLocaleDateString("fr-FR") : ch.category,
          });
        });

        (offerRes.data ?? []).forEach((o: any) => {
          merged.push({
            id: `off-${o.id}`,
            kind: "offer",
            title: o.offer_name,
            subtitle: [
              o.price_amount !== null ? `${o.price_amount} ${o.currency || ""}` : "Prix non précisé",
              o.promotion_text,
            ]
              .filter(Boolean)
              .join(" · "),
            href: "/dashboard/offers",
            meta: "Offre",
          });
        });

        (analysisRes.data ?? []).forEach((a: any) => {
          merged.push({
            id: `ana-${a.id}`,
            kind: "analysis",
            title: a.change_events?.title || "Analyse IA",
            subtitle: [...(a.observed_facts ?? []), ...(a.recommendations ?? [])].slice(0, 2).join(" · "),
            href: "/dashboard/analyses",
            meta: "Analyse",
          });
        });

        (reportRes.data ?? []).forEach((r: any) => {
          merged.push({
            id: `rep-${r.id}`,
            kind: "report",
            title: r.title,
            subtitle: `Type : ${r.schedule_type}`,
            href: "/dashboard/reports",
            meta: r.created_at ? new Date(r.created_at).toLocaleDateString("fr-FR") : "Rapport",
          });
        });

        setItems(merged);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, supabase]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (kindFilter !== "all" && item.kind !== kindFilter) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          (item.meta || "").toLowerCase().includes(q)
        );
      })
      .slice(0, 24);
  }, [items, kindFilter, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-4 bg-black/65 backdrop-blur-md no-print"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Recherche globale dans l'espace de veille"
            className="glass-strong rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-dyvox-border">
              <Search className="w-4 h-4 text-dyvox-yellow flex-shrink-0" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un concurrent, tarif, changement, note, rapport…"
                className="flex-1 bg-transparent text-sm text-dyvox-text placeholder:text-dyvox-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover transition-colors"
                aria-label="Fermer la recherche"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 px-4 py-2.5 border-b border-dyvox-border bg-dyvox-dark/35">
              {KIND_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setKindFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    kindFilter === f.id
                      ? "bg-dyvox-brand text-dyvox-ink font-semibold"
                      : "text-dyvox-muted hover:text-dyvox-text hover:bg-dyvox-panelHover"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-3 space-y-1.5">
              {loading ? (
                <p className="text-xs text-dyvox-muted text-center py-10">
                  Indexation de votre espace de veille…
                </p>
              ) : filtered.length === 0 ? (
                <p className="text-xs text-dyvox-muted text-center py-10">
                  Aucun résultat trouvé pour cette recherche.
                </p>
              ) : (
                filtered.map((item) => {
                  const meta = KIND_META[item.kind];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        router.push(item.href);
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:bg-dyvox-panelHover/80 border border-transparent hover:border-dyvox-border transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-dyvox-dark border border-dyvox-border flex items-center justify-center flex-shrink-0">
                        {meta.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-dyvox-text truncate">
                            {item.title}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-dyvox-border text-dyvox-muted flex-shrink-0">
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-dyvox-muted truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-dyvox-muted group-hover:text-dyvox-yellow transition-colors flex-shrink-0" />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
