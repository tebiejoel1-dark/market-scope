"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Server, Layers, Compass, ArrowDown, CheckCircle2, Sparkles } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

type StageConfig = {
  id: number;
  code: string;
  tag: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  leftTitle: string;
  leftItems: string[];
  rightTitle: string;
  rightItems: string[];
  bottomSummary: string;
};

const STAGES: StageConfig[] = [
  {
    id: 1,
    code: "01",
    tag: "Étape 01 · Cartographie du marché",
    title: "Découverte du marché",
    subtitle: "Structuration de votre périmètre concurrentiel et mise en orbite des sources clés.",
    icon: <Globe className="w-3.5 h-3.5" />,
    leftTitle: "Sources surveillées",
    leftItems: [
      "Pages tarifs, formules et conditions commerciales",
      "Fiches produits, nouveautés et communications",
      "Annonces publiques et pages carrières stratégiques",
    ],
    rightTitle: "Capteurs & Périmètre",
    rightItems: [
      "Segmentation par marché, pays et priorité",
      "Qualification continue de chaque page suivie",
      "Identification des concurrents directs et émergents",
    ],
    bottomSummary: "Chaque source publique devient un capteur structuré autour de votre marché.",
  },
  {
    id: 2,
    code: "02",
    tag: "Étape 02 · Collecte & Analyse",
    title: "Traitement & Analyse",
    subtitle: "Capture différentielle, extraction structurée des tarifs et modélisation analytique.",
    icon: <Server className="w-3.5 h-3.5" />,
    leftTitle: "Infrastructure & Flux",
    leftItems: [
      "Captures horodatées et empreintes de contenu",
      "Comparaison exacte avant / après sans bruit HTML",
      "Extraction des prix, devises et périodes de facturation",
    ],
    rightTitle: "Moteur analytique",
    rightItems: [
      "Classement par catégorie (prix, offre, produit, page)",
      "Distinction nette entre faits observés et hypothèses",
      "Signalement explicite des données incertaines",
    ],
    bottomSummary: "Les signaux bruts sont vérifiés, dédupliqués et transformés en analyses sourcées.",
  },
  {
    id: 3,
    code: "03",
    tag: "Étape 03 · Insights & Filtrage",
    title: "Génération d'Insights",
    subtitle: "Matrice stratégique et filtrage rigoureux pour isoler uniquement ce qui compte.",
    icon: <Layers className="w-3.5 h-3.5" />,
    leftTitle: "Matrice stratégique",
    leftItems: [
      "Forces et écarts de positionnement observés",
      "Faiblesses commerciales ou limites d'offres",
      "Opportunités de marché et menaces tarifaires",
    ],
    rightTitle: "Priorisation sélective",
    rightItems: [
      "Filtrage du bruit technique sans portée commerciale",
      "Notation de criticité : Faible, Moyenne, Élevée, Critique",
      "Recommandations reliées à leurs sources exactes",
    ],
    bottomSummary: "Seules les évolutions à réel enjeu décisionnel remontent en priorité.",
  },
  {
    id: 4,
    code: "04",
    tag: "Étape 04 · Déploiement & Pilotage",
    title: "Mise en œuvre & Suivi",
    subtitle: "Pilotage opérationnel continu, alertes ciblées et rapports prêts à partager.",
    icon: <Compass className="w-3.5 h-3.5" />,
    leftTitle: "Actions opérationnelles",
    leftItems: [
      "Comparatifs multi-concurrents en un coup d'œil",
      "Assistant conversationnel basé sur vos données vérifiées",
      "Rapports périodiques hebdomadaires et mensuels",
    ],
    rightTitle: "Indicateurs de suivi",
    rightItems: [
      "Couverture des sources actives et erreurs de collecte",
      "Taux de traitement des alertes et évolutions lues",
      "Historique complet pour mesurer l'impact dans le temps",
    ],
    bottomSummary: "Un pilotage continu qui transforme chaque observation en avantage concret.",
  },
] as StageConfig[];

