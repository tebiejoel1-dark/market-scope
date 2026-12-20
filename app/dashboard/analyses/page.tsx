"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Brain,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { useSupabase } from "@/lib/workspace";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/page-loader";

const feedbackLabels: Record<string, string> = {
  pertinente: "Pertinente",
  incorrecte: "Incorrecte",
  insuffisante: "Insuffisante",
};

export default function AnalysesPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!supabase) return;
    (async () => {
      const { getCurrentWorkspaceId } = await import("@/lib/workspace");
      const id = await getCurrentWorkspaceId();
      setWorkspaceId(id);
      if (!id) {
        setAnalyses([]);
        setIsLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("ai_analyses")
        .select("*, change_events(title, competitor_id, summary, detected_at, importance)")
        .eq("workspace_id", id)
        .order("created_at", { ascending: false });
      if (!error) {
        const list = data ?? [];
        setAnalyses(list);
        const notes: Record<string, string> = {};
        list.forEach((a: any) => {
          notes[a.id] = a.feedback_note ?? "";
        });
        setNoteDrafts(notes);
      }
      setIsLoading(false);
    })();
  }, [supabase]);

  const sendFeedback = async (id: string, feedback: string, note?: string) => {
    if (!supabase) return;
    setSaving((prev) => new Set([...prev, id]));
    const payload: Record<string, any> = { user_feedback: feedback };
    if (note !== undefined) payload.feedback_note = note.trim() || null;

    const { error } = await supabase
      .from("ai_analyses")
      .update(payload)
      .eq("id", id);
    if (!error) {
      setAnalyses((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                user_feedback: feedback,
                feedback_note: note !== undefined ? note.trim() || null : a.feedback_note,
              }
            : a
        )
      );
    }
    setSaving((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement des analyses IA…" cards={3} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 shrink-0 rounded-xl bg-dyvox-purple/10 border border-dyvox-purple/25 flex items-center justify-center text-dyvox-purple">
          <Brain className="w-4 h-4" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Analyses IA</h1>
          <p className="text-sm text-dyvox-muted">
            Retrouvez les faits, leurs sources et les pistes d’action pour chaque changement.
          </p>
        </div>
      </div>

      {!workspaceId && (
        <Card className="p-8 text-center">
          <CardTitle className="text-dyvox-text">Aucun espace de veille</CardTitle>
          <CardDescription className="mt-1">Veuillez vous connecter ou créer un compte.</CardDescription>
        </Card>
      )}

      {workspaceId && (
        <div>
          {analyses.length === 0 ? (
            <Card className="p-12 text-center">
              <FileText className="w-10 h-10 mx-auto mb-4 text-dyvox-muted" />
              <h3 className="text-lg font-bold text-dyvox-text">Aucune analyse</h3>
              <p className="text-sm text-dyvox-muted mt-1">
                Aucune analyse IA n&apos;a encore été générée. Scannez une source web pour démarrer.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {analyses.map((a) => (
                <Card key={a.id} className="min-w-0 [overflow-wrap:anywhere] hover:border-dyvox-yellow/40 transition-colors flex flex-col">
                  <CardContent className="p-6 flex-1 flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-bold text-dyvox-text leading-snug">
                        {a.change_events?.title || "Analyse"}
                      </h3>
                      <Badge variant="outline" className="text-dyvox-yellow border-dyvox-yellow/35 bg-dyvox-yellow/10 flex-shrink-0">
                        {a.change_events?.importance || "moyenne"}
                      </Badge>
                    </div>
                    {a.change_events?.summary && (
                      <p className="text-xs text-dyvox-muted leading-relaxed">
                        {a.change_events.summary}
                      </p>
                    )}

                    {a.observed_facts && a.observed_facts.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="font-mono text-[11px] font-bold text-dyvox-yellow uppercase tracking-wider">Faits observés</h4>
                        <ul className="space-y-1 text-xs text-dyvox-text">
                          {a.observed_facts.map((f: string, i: number) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-dyvox-yellow">•</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {a.interpretations && a.interpretations.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Interprétations</h4>
                        <ul className="space-y-1 text-xs text-dyvox-text">
                          {a.interpretations.map((f: string, i: number) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-blue-600 dark:text-blue-400">•</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {a.hypotheses && a.hypotheses.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="font-mono text-[11px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider">Hypothèses</h4>
                        <ul className="space-y-1 text-xs text-dyvox-text">
                          {a.hypotheses.map((h: string, i: number) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-violet-600 dark:text-violet-400">•</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {a.recommendations && a.recommendations.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Recommandations</h4>
                        <ul className="space-y-1 text-xs text-dyvox-text">
                          {a.recommendations.map((f: string, i: number) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-emerald-600 dark:text-emerald-400">•</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {a.target_segments && a.target_segments.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="font-mono text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">Segments cibles</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {a.target_segments.map((s: string, i: number) => (
                            <span key={i} className="text-[11px] border border-dyvox-border px-2.5 py-0.5 rounded-full bg-dyvox-dark text-dyvox-muted">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {a.source_urls && a.source_urls.length > 0 && (
                      <div className="space-y-1 pt-2 border-t border-dyvox-border/60">
                        <h4 className="font-mono text-[10px] font-bold text-dyvox-muted uppercase tracking-wider">Sources vérifiables</h4>
                        <div className="flex flex-col gap-1">
                          {a.source_urls.map((url: string, idx: number) => (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-mono text-dyvox-yellow hover:underline truncate"
                            >
                              <ExternalLink className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{url}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-auto pt-3 border-t border-dyvox-border space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-dyvox-muted">
                          {a.user_feedback ? `Retour : ${feedbackLabels[a.user_feedback] || a.user_feedback}` : "Évaluer l'analyse"}
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            variant={a.user_feedback === "pertinente" ? "outline" : "ghost"}
                            size="sm"
                            className={`p-1.5 h-8 ${a.user_feedback === "pertinente" ? "border-emerald-500/50 bg-emerald-500/15" : ""}`}
                            disabled={saving.has(a.id)}
                            onClick={() => sendFeedback(a.id, "pertinente", noteDrafts[a.id])}
                            title="Pertinente"
                          >
                            <ThumbsUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          </Button>
                          <Button
                            variant={a.user_feedback === "insuffisante" ? "outline" : "ghost"}
                            size="sm"
                            className={`p-1.5 h-8 ${a.user_feedback === "insuffisante" ? "border-violet-500/50 bg-violet-500/15" : ""}`}
                            disabled={saving.has(a.id)}
                            onClick={() => sendFeedback(a.id, "insuffisante", noteDrafts[a.id])}
                            title="Insuffisante"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                          </Button>
                          <Button
                            variant={a.user_feedback === "incorrecte" ? "outline" : "ghost"}
                            size="sm"
                            className={`p-1.5 h-8 ${a.user_feedback === "incorrecte" ? "border-red-500/50 bg-red-500/15" : ""}`}
                            disabled={saving.has(a.id)}
                            onClick={() => sendFeedback(a.id, "incorrecte", noteDrafts[a.id])}
                            title="Incorrecte"
                          >
                            <ThumbsDown className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                          </Button>
                        </div>
                      </div>
                      <Input
                        value={noteDrafts[a.id] ?? ""}
                        onChange={(e) => setNoteDrafts((p) => ({ ...p, [a.id]: e.target.value }))}
                        placeholder="Précision sur la pertinence (optionnel)…"
                        className="h-8 text-xs"
                        onBlur={() => {
                          if (a.user_feedback && noteDrafts[a.id] !== (a.feedback_note ?? "")) {
                            sendFeedback(a.id, a.user_feedback, noteDrafts[a.id]);
                          }
                        }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
