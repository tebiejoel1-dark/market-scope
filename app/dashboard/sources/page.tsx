"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Monitor,
  RefreshCw,
  Globe,
  Pause,
  Play,
  Trash2,
  History,
  X,
  AlertCircle,
} from "lucide-react";
import { useSupabase } from "@/lib/workspace";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/page-loader";
import { httpsWebsiteSchema } from "@/lib/validation";

type MonitoredSource = {
  id: string;
  workspace_id: string;
  competitor_id: string;
  url: string;
  page_type: string;
  status: string;
  last_status_message: string | null;
  last_checked_at: string | null;
  created_at: string;
};

type CompetitorLight = {
  id: string;
  name: string;
};

function sourcePlatform(raw: string) {
  try {
    const host = new URL(raw).hostname;
    if (/(^|\.)tiktok\.com$/i.test(host)) return "TikTok";
    if (/(^|\.)(chariow\.com|mychariow\.shop)$/i.test(host)) return "Chariow";
  } catch { /* Adresse en cours de saisie */ }
  return "Site web";
}

const PAGE_TYPE_LABELS: Record<string, string> = {
  accueil: "Accueil",
  produits: "Produits",
  tarifs: "Tarifs",
  fonctionnalites: "Fonctionnalités",
  offres: "Offres",
  recrutement: "Recrutement",
  blog: "Blog",
  apropos: "À propos",
  autre: "Autre",
};

const STATUS_COLORS: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  error: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  pending: "bg-dyvox-dark text-dyvox-muted border-dyvox-border",
  blocked: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
  paused: "bg-dyvox-dark text-dyvox-muted border-dyvox-border",
};

