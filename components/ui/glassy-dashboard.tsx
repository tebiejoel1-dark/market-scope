"use client";

import {
  useId,
  useState,
  useEffect,
  useRef,
  useMemo,
  type CSSProperties,
  type ReactNode,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Box,
  Clock3,
  Download,
  Eye,
  Filter,
  ListChecks,
  Search,
  ShieldCheck,
  TriangleAlert,
  Users,
  Zap,
  BarChart3,
  Bell,
  ChevronRight,
  Command,
  LayoutDashboard,
  Moon,
  Sun,
  TrendingUp,
  Globe,
  X,
} from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import "@fontsource-variable/manrope";
import { BRAND_NAME, BRAND_MARK_PATH, STUDIO_MEDIA } from "@/lib/config";
import { useTheme } from "@/components/providers/theme-provider";

gsap.registerPlugin(useGSAP);

export interface GlassyDashboardSourceRecord {
  id: string;
  competitorName: string;
  url: string;
  pageType: string;
  status: string;
  lastCheckedAt: string | null;
}

export interface GlassyDashboardChangeRecord {
  id: string;
  competitorName: string;
  category: string;
  title: string;
  summary: string;
  importance: string;
  detectedAt: string;
  isRead: boolean;
  sourceUrl?: string | null;
}

export interface GlassyDashboardData {
  competitorsTotal: number;
  competitorsActive: number;
  sourcesTotal: number;
  sourcesActive: number;
  sourcesPending: number;
  sourcesError: number;
  sourcesBlockedOrPaused: number;
  changesTotal: number;
  changesRead: number;
  changes24h: number;
  alertsTotal: number;
  alertsUnread: number;
  offersTotal?: number;
  priceChangesCount?: number;
  topCompetitors?: Array<{ name: string; count: number }>;
  changes: GlassyDashboardChangeRecord[];
  sources: GlassyDashboardSourceRecord[];
}

/** Espace analytique spatial à quatre vues, dossiers de veille et export CSV local. */
export interface GlassyDashboardProps {
  backgroundImage?: string;
  backgroundCredit?: { label: string; href: string };
  workspaceName?: string;
  panelFrost?: number;
  initialTheme?: "light" | "dark";
  data?: GlassyDashboardData;
}

type ViewId = "command" | "analytics" | "lanes" | "statement";
type PeriodId = "7j" | "14j" | "30j";

const EMPTY_DATA: GlassyDashboardData = {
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
  sources: [],
  changes: [],
};

const IMPORTANCE_META: Record<
  string,
  { label: string; state: "coral" | "ochre" | "ink" | "teal"; tone: "coral" | "ochre" | "ink" | "teal" }
> = {
  critique: { label: "Critique", state: "coral", tone: "coral" },
  elevee: { label: "Élevée", state: "ochre", tone: "ochre" },
  moyenne: { label: "Moyenne", state: "ink", tone: "ink" },
  faible: { label: "Faible", state: "teal", tone: "teal" },
};

const CATEGORY_LABELS: Record<string, string> = {
  prix: "Prix",
  offre: "Offre",
  fonctionnalite: "Fonctionnalité",
  produit: "Produit",
  actualite: "Actualité",
  communication: "Communication",
  page: "Page",
};

