"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import {
  BRAND_NAME,
  BRAND_COPYRIGHT,
  STUDIO_EXTERNAL_URL,
} from "@/lib/config";
import {
  COMMERCIAL_TIERS,
  SUPPORTED_CURRENCIES,
  calculateCustomQuoteEur,
  formatConvertedPrice,
  type CurrencyCode,
} from "@/lib/pricing";
import { professionalEmailSchema } from "@/lib/validation";
import { useLanguage, t, type Language } from "@/lib/language-provider";

type ActiveModal = "privacy" | "business" | null;

export function PublicFooter({
  language,
  setLanguage,
}: {
  language: Language;
  setLanguage: (lang: Language) => void;
}) {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");
  const [annualBilling, setAnnualBilling] = useState(false);

  const [quoteCompetitors, setQuoteCompetitors] = useState(12);
  const [quoteSources, setQuoteSources] = useState(40);
  const [quoteMembers, setQuoteMembers] = useState(5);
  const [quoteFrequency, setQuoteFrequency] = useState<"daily" | "twice_daily" | "hourly">("twice_daily");

  const [contactCompany, setContactCompany] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactProject, setContactProject] = useState("");
  const [contactError, setContactError] = useState("");
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal]);

  const customQuoteEur = useMemo(
    () =>
      calculateCustomQuoteEur({
        competitors: quoteCompetitors,
        sources: quoteSources,
        members: quoteMembers,
        frequency: quoteFrequency,
      }),
    [quoteCompetitors, quoteFrequency, quoteMembers, quoteSources]
  );

  const handleBusinessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactError("");

    if (contactCompany.trim().length < 2) {
      setContactError(t(language, "footer_contact_error_company"));
      return;
    }

    const emailCheck = professionalEmailSchema.safeParse(contactEmail);
    if (!emailCheck.success) {
      setContactError(
        emailCheck.error.issues[0]?.message ||
          t(language, "footer_contact_error_email")
      );
      return;
    }

    setContactSubmitted(true);
  };

  const handleCopyQuote = async () => {
    const freqLabel =
      quoteFrequency === "hourly"
        ? t(language, "pricing_freq_hourly")
        : quoteFrequency === "twice_daily"
        ? t(language, "pricing_freq_twice_daily")
        : t(language, "pricing_freq_daily");
    const summary = [
      `Demande de déploiement ${BRAND_NAME}`,
      `Entreprise : ${contactCompany}`,
      `Contact : ${contactEmail}`,
      `Périmètre : ${quoteCompetitors} concurrents, ${quoteSources} sources, ${quoteMembers} collaborateurs (${freqLabel})`,
      `Estimation mensuelle (${annualBilling ? "engagement annuel -20%" : "facturation mensuelle"}) :`,
      `- ${formatConvertedPrice(customQuoteEur, "EUR", annualBilling)}`,
      `- ${formatConvertedPrice(customQuoteEur, "USD", annualBilling)}`,
      `- ${formatConvertedPrice(customQuoteEur, "XOF", annualBilling)}`,
      `- ${formatConvertedPrice(customQuoteEur, "JPY", annualBilling)}`,
      contactProject ? `Objectifs : ${contactProject}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 2500);
    } catch {
      // ignore clipboard error in restricted environment
    }
  };

  const T = (key: string, ...args: any[]): string => {
    return t(language, key, ...args).replace(/{brand}/g, BRAND_NAME);
  };

  return (
    <>
      <footer className="glass-strong border-x-0 border-b-0 rounded-none py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <BrandLogo size="sm" />
              <p className="text-xs text-dyvox-muted leading-relaxed max-w-xs">
                {T("footer_platform_desc")}
              </p>
              <a
                href={STUDIO_EXTERNAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-dyvox-yellow hover:underline"
              >
                {T("developed_by")}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-dyvox-text">
                {T("footer_platform")}
              </p>
              <ul className="space-y-2 text-xs text-dyvox-muted">
                <li>
                  <Link href="/" className="hover:text-dyvox-text transition-colors">
                    {T("nav_home")}
                  </Link>
                </li>
                <li>
                  <Link href="/produits" className="hover:text-dyvox-text transition-colors">
                    {T("nav_products")}
                  </Link>
                </li>
                <li>
                  <Link href="/fonctionnalites" className="hover:text-dyvox-text transition-colors">
                    {T("nav_features")}
                  </Link>
                </li>
                <li>
                  <Link href="/tarifs" className="hover:text-dyvox-text transition-colors">
                    {T("nav_pricing")}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-dyvox-text">
                {T("footer_market_studio")}
              </p>
              <ul className="space-y-2 text-xs text-dyvox-muted">
                <li>
                  <Link href="/offres" className="hover:text-dyvox-text transition-colors">
                    {T("nav_offers")}
                  </Link>
                </li>
                <li>
                  <Link href="/actualites" className="hover:text-dyvox-text transition-colors">
                    {T("nav_news")}
                  </Link>
                </li>
                <li>
                  <Link href="/recrutement" className="hover:text-dyvox-text transition-colors">
                    {T("nav_careers")}
                  </Link>
                </li>
                <li>
                  <a
                    href={STUDIO_EXTERNAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-dyvox-yellow transition-colors"
                  >
                    {T("nav_company")}
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-dyvox-text">
                {T("footer_privacy_business")}
              </p>
              <ul className="space-y-2.5 text-xs text-dyvox-muted">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal("privacy")}
                    className="inline-flex items-center gap-1.5 text-left hover:text-dyvox-yellow transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-dyvox-yellow" />
                    {T("footer_privacy_modal_title")}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setContactSubmitted(false);
                      setContactError("");
                      setActiveModal("business");
                    }}
                    className="inline-flex items-center gap-1.5 text-left hover:text-dyvox-yellow transition-colors"
                  >
                    <BriefcaseBusiness className="w-3.5 h-3.5 text-dyvox-yellow" />
                    {T("footer_contact_title")}
                  </button>
                </li>
                <li>
                  <Link href="/auth/login" className="hover:text-dyvox-text transition-colors">
                    {T("nav_client_login")}
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-dyvox-text transition-colors">
                    {T("nav_dashboard")}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-dyvox-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="font-mono text-xs text-dyvox-muted text-center sm:text-left">
              {BRAND_COPYRIGHT.replace("{brand}", BRAND_NAME)}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-dyvox-muted">
              <button
                type="button"
                onClick={() => setActiveModal("privacy")}
                className="hover:text-dyvox-text transition-colors"
              >
                {T("footer_privacy_modal_title")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setContactSubmitted(false);
                  setContactError("");
                  setActiveModal("business");
                }}
                className="hover:text-dyvox-text transition-colors"
              >
                {T("footer_currency")}
              </button>
              <a
                href={STUDIO_EXTERNAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-dyvox-yellow hover:underline"
              >
                Codorah
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Modales interactives du pied de page */}
      <AnimatePresence>
        {activeModal === "privacy" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={T("footer_privacy_modal_title")}
              className="glass-strong rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/30 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-dyvox-text">
                      {T("footer_privacy_modal_title")}
                    </h2>
                    <p className="text-xs text-dyvox-muted">
                      {T("footer_privacy_modal_sub")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="p-2 rounded-xl border border-dyvox-border hover:bg-dyvox-panelHover text-dyvox-muted hover:text-dyvox-text transition-colors"
                  aria-label={T("footer_privacy_close")}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {[
                  {
                    title: T("footer_privacy_point_1_title"),
                    text: T("footer_privacy_point_1_text"),
                  },
                  {
                    title: T("footer_privacy_point_2_title"),
                    text: T("footer_privacy_point_2_text"),
                  },
                  {
                    title: T("footer_privacy_point_3_title"),
                    text: T("footer_privacy_point_3_text"),
                  },
                  {
                    title: T("footer_privacy_point_4_title"),
                    text: T("footer_privacy_point_4_text"),
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-dyvox-border bg-dyvox-darker/65 p-4 space-y-1.5"
                  >
                    <h3 className="text-sm font-bold text-dyvox-text">{item.title}</h3>
                    <p className="text-xs text-dyvox-muted leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dyvox-border">
                <a
                  href={STUDIO_EXTERNAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-dyvox-yellow hover:underline"
                >
                  {T("codorah_portal")}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 rounded-xl border border-dyvox-border text-xs font-semibold text-dyvox-text hover:bg-dyvox-panelHover transition-colors"
                  >
                    {T("footer_privacy_close")}
                  </button>
                  <Link
                    href="/auth/signup"
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 rounded-xl bg-dyvox-brand text-xs font-bold text-white hover:bg-violet-600 transition-colors"
                  >
                    {T("footer_privacy_create")}
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {activeModal === "business" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={T("footer_business_title")}
              className="glass-strong rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl border border-dyvox-yellow/30 bg-dyvox-yellow/10 text-dyvox-yellow flex items-center justify-center">
                    <BriefcaseBusiness className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-dyvox-text">
                      {T("footer_business_title")}
                    </h2>
                    <p className="text-xs text-dyvox-muted">
                      {T("footer_business_sub")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="p-2 rounded-xl border border-dyvox-border hover:bg-dyvox-panelHover text-dyvox-muted hover:text-dyvox-text transition-colors"
                  aria-label={T("footer_business_close")}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sélecteur de devise & périodicité */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dyvox-border bg-dyvox-darker/65 p-3.5">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Choix de devise">
                  {SUPPORTED_CURRENCIES.map((cur) => {
                    const active = currency === cur.code;
                    return (
                      <button
                        key={cur.code}
                        type="button"
                        onClick={() => setCurrency(cur.code)}
                        className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                          active ? "text-white" : "text-dyvox-muted hover:text-dyvox-text"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="footer-currency-pill"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-dyvox-brand shadow-sm -z-10"
                          />
                        )}
                        {cur.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex items-center rounded-xl border border-dyvox-border bg-dyvox-panel p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setAnnualBilling(false)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      !annualBilling ? "bg-dyvox-brand text-white font-semibold" : "text-dyvox-muted"
                    }`}
                  >
                    {T("footer_monthly")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnnualBilling(true)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      annualBilling ? "bg-dyvox-brand text-white font-semibold" : "text-dyvox-muted"
                    }`}
                  >
                    {T("footer_annual")}
                  </button>
                </div>
              </div>

              {/* Cartes tarifs rapides */}
              <div className="grid gap-4 md:grid-cols-3">
                {COMMERCIAL_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    className={`rounded-2xl border p-4 space-y-3 transition-all duration-200 ${
                      tier.recommended
                        ? "border-dyvox-yellow/45 bg-dyvox-yellow/10"
                        : "border-dyvox-border bg-dyvox-darker/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-dyvox-text">{tier.name}</h3>
                      {tier.recommended && (
                        <span className="rounded-full bg-dyvox-brand px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                          {T("pricing_recommended")}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold text-dyvox-text tabular-nums">
                        {formatConvertedPrice(tier.monthlyEur, currency, annualBilling)}
                        <span className="text-xs font-normal text-dyvox-muted"> / mois</span>
                      </p>
                      <p className="text-[11px] font-mono text-dyvox-muted mt-1">
                        {formatConvertedPrice(tier.monthlyEur, "EUR", annualBilling)} ·{" "}
                        {formatConvertedPrice(tier.monthlyEur, "USD", annualBilling)} ·{" "}
                        {formatConvertedPrice(tier.monthlyEur, "XOF", annualBilling)} ·{" "}
                        {formatConvertedPrice(tier.monthlyEur, "JPY", annualBilling)}
                      </p>
                    </div>
                    <p className="text-xs text-dyvox-muted">{tier.tagline}</p>
                    <div className="text-[11px] text-dyvox-text space-y-1 pt-2 border-t border-dyvox-border">
                    <p className="text-xs text-dyvox-muted">{tier.competitors}</p>
                    <p>{tier.sources}</p>
                    <p className="text-dyvox-yellow font-medium">{tier.frequency}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Simulateur de devis & prise de contact */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-dyvox-border bg-dyvox-darker/60 p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-dyvox-yellow" />
                    <h3 className="text-sm font-bold text-dyvox-text">
                      {T("footer_quote_title")}
                    </h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-dyvox-muted">{T("footer_quote_competitors")}</span>
                        <strong className="text-dyvox-text tabular-nums">{quoteCompetitors}</strong>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={50}
                        value={quoteCompetitors}
                        onChange={(e) => setQuoteCompetitors(Number(e.target.value))}
                        aria-label={T("footer_quote_competitors")}
                        className="w-full accent-violet-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-dyvox-muted">{T("footer_quote_sources")}</span>
                        <strong className="text-dyvox-text tabular-nums">{quoteSources}</strong>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={250}
                        step={5}
                        value={quoteSources}
                        onChange={(e) => setQuoteSources(Number(e.target.value))}
                        aria-label={T("footer_quote_sources")}
                        className="w-full accent-violet-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-dyvox-muted">{T("footer_quote_members")}</span>
                        <strong className="text-dyvox-text tabular-nums">{quoteMembers}</strong>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={30}
                        value={quoteMembers}
                        onChange={(e) => setQuoteMembers(Number(e.target.value))}
                        aria-label={T("footer_quote_members")}
                        className="w-full accent-violet-400"
                      />
                    </div>
                    <div>
                      <label htmlFor="footer-quote-freq" className="block text-dyvox-muted mb-1">
                        {T("footer_quote_freq")}
                      </label>
                      <select
                        id="footer-quote-freq"
                        value={quoteFrequency}
                        onChange={(e) =>
                          setQuoteFrequency(e.target.value as "daily" | "twice_daily" | "hourly")
                        }
                        className="w-full h-9 rounded-xl border border-dyvox-border bg-dyvox-dark px-3 text-xs text-dyvox-text focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50"
                      >
                        <option value="daily">{T("pricing_freq_daily")}</option>
                        <option value="twice_daily">{T("pricing_freq_twice_daily")}</option>
                        <option value="hourly">{T("pricing_freq_hourly")}</option>
                      </select>
                    </div>
                  </div>

                  <div className="rounded-xl border border-dyvox-yellow/35 bg-dyvox-yellow/10 p-3.5 space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-dyvox-yellow">
                      {T("footer_quote_estimate")}
                    </p>
                    <p className="text-xl font-extrabold text-dyvox-text tabular-nums">
                      {formatConvertedPrice(customQuoteEur, currency, annualBilling)} / mois
                    </p>
                    <p className="text-[11px] font-mono text-dyvox-muted">
                      {formatConvertedPrice(customQuoteEur, "EUR", annualBilling)} ·{" "}
                      {formatConvertedPrice(customQuoteEur, "USD", annualBilling)} ·{" "}
                      {formatConvertedPrice(customQuoteEur, "XOF", annualBilling)} ·{" "}
                      {formatConvertedPrice(customQuoteEur, "JPY", annualBilling)}
                    </p>
                  </div>
                </div>

                {/* Formulaire de contact business */}
                <form
                  onSubmit={handleBusinessSubmit}
                  className="rounded-2xl border border-dyvox-border bg-dyvox-darker/60 p-5 space-y-3.5"
                >
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-dyvox-yellow" />
                    <h3 className="text-sm font-bold text-dyvox-text">
                      {T("footer_contact_title")}
                    </h3>
                  </div>

                  {contactError && (
                    <p className="text-xs font-medium text-dyvox-danger" role="alert">
                      {contactError}
                    </p>
                  )}

                  {contactSubmitted ? (
                    <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-3">
                      <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                        <CheckCircle2 className="w-4 h-4" />
                        {T("footer_contact_quote_prepared", { company: contactCompany })}
                      </div>
                      <p className="text-xs text-dyvox-muted leading-relaxed">
                        {T("footer_contact_quote_est")} {""}
                        <strong className="text-dyvox-text">
                          {formatConvertedPrice(customQuoteEur, currency, annualBilling)} / mois
                        </strong>{" "}
                        ({quoteCompetitors} concurrents, {quoteSources} sources, {quoteMembers} {T(
                          "footer_contact_access"
                        )}).
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCopyQuote}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-dyvox-border bg-dyvox-panel px-3 py-2 text-xs font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
                        >
                          {copiedQuote ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-dyvox-yellow" />}
                          {copiedQuote ? T("footer_quote_copied") : T("footer_quote_copy")}
                        </button>
                        <Link
                          href="/auth/signup"
                          onClick={() => setActiveModal(null)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-dyvox-brand px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-600 transition-colors"
                        >
                          {T("footer_quote_open_space")}
                        </Link>
                        <a
                          href={STUDIO_EXTERNAL_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-dyvox-border px-3.5 py-2 text-xs font-semibold text-dyvox-text hover:border-dyvox-yellow/40 transition-colors"
                        >
                          {T("codorah_team")}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1">
                        <label htmlFor="footer-contact-company" className="block text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">
                          {T("footer_contact_company")}
                        </label>
                        <input
                          id="footer-contact-company"
                          type="text"
                          value={contactCompany}
                          onChange={(e) => setContactCompany(e.target.value)}
                          placeholder={T("footer_contact_company_placeholder")}
                          className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark px-3 py-2 text-xs text-dyvox-text focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="footer-contact-email" className="block text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">
                          {T("footer_contact_email")}
                        </label>
                        <input
                          id="footer-contact-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder={T("footer_contact_email_placeholder")}
                          className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark px-3 py-2 text-xs text-dyvox-text focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="footer-contact-project" className="block text-[11px] font-semibold uppercase tracking-wider text-dyvox-muted">
                          {T("footer_contact_project")}
                        </label>
                        <textarea
                          id="footer-contact-project"
                          rows={2}
                          value={contactProject}
                          onChange={(e) => setContactProject(e.target.value)}
                          placeholder={T("footer_contact_project_placeholder")}
                          className="w-full rounded-xl border border-dyvox-border bg-dyvox-dark px-3 py-2 text-xs text-dyvox-text focus:outline-none focus:ring-2 focus:ring-dyvox-yellow/50 focus:border-dyvox-yellow transition-all"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <a
                          href={STUDIO_EXTERNAL_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-dyvox-yellow hover:underline"
                        >
                          {T("codorah_website")}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="submit"
                          className="rounded-xl bg-dyvox-brand px-4 py-2 text-xs font-bold text-white hover:bg-violet-600 active:scale-[0.98] transition-all"
                        >
                          {T("footer_quote_prepare")}
                        </button>
                      </div>
                    </>
                  )}
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
