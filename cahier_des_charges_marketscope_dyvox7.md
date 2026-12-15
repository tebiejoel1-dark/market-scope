# CAHIER DES CHARGES FONCTIONNEL

## Plateforme SaaS d'intelligence concurrentielle et de veille du marché

**Nom de travail : MarketScope**\
**Client : DYVOX7**\
**Version : 1.0**\
**Document de cadrage destiné à la conception et au développement du
produit**

------------------------------------------------------------------------

## 1. Présentation du projet

### 1.1. Contexte

Nous souhaitons disposer d'une plateforme en ligne qui nous aide à mieux
comprendre les actions de nos concurrents et les évolutions de notre
marché.

Aujourd'hui, suivre plusieurs concurrents demande beaucoup de temps. Il
faut visiter régulièrement leurs sites web, consulter leurs pages de
tarifs, repérer les nouvelles offres, observer leurs communications,
suivre leurs annonces et comparer manuellement les informations
recueillies.

Ces recherches sont souvent dispersées entre plusieurs onglets,
documents, outils et notes. Il devient difficile de savoir ce qui a
réellement changé, à quelle date, quelle information est importante et
quelles décisions prendre à partir de ces observations.

Nous souhaitons donc une solution qui réalise une partie importante de
ce travail de veille, rassemble les informations utiles et nous aide à
comprendre les évolutions observées.

La plateforme devra utiliser l'intelligence artificielle pour faciliter
l'analyse et la synthèse des informations. Elle ne devra pas se limiter
à envoyer des alertes lorsqu'une page change : elle devra aider
l'utilisateur à comprendre la portée d'un changement et à identifier les
sujets qui méritent son attention.

### 1.2. Objectif général

Développer une plateforme SaaS d'intelligence concurrentielle permettant
à une entreprise de surveiller son environnement concurrentiel, de
détecter les changements importants, de comparer les offres du marché et
de recevoir des analyses compréhensibles et exploitables.

La plateforme doit permettre à un utilisateur de passer moins de temps à
rechercher des informations et davantage de temps à les exploiter.

### 1.3. Résultats attendus

À terme, un utilisateur doit pouvoir :

-   créer son espace de travail ;
-   définir son entreprise, son secteur et son marché ;
-   enregistrer les concurrents qu'il souhaite suivre ;
-   préciser les informations qu'il souhaite surveiller ;
-   retrouver les changements détectés au même endroit ;
-   comparer les offres et les positionnements de plusieurs concurrents
    ;
-   recevoir des alertes pertinentes ;
-   consulter des analyses générées à partir des informations collectées
    ;
-   poser des questions sur son environnement concurrentiel ;
-   recevoir des rapports périodiques pour suivre les évolutions du
    marché.

------------------------------------------------------------------------

## 2. Problème à résoudre

La solution doit répondre aux difficultés suivantes :

1.  **Manque de temps :** les équipes ne peuvent pas consulter
    quotidiennement tous les sites et canaux de leurs concurrents.
2.  **Informations dispersées :** les données sont réparties entre les
    sites web, les pages commerciales, les actualités, les bibliothèques
    publicitaires et d'autres sources publiques.
3.  **Difficulté à détecter les changements :** une modification de
    prix, une nouvelle offre ou une nouvelle fonctionnalité peut passer
    inaperçue.
4.  **Comparaison laborieuse :** comparer plusieurs concurrents
    nécessite souvent de réaliser manuellement des tableaux et des
    recherches.
5.  **Manque de contexte :** constater un changement ne suffit pas
    toujours à comprendre son importance.
6.  **Absence de suivi historique :** il est difficile de retrouver
    précisément ce qu'un concurrent proposait plusieurs semaines ou
    plusieurs mois auparavant.
7.  **Difficulté à transformer les observations en décisions :** les
    équipes ont besoin de synthèses et de pistes d'action, pas seulement
    d'une accumulation de liens.

La plateforme devra apporter une réponse concrète à ces difficultés.

------------------------------------------------------------------------

## 3. Utilisateurs concernés

La solution s'adresse principalement aux professionnels qui doivent
comprendre leur marché et suivre les entreprises concurrentes.

### 3.1. Responsable marketing / Product Marketer

Il souhaite suivre les offres, les prix, les campagnes, les messages
commerciaux et les nouveautés des concurrents afin d'adapter le
positionnement de son entreprise.

Ses besoins principaux :

-   savoir ce que les concurrents lancent ;
-   comparer les propositions de valeur ;
-   repérer les changements de tarifs ;
-   comprendre les arguments commerciaux utilisés par les concurrents ;
-   préparer des analyses et des rapports pour son équipe.

### 3.2. Responsable produit

Il souhaite suivre les nouvelles fonctionnalités, les évolutions des
produits concurrents et les changements de positionnement.

Ses besoins principaux :

-   identifier les nouvelles fonctionnalités ;
-   comparer les caractéristiques des produits ;
-   suivre les évolutions des pages produits ;
-   repérer les nouvelles offres ou formules ;
-   alimenter sa réflexion sur les évolutions de son propre produit.

### 3.3. Dirigeant / Responsable de l'entreprise

Il souhaite disposer d'une vision synthétique de son environnement
concurrentiel sans devoir effectuer lui-même toutes les recherches.

Ses besoins principaux :

-   consulter les mouvements importants du marché ;
-   identifier les menaces et opportunités possibles ;
-   recevoir un rapport périodique ;
-   comprendre les évolutions des principaux concurrents ;
-   disposer d'informations fiables pour orienter ses décisions.

