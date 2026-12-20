"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Mail, Lock, Eye, EyeOff, Building2, Globe, Briefcase,
  AlertCircle, ArrowRight, CheckCircle2,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BrandLogo } from "@/components/ui/brand-logo";
import { GlassCard } from "@/components/ui/glass-card";
import { BRAND_NAME, BRAND_MARK_PATH, BRAND_COPYRIGHT } from "@/lib/config";
import {
  EMAIL_HELPER_TEXT,
  WEBSITE_HELPER_TEXT,
  evaluatePasswordStrength,
  httpsWebsiteSchema,
  professionalEmailSchema,
  signupSchema,
} from "@/lib/validation";

export default function SignupPage() {
  const [formData, setFormData] = useState({
    company_name: "",
    website_url: "",
    sector: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const strength = useMemo(
    () => evaluatePasswordStrength(formData.password),
    [formData.password]
  );

  const websiteCheck = useMemo(
    () => httpsWebsiteSchema.safeParse(formData.website_url),
    [formData.website_url]
  );

  const emailCheck = useMemo(
    () => professionalEmailSchema.safeParse(formData.email),
    [formData.email]
  );

  const formCheck = useMemo(
    () => signupSchema.safeParse(formData),
    [formData]
  );

  const fieldErrors = useMemo(() => {
    const errs: Record<string, string> = {};
    if (formCheck.success) return errs;
    for (const issue of formCheck.error.issues) {
      const key = String(issue.path[0] || "");
      if (key && !errs[key]) {
        errs[key] = issue.message;
      }
    }
    return errs;
  }, [formCheck]);

  const passwordsMatch =
    formData.confirm_password.length > 0 &&
    formData.password === formData.confirm_password;

  const strengthColorClass =
    strength.level === "fort"
      ? "bg-emerald-500"
      : strength.level === "moyen"
      ? "bg-violet-500"
      : "bg-red-500";

  const strengthTextClass =
    strength.level === "fort"
      ? "text-emerald-500"
      : strength.level === "moyen"
      ? "text-violet-500"
      : "text-red-500";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      company_name: true,
      website_url: true,
      email: true,
      password: true,
      confirm_password: true,
    });
    setErrorMessage("");
    setSuccessMessage("");

    if (!formCheck.success) {
      setErrorMessage(
        formCheck.error.issues[0]?.message ||
          "Veuillez corriger les erreurs avant de valider."
      );
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formCheck.data),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.success) {
        setErrorMessage(json.error || "Échec de l'inscription.");
        setIsLoading(false);
        return;
      }

      try {
        const normalizedEmail = formCheck.data.email.trim().toLowerCase();
        window.localStorage.setItem(
          `marketscope_onboarding_pending_${normalizedEmail}`,
          "1"
        );
        window.localStorage.setItem(
          "marketscope_onboarding_pending_latest",
          normalizedEmail
        );
      } catch {
        // Fallback si stockage navigateur indisponible
      }

      if (json.requires_email_confirmation) {
        setSuccessMessage(
          "Votre espace a été créé. Consultez votre messagerie professionnelle pour confirmer votre adresse avant de vous connecter."
        );
        setIsLoading(false);
        return;
      }

      if (json.requires_manual_login) {
        window.location.assign("/auth/login");
        return;
      }

      window.location.assign("/dashboard");
    } catch {
      setErrorMessage("Erreur inattendue lors de l'inscription.");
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
              href="/auth/login"
              className="text-xs sm:text-sm font-medium text-dyvox-muted hover:text-dyvox-text transition-colors"
            >
              Connexion
            </Link>
            <ThemeToggle showLabel className="hidden sm:inline-flex" />
            <ThemeToggle className="sm:hidden" />
          </div>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center bg-dyvox-glow px-4 py-10">
        <div className="w-full max-w-lg animate-fade-in">
          <div className="text-center mb-7">
            <img
              src={BRAND_MARK_PATH}
              alt={BRAND_NAME}
              className="h-14 w-14 mx-auto mb-4 drop-shadow-[0_4px_16px_#9565ff66]"
            />
            <h1 className="text-[28px] sm:text-[34px] leading-tight font-extrabold text-dyvox-text tracking-[-0.055em]">
              Créer votre espace
            </h1>
            <p className="text-sm text-dyvox-muted mt-1.5">
              Configurez votre espace de veille concurrentielle en une étape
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

          {successMessage && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-600 dark:text-emerald-400">{successMessage}</p>
            </div>
          )}

          <GlassCard strong className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Nom entreprise */}
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-company"
                  className="block text-xs font-semibold text-dyvox-text uppercase tracking-wider"
                >
                  Nom de l&apos;entreprise
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dyvox-muted pointer-events-none" />
                  <input
                    id="signup-company"
                    name="company_name"
                    type="text"
                    value={formData.company_name}
                    onChange={handleChange}
                    onBlur={() => handleBlur("company_name")}
                    className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark pl-10 pr-3.5 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                    placeholder="Ex. : Acme Solutions"
                    required
                  />
                </div>
                {touched.company_name && fieldErrors.company_name && (
                  <p className="text-xs font-medium text-dyvox-danger" role="alert">
                    {fieldErrors.company_name}
                  </p>
                )}
              </div>

              {/* Site web officiel */}
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-website"
                  className="block text-xs font-semibold text-dyvox-text uppercase tracking-wider"
                >
                  Site web officiel
                </label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dyvox-muted pointer-events-none" />
                  <input
                    id="signup-website"
                    name="website_url"
                    type="url"
                    value={formData.website_url}
                    onChange={handleChange}
                    onBlur={() => handleBlur("website_url")}
                    className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark pl-10 pr-3.5 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                    placeholder="https://www.votre-entreprise.com"
                    aria-describedby="signup-website-helper"
                    required
                  />
                </div>
                <p id="signup-website-helper" className="text-xs text-dyvox-muted leading-snug">
                  {WEBSITE_HELPER_TEXT}
                </p>
                {touched.website_url && !websiteCheck.success && (
                  <p className="text-xs font-medium text-dyvox-danger" role="alert">
                    {websiteCheck.error.issues[0]?.message}
                  </p>
                )}
              </div>

              {/* Secteur */}
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-sector"
                  className="block text-xs font-semibold text-dyvox-text uppercase tracking-wider"
                >
                  Secteur d&apos;activité
                  <span className="ml-1.5 text-dyvox-muted normal-case font-normal">(optionnel)</span>
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dyvox-muted pointer-events-none" />
                  <input
                    id="signup-sector"
                    name="sector"
                    type="text"
                    value={formData.sector}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark pl-10 pr-3.5 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                    placeholder="Logiciels B2B, Services, Industrie…"
                  />
                </div>
              </div>

              {/* Email professionnel */}
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-dyvox-text uppercase tracking-wider"
                >
                  Adresse e-mail professionnelle
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dyvox-muted pointer-events-none" />
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => handleBlur("email")}
                    className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark pl-10 pr-3.5 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                    placeholder="nom@votre-entreprise.com"
                    aria-describedby="signup-email-helper"
                    required
                  />
                </div>
                <p id="signup-email-helper" className="text-xs text-dyvox-muted leading-snug">
                  {EMAIL_HELPER_TEXT}
                </p>
                {touched.email && !emailCheck.success && (
                  <p className="text-xs font-medium text-dyvox-danger" role="alert">
                    {emailCheck.error.issues[0]?.message}
                  </p>
                )}
              </div>

              {/* Mot de passe + jauge de force + checklist */}
              <div className="space-y-2">
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-semibold text-dyvox-text uppercase tracking-wider"
                >
                  Mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dyvox-muted pointer-events-none" />
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={() => handleBlur("password")}
                    className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark pl-10 pr-10 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                    placeholder="Minimum 10 caractères"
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

                {/* Barre de force */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-dyvox-muted">Sécurité du mot de passe</span>
                    <span className={`font-semibold ${formData.password ? strengthTextClass : "text-dyvox-muted"}`}>
                      {formData.password ? strength.label : "Non renseigné"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-dyvox-border overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${strengthColorClass}`}
                      style={{ width: `${strength.percent}%` }}
                    />
                  </div>
                </div>

                {/* Checklist en temps réel */}
                <ul
                  aria-label="Exigences du mot de passe"
                  className="grid gap-1.5 sm:grid-cols-2 rounded-xl border border-dyvox-border bg-dyvox-dark/55 p-3 text-xs"
                >
                  {strength.checks.map((rule) => (
                    <li
                      key={rule.id}
                      className={`flex items-center gap-2 ${
                        rule.valid ? "text-emerald-600 dark:text-emerald-400" : "text-dyvox-muted"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-flex w-4 justify-center font-bold ${
                          rule.valid ? "text-emerald-500" : "text-dyvox-danger"
                        }`}
                      >
                        {rule.valid ? "✓" : "✗"}
                      </span>
                      <span>{rule.label}</span>
                    </li>
                  ))}
                </ul>

                {touched.password && fieldErrors.password && (
                  <p className="text-xs font-medium text-dyvox-danger" role="alert">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Confirmation du mot de passe */}
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-semibold text-dyvox-text uppercase tracking-wider"
                >
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dyvox-muted pointer-events-none" />
                  <input
                    id="signup-confirm-password"
                    name="confirm_password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    onBlur={() => handleBlur("confirm_password")}
                    className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark pl-10 pr-10 py-2.5 text-sm text-dyvox-text placeholder:text-dyvox-muted/60 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                    placeholder="Ressaisissez le mot de passe"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dyvox-muted hover:text-dyvox-text transition-colors"
                    aria-label={
                      showConfirmPassword
                        ? "Masquer la confirmation du mot de passe"
                        : "Afficher la confirmation du mot de passe"
                    }
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formData.confirm_password.length > 0 && !passwordsMatch && (
                  <p className="text-xs font-medium text-dyvox-danger" role="alert">
                    Les mots de passe ne correspondent pas.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="group w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm text-white bg-dyvox-brand hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-dyvox-glow mt-2 active:scale-[0.98]"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    Création en cours…
                  </>
                ) : (
                  <>
                    Créer l&apos;espace
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-dyvox-muted">
              Vous avez déjà un compte ?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-dyvox-yellow hover:underline"
              >
                Connectez-vous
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
