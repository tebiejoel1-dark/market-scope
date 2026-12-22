"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Bell, Check, FileText, Link2, Scale } from "lucide-react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useLanguage, type Language } from "@/lib/language-provider";
import { MotionFadeIn } from "@/components/ui/motion-primitives";
import styles from "./journey.module.css";

// Illustration pédagogique de la page publique, indépendante des données du compte.
const photos = ["source", "comparaison", "alerte", "rapport"];
const icons = [Link2, Scale, Bell, FileText];
const story = {
  fr: {
    label: "Comment ça marche ?",
    title: "Un casque, deux boutiques.",
    intro: "Ama vend des casques audio à Lomé. Elle veut savoir combien deux concurrents vendent le même modèle et quand ils changent leurs prix.",
    example: "Exemple",
    steps: [
      {
        title: "Ajoutez les liens des concurrents",
        text: "Ama copie le lien de chaque fiche produit dans MarketScope. L’application lit les pages publiques et enregistre le prix affiché.",
        alt: "Ama consulte la fiche d’un casque violet sur l’écran de son ordinateur.",
        label: "Casque audio violet", value: "2 pages ajoutées",
      },
      {
        title: "Comparez les deux prix",
        text: "Dans le comparatif, Ama voit les deux offres côte à côte. La boutique A vend le casque 2 000 FCFA de moins que la boutique B.",
        alt: "Sur son ordinateur et sa tablette, Ama compare deux offres pour le même casque.",
        label: "Boutique A", value: "Boutique B",
      },
      {
        title: "Repérez une baisse de prix",
        text: "Au scan suivant, le prix a baissé chez A. Une alerte montre à Ama l’ancien prix, le nouveau et la page où vérifier la baisse.",
        alt: "Ama consulte l’alerte sur son téléphone dans sa boutique.",
        label: "Baisse de prix · Boutique A", value: "−20 %",
      },
      {
        title: "Décidez avec votre équipe",
        text: "Ama prépare un rapport avec les prix, les dates et les liens. Avec son collègue, elle peut décider de baisser son prix ou de proposer la livraison gratuite.",
        alt: "Ama et son collègue examinent le rapport de prix dans la boutique.",
        label: "Rapport sur le casque audio", value: "Prix, dates et sources",
      },
    ],
  },
  en: {
    label: "How it works",
    title: "One headset, two stores.",
    intro: "Ama sells headphones in Lomé. She wants to know how much two competitors charge for the same model and when their prices change.",
    example: "Example",
    steps: [
      {
        title: "Add your competitors’ links",
        text: "Ama pastes both product links into MarketScope. The app reads the public pages and records the listed prices.",
        alt: "Ama looks up a pair of purple headphones on her laptop.",
        label: "Purple headphones", value: "2 pages added",
      },
      {
        title: "Compare both prices",
        text: "Ama sees both offers side by side. Store A sells the same headphones for 2,000 FCFA less than Store B.",
        alt: "Ama compares the same headphones in two stores on a laptop and tablet.",
        label: "Store A", value: "Store B",
      },
      {
        title: "Spot a price drop",
        text: "On the next scan, Store A has lowered its price. An alert shows Ama both prices and links to the page where she can check the change.",
        alt: "Ama reads a price alert on her phone in the shop.",
        label: "Price drop · Store A", value: "−20%",
      },
      {
        title: "Decide with your team",
        text: "Ama prepares a report with prices, dates and links. She and her colleague can now decide whether to match the price or offer free delivery.",
        alt: "Ama and her colleague review the price report together in the shop.",
        label: "Headphone price report", value: "Prices, dates and sources",
      },
    ],
  },
};

function Scene({ index, language, active }: { index: number; language: Language; active: boolean }) {
  const copy = story[language];
  const step = copy.steps[index];
  const Icon = icons[index];
  const price = (amount: number) => amount.toLocaleString(language === "fr" ? "fr-FR" : "en-US") + " FCFA";
  return (
    <figure className={styles.scene} data-on={active} aria-hidden={!active}>
      <Image src={`/images/parcours/${photos[index]}.webp`} alt={step.alt}
        fill sizes="(max-width: 767px) 92vw, (max-width: 1280px) 50vw, 620px" />
      <span className={styles.badge}>{copy.example} <i /> 0{index + 1} / 04</span>
      <figcaption className={styles.overlay}>
        <span className={styles.icon}><Icon size={21} aria-hidden /></span>
        {index === 1 ? (
          <div className={styles.prices}>
            <div><small>{step.label}</small><strong>{price(25000)}</strong></div>
            <div><small>{step.value}</small><strong>{price(27000)}</strong></div>
          </div>
        ) : index === 2 ? (
          <>
            <div><small>{step.label}</small><strong><s>{price(25000).split(" ")[0]}</s> → {price(20000)}</strong></div>
            <b className={styles.drop}>{step.value}</b>
          </>
        ) : (
          <>
            <div><small>{step.label}</small><strong>{step.value}</strong></div>
            <Check className={styles.check} size={21} aria-hidden />
          </>
        )}
      </figcaption>
    </figure>
  );
}

export function Journey() {
  const { language } = useLanguage();
  const copy = story[language];
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start center", "end center"] });

  // Un même repère pour la molette, les ancres, les sauts rapides et la remontée.
  const syncStep = () => {
    const chapters = track.current?.querySelectorAll("article");
    if (!chapters?.length) return;
    const line = (window.innerHeight + 76) / 2;
    const next = Array.from(chapters).findIndex(el => el.getBoundingClientRect().bottom > line);
    setActive(next === -1 ? chapters.length - 1 : next);
  };
  useMotionValueEvent(scrollYProgress, "change", syncStep);
  useEffect(() => {
    syncStep();
    window.addEventListener("resize", syncStep);
    return () => window.removeEventListener("resize", syncStep);
  }, [language]);

  return (
    <section id="journey" className={styles.journey} aria-labelledby="journey-title">
      <MotionFadeIn className={styles.lead}>
        <div><span>{copy.label}</span><h2 id="journey-title">{copy.title}</h2></div>
        <p>{copy.intro}</p>
      </MotionFadeIn>
      <div className={styles.track} ref={track}>
        <div className={styles.pin}>
          <div className={styles.frame}>
            {photos.map((photo, i) => <Scene key={photo} index={i} active={active === i} language={language} />)}
            <div className={styles.controls}>
              {[active - 1, active + 1].map((target, i) => {
                const Icon = i ? ArrowDown : ArrowUp;
                return copy.steps[target] ? (
                  <a key={i} href={`#step-${target}`} aria-label={copy.steps[target].title}>
                    <Icon aria-hidden size={18} />
                  </a>
                ) : <span key={i}><Icon aria-hidden size={18} /></span>;
              })}
            </div>
          </div>
          <div className={styles.progress} aria-hidden>
            {photos.map((photo, i) => <i key={photo} data-reached={i <= active} />)}
          </div>
        </div>
        <div className={styles.chapters}>
          {copy.steps.map((step, index) => (
            <article key={index} id={`step-${index}`} data-current={active === index}>
              <a href={`#step-${index}`} aria-current={active === index ? "step" : undefined}>
                <span className={styles.number}>0{index + 1}</span>
                <h3>{step.title}</h3>
              </a>
              <p>{step.text}</p>
              <motion.div className={styles.mobile}
                initial={reduced ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .12 }}
                transition={{ duration: .56, ease: [.18,.8,.24,1] }}>
                <Scene index={index} active language={language} />
              </motion.div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
