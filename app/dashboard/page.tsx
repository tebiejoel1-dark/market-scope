"use client";

import { useState, useEffect } from "react";
import { useSupabase } from "@/lib/workspace";
import { DashboardSkeleton } from "@/components/ui/page-loader";
import {
  GlassyDashboard,
  type GlassyDashboardData,
} from "@/components/ui/glassy-dashboard";
import {
  OnboardingChecklistCard,
  UsageGuideModal,
  type OnboardingChecklistStatus,
} from "@/components/dashboard/onboarding-guide";
import { BRAND_NAME } from "@/lib/config";

type ChangeEventRow = {
  id: string;
  competitor_id: string;
  category: string;
  title: string;
  summary: string;
  importance: string;
  detected_at: string;
  is_read: boolean;
  source_url: string | null;
};

type SourceRow = {
  id: string;
  competitor_id: string;
  url: string;
  page_type: string;
  status: string;
  last_checked_at: string | null;
};

type AlertRow = {
  id: string;
  importance: string;
  is_read: boolean;
};

type CompetitorRow = {
  id: string;
  name: string;
  is_active: boolean;
};

export default function DashboardPage() {
  const supabase = useSupabase();
  const [loadError, setLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [workspaceName, setWorkspaceName] = useState(BRAND_NAME);
  const [guideOpen, setGuideOpen] = useState(false);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingChecklistStatus>({
    workspaceId: null,
    hasCompanyDetails: false,
    hasCompetitors: false,
    hasSources: false,
    hasChanges: false,
    hasReportsOrOffers: false,
  });
  const [dashboardData, setDashboardData] = useState<GlassyDashboardData>({
    competitorsTotal: 0,
    competitorsActive: 0,
    sourcesTotal: 0,
    sourcesActive: 0,
    sourcesPending: 0,
    sourcesError: 0,
    sourcesBlockedOrPaused: 0,
    changesTotal: 0,
    changesRead: 0,
    changes24h: 0,
    alertsTotal: 0,
    alertsUnread: 0,
    offersTotal: 0,
    priceChangesCount: 0,
    topCompetitors: [],
    changes: [],
    sources: [],
  });

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;

    (async () => {
      try {
        const { getCurrentWorkspaceId, getUserWorkspaces } = await import("@/lib/workspace");
        const [workspaceId, workspacesList] = await Promise.all([
          getCurrentWorkspaceId(),
          getUserWorkspaces(),
        ]);

        if (!workspaceId) {
          if (!cancelled) setLoadError(true);
          return;
        }

        const matchedWs = workspacesList.find((w) => w.id === workspaceId);
        if (matchedWs?.name && !cancelled) {
          setWorkspaceName(matchedWs.name);
        }

        const [compRes, srcRes, changeRes, alertRes, offerRes, companyRes, reportRes] =
          await Promise.all([
            supabase
              .from("competitors")
              .select("id, name, is_active", { count: "exact" })
              .eq("workspace_id", workspaceId),
            supabase
              .from("monitored_sources")
              .select("id, competitor_id, url, page_type, status, last_checked_at", {
                count: "exact",
              })
              .eq("workspace_id", workspaceId),
            supabase
              .from("change_events")
              .select(
                "id, competitor_id, category, title, summary, importance, detected_at, is_read, source_url",
                { count: "exact" }
              )
              .eq("workspace_id", workspaceId)
              .order("detected_at", { ascending: false }),
            supabase
              .from("alerts")
              .select("id, importance, is_read", { count: "exact" })
              .eq("workspace_id", workspaceId),
            supabase
              .from("offer_records")
              .select("id", { count: "exact" })
              .eq("workspace_id", workspaceId),
            supabase
              .from("company_profiles")
              .select("sector, offer_description, target_markets")
              .eq("workspace_id", workspaceId)
              .maybeSingle(),
            supabase
              .from("reports")
              .select("id", { count: "exact", head: true })
              .eq("workspace_id", workspaceId),
          ]);

        if (cancelled) return;

        if ([compRes, srcRes, changeRes, alertRes, offerRes, companyRes, reportRes].some(result => result.error)) {
          setLoadError(true);
          return;
        }

        const competitorsData: CompetitorRow[] = compRes.data ?? [];
        const sourcesData: SourceRow[] = srcRes.data ?? [];
        const changesData: ChangeEventRow[] = changeRes.data ?? [];
        const alertsData: AlertRow[] = alertRes.data ?? [];

        const competitorsTotal = compRes.count ?? competitorsData.length;
        const sourcesTotal = srcRes.count ?? sourcesData.length;
        const changesTotal = changeRes.count ?? changesData.length;
        const offersTotal = offerRes.count ?? (offerRes.data ?? []).length;
        const reportsTotal = reportRes.count ?? 0;

        const profile = companyRes.data as {
          sector?: string | null;
          offer_description?: string | null;
          target_markets?: string[];
        } | null;

        setOnboardingStatus({
          workspaceId,
          hasCompanyDetails: Boolean(
            profile &&
              (profile.sector ||
                profile.offer_description ||
                (profile.target_markets && profile.target_markets.length > 0))
          ),
          hasCompetitors: competitorsTotal > 0,
          hasSources: sourcesTotal > 0,
          hasChanges: changesTotal > 0,
          hasReportsOrOffers: offersTotal > 0 || reportsTotal > 0,
        });

        const competitorsMap: Record<string, string> = {};
        competitorsData.forEach((c) => {
          competitorsMap[c.id] = c.name;
        });

        const activityCounts: Record<string, number> = {};
        changesData.forEach((ch) => {
          const cname = competitorsMap[ch.competitor_id] || "Concurrent";
          activityCounts[cname] = (activityCounts[cname] || 0) + 1;
        });
        const topCompetitors = Object.entries(activityCounts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 4);

        const nowMs = Date.now();
        const oneDayMs = 24 * 60 * 60 * 1000;

        setDashboardData({
          competitorsTotal,
          competitorsActive: competitorsData.filter((c) => c.is_active).length,
          sourcesTotal,
          sourcesActive: sourcesData.filter((s) => s.status === "active").length,
          sourcesPending: sourcesData.filter((s) => s.status === "pending").length,
          sourcesError: sourcesData.filter((s) => s.status === "error").length,
          sourcesBlockedOrPaused: sourcesData.filter(
            (s) => s.status === "blocked" || s.status === "paused"
          ).length,
          changesTotal,
          changesRead: changesData.filter((c) => c.is_read).length,
          changes24h: changesData.filter((c) => {
            const ts = Date.parse(c.detected_at);
            return !Number.isNaN(ts) && nowMs - ts <= oneDayMs;
          }).length,
          alertsTotal: alertRes.count ?? alertsData.length,
          alertsUnread: alertsData.filter((a) => !a.is_read).length,
          offersTotal,
          priceChangesCount: changesData.filter((c) => c.category === "prix").length,
          topCompetitors,
          changes: changesData.map((c) => ({
            id: c.id,
            competitorName: competitorsMap[c.competitor_id] || "Concurrent",
            category: c.category,
            title: c.title,
            summary: c.summary || c.title,
            importance: c.importance,
            detectedAt: c.detected_at,
            isRead: c.is_read,
            sourceUrl: c.source_url,
          })),
          sources: sourcesData.map((s) => ({
            id: s.id,
            competitorName: competitorsMap[s.competitor_id] || "Concurrent",
            url: s.url,
            pageType: s.page_type,
            status: s.status,
            lastCheckedAt: s.last_checked_at,
          })),
        });
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  if (!supabase || isLoading) {
    return (
      <DashboardSkeleton
        label="Synchronisation du tableau de bord…"
        withCharts
      />
    );
  }

  if (loadError) return (
    <section className="glass-card rounded-2xl p-8 text-center" role="alert">
      <h1 className="text-xl font-bold">Tableau de bord indisponible</h1>
      <p className="my-3 text-dyvox-muted">Impossible de charger toutes les données de votre espace.</p>
      <button className="rounded-xl bg-dyvox-brand px-4 py-2 text-white" onClick={() => window.location.reload()}>Réessayer</button>
    </section>
  );

  return (
    <>
      <GlassyDashboard workspaceName={workspaceName} data={dashboardData} />
      <OnboardingChecklistCard
        status={onboardingStatus}
        onOpenGuide={() => setGuideOpen(true)}
      />
      <UsageGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </>
  );
}
