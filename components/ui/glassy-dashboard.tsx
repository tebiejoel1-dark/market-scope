"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity, ArrowRight, ArrowUpRight, Bell, ChartNoAxesCombined, ChevronRight,
  Download, Globe, LayoutDashboard, ListFilter, NotebookText, Radar, ScanLine,
  Search, Sparkles, Tags, Users, X,
} from "lucide-react";
import { cn, safeExternalHref } from "@/lib/utils";
import { MotionStaggerItem } from "./motion-primitives";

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

const CATEGORY_LABELS: Record<string, string> = {
  prix: "Prix",
  offre: "Offre",
  fonctionnalite: "Fonctionnalité",
  produit: "Produit",
  actualite: "Actualité",
  communication: "Communication",
  page: "Page",
};

const levels = [
  {key: "critique", label: "Critique", color: "text-dyvox-danger"},
  {key: "elevee", label: "Élevée", color: "text-dyvox-warning"},
  {key: "moyenne", label: "Moyenne", color: "text-dyvox-yellow"},
  {key: "faible", label: "Faible", color: "text-dyvox-success"},
];
const views = [
  {title: "Vue d’ensemble", icon: LayoutDashboard},
  {title: "Tendances", icon: ChartNoAxesCombined},
  {title: "Priorités", icon: ListFilter},
  {title: "Journal", icon: NotebookText},
];

type Signal = GlassyDashboardChangeRecord;
const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });
const panel = "dashboard-panel bg-dyvox-panel border border-dyvox-border rounded-[20px] min-w-0";
const action = "inline-flex items-center justify-center gap-2 rounded-xl text-[13px] font-bold py-2.5 px-4 transition-colors";
const heading = "font-extrabold tracking-tight text-base";
const secondary = "text-xs leading-relaxed text-dyvox-muted";

function countLabel(count: number, singular: string, plural: string) {
  return count + " " + (count > 1 ? plural : singular);
}

