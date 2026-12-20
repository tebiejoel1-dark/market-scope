"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from "lucide-react";
import { z } from "zod";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BrandLogo } from "@/components/ui/brand-logo";
import { GlassCard } from "@/components/ui/glass-card";
import { BRAND_NAME, BRAND_MARK_PATH, BRAND_COPYRIGHT } from "@/lib/config";
import {
  EMAIL_HELPER_TEXT,
  professionalEmailSchema,
} from "@/lib/validation";

const loginClientSchema = z.object({
  email: professionalEmailSchema,
  password: z.string().min(1, "Le mot de passe est requis."),
});

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touchedEmail, setTouchedEmail] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const emailValidation = useMemo(
    () => professionalEmailSchema.safeParse(email),
    [email]
  );

  const formValidation = useMemo(
    () => loginClientSchema.safeParse({ email, password }),
    [email, password]
  );

  const emailError =
    touchedEmail && email.length > 0 && !emailValidation.success
      ? emailValidation.error.issues[0]?.message
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedEmail(true);
    setErrorMessage("");

    if (!formValidation.success) {
      setErrorMessage(
        formValidation.error.issues[0]?.message ||
          "Veuillez vérifier vos identifiants."
      );
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formValidation.data.email,
          password: formValidation.data.password,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setErrorMessage(json.error || "La connexion a échoué.");
        setIsLoading(false);
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const rawRedirect = params.get("redirectTo") || "";
      const safeTarget =
        rawRedirect.startsWith("/dashboard") && !rawRedirect.startsWith("//")
          ? rawRedirect
          : "/dashboard";

      window.location.assign(safeTarget);
    } catch {
      setErrorMessage("Erreur réseau lors de la connexion.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-dyvox-dark text-dyvox-text">
      <nav className="glass sticky top-0 z-30 border-x-0 border-t-0 rounded-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <Link href="/" className="shrink-0">
            <BrandLogo size="sm" compactMobile />
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/auth/signup"
              className="text-xs sm:text-sm font-medium text-dyvox-muted hover:text-dyvox-text transition-colors"
            >
              Créer un espace
            </Link>
            <ThemeToggle showLabel className="hidden sm:inline-flex" />
            <ThemeToggle className="sm:hidden" />
          </div>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center bg-dyvox-glow px-4 py-12">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <img
              src={BRAND_MARK_PATH}
              alt={BRAND_NAME}
              className="h-14 w-14 mx-auto mb-4 drop-shadow-[0_4px_16px_#9565ff66]"
            />
            <h1 className="text-[28px] sm:text-[34px] leading-tight font-extrabold text-dyvox-text tracking-[-0.055em]">
              Connexion à votre espace
            </h1>
            <p className="text-sm text-dyvox-muted mt-1.5">
              Accédez à votre tableau de bord de veille concurrentielle
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl border border-dyvox-danger/35 bg-dyvox-danger/10"
            >
              <AlertCircle className="w-4 h-4 text-dyvox-danger flex-shrink-0 mt-0.5" />
              <p className="text-sm text-dyvox-danger">{errorMessage}</p>
            </div>
          )}

          <GlassCard strong className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="space-y-2">
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-dyvox-text uppercase tracking-wider"
                >
                  Adresse e-mail professionnelle
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dyvox-muted pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouchedEmail(true)}
                    className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark pl-10 pr-3.5 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                    placeholder="nom@votre-entreprise.com"
                    aria-describedby="login-email-helper"
                    required
                  />
                </div>
                <p id="login-email-helper" className="text-xs text-dyvox-muted leading-snug">
                  {EMAIL_HELPER_TEXT}
                </p>
                {emailError && (
                  <p className="text-xs font-medium text-dyvox-danger" role="alert">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-dyvox-text uppercase tracking-wider"
                >
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dyvox-muted pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark pl-10 pr-10 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                    placeholder="••••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dyvox-muted hover:text-dyvox-text transition-colors"
                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-dyvox-muted hover:text-dyvox-text transition-colors">
                  <input
                    type="checkbox"
                    className="rounded border-dyvox-border bg-dyvox-dark text-dyvox-yellow focus:ring-dyvox-yellow w-3.5 h-3.5"
                  />
                  Se souvenir de moi
                </label>
                <span className="text-dyvox-muted">Connexion chiffrée</span>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="group w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm text-white bg-dyvox-brand hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-dyvox-glow active:scale-[0.98]"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    Connexion en cours…
                  </>
                ) : (
                  <>
                    Se connecter
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-dyvox-muted">
              Pas encore de compte ?{" "}
              <Link
                href="/auth/signup"
                className="font-semibold text-dyvox-yellow hover:underline"
              >
                Créez votre espace
              </Link>
            </p>
          </GlassCard>
        </div>
      </main>

      <footer className="glass border-x-0 border-b-0 rounded-none py-6 px-4">
        <p className="text-center text-xs font-mono text-dyvox-muted">
          {BRAND_COPYRIGHT}
        </p>
      </footer>
    </div>
  );
}
