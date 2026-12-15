"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Save,
  Eye,
  Clock,
  X,
  ArrowLeft,
  CheckCircle,
  Search,
  Download,
  Flag,
  StickyNote,
  Share2,
  Bookmark,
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

const categories = [
  { value: "prix", label: "Prix" },
  { value: "offre", label: "Offre" },
  { value: "fonctionnalite", label: "Fonctionnalité" },
  { value: "produit", label: "Produit" },
  { value: "actualite", label: "Actualité" },
  { value: "communication", label: "Communication" },
  { value: "page", label: "Page" },
];

const importanceLevels = [
  { value: "faible", label: "Faible", color: "text-dyvox-muted border-dyvox-border bg-dyvox-dark" },
  { value: "moyenne", label: "Moyenne", color: "text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/15" },
  { value: "elevee", label: "Élevée", color: "text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/15" },
  { value: "critique", label: "Critique", color: "text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/15" },
];

const certaintyLevels = [
  { value: "confirme", label: "Confirmé" },
  { value: "incertain", label: "Incertain" },
  { value: "indisponible", label: "Indisponible" },
];

const categoryColors: Record<string, string> = {
  prix: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
  offre: "border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  fonctionnalite: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  produit: "border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-400",
  actualite: "border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  communication: "border-pink-500/30 bg-pink-500/10 text-pink-600 dark:text-pink-400",
  page: "border-dyvox-border bg-dyvox-dark text-dyvox-muted",
};

