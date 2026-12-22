# MarketScope · Contrôle de la collecte et du tableau de bord

Essais du 20 décembre 2026 avec la version de production lancée en local et la base Supabase configurée. Les comptes temporaires, leurs espaces et leurs données de vérification ont été supprimés. Aucune mise en ligne, migration ou modification des droits d’accès.

## Parcours de collecte

| Source publique | Résultat observé |
| --- | --- |
| [Codorah](https://codorah.com/fr) | Texte et titre extraits. Les fourchettes du formulaire ne sont pas des tarifs. |
| [Vidéo TikTok](https://www.tiktok.com/@scout2015/video/6718335390845095173) | Auteur, légende et date du 27 juillet 2019. |
| [Profil TikTok](https://www.tiktok.com/@scout2015) | Collecte partielle annoncée. Seules les métadonnées publiques étaient accessibles. |
| [Boutique Chariow](https://e-library.mychariow.shop) | 13 offres, 7 montants distincts. |
| [Fiche Chariow](https://e-library.mychariow.shop/prd_fgyjfi) | Prix en vigueur de 3 500 XOF. Le prix barré et les recommandations variables sont écartés. |
| [Fiche Books to Scrape](https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html) | Une seule offre à 51,77 GBP. Les lignes de taxe et de rappel du prix sont conservées dans le texte uniquement. |

Un premier ajout par le formulaire a déclenché le scan de la fiche Chariow. Le scan global a ensuite créé cinq observations supplémentaires. Une deuxième lecture des six sources n’a ajouté aucune observation, alerte ou ligne tarifaire à contenu inchangé. Le rafraîchissement depuis les actualités a relu quatre sources. Les valeurs des sites peuvent évoluer.

Après ces passages, les contrôles en base ont retrouvé **17 captures, 6 événements, 6 analyses, 3 alertes, 15 offres et 15 lignes d’historique**. Les 15 offres correspondent aux 13 références de la boutique et aux deux fiches suivies séparément. Le contrôle a comparé le montant, la devise et la source de chaque offre à son historique.

Les courbes ont compté trois signaux de prix ou d’offre. Les contrôles ont couvert les périodes de 7, 14 et 30 jours et le filtre « Offres ». Le rapport enregistré comprenait six événements, quinze offres et six sources. L’export CSV contenait la fiche Chariow. Deux questions à l’assistant ont produit quatre messages persistés dans un même fil.

## Contrôles de l’application

- Inscription, connexion, consentement, guide d’accueil et absence de duplication de l’espace. Les routes protégées ont refusé les appels anonymes. Une requête de scan mal formée a été rejetée.
- Les 12 pages de l’espace connecté ont été ouvertes dans Chrome à 390 px sans débordement horizontal ni erreur JavaScript pendant le parcours. Les pages publiques principales ont été contrôlées à 390, 768 et 1 280 px dans les deux thèmes.
- Les essais isolés de `npm test` couvrent notamment la hausse puis le retour au prix initial, les périodicités, les homonymes, les demandes simultanées dans un même processus et la reprise après une écriture refusée sur chacune des six tables du traitement.
- `npm test` a réussi les 23 tests. `npx tsc --noEmit` et `npm run build` se sont terminés sans erreur, avec les 30 pages générées.

## Rendu du tableau de bord

Le fond, les cartes, la navigation, les filtres et les fenêtres de détail utilisent des surfaces translucides. Le mode de réduction de la transparence dispose d’un fond opaque. Ces effets restent limités à l’espace connecté à l’écran.

Les contrôles du tableau de bord couvrent les thèmes clair et sombre à 320, 390, 768, 1 280 et 1 440 px. Ils portent sur les quatre vues, le changement de période, le filtrage du journal, l’ouverture d’une observation, le menu mobile et le formulaire des sources.

## Limites

La collecte porte sur les pages publiques accessibles au moment de l’appel. Une page protégée, dynamique ou inaccessible peut donner un résultat partiel ou en erreur. L’analyse et l’assistant utilisent les règles du projet. Aucune transcription vidéo n’est effectuée. Ces essais couvrent les scans déclenchés par l’application. Aucun planificateur autonome de collecte ni envoi de courriel n’a été vérifié.

Le catalogue ne contient aucune formule active et la base refuse la lecture anonyme de `subscription_plans`. Les pages conservent leur état d’indisponibilité et le simulateur de devis. Les données historiques des espaces existants n’ont pas été réécrites.

---

<details>
<summary>Archive du précédent contrôle</summary>

## Vérification antérieure de la refonte

Essais du 20 décembre 2026 sur la version de production lancée localement, avec la base Supabase configurée dans le projet. Aucune mise en ligne n’a été effectuée.

| Contrôle | Résultat |
| --- | --- |
| `npm test` | 8 tests sur 8 réussis, aucun test ignoré |
| `npx tsc --noEmit` | Aucune erreur TypeScript |
| `npm run build` | Compilation réussie, 30 pages sur 30 générées |

## Parcours contrôlés localement

- Le premier affichage de l’animation de démarrage, la validation des conditions, le clic sur « Créer mon espace » et le retour à l’accueil sans nouvelle animation ont été contrôlés dans Chromium.
- Les essais couvrent aussi les menus, le passage du français à l’anglais, les quatre étapes au défilement et les liens vers les fonctionnalités, les actualités et les tarifs.
- Les vérifications visuelles couvrent les modes clair et sombre à 390, 768 et 1 280 px. L’accueil a aussi été testé à 320 et 1 024 px.
- À 390, 768 et 1 280 px, le défilement vers le bas, la remontée et le saut direct de la première à la dernière étape ont activé une seule étape à la fois, celle attendue.
- Les tests avec un compte temporaire couvrent l’inscription, la connexion, le guide de démarrage, le tableau de bord vide puis alimenté, les quatre vues, le filtre du journal, les détails d’une observation et le téléchargement CSV.
- La route de collecte refuse une requête sans session. Avec une session, trois sources publiques ont généré trois observations et trois analyses. Une seconde lecture à contenu identique n’a créé aucun doublon. Les actualités et l’assistant ont répondu sur ce même espace.
- À 390 px, la fenêtre d’ajout de source est centrée et les liens des analyses reviennent à la ligne. Aucun débordement horizontal n’a été mesuré sur les pages connectées contrôlées. Le compte de test et son espace de travail ont été supprimés après les essais.

## Exemples de collecte

| Source publique | Résultat pendant le contrôle |
| --- | --- |
| [Site de Codorah](https://codorah.com/fr) | Texte et titre extraits. Les fourchettes de budget du formulaire ont été écartées. |
| [Vidéo TikTok](https://www.tiktok.com/@scout2015/video/6718335390845095173) | Auteur, légende et date de publication extraits. |
| [Profil TikTok](https://www.tiktok.com/@scout2015) | Métadonnées publiques uniquement lors du test. L’application signale une collecte partielle. |
| [Boutique Chariow](https://e-library.mychariow.shop) | 13 offres et 7 montants distincts au moment du test. |
| [Fiche Chariow](https://e-library.mychariow.shop/prd_fgyjfi) | Le prix de vente de 3 500 XOF a été enregistré avec son historique. Le prix barré a été écarté. |

Les valeurs ci-dessus proviennent des essais et peuvent évoluer. Les tests de régression utilisent des exemples isolés du produit et ne contactent pas les sites. Les pages privées, protégées ou entièrement rendues par JavaScript peuvent ne fournir aucune information exploitable. Le traitement TikTok porte sur les textes et les métadonnées publiques, sans transcription vidéo. Lorsque la page ne fournit pas assez de texte, le collecteur peut demander les informations que TikTok expose via [oEmbed](https://developers.tiktok.com/docs/en/embed-creator-profiles/).

## Catalogue de formules

La base connectée ne contenait aucune formule active pendant les essais. Elle refuse la lecture anonyme de `subscription_plans`. Les pages affichent un état d’indisponibilité dans ce cas et gardent le simulateur de devis accessible. Aucune politique RLS ni permission de la base n’a été modifiée. Pour publier les formules à l’avenir, il faudra vérifier l’autorisation de lecture publique des seules formules actives et renseigner le catalogue.

## Fichiers concernés

### Modifiés

- `.gitignore`
- `app/api/sources/scan/route.ts`
- `app/auth/login/page.tsx`
- `app/auth/signup/page.tsx`
- `app/dashboard/analyses/page.tsx`
- `app/dashboard/page.tsx`
- `app/dashboard/sources/page.tsx`
- `app/entreprise/page.tsx`
- `app/globals.css`
- `app/icon.svg`
- `app/layout.tsx`
- `app/offres/page.tsx`
- `app/tarifs/page.tsx`
- `app/template.tsx`
- `components/dashboard/onboarding-guide.tsx`
- `components/landing/SplashScreen.tsx`
- `components/landing/home-landing-client.tsx`
- `components/layout/dashboard-shell.tsx`
- `components/layout/public-header.tsx`
- `components/layout/sidebar.tsx`
- `components/legal/first-visit-gate.tsx`
- `components/pricing/pricing-currency-grid.tsx`
- `components/providers/client-theme-provider.tsx`
- `components/providers/theme-provider.tsx`
- `components/ui/brand-logo.tsx`
- `components/ui/glassy-dashboard.tsx`
- `lib/scrape-processor.ts`
- `lib/scraper.ts`
- `lib/supabase/admin.ts`
- `lib/supabase/server.ts`
- `lib/translations.ts`
- `next.config.js`
- `package-lock.json`
- `package.json`
- `public/brand-mark.svg`
- `public/icon-192x192.png`
- `public/icon-512x512.png`
- `public/manifest.json`
- `tailwind.config.ts`
- `tsconfig.json`

### Ajoutés

- `app/offres/content.tsx`
- `app/tarifs/content.tsx`
- `components/landing/landing.module.css`
- `components/landing/signal-waves.tsx`
- `lib/supabase/plans.ts`
- `tests/scraper.test.ts`
- `verification.md`

### Retiré

- `components/landing/MarketScope3DExperience.tsx`

</details>
