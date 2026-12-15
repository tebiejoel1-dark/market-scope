"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Edit2,
  Trash2,
  Users,
  Eye,
  Power,
  Search,
  ExternalLink,
  X,
  Globe,
  Clock,
  Tag,
} from "lucide-react";
import { useSupabase, getCurrentWorkspaceId } from "@/lib/workspace";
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
import { optionalHttpsWebsiteSchema } from "@/lib/validation";

type Competitor = {
  id: string;
  workspace_id: string;
  name: string;
  website_url: string | null;
  sector: string | null;
  main_market: string | null;
  description: string | null;
  products_to_watch: string[];
  groups: string[];
  priority: string;
  personal_notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

const PRIORITY_LABELS: Record<string, string> = {
  basse: "Basse",
  moyenne: "Moyenne",
  haute: "Haute",
  critique: "Critique",
};

export default function CompetitorsPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [openForm, setOpenForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [selectedCompetitor, setSelectedCompetitor] = useState<Competitor | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSources, setDetailSources] = useState<any[]>([]);
  const [detailChanges, setDetailChanges] = useState<any[]>([]);
  const [detailOffers, setDetailOffers] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: "",
    website_url: "",
    sector: "",
    main_market: "",
    description: "",
    products_to_watch: "",
    groups: "",
    priority: "moyenne",
    personal_notes: "",
  });
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id || !supabase) {
      setCompetitors([]);
      setIsLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("competitors")
      .select("*")
      .eq("workspace_id", id)
      .order("created_at", { ascending: false });
    if (error) {
      setErrorMessage("Impossible de charger la liste des concurrents.");
      setCompetitors([]);
    } else {
      setCompetitors(data ?? []);
    }
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!selectedCompetitor && !openForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedCompetitor(null);
        setOpenForm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openForm, selectedCompetitor]);

  const priorityColors: Record<string, string> = {
    basse: "bg-dyvox-dark text-dyvox-muted border-dyvox-border",
    moyenne: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
    haute: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
    critique: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
  };

  const resetForm = () => {
    setForm({
      name: "",
      website_url: "",
      sector: "",
      main_market: "",
      description: "",
      products_to_watch: "",
      groups: "",
      priority: "moyenne",
      personal_notes: "",
    });
    setEditingId(null);
    setErrorMessage("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceId || !supabase) return;
    setErrorMessage("");

    const urlCheck = optionalHttpsWebsiteSchema.safeParse(form.website_url);
    if (!urlCheck.success) {
      setErrorMessage(
        urlCheck.error.issues[0]?.message ||
          "L'URL du concurrent doit commencer par https://."
      );
      return;
    }

    setSaving(true);

    const groups = form.groups.split(",").map((s) => s.trim()).filter(Boolean);
    const products_to_watch = form.products_to_watch
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      website_url: form.website_url.trim() || null,
      sector: form.sector.trim() || null,
      main_market: form.main_market.trim() || null,
      description: form.description.trim() || null,
      products_to_watch,
      groups,
      priority: form.priority,
      personal_notes: form.personal_notes.trim() || null,
    };

    if (editingId) {
      const { error } = await supabase
        .from("competitors")
        .update(payload)
        .eq("id", editingId);
      if (error) {
        setErrorMessage("Impossible de mettre à jour ce concurrent.");
        setSaving(false);
        return;
      }
    } else {
      const { error } = await supabase.from("competitors").insert({
        workspace_id: workspaceId,
        ...payload,
      });
      if (error) {
        setErrorMessage("Impossible d'ajouter ce concurrent.");
        setSaving(false);
        return;
      }
    }

    setOpenForm(false);
    resetForm();
    setSaving(false);
    load();
  };

  const handleToggleActive = async (c: Competitor) => {
    if (!supabase) return;
    const { error } = await supabase
      .from("competitors")
      .update({ is_active: !c.is_active })
      .eq("id", c.id);
    if (error) {
      setErrorMessage("Impossible de modifier le statut du concurrent.");
      return;
    }
    setCompetitors((prev) =>
      prev.map((item) =>
        item.id === c.id ? { ...item, is_active: !c.is_active } : item
      )
    );
    if (selectedCompetitor?.id === c.id) {
      setSelectedCompetitor({ ...c, is_active: !c.is_active });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Supprimer ce concurrent ?")) return;
    if (!supabase) return;
    const { error } = await supabase.from("competitors").delete().eq("id", id);
    if (error) {
      setErrorMessage("Impossible de supprimer ce concurrent.");
      return;
    }
    if (selectedCompetitor?.id === id) setSelectedCompetitor(null);
    load();
  };

  const handleEdit = (c: Competitor) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      website_url: c.website_url ?? "",
      sector: c.sector ?? "",
      main_market: c.main_market ?? "",
      description: c.description ?? "",
      products_to_watch: (c.products_to_watch ?? []).join(", "),
      groups: (c.groups ?? []).join(", "),
      priority: c.priority,
      personal_notes: c.personal_notes ?? "",
    });
    setOpenForm(true);
  };

  const openDetail = async (c: Competitor) => {
    setSelectedCompetitor(c);
    if (!supabase || !workspaceId) return;
    setDetailLoading(true);
    const [srcRes, chgRes, offRes] = await Promise.all([
      supabase
        .from("monitored_sources")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("competitor_id", c.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("change_events")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("competitor_id", c.id)
        .order("detected_at", { ascending: false })
        .limit(8),
      supabase
        .from("offer_records")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("competitor_id", c.id)
        .order("last_observed_at", { ascending: false }),
    ]);
    setDetailSources(srcRes.data ?? []);
    setDetailChanges(chgRes.data ?? []);
    setDetailOffers(offRes.data ?? []);
    setDetailLoading(false);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return competitors.filter((c) => {
      if (priorityFilter && c.priority !== priorityFilter) return false;
      if (statusFilter === "active" && !c.is_active) return false;
      if (statusFilter === "inactive" && c.is_active) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.sector || "").toLowerCase().includes(q) ||
        (c.groups ?? []).some((g) => g.toLowerCase().includes(q)) ||
        (c.products_to_watch ?? []).some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [competitors, priorityFilter, searchQuery, statusFilter]);

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement de vos concurrents…" cards={3} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-dyvox-yellow/10 border border-dyvox-yellow/25 flex items-center justify-center text-dyvox-yellow">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Concurrents</h1>
            <p className="text-sm text-dyvox-muted">
              Suivez, classez par groupes et consultez la fiche complète de chaque concurrent.
            </p>
          </div>
        </div>
        <Button onClick={() => { resetForm(); setOpenForm(true); }} icon={<Plus className="w-4 h-4" />}>
          Ajouter un concurrent
        </Button>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-600 dark:text-red-400">
          {errorMessage}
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
          <Card className="p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="relative">
                <Search className="w-4 h-4 text-dyvox-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher nom, groupe, produit…"
                  className="pl-9"
                />
              </div>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filtrer par priorité"
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text"
              >
                <option value="">Toutes les priorités</option>
                <option value="critique">Critique</option>
                <option value="haute">Haute</option>
                <option value="moyenne">Moyenne</option>
                <option value="basse">Basse</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
                aria-label="Filtrer par état"
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text"
              >
                <option value="all">Tous les statuts ({competitors.length})</option>
                <option value="active">Actifs uniquement</option>
                <option value="inactive">Désactivés uniquement</option>
              </select>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Liste des concurrents</CardTitle>
              <CardDescription>
                Cliquez sur une ligne pour ouvrir la fiche complète du concurrent.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {filtered.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <Users className="w-8 h-8 text-dyvox-muted mx-auto" />
                  <p className="text-sm font-medium text-dyvox-text">
                    {competitors.length === 0 ? "Aucun concurrent configuré" : "Aucun résultat"}
                  </p>
                  <p className="text-xs text-dyvox-muted">
                    {competitors.length === 0
                      ? "Ajoutez votre premier concurrent pour démarrer la veille."
                      : "Ajustez vos filtres pour afficher vos concurrents."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-dyvox-border bg-dyvox-dark/40">
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Concurrent</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Produits suivis</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Groupes</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Priorité</th>
                        <th className="px-6 py-3 text-left font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">État</th>
                        <th className="px-6 py-3 text-right font-mono text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dyvox-border">
                      {filtered.map((c) => (
                        <tr
                          key={c.id}
                          onClick={() => openDetail(c)}
                          className={`hover:bg-dyvox-panelHover/60 transition-colors cursor-pointer ${
                            !c.is_active ? "opacity-60" : ""
                          }`}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-dyvox-dark flex items-center justify-center text-dyvox-yellow font-bold border border-dyvox-border flex-shrink-0">
                                {c.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-semibold text-dyvox-text">{c.name}</div>
                                <div className="text-xs text-dyvox-muted font-mono">
                                  {c.website_url || c.sector || "—"}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-dyvox-muted max-w-[200px] truncate">
                            {(c.products_to_watch ?? []).join(", ") || "—"}
                          </td>
                          <td className="px-6 py-4 text-dyvox-muted text-xs">{c.groups.join(", ") || "—"}</td>
                          <td className="px-6 py-4">
                            <Badge variant="outline" className={priorityColors[c.priority]}>
                              {PRIORITY_LABELS[c.priority] || c.priority}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              variant="outline"
                              className={
                                c.is_active
                                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                  : "bg-dyvox-dark text-dyvox-muted border-dyvox-border"
                              }
                            >
                              {c.is_active ? "Actif" : "Inactif"}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="sm" className="p-2" onClick={() => openDetail(c)} title="Voir la fiche">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm" className="p-2" onClick={() => handleEdit(c)} title="Modifier">
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-2"
                                onClick={() => handleToggleActive(c)}
                                title={c.is_active ? "Désactiver" : "Réactiver"}
                              >
                                <Power className={`w-4 h-4 ${c.is_active ? "text-emerald-500" : "text-dyvox-muted"}`} />
                              </Button>
                              <Button variant="ghost" size="sm" className="p-2 text-red-600 dark:text-red-400 hover:bg-red-500/10" onClick={() => handleDelete(c.id)} title="Supprimer">
                                <Trash2 className="w-4 h-4" />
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

          <AnimatePresence>
            {selectedCompetitor && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
                onClick={() => setSelectedCompetitor(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  role="dialog"
                  aria-modal="true"
                  aria-label={selectedCompetitor.name}
                  className="glass-strong rounded-3xl p-6 sm:p-7 max-w-3xl w-full max-h-[88vh] overflow-y-auto space-y-6"
                  onClick={(e) => e.stopPropagation()}
                >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-xl font-bold text-dyvox-text">{selectedCompetitor.name}</h2>
                      <Badge variant="outline" className={priorityColors[selectedCompetitor.priority]}>
                        {PRIORITY_LABELS[selectedCompetitor.priority] || selectedCompetitor.priority}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={
                          selectedCompetitor.is_active
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                            : "bg-dyvox-dark text-dyvox-muted border-dyvox-border"
                        }
                      >
                        {selectedCompetitor.is_active ? "Surveillance active" : "Désactivé"}
                      </Badge>
                    </div>
                    {selectedCompetitor.website_url && (
                      <a
                        href={selectedCompetitor.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono text-dyvox-yellow hover:underline mt-1"
                      >
                        {selectedCompetitor.website_url}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCompetitor(null)}
                    className="p-2 rounded-xl border border-dyvox-border text-dyvox-muted hover:text-dyvox-text"
                    aria-label="Fermer la fiche"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Secteur</p>
                    <p className="text-dyvox-text font-medium mt-1">{selectedCompetitor.sector || "Non renseigné"}</p>
                  </div>
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Marché principal</p>
                    <p className="text-dyvox-text font-medium mt-1">{selectedCompetitor.main_market || "Non renseigné"}</p>
                  </div>
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-3">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Groupes</p>
                    <p className="text-dyvox-text font-medium mt-1">{selectedCompetitor.groups.join(", ") || "—"}</p>
                  </div>
                </div>

                {selectedCompetitor.description && (
                  <p className="text-sm text-dyvox-muted leading-relaxed">{selectedCompetitor.description}</p>
                )}

                {(selectedCompetitor.products_to_watch ?? []).length > 0 && (
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted">
                      Produits &amp; services à surveiller
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedCompetitor.products_to_watch.map((prod) => (
                        <span key={prod} className="rounded-full border border-dyvox-yellow/35 bg-dyvox-yellow/10 px-3 py-1 text-xs font-medium text-dyvox-yellow">
                          {prod}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCompetitor.personal_notes && (
                  <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-4 space-y-1">
                    <p className="font-mono text-[10px] uppercase text-dyvox-muted">Notes personnelles</p>
                    <p className="text-xs text-dyvox-text whitespace-pre-wrap">{selectedCompetitor.personal_notes}</p>
                  </div>
                )}

                {detailLoading ? (
                  <p className="text-xs text-dyvox-muted py-4 text-center">Chargement des sources, offres et évolutions…</p>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-dyvox-yellow" />
                        Sources surveillées ({detailSources.length})
                      </p>
                      {detailSources.length === 0 ? (
                        <p className="text-xs text-dyvox-muted">Aucune page suivie pour ce concurrent.</p>
                      ) : (
                        <div className="grid gap-2">
                          {detailSources.map((s) => (
                            <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-dyvox-border bg-dyvox-dark/40 px-3 py-2 text-xs">
                              <span className="font-mono truncate text-dyvox-text">{s.url}</span>
                              <span className="text-dyvox-muted capitalize flex-shrink-0">{s.page_type} · {s.status}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-dyvox-yellow" />
                        Offres détectées ({detailOffers.length})
                      </p>
                      {detailOffers.length === 0 ? (
                        <p className="text-xs text-dyvox-muted">Aucune offre commerciale enregistrée.</p>
                      ) : (
                        <div className="grid gap-2 sm:grid-cols-2">
                          {detailOffers.map((o) => (
                            <div key={o.id} className="rounded-xl border border-dyvox-border bg-dyvox-dark/40 p-3 text-xs space-y-1">
                              <p className="font-semibold text-dyvox-text">{o.offer_name}</p>
                              <p className="font-mono text-dyvox-yellow">
                                {o.price_amount !== null ? `${o.price_amount} ${o.currency || ""}` : "Prix non confirmé"}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-dyvox-muted flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-dyvox-yellow" />
                        Derniers changements détectés ({detailChanges.length})
                      </p>
                      {detailChanges.length === 0 ? (
                        <p className="text-xs text-dyvox-muted">Aucun changement enregistré pour le moment.</p>
                      ) : (
                        <div className="space-y-2">
                          {detailChanges.map((ch) => (
                            <div key={ch.id} className="rounded-xl border border-dyvox-border bg-dyvox-dark/40 p-3 text-xs space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-dyvox-text">{ch.title}</span>
                                <span className="font-mono text-[10px] text-dyvox-muted">
                                  {new Date(ch.detected_at).toLocaleDateString("fr-FR")}
                                </span>
                              </div>
                              <p className="text-dyvox-muted line-clamp-2">{ch.summary}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-dyvox-border">
                  <Button variant="outline" size="sm" onClick={() => { const c = selectedCompetitor; setSelectedCompetitor(null); handleEdit(c); }}>
                    Modifier
                  </Button>
                  <Button variant="default" size="sm" onClick={() => setSelectedCompetitor(null)}>
                    Fermer
                  </Button>
                </div>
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
                  aria-label={editingId ? "Modifier le concurrent" : "Ajouter un concurrent"}
                  className="glass-strong glass-spotlight rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                <h2 className="text-xl font-bold text-dyvox-text mb-5">{editingId ? "Modifier le concurrent" : "Ajouter un concurrent"}</h2>
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Nom de l&apos;entreprise</label>
                    <Input name="name" type="text" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Site web</label>
                    <Input name="website_url" type="url" value={form.website_url} onChange={(e) => setForm((prev) => ({ ...prev, website_url: e.target.value }))} placeholder="https://exemple.com" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Secteur</label>
                      <Input name="sector" type="text" value={form.sector} onChange={(e) => setForm((prev) => ({ ...prev, sector: e.target.value }))} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Marché principal</label>
                      <Input name="main_market" type="text" value={form.main_market} onChange={(e) => setForm((prev) => ({ ...prev, main_market: e.target.value }))} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Produits ou services à surveiller</label>
                    <Input
                      name="products_to_watch"
                      type="text"
                      value={form.products_to_watch}
                      onChange={(e) => setForm((prev) => ({ ...prev, products_to_watch: e.target.value }))}
                      placeholder="Offre Pro, API, Application mobile"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Description</label>
                    <textarea name="description" value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark px-3.5 py-2 text-sm text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60" rows={2} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Groupes (séparés par des virgules)</label>
                    <Input name="groups" type="text" value={form.groups} onChange={(e) => setForm((prev) => ({ ...prev, groups: e.target.value }))} placeholder="Directs, Indirects, Priorité" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Priorité</label>
                    <select name="priority" value={form.priority} onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))} className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-sm text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60">
                      <option value="basse">Basse</option>
                      <option value="moyenne">Moyenne</option>
                      <option value="haute">Haute</option>
                      <option value="critique">Critique</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">Notes personnelles</label>
                    <textarea name="personal_notes" value={form.personal_notes} onChange={(e) => setForm((prev) => ({ ...prev, personal_notes: e.target.value }))} className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark px-3.5 py-2 text-sm text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60" rows={2} />
                  </div>
                  <div className="flex justify-end gap-3 pt-3">
                    <Button type="button" variant="ghost" onClick={() => setOpenForm(false)}>Annuler</Button>
                    <Button type="submit" variant="default" disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer"}</Button>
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