### 3.4. Consultant / Agence marketing

Il suit plusieurs marchés et plusieurs entreprises pour le compte de
différents clients.

Ses besoins principaux :

-   gérer plusieurs espaces de veille ;
-   organiser les concurrents par client ou par projet ;
-   produire des rapports présentables ;
-   comparer les marchés ;
-   partager les résultats avec ses clients ou collaborateurs.

------------------------------------------------------------------------

## 4. Périmètre général du produit

La plateforme devra être organisée autour des grands ensembles
fonctionnels suivants :

1.  Gestion de l'espace de travail et des informations de l'entreprise.
2.  Gestion des concurrents.
3.  Surveillance des sources d'information.
4.  Détection et historique des changements.
5.  Suivi des prix et des offres.
6.  Analyse des campagnes et communications publiques.
7.  Comparaison concurrentielle.
8.  Analyse et synthèse par intelligence artificielle.
9.  Alertes et notifications.
10. Rapports et tableaux de bord.
11. Assistant conversationnel de veille.
12. Gestion des utilisateurs et des abonnements.

------------------------------------------------------------------------

## 5. Description détaillée des fonctionnalités

### 5.1. Création et configuration de l'espace de travail

Chaque client doit pouvoir créer un espace correspondant à son
entreprise ou à son activité.

Lors de la configuration initiale, il devra pouvoir renseigner :

-   le nom de son entreprise ;
-   son site web ;
-   son secteur d'activité ;
-   une description de ses produits ou services ;
-   les marchés ou pays sur lesquels il intervient ;
-   ses principales catégories de produits ou services ;
-   ses concurrents connus ;
-   les sujets qu'il souhaite surveiller.

L'utilisateur devra pouvoir modifier ces informations à tout moment.

La plateforme pourra s'appuyer sur ces informations pour mieux
contextualiser les analyses et les comparaisons.

### 5.2. Gestion des concurrents

L'utilisateur doit pouvoir ajouter les entreprises qu'il souhaite
surveiller.

Pour chaque concurrent, il devra pouvoir renseigner :

-   le nom de l'entreprise ;
-   son site web ;
-   son secteur d'activité ;
-   son pays ou marché principal ;
-   une description ;
-   les produits ou services à surveiller ;
-   les pages importantes à suivre ;
-   des notes personnelles.

L'utilisateur doit pouvoir modifier, désactiver, réactiver ou supprimer
un concurrent de sa liste.

La plateforme devra présenter une fiche par concurrent avec les
informations disponibles, les sources suivies, les derniers changements
détectés et l'historique de ses évolutions.

L'utilisateur devra pouvoir organiser ses concurrents en groupes, par
exemple :

-   concurrents directs ;
-   concurrents indirects ;
-   nouveaux acteurs ;
-   concurrents internationaux ;
-   concurrents à surveiller en priorité.

Il devra également être possible de définir un niveau de priorité pour
chaque concurrent.

### 5.3. Surveillance des sites web

L'utilisateur doit pouvoir sélectionner les pages d'un concurrent qu'il
souhaite surveiller.

Exemples de pages :

-   page d'accueil ;
-   page de présentation des produits ;
-   page des tarifs ;
-   page des fonctionnalités ;
-   page des offres et promotions ;
-   page de recrutement ;
-   blog ou actualités ;
-   page de présentation de l'entreprise.

La plateforme devra examiner régulièrement les pages suivies et détecter
les changements pertinents.

Les changements recherchés comprennent notamment :

-   apparition d'un nouveau produit ou service ;
-   disparition d'un produit ou service ;
-   modification d'un prix ;
-   modification d'une formule ou d'un abonnement ;
-   ajout ou suppression d'une fonctionnalité ;
-   changement d'une offre promotionnelle ;
-   modification d'un argument commercial ;
-   publication d'une nouvelle actualité ;
-   modification importante du contenu d'une page ;
-   changement d'un appel à l'action ou d'une proposition commerciale.

Les changements purement techniques ou sans intérêt commercial ne
devront pas encombrer inutilement le fil d'activité.

Pour chaque changement détecté, l'utilisateur devra pouvoir consulter :

-   le concurrent concerné ;
-   la page concernée ;
-   la date de détection ;
-   la nature du changement ;
-   un résumé de la modification ;
-   l'ancienne information lorsqu'elle est disponible ;
-   la nouvelle information ;
-   un accès à la source ;
-   une indication de l'importance du changement.

La plateforme devra conserver un historique permettant de retrouver les
changements précédents.

### 5.4. Suivi des prix et des offres commerciales

La plateforme devra proposer un espace consacré au suivi des tarifs et
des offres des concurrents.

L'objectif est de permettre à l'utilisateur de comprendre comment les
concurrents commercialisent leurs produits ou services.

Pour chaque offre identifiée, les informations suivantes devront être
présentées lorsqu'elles sont disponibles :

-   nom de l'offre ;
-   prix affiché ;
-   devise ;
-   périodicité de paiement ;
-   caractéristiques principales ;
-   fonctionnalités incluses ;
-   limites éventuelles ;
-   promotions affichées ;
-   conditions commerciales visibles ;
-   source de l'information ;
-   date de dernière observation.

L'utilisateur devra pouvoir consulter l'évolution des prix dans le
temps.

La plateforme devra notamment signaler :

-   une hausse de prix ;
-   une baisse de prix ;
-   la création d'une nouvelle formule ;
-   la suppression d'une formule ;
-   une modification des fonctionnalités incluses ;
-   l'apparition d'une promotion ;
-   la modification des conditions d'une offre.

