"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  Download,
  Clock,
  Eye,
  Printer,
  X,
  ExternalLink,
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

const schedules = [
  { value: "manual", label: "À la demande" },
  { value: "weekly", label: "Hebdomadaire" },
  { value: "monthly", label: "Mensuel" },
];

const detailLevels = [
  { value: "synthetique", label: "Synthétique" },
  { value: "standard", label: "Standard" },
  { value: "detaille", label: "Détaillé" },
];

const allCategories = [
  { value: "prix", label: "Prix" },
  { value: "offre", label: "Offres" },
  { value: "produit", label: "Produits" },
  { value: "fonctionnalite", label: "Fonctionnalités" },
  { value: "actualite", label: "Actualités" },
  { value: "communication", label: "Communications" },
  { value: "page", label: "Pages" },
];

const statusColors: Record<string, string> = {
  scheduled: "text-dyvox-muted border-dyvox-border bg-dyvox-dark",
  generating: "text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/10",
  generated: "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  failed: "text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10",
};

export default function ReportsPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [competitors, setCompetitors] = useState<Array<{ id: string; name: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [scheduleType, setScheduleType] = useState<string>("manual");
  const [detailLevel, setDetailLevel] = useState<string>("standard");
  const [periodStart, setPeriodStart] = useState<string>("");
  const [periodEnd, setPeriodEnd] = useState<string>("");
  const [competitorIds, setCompetitorIds] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    allCategories.map((c) => c.value)
  );
  const [topicsInput, setTopicsInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [viewingReport, setViewingReport] = useState<any | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { getCurrentWorkspaceId } = await import("@/lib/workspace");
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id) {
      setReports([]);
      setCompetitors([]);
      setIsLoading(false);
      return;
    }
    const [repRes, compRes] = await Promise.all([
      supabase.from("reports").select("*").eq("workspace_id", id).order("created_at", { ascending: false }),
      supabase.from("competitors").select("id, name").eq("workspace_id", id).order("name", { ascending: true }),
    ]);
    setReports(repRes.error ? [] : repRes.data ?? []);
    setCompetitors(compRes.error ? [] : compRes.data ?? []);
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load, supabase]);

  useEffect(() => {
    if (!viewingReport) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setViewingReport(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewingReport]);

  const toggleCompetitor = (cid: string) => {
    setCompetitorIds((prev) =>
      prev.includes(cid) ? prev.filter((x) => x !== cid) : [...prev, cid]
    );
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat]
    );
  };

  const generateReport = async (asScheduled = false) => {
    if (!supabase || !workspaceId) return;
    setErrorMessage("");
    setGenerating(true);
    try {
      const now = new Date();
      const periodStartVal =
        periodStart || new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const periodEndVal = periodEnd || now.toISOString().split("T")[0];

      const effectiveCompIds =
        competitorIds.length > 0 ? competitorIds : competitors.map((c) => c.id);

      // Collecter les données réelles du workspace pour construire le rapport
      let changesQuery = supabase
        .from("change_events")
        .select("id, competitor_id, category, title, summary, importance, detected_at, source_url")
        .eq("workspace_id", workspaceId)
        .gte("detected_at", `${periodStartVal}T00:00:00.000Z`)
        .lte("detected_at", `${periodEndVal}T23:59:59.999Z`)
        .order("detected_at", { ascending: false });

      if (effectiveCompIds.length > 0) {
        changesQuery = changesQuery.in("competitor_id", effectiveCompIds);
      }

      const [chgRes, offRes, userRes] = await Promise.all([
        changesQuery,
        supabase
          .from("offer_records")
          .select("id, competitor_id, offer_name, price_amount, currency, promotion_text, source_url")
          .eq("workspace_id", workspaceId),
        supabase.auth.getUser(),
      ]);

      if (chgRes.error || offRes.error || userRes.error) throw new Error("Lecture des données impossible.");
      const rawChanges = (chgRes.data ?? []).filter((c: any) =>
        selectedCategories.includes(c.category)
      );
      const rawOffers = (offRes.data ?? []).filter(
        (o: any) => effectiveCompIds.length === 0 || effectiveCompIds.includes(o.competitor_id)
      );
      const { data: rawAnalyses } = rawChanges.length
        ? await supabase.from("ai_analyses")
            .select("recommendations")
            .eq("workspace_id", workspaceId)
            .in("change_event_id", rawChanges.slice(0, 12).map(c => c.id))
            .order("created_at", { ascending: false })
            .throwOnError()
        : { data: [] };

      const compNameById: Record<string, string> = {};
      competitors.forEach((c) => {
        compNameById[c.id] = c.name;
      });

      const pricingChanges = rawChanges.filter((c: any) => c.category === "prix" || c.category === "offre");
      const productChanges = rawChanges.filter((c: any) => c.category === "produit" || c.category === "fonctionnalite");
      const newsChanges = rawChanges.filter((c: any) => c.category === "actualite" || c.category === "communication");

      const execSummary =
        rawChanges.length === 0
          ? `Rapport couvrant du ${periodStartVal} au ${periodEndVal}. Aucune variation détectée sur la période et les filtres sélectionnés ; ${rawOffers.length} offre(s) référencée(s).`
          : `Du ${periodStartVal} au ${periodEndVal}, ${rawChanges.length} changement(s) ont été détecté(s) sur ${effectiveCompIds.length} concurrent(s) : ${pricingChanges.length} mouvement(s) tarifaire(s)/offre(s), ${productChanges.length} évolution(s) produit, et ${newsChanges.length} actualité(s).`;

      const sourcesList = Array.from(
        new Set(
          [
            ...rawChanges.map((c: any) => c.source_url),
            ...rawOffers.map((o: any) => o.source_url),
          ].filter(Boolean)
        )
      );

      const contentSections = {
        changes: rawChanges.slice(0, detailLevel === "synthetique" ? 5 : detailLevel === "standard" ? 15 : 40).map((c: any) => ({
          competitor: compNameById[c.competitor_id] || "Concurrent",
          category: c.category,
          title: c.title,
          summary: c.summary,
          importance: c.importance,
          detected_at: c.detected_at,
          source_url: c.source_url,
        })),
        offers: rawOffers.map((o: any) => ({
          competitor: compNameById[o.competitor_id] || "Concurrent",
          offer_name: o.offer_name,
          price: o.price_amount !== null ? `${o.price_amount} ${o.currency || ""}` : "Non confirmé",
          promotion: o.promotion_text || null,
        })),
        recommendations: rawAnalyses.flatMap((a: any) => a.recommendations ?? []).slice(0, 8),
      };

      const nextRunAt =
        asScheduled && scheduleType === "weekly"
          ? new Date(now.getTime() + 7 * 86400000).toISOString()
          : asScheduled && scheduleType === "monthly"
          ? new Date(now.getTime() + 30 * 86400000).toISOString()
          : null;

      const highlightedTopics = topicsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const { data, error } = await supabase
        .from("reports")
        .insert({
          workspace_id: workspaceId,
          created_by: userRes?.data?.user?.id ?? null,
          title: `Rapport de veille - ${periodStartVal} au ${periodEndVal}`,
          schedule_type: scheduleType,
          detail_level: detailLevel,
          period_start: periodStartVal,
          period_end: periodEndVal,
          competitor_ids: effectiveCompIds,
          included_categories: selectedCategories,
          highlighted_topics: highlightedTopics,
          executive_summary: execSummary,
          content_sections: contentSections,
          sources_snapshot: sourcesList,
          has_confirmed_data: rawChanges.length > 0 || rawOffers.length > 0,
          status: asScheduled && scheduleType !== "manual" ? "scheduled" : "generated",
          next_run_at: nextRunAt,
          created_at: now.toISOString(),
          updated_at: now.toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      setReports((prev) => [data, ...prev]);
      setViewingReport(data);
    } catch {
      setErrorMessage("Erreur lors de la génération du rapport.");
    } finally {
      setGenerating(false);
    }
  };

  const downloadReportMarkdown = (rep: any) => {
    const sections = rep.content_sections || {};
    const lines = [
      `# ${rep.title}`,
      `Période : ${rep.period_start?.slice(0, 10)} → ${rep.period_end?.slice(0, 10)}`,
      `Niveau de détail : ${rep.detail_level}`,
      "",
      "## Résumé exécutif",
      rep.executive_summary || "Aucun résumé disponible.",
      "",
      "## Principaux changements détectés",
      ...(sections.changes ?? []).map(
        (c: any) => `- [${c.competitor} · ${c.importance}] ${c.title} (${c.category}) : ${c.summary}`
      ),
      "",
      "## Offres & tarifs observés",
      ...(sections.offers ?? []).map(
        (o: any) => `- ${o.competitor} — ${o.offer_name} : ${o.price}${o.promotion ? ` (${o.promotion})` : ""}`
      ),
      "",
      "## Pistes & recommandations",
      ...(sections.recommendations ?? []).map((r: string) => `- ${r}`),
      "",
      "## Sources consultées",
      ...(rep.sources_snapshot ?? []).map((s: string) => `- ${s}`),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport-veille-${rep.period_start?.slice(0, 10) || "export"}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement des rapports de veille…" cards={3} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-dyvox-yellow/10 border border-dyvox-yellow/25 flex items-center justify-center text-dyvox-yellow">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Rapports</h1>
            <p className="text-sm text-dyvox-muted">
              Générez, consultez, planifiez et exportez en PDF vos rapports de veille concurrentielle.
            </p>
          </div>
        </div>
        <Button variant="default" onClick={() => generateReport(false)} disabled={generating || !workspaceId}>
          <Download className="w-4 h-4" />
          {generating ? "Génération…" : "Générer un rapport"}
        </Button>
      </div>

      {errorMessage && (
        <div role="alert" className="flex items-center gap-2 p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-600 dark:text-red-400 no-print">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!workspaceId && (
        <Card className="p-8 text-center">
          <CardTitle className="text-dyvox-text">Aucun workspace</CardTitle>
          <CardDescription className="mt-1">Veuillez vous connecter ou créer un compte.</CardDescription>
        </Card>
      )}

      {workspaceId && (
        <>
          <Card className="no-print">
            <CardHeader>
              <CardTitle>Configurer un nouveau rapport</CardTitle>
              <CardDescription>Choisissez la période, les concurrents, les catégories et le niveau de détail.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] uppercase text-dyvox-muted">Type / Périodicité</label>
                  <select
                    value={scheduleType}
                    onChange={(e) => setScheduleType(e.target.value)}
                    className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-sm text-dyvox-text"
                  >
                    {schedules.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] uppercase text-dyvox-muted">Niveau de détail</label>
                  <select
                    value={detailLevel}
                    onChange={(e) => setDetailLevel(e.target.value)}
                    className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-sm text-dyvox-text"
                  >
                    {detailLevels.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] uppercase text-dyvox-muted">Date de début</label>
                  <Input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] uppercase text-dyvox-muted">Date de fin</label>
                  <Input type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} />
                </div>
              </div>

              {competitors.length > 0 && (
                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase text-dyvox-muted">
                    Concurrents inclus ({competitorIds.length === 0 ? "tous" : `${competitorIds.length} sélectionné(s)`})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {competitors.map((c) => {
                      const active = competitorIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCompetitor(c.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs border transition-colors ${
                            active
                              ? "bg-dyvox-brand text-white border-transparent font-semibold"
                              : "border-dyvox-border bg-dyvox-dark text-dyvox-muted hover:text-dyvox-text"
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase text-dyvox-muted">Catégories à inclure</p>
                <div className="flex flex-wrap gap-2">
                  {allCategories.map((cat) => {
                    const active = selectedCategories.includes(cat.value);
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => toggleCategory(cat.value)}
                        className={`px-3 py-1 rounded-xl text-xs border transition-colors ${
                          active
                            ? "border-dyvox-yellow/45 bg-dyvox-yellow/15 text-dyvox-yellow font-medium"
                            : "border-dyvox-border bg-dyvox-dark text-dyvox-muted"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[11px] uppercase text-dyvox-muted">Sujets à mettre en avant (optionnel)</label>
                <Input
                  value={topicsInput}
                  onChange={(e) => setTopicsInput(e.target.value)}
                  placeholder="Tarifs Pro, Lancement IA, Expansion internationale"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button variant="outline" size="sm" onClick={() => generateReport(true)} disabled={generating}>
                  <Clock className="w-4 h-4" />
                  Planifier ({scheduleType === "manual" ? "immédiat" : scheduleType})
                </Button>
                <Button variant="default" onClick={() => generateReport(false)} disabled={generating}>
                  {generating ? "Génération…" : "Générer maintenant"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden no-print">
            <CardHeader>
              <CardTitle>Rapports générés</CardTitle>
              <CardDescription>Cliquez sur un rapport pour le consulter ou l&apos;exporter en PDF.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {reports.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <FileText className="w-9 h-9 mx-auto text-dyvox-muted" />
                  <h3 className="text-base font-bold text-dyvox-text">Aucun rapport</h3>
                  <p className="text-xs text-dyvox-muted">Générez votre premier rapport de veille.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-dyvox-border bg-dyvox-dark/40">
                        <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Titre</th>
                        <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Type</th>
                        <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Détail</th>
                        <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Période</th>
                        <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Statut</th>
                        <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dyvox-border">
                      {reports.map((r) => (
                        <tr
                          key={r.id}
                          onClick={() => setViewingReport(r)}
                          className="hover:bg-dyvox-panelHover/60 transition-colors cursor-pointer"
                        >
                          <td className="px-5 py-4 font-semibold text-dyvox-text">{r.title}</td>
                          <td className="px-5 py-4 text-dyvox-text capitalize">{r.schedule_type}</td>
                          <td className="px-5 py-4 text-dyvox-muted capitalize">{r.detail_level}</td>
                          <td className="px-5 py-4 font-mono text-xs text-dyvox-muted">
                            {r.period_start?.slice(0, 10)} → {r.period_end?.slice(0, 10)}
                          </td>
                          <td className="px-5 py-4">
                            <Badge variant="outline" className={statusColors[r.status]}>
                              {r.status === "generated" ? "Généré" : r.status === "failed" ? "Échec" : "Planifié"}
                            </Badge>
                          </td>
                          <td className="px-5 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1">
                              <Button variant="ghost" size="sm" className="p-2" onClick={() => setViewingReport(r)} title="Consulter">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="p-2" onClick={() => downloadReportMarkdown(r)} title="Exporter Markdown">
                                <Download className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Visualiseur complet du rapport (imprimable en PDF) */}
          <AnimatePresence>
            {viewingReport && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 overflow-y-auto print-modal-backdrop"
                onClick={() => setViewingReport(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  role="dialog"
                  aria-modal="true"
                  aria-label={viewingReport.title}
                  className="glass-strong rounded-3xl p-6 sm:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto space-y-6 print-modal"
                  onClick={(e) => e.stopPropagation()}
                >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-dyvox-yellow">
                      Rapport de veille · {viewingReport.detail_level}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-dyvox-text mt-1">{viewingReport.title}</h2>
                    <p className="text-xs font-mono text-dyvox-muted mt-1">
                      Période : {viewingReport.period_start?.slice(0, 10)} au {viewingReport.period_end?.slice(0, 10)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 no-print">
                    <Button variant="outline" size="sm" onClick={() => window.print()}>
                      <Printer className="w-4 h-4" /> Export PDF
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => downloadReportMarkdown(viewingReport)}>
                      <Download className="w-4 h-4" /> .MD
                    </Button>
                    <button
                      type="button"
                      onClick={() => setViewingReport(null)}
                      className="p-2 rounded-xl border border-dyvox-border text-dyvox-muted hover:text-dyvox-text"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-dyvox-yellow/35 bg-dyvox-yellow/10 p-4 space-y-1.5">
                  <h3 className="font-mono text-[11px] font-bold uppercase text-dyvox-yellow">Résumé exécutif</h3>
                  <p className="text-sm text-dyvox-text leading-relaxed">
                    {viewingReport.executive_summary || "Synthèse générée à partir des données disponibles de l'espace."}
                  </p>
                </div>

                {(viewingReport.highlighted_topics ?? []).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {viewingReport.highlighted_topics.map((t: string) => (
                      <span key={t} className="rounded-full border border-dyvox-border bg-dyvox-dark px-3 py-1 text-xs text-dyvox-text">
                        Sujet clé : {t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="space-y-3">
                  <h3 className="text-base font-bold text-dyvox-text">Changements détectés</h3>
                  {(viewingReport.content_sections?.changes ?? []).length === 0 ? (
                    <p className="text-xs text-dyvox-muted">Aucun changement enregistré sur cette période.</p>
                  ) : (
                    <div className="space-y-2">
                      {viewingReport.content_sections.changes.map((c: any, idx: number) => (
                        <div key={idx} className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3.5 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-dyvox-text">{c.competitor} — {c.title}</span>
                            <span className="font-mono text-[10px] uppercase text-dyvox-yellow">{c.category} · {c.importance}</span>
                          </div>
                          <p className="text-dyvox-muted">{c.summary}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {(viewingReport.content_sections?.offers ?? []).length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-base font-bold text-dyvox-text">Offres &amp; tarifs</h3>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {viewingReport.content_sections.offers.map((o: any, idx: number) => (
                        <div key={idx} className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3 text-xs flex justify-between gap-2">
                          <div>
                            <p className="font-semibold text-dyvox-text">{o.competitor}</p>
                            <p className="text-dyvox-muted">{o.offer_name}</p>
                          </div>
                          <span className="font-mono font-bold text-dyvox-yellow">{o.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(viewingReport.content_sections?.recommendations ?? []).length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-dyvox-text">Pistes d&apos;action &amp; opportunités</h3>
                    <ul className="space-y-1.5 text-xs text-dyvox-text">
                      {viewingReport.content_sections.recommendations.map((rec: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-dyvox-yellow">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(viewingReport.sources_snapshot ?? []).length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-dyvox-border">
                    <h3 className="font-mono text-[11px] uppercase text-dyvox-muted">Sources consultées</h3>
                    <div className="flex flex-col gap-1">
                      {viewingReport.sources_snapshot.map((url: string, idx: number) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-dyvox-yellow hover:underline truncate"
                        >
                          <ExternalLink className="w-3 h-3 flex-shrink-0" /> {url}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
