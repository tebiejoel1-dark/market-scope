"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCircle, Eye, X, ExternalLink, CheckCheck } from "lucide-react";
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

const severityColors: Record<string, string> = {
  faible: "text-dyvox-muted border-dyvox-border bg-dyvox-dark",
  moyenne: "text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/15",
  elevee: "text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/15",
  critique: "text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/15",
};

const severityBarColors: Record<string, string> = {
  critique: "bg-red-500",
  elevee: "bg-amber-500",
  moyenne: "bg-blue-500",
  faible: "bg-emerald-500",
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

export default function AlertsPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [prefs, setPrefs] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [importanceFilter, setImportanceFilter] = useState<string>("");
  const [readFilter, setReadFilter] = useState<string>("all");
  const [prefsFeedback, setPrefsFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<any | null>(null);
  const [linkedEvent, setLinkedEvent] = useState<any | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { getCurrentWorkspaceId } = await import("@/lib/workspace");
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id) {
      setAlerts([]);
      setIsLoading(false);
      return;
    }
    const [alertsRes, prefsRes] = await Promise.all([
      supabase
        .from("alerts")
        .select(`*, competitors(name)`)
        .eq("workspace_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("notification_preferences")
        .select("*")
        .eq("workspace_id", id)
        .maybeSingle(),
    ]);
    setAlerts(alertsRes.error ? [] : alertsRes.data ?? []);
    setPrefs(prefsRes.data ?? null);
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load, supabase]);

  useEffect(() => {
    if (!selectedAlert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedAlert(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedAlert]);

  const filtered = alerts.filter((a) => {
    if (categoryFilter && a.category !== categoryFilter) return false;
    if (importanceFilter && a.importance !== importanceFilter) return false;
    if (readFilter === "unread" && a.is_read) return false;
    if (readFilter === "read" && !a.is_read) return false;
    return true;
  });

  const markRead = async (id: string, isRead: boolean) => {
    if (!supabase) return;
    setSaving((prev) => new Set([...prev, id]));
    const { error } = await supabase
      .from("alerts")
      .update({ is_read: isRead, read_at: isRead ? new Date().toISOString() : null })
      .eq("id", id);
    if (!error) {
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, is_read: isRead } : a))
      );
      if (selectedAlert?.id === id) {
        setSelectedAlert((p: any) => ({ ...p, is_read: isRead }));
      }
    }
    setSaving((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const markAllRead = async () => {
    if (!supabase || !workspaceId) return;
    setSaving((prev) => new Set([...prev, "all"]));
    const { error } = await supabase
      .from("alerts")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("workspace_id", workspaceId)
      .eq("is_read", false);
    if (!error) {
      setAlerts((prev) => prev.map((a) => ({ ...a, is_read: true })));
    }
    setSaving((prev) => {
      const next = new Set(prev);
      next.delete("all");
      return next;
    });
  };

  const openAlertDetail = async (alertItem: any) => {
    setSelectedAlert(alertItem);
    setLinkedEvent(null);
    if (!alertItem.is_read) {
      markRead(alertItem.id, true);
    }
    if (supabase && alertItem.change_event_id) {
      const { data } = await supabase
        .from("change_events")
        .select("*")
        .eq("id", alertItem.change_event_id)
        .maybeSingle();
      setLinkedEvent(data ?? null);
    }
  };

  const togglePrefCategory = (catVal: string) => {
    const currentCats: string[] =
      prefs?.categories ?? ["prix", "offre", "fonctionnalite", "actualite", "page"];
    const nextCats = currentCats.includes(catVal)
      ? currentCats.filter((c) => c !== catVal)
      : [...currentCats, catVal];
    setPrefs((p: any) => ({ ...(p || {}), categories: nextCats }));
  };

  const savePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !workspaceId) return;
    setPrefsFeedback(null);
    setSaving((prev) => new Set([...prev, "prefs"]));
    const { data: userRes } = await supabase.auth.getUser();
    const userId = userRes?.user?.id;
    if (!userId) {
      setSaving((prev) => {
        const next = new Set(prev);
        next.delete("prefs");
        return next;
      });
      return;
    }

    const payload = {
      workspace_id: workspaceId,
      user_id: userId,
      categories: prefs?.categories ?? ["prix", "offre", "fonctionnalite", "actualite", "page"],
      frequency: prefs?.frequency ?? "immediate",
      only_important: prefs?.only_important ?? true,
      email_enabled: prefs?.email_enabled ?? true,
      in_app_enabled: prefs?.in_app_enabled ?? true,
      updated_at: new Date().toISOString(),
    };

    const { data: existing } = await supabase
      .from("notification_preferences")
      .select("id")
      .eq("workspace_id", workspaceId)
      .eq("user_id", userId)
      .maybeSingle();

    const { error } = existing
      ? await supabase.from("notification_preferences").update(payload).eq("id", existing.id)
      : await supabase.from("notification_preferences").insert(payload);

    if (error) {
      setPrefsFeedback({ type: "error", text: "Impossible d'enregistrer les préférences." });
    } else {
      setPrefsFeedback({ type: "success", text: "Préférences d'alerte enregistrées." });
      load();
    }

    setSaving((prev) => {
      const next = new Set(prev);
      next.delete("prefs");
      return next;
    });
  };

  const unreadCount = alerts.filter((a) => !a.is_read).length;
  const activeCategories: string[] =
    prefs?.categories ?? ["prix", "offre", "fonctionnalite", "actualite", "page"];

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement du centre d'alertes…" cards={4} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-600 dark:text-red-400">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Alertes</h1>
            <p className="text-sm text-dyvox-muted">
              Centre de notifications ciblées. Cliquez sur une alerte pour accéder au détail vérifié.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <>
              <Badge variant="outline" className="text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10">
                {unreadCount} non lue{unreadCount > 1 ? "s" : ""}
              </Badge>
              <Button variant="outline" size="sm" onClick={markAllRead} disabled={saving.has("all")}>
                <CheckCheck className="w-4 h-4" /> Tout marquer lu
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {["critique", "elevee", "moyenne", "faible"].map((sev) => {
          const count = alerts.filter((a) => a.importance === sev).length;
          return (
            <Card
              key={sev}
              onClick={() => setImportanceFilter(importanceFilter === sev ? "" : sev)}
              className={`p-5 cursor-pointer transition-all ${
                importanceFilter === sev ? "border-dyvox-yellow ring-1 ring-dyvox-yellow/40" : ""
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-dyvox-muted uppercase tracking-wider">
                    {sev === "elevee" ? "Élevée" : sev.charAt(0).toUpperCase() + sev.slice(1)}
                  </p>
                  <p className="text-2xl font-bold text-dyvox-text mt-1 tabular-nums">{count}</p>
                </div>
                <div className={`w-2 h-8 rounded-full ${severityBarColors[sev]}`} />
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filtres</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] uppercase text-dyvox-muted">Catégorie</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60"
              >
                <option value="">Toutes</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] uppercase text-dyvox-muted">Sévérité</label>
              <select
                value={importanceFilter}
                onChange={(e) => setImportanceFilter(e.target.value)}
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60"
              >
                <option value="">Tous les niveaux</option>
                {Object.keys(severityColors).map((s) => (
                  <option key={s} value={s}>
                    {s === "elevee" ? "Élevée" : s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-[11px] uppercase text-dyvox-muted">État</label>
              <select
                value={readFilter}
                onChange={(e) => setReadFilter(e.target.value)}
                className="w-full h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60"
              >
                <option value="all">Toutes</option>
                <option value="unread">Non lues</option>
                <option value="read">Lues</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Alertes récentes</CardTitle>
          <CardDescription>
            {filtered.length} alerte{filtered.length > 1 ? "s" : ""} trouvée{filtered.length > 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CheckCircle className="w-9 h-9 mx-auto text-dyvox-muted" />
              <h3 className="text-base font-bold text-dyvox-text">Aucune alerte</h3>
              <p className="text-xs text-dyvox-muted">
                Aucune alerte ne correspond aux filtres sélectionnés.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dyvox-border bg-dyvox-dark/40">
                    <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Concurrent</th>
                    <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Catégorie</th>
                    <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Titre</th>
                    <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Sévérité</th>
                    <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Statut</th>
                    <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Date</th>
                    <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dyvox-border">
                  {filtered.map((a) => {
                    const sevColor = severityColors[a.importance];
                    return (
                      <tr
                        key={a.id}
                        onClick={() => openAlertDetail(a)}
                        className={`hover:bg-dyvox-panelHover/60 transition-colors cursor-pointer ${
                          !a.is_read ? "bg-dyvox-yellow/5" : ""
                        }`}
                      >
                        <td className="px-5 py-4 font-semibold text-dyvox-text whitespace-nowrap">
                          {a.competitors?.name || a.competitor_id || "—"}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-dyvox-border text-dyvox-muted bg-dyvox-dark">
                            {a.category}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-dyvox-text max-w-xs truncate">{a.title}</td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <Badge variant="outline" className={sevColor}>
                            {a.importance}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <Badge
                            variant="outline"
                            className={`text-xs font-semibold ${
                              a.is_read
                                ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                                : "text-dyvox-yellow border-dyvox-yellow/35 bg-dyvox-yellow/10"
                            }`}
                          >
                            {a.is_read ? "Lue" : "Nouvelle"}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-xs text-dyvox-muted whitespace-nowrap">
                          {formatDateFr(a.created_at)}
                        </td>
                        <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-2"
                            disabled={saving.has(a.id)}
                            onClick={() => markRead(a.id, !a.is_read)}
                            title={a.is_read ? "Marquer comme non lue" : "Marquer comme lue"}
                          >
                            {!a.is_read ? (
                              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </Button>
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

      <Card strong>
        <CardHeader>
          <CardTitle>Préférences de notification</CardTitle>
          <CardDescription>Choisissez vos catégories, votre fréquence et vos canaux pour éviter le bruit inutile.</CardDescription>
        </CardHeader>
        <CardContent>
          {prefsFeedback && (
            <div
              className={`mb-4 p-3 rounded-xl border text-xs font-medium ${
                prefsFeedback.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
              }`}
            >
              {prefsFeedback.text}
            </div>
          )}

          <form onSubmit={savePrefs} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                Catégories surveillées
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => {
                  const selected = activeCategories.includes(c.value);
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => togglePrefCategory(c.value)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                        selected
                          ? "bg-dyvox-brand text-dyvox-ink border-transparent font-semibold"
                          : "border-dyvox-border bg-dyvox-dark text-dyvox-muted hover:text-dyvox-text"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                  Fréquence d&apos;envoi
                </label>
                <div className="space-y-2">
                  {[
                    { value: "immediate", label: "Immédiat", desc: "Alerte dès détection" },
                    { value: "digest_weekly", label: "Digest hebdomadaire", desc: "Récapitulatif chaque semaine" },
                    { value: "digest_monthly", label: "Digest mensuel", desc: "Récapitulatif chaque mois" },
                  ].map((f) => (
                    <label
                      key={f.value}
                      className="flex items-center gap-3 p-3.5 rounded-xl border border-dyvox-border bg-dyvox-dark cursor-pointer hover:border-dyvox-yellow/40 transition-colors"
                    >
                      <input
                        type="radio"
                        name="frequency"
                        checked={(prefs?.frequency ?? "immediate") === f.value}
                        onChange={() => setPrefs((p: any) => ({ ...(p || {}), frequency: f.value }))}
                        className="text-dyvox-yellow focus:ring-dyvox-yellow"
                      />
                      <div>
                        <p className="text-sm font-medium text-dyvox-text">{f.label}</p>
                        <p className="text-xs text-dyvox-muted">{f.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                  Canaux &amp; Filtrage
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3.5 rounded-xl border border-dyvox-border bg-dyvox-dark cursor-pointer hover:border-dyvox-yellow/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={prefs?.only_important ?? true}
                      onChange={() => setPrefs((p: any) => ({ ...(p || {}), only_important: !(p?.only_important ?? true) }))}
                      className="rounded border-dyvox-border text-dyvox-yellow focus:ring-dyvox-yellow"
                    />
                    <div>
                      <p className="text-sm font-medium text-dyvox-text">Changements importants uniquement</p>
                      <p className="text-xs text-dyvox-muted">Éviter les alertes mineures</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3.5 rounded-xl border border-dyvox-border bg-dyvox-dark cursor-pointer hover:border-dyvox-yellow/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={prefs?.email_enabled ?? true}
                      onChange={() => setPrefs((p: any) => ({ ...(p || {}), email_enabled: !(p?.email_enabled ?? true) }))}
                      className="rounded border-dyvox-border text-dyvox-yellow focus:ring-dyvox-yellow"
                    />
                    <div>
                      <p className="text-sm font-medium text-dyvox-text">E-mail</p>
                      <p className="text-xs text-dyvox-muted">Recevoir les alertes par e-mail</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3.5 rounded-xl border border-dyvox-border bg-dyvox-dark cursor-pointer hover:border-dyvox-yellow/40 transition-colors">
                    <input
                      type="checkbox"
                      checked={prefs?.in_app_enabled ?? true}
                      onChange={() => setPrefs((p: any) => ({ ...(p || {}), in_app_enabled: !(p?.in_app_enabled ?? true) }))}
                      className="rounded border-dyvox-border text-dyvox-yellow focus:ring-dyvox-yellow"
                    />
                    <div>
                      <p className="text-sm font-medium text-dyvox-text">In-app</p>
                      <p className="text-xs text-dyvox-muted">Notifications dans l&apos;interface</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="default" disabled={saving.has("prefs")}>
                {saving.has("prefs") ? "Enregistrement…" : "Enregistrer les préférences"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Modale détail alerte renvoyant vers le changement et sa source */}
      <AnimatePresence>
        {selectedAlert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
            onClick={() => setSelectedAlert(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={selectedAlert.title}
              className="glass-strong rounded-3xl p-6 max-w-xl w-full space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant="outline" className={severityColors[selectedAlert.importance]}>
                  {selectedAlert.importance} · {selectedAlert.category}
                </Badge>
                <h2 className="text-lg font-bold text-dyvox-text mt-2">{selectedAlert.title}</h2>
                <p className="text-xs text-dyvox-muted mt-0.5">
                  {selectedAlert.competitors?.name || "Concurrent"} · {formatDateFr(selectedAlert.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlert(null)}
                className="p-2 rounded-xl border border-dyvox-border text-dyvox-muted hover:text-dyvox-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-dyvox-text leading-relaxed">{selectedAlert.message}</p>

            {linkedEvent && (
              <div className="rounded-xl border border-dyvox-border bg-dyvox-dark/45 p-4 space-y-2 text-xs">
                <p className="font-mono text-[10px] uppercase text-dyvox-yellow">Changement source associé</p>
                {linkedEvent.old_value && (
                  <p className="text-dyvox-muted"><strong className="text-red-500">Avant :</strong> {linkedEvent.old_value}</p>
                )}
                {linkedEvent.new_value && (
                  <p className="text-dyvox-text"><strong className="text-emerald-500">Après :</strong> {linkedEvent.new_value}</p>
                )}
                {linkedEvent.source_url && (
                  <a
                    href={linkedEvent.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-dyvox-yellow hover:underline font-mono pt-1"
                  >
                    <ExternalLink className="w-3 h-3" /> Consulter la source
                  </a>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedAlert(null)}>
                Fermer
              </Button>
              <Link
                href="/dashboard/changes"
                className="inline-flex items-center gap-1.5 rounded-xl bg-dyvox-brand px-4 py-2 text-xs font-bold text-dyvox-ink"
              >
                Ouvrir le fil des changements
              </Link>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