Lorsque les informations ne sont pas disponibles ou ne peuvent pas être
confirmées, la plateforme devra le signaler plutôt que de présenter une
valeur supposée comme une donnée certaine.

### 5.5. Suivi des publicités et des communications marketing

La plateforme devra permettre de suivre les communications publicitaires
publiques des concurrents lorsque les sources le permettent.

L'objectif est de comprendre les messages et les offres que les
concurrents mettent en avant.

Les informations recherchées pourront inclure :

-   annonceur ;
-   texte publicitaire ;
-   visuel ou création disponible ;
-   plateforme de diffusion ;
-   date ou période d'observation lorsqu'elle est disponible ;
-   produit ou service mis en avant ;
-   offre commerciale associée ;
-   message principal ;
-   lien vers la source.

L'utilisateur devra pouvoir retrouver les publicités observées et les
classer par concurrent, période ou type d'offre.

La plateforme devra également permettre de repérer les nouveaux
messages, les nouvelles créations et les changements importants dans les
communications publiques.

Il ne s'agit pas de donner accès aux données privées des campagnes
publicitaires des concurrents, mais d'exploiter les informations
publiquement consultables ou accessibles par des moyens autorisés.

### 5.6. Suivi des actualités et des mouvements des concurrents

La plateforme devra aider l'utilisateur à suivre les événements
importants concernant les entreprises concurrentes.

Exemples d'événements :

-   lancement d'un produit ;
-   lancement d'un nouveau service ;
-   ouverture d'un nouveau marché ;
-   partenariat ;
-   acquisition ou fusion annoncée ;
-   changement de direction annoncé publiquement ;
-   levée de fonds ;
-   recrutement sur des postes stratégiques ;
-   changement de positionnement ;
-   nouvelle implantation ;
-   annonce importante concernant l'entreprise.

Les informations pourront provenir des sites officiels, des blogs, des
communiqués, des médias et d'autres sources accessibles.

Pour chaque actualité, la plateforme devra présenter :

-   le titre ;
-   le concurrent concerné ;
-   la date de publication lorsqu'elle est disponible ;
-   la source ;
-   un résumé ;
-   la catégorie de l'événement ;
-   les raisons pour lesquelles cet événement peut intéresser
    l'utilisateur.

L'utilisateur devra pouvoir enregistrer une actualité, la marquer comme
importante ou la retrouver ultérieurement.

### 5.7. Fil central des changements détectés

La plateforme devra disposer d'un fil d'activité qui rassemble les
changements détectés chez tous les concurrents suivis.

Ce fil constituera l'un des principaux espaces de travail de
l'utilisateur.

Chaque élément devra afficher clairement :

-   le concurrent concerné ;
-   le type de changement ;
-   la date ;
-   un résumé ;
-   le niveau d'importance ;
-   la source ;
-   un accès au détail.

L'utilisateur devra pouvoir :

-   filtrer par concurrent ;
-   filtrer par catégorie ;
-   filtrer par période ;
-   afficher uniquement les changements importants ;
-   rechercher un mot ou un sujet ;
-   marquer un élément comme lu ou non lu ;
-   enregistrer un élément ;
-   ajouter une note ;
-   partager ou exporter une information.

La plateforme devra éviter de présenter plusieurs fois le même
changement lorsqu'il est détecté sur plusieurs passages de collecte.

### 5.8. Analyse des changements par intelligence artificielle

C'est une fonctionnalité centrale du produit.

La plateforme devra utiliser l'intelligence artificielle pour expliquer
les changements détectés et aider l'utilisateur à en comprendre les
conséquences possibles.

Pour chaque changement important, l'analyse devra essayer de répondre
aux questions suivantes :

1.  Que s'est-il passé ?
2.  Qu'est-ce qui a changé par rapport à la situation précédente ?
3.  Pourquoi ce changement mérite-t-il l'attention ?
4.  Quel segment de marché ou quel type de client peut être concerné ?
5.  Quelles conséquences possibles cela pourrait-il avoir pour
    l'entreprise de l'utilisateur ?
6.  Quelles actions pourrait-il être pertinent d'étudier ?

Exemple :

Un concurrent réduit le prix de son abonnement principal.

La plateforme ne doit pas simplement afficher la baisse de prix. Elle
devra présenter une analyse indiquant que cette modification peut
renforcer son attractivité auprès des clients sensibles au prix, tout en
invitant l'utilisateur à comparer les fonctionnalités et les conditions
des deux offres.

Les analyses devront clairement distinguer :

-   les faits observés ;
-   les interprétations ;
-   les hypothèses ;
-   les recommandations possibles.

Chaque analyse devra permettre de retrouver les informations et les
sources sur lesquelles elle s'appuie.

L'utilisateur devra pouvoir indiquer si une analyse est pertinente,
incorrecte ou insuffisante.

### 5.9. Comparateur de concurrents

La plateforme devra proposer un espace permettant de comparer plusieurs
concurrents.

L'utilisateur devra pouvoir sélectionner les entreprises qu'il souhaite
comparer.

Les comparaisons pourront porter sur :

-   les produits et services ;
-   les prix ;
-   les formules commerciales ;
-   les fonctionnalités ;
-   les avantages mis en avant ;
-   les publics ciblés ;
-   les marchés couverts ;
-   les offres promotionnelles ;
-   les messages commerciaux ;
-   les nouveautés récentes.

Les résultats devront être présentés de manière compréhensible.

L'utilisateur devra pouvoir identifier rapidement :