function createGlobeGridTexture(THREE: typeof import("three"), isDark: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = isDark ? "#0D0F14" : "#181C24";
  ctx.fillRect(0, 0, 1024, 512);

  // Dégradé subtil pôle à pôle
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "rgba(255,255,255,0.05)");
  grad.addColorStop(0.5, "rgba(255,255,255,0.0)");
  grad.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Grille technique fine (méridiens & parallèles)
  ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Zones continentales architecturales sobres (graphite & ardoise métallisée)
  const regions = [
    [[145, 118], [285, 98], [315, 178], [238, 226], [176, 208]],
    [[245, 255], [320, 275], [305, 405], [250, 390], [225, 310]],
    [[470, 95], [610, 85], [645, 165], [530, 195], [465, 155]],
    [[485, 205], [585, 210], [605, 345], [530, 385], [470, 290]],
    [[635, 105], [840, 115], [875, 235], [750, 265], [645, 215]],
    [[780, 310], [875, 320], [885, 395], [790, 390]],
  ];

  regions.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = "rgba(148, 163, 184, 0.24)";
    ctx.fill();
    ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  // Ligne équatoriale de référence Codorah
  ctx.strokeStyle = "rgba(250, 204, 21, 0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(1024, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createTerminalScreenTexture(THREE: typeof import("three")) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#09090B";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 496, 304);

  // Lignes de grille subtiles
  ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
  ctx.lineWidth = 1;
  for (let y = 72; y < 280; y += 50) {
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(484, y);
    ctx.stroke();
  }

  // Barres sobres
  const bars = [52, 78, 68, 108, 134, 168];
  bars.forEach((h, i) => {
    ctx.fillStyle = i >= 4 ? "#7C3AED" : "rgba(148, 163, 184, 0.42)";
    ctx.fillRect(42 + i * 72, 272 - h, 38, h);
  });

  // Courbe de tendance or
  ctx.strokeStyle = "#7C3AED";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 232);
  ctx.lineTo(132, 205);
  ctx.lineTo(222, 212);
  ctx.lineTo(314, 154);
  ctx.lineTo(462, 102);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildPrecisionGear(
  THREE: typeof import("three"),
  radius: number,
  teeth: number,
  metalMat: import("three").Material,
  violetMat: import("three").Material
) {
  const group = new THREE.Group();

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.78, radius * 0.14, 14, 36),
    metalMat
  );
  group.add(rim);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.34, radius * 0.34, 0.14, 24),
    violetMat
  );
  hub.rotation.x = Math.PI / 2;
  group.add(hub);

  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 1.45, radius * 0.1, 0.08),
      metalMat
    );
    spoke.rotation.z = (i * Math.PI) / 4;
    group.add(spoke);
  }

  const toothGeo = new THREE.BoxGeometry(radius * 0.2, radius * 0.16, 0.11);
  for (let i = 0; i < teeth; i++) {
    const angle = (i / teeth) * Math.PI * 2;
    const tooth = new THREE.Mesh(toothGeo, metalMat);
    tooth.position.set(Math.cos(angle) * (radius * 0.98), Math.sin(angle) * (radius * 0.98), 0);
    tooth.rotation.z = angle;
    group.add(tooth);
  }

  return group;
}