function exportJournal(items: Signal[], name: string) {
  const rows = items.map(item => [
    dateFormat.format(new Date(item.detectedAt)), item.competitorName,
    CATEGORY_LABELS[item.category] ?? item.category, item.title,
    levels.find(l => l.key === item.importance)?.label ?? item.importance,
    item.isRead ? "Lu" : "Nouveau", item.sourceUrl ?? "",
  ]);
  const headers = ["Date", "Concurrent", "Catégorie", "Titre", "Importance", "Statut", "Source"];
  const csv = [headers, ...rows].map(row => row.map(cell => {
    const escaped = cell.replace(/"/g, '""').replace(/^(?=\s*[=+@-])/, "'");
    return '"' + escaped + '"';
  }).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], {type: "text/csv;charset=utf-8;"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "veille-" + name.toLowerCase().replace(/[^a-z0-9]+/gi, "-") + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Empty({children}: {children: ReactNode}) {
  return (
    <div className="flex flex-col items-center justify-center p-6 text-center gap-3 min-h-[156px]">
      <Radar className="text-dyvox-yellow/70" size={30} strokeWidth={1.4} />
      <div className="text-[13px] text-dyvox-muted leading-relaxed max-w-xs">{children}</div>
    </div>
  );
}

function ActivityChart({items, days, onDays, curve}: {
  items: Signal[]; days: number; onDays: (days: number) => void; curve: boolean;
}) {
  const reduced = useReducedMotion();
  const [selected, select] = useState<number | null>(null);
  const buckets = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach(item => {
      const date = new Date(item.detectedAt).toDateString();
      counts.set(date, (counts.get(date) ?? 0) + 1);
    });
    return Array.from({ length: days }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - days + 1 + i);
      return {
        label: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
        count: counts.get(d.toDateString()) ?? 0,
      };
    });
  }, [items, days]);
  const total = buckets.reduce((sum, day) => sum + day.count, 0);
  const max = Math.max(1, ...buckets.map(day => day.count));
  const points = buckets.map((d,i) => `${(i + .5) * 600 / days},${148 - d.count / max * 136}`).join(" ");
  const focus = selected !== null ? buckets[selected] : null;
  return (
    <div className={cn(panel, "flex flex-col p-5 sm:p-6")}>
      <div className="flex justify-between items-center gap-3 flex-wrap">
        <h2 className={heading}>Activité de veille</h2>
        <div className="dashboard-period rounded-xl p-1 flex gap-1 text-xs font-bold" role="group" aria-label="Période d’analyse">
          {[7,14,30].map(n => (
            <button key={n} aria-pressed={days === n} onClick={() => {onDays(n); select(null);}}
              className={cn("rounded-md px-2.5 py-1.5 transition-colors", days === n ? "bg-dyvox-yellow/15 text-dyvox-yellow" : "text-dyvox-muted hover:text-dyvox-text")}>
              {n} j
            </button>
          ))}
        </div>
      </div>
      <p className={cn(secondary,"mt-2 tabular-nums")} aria-live="polite">
        {focus ? focus.label + " · " + countLabel(focus.count, "détection", "détections") : countLabel(total, "détection", "détections") + " sur les " + days + " derniers jours"}
      </p>
      {!total ? <Empty>Les changements détectés sur cette période apparaîtront ici.</Empty> : (
        <div className="mt-7 flex-1 flex flex-col justify-end">
          <div className="relative flex h-40 items-end border-b border-dyvox-border">
            {[0,1,2,3].map(n => <div key={n} style={{top: (n * 25) + "%"}} className="absolute inset-x-0 border-t border-dashed border-dyvox-border/75" />)}
            {curve && <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden>
              <defs><linearGradient id="area" x2="0" y2="1"><stop stopColor="#9874ff" stopOpacity=".43"/><stop offset="1" stopColor="#9874ff" stopOpacity="0"/></linearGradient></defs>
              <polygon fill="url(#area)" points={`${300/days},160 ${points} ${600-300/days},160`} />
              <motion.polyline key={days} initial={{pathLength: reduced ? 1 : 0}} animate={{pathLength: 1}} transition={{ duration: .7 }} points={points} stroke="var(--accent)" strokeWidth="2.6" vectorEffect="non-scaling-stroke" fill="none" strokeLinejoin="round" />
            </svg>}
            {buckets.map((d,i) => (
              <button key={d.label} aria-label={d.label + ", " + countLabel(d.count,"détection","détections")} aria-pressed={selected === i}
                className={cn("relative h-full flex-1 flex items-end justify-center rounded-t transition-colors hover:bg-dyvox-yellow/5",selected === i && "bg-dyvox-yellow/10")}
                onFocus={() => select(i)} onMouseEnter={() => select(i)} onClick={() => select(i)}>
                {curve ? <i className="absolute w-2 h-2 bg-dyvox-yellow rounded-full" style={{ bottom: (8+d.count/max*136)/1.6+"%" }} /> :
                  <motion.span initial={{scaleY: reduced ? 1 : 0}} animate={{scaleY: 1}} transition={{delay:i*.012}}
                    style={{height: d.count / max * 94 + "%"}}
                    className="dashboard-bar w-[58%] max-w-10 origin-bottom rounded-t-lg bg-gradient-to-t from-dyvox-brand/70 to-violet-400" />}
              </button>
            ))}
          </div>
          <div className="flex mt-3 text-[10px] text-dyvox-muted tabular-nums">
            {buckets.map((d,i) => (
              <span key={d.label} className="flex-1 relative h-4">
                {(i === days - 1 || (i % Math.ceil((days - 1) / 6) === 0 && i < days - 3) || days === 7) &&
                  <span className={cn("absolute", i === 0 ? "left-0" : i === days - 1 ? "right-0" : "left-1/2 -translate-x-1/2")}>{d.label}</span>}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SignalList({items, select}: {items: Signal[]; select: (item: Signal) => void}) {
  if (!items.length) return <Empty>Aucune observation à afficher.</Empty>;
  return <div className="divide-y divide-dyvox-border">
    {items.map(item => {
      const level = levels.find(l => l.key === item.importance);
      return (
        <button key={item.id} onClick={() => select(item)} className="flex w-full gap-3 items-center py-4 text-left hover:text-dyvox-yellow">
          <span className={cn("shrink-0 rounded-full w-2 h-2 bg-current",level?.color)} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{item.title}</span>
            <span className={cn(secondary,"block truncate mt-1")}>{item.competitorName} · {dateFormat.format(new Date(item.detectedAt))}</span>
          </span>
          <span className={cn("text-xs hidden sm:block",level?.color)}>{level?.label}</span>
          <ChevronRight size={15} />
        </button>
      );
    })}
  </div>;
}

function SignalDetails({item, close}: {item: Signal; close: () => void}) {
  const href = safeExternalHref(item.sourceUrl);
  return (
    <dialog ref={dialog => { if (dialog && !dialog.open) dialog.showModal(); }} onClose={close}
      className={cn(panel,"w-[min(92%,520px)] m-auto p-6 sm:p-8 text-dyvox-text backdrop:bg-black/60 backdrop:backdrop-blur-sm [overflow-wrap:anywhere]")}>
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-bold text-dyvox-yellow">{item.competitorName} · {CATEGORY_LABELS[item.category]}</span>
        <button aria-label="Fermer" onClick={close}><X size={20} /></button>
      </div>
      <h2 className="text-xl font-extrabold my-4 tracking-tight">{item.title}</h2>
      <p className={secondary}>{dateFormat.format(new Date(item.detectedAt))} · {levels.find(l => l.key === item.importance)?.label}</p>
      <p className="text-sm mt-3 leading-relaxed">{item.summary}</p>
      <div className="flex flex-wrap gap-4 mt-6 text-sm font-bold">
        {href && <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-dyvox-yellow">Voir la source <ArrowUpRight size={15} /></a>}
        <Link href="/dashboard/changes">Tous les changements</Link>
      </div>
    </dialog>
  );
}

export function GlassyDashboard({data, workspaceName}: { data: GlassyDashboardData; workspaceName: string }) {
  const [view, setView] = useState(0);
  const [days, setDays] = useState(7);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [importance, setImportance] = useState("");
  const [signal, setSignal] = useState<Signal | null>(null);
  const filtered = data.changes.filter(c =>
    (!category || c.category === category) && (!importance || c.importance === importance) &&
    [c.title,c.competitorName,c.summary].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );
  const metrics = [
    {title: "Concurrents", value: data.competitorsTotal, caption: countLabel(data.competitorsActive, "actif", "actifs"), href:"competitors", icon: Users, color:"text-dyvox-yellow bg-dyvox-yellow/10"},
    {title: "Sources", value: data.sourcesTotal, caption: countLabel(data.sourcesActive, "active", "actives"), href:"sources", icon: Globe, color:"text-dyvox-info bg-dyvox-info/10"},
    {title: "Changements", value: data.changesTotal, caption: data.changes24h + " sur 24 h", href:"changes", icon: Activity, color:"text-dyvox-success bg-dyvox-success/10"},
    {title: "Alertes", value: data.alertsTotal, caption: countLabel(data.alertsUnread, "non lue", "non lues"), href:"alerts", icon: Bell, color:"text-dyvox-warning bg-dyvox-warning/10"},
  ];
  const health = data.sourcesTotal ? Math.round(data.sourcesActive * 100 / data.sourcesTotal) : null;
  const goToView = (index: number, level = "") => {
    setView(index);
    setImportance(level);
    setCategory("");
    setQuery("");
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold first-letter:uppercase text-dyvox-muted">{new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</p>
          <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-[-.055em]">Tableau de bord</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => exportJournal(filtered,workspaceName)} disabled={!filtered.length}
            className={cn(action,"dashboard-export border border-dyvox-border bg-dyvox-panel hover:border-dyvox-yellow/40 disabled:opacity-50")}>
            <Download size={16}/> Export CSV
          </button>
          <Link href={data.competitorsTotal ? "/dashboard/sources" : "/dashboard/competitors"}
            className={cn(action, "dashboard-cta bg-dyvox-brand hover:bg-violet-600 text-white")}>
            <ScanLine size={16}/>{data.competitorsTotal ? "Gérer les sources" : "Ajouter un concurrent"}
          </Link>
        </div>
      </div>

      <nav className="dashboard-views flex max-w-full w-fit rounded-2xl p-1" aria-label="Vues du tableau de bord">
        {views.map(({title,icon:Icon},i) =>
          <button key={title} aria-pressed={view===i} onClick={() => goToView(i)}
            className={cn("relative isolate flex gap-2 items-center justify-center rounded-xl px-3.5 py-2.5 text-[13px] font-bold hover:text-dyvox-yellow",view===i ? "text-dyvox-yellow":"text-dyvox-muted")}>
            <Icon size={15} className="hidden sm:block" />{title}
            {view===i && <motion.span className="dashboard-selection absolute inset-0 -z-10 rounded-xl" layoutId="dash-view" />}
          </button>
        )}
      </nav>
      <div key={view} className="space-y-4">
        {view < 2 && <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            {metrics.map(({title,value,caption,href,icon:Icon,color},i) =>
              <MotionStaggerItem key={href} index={i}>
                <Link href={"/dashboard/"+href} data-metric={href} className={cn(panel,"dashboard-metric group block h-full p-4 sm:p-5")}>
                  <div className="flex gap-2.5 items-center text-xs sm:text-sm font-semibold">
                    <span className={cn(color,"dashboard-icon rounded-xl p-2 max-sm:p-1.5")}><Icon size={17} /></span>{title}
                    <ArrowUpRight size={15} className="ml-auto text-dyvox-muted hidden sm:block group-hover:text-dyvox-yellow" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-x-3 flex-wrap">
                    <strong className="text-[32px] font-extrabold tracking-tighter tabular-nums">{value}</strong>
                    <span className={secondary}>{caption}</span>
                  </div>
                </Link>
              </MotionStaggerItem>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1.75fr)_minmax(250px,1fr)]">
            <ActivityChart items={data.changes} days={days} onDays={setDays} curve={view===1} />
            {view===0 ? (
              <div className={cn(panel,"p-5 sm:p-6")}>
                <h2 className={heading}>État des sources</h2>
                <div className="my-6 flex items-center gap-4">
                  <div className="relative shrink-0 grid place-items-center w-24 h-24">
                    <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100" fill="none" aria-hidden>
                      <defs>
                        <linearGradient id="source-health" x1="0" y1="0" x2="1" y2="1">
                          <stop stopColor="var(--accent)" />
                          <stop offset=".52" stopColor="#9473ff" />
                          <stop offset="1" stopColor="#669fff" />
                        </linearGradient>
                      </defs>
                      <circle cx="50" cy="50" r="44" strokeWidth="9" stroke="var(--border)" />
                      {health !== null && <motion.circle cx="50" cy="50" r="44" strokeWidth="9" strokeLinecap="round" stroke="url(#source-health)" initial={{pathLength:0}} animate={{pathLength:health/100}} transition={{duration:.65}} />}
                    </svg>
                    <strong className="text-xl tracking-tighter">{health===null ? "—" : health+"%"}</strong>
                  </div>
                  <div className="space-y-2 text-xs text-dyvox-muted">
                    {[["Actives",data.sourcesActive],["En attente",data.sourcesPending],["En erreur",data.sourcesError],["Bloquées ou en pause",data.sourcesBlockedOrPaused]].map(([label,n])=>
                      <div key={label}><b className="text-dyvox-text mr-2">{n}</b>{label}</div>)}
                  </div>
                </div>
                <Link href="/dashboard/sources" className="inline-flex items-center gap-2 text-xs font-bold text-dyvox-yellow">Voir les sources <ArrowRight size={14}/></Link>
              </div>
            ) : (
              <div className={cn(panel,"p-6 space-y-5")}>
                <h2 className={heading}>Par priorité</h2>
                {levels.map(level => {
                  const count = data.changes.filter(c => c.importance===level.key).length;
                  return <button key={level.key} onClick={() => goToView(3,level.key)} className={cn("flex items-center w-full gap-3 text-xs font-bold",level.color)}>
                    <span className="w-14 text-left">{level.label}</span>
                    <span className="flex-1 h-1.5 bg-dyvox-border rounded-full"><span className="block bg-current h-full rounded-full" style={{width: count * 100 / Math.max(1,data.changes.length) + "%"}} /></span>
                    {count}
                  </button>;
                })}
                <p className={secondary}>{countLabel(data.changesRead, "observation lue", "observations lues")} sur {data.changesTotal}</p>
              </div>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1.75fr)_minmax(250px,1fr)]">
            <div className={cn(panel,"p-5 sm:p-6")}>
              <div className="flex justify-between gap-2 items-center">
                <h2 className={heading}>Derniers changements</h2>
                <button className="text-xs text-dyvox-yellow font-bold shrink-0" onClick={() => goToView(3)}>Tout voir</button>
              </div>
              <SignalList items={data.changes.slice(0,5)} select={setSignal} />
            </div>
            <div className="space-y-4 min-w-0">
              <div className={cn(panel,"p-5 space-y-4")}>
                <h2 className={heading}>Offres et concurrents</h2>
                <Link className="flex gap-2 items-center text-sm text-dyvox-yellow font-semibold" href="/dashboard/offers"><Tags size={16} />{countLabel(data.offersTotal ?? 0, "offre suivie", "offres suivies")}</Link>
                <p className={secondary}>{countLabel(data.priceChangesCount ?? 0, "observation", "observations")} de prix</p>
                {data.topCompetitors?.map(c => <div key={c.name} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate">{c.name}</span><b>{c.count}</b>
                </div>)}
              </div>
              <Link href="/dashboard/assistant" className="flex gap-2 items-center justify-between border border-dyvox-yellow/25 bg-gradient-to-br from-dyvox-brand/20 to-dyvox-panel rounded-2xl p-5 text-sm font-bold hover:border-dyvox-yellow/50">
                <Sparkles className="text-dyvox-yellow" size={18} /> Interroger l’assistant <ArrowRight size={16} />
              </Link>
              <Link className="block text-center text-xs font-semibold text-dyvox-muted hover:text-dyvox-yellow" href="/dashboard/reports">Consulter mes rapports</Link>
            </div>
          </div>
        </>}
        {view===2 && <div className="grid gap-4 sm:grid-cols-2">
          {levels.map(level => {
            const items = data.changes.filter(c => c.importance===level.key);
            return <section className={cn(panel,"p-5")} key={level.key}>
              <h2 className={cn(heading,level.color)}>{level.label} · {items.length}</h2>
              <SignalList items={items} select={setSignal} />
            </section>;
          })}
        </div>}
        {view===3 && <div className={cn(panel,"p-4 sm:p-6")}>
          <div className="flex gap-3 flex-wrap text-sm mb-3">
            <label className="flex flex-1 items-center gap-2 p-3 bg-dyvox-dark border border-dyvox-border rounded-xl">
              <Search size={16}/><input className="bg-transparent w-full min-w-[140px]" aria-label="Rechercher dans le journal" placeholder="Concurrent, titre…" value={query} onChange={e => setQuery(e.target.value)} />
            </label>
            <select className="border border-dyvox-border bg-dyvox-dark rounded-xl px-2 py-2" aria-label="Catégorie" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">Catégories</option>
              {Object.entries(CATEGORY_LABELS).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <select className="border border-dyvox-border bg-dyvox-dark rounded-xl px-2 py-2" aria-label="Priorité" value={importance} onChange={e => setImportance(e.target.value)}>
              <option value="">Priorités</option>
              {levels.map(l => <option key={l.key} value={l.key}>{l.label}</option>)}
            </select>
          </div>
          <SignalList items={filtered} select={setSignal} />
        </div>}
      </div>
      {signal && <SignalDetails item={signal} close={() => setSignal(null)} />}
    </section>
  );
}

export default GlassyDashboard;