-   les caractéristiques communes ;
-   les différences ;
-   les avantages apparents de chaque offre ;
-   les informations manquantes ;
-   les changements récents.

La comparaison devra pouvoir être exportée ou intégrée dans un rapport.

### 5.10. Tableau de bord stratégique

La plateforme devra proposer un tableau de bord donnant une vision
synthétique de l'environnement concurrentiel.

Les informations attendues comprennent notamment :

-   nombre de concurrents suivis ;
-   nombre de sources surveillées ;
-   changements détectés sur une période ;
-   changements importants ;
-   nouvelles offres identifiées ;
-   évolutions de prix ;
-   nouvelles fonctionnalités annoncées ;
-   actualités importantes ;
-   concurrents les plus actifs ;
-   tendances observées.

L'utilisateur devra pouvoir choisir une période d'analyse.

Le tableau de bord devra mettre en évidence les informations nécessitant
son attention, sans transformer l'interface en accumulation de chiffres
et de graphiques.

### 5.11. Assistant conversationnel de veille

La plateforme devra proposer un assistant avec lequel l'utilisateur
pourra interroger les informations disponibles dans son espace de
travail.

Exemples de questions :

-   Quelles sont les principales nouveautés de mes concurrents cette
    semaine ?
-   Quel concurrent a récemment modifié ses tarifs ?
-   Compare les offres de A et B.
-   Quelles fonctionnalités ont été ajoutées par mes concurrents au
    cours des 30 derniers jours ?
-   Quels concurrents semblent se positionner sur le marché des grandes
    entreprises ?
-   Quels sont les changements les plus importants depuis le mois
    dernier ?
-   Résume les principales évolutions du marché.
-   Quels sujets devrais-je examiner en priorité ?
-   Quels sont les avantages commerciaux que mes concurrents mettent le
    plus en avant ?

L'assistant devra s'appuyer sur les informations disponibles dans
l'espace de travail de l'utilisateur.

Lorsqu'il répond, il devra fournir les sources qui permettent de
retrouver les informations utilisées.

S'il ne dispose pas de suffisamment d'informations pour répondre
correctement, il devra le signaler.

L'utilisateur devra pouvoir consulter les échanges précédents et
reprendre une analyse.

### 5.12. Rapports automatiques

La plateforme devra permettre de générer des rapports de veille.

L'utilisateur devra pouvoir choisir :

-   le ou les concurrents concernés ;
-   la période ;
-   les catégories d'informations à inclure ;
-   le niveau de détail ;
-   les informations qu'il souhaite mettre en avant.

Les rapports pourront contenir :

-   un résumé exécutif ;
-   les principaux changements détectés ;
-   les évolutions tarifaires ;
-   les nouvelles offres ;
-   les nouveautés produits ;
-   les actualités importantes ;
-   les analyses de l'IA ;
-   les opportunités ou risques possibles ;
-   les sources consultées.

L'utilisateur devra pouvoir générer un rapport à la demande et
programmer des rapports périodiques, notamment hebdomadaires et
mensuels.

Les rapports devront pouvoir être consultés dans la plateforme et
exportés dans un format facilement partageable, notamment PDF.

### 5.13. Alertes et notifications

La plateforme devra permettre à l'utilisateur de recevoir des
notifications lorsqu'un changement important est détecté.

Les notifications pourront concerner :

-   une modification de prix ;
-   une nouvelle offre ;
-   une nouvelle fonctionnalité ;
-   une actualité importante ;
-   une campagne publicitaire nouvellement observée ;
-   un changement important sur une page suivie ;
-   une évolution jugée pertinente par rapport aux sujets surveillés.

L'utilisateur devra pouvoir définir les catégories d'alertes qu'il
souhaite recevoir et leur fréquence.

Il devra pouvoir choisir entre les notifications immédiates et les
récapitulatifs périodiques, selon les possibilités proposées par le
produit.

Chaque notification devra renvoyer vers le détail de l'information
concernée.

### 5.14. Recherche globale

La plateforme devra proposer une recherche permettant de retrouver
rapidement les informations disponibles.

La recherche devra pouvoir porter sur :

-   les concurrents ;
-   les produits ;
-   les offres ;
-   les prix ;
-   les changements détectés ;
-   les actualités ;
-   les publicités observées ;
-   les rapports ;
-   les notes personnelles.

Les résultats devront pouvoir être filtrés par catégorie, concurrent et
période.

### 5.15. Notes et espace de travail collaboratif

L'utilisateur devra pouvoir ajouter des notes personnelles aux
informations détectées.

Il devra également pouvoir :

-   enregistrer une information pour la retrouver plus tard ;
-   ajouter un commentaire ;
-   associer une observation à un concurrent ;
-   partager une analyse avec les membres de son espace ;
-   créer une liste de sujets à examiner ;
-   marquer une information comme traitée.

L'objectif est de permettre à une équipe de travailler à partir des
mêmes informations et de conserver ses réflexions.

### 5.16. Gestion des utilisateurs et de l'espace de travail

Une entreprise pourra inviter plusieurs collaborateurs à rejoindre son
espace.

Les besoins comprennent :

-   invitation d'un collaborateur ;
-   consultation de la liste des membres ;
-   gestion des informations du compte ;
-   gestion des préférences de notification ;
-   organisation du travail par équipe ou projet lorsque cela est
    nécessaire.

Les possibilités d'accès et les niveaux de responsabilité devront être
adaptés aux différents profils d'utilisateurs.

### 5.17. Gestion des abonnements

