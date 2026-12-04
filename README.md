# VFL Predictor

Derniere mise a jour : 2026-12-04

## Objectif

Etudier les matchs de football virtuel VFL de Bet261 a partir des resultats de
la saison et des cotes 1X2 disponibles avant match. La premiere cible produit
des probabilites domicile / nul / exterieur. Le taux de reussite de 70 % est un
objectif a long terme. La premiere cible est 50 %, a mesurer hors echantillon;
aucun taux n'est acquis ni garanti.

Le machine learning entraine reste en pause tant que l'archive Neon est trop
petite (voir "Journal d'avancement"). Le travail courant porte sur la collecte
de donnees, un modele statistique 1X2 de reference et son evaluation
chronologique.

## Journal d'avancement (2026-12-04) - a lire en premier

### Faits mesures (a ne pas contredire sans nouvelle mesure)

- Le VFL ne depasse **jamais 6 buts au total par match** (0 a 6 observes sur
  150 matchs reels). Le moteur tronque donc la grille de scores a `h + a <= 6`
  et renormalise (`lib/engine.ts`).
- L'API `results` ne conserve que la **saison courante** (environ 10 rounds par
  tranche, pas d'historique ancien) et **sans cotes**. Les cotes pre-match
  n'existent que dans `/matches`, avant le coup d'envoi : il faut les archiver
  en continu, sinon elles sont perdues.
- Backtest walk-forward sans cotes (150 matchs, `scripts/backtest.ts`,
  `scripts/experiment.ts`) : 1X2 ~47-52 %, score exact ~11 %, total de buts
  exact ~20-22 %, matchs a >= 5 buts (~15 % du total) **non detectes mieux que
  le hasard**. L'ancien modele avait un log loss (1.106) pire que le hasard
  (1.099); la regularisation bayesienne actuelle (`PRIOR_GAMES = 10` dans
  `simulateFixture`) l'amene vers 1.05. Erreur statistique a 100-120 matchs :
  environ +-4,5 points, donc 47 % et 52 % ne se distinguent pas.
- Premier test de fumee avec cotes (50 matchs de test seulement, bruit) : le
  marche (cotes normalisees) obtient un log loss ~0.974, **meilleur que le
  hasard et que le modele maison** : les cotes portent un vrai signal. Jouer
  toujours le favori donnait ~-19,5 % de rendement (cout de la marge, a
  confirmer sur davantage de matchs).
- **70 % de reussite sur tous les matchs n'est pas atteignable** avec ces
  donnees (resultats quasi aleatoires, marge du bookmaker). Ne pas affirmer
  ce taux. Predire "moins de 5 buts" donne ~85 % mais ne detecte aucun match a
  5-6 buts et n'a aucune valeur de pari (cotes minuscules).
- Hypotheses de l'utilisateur **non verifiees** : le jeu suit ses cotes, produit
  des schemas de score (ex. 1-0) et des "phases" ou le bookmaker reprend sa
  marge. Le test est prevu dans `ml-train.mjs` (variables de phase) et
  `scripts/analyze-archive.ts` (autocorrelation entre rounds, calibration par
  tranche de cote).

### Ce qui a ete mis en place

- `lib/engine.ts` : plafond 6 buts, regularisation, total de buts predit
  (`predicted_total_goals`, `total_goals_probs`). `lib/predict1X2.ts`, `types/`
  et `Prediction1X2Card.tsx` affichent "Total buts (max 6)".
