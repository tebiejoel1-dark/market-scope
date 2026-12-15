"use client";

import { useState, useEffect, useCallback } from "react";
import { Building2, CheckCircle2, AlertCircle } from "lucide-react";
import { useSupabase } from "@/lib/workspace";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/page-loader";
import {
  WEBSITE_HELPER_TEXT,
  companyProfileSchema,
} from "@/lib/validation";

type CompanyProfile = {
  id: string;
  workspace_id: string;
  company_name: string;
  website_url: string | null;
  sector: string | null;
  offer_description: string | null;
  target_markets: string[];
  product_categories: string[];
  monitored_topics: string[];
  updated_at: string;
};

export default function CompanyPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [workspaceChecked, setWorkspaceChecked] = useState(false);
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [values, setValues] = useState({
    company_name: "",
    website_url: "",
    sector: "",
    offer_description: "",
    target_markets: "",
    product_categories: "",
    monitored_topics: "",
  });

  const loadWorkspace = useCallback(async () => {
    const id = await (await import("@/lib/workspace")).getCurrentWorkspaceId();
    setWorkspaceId(id);
    setWorkspaceChecked(true);
    if (!id) setIsLoading(false);
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  useEffect(() => {
    if (!supabase || !workspaceChecked) return;
    if (!workspaceId) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("company_profiles")
        .select("*")
        .eq("workspace_id", workspaceId)
        .maybeSingle();
      if (cancelled) return;
      if (!error) {
        setProfile(data ?? null);
      }
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, workspaceId, workspaceChecked]);

  useEffect(() => {
    if (!profile) return;
    setValues({
      company_name: profile.company_name ?? "",
      website_url: profile.website_url ?? "",
      sector: profile.sector ?? "",
      offer_description: profile.offer_description ?? "",
      target_markets: (profile.target_markets ?? []).join(", "),
      product_categories: (profile.product_categories ?? []).join(", "),
      monitored_topics: (profile.monitored_topics ?? []).join(", "),
    });
  }, [profile]);

  const handleChange = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceId || !supabase) return;
    setMessage(null);

    const parsed = companyProfileSchema.safeParse({
      company_name: values.company_name,
      website_url: values.website_url,
      sector: values.sector,
    });

    if (!parsed.success) {
      setMessage({
        type: "error",
        text: parsed.error.issues[0]?.message || "Veuillez vérifier les informations saisies.",
      });
      return;
    }

    setSaving(true);

    const payload = {
      workspace_id: workspaceId,
      company_name: parsed.data.company_name,
      website_url: parsed.data.website_url || null,
      sector: parsed.data.sector || null,
      offer_description: values.offer_description.trim() || null,
      target_markets: values.target_markets
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      product_categories: values.product_categories
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      monitored_topics: values.monitored_topics
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (profile) {
      const { error } = await supabase
        .from("company_profiles")
        .update(payload)
        .eq("workspace_id", workspaceId);
      if (error) {
        setMessage({ type: "error", text: "Impossible de mettre à jour le profil entreprise." });
        setSaving(false);
        return;
      }
    } else {
      const { error } = await supabase.from("company_profiles").insert(payload);
      if (error) {
        setMessage({ type: "error", text: "Impossible d'enregistrer le profil entreprise." });
        setSaving(false);
        return;
      }
    }

    setMessage({ type: "success", text: "Profil entreprise enregistré." });
    setSaving(false);
    loadWorkspace();
  };

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement du profil entreprise…" cards={2} />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-dyvox-yellow/10 border border-dyvox-yellow/25 flex items-center justify-center text-dyvox-yellow">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Profil entreprise</h1>
            <p className="text-sm text-dyvox-muted">
              Configurez votre entreprise pour contextualiser les analyses IA.
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-sm ${
            message.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
              : "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {!workspaceId && (
        <Card className="p-8 text-center">
          <CardTitle className="text-dyvox-text">Aucun workspace trouvé</CardTitle>
          <CardDescription className="mt-1">Veuillez vous connecter ou créer un compte.</CardDescription>
        </Card>
      )}

      {workspaceId && (
        <form onSubmit={handleSave} className="space-y-6">
          <Card strong>
            <CardHeader>
              <CardTitle>Informations de l&apos;entreprise</CardTitle>
              <CardDescription>Identité et positionnement de votre société.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                  Nom de l&apos;entreprise
                </label>
                <Input
                  name="company_name"
                  type="text"
                  value={values.company_name}
                  onChange={(e) => handleChange("company_name", e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                    Site web officiel
                  </label>
                  <Input
                    name="website_url"
                    type="url"
                    value={values.website_url}
                    onChange={(e) => handleChange("website_url", e.target.value)}
                    placeholder="https://www.votre-entreprise.com"
                  />
                  <p className="text-xs text-dyvox-muted leading-snug">
                    {WEBSITE_HELPER_TEXT}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                    Secteur d&apos;activité
                  </label>
                  <Input
                    name="sector"
                    type="text"
                    value={values.sector}
                    onChange={(e) => handleChange("sector", e.target.value)}
                    placeholder="SaaS / Tech"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                  Description de l&apos;offre
                </label>
                <textarea
                  name="offer_description"
                  value={values.offer_description}
                  onChange={(e) => handleChange("offer_description", e.target.value)}
                  className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark px-3.5 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dyvox-yellow/60 transition-all"
                  rows={3}
                  placeholder="Décrivez votre offre..."
                />
              </div>
            </CardContent>
          </Card>

          <Card strong>
            <CardHeader>
              <CardTitle>Marchés et sujets surveillés</CardTitle>
              <CardDescription>Séparez chaque valeur par une virgule.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                  Marchés / pays
                </label>
                <Input
                  name="target_markets"
                  type="text"
                  value={values.target_markets}
                  onChange={(e) => handleChange("target_markets", e.target.value)}
                  placeholder="France, Europe, Amérique du Nord"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                  Catégories de produits
                </label>
                <Input
                  name="product_categories"
                  type="text"
                  value={values.product_categories}
                  onChange={(e) => handleChange("product_categories", e.target.value)}
                  placeholder="SaaS, IA, Data"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-dyvox-text">
                  Sujets surveillés
                </label>
                <Input
                  name="monitored_topics"
                  type="text"
                  value={values.monitored_topics}
                  onChange={(e) => handleChange("monitored_topics", e.target.value)}
                  placeholder="Prix, Nouveautés, Partenariats"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" variant="default" disabled={saving}>
              {saving ? "Enregistrement…" : "Enregistrer les modifications"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
