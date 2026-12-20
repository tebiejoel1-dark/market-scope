# MarketScope · Vérification de la refonte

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
