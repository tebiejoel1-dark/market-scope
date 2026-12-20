OBJECTIF : Appliquer les retours visuels et fonctionnels sur MarketScope (tout en conservant les connexions Supabase, l'auth, le scraping, l'IA, le rebranding Codorah / https://codorah.com/fr et 0 donnée mockée), puis réécrire les copies clés avec un style éditorial soigné (chiasme, tricolon, parataxe, queue en -ant, parallélisme négatif).

RÈGLES ABSOLUES :
- Ne casse aucune route API, authentification, RLS ou logique métier existante.
- Aucune donnée statique/mockée dans les flux dynamiques ; états vides propres.
- Vérifie à la fin : `npx tsc --noEmit` et `npm run build` (0 erreur).

1. **Corrections issues des captures (priorité haute)** :
   - **Liens fonctionnels** : vérifie et répare les liens « Découvrir toutes les fonctionnalités » (`/fonctionnalites`) et « Actualités du marché & courbes » (`/actualites` ou section dédiée) afin qu'ils naviguent sans erreur 404 ni blocage.
   - **Retrait de la 3D & intégration d'images** : retire la scène/composant 3D des étapes de la landing page (et remplace-le par des visuels/images propres et optimisés depuis `public/images/`, avec `object-cover` et ratios stables).
   - **Violet plus doux (« soft »)** : adoucis la palette violette (ex. `violet-500`/`violet-600` pour les CTA, `violet-300`/`violet-400` en lueur soft, fonds teintés subtils) en mode clair et sombre, tout en gardant un contraste lisible.
   - **Header / Navbar responsive** : allège et réorganise la barre de navigation (desktop, tablette, mobile) pour qu'aucun bouton ne soit coupé ni écrasé ; regroupe les actions secondaires dans le menu mobile/drawer.
   - **Coquille `/tarifs`** : corrige la répétition « de veille rythme de veille » dans le titre principal.

2. **Direction éditoriale & figures de style (à appliquer sur les titres/accroches clés de la landing et des sections)** :
   - **Chiasme** : ex. « Observer le marché, structurer l'écart ; structurer l'écart, décider juste. »
   - **Tricolon** : trois membres rythmés (ex. « Prix suivis, offres lues, signaux triés. »).
   - **Parataxe** : phrases courtes juxtaposées sans lourdeur (ex. « Les pages bougent. Les écarts s'additionnent. L'alerte tombe. »).
   - **Queue en -ant** : clôture participiale fluide (ex. « …en anticipant chaque bascule tarifaire. »).
   - **Parallélisme négatif** : opposition nette (ex. « Non pas du bruit brut, mais des preuves sourcées. »).
   - Répartis ces figures naturellement (sans en abuser au point de nuire à la clarté UX) sur le hero, les blocs de valeur et la section CTA finale.

3. **Vérification & build** :
   - Vérifie la responsivité (390px mobile, 768px tablette, 1280px+ desktop) en dark et light mode.
   - Lance `npx tsc --noEmit` et `npm run build` jusqu'à 0 erreur, puis liste les fichiers modifiés.