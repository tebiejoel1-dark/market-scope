"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Building2,
  Users,
  Mail,
  CreditCard,
  BarChart3,
  UserPlus,
  Trash2,
  Receipt,
  Download,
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
import { usePWAInstall } from "@/hooks/use-pwa-install";
import { useLanguage, t } from "@/lib/language-provider";

interface TeamMemberItem {
  id: string;
  role: "admin" | "member";
  created_at: string;
  email: string;
  is_current_user: boolean;
}

export default function SettingsPage() {
  const router = useRouter();
  const supabase = useSupabase();
  const { canInstall, install, isInstalled, isIOS, iosInstructionsShown } = usePWAInstall();
  const { language } = useLanguage();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("workspace");
  const [isLoading, setIsLoading] = useState(true);
  const [company, setCompany] = useState<any | null>(null);
  const [members, setMembers] = useState<TeamMemberItem[]>([]);
  const [currentRole, setCurrentRole] = useState<string>("member");
  const [plans, setPlans] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any | null>(null);
  const [usage, setUsage] = useState<any | null>(null);
  const [counts, setCounts] = useState({ competitors: 0, sources: 0 });
  const [invoices, setInvoices] = useState<any[]>([]);
  const [prefs, setPrefs] = useState<any>({
    frequency: "immediate",
    email_enabled: true,
    in_app_enabled: true,
    only_important: true,
  });

  // État formulaire invitation
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"member" | "admin">("member");
  const [inviteLoading, setInviteLoading] = useState(false);

  // État facturation
  const [billingEmail, setBillingEmail] = useState("");
  const [billingCompanyName, setBillingCompanyName] = useState("");
  const [autoRenew, setAutoRenew] = useState(true);
  const [savingAction, setSavingAction] = useState(false);

  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    const { getCurrentWorkspaceId } = await import("@/lib/workspace");
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id) {
      setIsLoading(false);
      return;
    }
    const [
      companyRes,
      plansRes,
      subRes,
      prefsRes,
      usageRes,
      compCountRes,
      srcCountRes,
      invRes,
      membersApiRes,
    ] = await Promise.all([
      supabase.from("company_profiles").select("*").eq("workspace_id", id).maybeSingle(),
      supabase.from("subscription_plans").select("*").eq("is_active", true).order("max_competitors", { ascending: true }),
      supabase.from("workspace_subscriptions").select("*").eq("workspace_id", id).maybeSingle(),
      supabase.from("notification_preferences").select("*").eq("workspace_id", id).maybeSingle(),
      supabase.from("workspace_usage_counters").select("*").eq("workspace_id", id).order("period_start", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("competitors").select("id", { count: "exact", head: true }).eq("workspace_id", id),
      supabase.from("monitored_sources").select("id", { count: "exact", head: true }).eq("workspace_id", id),
      supabase.from("subscription_invoices").select("*").eq("workspace_id", id).order("issued_at", { ascending: false }),
      fetch("/api/workspace/members", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);

    setCompany(companyRes.data ?? null);
    setPlans(plansRes.data ?? []);
    const sub = subRes.data ?? null;
    setSubscription(sub);
    setBillingEmail(sub?.billing_email ?? "");
    setBillingCompanyName(sub?.billing_company_name ?? companyRes.data?.company_name ?? "");
    setAutoRenew(sub?.auto_renew ?? true);

    setUsage(usageRes.data ?? null);
    setCounts({
      competitors: compCountRes.count ?? 0,
      sources: srcCountRes.count ?? 0,
    });
    setInvoices(invRes.data ?? []);

    if (prefsRes.data) {
      setPrefs(prefsRes.data);
    }

    if (membersApiRes?.members) {
      setMembers(membersApiRes.members);
      setCurrentRole(membersApiRes.current_role || "member");
    }

    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load, supabase]);

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setInviteLoading(true);
    try {
      const res = await fetch("/api/workspace/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: "error", text: json.error || "Invitation impossible." });
      } else {
        setFeedback({ type: "success", text: `Collaborateur ${inviteEmail} ajouté à l'espace.` });
        setInviteEmail("");
        load();
      }
    } catch {
      setFeedback({ type: "error", text: "Erreur réseau lors de l'invitation." });
    } finally {
      setInviteLoading(false);
    }
  };

  const handleChangeMemberRole = async (memberId: string, nextRole: "admin" | "member") => {
    setFeedback(null);
    const res = await fetch("/api/workspace/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member_id: memberId, role: nextRole }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback({ type: "error", text: json.error || "Modification du rôle impossible." });
    } else {
      setFeedback({ type: "success", text: "Rôle du collaborateur mis à jour." });
      load();
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!window.confirm("Retirer ce collaborateur de l'espace ?")) return;
    setFeedback(null);
    const res = await fetch(`/api/workspace/members?id=${encodeURIComponent(memberId)}`, {
      method: "DELETE",
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback({ type: "error", text: json.error || "Suppression impossible." });
    } else {
      setFeedback({ type: "success", text: "Collaborateur retiré de l'espace." });
      load();
    }
  };

  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !workspaceId) return;
    setFeedback(null);
    setSavingAction(true);

    const { data: userRes } = await supabase.auth.getUser();
    const userId = userRes?.user?.id;
    if (!userId) {
      setSavingAction(false);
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
      setFeedback({ type: "error", text: "Impossible d'enregistrer vos préférences." });
    } else {
      setFeedback({ type: "success", text: "Préférences de notification enregistrées." });
    }
    setSavingAction(false);
  };

  const handleSelectPlan = async (planId: string) => {
    if (!supabase || !workspaceId) return;
    setFeedback(null);
    setSavingAction(true);

    if (subscription) {
      const { error } = await supabase
        .from("workspace_subscriptions")
        .update({ plan_id: planId, updated_at: new Date().toISOString() })
        .eq("workspace_id", workspaceId);
      if (error) {
        setFeedback({ type: "error", text: "Seul un administrateur peut modifier l'abonnement." });
      } else {
        setFeedback({ type: "success", text: "Formule d'abonnement mise à jour." });
        load();
      }
    } else {
      const { error } = await supabase.from("workspace_subscriptions").insert({
        workspace_id: workspaceId,
        plan_id: planId,
        status: "active",
        auto_renew: true,
        billing_email: billingEmail || null,
        billing_company_name: billingCompanyName || company?.company_name || null,
      });
      if (error) {
        setFeedback({ type: "error", text: "Seul un administrateur peut activer une formule." });
      } else {
        setFeedback({ type: "success", text: "Abonnement activé sur votre espace." });
        load();
      }
    }
    setSavingAction(false);
  };

  const handleSaveBilling = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !workspaceId) return;
    setFeedback(null);
    if (!subscription) {
      setFeedback({ type: "error", text: "Choisissez d'abord une formule d'abonnement." });
      return;
    }
    setSavingAction(true);
    const { error } = await supabase
      .from("workspace_subscriptions")
      .update({
        billing_email: billingEmail.trim() || null,
        billing_company_name: billingCompanyName.trim() || null,
        auto_renew: autoRenew,
        updated_at: new Date().toISOString(),
      })
      .eq("workspace_id", workspaceId);

    if (error) {
      setFeedback({ type: "error", text: "Seul un administrateur peut modifier la facturation." });
    } else {
      setFeedback({ type: "success", text: "Informations de facturation enregistrées." });
      load();
    }
    setSavingAction(false);
  };

  const activePlan = plans.find((p) => p.id === subscription?.plan_id);

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement des paramètres…" cards={3} />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-dyvox-yellow/10 border border-dyvox-yellow/25 flex items-center justify-center text-dyvox-yellow">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Paramètres</h1>
          <p className="text-sm text-dyvox-muted">
            Gérez votre espace de travail, les accès équipe ({currentRole}), les notifications et l&apos;abonnement.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-3.5 rounded-xl border text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!workspaceId ? (
        <Card className="p-8 text-center">
          <CardTitle className="text-dyvox-text">Aucun espace actif</CardTitle>
          <CardDescription className="mt-1">Veuillez vous connecter ou créer un compte.</CardDescription>
        </Card>
      ) : (
        <>
          <div className="flex gap-1 border-b border-dyvox-border overflow-x-auto">
            {[
              { id: "workspace", label: "Espace de travail", icon: <Building2 className="w-4 h-4" /> },
              { id: "members", label: "Équipe", icon: <Users className="w-4 h-4" /> },
              { id: "notifications", label: "Notifications", icon: <Mail className="w-4 h-4" /> },
              { id: "subscription", label: "Abonnement & Factures", icon: <CreditCard className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setActiveTab(tab.id);
                }}
                className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "text-dyvox-yellow"
                    : "text-dyvox-muted hover:text-dyvox-text"
                }`}
              >
                {tab.icon} {tab.label}
                {activeTab === tab.id && (
                  <motion.span
                    layoutId="settings-tab-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-dyvox-yellow rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          {activeTab === "workspace" && (
            <Card>
              <CardHeader>
                <CardTitle>Informations de l&apos;espace de travail</CardTitle>
                <CardDescription>Modifiez les informations de votre entreprise et de votre espace.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="p-4 rounded-xl border border-dyvox-border bg-dyvox-dark/40">
                    <p className="font-mono text-[11px] uppercase text-dyvox-muted">Nom de l&apos;entreprise</p>
                    <p className="text-sm font-semibold text-dyvox-text mt-1">{company?.company_name || "—"}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-dyvox-border bg-dyvox-dark/40">
                    <p className="font-mono text-[11px] uppercase text-dyvox-muted">Site web</p>
                    <p className="text-sm font-mono text-dyvox-text mt-1">{company?.website_url || "—"}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-dyvox-border bg-dyvox-dark/40">
                    <p className="font-mono text-[11px] uppercase text-dyvox-muted">Secteur d&apos;activité</p>
                    <p className="text-sm text-dyvox-text mt-1">{company?.sector || "—"}</p>
                  </div>
                  <div className="p-4 rounded-xl border border-dyvox-border bg-dyvox-dark/40">
                    <p className="font-mono text-[11px] uppercase text-dyvox-muted">Marchés / pays</p>
                    <p className="text-sm text-dyvox-text mt-1">{(company?.target_markets ?? []).join(", ") || "—"}</p>
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-dyvox-border bg-dyvox-dark/40">
                  <p className="font-mono text-[11px] uppercase text-dyvox-muted">Description de l&apos;offre</p>
                  <p className="text-sm text-dyvox-text mt-1">{company?.offer_description || "—"}</p>
                </div>
                <div className="pt-2">
                  <Button variant="default" onClick={() => router.push("/dashboard/company")}>
                    Modifier le profil
                  </Button>
                </div>
                </CardContent>
              </Card>
            )}

            {canInstall && !isInstalled && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Download className="w-4 h-4 text-dyvox-yellow" />
                    {t(language, "pwa_settings_title")}
                  </CardTitle>
                  <CardDescription>{t(language, "pwa_settings_desc")}</CardDescription>
                </CardHeader>
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-dyvox-muted mb-4">
                    {isIOS
                      ? t(language, "pwa_ios_step1")
                      : "Ajoutez MarketScope à votre écran d'accueil pour y accéder en un clic, comme une application native."}
                  </p>
                  {isIOS && (
                    <p className="text-[10px] text-dyvox-muted mb-3">
                      {t(language, "pwa_ios_step2")}
                    </p>
                  )}
                  <Button
                    type="button"
                    onClick={install}
                    variant="default"
                    className="w-full sm:w-auto bg-dyvox-brand text-white hover:bg-violet-600 shadow-dyvox-glow"
                  >
                    {isIOS ? t(language, "pwa_install_ios") : t(language, "pwa_settings_button")}
                    <Download className="w-4 h-4 ml-2" />
                  </Button>
                  {isIOS && iosInstructionsShown && (
                    <p className="mt-3 text-xs text-dyvox-muted">
                      {t(language, "pwa_ios_done")}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === "members" && (
            <div className="space-y-6">
              {currentRole === "admin" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <UserPlus className="w-4 h-4 text-dyvox-yellow" />
                      Inviter un collaborateur
                    </CardTitle>
                    <CardDescription>
                      Ajoutez un membre à cet espace avec un e-mail professionnel et définissez son niveau d&apos;accès.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleInviteMember} className="flex flex-col sm:flex-row gap-3">
                      <Input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="collaborateur@votre-entreprise.com"
                        className="flex-1"
                        required
                      />
                      <select
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value as "member" | "admin")}
                        className="h-10 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-sm text-dyvox-text"
                      >
                        <option value="member">Membre</option>
                        <option value="admin">Administrateur</option>
                      </select>
                      <Button type="submit" disabled={inviteLoading}>
                        {inviteLoading ? "Envoi…" : "Inviter"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}

              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle>Collaborateurs de l&apos;espace ({members.length})</CardTitle>
                  <CardDescription>Liste des membres rattachés et gestion des droits d&apos;accès.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-dyvox-border bg-dyvox-dark/40">
                          <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Collaborateur</th>
                          <th className="px-5 py-3 text-left font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Rôle</th>
                          <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Rejoint le</th>
                          {currentRole === "admin" && (
                            <th className="px-5 py-3 text-right font-mono text-[11px] font-semibold uppercase text-dyvox-muted">Actions</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dyvox-border">
                        {members.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="p-10 text-center text-dyvox-muted">Aucun collaborateur configuré.</td>
                          </tr>
                        ) : (
                          members.map((m) => (
                            <tr key={m.id} className="hover:bg-dyvox-panelHover/60 transition-colors">
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-xl bg-dyvox-dark flex items-center justify-center text-dyvox-yellow font-bold border border-dyvox-border">
                                    {m.email.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <span className="font-medium text-dyvox-text">{m.email}</span>
                                    {m.is_current_user && (
                                      <span className="ml-2 text-[10px] font-mono uppercase text-dyvox-yellow">(vous)</span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-4">
                                {currentRole === "admin" && !m.is_current_user ? (
                                  <select
                                    value={m.role}
                                    onChange={(e) => handleChangeMemberRole(m.id, e.target.value as "admin" | "member")}
                                    className="h-8 rounded-lg border border-dyvox-border bg-dyvox-dark px-2.5 text-xs text-dyvox-text"
                                  >
                                    <option value="member">Membre</option>
                                    <option value="admin">Admin</option>
                                  </select>
                                ) : (
                                  <Badge
                                    variant="outline"
                                    className={
                                      m.role === "admin"
                                        ? "text-dyvox-yellow border-dyvox-yellow/35 bg-dyvox-yellow/10"
                                        : "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                                    }
                                  >
                                    {m.role === "admin" ? "Administrateur" : "Membre"}
                                  </Badge>
                                )}
                              </td>
                              <td className="px-5 py-4 text-right font-mono text-xs text-dyvox-muted">
                                {m.created_at ? new Date(m.created_at).toLocaleDateString("fr-FR") : "—"}
                              </td>
                              {currentRole === "admin" && (
                                <td className="px-5 py-4 text-right">
                                  {!m.is_current_user && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="p-2 text-red-600 dark:text-red-400 hover:bg-red-500/10"
                                      onClick={() => handleRemoveMember(m.id)}
                                      title="Retirer ce collaborateur"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  )}
                                </td>
                              )}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "notifications" && (
            <Card>
              <CardHeader>
                <CardTitle>Préférences de notification</CardTitle>
                <CardDescription>Configurez la fréquence et les canaux de réception de vos alertes.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveNotifications} className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-xs font-semibold uppercase tracking-wider text-dyvox-text">Fréquence d&apos;envoi</label>
                    <div className="space-y-2">
                      {[
                        { value: "immediate", label: "Immédiat", desc: "Alerte dès détection d'un changement" },
                        { value: "digest_weekly", label: "Digest hebdomadaire", desc: "Récapitulatif chaque semaine" },
                        { value: "digest_monthly", label: "Digest mensuel", desc: "Récapitulatif chaque mois" },
                      ].map((f) => (
                        <label key={f.value} className="flex items-center gap-3 p-3.5 rounded-xl border border-dyvox-border bg-dyvox-dark cursor-pointer hover:border-dyvox-yellow/40 transition-colors">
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
                    <label className="text-xs font-semibold uppercase tracking-wider text-dyvox-text">Canaux activés</label>
                    <div className="space-y-2">
                      <label className="flex items-center gap-3 p-3.5 rounded-xl border border-dyvox-border bg-dyvox-dark cursor-pointer">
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
                      <label className="flex items-center gap-3 p-3.5 rounded-xl border border-dyvox-border bg-dyvox-dark cursor-pointer">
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
                  <div className="flex justify-end">
                    <Button type="submit" disabled={savingAction}>
                      {savingAction ? "Enregistrement…" : "Enregistrer les préférences"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {activeTab === "subscription" && (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="border-dyvox-yellow/40">
                  <CardHeader>
                    <CardTitle className="text-dyvox-yellow">Offre &amp; Consommation</CardTitle>
                    <CardDescription>
                      {activePlan?.name || "Aucun abonnement actif"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dyvox-muted">Concurrents suivis</span>
                      <span className="font-mono text-dyvox-text">
                        {counts.competitors} / {activePlan ? (activePlan.max_competitors === -1 ? "∞" : activePlan.max_competitors) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dyvox-muted">Sources surveillées</span>
                      <span className="font-mono text-dyvox-text">
                        {counts.sources} / {activePlan ? (activePlan.max_sources === -1 ? "∞" : activePlan.max_sources) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dyvox-muted">Collaborateurs</span>
                      <span className="font-mono text-dyvox-text">
                        {members.length} / {activePlan ? (activePlan.max_members === -1 ? "∞" : activePlan.max_members) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dyvox-muted">Analyses IA (mois)</span>
                      <span className="font-mono text-dyvox-text">
                        {usage?.ai_analyses_used ?? 0} / {activePlan ? (activePlan.max_ai_analyses_per_month === -1 ? "∞" : activePlan.max_ai_analyses_per_month) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dyvox-muted">Rapports (mois)</span>
                      <span className="font-mono text-dyvox-text">
                        {usage?.reports_generated ?? 0} / {activePlan ? (activePlan.max_reports_per_month === -1 ? "∞" : activePlan.max_reports_per_month) : "—"}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Formules disponibles</CardTitle>
                    <CardDescription>Choisissez ou faites évoluer l&apos;offre de votre espace.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {plans.length === 0 ? (
                      <p className="text-dyvox-muted text-sm text-center py-6">Aucun plan disponible.</p>
                    ) : (
                      plans.map((p) => {
                        const isCurrent = subscription?.plan_id === p.id;
                        return (
                          <div
                            key={p.id}
                            className={`p-4 rounded-xl border ${
                              isCurrent ? "border-dyvox-yellow bg-dyvox-yellow/10" : "border-dyvox-border bg-dyvox-dark/40"
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-bold text-dyvox-text">{p.name}</h3>
                              {isCurrent && (
                                <Badge variant="outline" className="text-dyvox-yellow border-dyvox-yellow/35 bg-dyvox-yellow/10">Actif</Badge>
                              )}
                            </div>
                            <div className="space-y-1 text-xs text-dyvox-muted mb-3">
                              <div className="flex items-center gap-1.5">
                                <BarChart3 className="w-3.5 h-3.5" />
                                <span>{p.max_competitors === -1 ? "Illimité" : p.max_competitors} concurrents · {p.max_sources === -1 ? "Illimité" : p.max_sources} sources</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5" />
                                <span>{p.max_members === -1 ? "Illimité" : p.max_members} collaborateurs</span>
                              </div>
                            </div>
                            <Button
                              variant={isCurrent ? "outline" : "default"}
                              size="sm"
                              className="w-full"
                              disabled={isCurrent || savingAction || currentRole !== "admin"}
                              onClick={() => handleSelectPlan(p.id)}
                            >
                              {isCurrent ? "Abonnement actuel" : "Choisir cette formule"}
                            </Button>
                          </div>
                        );
                      })
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Facturation &amp; Renouvellement</CardTitle>
                    <CardDescription>Coordonnées administratives et gestion du renouvellement.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveBilling} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-dyvox-text">E-mail de facturation</label>
                        <Input
                          type="email"
                          value={billingEmail}
                          onChange={(e) => setBillingEmail(e.target.value)}
                          placeholder="facturation@entreprise.com"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-dyvox-text">Nom de l&apos;entreprise (facture)</label>
                        <Input
                          type="text"
                          value={billingCompanyName}
                          onChange={(e) => setBillingCompanyName(e.target.value)}
                        />
                      </div>
                      <label className="flex items-center justify-between p-3.5 rounded-xl border border-dyvox-border bg-dyvox-dark/40 cursor-pointer">
                        <div>
                          <p className="text-xs font-medium text-dyvox-text">Renouvellement automatique</p>
                          <p className="text-[11px] text-dyvox-muted">
                            Statut : {subscription?.status ?? "non souscrit"}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={autoRenew}
                          onChange={(e) => setAutoRenew(e.target.checked)}
                          className="rounded border-dyvox-border text-dyvox-yellow focus:ring-dyvox-yellow"
                        />
                      </label>
                      <Button type="submit" size="sm" className="w-full" disabled={savingAction || currentRole !== "admin"}>
                        {savingAction ? "Enregistrement…" : "Mettre à jour la facturation"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              <Card className="overflow-hidden">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Receipt className="w-4 h-4 text-dyvox-yellow" />
                    Historique des factures
                  </CardTitle>
                  <CardDescription>Factures générées pour votre espace de travail.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {invoices.length === 0 ? (
                    <p className="p-8 text-center text-xs text-dyvox-muted">
                      Aucune facture enregistrée pour cet espace pour le moment.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-dyvox-border bg-dyvox-dark/40">
                            <th className="px-5 py-3 text-left font-mono text-[11px] uppercase text-dyvox-muted">Numéro</th>
                            <th className="px-5 py-3 text-left font-mono text-[11px] uppercase text-dyvox-muted">Date</th>
                            <th className="px-5 py-3 text-left font-mono text-[11px] uppercase text-dyvox-muted">Montant</th>
                            <th className="px-5 py-3 text-left font-mono text-[11px] uppercase text-dyvox-muted">Statut</th>
                            <th className="px-5 py-3 text-right font-mono text-[11px] uppercase text-dyvox-muted">Document</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-dyvox-border">
                          {invoices.map((inv) => (
                            <tr key={inv.id} className="hover:bg-dyvox-panelHover/60 transition-colors">
                              <td className="px-5 py-3.5 font-mono text-xs text-dyvox-text">{inv.invoice_number}</td>
                              <td className="px-5 py-3.5 text-xs text-dyvox-muted">
                                {new Date(inv.issued_at).toLocaleDateString("fr-FR")}
                              </td>
                              <td className="px-5 py-3.5 font-mono font-semibold text-dyvox-text">
                                {inv.amount} {inv.currency}
                              </td>
                              <td className="px-5 py-3.5">
                                <Badge variant="outline" className="text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
                                  {inv.status}
                                </Badge>
                              </td>
                              <td className="px-5 py-3.5 text-right text-xs">
                                {inv.invoice_url ? (
                                  <a href={inv.invoice_url} target="_blank" rel="noopener noreferrer" className="text-dyvox-yellow hover:underline">
                                    Télécharger
                                  </a>
                                ) : (
                                  <span className="text-dyvox-muted">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
