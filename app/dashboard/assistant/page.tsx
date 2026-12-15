"use client";

import { useState, useEffect, useCallback } from "react";
import { Send, Bot, Clock, Link as LinkIcon, AlertTriangle, AlertCircle } from "lucide-react";
import { useSupabase } from "@/lib/workspace";
import { safeExternalHref } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DashboardSkeleton } from "@/components/ui/page-loader";

const SUGGESTED_QUESTIONS = [
  "Quelles sont les principales nouveautés de mes concurrents cette semaine ?",
  "Quel concurrent a récemment modifié ses tarifs ?",
  "Compare les offres de mes concurrents.",
  "Quels sujets devrais-je examiner en priorité ?",
];

export default function AssistantPage() {
  const supabase = useSupabase();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [threads, setThreads] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    if (!supabase) return;
    const { getCurrentWorkspaceId } = await import("@/lib/workspace");
    const id = await getCurrentWorkspaceId();
    setWorkspaceId(id);
    if (!id) {
      setThreads([]);
      setMessages([]);
      setIsLoading(false);
      return;
    }
    const { data: threadsData } = await supabase
      .from("assistant_threads")
      .select("*")
      .eq("workspace_id", id)
      .order("updated_at", { ascending: false });
    setThreads(threadsData ?? []);
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load, supabase]);

  useEffect(() => {
    if (!supabase || !selectedThreadId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("assistant_messages")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("thread_id", selectedThreadId)
        .order("created_at", { ascending: true });
      if (!cancelled) setMessages(data ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [supabase, workspaceId, selectedThreadId]);

  const sendMessageText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || !supabase || !workspaceId) return;
    setErrorMessage("");
    setSending(true);

    try {
      let threadId = selectedThreadId;
      if (!threadId) {
        const { data: newThread, error: tErr } = await supabase
          .from("assistant_threads")
          .insert({
            workspace_id: workspaceId,
            user_id: (await supabase.auth.getUser()).data?.user?.id ?? null,
            title: trimmed.slice(0, 60),
          })
          .select("*")
          .single();
        if (tErr) throw tErr;
        threadId = newThread.id;
        setSelectedThreadId(threadId);
        setThreads((prev) => [newThread, ...prev]);
      }

      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          thread_id: threadId,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMessage(json.error || "Impossible d'obtenir une réponse de l'assistant.");
        return;
      }

      setInputValue("");
      const { data: updatedMessages } = await supabase
        .from("assistant_messages")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });
      setMessages(updatedMessages ?? []);
    } catch {
      setErrorMessage("Impossible d'envoyer le message pour le moment.");
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await sendMessageText(inputValue);
  };

  if (!supabase || isLoading) {
    return <DashboardSkeleton label="Chargement de l'assistant de veille…" cards={2} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-dyvox-yellow/10 border border-dyvox-yellow/25 flex items-center justify-center text-dyvox-yellow">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-dyvox-text tracking-tight">Assistant veille</h1>
            <p className="text-sm text-dyvox-muted">
              Interrogez votre espace de travail. Les réponses s&apos;appuient uniquement sur les informations collectées et citent leurs sources.
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setSelectedThreadId(null)}>
          <Clock className="w-4 h-4" />
          Nouveau fil
        </Button>
      </div>

      {errorMessage && (
        <div role="alert" className="flex items-center gap-2 p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!workspaceId && (
        <Card className="p-8 text-center">
          <CardTitle className="text-dyvox-text">Aucun workspace</CardTitle>
          <CardDescription className="mt-1">Veuillez vous connecter ou créer un compte.</CardDescription>
        </Card>
      )}

      {workspaceId && (
        <div className="glass-strong rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[560px]">
          <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-dyvox-border bg-dyvox-dark/40 flex flex-col">
            <CardHeader className="p-4 border-b border-dyvox-border">
              <CardTitle className="text-sm">Vos fils</CardTitle>
              <CardDescription className="text-xs">Historique des conversations</CardDescription>
            </CardHeader>
            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 max-h-60 md:max-h-none">
              {threads.length === 0 ? (
                <p className="text-xs text-dyvox-muted text-center px-3 py-6">
                  Aucun fil de discussion pour le moment.
                </p>
              ) : (
                threads.map((t) => {
                  const active = selectedThreadId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedThreadId(t.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${
                        active
                          ? "bg-dyvox-brand text-white font-semibold shadow-sm"
                          : "text-dyvox-text hover:bg-dyvox-panelHover"
                      }`}
                    >
                      <p className="truncate font-medium">{t.title || "Conversation"}</p>
                      <p className={`text-[11px] font-mono mt-0.5 ${active ? "text-white/75" : "text-dyvox-muted"}`}>
                        {t.updated_at ? new Date(t.updated_at).toLocaleDateString("fr-FR") : ""}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <main className="flex-1 flex flex-col min-w-0">
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                  <Bot className="w-9 h-9 text-dyvox-yellow" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-dyvox-text">
                      {selectedThreadId ? "Aucune conversation dans ce fil." : "Démarrez une nouvelle conversation"}
                    </p>
                    <p className="text-xs text-dyvox-muted max-w-sm">
                      Posez votre question ou cliquez sur une suggestion ci-dessous :
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 max-w-xl">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={sending}
                        onClick={() => sendMessageText(q)}
                        className="rounded-xl border border-dyvox-border bg-dyvox-dark/50 px-3 py-2 text-xs text-dyvox-text hover:border-dyvox-yellow/45 transition-colors text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col gap-1.5 ${
                      m.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                        m.role === "user"
                          ? "bg-dyvox-brand text-white font-medium"
                          : "bg-dyvox-dark border border-dyvox-border text-dyvox-text"
                      }`}
                    >
                      <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                      {m.role === "assistant" && m.insufficient_data && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-violet-600 dark:text-violet-400">
                          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="font-medium">
                            Données insuffisantes dans l&apos;espace pour une réponse complète.
                          </span>
                        </div>
                      )}
                      {m.role === "assistant" && m.cited_sources && m.cited_sources.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-dyvox-border">
                          <p className="font-mono text-[10px] font-bold uppercase text-dyvox-muted mb-1">
                            Sources citées
                          </p>
                          <ul className="space-y-1">
                            {(m.cited_sources as any[]).map((s: any, i) => {
                              const safeUrl = safeExternalHref(s?.url);
                              if (!safeUrl) return null;
                              return (
                                <li key={i}>
                                  <a
                                    href={safeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-dyvox-yellow hover:underline inline-flex items-center gap-1"
                                  >
                                    <LinkIcon className="w-3 h-3" /> {s.label}
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-dyvox-muted px-1">
                      {m.created_at
                        ? new Date(m.created_at).toLocaleString("fr-FR", { hour: "2-digit", minute: "2-digit" })
                        : ""}
                    </span>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSend} className="border-t border-dyvox-border p-4 bg-dyvox-dark/40">
              <div className="flex gap-2.5">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Posez une question sur vos concurrents..."
                  className="flex-1"
                  disabled={sending}
                />
                <Button type="submit" disabled={!inputValue.trim() || sending} className="px-4">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-dyvox-muted mt-2">
                L&apos;assistant ne répond qu&apos;à partir des informations collectées dans votre espace.
              </p>
            </form>
          </main>
        </div>
      )}
    </div>
  );
}