La solution étant destinée à être commercialisée sous forme de SaaS,
elle devra prévoir un espace permettant à chaque entreprise de consulter
son abonnement.

L'utilisateur devra pouvoir :

-   consulter son offre actuelle ;
-   connaître les limites associées à son offre ;
-   consulter sa consommation ;
-   changer de formule ;
-   consulter ses factures ;
-   mettre à jour les informations de facturation ;
-   gérer le renouvellement de son abonnement.

La plateforme devra prévoir plusieurs formules commerciales.

Les limites pourront notamment concerner :

-   le nombre de concurrents suivis ;
-   le nombre de pages surveillées ;
-   la fréquence des collectes ;
-   le volume d'analyses IA ;
-   le nombre de rapports ;
-   le nombre de collaborateurs.

Les modalités précises des offres et des tarifs seront définies après
l'étude du marché.

------------------------------------------------------------------------

## 6. Parcours utilisateur principal

Le parcours suivant représente l'expérience que nous souhaitons proposer
à un nouveau client.

### Étape 1 : inscription

L'utilisateur crée son compte et accède à la plateforme.

### Étape 2 : configuration de son entreprise

Il renseigne son entreprise, son secteur, ses produits, ses marchés et
les sujets qu'il souhaite surveiller.

### Étape 3 : ajout des concurrents

Il ajoute les entreprises qu'il souhaite suivre en renseignant leurs
sites et les informations connues.

### Étape 4 : sélection des éléments à surveiller

Il choisit les pages, les offres, les prix et les sujets qui
l'intéressent.

### Étape 5 : première collecte

La plateforme commence à rechercher les informations disponibles et
constitue une première base de référence.

L'utilisateur doit pouvoir comprendre quelles sources ont été prises en
compte et quelles informations n'ont pas pu être obtenues.

### Étape 6 : consultation des résultats

Il accède à son tableau de bord et au fil des changements détectés.

### Étape 7 : analyse

Il consulte les explications générées par l'IA, compare les concurrents
et pose des questions à l'assistant.

### Étape 8 : exploitation

Il enregistre les informations importantes, partage ses observations et
génère des rapports.

### Étape 9 : suivi continu

La plateforme poursuit la surveillance et informe l'utilisateur des
nouvelles évolutions.

------------------------------------------------------------------------

## 7. Exemples de scénarios d'utilisation

### Scénario A : une entreprise découvre une baisse de prix chez un concurrent

Une entreprise suit quatre concurrents.

L'un d'eux réduit le prix de son offre principale.

La plateforme détecte le changement, conserve l'ancien prix et présente
le nouveau prix avec la date et la source.

L'utilisateur reçoit une alerte, consulte l'analyse et compare les
offres concernées.

Il peut ensuite enregistrer cette observation et l'intégrer dans son
prochain rapport.

### Scénario B : une nouvelle fonctionnalité est lancée

Un concurrent ajoute une fonctionnalité à son produit.

La plateforme détecte l'évolution sur sa page produit, présente la
différence entre l'ancienne et la nouvelle version et classe l'événement
comme une nouveauté produit.

L'assistant explique à quels besoins cette fonctionnalité semble
répondre, en distinguant les informations confirmées de son
interprétation.

### Scénario C : une agence prépare une analyse pour un client

Une agence marketing crée un espace de veille pour un client.

Elle ajoute plusieurs concurrents, suit leurs tarifs, leurs offres et
leurs communications publiques.

À la fin du mois, elle génère un rapport présentant les principales
évolutions et les observations utiles pour son client.

### Scénario D : un dirigeant souhaite comprendre son marché

Un dirigeant ouvre son tableau de bord et demande à l'assistant :

« Quelles sont les trois évolutions concurrentielles les plus
importantes de ce mois et pourquoi devrais-je m'y intéresser ? »

L'assistant prépare une synthèse à partir des informations collectées,
avec les sources correspondantes.

### Scénario E : une information est incorrecte

La plateforme signale une modification de prix qui ne correspond pas à
la réalité, par exemple parce qu'une page présente un ancien tarif dans
un contenu secondaire.

L'utilisateur doit pouvoir signaler l'erreur.

Cette remontée doit permettre d'améliorer la qualité des informations et
d'éviter, autant que possible, la répétition de ce type d'erreur.

------------------------------------------------------------------------

## 8. Sources d'information à étudier

Nous souhaitons que la plateforme puisse exploiter plusieurs catégories
de sources.

Les sources suivantes constituent des pistes de travail. Leur
disponibilité, leurs conditions d'utilisation, leurs possibilités
d'accès et leurs limites devront être étudiées.

  -----------------------------------------------------------------------
  Catégorie               Exemples de sources     Informations
                                                  recherchées
  ----------------------- ----------------------- -----------------------
  Sites officiels         Sites des concurrents   Produits, prix, offres,
                                                  fonctionnalités

  Actualités              Blogs, communiqués,     Lancements,
                          médias                  partenariats,
                                                  évolutions

  Publicités              Meta Ad Library         Créations et messages
                                                  publicitaires publics

  Publicités              Google Ads Transparency Annonces et
                          Center                  informations publiques
                                                  disponibles

  Référencement           Outils et données SEO   Visibilité, mots-clés
                          accessibles             et positionnement

  Recrutement             Pages carrières,        Nouveaux postes et
                          annonces publiques      évolutions possibles

  Réseaux sociaux         Publications            Communications et
                          accessibles             annonces

  Avis                    Plateformes d'avis      Retours et
                          accessibles             insatisfactions
                                                  exprimés publiquement
  -----------------------------------------------------------------------