const dashboardStyles = `
.gd-app {
  --gd-ink: #17132a;
  --gd-muted: #4a4168;
  --gd-line: rgb(91 33 182 / 14%);
  --gd-grid: rgb(91 33 182 / 15%);
  --gd-rim: rgb(255 255 255 / 78%);
  --gd-edge-light: rgb(255 255 255 / 95%);
  --gd-edge-shade: rgb(23 19 42 / 10%);
  --gd-gloss: rgb(255 255 255 / 62%);
  --gd-frame: rgb(247 245 255 / 72%);
  --gd-rail: rgb(255 255 255 / 78%);
  --gd-card: rgb(255 255 255 / 80%);
  --gd-card-light: rgb(255 255 255 / 65%);
  --gd-raised: rgb(255 255 255 / 94%);
  --gd-inner: rgb(91 33 182 / 6%);
  --gd-surface: #ffffff;
  --gd-track: rgb(91 33 182 / 12%);
  --gd-primary: #6D28D9;
  --gd-primary-ink: #ffffff;
  --gd-pick: #6D28D9;
  --gd-pick-ink: #ffffff;
  --gd-coral: #dc2626;
  --gd-teal: #16a34a;
  --gd-ochre: #6D28D9;
  --gd-graph-ink: #0891b2;
  --gd-focus: #6D28D9;
  --gd-dark-shadow: 23 19 42;
  inline-size: 100%;
  min-inline-size: 0;
  flex: 1 1 100%;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 28px;
  border: 1px solid var(--gd-rim);
  background: #eee8fc;
  color: var(--gd-ink);
  color-scheme: light;
  font-family: "Manrope Variable", var(--font-jakarta), system-ui, sans-serif;
  font-size: 13px;
  font-weight: 550;
  font-variant-numeric: tabular-nums;
}
.gd-app[data-theme="dark"] {
  --gd-ink: #f6f5ff;
  --gd-muted: #c3bee0;
  --gd-line: rgb(196 181 253 / 15%);
  --gd-grid: rgb(196 181 253 / 14%);
  --gd-rim: rgb(196 181 253 / 20%);
  --gd-edge-light: rgb(255 255 255 / 22%);
  --gd-edge-shade: rgb(8 7 18 / 38%);
  --gd-gloss: rgb(167 139 250 / 12%);
  --gd-frame: rgb(19 18 33 / 74%);
  --gd-rail: rgb(27 25 46 / 80%);
  --gd-card: rgb(29 27 50 / 74%);
  --gd-card-light: rgb(196 181 253 / 8%);
  --gd-raised: rgb(39 36 66 / 90%);
  --gd-inner: rgb(196 181 253 / 8%);
  --gd-surface: #1b192e;
  --gd-track: rgb(196 181 253 / 16%);
  --gd-primary: #7C3AED;
  --gd-primary-ink: #ffffff;
  --gd-pick: #7C3AED;
  --gd-pick-ink: #ffffff;
  --gd-coral: #f87171;
  --gd-teal: #34d399;
  --gd-ochre: #c4b5fd;
  --gd-graph-ink: #22d3ee;
  --gd-focus: #c4b5fd;
  --gd-dark-shadow: 8 7 18;
  background: #131221;
  color-scheme: dark;
}

.gd-app *, .gd-app *::before, .gd-app *::after { box-sizing: border-box; }
.gd-app :where(button, input, select) { color: inherit; font: inherit; }
.gd-app :where(button, a, input, select):focus-visible { outline: 2px solid var(--gd-focus); outline-offset: 3px; }
.gd-app a { color: inherit; text-decoration: none; }
.gd-app button { cursor: pointer; }
.gd-app :where(h1, h2, h3, p, figure) { margin: 0; }
.gd-app svg { flex: none; }
.gd-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

.gd-background, .gd-app::before {
  position: absolute;
  z-index: 0;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  pointer-events: none;
}
.gd-background {
  object-fit: cover;
  object-position: center 48%;
  filter: saturate(.65) brightness(.92);
}
.gd-app::before {
  content: "";
  z-index: 0;
  background: linear-gradient(120deg, rgb(255 255 255 / 54%), transparent 46%, rgb(124 58 237 / 12%) 78%, transparent 100%),
    linear-gradient(0deg, rgb(247 245 255 / 60%), transparent 60%);
}
.gd-app[data-theme="dark"] .gd-background { filter: saturate(.6) brightness(.44) contrast(1.06); }
.gd-app[data-theme="dark"]::before {
  background: linear-gradient(120deg, rgb(19 18 33 / 74%), transparent 45%, rgb(124 58 237 / 14%) 78%, transparent 100%),
    linear-gradient(0deg, rgb(19 18 33 / 78%), transparent 62%);
}
.gd-surround {
  position: relative;
  z-index: 1;
  inline-size: min(calc(100% - 48px), 1360px);
  margin-inline: auto;
  padding-block: 22px 24px;
}
.gd-top, .gd-dock {
  position: relative;
  isolation: isolate;
  --mx: 50%;
  --my: 50%;
  --glow-opacity: 0;
  border: 1px solid var(--gd-rim);
  background: linear-gradient(165deg, var(--gd-gloss), transparent 32% 73%, var(--gd-gloss)), var(--gd-rail);
  box-shadow: inset 1px 1px 1px var(--gd-edge-light), inset -1px -1px 1px var(--gd-edge-shade),
    inset 0 -2px 5px var(--gd-gloss), 0 7px 20px rgb(var(--gd-dark-shadow) / 18%);
  backdrop-filter: blur(16px) saturate(1.3);
  -webkit-backdrop-filter: blur(16px) saturate(1.3);
  transition: border-color .22s ease, box-shadow .22s ease;
}
.gd-top::before, .gd-dock::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 0;
  opacity: var(--glow-opacity, 0);
  transition: opacity 220ms ease;
  background: radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgb(var(--primary-rgb) / 0.16) 0%, transparent 72%);
}
.gd-top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(220px, 380px) minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  min-block-size: 52px;
  border-radius: 999px;
  padding: 5px 8px 5px 12px;
}
.gd-brand { display: flex; align-items: center; gap: 10px; min-inline-size: 0; padding-inline-start: 3px; }
.gd-logo {
  inline-size: 35px; block-size: 35px; display: grid; place-items: center;
  border-radius: 50%; background: #19172e; color: #c4b5fd;
  border: 1px solid rgb(167 139 250 / 40%);
  box-shadow: 0 2px 7px rgb(var(--gd-dark-shadow) / 16%);
  overflow: hidden;
}
.gd-logo img { width: 24px; height: 24px; }
.gd-brand strong { display: block; font-size: 12px; letter-spacing: .14em; line-height: 1.1; font-weight: 850; text-transform: uppercase; }
.gd-brand small { display: block; margin-block-start: 3px; font-size: 10px; color: var(--gd-muted); }
.gd-ask {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-block-size: 43px;
  max-inline-size: 100%;
  border: 1px solid var(--gd-line);
  border-radius: 999px;
  background: var(--gd-inner);
  box-shadow: inset 0 1px 0 var(--gd-gloss);
  padding: 4px 13px 4px 9px;
  text-align: start;
}
.gd-ask:hover, .gd-icon-button:hover { background: var(--gd-raised); }
.gd-orb {
  flex: none;
  inline-size: 25px;
  block-size: 25px;
  border-radius: 50%;
  background:
    radial-gradient(ellipse at 32% 24%, #f5f3ff 6%, #c4b5fd 34%, transparent 62%),
    radial-gradient(ellipse at 68% 58%, #7C3AED, #4C1D95 58%, #1e1b4b 84%);
  box-shadow: inset 0 0 0 .75px rgb(196 181 253 / 75%), 0 0 0 3px rgb(124 58 237 / 16%), 0 2px 8px rgb(8 7 18 / 30%);
}
.gd-prompt {
  overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
  font-size: 12px; font-weight: 700;
  animation: gd-prompt-in .74s steps(28, end) both;
}
@keyframes gd-prompt-in { from { clip-path: inset(0 100% 0 0); } }
.gd-ask-search { margin-inline-start: auto; width: 15px; height: 15px; color: var(--gd-muted); }
.gd-top-actions { display: flex; justify-content: flex-end; gap: 6px; }
.gd-icon-button {
  position: relative; min-inline-size: 42px; min-block-size: 42px; display: inline-grid; place-items: center;
  border-radius: 999px; border: 1px solid var(--gd-line); padding: 0; background: var(--gd-inner);
}
.gd-icon-button svg { width: 17px; height: 17px; stroke-width: 1.75; }
.gd-notices { background: var(--gd-raised); }
.gd-notices i {
  position: absolute; block-size: 7px; inline-size: 7px; inset: 9px 9px auto auto; border-radius: 50%;
  background: var(--gd-coral); box-shadow: 0 0 0 2px var(--gd-surface);
}

.gd-stage-wrap { position: relative; margin-block: 14px 0; }
.gd-stage {
  color: var(--gd-ink);
  border: 1px solid var(--gd-rim);
  border-radius: 30px;
  background:
    linear-gradient(148deg, var(--gd-gloss), transparent 19% 77%, color-mix(in srgb, var(--gd-gloss) 48%, transparent)),
    var(--gd-frame);
  box-shadow: inset 1px 1px 1px var(--gd-edge-light), inset -1px -1px 1px var(--gd-edge-shade),
    inset 0 0 7px var(--gd-gloss),
    0 1px 3px rgb(var(--gd-dark-shadow) / 17%), 0 22px 72px rgb(var(--gd-dark-shadow) / 22%);
  backdrop-filter: blur(var(--gd-panel-frost, 14px)) saturate(1.26);
  -webkit-backdrop-filter: blur(var(--gd-panel-frost, 14px)) saturate(1.26);
}
.gd-stage-scroll {
  min-block-size: 560px;
  border-radius: inherit;
  padding: clamp(20px, 2.2vw, 34px) clamp(24px, 3.2vw, 48px) 38px;
}
.gd-view-head {
  display: flex; align-items: flex-end; justify-content: space-between; gap: 12px 22px;
  margin-block-end: 19px;
}
.gd-view-head h1 {
  font-size: clamp(26px, 3vw, 40px);
  font-weight: 780;
  line-height: 1.05;
  letter-spacing: -.045em;
}
.gd-view-head p { color: var(--gd-muted); font-size: 13px; margin-block-start: 6px; }
.gd-view-actions { display: flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; gap: 7px; }
.gd-period {
  display: inline-flex; align-items: center; padding: 3px; border-radius: 999px;
  border: 1px solid var(--gd-rim); background: var(--gd-inner);
  box-shadow: inset 0 1px 0 var(--gd-gloss);
}
.gd-period button {
  min-block-size: 34px; min-inline-size: 54px; border: 0; border-radius: 999px; background: transparent;
  padding: 0 11px; font-size: 11px; font-weight: 750; white-space: nowrap;
}
.gd-period button[aria-pressed="true"] { background: var(--gd-primary); color: var(--gd-primary-ink); }
.gd-period button[aria-pressed="false"]:hover { background: var(--gd-inner); }

.gd-primary, .gd-secondary {
  display: inline-flex; justify-content: center; align-items: center; gap: 7px;
  min-block-size: 38px; padding: 7px 14px;
  font-size: 11.5px; font-weight: 780; line-height: 1.2; border-radius: 999px;
  border: 1px solid transparent;
}
.gd-primary { background: var(--gd-primary); color: var(--gd-primary-ink); }
.gd-secondary { background: var(--gd-raised); border-color: var(--gd-rim); color: var(--gd-ink); }
.gd-primary:hover { filter: brightness(1.08); }
.gd-secondary:hover { background: var(--gd-surface); }
.gd-primary svg, .gd-secondary svg { width: 14px; height: 14px; }
.gd-export { white-space: nowrap; }
.gd-content { min-inline-size: 0; }
.gd-analytics, .gd-command-grid, .gd-command-side, .gd-summary, .gd-metric-grid, .gd-analytics-grid { display: grid; gap: 12px; }
.gd-command-grid { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr) minmax(0, 1.05fr); align-items: stretch; }
.gd-command-side { grid-column: 1; align-content: start; }
.gd-command-grid > .gd-activity { grid-column: 2 / -1; display: grid; gap: 12px; align-content: start; }
.gd-summary { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; padding: 6px; }
.gd-analytics-grid { grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr); }
.gd-metric-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }

.gd-panel, .gd-metric, .gd-summary {
  min-inline-size: 0;
  border: 1px solid var(--gd-rim);
  border-radius: 20px;
  background: linear-gradient(144deg, var(--gd-card-light), transparent 66%), var(--gd-card);
  box-shadow: inset 0 1px 1px var(--gd-edge-light), inset 0 -1px 1px var(--gd-edge-shade), 0 6px 18px rgb(var(--gd-dark-shadow) / 9%);
}
.gd-summary { border-radius: 20px; background: var(--gd-inner); }
.gd-summary .gd-metric { border-radius: 15px; }
.gd-panel { padding: 15px 16px; }
.gd-panel-head {
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start;
  gap: 7px 12px; margin-block-end: 12px;
}
.gd-panel-head h2 { font-size: 14px; font-weight: 810; letter-spacing: -.024em; }
.gd-panel-head p { font-size: 11px; color: var(--gd-muted); margin-block-start: 3px; }
.gd-metric { display: flex; flex-direction: column; justify-content: space-between; min-block-size: 112px; padding: 11px 12px; }
.gd-metric[data-tone="teal"] {
  --gd-coral: #fecaca;
  --gd-teal: #6ee7b7;
  --gd-muted: #ddd6fe;
  color: #ffffff;
  border-color: rgb(167 139 250 / 45%);
  background: radial-gradient(ellipse at 5% -20%, rgb(124 58 237 / 38%), transparent 68%), linear-gradient(145deg, #2b2350, #191533);
  box-shadow: inset 0 1px 2px rgb(196 181 253 / 30%), 0 6px 14px rgb(8 7 18 / 28%);
}
.gd-metric-head { display: flex; justify-content: space-between; align-items: center; gap: 4px; min-inline-size: 0; font-size: 11px; font-weight: 740; }
.gd-metric-icon, .gd-list-icon {
  display: grid; place-items: center; flex: none; color: inherit;
  inline-size: 28px; block-size: 28px; border-radius: 10px;
  background: var(--gd-inner); box-shadow: inset 0 1px 0 var(--gd-gloss);
}
.gd-metric-icon svg, .gd-list-icon svg { width: 14px; height: 14px; }
.gd-metric[data-tone="teal"] .gd-metric-icon { background: rgb(167 139 250 / 20%); color: #c4b5fd; }
.gd-metric-value { display: block; font-size: clamp(22px, 2.35vw, 34px); line-height: 1.05; margin-block: 3px 7px; letter-spacing: -.045em; font-weight: 815; }
.gd-summary .gd-metric-value { font-size: clamp(20px, 2vw, 30px); }
.gd-metric-caption, .gd-balance-change { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; color: var(--gd-muted); font-size: 10px; font-weight: 680; }
.gd-delta {
  display: inline-flex; align-items: center; gap: 2px; color: var(--gd-teal); font-weight: 850;
  border-radius: 6px; padding: 2px 5px;
  background: color-mix(in srgb, var(--gd-teal) 14%, transparent);
}
.gd-delta[data-attention="true"] { color: var(--gd-coral); background: color-mix(in srgb, var(--gd-coral) 14%, transparent); }
.gd-delta svg { width: 11px; height: 11px; stroke-width: 2.4; }

.gd-balance .gd-panel-head { align-items: center; margin-block-end: 9px; }
.gd-unit { border-radius: 6px; padding: 4px 6px; background: var(--gd-raised); font-size: 10px; font-weight: 810; }
.gd-balance-number { font-size: clamp(28px, 3.6vw, 48px); font-weight: 820; letter-spacing: -.06em; line-height: 1.02; }
.gd-balance-change { margin-block-start: 7px; }
.gd-balance-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-block: 13px 12px; }
.gd-streams { display: flex; border-radius: 12px; background: var(--gd-inner); padding: 8px 2px; }
.gd-streams div { flex: 1; min-inline-size: 0; padding: 0 7px; }
.gd-streams div + div { border-inline-start: 1px solid var(--gd-line); }
.gd-streams span, .gd-streams strong { display: block; }
.gd-streams span { font-size: 9px; color: var(--gd-muted); }
.gd-streams strong { font-size: 11px; font-weight: 810; margin-block-start: 4px; }
.gd-capacity .gd-panel-head, .gd-approvals .gd-panel-head { margin-block-end: 10px; }
.gd-capacity-track, .gd-mix-track { display: block; height: 7px; border-radius: 999px; overflow: hidden; background: var(--gd-track); }
.gd-capacity-track .gd-fill { display: block; block-size: 100%; border-radius: inherit; background: var(--gd-teal); transform-origin: left center; }
.gd-capacity-label { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 4px; color: var(--gd-muted); font-size: 10px; margin-top: 8px; }
.gd-capacity-label strong { color: var(--gd-ink); }
.gd-approval-content { display: flex; align-items: center; gap: 9px; min-inline-size: 0; }
.gd-approval-content .gd-list-icon { inline-size: 37px; block-size: 37px; color: var(--gd-ochre); background: color-mix(in srgb, var(--gd-ochre) 14%, var(--gd-inner)); }
.gd-approval-content div { flex: 1; min-inline-size: 0; }
.gd-approval-content strong, .gd-approval-content small { display: block; }
.gd-approval-content strong { font-size: 12px; font-weight: 810; }
.gd-approval-content small { margin-top: 4px; font-size: 10px; color: var(--gd-muted); }
.gd-statement .gd-panel-head { margin-block-end: 8px; }

.gd-table-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; max-inline-size: 100%; }
.gd-search, .gd-filter {
  display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--gd-line); border-radius: 10px;
  background: var(--gd-inner); min-block-size: 35px; padding: 0 8px;
}
.gd-search svg, .gd-filter svg { width: 13px; height: 13px; color: var(--gd-muted); }
.gd-search input { width: 120px; flex: 1; min-inline-size: 0; border: 0; background: transparent; min-block-size: 33px; }
.gd-search input::placeholder { color: var(--gd-muted); opacity: 1; }
.gd-search input, .gd-filter select { font-size: 11px; }
.gd-filter select { border: 0; background: transparent; padding: 5px 0; min-inline-size: 0; }
.gd-filter select option { color: var(--gd-ink); background: var(--gd-surface); }
.gd-search:focus-within, .gd-filter:focus-within { outline: 2px solid var(--gd-focus); }
.gd-app .gd-search input:focus-visible, .gd-app .gd-filter select:focus-visible { outline: none; }
.gd-table-scroll { max-inline-size: 100%; overflow: auto; scrollbar-width: thin; }
.gd-table-scroll table { inline-size: 100%; border-spacing: 0; text-align: start; }
.gd-table-scroll th, .gd-table-scroll td { padding: 9px 10px; text-align: start; }
.gd-table-scroll th { background: var(--gd-inner); font-size: 10px; color: var(--gd-muted); font-weight: 800; }
.gd-table-scroll th:first-child { border-radius: 8px 0 0 8px; }
.gd-table-scroll th:last-child { border-radius: 0 8px 8px 0; }
.gd-table-scroll td { white-space: nowrap; font-size: 11px; }
.gd-table-scroll td:first-child { font-weight: 750; }
.gd-table-scroll tr + tr td { border-top: 1px solid var(--gd-line); }
.gd-status {
  --gd-status-color: var(--gd-graph-ink);
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 7px; border-radius: 999px; font-size: 10px; font-weight: 790;
  background: color-mix(in srgb, var(--gd-status-color) 13%, var(--gd-inner));
  color: var(--gd-status-color); white-space: nowrap;
}
.gd-status[data-state="teal"] { --gd-status-color: var(--gd-teal); }
.gd-status[data-state="coral"] { --gd-status-color: var(--gd-coral); }
.gd-status[data-state="ochre"] { --gd-status-color: var(--gd-ochre); }
.gd-status i { inline-size: 5px; block-size: 5px; border-radius: 50%; background: currentColor; }
.gd-empty { padding: 14px 3px; color: var(--gd-muted); font-size: 12px; }

.gd-app [data-tone="ink"] { --gd-series: var(--gd-graph-ink); }
.gd-app [data-tone="coral"] { --gd-series: var(--gd-coral); }
.gd-app [data-tone="teal"] { --gd-series: var(--gd-teal); }
.gd-app [data-tone="ochre"] { --gd-series: var(--gd-ochre); }
.gd-legend { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; color: var(--gd-muted); }
.gd-legend span, .gd-device-list button span:first-child { display: inline-flex; align-items: center; gap: 5px; font-size: 10px; font-weight: 740; }
.gd-legend i, .gd-device-list button span:first-child i { inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--gd-series); }
.gd-stack-meta { display: flex; justify-content: space-between; align-items: center; height: 20px; gap: 4px; }
.gd-chart-readout { font-size: 10px; font-weight: 830; white-space: nowrap; }
.gd-stack-plot { display: grid; grid-template-columns: repeat(var(--gd-series-count), minmax(0, 1fr)); gap: 4px; block-size: 170px; margin-top: 6px; }
.gd-command-chart .gd-stack-plot { block-size: 148px; }
.gd-stack-column { display: flex; flex-direction: column; align-items: center; min-inline-size: 0; border: 0; border-radius: 8px; background: transparent; padding: 3px 0 0; }
.gd-stack-column:is(:focus-visible, :hover, [aria-pressed="true"]) { background: var(--gd-inner); }
.gd-stack-track { display: flex; justify-content: center; align-items: end; flex: 1; inline-size: 100%; border-bottom: 1px solid var(--gd-line); }
.gd-stack-bar {
  display: flex; flex-direction: column; transform-origin: center bottom;
  inline-size: min(65%, 36px); min-inline-size: 8px; border-radius: 6px 6px 3px 3px; overflow: hidden;
}
.gd-stack-bar i { display: block; flex-basis: 0; background: var(--gd-series); min-block-size: 2px; }
.gd-stack-bar i:first-child { background: repeating-linear-gradient(138deg, var(--gd-series) 0 4px, color-mix(in srgb, var(--gd-series) 72%, white) 4px 6px); }
.gd-stack-label { font-size: 9px; color: var(--gd-muted); margin-top: 7px; white-space: nowrap; }
.gd-revenue-main { display: grid; grid-template-columns: 38px minmax(0, 1fr); }
.gd-chart-y { display: flex; flex-direction: column; justify-content: space-between; padding-block: 0; font-size: 10px; color: var(--gd-muted); }
.gd-line-plot { position: relative; min-inline-size: 0; block-size: 208px; }
.gd-line-plot svg { display: block; width: 100%; height: 100%; overflow: visible; }
.gd-grid-line { stroke: var(--gd-grid); stroke-dasharray: 3 4; vector-effect: non-scaling-stroke; }
.gd-chart-path { fill: none; stroke: var(--gd-series); stroke-width: 2.5; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.gd-line-cursor { stroke: var(--gd-muted); stroke-dasharray: 2 4; vector-effect: non-scaling-stroke; }
.gd-chart-zones { position: absolute; inset: 0; display: flex; align-items: stretch; }
.gd-chart-zones button { flex: 1; min-inline-size: 0; border: 0; background: transparent; padding: 0; border-radius: 2px; }
.gd-line-tooltip {
  pointer-events: none; position: absolute; top: 6px; left: clamp(70px, var(--gd-tooltip-x), calc(100% - 70px)); translate: -50% 0;
  display: grid; gap: 2px; min-inline-size: 132px; padding: 7px 8px; background: var(--gd-surface);
  border: 1px solid var(--gd-line); border-radius: 9px; font-size: 10px; box-shadow: 0 4px 10px rgb(var(--gd-dark-shadow) / 15%);
}
.gd-line-tooltip span { display: flex; justify-content: space-between; gap: 10px; }
.gd-chart-axis { display: flex; justify-content: space-between; margin: 9px 0 0 38px; font-size: 9px; color: var(--gd-muted); }
.gd-device { display: grid; gap: 8px; justify-items: stretch; }
.gd-device-ring { position: relative; inline-size: min(100%, 150px); aspect-ratio: 1; justify-self: center; }
.gd-device-ring svg { display: block; inline-size: 100%; block-size: 100%; }
.gd-device-segment { stroke: var(--gd-series); transition: opacity .2s ease; }
.gd-device-segment[data-muted="true"] { opacity: .28; }
.gd-device-total { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; pointer-events: none; }
.gd-device-total strong { font-size: 23px; line-height: 1.05; letter-spacing: -.05em; font-weight: 850; }
.gd-device-total > span { font-size: 10px; margin-top: 5px; color: var(--gd-muted); }
.gd-device-list { display: grid; gap: 2px; }
.gd-device-list button {
  display: grid; grid-template-columns: 74px minmax(0, 1fr) 34px; gap: 7px; align-items: center;
  min-block-size: 32px; text-align: start; background: transparent; border: 0; border-radius: 8px; padding: 3px 6px;
}
.gd-device-list button:is(:hover, [aria-pressed="true"]) { background: var(--gd-inner); }
.gd-device-list button strong { text-align: end; font-weight: 850; font-size: 11px; }
.gd-mix-track { height: 4px; }
.gd-mix-track .gd-fill { display: block; block-size: 100%; border-radius: inherit; background: var(--gd-series); transform-origin: left center; }

.gd-lanes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }
.gd-lanes[data-filtered="true"] { grid-template-columns: minmax(0, 1fr); }
.gd-lane { min-inline-size: 0; border: 1px solid var(--gd-line); background: var(--gd-inner); padding: 7px; border-radius: 14px; }
.gd-lane header { display: flex; align-items: center; gap: 5px; padding: 3px 4px 8px; }
.gd-lane header i { display: inline-grid; place-items: center; border-radius: 7px; width: 23px; height: 23px; color: var(--gd-series); background: color-mix(in srgb, var(--gd-series) 14%, transparent); }
.gd-lane header svg { width: 13px; height: 13px; }
.gd-lane header h3 { min-inline-size: 0; font-size: 11px; font-weight: 840; }
.gd-lane header span { margin-inline-start: auto; color: var(--gd-muted); font-size: 10px; }
.gd-work-item {
  display: grid; gap: 5px; width: 100%; text-align: start; border-radius: 11px; padding: 9px;
  border: 1px solid var(--gd-rim); background: var(--gd-card);
  box-shadow: inset 0 1px 0 var(--gd-gloss);
}
.gd-work-item + .gd-work-item { margin-top: 6px; }
.gd-work-item:hover { background: var(--gd-raised); }
.gd-work-titlerow, .gd-work-meta { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; }
.gd-work-titlerow strong { font-size: 11.5px; font-weight: 820; }
.gd-work-titlerow svg { width: 14px; height: 14px; }
.gd-work-detail { font-size: 10.5px; line-height: 1.42; color: var(--gd-muted); }
.gd-work-meta { font-size: 9.5px; font-weight: 750; margin-top: 2px; color: var(--gd-muted); }

.gd-dock {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  margin-block-end: 12px;
}
.gd-dock button {
  z-index: 1; position: relative; display: inline-flex; gap: 5px; justify-content: center; align-items: center;
  min-inline-size: 36px; min-block-size: 32px; padding: 0 11px; border-radius: 999px; border: 0; background: transparent;
  font-size: 11px; font-weight: 800; white-space: nowrap; transition: color .18s ease, background-color .18s ease;
}
.gd-dock button svg { width: 13.5px; height: 13.5px; stroke-width: 2; }
.gd-dock button[aria-current="page"] { color: var(--gd-pick-ink); }
.gd-dock button:not([aria-current="page"]):hover { background: var(--gd-inner); }
.gd-dock-indicator {
  position: absolute; inset: 3px auto 3px 0; pointer-events: none; visibility: hidden;
  border-radius: 999px; background: var(--gd-pick); box-shadow: inset 0 1px 0 rgb(255 255 255 / 45%), 0 2px 7px rgb(var(--gd-dark-shadow) / 16%);
}
.gd-dock-indicator[data-ready="true"] { visibility: visible; transition: transform .36s cubic-bezier(.24, .89, .26, 1), width .36s cubic-bezier(.24, .89, .26, 1); }

.gd-footer { padding: 18px 3px 1px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; }
.gd-footer > * {
  border-radius: 999px; padding: 5px 10px; color: var(--gd-ink); font-size: 10px; font-weight: 740;
  background: var(--gd-raised); min-block-size: 24px; display: inline-flex; align-items: center; gap: 5px;
  border: 1px solid var(--gd-line);
}
.gd-footer a:hover { text-decoration: underline; }
.gd-footer a svg { width: 10px; height: 10px; }

.gd-dialog-backdrop {
  position: fixed; inset: 0; z-index: 60;
  display: flex; align-items: center; justify-content: center; padding: 16px;
  background: rgb(14 13 26 / 68%); backdrop-filter: blur(8px);
}
.gd-dialog {
  max-inline-size: min(calc(100% - 16px), 495px); inline-size: 100%;
  border-radius: 23px; border: 1px solid var(--gd-rim); color: var(--gd-ink); padding: 0;
  background: var(--gd-surface); box-shadow: 0 20px 80px rgb(0 0 0 / 45%);
}
.gd-dialog-inner { padding: 18px; }
.gd-dialog-inner > header { display: flex; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 13px; }
.gd-dialog-inner h2 { font-size: 20px; font-weight: 830; letter-spacing: -.03em; }
.gd-command-input { inline-size: 100%; padding-inline: 10px; margin-bottom: 8px; min-block-size: 44px; }
.gd-command-input input { min-block-size: 42px; font-size: 13px; }
.gd-quick-list { display: grid; gap: 6px; }
.gd-quick-list button {
  display: flex; align-items: center; gap: 9px; width: 100%; padding: 9px 10px;
  text-align: start; border: 1px solid var(--gd-line); border-radius: 10px; background: var(--gd-inner);
}
.gd-quick-list button:hover { background: var(--gd-raised); }
.gd-quick-list button svg { width: 16px; height: 16px; color: var(--gd-ochre); }
.gd-quick-list button div { flex: 1; }
.gd-quick-list strong, .gd-quick-list small { display: block; }
.gd-quick-list small { color: var(--gd-muted); margin-top: 2px; font-size: 11px; }
.gd-work-dialog-description { margin: 12px 0; font-size: 13px; line-height: 1.5; color: var(--gd-muted); }
.gd-work-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.gd-work-facts div { border: 1px solid var(--gd-line); border-radius: 9px; padding: 8px; }
.gd-work-facts dt { font-size: 10px; color: var(--gd-muted); text-transform: uppercase; }
.gd-work-facts dd { margin: 4px 0 0; font-weight: 790; font-size: 12px; }

@media (max-width: 1060px) {
  .gd-surround { inline-size: calc(100% - 28px); }
  .gd-stage-scroll { padding-inline: 22px; }
  .gd-command-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .gd-command-side { grid-column: 1; }
  .gd-command-grid > .gd-activity { grid-column: 2; }
  .gd-lanes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 760px) {
  .gd-surround { padding-block: 12px 16px; inline-size: calc(100% - 16px); }
  .gd-top { grid-template-columns: minmax(0, 1fr) auto; padding: 7px 9px; gap: 6px 10px; border-radius: 21px; }
  .gd-ask { grid-area: 2 / 1 / 3 / -1; min-block-size: 40px; }
  .gd-top-actions { grid-area: 1 / 2; }
  .gd-stage { border-radius: 22px; }
  .gd-stage-scroll { min-block-size: 0; padding: 15px 13px 17px; }
  .gd-view-head { align-items: flex-start; flex-direction: column; gap: 10px; margin-bottom: 14px; }
  .gd-view-actions { justify-content: flex-start; }
  .gd-command-grid, .gd-analytics-grid { grid-template-columns: minmax(0, 1fr); }
  .gd-command-side, .gd-command-grid > .gd-activity { grid-column: 1; }
  .gd-metric-grid, .gd-lanes { grid-template-columns: 1fr; }
  .gd-dock { display: flex; flex-wrap: wrap; border-radius: 18px; }
  .gd-dock button { flex: 1; min-inline-size: 90px; }
}
@media (prefers-reduced-motion: reduce) {
  .gd-app *, .gd-app *::before, .gd-app *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .gd-stage, .gd-top, .gd-dock, .gd-panel, .gd-metric {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    background: var(--gd-surface) !important;
  }
}
`;