- **Neon connecte** (projet Postgres gratuit, chaine dans `.env.local` local et
  dans le secret GitHub `DATABASE_URL`; ne jamais l'ecrire dans le depot).
  Tables `vfl_seasons` et `vfl_matches` creees par `scripts/collector`.
- **Collecte 24 h/24 gratuite** : `.github/workflows/archive-vfl.yml` boucle
  ~5 h 50 par run (une passe toutes les 40 s via `COLLECT_LOOP_SECONDS=40`),
  relance toutes les 15 min avec `concurrency` sans annulation. Le depot doit
  rester **public** (minutes Actions gratuites). Le run manuel #3 a demarre le
  2026-12-04 et passait l'etape de collecte. En local :
  `npm run collect:loop --prefix scripts/collector`. Les passes sont
  idempotentes (doublons ignores).
- Bug corrige dans le collecteur : purge `::date - ${keepDays}::int`.
- `scripts/collector/ml-train.mjs` : etude ML walk-forward lisant Neon.
  Regression logistique multinomiale (L2) sur : log-ratios des probabilites du
  marche, marge, derive de cote ouverture->derniere, taux de favoris/nuls/buts
  des 5 derniers rounds ("phases"), forme des equipes. Compare toujours au
  marche (log loss), simule des paris "value" (`p*cote >= 1.08`) et refuse de
  conclure sous ~500 matchs. Lancer depuis `scripts/collector` :
  `node --env-file=../../.env.local ml-train.mjs`.
- `scripts/logger.ts` : ancien archiveur JSON local (`data/archive.json`,
  ignore par git), remplace par Neon; `scripts/analyze-archive.ts` lit ce JSON.
- Git : depot `https://github.com/Kage14nooi/bet3` (identite locale
  `kage14nooi`, jamais l'identite professionnelle de la machine). L'application
  est deployee sur Vercel et lue sur telephone; elle utilise l'API Bet261 en
  direct, **pas Neon**, et `DATABASE_URL` n'est pas defini sur Vercel.

### Etat de l'archive au 2026-12-04 (~11h45 locale)

310 matchs joues en base, dont 100 avec cotes pre-match et 90 avec cotes + score
(les ~220 premiers matchs, joues avant le debut de la collecte, n'ont pas de
cotes et n'en auront jamais). Le champ `expected_rounds` de `vfl_seasons`
fluctue (10 a 17) car il est deduit de `eventsCount`; il est faux et fausse le
statut "saison complete" (a corriger avant d'utiliser ce statut).

### Securite : a traiter

- Le depot est public et l'ancien historique git contient `.env.local` avec une
  cle Groq et une cle Google. Le fichier n'est plus suivi, mais les cles restent
  lisibles dans l'historique. L'utilisateur a juge Groq sans enjeu (gratuit);
  la cle Google reste a regenerer. Le mot de passe Neon a ete colle dans une
  conversation : le regenerer (Neon -> Roles -> Reset password) puis mettre a
  jour `.env.local` et le secret GitHub.

### Prochaines etapes (dans l'ordre)

1. Laisser la collecte tourner (>= 1500 matchs avec cotes, soit environ
   5-6 h de collecte continue; viser plusieurs jours). Verifier qu'il n'y a pas
   de trous de rounds (comparer `round_number` consecutifs dans Neon) et que le
   run GitHub se relance bien apres ~5 h 50.
2. Relancer `ml-train.mjs`. Le modele n'a de valeur que si son log loss est
   **clairement** sous celui du marche ET si le ROI des paris value est positif
   sur plusieurs centaines de paris, sur des donnees jamais vues a
   l'entrainement. Ne pas regler les seuils sur la periode de test.
3. Tester les hypotheses "phases" et "schemas de score" avec ces donnees
   (autocorrelation, calibration par tranche de cote, scores les plus frequents).
4. Si et seulement si un signal reel est confirme : exporter les coefficients du
   modele dans `lib/` pour l'application Vercel, avec un avertissement clair.
   Sinon, conclure que le jeu est equitable a sa marge pres.
5. Corriger `expected_rounds` / statut de saison dans le collecteur.
6. Regenerer les secrets exposes (voir Securite).

## Etat actuel

- L'accueil redirige vers `/dashboard`.
- Le dashboard charge l'historique de la ligue et les matchs a venir depuis les
  routes locales `/api/season` et `/api/fixtures`.
- Les cotes 1X2 du calendrier sont rafraichies toutes les 40 secondes tant que
  le dashboard reste ouvert; les scores/historiques sont resynchronises toutes
  les 2 minutes. Ces taches s'arretent quand la page est fermee.
- La prediction reste declenchee par le bouton **Predire ces matchs**.
- Le bouton utilise maintenant `/api/predict/1x2`, un calcul local sans appel
  d'IA externe. La baseline combine Elo, Poisson, moyenne de buts de la saison,
  forme sur les cinq derniers matchs et cotes 1X2 normalisees sans marge.
- Chaque fiche compare probabilites du modele et du marche, ecart en points,
  rendement theorique brut, forme, Elo, buts attendus, score central, marge des
  cotes et taille des echantillons domicile/exterieur.
- Le dashboard recalcule automatiquement un replay walk-forward sur
  l'historique charge. Chaque round est predit avec les rounds anterieurs
  uniquement; le rapport affiche exactitude, baseline majoritaire, Brier et
  log loss apres au moins 30 matchs d'entrainement. Les signaux avec une
  probabilite maximale d'au moins 60 % sont mesures separement.
- Dernier replay observe le 2026-12-02 : 49.1 % sur 110 matchs, contre 48.2 %
  pour la baseline majoritaire. Les choix a probabilite maximale >=60 % font
  58.6 % (34/58); aucun nul sur 21 nuls reellement observes n'a ete correctement
  classe. C'est un seul snapshot exploratoire, pas une performance stable.
- Les pronostics du round courant sont archives dans le localStorage du
  navigateur et regles quand l'historique rafraichi contient leur score. Dernier
  relevé live: 6/10 corrects, dont 4/4 signaux >=60 %; echantillon trop petit
  pour conclure. Le round 15 venait d'etre predit et n'etait pas encore regle.
- La mesure de pronostics emis est locale a l'appareil et ne se synchronise pas
  entre le telephone et le navigateur de developpement sans Neon.
- L'EV affichee est indicative seulement : le modele n'est pas calibre et aucun
  test independant sur d'autres saisons n'a encore valide les probabilites.
  L'application ne place pas de paris et ne promet aucun taux de reussite.
- Le replay automatique mesure les resultats mais ne modifie pas encore les
  coefficients. Attendre au moins 100 predictions hors echantillon et une
  periode de validation distincte avant tout ajustement automatique.
- L'ancien `/api/predict` et `lib/preprompte.ts` restent dans le depot pour le
  moteur Over6; ils ne correspondent pas au nouveau bouton 1X2.
- `data/results.json` etait vide lors de l'inspection initiale. La collecte
  navigateur et le store Zustand ne constituent pas une base historique
  partagee ou durable.

## Source et limites des donnees

Le connecteur se trouve dans `lib/sportyApi.ts`. Les routes Bet261/Sporty
observees publiquement sont :

- `/api/instantleagues/{parentCategoryId}/matches` : calendrier courant,
  rounds, equipes et marches/cotes 1X2.
- `/api/instantleagues/{parentCategoryId}/results?skip=...&take=...` : rounds
  termines avec les scores. La reponse de resultats inspectee ne contenait pas
  les cotes 1X2.
- `/api/eventcategories/{parentCategoryId}/details` : sous-categories de saison
  et compte d'evenements.

Le parent de la ligue anglaise observe est `8035`. Les sous-categories exposent
un `eventCategoryId` distinct pour chaque saison; le numero de round et l'heure
du round aident a rattacher calendrier et resultat. Les resultats de l'API
parent ont ete observes en pagination; l'acces fiable aux scores et aux cotes
de saisons precedentes par leur seul `eventCategoryId` n'est pas confirme.
Ne pas inventer ni attribuer des cotes historiques qui ne sont pas dans la
reponse. Si l'API ne les conserve pas, commencer a les archiver a partir de
maintenant.

Un round observe contient 10 matchs et les rounds se succedent environ toutes
les deux minutes. Le site indique des saisons de 37 ou 38 rounds. Le collecteur
doit donc marquer une saison complete seulement quand tous les scores attendus
sont presents; un changement d'ID seul ne prouve pas qu'elle est complete.

## Archive (operationnelle depuis 2026-12-04)

Fichiers de l'archive :

- `scripts/collector/schema.sql` : tables `vfl_seasons` et `vfl_matches`, avec
  le jour local `match_day`, l'heure UTC du round, saison, round, equipes, cotes
  et score final.
- `scripts/collector/collect-vfl-season.mjs` : collecte idempotente et purge
  automatique. La retention commence a 60 jours, puis peut descendre a 30 et
  14 jours lorsque la base approche 430 MiB.
- `.github/workflows/archive-vfl.yml` : runs longs (~5 h 50) qui bouclent toutes
  les 40 s, relances toutes les 15 min, plus declenchement manuel.

Neon est connecte et le secret GitHub `DATABASE_URL` est configure. Les runs
planifies GitHub restent au mieux de leurs efforts (retards possibles, cron
desactive apres 60 jours sans activite du depot) : des rounds peuvent manquer.
Le rafraichissement 40 s du navigateur ne pousse pas de snapshots vers la base.
Il faut mesurer la couverture des cotes (rounds sans cotes) avant de considerer
le jeu d'entrainement complet.

GitHub Actions sur runner Linux standard est gratuit pour un depot public.
Neon Free a ses propres quotas et peut limiter/suspendre le service en cas de
depassement. Ne pas promettre un service illimite ou une precision de prediction.

### Mise en route Neon (local, recommande pour le ML)

1. Creer un projet sur neon.tech (Free), copier la chaine de connexion Postgres.
2. Ajouter dans `.env.local` (jamais commite) : `DATABASE_URL=postgresql://...`
   et `COLLECT_LOOP_SECONDS=40`.
3. `npm install --prefix scripts/collector` puis
   `npm run collect:loop --prefix scripts/collector` : collecte les cotes
   pre-match et les scores toutes les 40 s tant que le PC reste allume.
4. Analyse : `scripts/analyze-archive.ts` (lit `data/archive.json`, a adapter pour
   lire Neon) et `scripts/backtest.ts` / `scripts/experiment.ts`.

## Protocole d'etude 1X2

1. Conserver pour chaque match : saison, round, jour local de Madagascar,
   horodatage UTC, equipes, cotes 1/X/2 observees avant le coup d'envoi et score
   final.
2. Garder la premiere cote observee et la derniere cote pre-match distinctes;
   enregistrer l'heure de chaque capture. Une cote recuperee apres le debut du
   match ne doit pas servir de feature pre-match.
3. Construire une baseline de marche en convertissant les cotes decimales en
   probabilites implicites puis en les normalisant pour retirer la marge :
   `q_i = 1 / cote_i`, `p_i = q_i / somme(q)`.
4. Comparer cette baseline au modele maison Elo/Poisson et aux stats de forme
   calculees uniquement depuis les matchs anterieurs a la prediction.
5. Separer apprentissage et evaluation dans l'ordre chronologique, par saison
   ou par jours retenus. Ne jamais melanger aleatoirement des matchs futurs dans
   l'entrainement. Suivre accuracy, Brier score et log loss pour les trois
   classes, ainsi que la couverture des cotes et des donnees.
6. Evaluer le taux de reussite sur les predictions emises avant match; ne pas
   ajuster les seuils sur la periode de test.

## Prochaines etapes

Voir aussi la liste ordonnee dans "Journal d'avancement". Les points 1 et 2
d'origine (retirer `.env.local` du suivi, connecter Neon et le secret GitHub)
sont faits; il reste a regenerer les cles exposees dans l'ancien historique.

3. Mesurer les matchs sans cotes pre-match et choisir un mode de rattrapage
   compatible avec les limites gratuites.
4. Verifier le replay walk-forward sur une saison complete; comparer aux cotes
  lorsque des cotes pre-match historiques seront archivees.
5. Sauvegarder les predictions emises avant match avec leurs probabilites et
  cotes horodatees, puis regler les predictions avec les scores reels.
6. Apres au moins 100 predictions evaluees, tester les ajustements sur une
  periode distincte sans toucher au jeu de validation.
7. Commencer l'entrainement ML seulement apres une archive suffisante et une
  baseline 1X2 evaluee hors echantillon.

## Developpement

```bash
npm install
npm run dev
```

Pour le collecteur, depuis la racine du depot :

```bash
npm ci --prefix scripts/collector
npm run collect --prefix scripts/collector
```

Le collecteur exige `DATABASE_URL` dans l'environnement. Ne jamais commiter la
valeur ni l'afficher dans les logs.