Nous souhaitons privilégier les sources qui fournissent des informations
vérifiables et régulièrement actualisées.

La plateforme ne doit pas prétendre disposer d'une information qu'elle
n'a pas réellement obtenue.

Lorsqu'une source n'est plus accessible ou qu'une collecte échoue, cette
situation devra être visible dans l'espace de suivi.

------------------------------------------------------------------------

## 9. Qualité et fiabilité des informations

La qualité des informations est essentielle pour que nous puissions
faire confiance à la plateforme.

Nous attendons notamment les comportements suivants :

-   chaque information importante doit être associée à une source ;
-   les dates de publication et de détection doivent être distinguées
    lorsqu'elles sont disponibles ;
-   les anciennes et nouvelles valeurs doivent être présentées
    lorsqu'une modification est détectée ;
-   les informations incertaines doivent être identifiées comme telles ;
-   les analyses de l'IA ne doivent pas être présentées comme des faits
    ;
-   les doublons doivent être limités ;
-   les informations obsolètes doivent pouvoir être identifiées ;
-   les erreurs de collecte doivent être signalées ;
-   les informations manquantes ne doivent pas être remplacées par des
    données inventées.

La plateforme devra permettre à l'utilisateur de retrouver l'origine
d'une information et de vérifier son contenu.

------------------------------------------------------------------------

## 10. Périmètre du MVP

Nous souhaitons obtenir une première version utilisable rapidement, sans
chercher à intégrer immédiatement toutes les fonctionnalités
imaginables.

Le MVP devra permettre à une entreprise de suivre quelques concurrents
et de comprendre leurs principaux changements.

### 10.1. Fonctionnalités indispensables pour la première version

1.  Création d'un espace de travail.
2.  Configuration de l'entreprise.
3.  Ajout et gestion des concurrents.
4.  Ajout des sites et pages à surveiller.
5.  Collecte périodique des informations disponibles.
6.  Détection des modifications importantes.
7.  Historique des changements.
8.  Suivi des prix et des offres lorsque ces données sont accessibles.
9.  Fil central des changements.
10. Analyse des changements par IA.
11. Comparaison de plusieurs concurrents.
12. Tableau de bord synthétique.
13. Notifications sur les changements importants.
14. Génération d'un rapport de veille.
15. Présentation des sources associées aux informations.

### 10.2. Fonctionnalités à prévoir dans une évolution ultérieure

-   suivi plus avancé des bibliothèques publicitaires ;
-   suivi de plusieurs réseaux sociaux selon les accès disponibles ;
-   analyses SEO approfondies ;
-   analyse plus avancée des avis clients ;
-   assistant conversationnel enrichi ;
-   rapports personnalisables ;
-   collaboration avancée entre équipes ;
-   gestion de plusieurs clients pour les agences ;
-   recommandations stratégiques plus poussées ;
-   intégrations avec des outils professionnels ;
-   API destinée aux clients et partenaires.

Le périmètre exact de la première version devra être confirmé après
l'étude des sources et des besoins utilisateurs.

------------------------------------------------------------------------

## 11. Exigences relatives à l'expérience utilisateur

Nous souhaitons une plateforme professionnelle, claire et facile à
prendre en main.

L'utilisateur doit pouvoir comprendre rapidement :

-   quels concurrents sont suivis ;
-   quelles sources sont surveillées ;
-   ce qui a changé récemment ;
-   quelles informations méritent son attention ;
-   pourquoi une information est importante ;
-   où retrouver les preuves et les sources ;
-   quelles actions il peut effectuer ensuite.

Les informations doivent être organisées de manière logique. Les alertes
importantes doivent être faciles à distinguer des observations
secondaires.

La plateforme devra être utilisable sur ordinateur, tablette et
téléphone.

L'expérience doit rester fluide même lorsque l'utilisateur suit
plusieurs concurrents et consulte un historique important.

### 11.1. Identité visuelle

L'interface devra respecter la charte graphique officielle de DYVOX7.

Les éléments à respecter sont notamment :

-   l'identité sombre de la marque ;
-   le jaune signature de DYVOX7 ;
-   le blanc ;
-   une typographie forte et lisible ;
-   une présentation premium, épurée et professionnelle ;
-   une hiérarchie visuelle claire ;
-   des espaces bien maîtrisés ;
-   une utilisation mesurée des couleurs d'accentuation.

Le logo et les ressources graphiques officiels disponibles devront être
utilisés.

La plateforme ne doit pas donner l'impression d'un tableau de bord
générique assemblé à partir de composants sans cohérence avec l'identité
de DYVOX7.

------------------------------------------------------------------------

## 12. Résultats et indicateurs attendus

La plateforme devra permettre de mesurer son utilité.

Les indicateurs suivants sont souhaités :

-   nombre de concurrents suivis ;
-   nombre de sources actives ;
-   nombre de changements détectés ;
-   nombre de changements jugés importants ;
-   répartition des changements par catégorie ;
-   évolution des prix observés ;
-   nombre de nouvelles offres détectées ;
-   fréquence des nouveautés chez chaque concurrent ;
-   nombre de rapports générés ;
-   nombre d'alertes consultées ;
-   nombre d'informations enregistrées par les utilisateurs.

Nous souhaitons également pouvoir apprécier la qualité du service à
travers :

-   la pertinence des changements détectés ;
-   la proportion d'alertes réellement utiles ;
-   le nombre de doublons ;
-   la fréquence des erreurs de collecte ;
-   la qualité des analyses générées ;
-   la fraîcheur des informations disponibles.