function formatDateShort(iso: string) {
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

export function GlassyDashboard({
  backgroundImage = STUDIO_MEDIA.dashboardBackdrop,
  backgroundCredit,
  workspaceName = BRAND_NAME,
  panelFrost = 14,
  initialTheme,
  data,
}: GlassyDashboardProps) {
  const router = useRouter();
  const { theme: appTheme, toggleTheme: toggleAppTheme } = useTheme();
  const scopeRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const dockIndicatorRef = useRef<HTMLSpanElement>(null);
  const titleId = useId();

  const [localTheme, setLocalTheme] = useState<"light" | "dark">(initialTheme ?? appTheme);
  useEffect(() => {
    if (!initialTheme) {
      setLocalTheme(appTheme);
    }
  }, [appTheme, initialTheme]);

  const handleToggleTheme = () => {
    toggleAppTheme();
    setLocalTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const hasRealData = Boolean(
    data &&
      (data.competitorsTotal > 0 ||
        data.sourcesTotal > 0 ||
        data.changesTotal > 0 ||
        data.alertsTotal > 0)
  );

  const activeData = data ?? EMPTY_DATA;

  const [view, setView] = useState<ViewId>("command");
  const [period, setPeriod] = useState<PeriodId>("7j");
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(6);
  const [hoveredCurveIdx, setHoveredCurveIdx] = useState<number | null>(null);
  const [selectedSegmentKey, setSelectedSegmentKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [selectedSignal, setSelectedSignal] = useState<GlassyDashboardChangeRecord | null>(null);

  const clampedFrost = Math.max(0, Math.min(36, panelFrost));

  // Positionner l'indicateur animé du dock interne
  useEffect(() => {
    const dock = dockRef.current;
    const indicator = dockIndicatorRef.current;
    if (!dock || !indicator) return;
    const activeBtn = dock.querySelector<HTMLButtonElement>('button[aria-current="page"]');
    if (!activeBtn) return;

    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
    indicator.setAttribute("data-ready", "true");
  }, [view]);

  // Entrée fluide via GSAP (respecte prefers-reduced-motion)
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".gd-anim-item",
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.36, stagger: 0.04, ease: "power2.out", clearProps: "transform" }
      );
    },
    { scope: scopeRef, dependencies: [view] }
  );

  // Calculer les seaux temporels réels ou de démonstration
  const periodDays = period === "7j" ? 7 : period === "14j" ? 14 : 30;
  const daySeries = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const buckets: Array<{ label: string; fullDate: string; critical: number; other: number; total: number }> = [];
    for (let i = periodDays - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const matches = activeData.changes.filter((c) => c.detectedAt?.slice(0, 10) === iso);
      const critical = matches.filter((m) => m.importance === "critique" || m.importance === "elevee").length;
      const other = Math.max(0, matches.length - critical);
      buckets.push({
        label: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
        fullDate: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long" }),
        critical,
        other,
        total: matches.length,
      });
    }
    return buckets;
  }, [activeData.changes, periodDays]);

  const maxDayTotal = Math.max(1, ...daySeries.map((d) => d.total));
  const activeDay = daySeries[Math.min(selectedDayIdx, daySeries.length - 1)] || daySeries[0];

  const breakdownSegments = useMemo(() => {
    const counts = { critique: 0, elevee: 0, moyenne: 0, faible: 0 };
    activeData.changes.forEach((c) => {
      const k = c.importance?.toLowerCase();
      if (k === "critique") counts.critique += 1;
      else if (k === "elevee") counts.elevee += 1;
      else if (k === "moyenne") counts.moyenne += 1;
      else counts.faible += 1;
    });
    return [
      { key: "critique", label: "Critique", value: counts.critique, tone: "coral" },
      { key: "elevee", label: "Élevée", value: counts.elevee, tone: "ochre" },
      { key: "moyenne", label: "Moyenne", value: counts.moyenne, tone: "ink" },
      { key: "faible", label: "Faible", value: counts.faible, tone: "teal" },
    ];
  }, [activeData.changes]);

  const totalBreakdown = breakdownSegments.reduce((acc, s) => acc + s.value, 0);

  const filteredChanges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeData.changes.filter((c) => {
      if (categoryFilter !== "all" && c.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        c.competitorName.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
      );
    });
  }, [activeData.changes, categoryFilter, searchQuery]);

  const sourcesHealthPct =
    activeData.sourcesTotal > 0
      ? Math.round((activeData.sourcesActive / activeData.sourcesTotal) * 100)
      : 0;
  const readPct =
    activeData.changesTotal > 0
      ? Math.round((activeData.changesRead / activeData.changesTotal) * 100)
      : 0;

  const handleExportCsv = () => {
    const headers = ["Date", "Concurrent", "Catégorie", "Titre", "Importance", "Statut", "Source"];
    const rows = filteredChanges.map((c) => [
      formatDateShort(c.detectedAt),
      c.competitorName,
      CATEGORY_LABELS[c.category] || c.category,
      c.title.replace(/"/g, '""'),
      IMPORTANCE_META[c.importance]?.label || c.importance,
      c.isRead ? "Lu" : "Nouveau",
      c.sourceUrl || "",
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${cell}"`).join(";"))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `veille-${workspaceName.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // Spotlight tracking léger sans re-render React
  const handleSpotlightMove = (e: MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
    target.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
    target.style.setProperty("--glow-opacity", "1");
  };

  const handleSpotlightLeave = (e: MouseEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--glow-opacity", "0");
  };

  const quickCommands = useMemo(() => {
    const base: Array<{ label: string; desc: string; href: string; icon: ReactNode }> = [
      {
        label: "Scanner les sources",
        desc: "Accéder aux pages surveillées et déclencher une collecte",
        href: "/dashboard/sources",
        icon: <Globe />,
      },
      {
        label: "Gérer les concurrents",
        desc: "Ajouter ou prioriser les acteurs de votre secteur",
        href: "/dashboard/competitors",
        icon: <Users />,
      },
      {
        label: "Consulter les alertes",
        desc: `${activeData.alertsUnread} alerte(s) non lue(s) à traiter`,
        href: "/dashboard/alerts",
        icon: <Bell />,
      },
      {
        label: "Ouvrir l'assistant de veille",
        desc: "Interroger vos données sourcées en langage naturel",
        href: "/dashboard/assistant",
        icon: <Zap />,
      },
      {
        label: "Rapports stratégiques",
        desc: "Exporter et consulter vos synthèses périodiques",
        href: "/dashboard/reports",
        icon: <ListChecks />,
      },
    ];
    const q = commandQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
    );
  }, [activeData.alertsUnread, commandQuery]);

  // Courbe analytique SVG
  const curveSvg = useMemo(() => {
    const pts = daySeries.map((d, idx) => {
      const x = daySeries.length > 1 ? (idx / (daySeries.length - 1)) * 100 : 50;
      const y = 88 - (d.total / maxDayTotal) * 72;
      return { x, y, ...d };
    });
    const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    return { pts, pathD };
  }, [daySeries, maxDayTotal]);

  const hoveredCurvePt =
    hoveredCurveIdx !== null ? curveSvg.pts[hoveredCurveIdx] : null;

  return (
    <section
      ref={scopeRef}
      data-theme={localTheme}
      className="gd-app"
      style={{ "--gd-panel-frost": `${clampedFrost}px` } as CSSProperties}
      aria-labelledby={titleId}
    >
      <style>{dashboardStyles}</style>

      <img
        src={backgroundImage}
        alt="Arrière-plan architectural du tableau de bord"
        className="gd-background"
      />

      <div className="gd-surround">
        {/* Barre supérieure flottante */}
        <header
          className="gd-top"
          onMouseMove={handleSpotlightMove}
          onMouseLeave={handleSpotlightLeave}
        >
          <div className="gd-brand">
            <div className="gd-logo">
              <img src={BRAND_MARK_PATH} alt={workspaceName} />
            </div>
            <div>
              <strong>{workspaceName}</strong>
              <small>
                {hasRealData
                  ? "Données en direct"
                  : "En attente de données"}
              </small>
            </div>
          </div>

          <button
            type="button"
            className="gd-ask"
            onClick={() => setCommandOpen(true)}
            aria-label="Ouvrir la recherche rapide et les raccourcis"
          >
            <span className="gd-orb" aria-hidden="true" />
            <span className="gd-prompt">Rechercher un signal, concurrent ou action…</span>
            <Search className="gd-ask-search" aria-hidden="true" />
          </button>

          <div className="gd-top-actions">
            <button
              type="button"
              className="gd-icon-button"
              onClick={handleExportCsv}
              title="Exporter les observations en CSV"
              aria-label="Exporter les observations en CSV"
            >
              <Download />
            </button>
            <button
              type="button"
              className="gd-icon-button"
              onClick={handleToggleTheme}
              title={localTheme === "dark" ? "Activer le thème clair" : "Activer le thème sombre"}
              aria-label={localTheme === "dark" ? "Activer le thème clair" : "Activer le thème sombre"}
            >
              {localTheme === "dark" ? <Sun /> : <Moon />}
            </button>
            <Link
              href="/dashboard/alerts"
              className="gd-icon-button gd-notices"
              title="Centre d'alertes"
              aria-label={`Alertes (${activeData.alertsUnread} non lues)`}
            >
              <Bell />
              {activeData.alertsUnread > 0 && <i aria-hidden="true" />}
            </Link>
          </div>
        </header>

        {/* Panneau principal en verre dépoli */}
        <div className="gd-stage-wrap">
          <div className="gd-stage">
            <div className="gd-stage-scroll">
              {/* Navigation interne entre les 4 vues */}
              <div
                ref={dockRef}
                className="gd-dock"
                role="tablist"
                aria-label="Vues du tableau de bord"
                onMouseMove={handleSpotlightMove}
                onMouseLeave={handleSpotlightLeave}
              >
                <span ref={dockIndicatorRef} className="gd-dock-indicator" aria-hidden="true" />
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "command"}
                  aria-current={view === "command" ? "page" : undefined}
                  onClick={() => setView("command")}
                >
                  <LayoutDashboard />
                  <span>Vue globale</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "analytics"}
                  aria-current={view === "analytics" ? "page" : undefined}
                  onClick={() => setView("analytics")}
                >
                  <BarChart3 />
                  <span>Analytique</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "lanes"}
                  aria-current={view === "lanes" ? "page" : undefined}
                  onClick={() => setView("lanes")}
                >
                  <Box />
                  <span>Signaux</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "statement"}
                  aria-current={view === "statement" ? "page" : undefined}
                  onClick={() => setView("statement")}
                >
                  <ListChecks />
                  <span>Journal</span>
                </button>
              </div>

              {/* En-tête de vue */}
              <div className="gd-view-head">
                <div>
                  <h1 id={titleId}>
                    {view === "command" && "Tableau de bord stratégique"}
                    {view === "analytics" && "Tendances & Criticité"}
                    {view === "lanes" && "Matrice des signaux"}
                    {view === "statement" && "Journal de veille & Sources"}
                  </h1>
                  <p>
                    {hasRealData
                      ? "Synthèse en temps réel des concurrents, sources web et variations détectées."
                      : "Ajoutez vos concurrents et sources surveillées pour alimenter vos indicateurs et courbes."}
                  </p>
                </div>

                <div className="gd-view-actions">
                  <div className="gd-period" role="group" aria-label="Période d'analyse">
                    {(["7j", "14j", "30j"] as PeriodId[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={period === p}
                        onClick={() => {
                          setPeriod(p);
                          setSelectedDayIdx(0);
                        }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="gd-secondary gd-export"
                    onClick={handleExportCsv}
                  >
                    <Download />
                    Export CSV
                  </button>
                  <Link href="/dashboard/sources" className="gd-primary">
                    <TrendingUp />
                    Scanner
                  </Link>
                </div>
              </div>

              {/* Contenu des 4 vues */}
              <div className="gd-content">
                {view === "command" && (
                  <div className="gd-command-grid">
                    {/* Colonne gauche */}
                    <div className="gd-command-side">
                      <div className="gd-summary gd-anim-item">
                        <div
                          className="gd-metric glass-spotlight"
                          data-tone="teal"
                          onMouseMove={handleSpotlightMove}
                          onMouseLeave={handleSpotlightLeave}
                        >
                          <div className="gd-metric-head">
                            <span>Concurrents</span>
                            <span className="gd-metric-icon">
                              <Users />
                            </span>
                          </div>
                          <strong className="gd-metric-value">{activeData.competitorsTotal}</strong>
                          <div className="gd-metric-caption">
                            <span className="gd-delta">
                              <ArrowUpRight />
                              {activeData.competitorsActive} actifs
                            </span>
                          </div>
                        </div>

                        <div
                          className="gd-metric glass-spotlight"
                          onMouseMove={handleSpotlightMove}
                          onMouseLeave={handleSpotlightLeave}
                        >
                          <div className="gd-metric-head">
                            <span>Sources actives</span>
                            <span className="gd-metric-icon">
                              <Globe />
                            </span>
                          </div>
                          <strong className="gd-metric-value">{activeData.sourcesActive}</strong>
                          <div className="gd-metric-caption">
                            <span>sur {activeData.sourcesTotal} suivies</span>
                          </div>
                        </div>

                        <div
                          className="gd-metric glass-spotlight"
                          onMouseMove={handleSpotlightMove}
                          onMouseLeave={handleSpotlightLeave}
                        >
                          <div className="gd-metric-head">
                            <span>Changements</span>
                            <span className="gd-metric-icon">
                              <BarChart3 />
                            </span>
                          </div>
                          <strong className="gd-metric-value">{activeData.changesTotal}</strong>
                          <div className="gd-metric-caption">
                            <span className="gd-delta">
                              <ArrowUpRight />
                              +{activeData.changes24h} / 24h
                            </span>
                          </div>
                        </div>

                        <div
                          className="gd-metric glass-spotlight"
                          onMouseMove={handleSpotlightMove}
                          onMouseLeave={handleSpotlightLeave}
                        >
                          <div className="gd-metric-head">
                            <span>Alertes à lire</span>
                            <span className="gd-metric-icon">
                              <Bell />
                            </span>
                          </div>
                          <strong className="gd-metric-value">{activeData.alertsUnread}</strong>
                          <div className="gd-metric-caption">
                            <span
                              className="gd-delta"
                              data-attention={activeData.alertsUnread > 0 ? "true" : "false"}
                            >
                              {activeData.alertsUnread > 0 ? <ArrowDownRight /> : <ArrowUpRight />}
                              {activeData.alertsTotal} total
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        className="gd-panel gd-balance gd-anim-item glass-spotlight"
                        onMouseMove={handleSpotlightMove}
                        onMouseLeave={handleSpotlightLeave}
                      >
                        <div className="gd-panel-head">
                          <div>
                            <h2>Santé de la collecte</h2>
                            <p>Disponibilité des pages surveillées</p>
                          </div>
                          <span className="gd-unit">TEMPS RÉEL</span>
                        </div>
                        <div className="gd-balance-number">{sourcesHealthPct}%</div>
                        <div className="gd-balance-change">
                          <span className="gd-delta">
                            <ShieldCheck />
                            {readPct}% des changements assimilés
                          </span>
                        </div>
                        <div className="gd-balance-actions">
                          <Link href="/dashboard/competitors" className="gd-secondary">
                            Concurrents
                          </Link>
                          <Link href="/dashboard/assistant" className="gd-primary">
                            Assistant
                            <ArrowRight />
                          </Link>
                        </div>
                        <div className="gd-streams">
                          <div>
                            <span>En attente</span>
                            <strong>{activeData.sourcesPending}</strong>
                          </div>
                          <div>
                            <span>En erreur</span>
                            <strong>{activeData.sourcesError}</strong>
                          </div>
                          <div>
                            <span>Suspendues</span>
                            <strong>{activeData.sourcesBlockedOrPaused}</strong>
                          </div>
                        </div>
                      </div>

                      <div
                        className="gd-panel gd-capacity gd-anim-item glass-spotlight"
                        onMouseMove={handleSpotlightMove}
                        onMouseLeave={handleSpotlightLeave}
                      >
                        <div className="gd-panel-head">
                          <div>
                            <h2>Offres, Prix &amp; Acteurs actifs</h2>
                            <p>Repères tarifaires et lecture de l&apos;équipe</p>
                          </div>
                        </div>
                        <div className="gd-streams" style={{ marginBottom: 10 }}>
                          <div>
                            <span>Offres suivies</span>
                            <strong>{activeData.offersTotal ?? 0}</strong>
                          </div>
                          <div>
                            <span>Évolutions prix</span>
                            <strong>{activeData.priceChangesCount ?? 0}</strong>
                          </div>
                          <div>
                            <span>Acteur principal</span>
                            <strong style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {activeData.topCompetitors?.[0]?.name || "—"}
                            </strong>
                          </div>
                        </div>
                        <span className="gd-capacity-track">
                          <span className="gd-fill" style={{ width: `${readPct}%` }} />
                        </span>
                        <div className="gd-capacity-label">
                          <span>Événements lus</span>
                          <strong>
                            {activeData.changesRead} / {activeData.changesTotal} ({readPct}%)
                          </strong>
                        </div>
                      </div>

                      <div
                        className="gd-panel gd-approvals gd-anim-item glass-spotlight"
                        onMouseMove={handleSpotlightMove}
                        onMouseLeave={handleSpotlightLeave}
                      >
                        <div className="gd-approval-content">
                          <span className="gd-list-icon">
                            <TriangleAlert />
                          </span>
                          <div>
                            <strong>
                              {activeData.alertsUnread > 0
                                ? `${activeData.alertsUnread} alerte(s) prioritaire(s)`
                                : "Toutes les alertes sont traitées"}
                            </strong>
                            <small>
                              Surveillance continue des prix, offres et nouveautés
                            </small>
                          </div>
                          <Link href="/dashboard/alerts" className="gd-secondary">
                            Ouvrir
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Colonne droite */}
                    <div className="gd-activity">
                      <div
                        className="gd-panel gd-command-chart gd-anim-item glass-spotlight"
                        onMouseMove={handleSpotlightMove}
                        onMouseLeave={handleSpotlightLeave}
                      >
                        <div className="gd-panel-head">
                          <div>
                            <h2>Activité des détections ({period})</h2>
                            <p>Sélectionnez une barre pour inspecter le volume journalier</p>
                          </div>
                          <div className="gd-legend">
                            <span data-tone="coral">
                              <i /> Critique / Élevé
                            </span>
                            <span data-tone="ink">
                              <i /> Standard
                            </span>
                          </div>
                        </div>

                        {activeData.changes.length === 0 ? (
                          <p className="gd-empty" style={{ padding: "28px 4px", textAlign: "center" }}>
                            Aucune détection enregistrée sur la période. Ajoutez et scannez une source pour tracer l&apos;activité journalière.
                          </p>
                        ) : (
                          <>
                            <div className="gd-stack-meta">
                              <span className="gd-chart-readout">
                                {activeDay
                                  ? `${activeDay.fullDate} : ${activeDay.total} changement(s) (${activeDay.critical} prioritaire(s))`
                                  : "Aucune donnée"}
                              </span>
                            </div>

                            <div
                              className="gd-stack-plot"
                              style={{ "--gd-series-count": Math.min(daySeries.length, 14) } as CSSProperties}
                            >
                              {daySeries.slice(-14).map((bucket, idx) => {
                                const heightPct = Math.max(8, Math.round((bucket.total / maxDayTotal) * 100));
                                const critFlex = bucket.total > 0 ? Math.max(0.2, bucket.critical) : 0;
                                const otherFlex = bucket.total > 0 ? Math.max(0.2, bucket.other) : 1;
                                const realIdx = Math.max(0, daySeries.length - Math.min(daySeries.length, 14)) + idx;
                                return (
                                  <button
                                    key={`${bucket.label}-${idx}`}
                                    type="button"
                                    className="gd-stack-column"
                                    aria-pressed={selectedDayIdx === realIdx}
                                    onClick={() => setSelectedDayIdx(realIdx)}
                                  >
                                    <div className="gd-stack-track">
                                      <div className="gd-stack-bar" style={{ height: `${heightPct}%` }}>
                                        {bucket.critical > 0 && <i data-tone="coral" style={{ flexGrow: critFlex }} />}
                                        <i data-tone={bucket.total === 0 ? "teal" : "ink"} style={{ flexGrow: otherFlex }} />
                                      </div>
                                    </div>
                                    <span className="gd-stack-label">{bucket.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        )}
                      </div>

                      <div
                        className="gd-panel gd-statement gd-anim-item glass-spotlight"
                        onMouseMove={handleSpotlightMove}
                        onMouseLeave={handleSpotlightLeave}
                      >
                        <div className="gd-panel-head">
                          <div>
                            <h2>Derniers changements observés</h2>
                            <p>Cliquez sur une ligne pour consulter le détail complet</p>
                          </div>
                          <div className="gd-table-tools">
                            <label className="gd-search">
                              <Search aria-hidden="true" />
                              <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Filtrer…"
                                aria-label="Rechercher un changement"
                              />
                            </label>
                            <label className="gd-filter">
                              <Filter aria-hidden="true" />
                              <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                aria-label="Filtrer par catégorie"
                              >
                                <option value="all">Toutes catégories</option>
                                {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                                  <option key={k} value={k}>
                                    {lbl}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        </div>

                        <div className="gd-table-scroll">
                          {filteredChanges.length === 0 ? (
                            <p className="gd-empty">
                              Aucun changement ne correspond aux critères sélectionnés.
                            </p>
                          ) : (
                            <table>
                              <thead>
                                <tr>
                                  <th>Concurrent</th>
                                  <th>Catégorie</th>
                                  <th>Observation</th>
                                  <th>Criticité</th>
                                  <th>Date</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredChanges.slice(0, 6).map((item) => {
                                  const meta = IMPORTANCE_META[item.importance] || IMPORTANCE_META.moyenne;
                                  return (
                                    <tr
                                      key={item.id}
                                      onClick={() => setSelectedSignal(item)}
                                      style={{ cursor: "pointer" }}
                                    >
                                      <td>{item.competitorName}</td>
                                      <td>{CATEGORY_LABELS[item.category] || item.category}</td>
                                      <td>{item.title}</td>
                                      <td>
                                        <span className="gd-status" data-state={meta.state}>
                                          <i aria-hidden="true" />
                                          {meta.label}
                                        </span>
                                      </td>
                                      <td>{formatDateShort(item.detectedAt)}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {view === "analytics" && (
                  <div className="gd-analytics">
                    <div className="gd-analytics-grid">
                      <div
                        className="gd-panel gd-anim-item glass-spotlight"
                        onMouseMove={handleSpotlightMove}
                        onMouseLeave={handleSpotlightLeave}
                      >
                        <div className="gd-panel-head">
                          <div>
                            <h2>Courbe d&apos;intensité concurrentielle ({period})</h2>
                            <p>Volume cumulé des modifications capturées sur la période</p>
                          </div>
                        </div>

                        <div className="gd-revenue-main">
                          {activeData.changes.length === 0 ? (
                            <div style={{ gridColumn: "1 / -1", padding: "32px 12px", textAlign: "center" }}>
                              <p className="gd-empty">
                                Aucun historique de courbe disponible pour le moment. Scannez une source pour tracer l&apos;évolution des signaux.
                              </p>
                            </div>
                          ) : (
                            <>
                              <div className="gd-chart-y">
                                <span>{maxDayTotal}</span>
                                <span>{Math.round(maxDayTotal / 2)}</span>
                                <span>0</span>
                              </div>
                              <div className="gd-line-plot" data-tone="ink">
                                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Tendance temporelle">
                                  <line x1="0" y1="16" x2="100" y2="16" className="gd-grid-line" />
                                  <line x1="0" y1="52" x2="100" y2="52" className="gd-grid-line" />
                                  <line x1="0" y1="88" x2="100" y2="88" className="gd-grid-line" />
                                  <path d={curveSvg.pathD} className="gd-chart-path" />
                                  {hoveredCurvePt && (
                                    <line
                                      x1={hoveredCurvePt.x}
                                      y1="8"
                                      x2={hoveredCurvePt.x}
                                      y2="92"
                                      className="gd-line-cursor"
                                    />
                                  )}
                                </svg>

                                <div className="gd-chart-zones" onMouseLeave={() => setHoveredCurveIdx(null)}>
                                  {curveSvg.pts.map((_, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      aria-label={`Jour ${curveSvg.pts[idx]?.fullDate}`}
                                      onMouseEnter={() => setHoveredCurveIdx(idx)}
                                      onFocus={() => setHoveredCurveIdx(idx)}
                                    />
                                  ))}
                                </div>

                                {hoveredCurvePt && (
                                  <div
                                    className="gd-line-tooltip"
                                    style={{ "--gd-tooltip-x": `${hoveredCurvePt.x}%` } as CSSProperties}
                                  >
                                    <strong>{hoveredCurvePt.fullDate}</strong>
                                    <span>
                                      <span>Total signaux</span>
                                      <strong>{hoveredCurvePt.total}</strong>
                                    </span>
                                    <span>
                                      <span>Prioritaires</span>
                                      <strong>{hoveredCurvePt.critical}</strong>
                                    </span>
                                  </div>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                        {activeData.changes.length > 0 && (
                          <div className="gd-chart-axis">
                            <span>{daySeries[0]?.label}</span>
                            <span>{daySeries[Math.floor(daySeries.length / 2)]?.label}</span>
                            <span>{daySeries[daySeries.length - 1]?.label}</span>
                          </div>
                        )}
                      </div>

                      <div
                        className="gd-panel gd-device gd-anim-item glass-spotlight"
                        onMouseMove={handleSpotlightMove}
                        onMouseLeave={handleSpotlightLeave}
                      >
                        <div className="gd-panel-head">
                          <div>
                            <h2>Répartition par criticité</h2>
                            <p>Cliquez un niveau pour isoler la part</p>
                          </div>
                        </div>

                        <div className="gd-device-ring">
                          <svg viewBox="0 0 120 120">
                            <circle
                              cx="60"
                              cy="60"
                              r="46"
                              fill="none"
                              stroke="var(--gd-track)"
                              strokeWidth="12"
                            />
                            {(() => {
                              const circ = 2 * Math.PI * 46;
                              let off = 0;
                              return breakdownSegments.map((seg) => {
                                const ratio = totalBreakdown > 0 ? seg.value / totalBreakdown : 0;
                                const dash = ratio * circ;
                                const curOff = off;
                                off += dash;
                                if (seg.value === 0) return null;
                                return (
                                  <circle
                                    key={seg.key}
                                    cx="60"
                                    cy="60"
                                    r="46"
                                    fill="none"
                                    strokeWidth="12"
                                    strokeDasharray={`${dash} ${circ}`}
                                    strokeDashoffset={-curOff}
                                    transform="rotate(-90 60 60)"
                                    data-tone={seg.tone}
                                    data-muted={
                                      selectedSegmentKey !== null && selectedSegmentKey !== seg.key
                                        ? "true"
                                        : "false"
                                    }
                                    className="gd-device-segment"
                                  />
                                );
                              });
                            })()}
                          </svg>
                          <div className="gd-device-total">
                            <strong>{totalBreakdown}</strong>
                            <span>signaux</span>
                          </div>
                        </div>

                        <div className="gd-device-list">
                          {breakdownSegments.map((seg) => {
                            const pct = totalBreakdown > 0 ? Math.round((seg.value / totalBreakdown) * 100) : 0;
                            const isSelected = selectedSegmentKey === seg.key;
                            return (
                              <button
                                key={seg.key}
                                type="button"
                                data-tone={seg.tone}
                                aria-pressed={isSelected}
                                onClick={() => setSelectedSegmentKey(isSelected ? null : seg.key)}
                              >
                                <span>
                                  <i />
                                  {seg.label}
                                </span>
                                <span className="gd-mix-track">
                                  <span className="gd-fill" style={{ width: `${pct}%` }} />
                                </span>
                                <strong>{seg.value}</strong>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="gd-metric-grid">
                      <div className="gd-metric gd-anim-item">
                        <div className="gd-metric-head">
                          <span>Taux de lecture</span>
                          <span className="gd-metric-icon"><Eye /></span>
                        </div>
                        <strong className="gd-metric-value">{readPct}%</strong>
                        <span className="gd-metric-caption">{activeData.changesRead} consultés</span>
                      </div>
                      <div className="gd-metric gd-anim-item">
                        <div className="gd-metric-head">
                          <span>Santé sources</span>
                          <span className="gd-metric-icon"><ShieldCheck /></span>
                        </div>
                        <strong className="gd-metric-value">{sourcesHealthPct}%</strong>
                        <span className="gd-metric-caption">{activeData.sourcesActive} en ligne</span>
                      </div>
                      <div className="gd-metric gd-anim-item">
                        <div className="gd-metric-head">
                          <span>Signaux 24h</span>
                          <span className="gd-metric-icon"><Clock3 /></span>
                        </div>
                        <strong className="gd-metric-value">{activeData.changes24h}</strong>
                        <span className="gd-metric-caption">Détections récentes</span>
                      </div>
                      <div className="gd-metric gd-anim-item">
                        <div className="gd-metric-head">
                          <span>Sources en erreur</span>
                          <span className="gd-metric-icon"><TriangleAlert /></span>
                        </div>
                        <strong className="gd-metric-value">{activeData.sourcesError}</strong>
                        <span className="gd-metric-caption">À vérifier</span>
                      </div>
                    </div>
                  </div>
                )}

                {view === "lanes" && (
                  <div className="gd-lanes">
                    {(["critique", "elevee", "moyenne", "faible"] as const).map((imp) => {
                      const meta = IMPORTANCE_META[imp];
                      const items = activeData.changes.filter((c) => c.importance === imp);
                      return (
                        <div key={imp} className="gd-lane gd-anim-item" data-tone={meta.tone}>
                          <header>
                            <i><Zap /></i>
                            <h3>{meta.label}</h3>
                            <span>{items.length}</span>
                          </header>
                          {items.length === 0 ? (
                            <p className="gd-empty">Aucun signal</p>
                          ) : (
                            items.map((sig) => (
                              <button
                                key={sig.id}
                                type="button"
                                className="gd-work-item"
                                onClick={() => setSelectedSignal(sig)}
                              >
                                <div className="gd-work-titlerow">
                                  <strong>{sig.title}</strong>
                                  <ChevronRight />
                                </div>
                                <p className="gd-work-detail">{sig.summary}</p>
                                <div className="gd-work-meta">
                                  <span>{sig.competitorName}</span>
                                  <span>{formatDateShort(sig.detectedAt)}</span>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {view === "statement" && (
                  <div
                    className="gd-panel gd-statement gd-anim-item glass-spotlight"
                    onMouseMove={handleSpotlightMove}
                    onMouseLeave={handleSpotlightLeave}
                  >
                    <div className="gd-panel-head">
                      <div>
                        <h2>Registre complet des observations</h2>
                        <p>{filteredChanges.length} entrée(s) disponible(s) pour export CSV</p>
                      </div>
                      <div className="gd-table-tools">
                        <label className="gd-search">
                          <Search aria-hidden="true" />
                          <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Rechercher…"
                            aria-label="Rechercher dans le registre"
                          />
                        </label>
                        <label className="gd-filter">
                          <Filter aria-hidden="true" />
                          <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            aria-label="Catégorie"
                          >
                            <option value="all">Toutes catégories</option>
                            {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                              <option key={k} value={k}>
                                {lbl}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>

                    <div className="gd-table-scroll">
                      {filteredChanges.length === 0 ? (
                        <p className="gd-empty">Aucune observation trouvée.</p>
                      ) : (
                        <table>
                          <thead>
                            <tr>
                              <th>Concurrent</th>
                              <th>Catégorie</th>
                              <th>Titre</th>
                              <th>Criticité</th>
                              <th>Lecture</th>
                              <th>Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredChanges.map((item) => {
                              const meta = IMPORTANCE_META[item.importance] || IMPORTANCE_META.moyenne;
                              return (
                                <tr
                                  key={item.id}
                                  onClick={() => setSelectedSignal(item)}
                                  style={{ cursor: "pointer" }}
                                >
                                  <td>{item.competitorName}</td>
                                  <td>{CATEGORY_LABELS[item.category] || item.category}</td>
                                  <td>{item.title}</td>
                                  <td>
                                    <span className="gd-status" data-state={meta.state}>
                                      <i aria-hidden="true" />
                                      {meta.label}
                                    </span>
                                  </td>
                                  <td>{item.isRead ? "Lu" : "Nouveau"}</td>
                                  <td>{formatDateShort(item.detectedAt)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Pied de scène */}
        <footer className="gd-footer">
          <span>
            {workspaceName} • {activeData.competitorsTotal} concurrent(s) suivi(s)
          </span>
          <div style={{ display: "inline-flex", gap: 12 }}>
            <Link href="/dashboard/changes">
              Tous les changements
              <ArrowUpRight />
            </Link>
            <Link href="/dashboard/reports">
              Rapports
              <ArrowUpRight />
            </Link>
            {backgroundCredit && (
              <a href={backgroundCredit.href} target="_blank" rel="noopener noreferrer">
                {backgroundCredit.label}
              </a>
            )}
          </div>
        </footer>
      </div>

      {/* Modale Commande Rapide */}
      {commandOpen && (
        <div className="gd-dialog-backdrop" onClick={() => setCommandOpen(false)}>
          <div
            className="gd-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Recherche et accès rapide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gd-dialog-inner">
              <header>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Command size={18} />
                  <h2>Accès rapide</h2>
                </div>
                <button
                  type="button"
                  className="gd-icon-button"
                  onClick={() => setCommandOpen(false)}
                  aria-label="Fermer la recherche rapide"
                >
                  <X />
                </button>
              </header>

              <label className="gd-search gd-command-input">
                <Search aria-hidden="true" />
                <input
                  type="search"
                  autoFocus
                  value={commandQuery}
                  onChange={(e) => setCommandQuery(e.target.value)}
                  placeholder="Rechercher un module…"
                />
              </label>

              <div className="gd-quick-list">
                {quickCommands.map((cmd) => (
                  <button
                    key={cmd.href}
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      router.push(cmd.href);
                    }}
                  >
                    {cmd.icon}
                    <div>
                      <strong>{cmd.label}</strong>
                      <small>{cmd.desc}</small>
                    </div>
                    <ChevronRight />
                  </button>
                ))}
                {commandQuery.trim().length > 0 &&
                  activeData.changes
                    .filter(
                      (c) =>
                        c.title.toLowerCase().includes(commandQuery.trim().toLowerCase()) ||
                        c.competitorName.toLowerCase().includes(commandQuery.trim().toLowerCase()) ||
                        c.summary.toLowerCase().includes(commandQuery.trim().toLowerCase())
                    )
                    .slice(0, 5)
                    .map((sig) => (
                      <button
                        key={`sig-${sig.id}`}
                        type="button"
                        onClick={() => {
                          setCommandOpen(false);
                          setSelectedSignal(sig);
                        }}
                      >
                        <Clock3 />
                        <div>
                          <strong>{sig.title}</strong>
                          <small>
                            {sig.competitorName} · {CATEGORY_LABELS[sig.category] || sig.category}
                          </small>
                        </div>
                        <ChevronRight />
                      </button>
                    ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modale Détail d'un Signal */}
      {selectedSignal && (
        <div className="gd-dialog-backdrop" onClick={() => setSelectedSignal(null)}>
          <div
            className="gd-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={selectedSignal.title}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gd-dialog-inner">
              <header>
                <h2>{selectedSignal.title}</h2>
                <button
                  type="button"
                  className="gd-icon-button"
                  onClick={() => setSelectedSignal(null)}
                  aria-label="Fermer le détail du signal"
                >
                  <X />
                </button>
              </header>

              <dl className="gd-work-facts">
                <div>
                  <dt>Concurrent</dt>
                  <dd>{selectedSignal.competitorName}</dd>
                </div>
                <div>
                  <dt>Catégorie</dt>
                  <dd>{CATEGORY_LABELS[selectedSignal.category] || selectedSignal.category}</dd>
                </div>
                <div>
                  <dt>Criticité</dt>
                  <dd>{IMPORTANCE_META[selectedSignal.importance]?.label || selectedSignal.importance}</dd>
                </div>
              </dl>

              <p className="gd-work-dialog-description">{selectedSignal.summary}</p>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11, color: "var(--gd-muted)" }}>
                  Détecté le {formatDateShort(selectedSignal.detectedAt)}
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  {selectedSignal.sourceUrl && (
                    <a
                      href={selectedSignal.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gd-secondary"
                    >
                      Source
                      <ArrowUpRight />
                    </a>
                  )}
                  <Link href="/dashboard/changes" className="gd-primary">
                    Voir dans le fil
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default GlassyDashboard;
