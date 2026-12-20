"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown, ArrowRight, Bell, ChartNoAxesCombined, ChevronRight, Compass,
  FileText, Globe, Radar, ShieldCheck, Store, TrendingUp,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { MotionFadeIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { SplashScreen } from "./SplashScreen";
import { SignalWaves } from "./signal-waves";
import { STUDIO_MEDIA } from "@/lib/config";
import { useLanguage, t } from "@/lib/language-provider";
import styles from "./landing.module.css";

const media = [STUDIO_MEDIA.analyticsDashboard, STUDIO_MEDIA.marketCharts, STUDIO_MEDIA.marketTrends, STUDIO_MEDIA.dataReporting];
const steps = {
  fr: [
    ["Choisissez vos sources", "Une page de tarifs, une boutique Chariow, une publication TikTok. Ajoutez les liens publics que vous souhaitez suivre."],
    ["Comparez les prix", "Retrouvez le montant, la devise et la fréquence de paiement de chaque offre lorsque la page les précise."],
    ["Repérez les écarts", "Une page change. Un prix baisse. L’alerte arrive avec sa source et sa date."],
    ["Partagez vos conclusions", "Retrouvez les observations utiles, interrogez l’assistant et préparez un rapport pour votre équipe."],
  ],
  en: [
    ["Choose your sources", "Add public links to pricing pages, Chariow stores and TikTok posts."],
    ["Compare prices", "See each offer’s price, currency and billing period whenever the source provides them."],
    ["Spot the changes", "A page changes. A price drops. Your alert includes a source and a date."],
    ["Share your findings", "Review key observations, ask the assistant and prepare a report for your team."],
  ],
};

function Journey() {
  const {language} = useLanguage();
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start center", "end center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.07, 1]);

  // Un seul point de lecture, même si plusieurs étapes sont visibles simultanément.
  useMotionValueEvent(scrollYProgress, "change", () => {
    const chapters = section.current?.querySelectorAll("article");
    if (!chapters?.length) return;
    const middle = window.innerHeight / 2;
    const index = Array.from(chapters).findIndex(el => el.getBoundingClientRect().bottom > middle);
    const current = index < 0 ? chapters.length - 1 : index;
    if (current !== active) setActive(current);
  });

  return (
    <section ref={section} id="journey" className={styles.journey}>
      <div className={styles.pin}>
        <div className={styles.eyebrow}><Radar size={17} /> {language === "fr" ? "Le parcours" : "How it works"}</div>
        <h2>{language === "fr" ? "Votre veille en quatre étapes." : "Your watch in four steps."}</h2>
        <div className={styles.frame}>
          <motion.div style={{ scale: reduced ? 1 : scale }} className="absolute inset-0">
            {media.map((src, i) =>
              <Image key={src} alt="" src={src} fill sizes="(min-width: 1200px) 580px, (min-width: 768px) 48vw, 92vw"
                className="object-cover" style={{ opacity: i === active ? 1 : 0 }} />
            )}
          </motion.div>
          <div className={styles.counter}>0{active + 1} <span>/ 04</span></div>
        </div>
      </div>
      <div className={styles.chapters}>
        {steps[language].map(([title, text], index) => (
          <article key={index} id={`step-${index}`} data-current={active === index}>
            <a href={`#step-${index}`}>
              <span>0{index + 1}</span><h3>{title}</h3>
            </a>
            <p>{text}</p>
            <div className={styles.mobileImage}>
              <Image src={media[index]} fill alt="" className="object-cover" sizes="(max-width: 767px) 90vw, 1px" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HomeLandingClient() {
  const {language} = useLanguage();
  const T = (key: string) => t(language, key);
  const reduced = useReducedMotion();
  const hero = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({ target: hero, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 108]);
  const opacity = useTransform(scrollYProgress, [0, .8], [1, .16]);
  return (
    <PublicShell>
      <SplashScreen />
      <div className={styles.landing}>
        <section className={styles.hero} ref={hero}>
          <motion.div className="absolute inset-0 pointer-events-none" style={reduced ? {} : { y, opacity }}>
            <SignalWaves />
          </motion.div>
          <div className={styles.intro}>
            <div className={styles.eyebrow}><Radar size={17} /> {language === "fr" ? "Veille concurrentielle" : "Competitive intelligence"}</div>
            <h1>{T("home_hero_title")}<br /><span>{T("home_hero_highlight")}</span></h1>
            <p>{T("home_hero_sub")}</p>
            <div className={styles.actions}>
              <Link href="/auth/signup" className={styles.primary}>{T("home_cta_create_space")} <ArrowRight size={17} /></Link>
              <a href="#journey">{T("home_cta_discover")} <ArrowDown size={16} /></a>
            </div>
          </div>
          <div className={styles.channels}>
            <span><Globe size={21} /> {language === "fr" ? "Sites web" : "Websites"}</span>
            <span>
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14 2h3a5 5 0 0 0 5 5v4a9 9 0 0 1-5-1.5V16a7 7 0 1 1-7-7v4a3 3 0 1 0 3 3V2Z" />
              </svg>
              TikTok
            </span>
            <span><Store size={21} /> Chariow</span>
          </div>
        </section>

        <Journey />

        <section className={styles.benefits} id="features">
          <MotionFadeIn>
            <div className={styles.eyebrow}><ChartNoAxesCombined size={17} />{T("nav_features")}</div>
            <h2>{T("home_capabilities_sub")}</h2>
            <p>{T("home_capabilities_desc")}</p>
          </MotionFadeIn>
          <div className={styles.grid}>
            {[Globe, Compass, Bell, TrendingUp, FileText, ShieldCheck].map((Icon, i) =>
              <MotionStaggerItem key={i} index={i % 3}>
                <Icon size={24} />
                <h3>{T(`home_feature_title_${i + 1}`)}</h3>
                <p>{T(`home_feature_desc_${i + 1}`)}</p>
              </MotionStaggerItem>
            )}
          </div>
          <div className={styles.links}>
            <Link href="/fonctionnalites">{T("home_features_all")} <ChevronRight size={17} /></Link>
            <Link href="/actualites">{T("home_market_news")} <ChevronRight size={17} /></Link>
          </div>
        </section>

        <MotionFadeIn className={styles.closing}>
          <h2>{T("home_cta_title")}</h2>
          <p>{T("home_cta_sub")}</p>
          <div className={styles.actions}>
            <Link href="/auth/signup" className={styles.primary}>{T("home_cta_create_space")} <ArrowRight size={17} /></Link>
            <Link href="/tarifs">{T("home_cta_pricing")}</Link>
          </div>
        </MotionFadeIn>
      </div>
    </PublicShell>
  );
}