export default function SourcesPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [sources, setSources] = useState<MonitoredSource[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorLight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState<Set<string>>(new Set());
  const [scanningAll, setScanningAll] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [lastScanResults, setLastScanResults] = useState<
    Array<{
      source_id: string;
      url: string;
      status: string;
      title: string | null;
      prices_found: number;
      offers_found: number;
      prices?: Array<{ amount: number; currency: string; billingPeriod?: string | null }>;
      offers?: Array<{ name: string | null; price: string | null; billingPeriod?: string | null; promotionText?: string | null }>;
      change_created: boolean;
      error: string | null;
    }>
  >([]);

  const [historySource, setHistorySource] = useState<MonitoredSource | null>(null);
  const [snapshots, setSnapshots] = useState<any[]>([]);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);

  const [form, setForm] = useState({
    competitor_id: "",
    url: "",
    page_type: "accueil",
  });

  const load = useCallback(async () => {
    if (!supabase) return;
    const { getCurrentWorkspaceId } = await import("@/lib/workspace");
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id) {
      setSources([]);
      setCompetitors([]);
      setIsLoading(false);
      return;
    }

    const [srcRes, compRes] = await Promise.all([
      supabase
        .from("monitored_sources")
        .select("*")
        .eq("workspace_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("competitors")
        .select("id, name")
        .eq("workspace_id", id)
        .order("name", { ascending: true }),
    ]);

    if (srcRes.error) {
      setErrorMessage("Impossible de charger les sources surveillées.");
      setSources([]);
    } else {
      setSources(srcRes.data ?? []);
    }

    if (compRes.error) {
      setCompetitors([]);
    } else {
      setCompetitors(compRes.data ?? []);
    }

    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load, supabase]);

  useEffect(() => {
    if (!historySource && !openForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHistorySource(null);
        setOpenForm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [historySource, openForm]);

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceId || !supabase) return;
    setErrorMessage("");
    setStatusMessage("");

    const urlCheck = httpsWebsiteSchema.safeParse(form.url);
    if (!urlCheck.success) {
      setErrorMessage(
        urlCheck.error.issues[0]?.message ||
          "L'URL de la page doit commencer par https://."
      );
      return;
    }

    setSaving(true);

    const { data: inserted, error } = await supabase
      .from("monitored_sources")
      .insert({
        workspace_id: workspaceId,
        competitor_id: form.competitor_id,
        url: form.url.trim(),
        page_type: form.page_type,
        status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      setErrorMessage("Impossible d'ajouter cette source. Vérifiez les informations saisies.");
      setSaving(false);
      return;
    }

    setOpenForm(false);
    setForm({ competitor_id: "", url: "", page_type: "accueil" });
    setSaving(false);

    if (inserted?.id) {
      await handleScanSourceById(inserted.id);
    }
    load();
  };

  const handleScanSourceById = async (sourceId: string) => {
    if (!workspaceId || !supabase) return;
    const { data: src } = await supabase
      .from("monitored_sources")
      .select("url")
      .eq("id", sourceId)
      .eq("workspace_id", workspaceId)
      .maybeSingle();
    const url = src?.url;
    if (!url) {
      setErrorMessage("Cette source est introuvable. Actualisez la liste.");
      return;
    }

    setErrorMessage("");
    setStatusMessage("");
    setScanning((prev) => new Set([...prev, url]));
    try {
      const res = await fetch("/api/sources/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_id: sourceId }),
      });
      const json = await res.json().catch(() => ({}));
      const scanItems = Array.isArray(json.results) ? json.results : [];
      if (!res.ok) {
        setErrorMessage(json.error || "Échec du scan.");
      } else {
        setLastScanResults(scanItems);
        const first = scanItems[0];
        if (first?.status === "partial") {
          setStatusMessage("Collecte partielle. Consultez les détails de la source ci-dessous.");
        } else if (!first || first.status !== "ok") {
          setErrorMessage(
            first?.error || json.message || "La page n’a pas pu être collectée."
          );
        } else {
          const totalPrices = scanItems.reduce(
            (acc: number, item: any) => acc + (item.prices_found ?? 0),
            0
          );
          const totalOffers = scanItems.reduce(
            (acc: number, item: any) => acc + (item.offers_found ?? 0),
            0
          );
          setStatusMessage(
            `Collecte terminée : ${json.scanned ?? 1} source analysée, ${json.changes ?? 0} changement(s), ${totalPrices} prix et ${totalOffers} offre(s) identifié(s).`
          );
        }
      }
      load();
    } catch {
      setErrorMessage("Échec du scan.");
    } finally {
      setScanning((prev) => {
        const next = new Set(prev);
        next.delete(url);
        return next;
      });
    }
  };

  const handleScanAll = async () => {
    if (!workspaceId) return;
    setErrorMessage("");
    setStatusMessage("");
    setScanningAll(true);
    try {
      const res = await fetch("/api/sources/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json().catch(() => ({}));
      const scanItems = Array.isArray(json.results) ? json.results : [];
      if (!res.ok) {
        setErrorMessage(json.error || "Échec du scan global.");
      } else {
        setLastScanResults(scanItems);
        const totalPrices = scanItems.reduce(
          (acc: number, item: any) => acc + (item.prices_found ?? 0),
          0
        );
        const totalOffers = scanItems.reduce(
          (acc: number, item: any) => acc + (item.offers_found ?? 0),
          0
        );
        const failedCount = scanItems.filter(
          (item: any) => item.status === "error" || item.status === "blocked"
        ).length;
        setStatusMessage(
          json.message ||
            `Scan global terminé : ${json.scanned ?? 0} source(s) vérifiée(s), ${json.changes ?? 0} changement(s), ${totalPrices} prix et ${totalOffers} offre(s) extraits${failedCount > 0 ? ` (${failedCount} en erreur/bloquée)` : ""}.`
        );
      }
      load();
    } catch {
      setErrorMessage("Impossible d'exécuter le scan global.");
    } finally {
      setScanningAll(false);
    }
  };

  const handleTogglePause = async (s: MonitoredSource) => {
    if (!supabase) return;
    const nextStatus = s.status === "paused" ? "active" : "paused";
    const { error } = await supabase
      .from("monitored_sources")
      .update({ status: nextStatus })
      .eq("id", s.id);
    if (error) {
      setErrorMessage("Impossible de modifier l'état de cette source.");
      return;
    }
    setSources((prev) =>
      prev.map((item) => (item.id === s.id ? { ...item, status: nextStatus } : item))
    );
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Supprimer cette source surveillée et son historique ?")) return;
    if (!supabase) return;
    const { error } = await supabase.from("monitored_sources").delete().eq("id", id);
    if (error) {
      setErrorMessage("Impossible de supprimer cette source.");
      return;
    }
    load();
  };

  const openHistory = async (s: MonitoredSource) => {
    setHistorySource(s);
    if (!supabase || !workspaceId) return;
    setLoadingSnapshots(true);
    const { data } = await supabase
      .from("source_snapshots")
      .select("*")
      .eq("workspace_id", workspaceId)
      .eq("monitored_source_id", s.id)
      .order("collected_at", { ascending: false })
      .limit(12);
    setSnapshots(data ?? []);
    setLoadingSnapshots(false);
  };

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement des sources surveillées…" cards={4} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-dyvox-cyan/10 border border-dyvox-cyan/25 flex items-center justify-center text-dyvox-cyan">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Sources surveillées</h1>
            <p className="text-sm text-dyvox-muted">
              Suivez vos pages web, les publications TikTok et les boutiques Chariow.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {sources.length > 0 && (
            <Button
              variant="outline"
              onClick={handleScanAll}
              disabled={scanningAll || scanning.size > 0}
              icon={<RefreshCw className={`w-4 h-4 ${scanningAll ? "animate-spin" : ""}`} />}
            >
              {scanningAll ? "Scan en cours…" : "Tout scanner"}
            </Button>
          )}
          <Button onClick={() => { setErrorMessage(""); setOpenForm(true); }} icon={<Plus className="w-4 h-4" />}>
            Ajouter une source
          </Button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-600 dark:text-red-400">
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-sm text-emerald-600 dark:text-emerald-400">
          {statusMessage}
        </div>
      )}

      {lastScanResults.length > 0 && (
        <Card className="p-4 sm:p-5 space-y-3 border-dyvox-yellow/30">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-dyvox-text">
                Dernier résultat d&apos;extraction
              </h2>
              <p className="text-xs text-dyvox-muted">
                Données extraites lors de la collecte la plus récente
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLastScanResults([])}
              className="p-1.5 rounded-lg border border-dyvox-border text-dyvox-muted hover:text-dyvox-text transition-colors"
              aria-label="Fermer le résumé d'extraction"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {lastScanResults.map((res) => (
              <div
                key={res.source_id}
                className="min-w-0 rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3.5 space-y-2 text-xs [overflow-wrap:anywhere]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-dyvox-text truncate">
                    {res.title || res.url}
                  </span>
                  <Badge
                    variant="outline"
                    className={
                      res.status === "ok"
                        ? STATUS_COLORS.active
                        : res.status === "blocked" || res.status === "partial"
                        ? STATUS_COLORS.blocked
                        : STATUS_COLORS.error
                    }
                  >
                    {res.status === "ok" ? "Collectée" : res.status === "partial" ? "Partielle" : res.status === "blocked" ? "Bloquée" : "Erreur"}
                  </Badge>
                </div>
                {res.error ? (
                  <p className={res.status === "partial" ? "text-dyvox-warning" : "text-dyvox-danger"}>{res.error}</p>
                ) : (
                  <div className="space-y-1.5 text-dyvox-muted">
                    <p>
                      {res.prices_found} prix · {res.offers_found} offre(s) ·{" "}
                      {res.change_created ? "Changement enregistré" : "Aucun nouvel écart"}
                    </p>
                    {res.offers && res.offers.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {res.offers.slice(0, 4).map((o, idx) => (
                          <span
                            key={idx}
                            className="inline-flex flex-wrap items-center gap-1 rounded-md border border-dyvox-border bg-dyvox-darker px-2 py-1 text-xs text-dyvox-text"
                          >
                            <span className="font-semibold">{o.name || "Offre"}</span>
                            {o.price && (
                              <span className="text-dyvox-yellow font-mono">
                                {o.price}
                              </span>
                            )}
                            {o.billingPeriod && (
                              <span className="text-dyvox-muted">/ {o.billingPeriod}</span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {!workspaceId && (
        <Card className="p-8 text-center">
          <CardTitle className="text-dyvox-text">Aucun espace de veille</CardTitle>
          <CardDescription className="mt-1">Veuillez vous connecter ou créer un compte.</CardDescription>
        </Card>
      )}

      {workspaceId && (
        <>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            <Card className="p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">Sources actives</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                {sources.filter((s) => s.status === "active").length}
              </p>
            </Card>
            <Card className="p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">En erreur / bloquées</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1 tabular-nums">
                {sources.filter((s) => s.status === "error" || s.status === "blocked").length}
              </p>
            </Card>
            <Card className="p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">En attente / pause</p>
              <p className="text-2xl font-bold text-dyvox-yellow mt-1 tabular-nums">
                {sources.filter((s) => s.status === "pending" || s.status === "paused").length}
              </p>
            </Card>
            <Card className="p-4 sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">Total</p>
              <p className="text-2xl font-bold text-dyvox-text mt-1 tabular-nums">{sources.length}</p>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Pages à surveiller</CardTitle>
              <CardDescription>
                Les erreurs ou blocages éventuels s&apos;affichent explicitement sous chaque source.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {sources.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-dyvox-muted">Aucune source configurée pour cet espace.</p>
                </div>
              ) : (
                <div className="source-list overflow-x-auto">
                  <table className="w-full text-sm max-sm:[&_th]:px-3 max-sm:[&_td]:px-3">
                    <thead>
                      <tr className="border-b border-dyvox-border bg-dyvox-dark/40">
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Concurrent</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Page / URL</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Type de page</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Statut</th>
                        <th className="px-6 py-3 text-right font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Dernière vérif.</th>
                        <th className="px-6 py-3 text-right font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dyvox-border">
                      {sources.map((s) => {
                        const comp = competitors.find((c) => c.id === s.competitor_id);
                        const isScanning = scanning.has(s.url);
                        return (
                          <tr key={s.id} className="hover:bg-dyvox-panelHover/60 transition-colors">
                            <td className="source-name px-6 py-4 font-semibold text-dyvox-text whitespace-nowrap">{comp?.name ?? "—"}</td>
                            <td className="source-address px-6 py-4 max-w-[260px]">
                              <div className="text-sm font-semibold">{sourcePlatform(s.url)}</div>
                              <div className="text-dyvox-muted text-xs truncate" title={s.url}>{s.url}</div>
                              {s.last_status_message && (
                                <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-dyvox-warning">
                                  <AlertCircle className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate max-w-[240px]">{s.last_status_message}</span>
                                </p>
                              )}
                            </td>
                            <td className="source-kind px-6 py-4 text-dyvox-text whitespace-nowrap">{PAGE_TYPE_LABELS[s.page_type] ?? s.page_type}</td>
                            <td className="source-status px-6 py-4 whitespace-nowrap">
                              <Badge variant="outline" className={STATUS_COLORS[s.status]}>
                                {s.status === "active" ? "Actif" : s.status === "error" ? "Erreur" : s.status === "pending" ? "En attente" : s.status === "blocked" ? "Bloqué" : "En pause"}
                              </Badge>
                            </td>
                            <td className="source-checked px-6 py-4 text-right text-dyvox-muted font-mono text-xs whitespace-nowrap">
                              {s.last_checked_at
                                ? new Date(s.last_checked_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
                                : "Jamais"}
                            </td>
                            <td className="source-actions px-6 py-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="p-2"
                                  disabled={scanningAll || isScanning}
                                  onClick={() => handleScanSourceById(s.id)}
                                  title="Scanner maintenant"
                                >
                                  {isScanning ? (
                                    <RefreshCw className="w-4 h-4 animate-spin text-dyvox-yellow" />
                                  ) : (
                                    <Monitor className="w-4 h-4" />
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="p-2"
                                  onClick={() => openHistory(s)}
                                  title="Historique des captures"
                                >
                                  <History className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="p-2"
                                  onClick={() => handleTogglePause(s)}
                                  title={s.status === "paused" ? "Réactiver" : "Mettre en pause"}
                                >
                                  {s.status === "paused" ? <Play className="w-4 h-4 text-emerald-500" /> : <Pause className="w-4 h-4" />}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="p-2 text-red-600 dark:text-red-400 hover:bg-red-500/10"
                                  onClick={() => handleDelete(s.id)}
                                  title="Supprimer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          <AnimatePresence>
            {historySource && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
                onClick={() => setHistorySource(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Historique des captures"
                  className="glass-strong rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-5"
                  onClick={(e) => e.stopPropagation()}
                >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-dyvox-text">Historique des captures</h2>
                    <p className="text-xs font-mono text-dyvox-muted truncate max-w-lg mt-0.5">{historySource.url}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHistorySource(null)}
                    className="p-2 rounded-xl border border-dyvox-border text-dyvox-muted hover:text-dyvox-text"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {loadingSnapshots ? (
                  <p className="text-xs text-dyvox-muted text-center py-8">Chargement des captures…</p>
                ) : snapshots.length === 0 ? (
                  <p className="text-xs text-dyvox-muted text-center py-8">Aucune capture enregistrée pour cette source.</p>
                ) : (
                  <div className="space-y-3">
                    {snapshots.map((snap) => (
                      <div key={snap.id} className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-mono text-xs text-dyvox-yellow">
                            {new Date(snap.collected_at).toLocaleString("fr-FR")}
                          </span>
                          <div className="flex items-center gap-2">
                            {snap.content_hash && (
                              <span className="font-mono text-[10px] text-dyvox-muted">
                                #{snap.content_hash.slice(0, 8)}
                              </span>
                            )}
                            <Badge
                              variant="outline"
                              className={
                                snap.collection_status === "ok"
                                  ? STATUS_COLORS.active
                                  : snap.collection_status === "blocked" ||
                                    snap.collection_status === "partial"
                                  ? STATUS_COLORS.blocked
                                  : STATUS_COLORS.error
                              }
                            >
                              {snap.collection_status}
                            </Badge>
                          </div>
                        </div>
                        {snap.error_message && (
                          <p className="text-xs text-red-600 dark:text-red-400">{snap.error_message}</p>
                        )}
                        {snap.extracted_content && (
                          <p className="text-xs text-dyvox-muted line-clamp-3 leading-relaxed">
                            {snap.extracted_content}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {openForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                onClick={() => setOpenForm(false)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Ajouter une source"
                  className="glass-strong glass-spotlight rounded-2xl p-6 max-w-md w-full max-h-[92dvh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                <h2 className="text-xl font-bold text-dyvox-text mb-5">Ajouter une source</h2>
                {competitors.length === 0 && <Link href="/dashboard/competitors" className="block mb-4 text-sm font-bold text-dyvox-yellow">Ajoutez d’abord un concurrent →</Link>}
                {errorMessage && <p role="alert" className="mb-4 text-sm text-dyvox-danger">{errorMessage}</p>}
                <form onSubmit={handleAddSource} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="source-competitor_id" className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Concurrent</label>
                    <select id="source-competitor_id" name="competitor_id" value={form.competitor_id} onChange={(e) => setForm((prev) => ({ ...prev, competitor_id: e.target.value }))} className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-sm text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60" required>
                      <option value="">Sélectionner un concurrent</option>
                      {competitors.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="source-url" className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Lien public · {sourcePlatform(form.url)}</label>
                    <Input id="source-url" name="url" type="url" value={form.url} onChange={(e) => setForm((prev) => ({ ...prev, url: e.target.value }))} placeholder="https://…" required />
                    <p className="text-xs text-dyvox-muted leading-relaxed">Site web, boutique ou produit Chariow, profil ou vidéo TikTok. Certains sites limitent les informations visibles.</p>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="source-page_type" className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Type de page</label>
                    <select id="source-page_type" name="page_type" value={form.page_type} onChange={(e) => setForm((prev) => ({ ...prev, page_type: e.target.value }))} className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-sm text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60">
                      <option value="accueil">Accueil</option>
                      <option value="produits">Produits</option>
                      <option value="tarifs">Tarifs</option>
                      <option value="fonctionnalites">Fonctionnalités</option>
                      <option value="offres">Offres</option>
                      <option value="recrutement">Recrutement</option>
                      <option value="blog">Blog</option>
                      <option value="apropos">À propos</option>
                      <option value="autre">Autre</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-3 pt-3">
                    <Button type="button" variant="ghost" onClick={() => setOpenForm(false)}>Annuler</Button>
                    <Button type="submit" variant="default" disabled={saving || competitors.length === 0}>{saving ? "Enregistrement…" : "Ajouter"}</Button>
                  </div>
                </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