export default function MarketScope3DExperience() {
  const { theme, mounted } = useTheme();
  const isDark = !mounted || theme === "dark";

  const containerRef = useRef<HTMLDivElement>(null);
  const stageWrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressPctRef = useRef<HTMLSpanElement>(null);
  const scrollTriggerRef = useRef<{ start: number; end: number } | null>(null);
  const themeSyncRef = useRef<((dark: boolean) => void) | null>(null);

  const [activeStage, setActiveStage] = useState(0);
  const activeStageRef = useRef(0);
  const [webglFailed, setWebglFailed] = useState(false);

  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useEffect(() => {
    themeSyncRef.current?.(isDark);
  }, [isDark]);

  const jumpToStage = (stageIndex: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const targetProgress = (stageIndex + 0.45) / 4;
    const targetScrollY = st.start + (st.end - st.start) * targetProgress;
    window.scrollTo({ top: targetScrollY, behavior: "smooth" });
  };

  useEffect(() => {
    let alive = true;
    let rafId = 0;
    let renderer: import("three").WebGLRenderer | null = null;
    let ctxGsap: { revert: () => void } | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let visibilityObserver: IntersectionObserver | null = null;
    let sceneRef: import("three").Scene | null = null;
    let onMouseMoveFn: ((e: MouseEvent) => void) | null = null;
    let isInViewport = true;

    async function init() {
      if (!canvasRef.current || !containerRef.current || !stageWrapperRef.current) return;

      try {
        const THREE = await import("three");
        const { gsap } = await import("gsap");
        const { ScrollTrigger } = await import("gsap/ScrollTrigger");
        gsap.registerPlugin(ScrollTrigger);

        if (!alive || !canvasRef.current || !containerRef.current || !stageWrapperRef.current) return;

        const W = stageWrapperRef.current.clientWidth || 720;
        const H = stageWrapperRef.current.clientHeight || 480;

        renderer = new THREE.WebGLRenderer({
          canvas: canvasRef.current,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setSize(W, H, false);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;

        const scene = new THREE.Scene();
        sceneRef = scene;
        const aspect = W / Math.max(H, 1);
        const camera = new THREE.PerspectiveCamera(44, aspect, 0.1, 100);
        let baseCameraZ = aspect < 1.15 ? 9.2 : aspect < 1.45 ? 7.7 : 6.7;
        camera.position.set(0, 0.25, baseCameraZ);

        /* ── Éclairage studio directionnel PBR ── */
        const hemi = new THREE.HemisphereLight(0xf8fafc, 0x09090b, 0.9);
        const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.8);
        keyLight.position.set(5, 7, 5);
        const rimViolet = new THREE.DirectionalLight(0x7C3AED, 1.15);
        rimViolet.position.set(-5, 3, -4);
        const fillCool = new THREE.PointLight(0x94a3b8, 1.35, 24);
        fillCool.position.set(-4, -2, 5);
        scene.add(hemi, keyLight, rimViolet, fillCool);

        /* ── Matériaux PBR réutilisables (sobriété Codorah) ── */
        const brushedDarkMetal = new THREE.MeshStandardMaterial({
          color: 0x181a20,
          metalness: 0.86,
          roughness: 0.28,
        });
        const brushedTitanium = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.88,
          roughness: 0.22,
        });
        const satinGraphite = new THREE.MeshStandardMaterial({
          color: 0x272a34,
          metalness: 0.72,
          roughness: 0.34,
        });
        const signatureViolet = new THREE.MeshStandardMaterial({
          color: 0x7C3AED,
          metalness: 0.78,
          roughness: 0.2,
          emissive: 0xA78BFA,
          emissiveIntensity: 0.18,
        });
        const smokedGlass = new THREE.MeshPhysicalMaterial({
          color: 0x1e293b,
          metalness: 0.08,
          roughness: 0.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          transparent: true,
          opacity: 0.38,
        });
        const brightGlass = new THREE.MeshPhysicalMaterial({
          color: 0xe2e8f0,
          metalness: 0.05,
          roughness: 0.08,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.22,
        });

        /* ── Socle architectural de scène discret ── */
        const baseRing = new THREE.Mesh(
          new THREE.RingGeometry(2.55, 2.58, 72),
          new THREE.MeshBasicMaterial({
            color: 0x7C3AED,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide,
          })
        );
        baseRing.rotation.x = Math.PI / 2;
        baseRing.position.y = -1.55;
        scene.add(baseRing);

        /* ════════════════════════════════════════════════════════════════
           ÉTAPE 1 — DÉCOUVERTE DU MARCHÉ
           Globe de veille structuré, anneaux précis & capteurs de sources
        ════════════════════════════════════════════════════════════════ */
        const stage1 = new THREE.Group();
        const globeTex = createGlobeGridTexture(THREE, isDarkRef.current);
        const globeMat = new THREE.MeshStandardMaterial({
          map: globeTex,
          metalness: 0.35,
          roughness: 0.45,
        });
        const globe = new THREE.Mesh(new THREE.SphereGeometry(1.12, 36, 26), globeMat);
        const globeGlassShell = new THREE.Mesh(
          new THREE.SphereGeometry(1.19, 32, 24),
          brightGlass
        );
        const globeLatitudeCage = new THREE.Mesh(
          new THREE.SphereGeometry(1.22, 18, 12),
          new THREE.MeshBasicMaterial({
            color: 0x94a3b8,
            wireframe: true,
            transparent: true,
            opacity: 0.12,
          })
        );
        stage1.add(globe, globeGlassShell, globeLatitudeCage);

        // Anneau orbital de précision (titane + liseré violet Codorah)
        const orbitalGroup = new THREE.Group();
        const mainOrbit = new THREE.Mesh(
          new THREE.TorusGeometry(1.75, 0.024, 14, 96),
          brushedTitanium
        );
        const violetOrbit = new THREE.Mesh(
          new THREE.TorusGeometry(1.83, 0.012, 12, 96),
          signatureViolet
        );
        const secondaryOrbit = new THREE.Mesh(
          new THREE.TorusGeometry(2.22, 0.018, 12, 96),
          satinGraphite
        );
        mainOrbit.rotation.set(1.15, 0.25, 0.2);
        violetOrbit.rotation.set(1.15, 0.25, 0.2);
        secondaryOrbit.rotation.set(0.65, -0.4, -0.35);
        orbitalGroup.add(mainOrbit, violetOrbit, secondaryOrbit);

        // 6 capteurs de sources (balises facettées métal & or)
        const sourceSensors: import("three").Mesh[] = [];
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const isGold = i % 2 === 0;
          const r = i % 2 === 0 ? 1.75 : 2.22;
          const targetOrbit = i % 2 === 0 ? mainOrbit : secondaryOrbit;
          const sensor = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.095, 0),
            isGold ? signatureViolet : brushedTitanium
          );
          sensor.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
          targetOrbit.add(sensor);
          sourceSensors.push(sensor);
        }

        // Deux tablettes/dossiers en verre fumé et cadre métal en orbite latérale
        const dossierLeft = new THREE.Group();
        dossierLeft.position.set(-2.25, -0.15, 0.35);
        dossierLeft.rotation.y = 0.42;
        const dossierGlass = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.12, 0.05), smokedGlass);
        const dossierFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.15, 0.03), brushedDarkMetal);
        dossierFrame.position.z = -0.025;
        const dossierBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.07), signatureViolet);
        dossierBar.position.set(0, 0.36, 0.02);
        dossierLeft.add(dossierGlass, dossierFrame, dossierBar);

        stage1.add(orbitalGroup, dossierLeft);
        scene.add(stage1);

        themeSyncRef.current = (dark: boolean) => {
          globeMat.map?.dispose();
          globeMat.map = createGlobeGridTexture(THREE, dark);
          globeMat.needsUpdate = true;
        };

        /* ════════════════════════════════════════════════════════════════
           ÉTAPE 2 — TRAITEMENT & ANALYSE
           Infrastructure serveurs, conduits de données & moteur analytique
        ════════════════════════════════════════════════════════════════ */
        const stage2 = new THREE.Group();

        // Infrastructure serveurs (3 baies anodisées + façades vitrées + voyants or)
        const serverRackGroup = new THREE.Group();
        serverRackGroup.position.set(-2.15, -0.05, 0);
        serverRackGroup.rotation.y = 0.38;
        [-0.65, 0, 0.65].forEach((y) => {
          const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.44, 0.78), brushedDarkMetal);
          const glassDoor = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.38, 0.04), smokedGlass);
          glassDoor.position.z = 0.4;
          const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.026, 0.05), signatureViolet);
          ledStrip.position.set(-0.08, 0, 0.41);
          const unit = new THREE.Group();
          unit.position.y = y;
          unit.add(chassis, glassDoor, ledStrip);
          serverRackGroup.add(unit);
        });
        stage2.add(serverRackGroup);

        // Moteur analytique central : anneaux gyroscopiques + engrenage titane + cœur en verre optique
        const engineGroup = new THREE.Group();
        engineGroup.position.set(0.05, 0.05, 0.15);

        const outerGyro = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.032, 16, 64), brushedTitanium);
        const midGyro = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.026, 16, 64), satinGraphite);
        const innerGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.018, 12, 64), signatureViolet);
        const opticalCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), brightGlass);
        const coreLightNode = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), signatureViolet);

        const gearMain = buildPrecisionGear(THREE, 0.52, 12, brushedTitanium, signatureViolet);
        gearMain.position.set(0, -0.85, 0);
        gearMain.rotation.x = Math.PI / 2;

        engineGroup.add(outerGyro, midGyro, innerGoldRing, opticalCore, coreLightNode, gearMain);
        stage2.add(engineGroup);

        // Terminal analytique en verre fumé (droite)
        const terminalGroup = new THREE.Group();
        terminalGroup.position.set(2.15, 0.02, 0.05);
        terminalGroup.rotation.y = -0.45;
        const terminalBody = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.92, 0.12), brushedDarkMetal);
        const terminalScreen = new THREE.Mesh(
          new THREE.PlaneGeometry(1.16, 0.8),
          new THREE.MeshBasicMaterial({ map: createTerminalScreenTexture(THREE) })
        );
        terminalScreen.position.z = 0.065;
        const terminalGlassCover = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.84, 0.02), smokedGlass);
        terminalGlassCover.position.z = 0.075;
        terminalGroup.add(terminalBody, terminalScreen, terminalGlassCover);
        stage2.add(terminalGroup);

        // Conduits de flux de données + impulsions lumineuses or
        const pipelineCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.65, -0.35, 0.15),
          new THREE.Vector3(-0.85, -0.5, 0.25),
          new THREE.Vector3(0.05, -0.42, 0.2),
          new THREE.Vector3(0.95, -0.48, 0.2),
          new THREE.Vector3(1.65, -0.32, 0.1),
        ]);
        const pipelineTube = new THREE.Mesh(
          new THREE.TubeGeometry(pipelineCurve, 48, 0.032, 12, false),
          smokedGlass
        );
        stage2.add(pipelineTube);

        const flowPulses: import("three").Mesh[] = [];
        for (let p = 0; p < 5; p++) {
          const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), signatureViolet);
          stage2.add(pulse);
          flowPulses.push(pulse);
        }
        scene.add(stage2);

        /* ════════════════════════════════════════════════════════════════
           ÉTAPE 3 — GÉNÉRATION D'INSIGHTS
           Matrice stratégique sculptée + entonnoir de filtrage en verre
        ════════════════════════════════════════════════════════════════ */
        const stage3 = new THREE.Group();

        // Matrice stratégique 2x2 usinée (gauche-centre)
        const matrixGroup = new THREE.Group();
        matrixGroup.position.set(-0.95, 0.1, 0.15);

        const matrixFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.56, 0.18), brushedDarkMetal);
        matrixGroup.add(matrixFrame);

        const quadrantOffsets: Array<[number, number, boolean]> = [
          [-0.38, 0.38, false],
          [0.38, 0.38, true], // Quadrant opportunité mis en avant
          [-0.38, -0.38, false],
          [0.38, -0.38, false],
        ];
        quadrantOffsets.forEach(([qx, qy, isGold]) => {
          const block = new THREE.Mesh(
            new THREE.BoxGeometry(0.66, 0.66, 0.24),
            isGold ? signatureViolet : smokedGlass
          );
          block.position.set(qx, qy, 0.05);
          const cap = new THREE.Mesh(
            new THREE.BoxGeometry(0.58, 0.58, 0.26),
            isGold ? signatureViolet : satinGraphite
          );
          cap.position.set(qx, qy, 0.06);
          matrixGroup.add(block, cap);
        });
        stage3.add(matrixGroup);

        // Entonnoir de filtrage & priorisation (droite)
        const funnelGroup = new THREE.Group();
        funnelGroup.position.set(1.45, 0.08, 0.1);

        const funnelGlassCone = new THREE.Mesh(
          new THREE.CylinderGeometry(0.92, 0.18, 1.38, 32, 1, true),
          new THREE.MeshPhysicalMaterial({
            color: 0x94a3b8,
            metalness: 0.08,
            roughness: 0.08,
            clearcoat: 1,
            transparent: true,
            opacity: 0.26,
            side: THREE.DoubleSide,
          })
        );
        funnelGlassCone.position.y = 0.2;

        const funnelTopRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.92, 0.025, 14, 64),
          brushedTitanium
        );
        funnelTopRing.rotation.x = Math.PI / 2;
        funnelTopRing.position.y = 0.89;

        const funnelFilterRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.52, 0.02, 14, 48),
          signatureViolet
        );
        funnelFilterRing.rotation.x = Math.PI / 2;
        funnelFilterRing.position.y = 0.15;

        const collectorPlate = new THREE.Mesh(
          new THREE.CylinderGeometry(0.6, 0.72, 0.12, 32),
          brushedDarkMetal
        );
        collectorPlate.position.y = -1.02;

        funnelGroup.add(funnelGlassCone, funnelTopRing, funnelFilterRing, collectorPlate);

        const filterSpheres: Array<{ mesh: import("three").Mesh; phase: number; priority: boolean }> = [];
        for (let i = 0; i < 6; i++) {
          const priority = i % 2 === 0;
          const sphere = new THREE.Mesh(
            new THREE.SphereGeometry(priority ? 0.09 : 0.065, 14, 14),
            priority ? signatureViolet : brushedTitanium
          );
          funnelGroup.add(sphere);
          filterSpheres.push({ mesh: sphere, phase: i / 6, priority });
        }

        stage3.add(funnelGroup);
        scene.add(stage3);

        /* ════════════════════════════════════════════════════════════════
           ÉTAPE 4 — MISE EN ŒUVRE & SUIVI
           Module de déploiement titane/or & colonnes KPI en verre rétroéclairé
        ════════════════════════════════════════════════════════════════ */
        const stage4 = new THREE.Group();

        // Module de lancement opérationnel (gauche)
        const launchGroup = new THREE.Group();
        launchGroup.position.set(-1.5, -0.22, 0.1);

        const launchBase = new THREE.Mesh(
          new THREE.CylinderGeometry(0.82, 0.96, 0.14, 36),
          brushedDarkMetal
        );
        launchBase.position.y = -0.92;
        const launchBaseRim = new THREE.Mesh(
          new THREE.TorusGeometry(0.84, 0.018, 12, 48),
          signatureViolet
        );
        launchBaseRim.rotation.x = Math.PI / 2;
        launchBaseRim.position.y = -0.84;
        launchGroup.add(launchBase, launchBaseRim);

        const moduleBody = new THREE.Group();
        const bodyCylinder = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.3, 1.18, 28),
          brushedTitanium
        );
        const noseCap = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.58, 28),
          signatureViolet
        );
        noseCap.position.y = 0.88;
        const glassBand = new THREE.Mesh(
          new THREE.CylinderGeometry(0.255, 0.255, 0.22, 24),
          smokedGlass
        );
        glassBand.position.y = 0.28;

        for (let f = 0; f < 4; f++) {
          const fin = new THREE.Mesh(
            new THREE.BoxGeometry(0.04, 0.42, 0.25),
            brushedDarkMetal
          );
          const a = (f * Math.PI) / 2;
          fin.position.set(Math.sin(a) * 0.32, -0.42, Math.cos(a) * 0.32);
          fin.rotation.y = a;
          moduleBody.add(fin);
        }

        const thrustCone = new THREE.Mesh(
          new THREE.ConeGeometry(0.15, 0.48, 16),
          new THREE.MeshBasicMaterial({ color: 0x7C3AED, transparent: true, opacity: 0.78 })
        );
        thrustCone.rotation.x = Math.PI;
        thrustCone.position.y = -0.82;

        moduleBody.add(bodyCylinder, noseCap, glassBand, thrustCone);
        moduleBody.position.y = 0.12;
        launchGroup.add(moduleBody);
        stage4.add(launchGroup);

        // Terminal de pilotage & colonnes de performance (droite)
        const kpiStage = new THREE.Group();
        kpiStage.position.set(1.1, -0.1, 0.15);

        const consoleStand = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.96), brushedDarkMetal);
        consoleStand.position.set(0, -0.72, 0.15);
        consoleStand.rotation.y = -0.32;

        const consolePanel = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 0.96, 0.06),
          brushedDarkMetal
        );
        consolePanel.position.set(0.1, -0.2, -0.28);
        consolePanel.rotation.y = -0.32;
        consolePanel.rotation.x = -0.18;

        const consoleDisplay = new THREE.Mesh(
          new THREE.PlaneGeometry(1.42, 0.84),
          new THREE.MeshBasicMaterial({ map: createTerminalScreenTexture(THREE) })
        );
        consoleDisplay.position.set(0.1, -0.2, -0.245);
        consoleDisplay.rotation.y = -0.32;
        consoleDisplay.rotation.x = -0.18;
        kpiStage.add(consoleStand, consolePanel, consoleDisplay);

        const kpiColumns: import("three").Mesh[] = [];
        [0, 1, 2, 3].forEach((i) => {
          const isHighlight = i === 3;
          const col = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 1, 0.2),
            isHighlight ? signatureViolet : smokedGlass
          );
          col.position.set(1.12 + i * 0.34, -0.72, 0.1);
          kpiStage.add(col);
          kpiColumns.push(col);
        });
        stage4.add(kpiStage);
        scene.add(stage4);

        /* ── Micro-particules ambiantes discrètes ── */
        const dustGeo = new THREE.BufferGeometry();
        const dustPos = new Float32Array(120 * 3);
        for (let i = 0; i < dustPos.length; i++) {
          dustPos[i] = (Math.random() - 0.5) * 9.5;
        }
        dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
        const dustPoints = new THREE.Points(
          dustGeo,
          new THREE.PointsMaterial({ color: 0x7C3AED, size: 0.024, transparent: true, opacity: 0.32 })
        );
        scene.add(dustPoints);

        const stageGroups = [stage1, stage2, stage3, stage4];
        const scrollState = { progress: 0 };
        const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

        ctxGsap = gsap.context(() => {
          const st = ScrollTrigger.create({
            trigger: containerRef.current,
            start: "top top",
            end: "+=300%",
            pin: true,
            scrub: 0.4,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (!alive) return;
              const p = self.progress;
              scrollState.progress = p;
              scrollTriggerRef.current = { start: self.start, end: self.end };

              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.03, p)})`;
              }
              if (progressPctRef.current) {
                const localPct = Math.min(
                  100,
                  Math.max(0, Math.round(((p * 4) % 1 || (p >= 0.99 ? 1 : 0)) * 100))
                );
                progressPctRef.current.textContent = `${localPct}%`;
              }

              const idx = Math.min(3, Math.floor(p * 4));
              if (idx !== activeStageRef.current) {
                activeStageRef.current = idx;
                setActiveStage(idx);
              }
            },
          });
          scrollTriggerRef.current = { start: st.start, end: st.end };
        }, containerRef);

        const syncSize = () => {
          if (!stageWrapperRef.current || !renderer) return;
          const w = stageWrapperRef.current.clientWidth;
          const h = stageWrapperRef.current.clientHeight;
          if (w === 0 || h === 0) return;
          renderer.setSize(w, h, false);
          const nextAspect = w / h;
          camera.aspect = nextAspect;
          baseCameraZ = nextAspect < 1.15 ? 9.2 : nextAspect < 1.45 ? 7.7 : 6.7;
          camera.position.z = baseCameraZ;
          camera.updateProjectionMatrix();
        };

        resizeObserver = new ResizeObserver(syncSize);
        resizeObserver.observe(stageWrapperRef.current);

        visibilityObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            isInViewport = entry ? entry.isIntersecting : true;
          },
          { rootMargin: "160px 0px" }
        );
        visibilityObserver.observe(containerRef.current);

        onMouseMoveFn = (e: MouseEvent) => {
          pointer.x = (e.clientX / window.innerWidth - 0.5) * 0.36;
          pointer.y = (e.clientY / window.innerHeight - 0.5) * 0.18;
        };
        window.addEventListener("mousemove", onMouseMoveFn, { passive: true });

        const animate = () => {
          if (!alive || !renderer) return;
          rafId = requestAnimationFrame(animate);
          if (!isInViewport || document.hidden) return;

          const t = performance.now() * 0.001;
          const p = scrollState.progress;
          const scaled = p * 4;

          pointer.sx += (pointer.x - pointer.sx) * 0.05;
          pointer.sy += (pointer.y - pointer.sy) * 0.05;
          camera.position.x = pointer.sx;
          camera.position.y = 0.25 - pointer.sy;
          camera.position.z = baseCameraZ;
          camera.lookAt(0, 0, 0);

          stageGroups.forEach((group, i) => {
            const center = i + 0.5;
            const dist = Math.abs(scaled - center);
            const fade =
              (i === 0 && scaled <= 0.5) || (i === 3 && scaled >= 3.5)
                ? 1
                : Math.max(0, 1 - Math.max(0, dist - 0.42) / 0.18);

            group.visible = fade > 0.02;
            if (group.visible) {
              group.scale.setScalar(0.8 + 0.2 * fade);
              group.position.y = (1 - fade) * -0.35;
            }
          });

          if (stage1.visible) {
            globe.rotation.y = t * 0.18 + p * 3.0;
            globeLatitudeCage.rotation.y = -t * 0.09;
            mainOrbit.rotation.z = t * 0.22;
            violetOrbit.rotation.z = t * 0.22;
            secondaryOrbit.rotation.z = -t * 0.16;
            dossierLeft.position.y = -0.15 + Math.sin(t * 1.2) * 0.06;
            sourceSensors.forEach((s, idx) => {
              s.rotation.y = t * 1.5 + idx;
            });
          }

          if (stage2.visible) {
            outerGyro.rotation.x = t * 0.45;
            outerGyro.rotation.y = t * 0.3;
            midGyro.rotation.y = -t * 0.55;
            innerGoldRing.rotation.z = t * 0.7;
            opticalCore.rotation.y = t * 0.5;
            gearMain.rotation.z = t * 0.9;
            terminalGroup.rotation.y = -0.45 + Math.sin(t * 0.7) * 0.1;
            flowPulses.forEach((pulse, idx) => {
              const u = (t * 0.45 + idx * 0.2) % 1;
              pulse.position.copy(pipelineCurve.getPointAt(u));
            });
          }

          if (stage3.visible) {
            matrixGroup.rotation.y = Math.sin(t * 0.55) * 0.35;
            matrixGroup.rotation.x = Math.cos(t * 0.45) * 0.12;
            filterSpheres.forEach((item, idx) => {
              const cycle = (t * 0.32 + item.phase) % 1;
              const y = 0.98 - cycle * 1.82;
              const radiusSpread = Math.max(0.06, (1 - cycle) * 0.62);
              const ang = t * 1.8 + idx * 1.1;
              item.mesh.position.set(
                Math.cos(ang) * radiusSpread * 0.5,
                y,
                Math.sin(ang) * radiusSpread * 0.5
              );
              const visibleScale = !item.priority && cycle > 0.62 ? Math.max(0, 1 - (cycle - 0.62) * 3) : 1;
              item.mesh.scale.setScalar(visibleScale);
            });
          }

          if (stage4.visible) {
            const local4 = Math.max(0, Math.min(1, (p - 0.75) * 4));
            moduleBody.position.y = 0.12 + Math.sin(t * 1.8) * 0.06 + local4 * 0.38;
            thrustCone.scale.y = 0.85 + Math.sin(t * 16) * 0.22;

            const targetH = [0.55, 0.82, 1.08, 1.38];
            kpiColumns.forEach((col, i) => {
              const h = targetH[i] * (0.45 + 0.55 * local4);
              col.scale.y = Math.max(0.15, h);
              col.position.y = -0.72 + col.scale.y * 0.5;
            });
          }

          dustPoints.rotation.y = t * 0.02;
          renderer.render(scene, camera);
        };

        animate();
      } catch {
        if (alive) setWebglFailed(true);
      }
    }

    init();

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ctxGsap?.revert();
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      if (onMouseMoveFn) window.removeEventListener("mousemove", onMouseMoveFn);
      if (sceneRef) {
        sceneRef.traverse((obj: any) => {
          obj.geometry?.dispose?.();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m: any) => {
              m.map?.dispose?.();
              m.dispose?.();
            });
          } else if (obj.material) {
            obj.material.map?.dispose?.();
            obj.material.dispose?.();
          }
        });
      }
      renderer?.dispose();
    };
  }, []);

  const stage = STAGES[activeStage];

  return (
    <section
      ref={containerRef}
      className="relative min-h-[100dvh] w-full overflow-hidden bg-dyvox-darker border-y border-dyvox-border flex flex-col justify-between py-4 px-4 sm:px-6 lg:py-5"
    >
      {/* Halo discret signature Codorah */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 48% at 50% 50%, rgba(250, 204, 21, 0.08), transparent 70%)",
        }}
      />

      {/* ── HAUT : Navigation des 4 étapes & En-tête animé ── */}
      <div className="relative z-20 max-w-5xl w-full mx-auto flex flex-col items-center text-center gap-2.5">
        <div className="glass-card rounded-full p-1 inline-flex flex-wrap items-center justify-center gap-1">
          {STAGES.map((item, idx) => {
            const active = idx === activeStage;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToStage(idx)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200",
                  active
                    ? "bg-dyvox-brand text-white font-semibold shadow-sm"
                    : "text-dyvox-muted hover:text-dyvox-text"
                )}
              >
                <span className="font-mono text-[10px] opacity-80">{item.code}</span>
                <span className="hidden sm:inline">{item.title}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`header-${stage.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass-card rounded-2xl px-6 py-3 max-w-2xl"
          >
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-dyvox-yellow/35 bg-dyvox-yellow/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-dyvox-yellow">
                {stage.icon}
                {stage.tag}
              </span>
            </div>
            <h2 className="text-lg md:text-2xl font-bold tracking-tight text-dyvox-text">
              {stage.title}
            </h2>
            <p className="text-xs md:text-sm text-dyvox-muted mt-0.5">{stage.subtitle}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── CENTRE : Grille 3 zones sans chevauchement ── */}
      <div className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[265px_1fr_265px] xl:grid-cols-[295px_1fr_295px] items-center gap-4 my-2">
        {/* Panneau Gauche */}
        <div className="order-2 lg:order-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={`left-${stage.id}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="glass-card rounded-2xl p-4"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <span className="h-2 w-2 rounded-full bg-dyvox-brand flex-shrink-0" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-dyvox-text">
                  {stage.leftTitle}
                </h3>
              </div>
              <ul className="space-y-2">
                {stage.leftItems.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-dyvox-muted leading-snug">
                    <CheckCircle2 className="w-3.5 h-3.5 text-dyvox-yellow flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Scène 3D centrale */}
        <div
          ref={stageWrapperRef}
          className="order-1 lg:order-2 relative w-full h-[330px] sm:h-[400px] lg:h-[52vh] lg:min-h-[380px] xl:h-[56vh]"
        >
          {webglFailed ? (
            <div className="h-full w-full flex items-center justify-center px-4">
              <div className="glass-card rounded-2xl p-6 max-w-md text-center space-y-3">
                <Sparkles className="w-8 h-8 text-dyvox-yellow mx-auto" />
                <h3 className="text-lg font-bold text-dyvox-text">{stage.title}</h3>
                <p className="text-xs text-dyvox-muted">{stage.subtitle}</p>
              </div>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              className="w-full h-full block"
              aria-label={`Scène 3D — ${stage.title}`}
            />
          )}
        </div>

        {/* Panneau Droite */}
        <div className="order-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={`right-${stage.id}`}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="glass-card rounded-2xl p-4"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <span className="h-2 w-2 rounded-full bg-dyvox-text/60 flex-shrink-0" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-dyvox-text">
                  {stage.rightTitle}
                </h3>
              </div>
              <ul className="space-y-2">
                {stage.rightItems.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-dyvox-muted leading-snug">
                    <CheckCircle2 className="w-3.5 h-3.5 text-dyvox-yellow flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── BAS : Barre de progression & Synthèse ── */}
      <div className="relative z-20 max-w-2xl w-full mx-auto">
        <div className="glass-card rounded-2xl px-5 py-3">
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <span className="font-mono text-[11px] font-bold text-dyvox-yellow">
              Étape {stage.code} / 04
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-dyvox-border overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left rounded-full bg-dyvox-brand will-change-transform"
                style={{ transform: "scaleX(0.03)" }}
              />
            </div>
            <span ref={progressPctRef} className="font-mono text-[11px] text-dyvox-muted tabular-nums">
              0%
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-xs font-medium text-dyvox-text">{stage.bottomSummary}</p>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-dyvox-muted whitespace-nowrap">
              <ArrowDown className="w-3 h-3 text-dyvox-yellow animate-bounce" />
              Faites défiler pour avancer
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