function formatDateFr(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function ChangesPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [competitors, setCompetitors] = useState<Array<{ id: string; name: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState<Set<string>>(new Set());

  const [searchQuery, setSearchQuery] = useState("");
  const [competitorFilter, setCompetitorFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [importanceFilter, setImportanceFilter] = useState<string>("");
  const [certaintyFilter, setCertaintyFilter] = useState<string>("");
  const [periodFilter, setPeriodFilter] = useState<string>("");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [flagOpen, setFlagOpen] = useState(false);
  const [flagReason, setFlagReason] = useState("");
  const [detailFeedback, setDetailFeedback] = useState("");

  const load = useCallback(async () => {
    if (!supabase) return;
    const { getCurrentWorkspaceId } = await import("@/lib/workspace");
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id) {
      setEvents([]);
      setCompetitors([]);
      setIsLoading(false);
      return;
    }
    const [evtRes, compRes] = await Promise.all([
      supabase
        .from("change_events")
        .select(`*, competitors(name)`)
        .eq("workspace_id", id)
        .order("detected_at", { ascending: false }),
      supabase
        .from("competitors")
        .select("id, name")
        .eq("workspace_id", id)
        .order("name", { ascending: true }),
    ]);

    setEvents(evtRes.error ? [] : evtRes.data ?? []);
    setCompetitors(compRes.error ? [] : compRes.data ?? []);
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load, supabase]);

  const openDetail = (ev: any) => {
    setSelectedEvent(ev);
    setNoteDraft(ev.personal_note ?? "");
    setFlagOpen(Boolean(ev.is_flagged_incorrect));
    setFlagReason(ev.incorrect_reason ?? "");
    setDetailFeedback("");
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const nowMs = Date.now();
    const maxAgeMs =
      periodFilter === "24h"
        ? 86400000
        : periodFilter === "7j"
        ? 7 * 86400000
        : periodFilter === "30j"
        ? 30 * 86400000
        : 0;

    return events.filter((e) => {
      if (competitorFilter && e.competitor_id !== competitorFilter) return false;
      if (categoryFilter && e.category !== categoryFilter) return false;
      if (importanceFilter && e.importance !== importanceFilter) return false;
      if (certaintyFilter && e.certainty !== certaintyFilter) return false;
      if (showUnreadOnly && e.is_read) return false;
      if (showSavedOnly && !e.is_saved) return false;
      if (maxAgeMs > 0) {
        const ts = Date.parse(e.detected_at);
        if (Number.isNaN(ts) || nowMs - ts > maxAgeMs) return false;
      }
      if (q) {
        const compName = (e.competitors?.name || "").toLowerCase();
        if (
          !e.title?.toLowerCase().includes(q) &&
          !e.summary?.toLowerCase().includes(q) &&
          !(e.personal_note || "").toLowerCase().includes(q) &&
          !compName.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    events,
    competitorFilter,
    categoryFilter,
    importanceFilter,
    certaintyFilter,
    periodFilter,
    showUnreadOnly,
    showSavedOnly,
    searchQuery,
  ]);

  const markRead = async (id: string, isRead: boolean) => {
    if (!supabase || !workspaceId) return;
    setSaving((prev) => new Set([...prev, id]));
    const { error } = await supabase
      .from("change_events")
      .update({ is_read: isRead })
      .eq("id", id);
    if (!error) {
      setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, is_read: isRead } : e)));
      if (selectedEvent?.id === id) {
        setSelectedEvent((prev: any) => ({ ...prev, is_read: isRead }));
      }
    }
    setSaving((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const toggleSave = async (id: string, isSaved: boolean) => {
    if (!supabase) return;
    setSaving((prev) => new Set([...prev, id]));
    const { error } = await supabase
      .from("change_events")
      .update({ is_saved: !isSaved })
      .eq("id", id);
    if (!error) {
      setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, is_saved: !isSaved } : e)));
      if (selectedEvent?.id === id) {
        setSelectedEvent((prev: any) => ({ ...prev, is_saved: !isSaved }));
      }
    }
    setSaving((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const savePersonalNote = async () => {
    if (!supabase || !selectedEvent) return;
    setSaving((prev) => new Set([...prev, "note"]));
    const { error } = await supabase
      .from("change_events")
      .update({ personal_note: noteDraft.trim() || null })
      .eq("id", selectedEvent.id);
    if (!error) {
      setEvents((prev) =>
        prev.map((e) =>
          e.id === selectedEvent.id ? { ...e, personal_note: noteDraft.trim() || null } : e
        )
      );
      setSelectedEvent((prev: any) => ({ ...prev, personal_note: noteDraft.trim() || null }));
      setDetailFeedback("Note personnelle enregistrée.");
    }
    setSaving((prev) => {
      const next = new Set(prev);
      next.delete("note");
      return next;
    });
  };

  const submitIncorrectFlag = async () => {
    if (!supabase || !selectedEvent) return;
    setSaving((prev) => new Set([...prev, "flag"]));
    const { error } = await supabase
      .from("change_events")
      .update({
        is_flagged_incorrect: true,
        incorrect_reason: flagReason.trim() || "Signalé comme inexact par l'utilisateur",
      })
      .eq("id", selectedEvent.id);
    if (!error) {
      const updated = {
        ...selectedEvent,
        is_flagged_incorrect: true,
        incorrect_reason: flagReason.trim() || "Signalé comme inexact par l'utilisateur",
      };
      setEvents((prev) => prev.map((e) => (e.id === selectedEvent.id ? updated : e)));
      setSelectedEvent(updated);
      setDetailFeedback("Signalement d'erreur enregistré pour améliorer la qualité des données.");
    }
    setSaving((prev) => {
      const next = new Set(prev);
      next.delete("flag");
      return next;
    });
  };

  const handleExportCsv = () => {
    const headers = ["Date", "Concurrent", "Catégorie", "Titre", "Importance", "Certitude", "Note", "Source"];
    const rows = filtered.map((e) => [
      formatDateFr(e.detected_at),
      e.competitors?.name || e.competitor_id,
      e.category,
      (e.title || "").replace(/"/g, '""'),
      e.importance,
      e.certainty,
      (e.personal_note || "").replace(/"/g, '""'),
      e.source_url || "",
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((c) => `"${c}"`).join(";"))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "changements-concurrentiels.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const copyShareSummary = async (ev: any) => {
    const text = `[${ev.competitors?.name || "Concurrent"}] ${ev.title}\nCatégorie : ${ev.category} · Importance : ${ev.importance}\nDétecté le : ${formatDateFr(ev.detected_at)}\n${ev.summary}${ev.source_url ? `\nSource : ${ev.source_url}` : ""}`;
    try {
      await navigator.clipboard.writeText(text);
      setDetailFeedback("Résumé copié dans le presse-papiers.");
    } catch {
      setDetailFeedback("Copie prête dans la sélection.");
    }
  };

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement du fil des changements…" cards={3} />;
  }

  if (selectedEvent) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => setSelectedEvent(null)}>
            <ArrowLeft className="w-4 h-4" /> Retour au fil
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => copyShareSummary(selectedEvent)}>
              <Share2 className="w-4 h-4" /> Partager
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => toggleSave(selectedEvent.id, selectedEvent.is_saved)}
            >
              <Bookmark className={`w-4 h-4 ${selectedEvent.is_saved ? "text-dyvox-yellow fill-current" : ""}`} />
              {selectedEvent.is_saved ? "Enregistré" : "Enregistrer"}
            </Button>
          </div>
        </div>

        {detailFeedback && (
          <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {detailFeedback}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>{selectedEvent.title}</CardTitle>
            <CardDescription>{selectedEvent.summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-dyvox-muted">Concurrent</label>
                <p className="text-dyvox-text font-semibold">{selectedEvent.competitors?.name || selectedEvent.competitor_id}</p>
              </div>
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-dyvox-muted block">Catégorie</label>
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${categoryColors[selectedEvent.category]}`}>
                  {selectedEvent.category}
                </span>
              </div>
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-dyvox-muted block">Importance</label>
                <Badge variant="outline" className={importanceLevels.find((i) => i.value === selectedEvent.importance)?.color}>
                  {selectedEvent.importance}
                </Badge>
              </div>
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-dyvox-muted block">Certitude</label>
                <Badge
                  variant="outline"
                  className={`inline-flex items-center gap-1.5 text-xs ${
                    selectedEvent.certainty === "confirme"
                      ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                      : selectedEvent.certainty === "incertain"
                      ? "text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/10"
                      : "text-dyvox-muted border-dyvox-border bg-dyvox-dark"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {selectedEvent.certainty}
                </Badge>
              </div>
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-dyvox-muted">Détecté le</label>
                <p className="text-sm font-mono text-dyvox-text">{formatDateFr(selectedEvent.detected_at)}</p>
              </div>
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-dyvox-muted">Publié sur la source</label>
                <p className="text-sm font-mono text-dyvox-muted">
                  {selectedEvent.published_at ? formatDateFr(selectedEvent.published_at) : "Date non publiée"}
                </p>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="font-mono text-[11px] uppercase text-dyvox-muted block">Source d&apos;origine</label>
                {selectedEvent.source_url ? (
                  <a
                    href={selectedEvent.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-dyvox-yellow hover:underline inline-flex items-center gap-1 break-all"
                  >
                    <Eye className="w-3.5 h-3.5 flex-shrink-0" /> {selectedEvent.source_url}
                  </a>
                ) : (
                  <span className="text-xs text-dyvox-muted">—</span>
                )}
              </div>
            </div>

            <div className="border border-dyvox-border rounded-xl overflow-hidden">
              <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-dyvox-border">
                <div className="p-4 bg-red-500/5">
                  <p className="font-mono text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">Avant</p>
                  <p className="mt-1.5 text-sm text-dyvox-text">{selectedEvent.old_value || "Première capture enregistrée"}</p>
                </div>
                <div className="p-4 bg-emerald-500/5">
                  <p className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Après</p>
                  <p className="mt-1.5 text-sm text-dyvox-text">{selectedEvent.new_value || "—"}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-dyvox-border bg-dyvox-dark/45 p-4 space-y-3">
              <label className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-dyvox-yellow">
                <StickyNote className="w-3.5 h-3.5" />
                Note personnelle / d&apos;équipe
              </label>
              <textarea
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Ajoutez vos commentaires, analyses ou actions à mener…"
                className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark px-3.5 py-2 text-sm text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60"
              />
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={savePersonalNote}
                  disabled={saving.has("note")}
                >
                  {saving.has("note") ? "Enregistrement…" : "Enregistrer la note"}
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-dyvox-border bg-dyvox-dark/45 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-dyvox-text">
                  <Flag className="w-3.5 h-3.5 text-violet-500" />
                  Qualité de l&apos;observation
                </span>
                {selectedEvent.is_flagged_incorrect ? (
                  <Badge variant="outline" className="text-violet-600 dark:text-violet-400 border-violet-500/35 bg-violet-500/10">
                    Signalée comme incorrecte
                  </Badge>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setFlagOpen(!flagOpen)}>
                    Signaler une erreur
                  </Button>
                )}
              </div>
              {flagOpen && (
                <div className="space-y-2.5 pt-1">
                  <Input
                    value={flagReason}
                    onChange={(e) => setFlagReason(e.target.value)}
                    placeholder="Précisez l'erreur (ex : ancien tarif dans le pied de page)…"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={saving.has("flag")}
                      onClick={submitIncorrectFlag}
                    >
                      {saving.has("flag") ? "Envoi…" : "Confirmer le signalement"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-dyvox-yellow/10 border border-dyvox-yellow/25 flex items-center justify-center text-dyvox-yellow">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Fil des changements</h1>
            <p className="text-sm text-dyvox-muted">
              Toutes les modifications détectées, avec filtres, notes et export CSV.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowUnreadOnly(!showUnreadOnly)}>
            <Eye className="w-4 h-4" />
            {showUnreadOnly ? "Tout afficher" : "Non lus"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowSavedOnly(!showSavedOnly)}>
            <Bookmark className="w-4 h-4" />
            {showSavedOnly ? "Tous" : "Enregistrés"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={filtered.length === 0}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recherche &amp; Filtres</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-dyvox-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un mot-clé, concurrent ou note personnelle…"
              className="pl-9"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] uppercase text-dyvox-muted">Concurrent</label>
              <select
                value={competitorFilter}
                onChange={(e) => setCompetitorFilter(e.target.value)}
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text"
              >
                <option value="">Tous les concurrents</option>
                {competitors.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] uppercase text-dyvox-muted">Catégorie</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text"
              >
                <option value="">Toutes</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] uppercase text-dyvox-muted">Importance</label>
              <select
                value={importanceFilter}
                onChange={(e) => setImportanceFilter(e.target.value)}
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text"
              >
                <option value="">Tous les niveaux</option>
                {importanceLevels.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] uppercase text-dyvox-muted">Certitude</label>
              <select
                value={certaintyFilter}
                onChange={(e) => setCertaintyFilter(e.target.value)}
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text"
              >
                <option value="">Tous les niveaux</option>
                {certaintyLevels.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] uppercase text-dyvox-muted">Période</label>
              <select
                value={periodFilter}
                onChange={(e) => setPeriodFilter(e.target.value)}
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text"
              >
                <option value="">Toute l&apos;activité</option>
                <option value="24h">Dernières 24h</option>
                <option value="7j">7 derniers jours</option>
                <option value="30j">30 derniers jours</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dyvox-border bg-dyvox-dark/40">
                <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Concurrent</th>
                <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Catégorie</th>
                <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Titre</th>
                <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Importance</th>
                <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Certitude</th>
                <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Détecté</th>
                <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">État</th>
                <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dyvox-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-dyvox-muted">
                    Aucun changement ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              ) : (
                filtered.map((e) => {
                  const imp = importanceLevels.find((i) => i.value === e.importance);
                  return (
                    <tr
                      key={e.id}
                      className={`hover:bg-dyvox-panelHover/60 transition-colors cursor-pointer ${
                        !e.is_read ? "bg-dyvox-yellow/5" : ""
                      }`}
                      onClick={() => openDetail(e)}
                    >
                      <td className="px-5 py-4 font-semibold text-dyvox-text whitespace-nowrap">
                        {e.competitors?.name || e.competitor_id}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryColors[e.category]}`}>
                          {e.category}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-dyvox-text max-w-xs">
                        <div className="truncate font-medium">{e.title}</div>
                        {e.personal_note && (
                          <div className="text-[11px] text-dyvox-yellow truncate mt-0.5">
                            Note : {e.personal_note}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <Badge variant="outline" className={imp?.color}>
                          {imp?.label || e.importance}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={`inline-flex items-center gap-1.5 text-xs ${
                            e.certainty === "confirme"
                              ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                              : e.certainty === "incertain"
                              ? "text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/10"
                              : "text-dyvox-muted border-dyvox-border bg-dyvox-dark"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {e.certainty}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-xs text-dyvox-muted whitespace-nowrap">
                        {formatDateFr(e.detected_at)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className={
                            e.is_read
                              ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                              : "text-dyvox-yellow border-dyvox-yellow/35 bg-dyvox-yellow/10"
                          }
                        >
                          {e.is_read ? "Lu" : "Nouveau"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-2"
                            disabled={saving.has(e.id)}
                            onClick={(ev) => {
                              ev.stopPropagation();
                              markRead(e.id, !e.is_read);
                            }}
                            title={e.is_read ? "Marquer comme non lu" : "Marquer comme lu"}
                          >
                            {!e.is_read ? (
                              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-2"
                            disabled={saving.has(e.id)}
                            onClick={(ev) => {
                              ev.stopPropagation();
                              toggleSave(e.id, e.is_saved);
                            }}
                            title={e.is_saved ? "Retirer des sauvegardes" : "Enregistrer"}
                          >
                            {!e.is_saved ? <Save className="w-4 h-4" /> : <X className="w-4 h-4 text-dyvox-yellow" />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