------------------------------------------------------------------------

## 13. Critères de validation du produit

Nous considérerons que la première version répond à nos attentes lorsque
les situations suivantes pourront être démontrées.

### Cas de validation 1 : configuration

Un nouvel utilisateur peut créer son espace, renseigner son entreprise
et ajouter plusieurs concurrents.

### Cas de validation 2 : surveillance

L'utilisateur peut ajouter des pages à surveiller et retrouver les
informations collectées.

### Cas de validation 3 : détection

Lorsqu'une modification pertinente apparaît sur une page suivie, la
plateforme peut la détecter et présenter la différence.

### Cas de validation 4 : historique

L'utilisateur peut retrouver les observations précédentes et comprendre
l'évolution d'une information.

### Cas de validation 5 : analyse

Un changement détecté peut être expliqué par l'IA, avec les éléments
sources permettant de vérifier l'analyse.

### Cas de validation 6 : comparaison

L'utilisateur peut comparer plusieurs concurrents sur les informations
disponibles.

### Cas de validation 7 : alertes

Un changement important peut déclencher une notification et renvoyer
vers son détail.

### Cas de validation 8 : rapport

L'utilisateur peut générer un rapport contenant les principales
évolutions d'une période donnée.

### Cas de validation 9 : utilisation réelle

Une entreprise pilote peut utiliser la plateforme pour suivre ses
concurrents et retrouver des informations qui lui sont utiles dans son
activité.

------------------------------------------------------------------------

## 14. Contraintes et points d'attention

Plusieurs éléments devront être pris en compte pendant la réalisation.

### 14.1. Disponibilité des données

Toutes les entreprises ne publient pas les mêmes informations. Certaines
pages peuvent être difficiles à consulter ou évoluer fréquemment.

La plateforme devra donc présenter clairement les informations
réellement disponibles.

### 14.2. Coût des traitements

La collecte régulière, l'analyse par intelligence artificielle, le
stockage et les notifications peuvent entraîner des coûts.

Le produit devra être conçu de manière à permettre une exploitation
économiquement viable avec plusieurs niveaux d'abonnement.

### 14.3. Pertinence des alertes

Une plateforme qui envoie trop de notifications inutiles risque de ne
plus être consultée.

Nous souhaitons privilégier la pertinence des informations plutôt que la
quantité d'alertes.

### 14.4. Évolution du produit

La plateforme doit pouvoir accueillir de nouvelles sources, de nouveaux
types d'informations et de nouvelles fonctionnalités au fur et à mesure
de son évolution.

### 14.5. Accès aux sources

Les possibilités de collecte varient selon les plateformes. Les sources,
API et méthodes d'accès devront être étudiées avant leur intégration.
Les données privées ou non accessibles ne doivent pas être considérées
comme disponibles.

------------------------------------------------------------------------

## 15. Étude préalable attendue avant le développement

Avant de commencer la réalisation complète, nous souhaitons que le
projet fasse l'objet d'une étude.

Cette étude devra notamment comprendre :

1.  Une analyse des besoins des utilisateurs ciblés.
2.  L'identification des profils de clients les plus susceptibles de
    payer.
3.  Une étude d'au moins cinq solutions concurrentes.
4.  Une comparaison de leurs fonctionnalités et de leurs
    positionnements.
5.  L'identification des limites ou besoins insuffisamment couverts par
    les solutions existantes.
6.  Une étude des sources de données et de leurs conditions d'accès.
7.  Une estimation des coûts liés à la collecte et à l'intelligence
    artificielle.
8.  Une proposition de périmètre MVP.
9.  Une proposition de modèle économique.
10. Une liste des risques et des difficultés prévisibles.

Cette étape devra permettre de vérifier que le produit répond à un
besoin réel et qu'il peut être commercialisé.

------------------------------------------------------------------------

## 16. Test auprès de futurs utilisateurs

Nous ne souhaitons pas développer le produit uniquement sur la base
d'hypothèses.

Il faudra identifier des professionnels qui effectuent déjà de la veille
concurrentielle et comprendre leur manière actuelle de travailler.

L'étude devra chercher à répondre aux questions suivantes :

-   Comment surveillent-ils leurs concurrents aujourd'hui ?
-   À quelle fréquence réalisent-ils cette veille ?
-   Quelles informations recherchent-ils en priorité ?
-   Quels outils utilisent-ils ?
-   Combien de temps consacrent-ils à cette activité ?
-   Quelles difficultés rencontrent-ils ?
-   Quelles informations leur manquent ?
-   Quelles erreurs ou omissions peuvent avoir des conséquences sur leur
    activité ?
-   Quelle valeur attribueraient-ils à une solution automatisée ?
-   Seraient-ils prêts à payer pour cette solution ?
-   Quel budget ou quelle formule leur semblerait acceptable ?

Nous souhaitons que ces échanges reposent autant que possible sur des
exemples récents de tâches réellement effectuées par les personnes
interrogées.

Un premier test pourra être réalisé avec un périmètre limité,
éventuellement à l'aide d'un service manuel ou d'une démonstration. Il
faudra ensuite mesurer le temps nécessaire, les erreurs rencontrées,
l'utilité des résultats et l'intérêt des utilisateurs pour une poursuite
payante.

------------------------------------------------------------------------

## 17. Livrables attendus

À la fin du projet, nous souhaitons disposer des éléments suivants :

### Étude et conception

