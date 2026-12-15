RÈGLE D'EXÉCUTION (MODE ÉCONOME & EFFICACE) : Garde 100 % des connexions Supabase, routes API et règles métier existantes intactes, sans données statiques ou fausses données dans les flux dynamiques. Va droit à l'essentiel, modifie uniquement les fichiers nécessaires et vérifie à la fin que `npx tsc --noEmit` et `npm run build` passent avec 0 erreur. Respecte la charte DYVOX7 (fond sombre profond, jaune signature #FACC15 mesuré, blanc contrasté, glassmorphism raffiné, lisible en mode sombre et clair, responsive mobile/tablette, zéro phrase technique/Supabase à l'écran).

1. **Acceptation obligatoire des conditions de confidentialité avant de continuer** :
   - Dès l'entrée sur l'application (si ce n'est pas encore accepté), affiche une modale glassmorphism bloquante présentant clairement les **Conditions de confidentialité** (avec accès lisible au texte complet).
   - Exige la validation explicite (case cochée + clic sur **« J'accepte les conditions de confidentialité »**) pour débloquer l'accès à l'application ; aucun contournement ni fermeture sans acceptation.
   - Enregistre l'acceptation de façon persistante (`localStorage` + métadonnée utilisateur/compte si disponible) afin que la modale ne s'affiche **qu'une seule fois**.

2. **Onboarding uniquement après création de compte à l'accès au dashboard (1 seule fois par nouvel utilisateur)** :
   - Ne déclenche **pas** le tour guidé d'onboarding sur la page d'accueil publique ni à chaque connexion d'un utilisateur déjà passé par l'onboarding.
   - Déclenche l'onboarding uniquement **après la création du compte** lorsque le nouvel utilisateur arrive / accède au **dashboard** pour la première fois (en marquant l'onboarding comme complété ou ignoré de façon persistante par utilisateur / compte / navigateur : ex. `marketscope_onboarding_done_<userId_ou_email>` + fallback localStorage).
   - Assure que l'onboarding n'apparaisse **qu'une seule fois** pour chaque nouvel utilisateur (tout en restant relançable manuellement depuis la section **Guide** si l'utilisateur le souhaite).

3. **Vérification finale** :
   - Lance `npx tsc --noEmit` puis `npm run build` et corrige toute erreur éventuelle jusqu'à obtenir 0 erreur. MERCI BEAUCOUP 