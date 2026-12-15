export type Language = "fr" | "en";

export const LANGUAGES: Record<Language, { label: string; dir: "ltr" | "rtl" }> = {
  fr: { label: "Français", dir: "ltr" },
  en: { label: "English", dir: "ltr" },
};

type TranslationKey = string;

type Translations = Record<
  Language,
  Record<string, string | ((...args: any[]) => string) | Record<string, string | number>>
>;

export const translations: Translations = {
  fr: {
    // --- Brand ---
    brand_name: "MarketScope",
    brand_subtitle: "Veille concurrentielle",
    brand_description:
      "Suivez vos concurrents, détectez les évolutions tarifaires et prenez des décisions stratégiques fondées sur des faits sourcés.",
    codorah_portal: "Portail Codorah",
    codorah_team: "Équipe Codorah",
    codorah_website: "Site officiel Codorah",
    developed_by: "Développé par Codorah",

    // --- Navigation ---
    nav_home: "Accueil",
    nav_products: "Produits",
    nav_features: "Fonctionnalités",
    nav_pricing: "Tarifs & Devis",
    nav_offers: "Offres",
    nav_news: "Actualités",
    nav_careers: "Recrutement",
    nav_company: "Entreprise",
    nav_login: "Connexion",
    nav_signup: "Créer un espace",
    nav_dashboard: "Tableau de bord",
    nav_client_login: "Connexion client",
    nav_close: "Fermer",
    nav_open: "Ouvrir la navigation",
    nav_lang: "Langue",
    pwa_install: "Télécharger l'app",
    pwa_install_ios: "Installer l'app",
    pwa_ios_step1: "Appuyez sur Partager",
    pwa_ios_step2: "Puis sur \"Sur l'écran d'accueil\"",
    pwa_ios_done: "C'est installé",
    pwa_settings_title: "Installer MarketScope",
    pwa_settings_desc: "Ajoutez MarketScope à votre écran d'accueil pour un accès direct et rapide.",
    pwa_settings_button: "Télécharger l'application",

    // --- Home Page ---
    home_hero_title: "Comprenez votre marché",
    home_hero_highlight: "avant vos concurrents",
    home_hero_sub:
      "{brand} surveille les pages clés de vos concurrents, structure chaque évolution tarifaire ou produit et transforme vos observations en décisions stratégiques fiables.",
    home_cta_create: "Créer mon espace de veille",
    home_cta_discover: "Découvrir la plateforme",
    home_capabilities: "Capacités clés",
    home_capabilities_sub: "De la détection brute à la décision stratégique",
    home_capabilities_desc:
      "Un environnement unifié conçu pour les équipes produit, marketing et direction.",
    home_feature_title_1: "Surveillance web automatisée",
    home_feature_desc_1:
      "Suivez les pages tarifs, produits et annonces de vos concurrents avec détection différentielle précise.",
    home_feature_title_2: "Analyses stratégiques structurées",
    home_feature_desc_2:
      "Chaque changement est restitué en distinguant faits observés, interprétations, hypothèses et recommandations.",
    home_feature_title_3: "Alertes filtrées par criticité",
    home_feature_desc_3:
      "Classement en quatre niveaux (Faible, Moyenne, Élevée, Critique) pour cibler uniquement ce qui compte.",
    home_feature_title_4: "Comparatif offres & tarifs",
    home_feature_desc_4:
      "Centralisez l'historique des variations tarifaires et comparez plusieurs concurrents côte à côte.",
    home_feature_title_5: "Rapports de veille & Assistant",
    home_feature_desc_5:
      "Générez des synthèses périodiques et interrogez votre assistant basé uniquement sur vos données collectées.",
    home_feature_title_6: "Confidentialité & Isolation",
    home_feature_desc_6:
      "Vos espaces de travail, notes internes et sources restent strictement isolés et chiffrés.",
    home_cap_detail_4steps: "4 Étapes",
    home_cap_label_4steps: "Parcours structuré",
    home_cap_detail_4steps_sub: "Collecte → Analyse → Insights → Suivi",
    home_cap_detail_7signals: "7 Signaux",
    home_cap_label_7signals: "Catégories suivies",
    home_cap_detail_7signals_sub: "Prix, Offres, Produits, Pages…",
    home_cap_detail_realtime: "Temps réel",
    home_cap_label_realtime: "Espaces dédiés",
    home_cap_detail_realtime_sub: "Données cloisonnées par organisation",
    home_cap_detail_traceable: "Traçable",
    home_cap_label_traceable: "Sources citées",
    home_cap_detail_traceable_sub: "Faits distincts des hypothèses",
    home_features_all: "Découvrir toutes les fonctionnalités",
    home_market_news: "Actualités du marché & courbes",
    home_cta_title: "Prêt à piloter votre veille concurrentielle ?",
    home_cta_sub:
      "Configurez votre entreprise, ajoutez vos premiers concurrents et lancez votre surveillance web en quelques minutes.",
    home_cta_create_space: "Créer mon espace",
    home_cta_pricing: "Consulter les tarifs",
    home_iso_space: "Espace isolé",
    home_sourced_analysis: "Analyses sourcées",
    home_dark_light: "Mode sombre & clair",

    // --- Entreprise (About) ---
    about_title: "À propos de {brand}",
    about_h1: "Transformer la veille en avantage stratégique durable",
    about_highlight: "avantage stratégique durable",
    about_sub:
      "{brand} offre aux entreprises une vision claire, fiable et immédiatement exploitable de leur environnement concurrentiel.",
    about_commitment_1_title: "Traçabilité vers la source",
    about_commitment_1_desc:
      "Chaque information stratégique présentée dans {brand} reste rattachée à sa page source et à sa date de détection.",
    about_commitment_2_title: "Distinction faits & interprétations",
    about_commitment_2_desc:
      "Les analyses séparent strictement les éléments observés des hypothèses et des pistes de recommandation.",
    about_commitment_3_title: "Transparence en cas de donnée absente",
    about_commitment_3_desc:
      "Lorsqu'une source est inaccessible ou qu'une valeur tarifaire ne peut être confirmée, {brand} le signale sans rien inventer.",
    about_quality_title: "Exigence produit {brand}",
    about_quality_h2: "Confiance, lisibilité et maîtrise décisionnelle",
    about_quality_sub:
      "Une plateforme de veille n'a de valeur que si ses utilisateurs peuvent vérifier chaque conclusion et agir rapidement. C'est pourquoi chaque écran de {brand} met l'accent sur l'origine des données et leur pertinence opérationnelle.",
    about_quality_point_1: "Protection et cloisonnement stricts des données propres à chaque entreprise",
    about_quality_point_2: "Conservation de l'historique pour comparer l'évolution d'une offre dans le temps",
    about_quality_point_3: "Filtrage du bruit technique et déduplication des passages successifs",
    about_quality_point_4: "Interface soignée, lisible sur ordinateur, tablette et téléphone",
    about_create_space: "Créer mon espace",

    // --- Produits ---
    products_title: "Suite Produit {brand}",
    products_h1: "{brand}, la plateforme conçue pour exploiter votre veille",
    products_highlight: "exploiter votre veille",
    products_sub:
      "Consacrez moins de temps au relevé manuel et davantage à vos décisions commerciales, tarifaires et produit.",
    products_module_01_title: "Radar — Surveillance continue",
    products_module_01_desc:
      "Suivez automatiquement les pages clés de vos concurrents : tarifs, produits, offres commerciales, carrières et actualités.",
    products_module_01_h1: "Historique horodaté des captures et empreintes de page",
    products_module_01_h2: "Comparaison avant / après lisible en un coup d'œil",
    products_module_01_h3: "Signalement transparent des pages bloquées ou inaccessibles",
    products_module_02_title: "Insights — Analyse & Comparatif",
    products_module_02_desc:
      "Transformez chaque changement brut en fiche structurée distinguant faits observés, interprétations et pistes d'action.",
    products_module_02_h1: "Comparateur côte à côte multi-concurrents",
    products_module_02_h2: "Suivi historique des hausses et baisses tarifaires",
    products_module_02_h3: "Traçabilité directe vers la source et la date d'observation",
    products_module_03_title: "Copilot — Alertes, Rapports & Assistant",
    products_module_03_desc:
      "Centralisez vos alertes par criticité, interrogez votre base de veille et exportez des rapports prêts à partager.",
    products_module_03_h1: "Assistant conversationnel appuyé uniquement sur vos données vérifiées",
    products_module_03_h2: "Alertes filtrées par niveau d'impact et catégorie",
    products_module_03_h3: "Rapports synthétiques à la demande, hebdomadaires ou mensuels",
    products_for_teams: "Conçu pour les équipes orientées décision",
    products_start: "Démarrez votre espace de veille",
    products_start_sub:
      "Configurez votre profil entreprise et vos premiers concurrents en quelques minutes.",
    products_create_space: "Créer un espace",
    products_audience_1_role: "Responsable Marketing & Product Marketing",
    products_audience_1_needs:
      "Suivre les lancements, ajuster les propositions de valeur et réagir vite aux mouvements tarifaires.",
    products_audience_2_role: "Responsable Produit",
    products_audience_2_needs:
      "Repérer les nouvelles fonctionnalités ajoutées chez les concurrents et nourrir la feuille de route.",
    products_audience_3_role: "Dirigeant & Conseil stratégique",
    products_audience_3_needs:
      "Disposer d'une vue stratégique consolidée par espace de travail avec des rapports exécutifs fiables.",
    products_data_reporting_alt:
      "{brand} — Collecte, comparatifs tarifaires et synthèse marché",

    // --- Fonctionnalités ---
    features_title: "Périmètre fonctionnel complet",
    features_h1: "Chaque étape de la veille, sans angle mort",
    features_highlight: "sans angle mort",
    features_sub:
      "Découvrez l'ensemble des outils mis à disposition pour collecter, comprendre et exploiter les mouvements de votre marché.",
    features_cta: "Tester sur mon marché",
    features_capabilities: "Capacités clés",
    feature_1_title: "Espace de travail & Profil entreprise",
    feature_1_desc:
      "Renseignez votre secteur, vos offres, vos marchés cibles et les sujets prioritaires pour contextualiser chaque analyse.",
    feature_2_title: "Gestion structurée des concurrents",
    feature_2_desc:
      "Classez vos concurrents par groupes (directs, indirects, prioritaires), définissez un niveau de priorité et ajoutez des notes internes.",
    feature_3_title: "Surveillance ciblée des pages web",
    feature_3_desc:
      "Sélectionnez les pages stratégiques (tarifs, produits, offres, carrières, actualités) et visualisez l'état de chaque collecte.",
    feature_4_title: "Fil central & Historique différentiel",
    feature_4_desc:
      "Consultez l'avant / après de chaque modification détectée avec filtrage par catégorie, importance, certitude et état de lecture.",
    feature_5_title: "Suivi des offres et évolutions tarifaires",
    feature_5_desc:
      "Repérez les hausses, baisses, nouvelles formules et promotions en distinguant clairement les données confirmées ou indisponibles.",
    feature_6_title: "Analyses stratégiques structurées",
    feature_6_desc:
      "Chaque changement important est décrypté en séparant faits observés, interprétations, hypothèses et pistes d'action.",
    feature_7_title: "Comparateur multi-concurrents",
    feature_7_desc:
      "Sélectionnez plusieurs concurrents pour comparer leurs offres, tarifs, fonctionnalités et évolutions récentes côte à côte.",
    feature_8_title: "Alertes & Préférences de notification",
    feature_8_desc:
      "Recevez les alertes critiques immédiatement ou en digest périodique selon vos catégories prioritaires.",
    feature_9_title: "Assistant conversationnel de veille",
    feature_9_desc:
      "Interrogez les données de votre espace en langage naturel et retrouvez systématiquement les sources citées.",
    feature_10_title: "Rapports de veille périodiques",
    feature_10_desc:
      "Générez des synthèses structurées à la demande ou planifiées pour vos équipes et dirigeants.",
    feature_11_title: "Déduplication & Contrôle qualité",
    feature_11_desc:
      "Évitez la répétition d'un même changement sur plusieurs passages et signalez toute observation incorrecte.",
    feature_12_title: "Collaboration & Notes d'équipe",
    feature_12_desc:
      "Centralisez vos remarques et suivez collectivement les mouvements importants du marché.",

    // --- Tarifs ---
    pricing_title: "Formules & Devis multi-devises",
    pricing_h1: "Des capacités adaptées à votre rythme de veille",
    pricing_highlight: "rythme de veille",
    pricing_sub:
      "Comparez les formules actives {brand} et simulez votre devis en Euro, Dollar, FCFA ou Yen japonais.",
    pricing_currency: "Devise :",
    pricing_monthly: "Mensuel",
    pricing_annual: "Annuel (-20%)",
    pricing_catalog_unpublished: "Formules catalogue en cours de publication",
    pricing_catalog_sub:
      "Aucune formule catalogue n'est encore publiée dans cet espace. Vous pouvez utiliser le simulateur de devis ci-dessous (EUR, USD, FCFA, JPY) ou créer directement votre espace de veille.",
    pricing_create_space: "Créer mon espace",
    pricing_plan_desc: "Formule de veille concurrentielle structurée.",
    pricing_on_subscription: "Sur inscription",
    pricing_per_month: "/ mois",
    pricing_choose: "Choisir cette formule",
    pricing_recommended: "Recommandé",
    pricing_estimator: "Estimateur de devis business",
    pricing_estimator_sub:
      "Simulez votre abonnement sur mesure en EUR, USD, FCFA et JPY",
    pricing_est_per_month: "/ mois",
    pricing_est_label: "Estimation devis mensuel",
    pricing_competitors: "Concurrents suivis",
    pricing_sources: "Pages surveillées",
    pricing_members: "Collaborateurs",
    pricing_frequency: "Fréquence",
    pricing_freq_daily: "Quotidienne",
    pricing_freq_twice_daily: "Biquotidienne",
    pricing_freq_hourly: "Horaire",
    pricing_freq_manual: "Collecte manuelle",
    pricing_ai_analyses: "analyses / mois",
    pricing_reports: "rapports / mois",
    pricing_contact:
      "Besoin d'un accompagnement dédié pour déployer {brand} sur plusieurs entités ?",
    pricing_contact_cta: "Contacter Codorah",

    // --- Offres ---
    offers_title: "Offres & Veille Tarifaire",
    offers_h1: "Suivez les offres commerciales et promotions du marché",
    offers_highlight: "promotions du marché",
    offers_sub:
      "{brand} observe en continu les pages tarifs de vos concurrents et structure chaque évolution de prix, formule ou promotion.",
    offers_card_1_title: "Détection des hausses",
    offers_card_1_desc:
      "Identifiez immédiatement lorsqu'un concurrent revalorise ses paliers ou retire une offre d'entrée de gamme.",
    offers_card_2_title: "Détection des baisses & promos",
    offers_card_2_desc:
      "Repérez les campagnes promotionnelles, remises saisonnières et ajustements agressifs avec preuve source horodatée.",
    offers_card_3_title: "Historique & Certitude",
    offers_card_3_desc:
      "Lorsque le prix exact n'est pas confirmé publiquement, la plateforme le signale explicitement sans inventer de montant.",
    offers_active_title: "Offres {brand} actives",
    offers_active_sub: "Formules d'accès à la plateforme",
    offers_view_quota: "Voir le détail des quotas →",
    offers_no_plans:
      "Aucune formule publique active n'est encore référencée. Créez votre compte pour accéder directement à votre espace de veille.",
    offers_unlimited_competitors: "Concurrents illimités",
    offers_unlimited_sources: "Sources illimitées",
    offers_up_to_competitors: (n: number) => `Jusqu'à ${n} concurrents`,
    offers_up_to_sources: (n: number) => `Jusqu'à ${n} sources`,
    offers_open_space: "Ouvrir mon espace",
    offers_follow_offers: "Accéder au suivi des offres (connecté)",

    // --- Actualités ---
    news_title: "Actualités du marché",
    news_sub: "Suivez l'évolution des mouvements concurrentiels, les courbes d'activité et les signaux vérifiés collectés sur votre périmètre {brand}.",
    news_sync: "Synchronisé le",
    news_refresh: "Actualiser",
    news_refreshing: "Actualisation…",
    news_signals: "Signaux",
    news_news: "Actualités & annonces",
    news_pricing: "Tarifs & offres",
    news_products: "Produits & nouveautés",
    news_verified_signals: "Observations vérifiées",
    news_editorial: "Mouvements éditoriaux",
    news_price_moves: "Variations de prix relevées",
    news_launches: "Lancements & évolutions",
    news_active_sources: "source(s) active(s)",
    news_no_history_connect:
      "Connectez votre espace pour suivre les actualités en direct",
    news_no_history_sub:
      "Chaque espace affiche uniquement les actualités sectorielles, lancements produits et mouvements tarifaires vérifiés auprès de ses sources surveillées.",
    news_no_history_detected:
      "Aucune actualité détectée sur cette période",
    news_no_history_action:
      "Ajoutez des sources d'actualités, communiqués ou pages tarifs à surveiller et lancez un scan pour afficher les mouvements réels ici.",
    news_manage_sources: "Gérer mes sources",
    news_create_space: "Créer un espace de veille",
    news_login: "Se connecter",
    news_recent_title: "Derniers mouvements & actualités détectés",
    news_source_verified: "Source vérifiée",
    news_source_recorded: "Source enregistrée",
    news_period_7j: "7 jours",
    news_period_14j: "14 jours",
    news_period_30j: "30 jours",
    news_cat_all: "Tous les signaux",
    news_cat_news: "Actualités",
    news_cat_pricing: "Prix & Tarifs",
    news_cat_offers: "Offres",
    news_cat_products: "Produits",
    news_cat_features: "Fonctionnalités",
    news_cat_communication: "Communication",
    news_badge_news: "Actualité marché",
    news_badge_pricing: "Mouvement tarifaire",
    news_badge_offers: "Évolution d'offre",
    news_badge_products: "Lancement produit",
    news_badge_features: "Nouvelle fonctionnalité",
    news_badge_communication: "Communication",
    news_badge_page: "Page surveillée",

    // --- Recrutement ---
    careers_title: "Carrières & Équipe {brand}",
    careers_h1: "Construisez l'intelligence concurrentielle de prochaine génération",
    careers_highlight: "prochaine génération",
    careers_sub:
      "Chez {brand}, nous développons une plateforme avec une culture d'ingénierie exigeante et centrée sur la valeur apportée aux décideurs.",
    careers_pole_1_title: "Ingénierie & Collecte",
    careers_pole_1_focus:
      "Architectures web, moteurs de détection différentielle, fiabilité et sécurité applicative.",
    careers_pole_2_title: "Produit & Expérience",
    careers_pole_2_focus:
      "Conception d'interfaces décisionnelles sobres, visualisation et parcours orientés clarté.",
    careers_pole_3_title: "Intelligence Marché",
    careers_pole_3_focus:
      "Qualification des sources publiques, méthodes d'analyse structurée et contrôle qualité.",
    careers_way_title: "Notre manière de travailler",
    careers_way_h2: "Une équipe focalisée sur la fiabilité et l'impact",
    careers_principle_1: "Rigueur factuelle : chaque information présentée repose sur une source vérifiable.",
    careers_principle_2: "Produit utile avant tout : concevoir des outils qui font gagner du temps aux équipes métier.",
    careers_principle_3: "Exigence technique et design sobre : performance et sécurité natives.",
    careers_spontaneous_title: "Candidatures spontanées",
    careers_spontaneous_sub:
      "Aucun poste public spécifique n'est figé à cette heure, mais nous échangeons toujours avec les profils passionnés par la veille stratégique, l'ingénierie web et l'expérience produit.",
    careers_view_products: "Voir la suite produit",

    // --- Footer ---
    footer_platform_desc:
      "Plateforme d'intelligence concurrentielle et de veille marché {brand}, conçue pour aider les entreprises à anticiper les évolutions de leur secteur.",
    footer_platform: "Plateforme",
    footer_market_studio: "Marché & Studio",
    footer_privacy_business: "Confidentialité & Business",
    footer_privacy_modal_title: "Confidentialité & Protection des données",
    footer_privacy_modal_sub: "Engagements appliqués à chaque espace de travail {brand}",
    footer_privacy_point_1_title: "Cloisonnement strict par espace",
    footer_privacy_point_1_text:
      "Vos concurrents suivis, captures, analyses et notes stratégiques restent strictement isolés au sein de votre organisation.",
    footer_privacy_point_2_title: "Chiffrement & Contrôle d'accès",
    footer_privacy_point_2_text:
      "Les échanges sont chiffrés de bout en bout, les mots de passe sont hachés côté serveur et les sessions protégées.",
    footer_privacy_point_3_title: "Zéro revente ni croisement client",
    footer_privacy_point_3_text:
      "Aucune donnée saisie ou collectée dans votre espace n'est revendue, exposée publiquement ou partagée avec d'autres comptes.",
    footer_privacy_point_4_title: "Transparence & Suppression",
    footer_privacy_point_4_text:
      "Chaque information affiche sa source et sa date d'observation. Vous conservez la maîtrise complète de vos exports et suppressions.",
    footer_privacy_close: "Fermer",
    footer_privacy_create: "Créer un espace protégé",
    footer_business_title: "Mettre en place votre projet & Devis multi-devises",
    footer_business_sub: "Consultez les formules et estimez votre devis en Euro, Dollar, FCFA et Yen",
    footer_business_close: "Fermer",
    footer_currency: "Tarifs EUR / USD / FCFA / JPY",
    footer_quote_title: "Simulateur de devis sur mesure",
    footer_quote_competitors: "Concurrents suivis",
    footer_quote_sources: "Pages / sources surveillées",
    footer_quote_members: "Collaborateurs",
    footer_quote_freq: "Fréquence de collecte",
    footer_quote_estimate: "Estimation devis mensuel",
    footer_quote_per_month: "/ mois",
    footer_quote_copy: "Copier le devis",
    footer_quote_copied: "Copié !",
    footer_quote_open_space: "Ouvrir mon espace",
    footer_quote_prepare: "Préparer mon devis",
    footer_contact_title: "Initier votre déploiement business",
    footer_contact_company: "Entreprise / Projet",
    footer_contact_email: "E-mail professionnel",
    footer_contact_project: "Objectifs & besoins",
    footer_contact_company_placeholder: "Nom de votre société",
    footer_contact_email_placeholder: "nom@votre-entreprise.com",
    footer_contact_project_placeholder:
      "Secteur ciblé, nombre d'entités ou intégrations souhaitées…",
    footer_contact_error_company: "Veuillez indiquer le nom de votre entreprise ou structure.",
    footer_contact_error_email: "Veuillez renseigner une adresse e-mail professionnelle valide.",
    footer_contact_quote_prepared: "Devis préparé pour {company}",
    footer_contact_quote_est: "Devis estimé :",
    footer_contact_access: "accès",
    footer_monthly: "Mensuel",
    footer_annual: "Annuel (-20%)",
    footer_saved_comparisons: "Comparatifs enregistrés",

    // --- Splash ---
    splash_boot_1: "Préparation de l'espace de veille",
    splash_boot_2: "Calibration de l'interface",
    splash_boot_3: "Plateforme {brand} prête",
    splash_access: "Accéder directement",

    // --- Onboarding / Guide ---
    onboarding_welcome: "Bienvenue · Guide d'onboarding",
    onboarding_discover: "Découvrir {brand} en 4 étapes",
    onboarding_guide: "Guide d'utilisation {brand}",
    onboarding_skip: "Passer",
    onboarding_next: "Suivant",
    onboarding_prev: "Précédent",
    onboarding_finish: "Terminer l'onboarding",
    onboarding_understood: "Compris",
    onboarding_create_space: "Créer un espace",
    onboarding_step_1_title: "Qualifier votre entreprise",
    onboarding_step_1_desc:
      "Renseignez votre secteur, vos offres et marchés cibles dans Entreprise afin de contextualiser les synthèses et priorités.",
    onboarding_step_2_title: "Ajouter vos concurrents",
    onboarding_step_2_desc:
      "Enregistrez vos concurrents directs ou émergents, classez-les par groupes et assignez un niveau de priorité.",
    onboarding_step_3_title: "Connecter les pages à surveiller",
    onboarding_step_3_desc:
      "Ajoutez les pages tarifs, produits, offres ou actualités puis lancez votre première collecte en temps réel.",
    onboarding_quick_start: "Prise en main rapide de votre espace",
    onboarding_guide_full: "Guide complet",

    // --- Auth ---
    auth_login_title: "Connexion",
    auth_signup_title: "Créer un espace",
    auth_email: "E-mail professionnel",
    auth_password: "Mot de passe",
    auth_confirm_password: "Confirmez le mot de passe",
    auth_company_name: "Nom de l'entreprise",
    auth_website: "Site web",
    auth_sector: "Secteur d'activité",
    auth_forgot_password: "Mot de passe oublié ?",
    auth_no_account: "Vous n'avez pas de compte ?",
    auth_have_account: "Déjà un compte ?",

    // --- Common ---
    common_loading: "Chargement…",
    common_error: "Erreur",
    common_success: "Succès",
    common_save: "Enregistrer",
    common_cancel: "Annuler",
    common_delete: "Supprimer",
    common_edit: "Modifier",
    common_view: "Voir",
    common_source: "Source",
    common_date: "Date",
    common_status: "Statut",
    common_actions: "Actions",
  },

  en: {
    // --- Brand ---
    brand_name: "MarketScope",
    brand_subtitle: "Competitive Intelligence",
    brand_description:
      "Follow your competitors, detect price changes and make strategic decisions based on sourced facts.",
    codorah_portal: "Codorah Portal",
    codorah_team: "Codorah Team",
    codorah_website: "Official Codorah Website",
    developed_by: "Developed by Codorah",

    // --- Navigation ---
    nav_home: "Home",
    nav_products: "Products",
    nav_features: "Features",
    nav_pricing: "Pricing & Quote",
    nav_offers: "Offers",
    nav_news: "News",
    nav_careers: "Careers",
    nav_company: "Company",
    nav_login: "Login",
    nav_signup: "Create an account",
    nav_dashboard: "Dashboard",
    nav_client_login: "Client login",
    nav_close: "Close",
    nav_open: "Open navigation",
    nav_lang: "Language",
    pwa_install: "Download app",
    pwa_install_ios: "Install app",
    pwa_ios_step1: "Tap Share",
    pwa_ios_step2: "Then \"Add to Home Screen\"",
    pwa_ios_done: "Installed",
    pwa_settings_title: "Install MarketScope",
    pwa_settings_desc: "Add MarketScope to your home screen for direct and fast access.",
    pwa_settings_button: "Download application",

    // --- Home Page ---
    home_hero_title: "Understand your market",
    home_hero_highlight: "before your competitors",
    home_hero_sub:
      "{brand} monitors key pages of your competitors, structures every price or product change and turns your observations into reliable strategic decisions.",
    home_cta_create: "Create my watch space",
    home_cta_discover: "Discover the platform",
    home_capabilities: "Key capabilities",
    home_capabilities_sub: "From raw detection to strategic decision",
    home_capabilities_desc:
      "A unified environment designed for product, marketing and leadership teams.",
    home_feature_title_1: "Automated web monitoring",
    home_feature_desc_1:
      "Track your competitors' pricing, product and announcement pages with precise differential detection.",
    home_feature_title_2: "Structured strategic analysis",
    home_feature_desc_2:
      "Every change is presented distinguishing observed facts, interpretations, hypotheses and recommendations.",
    home_feature_title_3: "Criticality-filtered alerts",
    home_feature_desc_3:
      "Four levels (Low, Medium, High, Critical) to target only what matters.",
    home_feature_title_4: "Offers & pricing comparison",
    home_feature_desc_4:
      "Centralize price variation history and compare several competitors side by side.",
    home_feature_title_5: "Intelligence reports & Assistant",
    home_feature_desc_5:
      "Generate periodic reports and query your assistant based solely on your collected data.",
    home_feature_title_6: "Privacy & Isolation",
    home_feature_desc_6:
      "Your workspaces, internal notes and sources remain strictly isolated and encrypted.",
    home_cap_detail_4steps: "4 Steps",
    home_cap_label_4steps: "Structured journey",
    home_cap_detail_4steps_sub: "Collect → Analyze → Insights → Track",
    home_cap_detail_7signals: "7 Signals",
    home_cap_label_7signals: "Tracked categories",
    home_cap_detail_7signals_sub: "Prices, Offers, Products, Pages…",
    home_cap_detail_realtime: "Real-time",
    home_cap_label_realtime: "Dedicated spaces",
    home_cap_detail_realtime_sub: "Data isolated per organization",
    home_cap_detail_traceable: "Traceable",
    home_cap_label_traceable: "Cited sources",
    home_cap_detail_traceable_sub: "Facts distinct from hypotheses",
    home_features_all: "Discover all features",
    home_market_news: "Market news & trends",
    home_cta_title: "Ready to run your competitive intelligence?",
    home_cta_sub:
      "Set up your company, add your first competitors and launch your web monitoring in minutes.",
    home_cta_create_space: "Create my space",
    home_cta_pricing: "View pricing",
    home_iso_space: "Isolated space",
    home_sourced_analysis: "Sourced analysis",
    home_dark_light: "Dark & light mode",

    // --- Entreprise (About) ---
    about_title: "About {brand}",
    about_h1: "Turning intelligence into a lasting strategic advantage",
    about_highlight: "lasting strategic advantage",
    about_sub:
      "{brand} gives businesses a clear, reliable and immediately actionable view of their competitive environment.",
    about_commitment_1_title: "Traceability to source",
    about_commitment_1_desc:
      "Every strategic insight presented in {brand} remains linked to its source page and detection date.",
    about_commitment_2_title: "Facts vs interpretations",
    about_commitment_2_desc:
      "Analyses strictly separate observed elements from hypotheses and recommendation paths.",
    about_commitment_3_title: "Transparency on missing data",
    about_commitment_3_desc:
      "When a source is inaccessible or a price cannot be confirmed, {brand} flags it without inventing anything.",
    about_quality_title: "Product requirement {brand}",
    about_quality_h2: "Trust, clarity and decision mastery",
    about_quality_sub:
      "An intelligence platform is only valuable if users can verify every conclusion and act quickly. That's why every {brand} screen emphasizes data origin and operational relevance.",
    about_quality_point_1: "Strict protection and isolation of data per company",
    about_quality_point_2: "History retention to compare offer evolution over time",
    about_quality_point_3: "Technical noise filtering and deduplication of successive passages",
    about_quality_point_4: "Polished interface, readable on desktop, tablet and phone",
    about_create_space: "Create my space",

    // --- Produits ---
    products_title: "{brand} Product Suite",
    products_h1: "{brand}, the platform designed to exploit your intelligence",
    products_highlight: "exploit your intelligence",
    products_sub:
      "Spend less time on manual data collection and more on your commercial, pricing and product decisions.",
    products_module_01_title: "Radar — Continuous monitoring",
    products_module_01_desc:
      "Automatically track your competitors' key pages: pricing, products, commercial offers, careers and news.",
    products_module_01_h1: "Timestamped capture history and page fingerprints",
    products_module_01_h2: "Before/after comparison at a glance",
    products_module_01_h3: "Transparent reporting of blocked or inaccessible pages",
    products_module_02_title: "Insights — Analysis & Comparison",
    products_module_02_desc:
      "Turn every raw change into a structured sheet distinguishing observed facts, interpretations and action paths.",
    products_module_02_h1: "Side-by-side multi-competitor comparator",
    products_module_02_h2: "Historical tracking of price increases and decreases",
    products_module_02_h3: "Direct traceability to source and observation date",
    products_module_03_title: "Copilot — Alerts, Reports & Assistant",
    products_module_03_desc:
      "Centralize your alerts by criticality, query your intelligence base and export ready-to-share reports.",
    products_module_03_h1: "Conversational assistant based solely on your verified data",
    products_module_03_h2: "Alerts filtered by impact level and category",
    products_module_03_h3: "Summary reports on demand, weekly or monthly",
    products_for_teams: "Built for decision-oriented teams",
    products_start: "Start your watch space",
    products_start_sub:
      "Configure your company profile and first competitors in minutes.",
    products_create_space: "Create a space",
    products_audience_1_role: "Marketing & Product Marketing Manager",
    products_audience_1_needs:
      "Track launches, adjust value propositions and react quickly to price movements.",
    products_audience_2_role: "Product Manager",
    products_audience_2_needs:
      "Identify new features added by competitors and feed the roadmap.",
    products_audience_3_role: "Executive & Strategic Advisor",
    products_audience_3_needs:
      "A consolidated strategic view per workspace with reliable executive reports.",
    products_data_reporting_alt:
      "{brand} — Collection, price comparisons and market synthesis",

    // --- Fonctionnalités ---
    features_title: "Complete feature scope",
    features_h1: "Every step of intelligence, without blind spots",
    features_highlight: "without blind spots",
    features_sub:
      "Discover all tools available to collect, understand and exploit your market movements.",
    features_cta: "Try on my market",
    features_capabilities: "Key capabilities",
    feature_1_title: "Workspace & Company profile",
    feature_1_desc:
      "Specify your sector, offers, target markets and priority topics to contextualize every analysis.",
    feature_2_title: "Structured competitor management",
    feature_2_desc:
      "Classify your competitors by groups (direct, indirect, priority), set a priority level and add internal notes.",
    feature_3_title: "Targeted web page monitoring",
    feature_3_desc:
      "Select strategic pages (pricing, products, offers, careers, news) and view the status of each collection.",
    feature_4_title: "Central feed & Differential history",
    feature_4_desc:
      "View before/after of each detected change with filtering by category, importance, certainty and read status.",
    feature_5_title: "Offers & price change tracking",
    feature_5_desc:
      "Identify increases, decreases, new formulas and promotions distinguishing confirmed or unavailable data.",
    feature_6_title: "Structured strategic analysis",
    feature_6_desc:
      "Every important change is decoded separating observed facts, interpretations, hypotheses and action paths.",
    feature_7_title: "Multi-competitor comparator",
    feature_7_desc:
      "Select several competitors to compare their offers, prices, features and recent changes side by side.",
    feature_8_title: "Alerts & Notification preferences",
    feature_8_desc:
      "Receive critical alerts immediately or in periodic digests based on your priority categories.",
    feature_9_title: "Conversational intelligence assistant",
    feature_9_desc:
      "Query your workspace data in natural language and always find cited sources.",
    feature_10_title: "Periodic intelligence reports",
    feature_10_desc:
      "Generate structured reports on demand or scheduled for your teams and executives.",
    feature_11_title: "Deduplication & Quality control",
    feature_11_desc:
      "Avoid repeating the same change across multiple passages and report any incorrect observation.",
    feature_12_title: "Collaboration & Team notes",
    feature_12_desc:
      "Centralize your comments and collectively track important market movements.",

    // --- Tarifs ---
    pricing_title: "Plans & Multi-currency Quote",
    pricing_h1: "Capabilities tailored to your monitoring pace",
    pricing_highlight: "monitoring pace",
    pricing_sub:
      "Compare active {brand} plans and simulate your quote in Euro, Dollar, FCFA or Japanese Yen.",
    pricing_currency: "Currency :",
    pricing_monthly: "Monthly",
    pricing_annual: "Annual (-20%)",
    pricing_catalog_unpublished: "Catalog plans being published",
    pricing_catalog_sub:
      "No catalog plan is published yet in this space. You can use the quote simulator below (EUR, USD, FCFA, JPY) or create your watch space directly.",
    pricing_create_space: "Create my space",
    pricing_plan_desc: "Structured competitive intelligence plan.",
    pricing_on_subscription: "On subscription",
    pricing_per_month: "/ month",
    pricing_choose: "Choose this plan",
    pricing_recommended: "Recommended",
    pricing_estimator: "Business quote estimator",
    pricing_estimator_sub: "Simulate your custom subscription in EUR, USD, FCFA and JPY",
    pricing_est_per_month: "/ month",
    pricing_est_label: "Monthly quote estimate",
    pricing_competitors: "Competitors tracked",
    pricing_sources: "Pages monitored",
    pricing_members: "Collaborators",
    pricing_frequency: "Frequency",
    pricing_freq_daily: "Daily",
    pricing_freq_twice_daily: "Twice daily",
    pricing_freq_hourly: "Hourly",
    pricing_freq_manual: "Manual collection",
    pricing_ai_analyses: "analyses / month",
    pricing_reports: "reports / month",
    pricing_contact:
      "Need dedicated support to deploy {brand} across multiple entities?",
    pricing_contact_cta: "Contact Codorah",

    // --- Offres ---
    offers_title: "Offers & Price Intelligence",
    offers_h1: "Track commercial offers and market promotions",
    offers_highlight: "market promotions",
    offers_sub:
      "{brand} continuously monitors your competitors' pricing pages and structures every price, formula or promotion change.",
    offers_card_1_title: "Increase detection",
    offers_card_1_desc:
      "Immediately identify when a competitor revalues its tiers or removes an entry-level offer.",
    offers_card_2_title: "Decrease & promo detection",
    offers_card_2_desc:
      "Identify promotional campaigns, seasonal discounts and aggressive adjustments with timestamped source proof.",
    offers_card_3_title: "History & Certainty",
    offers_card_3_desc:
      "When the exact price is not publicly confirmed, the platform flags it explicitly without inventing an amount.",
    offers_active_title: "Active {brand} offers",
    offers_active_sub: "Platform access plans",
    offers_view_quota: "View quota details →",
    offers_no_plans:
      "No active public plan is referenced yet. Create your account to access your watch space directly.",
    offers_unlimited_competitors: "Unlimited competitors",
    offers_unlimited_sources: "Unlimited sources",
    offers_up_to_competitors: (n: number) => `Up to ${n} competitors`,
    offers_up_to_sources: (n: number) => `Up to ${n} sources`,
    offers_open_space: "Open my space",
    offers_follow_offers: "Access offer tracking (logged in)",

    // --- Actualités ---
    news_title: "Market news",
    news_sub: "Follow competitive movements, activity curves and verified signals collected on your {brand} perimeter.",
    news_sync: "Synced at",
    news_active_sources: "source(s) active(s)",
    news_refresh: "Refresh",
    news_refreshing: "Refreshing…",
    news_signals: "Signals",
    news_news: "News & announcements",
    news_pricing: "Pricing & offers",
    news_products: "Products & launches",
    news_verified_signals: "Verified observations",
    news_editorial: "Editorial movements",
    news_price_moves: "Price changes detected",
    news_launches: "Launches & changes",
    news_no_history_connect:
      "Connect your space to follow live news",
    news_no_history_sub:
      "Each space only displays sector news, product launches and price changes verified from its monitored sources.",
    news_no_history_detected: "No news detected for this period",
    news_no_history_action:
      "Add news sources, press releases or pricing pages to monitor and launch a scan to display real changes here.",
    news_manage_sources: "Manage my sources",
    news_create_space: "Create a watch space",
    news_login: "Log in",
    news_recent_title: "Latest movements & news detected",
    news_source_verified: "Source verified",
    news_source_recorded: "Source recorded",
    news_period_7j: "7 days",
    news_period_14j: "14 days",
    news_period_30j: "30 days",
    news_cat_all: "All signals",
    news_cat_news: "News",
    news_cat_pricing: "Pricing & tariffs",
    news_cat_offers: "Offers",
    news_cat_products: "Products",
    news_cat_features: "Features",
    news_cat_communication: "Communication",
    news_badge_news: "Market news",
    news_badge_pricing: "Price change",
    news_badge_offers: "Offer change",
    news_badge_products: "Product launch",
    news_badge_features: "New feature",
    news_badge_communication: "Communication",
    news_badge_page: "Page monitored",

    // --- Recrutement ---
    careers_title: "Careers & {brand} Team",
    careers_h1: "Build next-generation competitive intelligence",
    careers_highlight: "next generation",
    careers_sub:
      "At {brand}, we develop a platform with an exacting engineering culture focused on value for decision makers.",
    careers_pole_1_title: "Engineering & Collection",
    careers_pole_1_focus:
      "Web architectures, differential detection engines, reliability and application security.",
    careers_pole_2_title: "Product & Experience",
    careers_pole_2_focus:
      "Design of sober decision interfaces, visualization and clarity-oriented journeys.",
    careers_pole_3_title: "Market Intelligence",
    careers_pole_3_focus:
      "Public source qualification, structured analysis methods and quality control.",
    careers_way_title: "How we work",
    careers_way_h2: "A team focused on reliability and impact",
    careers_principle_1: "Factual rigor: every presented fact relies on a verifiable source.",
    careers_principle_2: "Useful product first: design tools that save time for business teams.",
    careers_principle_3: "Technical excellence and sober design: native performance and security.",
    careers_spontaneous_title: "Spontaneous applications",
    careers_spontaneous_sub:
      "No specific public position is fixed at this time, but we always exchange with profiles passionate about strategic intelligence, web engineering and product experience.",
    careers_view_products: "View product suite",

    // --- Footer ---
    footer_platform_desc:
      "Competitive intelligence and market watch platform {brand}, designed to help businesses anticipate sector changes.",
    footer_platform: "Platform",
    footer_market_studio: "Market & Studio",
    footer_privacy_business: "Privacy & Business",
    footer_privacy_modal_title: "Privacy & Data Protection",
    footer_privacy_modal_sub: "Commitments applied to every {brand} workspace",
    footer_privacy_point_1_title: "Strict per-space isolation",
    footer_privacy_point_1_text:
      "Your monitored competitors, captures, analyses and strategic notes remain strictly isolated within your organization.",
    footer_privacy_point_2_title: "Encryption & Access control",
    footer_privacy_point_2_text:
      "Exchanges are encrypted end-to-end, passwords are hashed server-side and sessions are protected.",
    footer_privacy_point_3_title: "Zero resale or cross-client mixing",
    footer_privacy_point_3_text:
      "No data entered or collected in your space is resold, exposed publicly or shared with other accounts.",
    footer_privacy_point_4_title: "Transparency & Deletion",
    footer_privacy_point_4_text:
      "Every piece of information shows its source and observation date. You keep full control of your exports and deletions.",
    footer_privacy_close: "Close",
    footer_privacy_create: "Create a protected space",
    footer_business_title: "Set up your project & Multi-currency Quote",
    footer_business_sub: "View plans and estimate your quote in Euro, Dollar, FCFA and Yen",
    footer_business_close: "Close",
    footer_currency: "Pricing EUR / USD / FCFA / JPY",
    footer_quote_title: "Custom quote simulator",
    footer_quote_competitors: "Competitors tracked",
    footer_quote_sources: "Pages / sources monitored",
    footer_quote_members: "Collaborators",
    footer_quote_freq: "Collection frequency",
    footer_quote_estimate: "Monthly quote estimate",
    footer_quote_per_month: "/ month",
    footer_quote_copy: "Copy quote",
    footer_quote_copied: "Copied!",
    footer_quote_open_space: "Open my space",
    footer_quote_prepare: "Prepare my quote",
    footer_contact_title: "Start your business deployment",
    footer_contact_company: "Company / Project",
    footer_contact_email: "Professional email",
    footer_contact_project: "Objectives & needs",
    footer_contact_company_placeholder: "Your company name",
    footer_contact_email_placeholder: "name@your-company.com",
    footer_contact_project_placeholder:
      "Target sector, number of entities or desired integrations…",
    footer_contact_error_company: "Please indicate your company or organization name.",
    footer_contact_error_email: "Please enter a valid professional email address.",
    footer_contact_quote_prepared: "Quote prepared for {company}",
    footer_contact_quote_est: "Estimated quote:",
    footer_contact_access: "access",
    footer_monthly: "Monthly",
    footer_annual: "Annual (-20%)",
    footer_saved_comparisons: "Saved comparisons",

    // --- Splash ---
    splash_boot_1: "Preparing watch space",
    splash_boot_2: "Calibrating interface",
    splash_boot_3: "{brand} platform ready",
    splash_access: "Access directly",

    // --- Onboarding / Guide ---
    onboarding_welcome: "Welcome · Onboarding guide",
    onboarding_discover: "Discover {brand} in 4 steps",
    onboarding_guide: "{brand} user guide",
    onboarding_skip: "Skip",
    onboarding_next: "Next",
    onboarding_prev: "Previous",
    onboarding_finish: "Finish onboarding",
    onboarding_understood: "Got it",
    onboarding_create_space: "Create a space",
    onboarding_step_1_title: "Qualify your company",
    onboarding_step_1_desc:
      "Specify your sector, offers and target markets in Company to contextualize syntheses and priorities.",
    onboarding_step_2_title: "Add your competitors",
    onboarding_step_2_desc:
      "Register your direct or emerging competitors, classify them by groups and assign a priority level.",
    onboarding_step_3_title: "Connect pages to monitor",
    onboarding_step_3_desc:
      "Add pricing, product, offer or news pages then launch your first real-time collection.",
    onboarding_quick_start: "Quick start of your space",
    onboarding_guide_full: "Full guide",

    // --- Auth ---
    auth_login_title: "Login",
    auth_signup_title: "Create an account",
    auth_email: "Professional email",
    auth_password: "Password",
    auth_confirm_password: "Confirm password",
    auth_company_name: "Company name",
    auth_website: "Website",
    auth_sector: "Business sector",
    auth_forgot_password: "Forgot password?",
    auth_no_account: "Don't have an account?",
    auth_have_account: "Already have an account?",

    // --- Common ---
    common_loading: "Loading…",
    common_error: "Error",
    common_success: "Success",
    common_save: "Save",
    common_cancel: "Cancel",
    common_delete: "Delete",
    common_edit: "Edit",
    common_view: "View",
    common_source: "Source",
    common_date: "Date",
    common_status: "Status",
    common_actions: "Actions",
  },
};

export function t(lang: Language, key: string, ...args: any[]): string {
  const segments = key.split(".");
  let obj: any = translations[lang] ?? translations.fr;
  for (const seg of segments) {
    obj = obj?.[seg];
  }
  if (obj === undefined || obj === null) {
    // Fallback to French if key missing in selected language
    let fallback: any = translations.fr;
    for (const seg of segments) {
      fallback = fallback?.[seg];
    }
    if (typeof fallback === "string") return fallback;
    return key;
  }
  let result: any = obj;
  if (typeof result === "function") {
    result = result(...args);
  }
  return String(result);
}