"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown, ArrowRight, Bell, ChartNoAxesCombined, ChevronRight, Compass,
  FileText, Globe, Radar, ShieldCheck, Store, TrendingUp,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { MotionFadeIn, MotionStaggerItem } from "@/components/ui/motion-primitives";
import { SplashScreen } from "./SplashScreen";
import { SignalWaves } from "./signal-waves";
import { Journey } from "./journey";
import { useLanguage, t } from "@/lib/language-provider";
import styles from "./landing.module.css";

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
            <div className={styles.eyebrow}><Radar size={17} /> {language === "fr" ? "Veille des prix et des offres" : "Price and offer tracking"}</div>
            <h1><span>{T("home_hero_title")}</span>{" "}<span>{T("home_hero_highlight")}</span></h1>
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
