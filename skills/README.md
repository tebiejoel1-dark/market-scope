# Guide des Skills Utilisés pour l'Application EduFast

Ce dossier contient l'ensemble des compétences (skills) et directives techniques utilisées par l'assistant IA pour concevoir, développer, styliser et optimiser l'application **EduFast**.

Voici la liste complète des skills disponibles et leurs rôles spécifiques dans la création de cette application :

---

## 📅 Sommaire des Skills

| Nom du Skill | Rôle principal | Utilité pour EduFast |
| :--- | :--- | :--- |
| [**supabase**](file:///Users/blessing/Desktop/edufast-master/skills/supabase/SKILL.md) | Gestion de la base de données et de l'authentification | Configuration de la DB relationnelle, gestion des utilisateurs, des cours et de l'authentification sécurisée. |
| [**supabase-postgres-best-practices**](file:///Users/blessing/Desktop/edufast-master/skills/supabase-postgres-best-practices/SKILL.md) | Optimisation de PostgreSQL | Optimisation des performances des requêtes SQL et de la modélisation sous Prisma. |
| [**design-taste-frontend**](file:///Users/blessing/Desktop/edufast-master/skills/design-taste-frontend/SKILL.md) / [**v1**](file:///Users/blessing/Desktop/edufast-master/skills/design-taste-frontend-v1/SKILL.md) | Esthétique et design système anti-générique | Création d'interfaces web magnifiques, modernes, animées et uniques sans utiliser de templates génériques. |
| [**high-end-visual-design**](file:///Users/blessing/Desktop/edufast-master/skills/high-end-visual-design/SKILL.md) | Design d'agence haut de gamme | Choix de polices modernes (Inter, Outfit), gestion rigoureuse des espaces, des ombres et de l'aspect premium. |
| [**gpt-taste**](file:///Users/blessing/Desktop/edufast-master/skills/gpt-taste/SKILL.md) | Animations fluides et layouts asymétriques | Mise en place d'animations interactives (Framer Motion, GSAP, etc.) et de grilles bento modernes. |
| [**impeccable**](file:///Users/blessing/Desktop/edufast-master/skills/impeccable/SKILL.md) | Revue UX/UI et polissage de l'interface | Optimisation continue de l'ergonomie, réduction de la charge cognitive et amélioration de l'accessibilité. |
| [**image-to-code**](file:///Users/blessing/Desktop/edufast-master/skills/image-to-code/SKILL.md) | Traduction de maquettes visuelles en code | Intégration fidèle des designs visuels générés directement dans l'application. |
| [**imagegen-frontend-mobile**](file:///Users/blessing/Desktop/edufast-master/skills/imagegen-frontend-mobile/SKILL.md) | Génération d'écrans pour applications mobiles | Aide à la conception de l'interface mobile pour l'intégration de Capacitor (iOS/Android). |
| [**imagegen-frontend-web**](file:///Users/blessing/Desktop/edufast-master/skills/imagegen-frontend-web/SKILL.md) | Conception visuelle web haute fidélité | Génération de références de design adaptées aux formats desktop et tablette. |
| [**brandkit**](file:///Users/blessing/Desktop/edufast-master/skills/brandkit/SKILL.md) | Identité de marque et logo | Conception d'éléments de marque cohérents, chartes graphiques et logos pour EduFast. |
| [**minimalist-ui**](file:///Users/blessing/Desktop/edufast-master/skills/minimalist-ui/SKILL.md) | Interfaces épurées et typographie forte | Application d'un style sobre et élégant avec des palettes de couleurs harmonieuses adaptées à l'éducation. |
| [**industrial-brutalist-ui**](file:///Users/blessing/Desktop/edufast-master/skills/industrial-brutalist-ui/SKILL.md) | Interfaces brutes, techniques et structurées | Option de design alternatif basé sur des grilles rigides et des contrastes typographiques marqués. |
| [**redesign-existing-projects**](file:///Users/blessing/Desktop/edufast-master/skills/redesign-existing-projects/SKILL.md) | Refactoring visuel sans régression | Amélioration continue du code existant d'EduFast sans perturber ses fonctionnalités existantes. |
| [**stitch-design-taste**](file:///Users/blessing/Desktop/edufast-master/skills/stitch-design-taste/SKILL.md) | Spécification de systèmes de design sémantiques | Écriture de guides de style sémantiques et de jetons de design (design tokens). |
| [**full-output-enforcement**](file:///Users/blessing/Desktop/edufast-master/skills/full-output-enforcement/SKILL.md) | Rigueur et intégrité du code généré | Interdiction d'utiliser des commentaires placeholders (ex: `// TODO: implement later`) pour garantir un code complet et testable. |

---

## 🛠️ Rôle Détaillé des Skills dans l'Architecture d'EduFast

### 1. Gestion des Données et Backend : `supabase` & `supabase-postgres-best-practices`
EduFast s'appuie sur Prisma connecté à une base de données PostgreSQL hébergée sur **Supabase**. Ces skills guident :
* La mise en place de schémas de base de données optimisés pour les cours, les leçons, les badges, l'authentification et le suivi parental.
* La configuration correcte des politiques de sécurité (RLS - Row Level Security).
* L'écriture de requêtes performantes pour éviter les goulots d'étranglement lors des connexions simultanées de nombreux utilisateurs.

### 2. Expérience Utilisateur et Animations : `gpt-taste`, `high-end-visual-design` & `impeccable`
Pour que la plateforme EduFast capte l'attention des élèves et réduise le taux d'abandon, le design doit être vivant et dynamique :
* **gpt-taste** intervient pour structurer les leçons dans des grilles bento interactives et concevoir l'interaction 3D immersive (avec Three.js/React Three Fiber).
* **high-end-visual-design** impose des règles strictes sur la typographie, l'espacement et les ombrages afin que l'interface ait un rendu professionnel digne d'une agence de design haut de gamme.
* **impeccable** permet d'auditer l'ergonomie, de polir les micro-interactions (hover, transitions, feedback utilisateur lors des quiz) et d'ajuster le contraste des couleurs pour les rendre accessibles à tous.

### 3. Conception et Traduction de Designs : `image-to-code` & `imagegen-frontend-*`
L'application cible à la fois les ordinateurs de bureau et les smartphones (via Capacitor/PWA) :
* Les outils de génération d'images comme **imagegen-frontend-mobile** et **imagegen-frontend-web** créent des maquettes visuelles de référence.
* Le skill **image-to-code** assure que ces designs visuels sophistiqués soient transcrits avec exactitude en code React/Tailwind/CSS au pixel près.

### 4. Robustesse du Code : `full-output-enforcement`
* Ce skill oblige l'IA à écrire l'intégralité du code demandé. Il interdit l'omission de lignes de code ou l'utilisation de placeholders. Cela garantit que chaque composant de l'application (le tuteur IA, le système de paiement, ou la gestion des profils) soit livré entièrement opérationnel et prêt à l'emploi.

---
*Note : Pour consulter les instructions détaillées de chaque skill, cliquez directement sur les liens présents dans le tableau ci-dessus ou ouvrez les fichiers `SKILL.md` associés.*