-   étude du besoin ;
-   analyse concurrentielle ;
-   identification des utilisateurs cibles ;
-   cahier des charges fonctionnel détaillé ;
-   définition du périmètre MVP ;
-   parcours utilisateurs ;
-   maquettes des principales interfaces ;
-   présentation des choix techniques et de leur justification.

### Réalisation

-   plateforme web fonctionnelle ;
-   espace de travail entreprise ;
-   gestion des concurrents ;
-   système de surveillance des sources retenues ;
-   détection et historique des changements ;
-   analyse par intelligence artificielle ;
-   comparateur ;
-   tableau de bord ;
-   système d'alertes ;
-   génération de rapports.

### Documentation et démonstration

-   documentation d'utilisation ;
-   documentation destinée à la maintenance et à l'évolution ;
-   instructions permettant de lancer le projet ;
-   présentation des fonctionnalités réalisées ;
-   démonstration d'un parcours complet ;
-   liste des fonctionnalités non réalisées et des limites connues ;
-   bilan des tests réalisés.

------------------------------------------------------------------------

## 18. Organisation indicative du projet

Le projet pourra être organisé en plusieurs phases.

  -----------------------------------------------------------------------
  Phase                   Travail attendu         Résultat
  ----------------------- ----------------------- -----------------------
  1\. Compréhension       Étude du problème et    Besoin validé
                          des utilisateurs        

  2\. Analyse             Étude des concurrents   Opportunité et limites
                          et des sources          identifiées

  3\. Conception          Définition des parcours Proposition de produit
                          et des fonctionnalités  

  4\. Préparation         Maquettes et choix      Base de réalisation
                          techniques              validée

  5\. Développement       Réalisation du MVP      Première version
                                                  fonctionnelle

  6\. Vérification        Tests et corrections    Version stabilisée

  7\. Pilote              Test avec de vrais      Retours d'utilisation
                          utilisateurs            

  8\. Amélioration        Corrections et          Version améliorée
                          priorisation            
  -----------------------------------------------------------------------

Le calendrier précis sera établi après l'étude préalable et la
validation du périmètre MVP.

------------------------------------------------------------------------

## 19. Définition du succès

Le succès du projet ne sera pas uniquement mesuré au nombre de
fonctionnalités développées.

Nous considérerons que le produit est prometteur si :

-   un professionnel peut le configurer sans accompagnement important ;
-   il peut suivre plusieurs concurrents depuis un seul espace ;
-   les changements importants sont détectés de manière suffisamment
    fiable ;
-   les informations sont accompagnées de sources vérifiables ;
-   les analyses apportent une compréhension supplémentaire par rapport
    à une simple alerte ;
-   les rapports permettent de gagner du temps ;
-   les utilisateurs reviennent régulièrement consulter la plateforme ;
-   au moins une entreprise pilote exprime un intérêt concret pour
    poursuivre l'utilisation dans un cadre payant.

L'objectif final est de disposer d'un produit qui résout un problème
professionnel réel, qui peut être proposé à plusieurs entreprises et qui
possède un modèle économique durable.

------------------------------------------------------------------------

## 20. Demande finale

Nous souhaitons que ce projet soit abordé comme la création d'un
véritable produit destiné à être utilisé par des professionnels, et non
comme un simple exercice de développement.

Nous attendons une solution utile, cohérente, évolutive et suffisamment
aboutie pour être présentée à de futurs clients.

La compréhension du besoin, la pertinence des fonctionnalités, la
qualité des informations fournies et l'utilité des analyses sont aussi
importantes que le développement lui-même.

Nous souhaitons que chaque choix réalisé pendant le projet puisse être
expliqué et justifié.

**Le résultat attendu est une première version d'un SaaS d'intelligence
concurrentielle qui aide réellement les entreprises à comprendre leurs
concurrents, anticiper les évolutions de leur marché et prendre de
meilleures décisions.**

------------------------------------------------------------------------

**Fin du cahier des charges**\
**DYVOX7 --- Document de cadrage fonctionnel**





supabase url:https://ihtvkwlfwnfywctczwdk.supabase.co  
    public key:sb_publishable__83MG1hFw0BjmZm8R0uKnQ_abmlT5Mt 
    anon public:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlodHZrd2xmd25meXdjdGN6d2RrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MTQ2MjEsImV4cCI6MjExMTA5MDYyMX0.Q1DPs92vnCNIrOyCepV3hiuRD0FzowK3Ci-Io7cw2vg 
    service_role secret:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlodHZrd2xmd25meXdjdGN6d2RrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NTUxNDYyMSwiZXhwIjoyMTExMDkwNjIxfQ.VP2f8VUQM-JUI8UPc9EiW-hoYiK2_xSlmjkXGYU5U08  



que les detaille soit vraimment du haut niveau du ux et tres pousse au niveau max et que il est un mode sombre et claire , splash digne dún grand appli que il est de page chargement si necceaire mais que sa sois du haut niveau max merci 


Utilise `21st` pour repérer et proposer 2 ou 3 composants / structures UI SaaS B2B propres et lisibles (navigation latérale, gestion des concurrents, sources surveillées, profil entreprise, membres admin/member).
2. Propose l'architecture Next.js / React + Tailwind CSS + Supabase (avec isolation multi-workspace `workspace_id` et RLS) 
 et Propose 2 ou 3 options concrètes de template / structure UI SaaS B2B adaptées au (workspace, configuration entreprise, gestion des concurrents avec groupes/priorité/notes, pages web à surveiller, et gestion des membres admin/member), en expliquant leurs avantages et limites.
 fait tout bien sans erreur et que tout fonction bien merci 