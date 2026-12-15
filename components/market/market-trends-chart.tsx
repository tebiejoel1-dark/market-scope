"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, ArrowRight, TrendingUp } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

export interface MarketTrendPoint {
  dateIso: string;
  label: string;
  fullDate: string;
  totalSignals: number;
  pricingMoves: number;
  productMoves: number;
  marketNews: number;
}

interface MarketTrendsChartProps {
  series: MarketTrendPoint[];
  period: "7j" | "14j" | "30j";
  authenticated: boolean;
  hasSignalsHistory: boolean;
  hasPricingCurve: boolean;
  hasProductCurve: boolean;
  hasNewsCurve: boolean;
}

type SeriesKey = "totalSignals" | "pricingMoves" | "productMoves" | "marketNews";

const SERIES_META: Array<{
  key: SeriesKey;
  label: string;
  color: string;
}> = [
  { key: "totalSignals", label: "Tous signaux", color: "#FACC15" },
  { key: "marketNews", label: "Actualités marché", color: "#A855F7" },
  { key: "pricingMoves", label: "Tarifs & Offres", color: "#EF4444" },
  { key: "productMoves", label: "Produits & Nouveautés", color: "#06B6D4" },
];

function buildSmoothSvgPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let path = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

export function MarketTrendsChart({
  series,
  period,
  authenticated,
  hasSignalsHistory,
  hasPricingCurve,
  hasProductCurve,
  hasNewsCurve,
}: MarketTrendsChartProps) {
  const [visibleSeries, setVisibleSeries] = useState<Record<SeriesKey, boolean>>({
    totalSignals: true,
    marketNews: true,
    pricingMoves: true,
    productMoves: false,
  });
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const availabilityMap: Record<SeriesKey, boolean> = {
    totalSignals: hasSignalsHistory,
    marketNews: hasNewsCurve,
    pricingMoves: hasPricingCurve,
    productMoves: hasProductCurve,
  };

  const seriesTotals = useMemo(() => {
    const totals: Record<SeriesKey, number> = {
      totalSignals: 0,
      marketNews: 0,
      pricingMoves: 0,
      productMoves: 0,
    };
    for (const pt of series) {
      totals.totalSignals += pt.totalSignals;
      totals.marketNews += pt.marketNews;
      totals.pricingMoves += pt.pricingMoves;
      totals.productMoves += pt.productMoves;
    }
    return totals;
  }, [series]);

  const activeKeys = (Object.keys(visibleSeries) as SeriesKey[]).filter(
    (k) => visibleSeries[k] && availabilityMap[k]
  );

  const hasRenderableCurve = series.length > 0 && activeKeys.length > 0;

  const maxY = useMemo(() => {
    if (!hasRenderableCurve) return 1;
    let max = 1;
    for (const pt of series) {
      for (const k of activeKeys) {
        if (pt[k] > max) max = pt[k];
      }
    }
    return max;
  }, [activeKeys, hasRenderableCurve, series]);

  const plotPaths = useMemo(() => {
    if (!hasRenderableCurve) return [];
    return activeKeys.map((key) => {
      const meta = SERIES_META.find((m) => m.key === key)!;
      const pts = series.map((item, idx) => {
        const x = series.length > 1 ? 4 + (idx / (series.length - 1)) * 92 : 50;
        const y = 84 - (item[key] / maxY) * 68;
        return { x, y, raw: item[key] };
      });
      const d = buildSmoothSvgPath(pts);
      const areaD =
        pts.length > 1
          ? `${d} L ${pts[pts.length - 1].x.toFixed(2)} 88 L ${pts[0].x.toFixed(2)} 88 Z`
          : "";
      return { key, label: meta.label, color: meta.color, pts, d, areaD };
    });
  }, [activeKeys, hasRenderableCurve, maxY, series]);

  const hoveredPoint = hoverIdx !== null && series[hoverIdx] ? series[hoverIdx] : null;
  const hoverX =
    hoverIdx !== null && series.length > 1
      ? 4 + (hoverIdx / (series.length - 1)) * 92
      : 50;

  const toggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <GlassCard strong className="p-6 sm:p-7 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-dyvox-yellow" />
            <h2 className="text-base sm:text-lg font-bold text-dyvox-text">
              Évolution des signaux &amp; actualités du marché ({period})
            </h2>
          </div>
          <p className="text-xs text-dyvox-muted">
            Courbes générées uniquement à partir des observations horodatées de votre espace.
          </p>
        </div>

        {/* Sélecteur de séries */}
        <div className="flex flex-wrap items-center gap-2">
          {SERIES_META.map((item) => {
            const active = visibleSeries[item.key];
            const available = availabilityMap[item.key];
            const total = seriesTotals[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleSeries(item.key)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  active
                    ? "border-dyvox-yellow/45 bg-dyvox-darker/80 text-dyvox-text shadow-sm"
                    : "border-dyvox-border bg-transparent text-dyvox-muted opacity-70 hover:opacity-100"
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-transform duration-200"
                  style={{
                    backgroundColor: item.color,
                    transform: active ? "scale(1.1)" : "scale(0.9)",
                  }}
                />
                <span>{item.label}</span>
                {available ? (
                  <span className="font-mono text-[10px] text-dyvox-muted tabular-nums">
                    ({total})
                  </span>
                ) : (
                  <span className="text-[10px] text-dyvox-muted">(vide)</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Zone de tracé SVG ou état vide propre */}
      {!hasRenderableCurve ? (
        <div className="rounded-2xl border border-dashed border-dyvox-border bg-dyvox-darker/60 px-6 py-12 text-center space-y-3">
          <Activity className="w-8 h-8 text-dyvox-yellow mx-auto animate-float" />
          <h3 className="text-base font-bold text-dyvox-text">
            Aucun historique de courbe disponible pour cette sélection
          </h3>
          <p className="text-xs sm:text-sm text-dyvox-muted max-w-lg mx-auto leading-relaxed">
            {authenticated
              ? "Aucune variation n'a encore été enregistrée pour la série ou période choisie. Scannez vos sources surveillées pour alimenter les courbes de tendance réelles."
              : "Connectez-vous à votre espace pour suivre les courbes réelles issues de vos concurrents et sources surveillées."}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href={authenticated ? "/dashboard/sources" : "/auth/login"}
              className="inline-flex items-center gap-1.5 rounded-xl bg-dyvox-brand px-4 py-2 text-xs font-bold text-dyvox-ink hover:bg-[#EAB308] transition-colors"
            >
              {authenticated ? "Configurer / Scanner une source" : "Accéder à mon espace"}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-[36px_1fr] gap-2 items-stretch">
            <div className="flex flex-col justify-between py-2 text-[11px] font-mono text-dyvox-muted text-right pr-1 tabular-nums">
              <span>{maxY}</span>
              <span>{Math.round(maxY / 2)}</span>
              <span>0</span>
            </div>

            <div className="relative h-64 rounded-2xl border border-dyvox-border/80 bg-dyvox-darker/65 overflow-hidden">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="w-full h-full block"
                role="img"
                aria-label="Courbes d'évolution des actualités et signaux du marché"
              >
                <defs>
                  {plotPaths.map((curve) => (
                    <linearGradient
                      key={`grad-${curve.key}`}
                      id={`market-grad-${curve.key}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor={curve.color} stopOpacity="0.24" />
                      <stop offset="100%" stopColor={curve.color} stopOpacity="0.0" />
                    </linearGradient>
                  ))}
                </defs>

                {/* Lignes de repère discrètes */}
                {[16, 39, 61, 84].map((yPos) => (
                  <line
                    key={yPos}
                    x1="0"
                    y1={yPos}
                    x2="100"
                    y2={yPos}
                    stroke="currentColor"
                    strokeOpacity="0.1"
                    strokeDasharray="2 3"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}

                {/* Aires douces */}
                {plotPaths.map((curve) =>
                  curve.areaD ? (
                    <motion.path
                      key={`area-${curve.key}-${period}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.45 }}
                      d={curve.areaD}
                      fill={`url(#market-grad-${curve.key})`}
                    />
                  ) : null
                )}

                {/* Courbes fluides */}
                {plotPaths.map((curve) => (
                  <motion.path
                    key={`line-${curve.key}-${period}`}
                    initial={{ pathLength: 0, opacity: 0.2 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                    d={curve.d}
                    fill="none"
                    stroke={curve.color}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}

                {/* Curseur vertical fluide au survol */}
                {hoverIdx !== null && (
                  <line
                    x1={hoverX}
                    y1="8"
                    x2={hoverX}
                    y2="88"
                    stroke="#FACC15"
                    strokeOpacity="0.6"
                    strokeDasharray="2 2"
                    vectorEffect="non-scaling-stroke"
                  />
                )}
              </svg>

              {/* Marqueurs de points parfaitement circulaires */}
              {hoverIdx !== null &&
                plotPaths.map((curve) => {
                  const pt = curve.pts[hoverIdx];
                  if (!pt) return null;
                  return (
                    <span
                      key={`dot-${curve.key}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute z-[2] h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-white/20 dark:ring-black/40 transition-all duration-150 ease-out"
                      style={{
                        left: `${pt.x}%`,
                        top: `${pt.y}%`,
                        backgroundColor: curve.color,
                        boxShadow: `0 0 12px ${curve.color}`,
                      }}
                    />
                  );
                })}

              {/* Zones interactives de survol */}
              <div
                className="absolute inset-0 z-[3] flex items-stretch"
                onMouseLeave={() => setHoverIdx(null)}
              >
                {series.map((pt, idx) => (
                  <button
                    key={pt.dateIso}
                    type="button"
                    aria-label={`${pt.fullDate} : ${pt.totalSignals} signal(aux)`}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onFocus={() => setHoverIdx(idx)}
                    className="flex-1 min-w-0 bg-transparent border-0 p-0 focus:outline-none"
                  />
                ))}
              </div>

              {/* Info-bulle fluide au survol */}
              {hoveredPoint && (
                <div
                  className="pointer-events-none absolute top-3 z-10 glass-strong rounded-xl px-3.5 py-2.5 text-xs shadow-lg min-w-[172px] transition-[left] duration-150 ease-out"
                  style={{
                    left: `clamp(94px, ${hoverX}%, calc(100% - 94px))`,
                    transform: "translateX(-50%)",
                  }}
                >
                  <p className="font-bold text-dyvox-text mb-1.5">{hoveredPoint.fullDate}</p>
                  <div className="space-y-1 text-[11px]">
                    {plotPaths.map((curve) => (
                      <div key={curve.key} className="flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5 text-dyvox-muted">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: curve.color }}
                          />
                          {curve.label}
                        </span>
                        <strong className="font-mono text-dyvox-text tabular-nums">
                          {hoveredPoint[curve.key]}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Axe des dates */}
          <div className="flex justify-between pl-10 text-[10px] font-mono text-dyvox-muted">
            <span>{series[0]?.label}</span>
            {series.length > 2 && <span>{series[Math.floor(series.length / 2)]?.label}</span>}
            <span>{series[series.length - 1]?.label}</span>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
