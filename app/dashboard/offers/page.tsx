"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Tag as TagIcon,
  Plus,
  ExternalLink,
  History,
  X,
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

const changeColors: Record<string, string> = {
  hausse_prix: "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/25",
  baisse_prix: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
  creation: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/25",
  stable: "text-dyvox-muted bg-dyvox-dark border-dyvox-border",
};

const CERTAINTY_META: Record<string, { label: string; cls: string }> = {
  confirme: {
    label: "Confirmé",
    cls: "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  incertain: {
    label: "Incertain",
    cls: "text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/10",
  },
  indisponible: {
    label: "Indisponible",
    cls: "text-dyvox-muted border-dyvox-border bg-dyvox-dark",
  },
};

export default function OffersPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [competitorFilter, setCompetitorFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState<any | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    competitor_id: "",
    offer_name: "",
    price_amount: "",
    currency: "EUR",
    billing_period: "mensuel",
    features: "",
    limits_summary: "",
    promotion_text: "",
    commercial_terms: "",
    certainty: "confirme",
    source_url: "",
  });

  const load = useCallback(async () => {
    if (!supabase) return;
    const { getCurrentWorkspaceId } = await import("@/lib/workspace");
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id) {
      setOffers([]);
      setHistory([]);
      setCompetitors([]);
      setIsLoading(false);
      return;
    }
    const [offersRes, histRes, compRes] = await Promise.all([
      supabase
        .from("offer_records")
        .select("*")
        .eq("workspace_id", id)
        .order("last_observed_at", { ascending: false }),
      supabase
        .from("offer_price_history")
        .select("*")
        .eq("workspace_id", id)
        .order("observed_at", { ascending: false }),
      supabase.from("competitors").select("id, name").eq("workspace_id", id),
    ]);
    setOffers(offersRes.error ? [] : offersRes.data ?? []);
    setHistory(histRes.error ? [] : histRes.data ?? []);
    setCompetitors(compRes.error ? [] : compRes.data ?? []);
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load, supabase]);

  useEffect(() => {
    if (!selectedOffer && !openAdd) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedOffer(null);
        setOpenAdd(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openAdd, selectedOffer]);

  const filteredOffers = useMemo(
    () =>
      competitorFilter
        ? offers.filter((o) => o.competitor_id === competitorFilter)
        : offers,
    [competitorFilter, offers]
  );

  const historyByOffer = useMemo(() => {
    const map: Record<string, any[]> = {};
    for (const h of history) {
      if (!map[h.offer_record_id]) map[h.offer_record_id] = [];
      map[h.offer_record_id].push(h);
    }
    return map;
  }, [history]);

  const increasesCount = history.filter((h) => h.change_type === "hausse_prix").length;
  const decreasesCount = history.filter((h) => h.change_type === "baisse_prix").length;
  const newOffersCount = offers.filter((o) => {
    const h = historyByOffer[o.id] ?? [];
    return h.length === 0 || h[0]?.change_type === "creation";
  }).length;

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !workspaceId) return;
    setErrorMsg("");
    setSaving(true);

    const numericPrice =
      form.price_amount.trim() === "" ? null : Number(form.price_amount.replace(",", "."));
    if (numericPrice !== null && Number.isNaN(numericPrice)) {
      setErrorMsg("Montant invalide.");
      setSaving(false);
      return;
    }

    const nowIso = new Date().toISOString();
    const featuresArr = form.features
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const { data: inserted, error } = await supabase
      .from("offer_records")
      .insert({
        workspace_id: workspaceId,
        competitor_id: form.competitor_id,
        offer_name: form.offer_name.trim(),
        price_amount: numericPrice,
        currency: form.currency || null,
        billing_period: form.billing_period.trim() || null,
        features: featuresArr,
        limits_summary: form.limits_summary.trim() || null,
        promotion_text: form.promotion_text.trim() || null,
        commercial_terms: form.commercial_terms.trim() || null,
        certainty: numericPrice === null ? "indisponible" : form.certainty,
        source_url: form.source_url.trim() || null,
        last_observed_at: nowIso,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      setErrorMsg("Impossible d'enregistrer cette offre. Vérifiez les informations saisies.");
      setSaving(false);
      return;
    }

    if (numericPrice !== null) {
      await supabase.from("offer_price_history").insert({
        workspace_id: workspaceId,
        offer_record_id: inserted.id,
        previous_price: null,
        new_price: numericPrice,
        currency: form.currency || null,
        billing_period: form.billing_period.trim() || null,
        change_type: "creation",
        observed_at: nowIso,
        source_url: form.source_url.trim() || null,
      });
    }

    setOpenAdd(false);
    setForm({
      competitor_id: "",
      offer_name: "",
      price_amount: "",
      currency: "EUR",
      billing_period: "mensuel",
      features: "",
      limits_summary: "",
      promotion_text: "",
      commercial_terms: "",
      certainty: "confirme",
      source_url: "",
    });
    setSaving(false);
    load();
  };

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement des offres et tarifs…" cards={4} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-dyvox-yellow/10 border border-dyvox-yellow/25 flex items-center justify-center text-dyvox-yellow">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Offres et tarifs</h1>
            <p className="text-sm text-dyvox-muted">
              Suivi des prix, conditions commerciales, niveau de certitude et historique tarifaire.
            </p>
          </div>
        </div>
        {workspaceId && (
          <Button onClick={() => setOpenAdd(true)} icon={<Plus className="w-4 h-4" />}>
            Ajouter une offre
          </Button>
        )}
      </div>

      {!workspaceId && (
        <Card className="p-8 text-center">
          <CardTitle className="text-dyvox-text">Aucun workspace</CardTitle>
          <CardDescription className="mt-1">Veuillez vous connecter ou créer un compte.</CardDescription>
        </Card>
      )}

      {workspaceId && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">Offres surveillées</p>
                  <p className="text-2xl font-bold text-dyvox-text mt-1 tabular-nums">{offers.length}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-dyvox-yellow/10 flex items-center justify-center text-dyvox-yellow">
                  <TagIcon className="w-5 h-5" />
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">Hausses de prix</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1 tabular-nums">{increasesCount}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-600 dark:text-red-400">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">Baisses de prix</p>
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">{decreasesCount}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <TrendingDown className="w-5 h-5" />
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">Nouvelles offres</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1 tabular-nums">{newOffersCount}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <BarChart3 className="w-5 h-5" />
                </div>
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Comparatif des offres par concurrent</CardTitle>
                <CardDescription>Cliquez sur une offre pour consulter son historique et ses conditions.</CardDescription>
              </div>
              <select
                value={competitorFilter}
                onChange={(e) => setCompetitorFilter(e.target.value)}
                aria-label="Filtrer par concurrent"
                className="h-9 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text"
              >
                <option value="">Tous les concurrents</option>
                {competitors.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </CardHeader>
            <CardContent className="p-0">
              {filteredOffers.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-sm text-dyvox-muted">Aucune offre commerciale n&apos;a encore été collectée.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-dyvox-dark/40">
                      <tr className="border-b border-dyvox-border">
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Concurrent</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Offre</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Prix</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Certitude</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Promotion</th>
                        <th className="px-6 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Évolution</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dyvox-border">
                      {filteredOffers.map((o) => {
                        const comp = competitors.find((c) => c.id === o.competitor_id);
                        const offerHist = historyByOffer[o.id] ?? [];
                        const latestHist = offerHist[0];
                        const changeKey =
                          latestHist?.change_type === "hausse_prix" || latestHist?.change_type === "baisse_prix" || latestHist?.change_type === "creation"
                            ? latestHist.change_type
                            : "stable";
                        const cert = CERTAINTY_META[o.certainty] ?? CERTAINTY_META.incertain;
                        return (
                          <tr
                            key={o.id}
                            onClick={() => setSelectedOffer(o)}
                            className="hover:bg-dyvox-panelHover/60 transition-colors cursor-pointer"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-dyvox-dark flex items-center justify-center text-dyvox-yellow font-bold border border-dyvox-border">
                                  {comp?.name?.charAt(0).toUpperCase() || "?"}
                                </div>
                                <div className="font-semibold text-dyvox-text">{comp?.name ?? "—"}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-medium text-dyvox-text">{o.offer_name}</div>
                              <div className="text-[11px] text-dyvox-muted">{o.billing_period ?? "Périodicité non précisée"}</div>
                            </td>
                            <td className="px-6 py-4 font-mono font-semibold text-dyvox-text tabular-nums">
                              {o.price_amount !== null ? `${o.price_amount} ${o.currency ?? ""}` : "Non communiqué"}
                            </td>
                            <td className="px-6 py-4">
                              <Badge variant="outline" className={cert.cls}>{cert.label}</Badge>
                            </td>
                            <td className="px-6 py-4">
                              {o.promotion_text ? (
                                <Badge variant="outline" className="text-dyvox-yellow border-dyvox-yellow/35 bg-dyvox-yellow/10">
                                  {o.promotion_text}
                                </Badge>
                              ) : (
                                <span className="text-dyvox-muted text-xs">—</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Badge variant="outline" className={changeColors[changeKey]}>
                                {changeKey === "hausse_prix"
                                  ? "Hausse"
                                  : changeKey === "baisse_prix"
                                  ? "Baisse"
                                  : changeKey === "creation"
                                  ? "Nouvelle"
                                  : "Stable"}
                              </Badge>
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
            {selectedOffer && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
                onClick={() => setSelectedOffer(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  role="dialog"
                  aria-modal="true"
                  aria-label={selectedOffer.offer_name}
                  className="glass-strong rounded-3xl p-6 max-w-2xl w-full max-h-[88vh] overflow-y-auto space-y-5"
                  onClick={(e) => e.stopPropagation()}
                >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-dyvox-text">{selectedOffer.offer_name}</h2>
                    <p className="text-xs text-dyvox-muted mt-0.5">
                      Dernière observation : {new Date(selectedOffer.last_observed_at).toLocaleString("fr-FR")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOffer(null)}
                    className="p-2 rounded-xl border border-dyvox-border text-dyvox-muted hover:text-dyvox-text"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Prix affiché</p>
                    <p className="text-base font-bold font-mono text-dyvox-yellow mt-1">
                      {selectedOffer.price_amount !== null ? `${selectedOffer.price_amount} ${selectedOffer.currency || ""}` : "Non disponible"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Périodicité</p>
                    <p className="text-sm font-medium text-dyvox-text mt-1">{selectedOffer.billing_period || "Non confirmée"}</p>
                  </div>
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Certitude</p>
                    <p className="text-sm font-medium text-dyvox-text mt-1">{CERTAINTY_META[selectedOffer.certainty]?.label || selectedOffer.certainty}</p>
                  </div>
                </div>

                {(selectedOffer.features ?? []).length > 0 && (
                  <div className="space-y-1.5">
                    <p className="font-mono text-[11px] uppercase text-dyvox-muted">Fonctionnalités incluses</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedOffer.features.map((f: string) => (
                        <span key={f} className="rounded-full border border-dyvox-border bg-dyvox-dark/45 px-3 py-1 text-xs text-dyvox-text">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Limites éventuelles</p>
                    <p className="text-dyvox-text mt-1">{selectedOffer.limits_summary || "Non précisées"}</p>
                  </div>
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Conditions commerciales</p>
                    <p className="text-dyvox-text mt-1">{selectedOffer.commercial_terms || "Non précisées"}</p>
                  </div>
                </div>

                {selectedOffer.source_url && (
                  <a
                    href={selectedOffer.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-dyvox-yellow hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Source observée : {selectedOffer.source_url}
                  </a>
                )}

                <div className="space-y-2 pt-2 border-t border-dyvox-border">
                  <p className="font-mono text-[11px] uppercase text-dyvox-muted flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-dyvox-yellow" />
                    Historique des variations ({(historyByOffer[selectedOffer.id] ?? []).length})
                  </p>
                  {(historyByOffer[selectedOffer.id] ?? []).length === 0 ? (
                    <p className="text-xs text-dyvox-muted">Aucune variation tarifaire enregistrée pour cette offre.</p>
                  ) : (
                    <div className="space-y-2">
                      {(historyByOffer[selectedOffer.id] ?? []).map((h) => (
                        <div key={h.id} className="flex items-center justify-between gap-2 rounded-xl border border-dyvox-border bg-dyvox-dark/40 px-3 py-2 text-xs">
                          <span className="font-medium text-dyvox-text capitalize">{h.change_type.replace("_", " ")}</span>
                          <span className="font-mono text-dyvox-yellow">
                            {h.previous_price !== null ? `${h.previous_price} → ` : ""}
                            {h.new_price ?? "—"} {h.currency || ""}
                          </span>
                          <span className="font-mono text-[11px] text-dyvox-muted">
                            {new Date(h.observed_at).toLocaleDateString("fr-FR")}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {openAdd && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                onClick={() => setOpenAdd(false)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Enregistrer une offre observée"
                  className="glass-strong rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                <h2 className="text-xl font-bold text-dyvox-text">Enregistrer une offre observée</h2>
                {errorMsg && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>
                )}
                <form onSubmit={handleAddOffer} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Concurrent</label>
                    <select
                      value={form.competitor_id}
                      onChange={(e) => setForm((p) => ({ ...p, competitor_id: e.target.value }))}
                      className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-sm text-dyvox-text"
                      required
                    >
                      <option value="">Sélectionner</option>
                      {competitors.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Nom de l&apos;offre</label>
                      <Input value={form.offer_name} onChange={(e) => setForm((p) => ({ ...p, offer_name: e.target.value }))} required placeholder="Ex : Formule Pro" />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Prix (laisser vide si inconnu)</label>
                      <Input value={form.price_amount} onChange={(e) => setForm((p) => ({ ...p, price_amount: e.target.value }))} placeholder="149" />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Devise</label>
                      <Input value={form.currency} onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))} placeholder="EUR" />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Périodicité</label>
                      <Input value={form.billing_period} onChange={(e) => setForm((p) => ({ ...p, billing_period: e.target.value }))} placeholder="mensuel" />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Certitude</label>
                      <select
                        value={form.certainty}
                        onChange={(e) => setForm((p) => ({ ...p, certainty: e.target.value }))}
                        className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-sm text-dyvox-text"
                      >
                        <option value="confirme">Confirmé</option>
                        <option value="incertain">Incertain</option>
                        <option value="indisponible">Indisponible</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Fonctionnalités (virgules)</label>
                    <Input value={form.features} onChange={(e) => setForm((p) => ({ ...p, features: e.target.value }))} placeholder="API, Support prioritaire, Export PDF" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Limites éventuelles</label>
                      <Input value={form.limits_summary} onChange={(e) => setForm((p) => ({ ...p, limits_summary: e.target.value }))} placeholder="5 utilisateurs max" />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Promotion affichée</label>
                      <Input value={form.promotion_text} onChange={(e) => setForm((p) => ({ ...p, promotion_text: e.target.value }))} placeholder="-20% annuel" />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">Conditions commerciales</label>
                    <Input value={form.commercial_terms} onChange={(e) => setForm((p) => ({ ...p, commercial_terms: e.target.value }))} placeholder="Engagement 12 mois, essai 14 jours" />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase tracking-wider text-dyvox-text mb-1">URL source</label>
                    <Input type="url" value={form.source_url} onChange={(e) => setForm((p) => ({ ...p, source_url: e.target.value }))} placeholder="https://concurrent.com/tarifs" />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="ghost" onClick={() => setOpenAdd(false)}>Annuler</Button>
                    <Button type="submit" disabled={saving || competitors.length === 0}>{saving ? "Enregistrement…" : "Enregistrer"}</Button>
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
