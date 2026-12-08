# Avancement et passation (pour les autres agents)

Document de suivi : faits mesures, decisions, etat des donnees et prochaines
etapes. Le README racine ne garde que la presentation et l installation.
Mettre ce fichier a jour a chaque etape importante (date en tete).

Derniere mise a jour : 2026-12-04


## Faits mesures (a ne pas contredire sans nouvelle mesure)
- **Page `/aide` (2026-12-04)** : explications en langage simple de Predire, PrediML, picks surs / pick du round,
  tableau des zones d'ecart de cotes (alimente par `drawLead.zones`, noms simples : "Equipes pareilles" ...
  "Tres gros favori"), schemas / alertes, chaque page et chaque carte de `/ml`, "Peut-on gagner ?" et lexique.
  Onglet "Aide" (icone ❓) en 5e position du menu du bas (mobile : libelle de l'onglet actif seulement).
- **Zones d'ecart de cotes (`DrawLead.zones`, `components/modules/MatchSchemas.tsx`, 2026-12-04)** : profil de
  chaque zone d'ecart |p1 - p2| (1 850 matchs) : 0-3 pts : favori 24 % (annonce 37 %), nul 38 % (27 %), +-1 but
  76 % ; 3-6 : favori 39 %, nul 32 % (26 %), +-1 but 66 % ; 6-10 : 46 % / 26 % / 72 % ; 10-15 : favori 52 % (43 %),
  nul 19 % (26 %), +-1 but 57 % ; 15-25 : 52 % (47 %) / 23 % / 63 % ; 25-40 : 57 % (54 %) / 25 % / 60 % ;
  40 pts ou plus : favori 70 % (69 %) = zone STABLE. "Serre" = >= 62 % des matchs a +-1 but ; "stable" = favori
  >= 65 %. Affiche dans CHAQUE bloc de match (Predire, PrediML, /radar) avec les pastilles de schemas.
  Constat a surveiller (non teste par le detecteur) : zone 10-15 pts, favori 52 % vs 43 % annonce (n=120).
- **Piste "jeu egal -> nul" approfondie (`lib/ml/drawLead.ts`, 2026-12-04)** : ecart de cotes 1/2 < 6 pts : nuls
  35,3 % vs 26,5 % annonce (53/150, IC95 28 a 43 %, z 2,45), cote moy. du nul 3,58 -> seuil de gain 27,9 %, rendement
  +26 %. Dose-reponse monotone : ecart < 3 pts 39,7 % (n=68), 3-6 pts 31,7 %, 6-10 pts 26,7 % (= annonce),
  10-15 pts 19,7 % vs 26,1 %, 15-25 pts 23,2 % vs 25,5 % ; les cotes du nul restent ~26 % quel que soit l'ecart
  (< 25 pts) alors que les nuls reels en dependent. Par saison : 33, 38, 39, 36 % (4 saisons de suite). Depuis la
  decouverte (hors echantillon) : 12/35 = 34,3 % vs 26,4 %, rendement +19 %. Test en avant : 7/23 = 30 %.
  Pas confirmee : trouvee apres coup parmi 206 tests, z requis 3,49 apres correction ; ~660 cas necessaires, soit
  ~19 h de collecte. Borne basse de l'IC (28 %) ~ seuil de gain (27,9 %). Affichee sur `/ml` (carte "Piste : jeu
  egal -> nul", progression vers la confirmation) et sur `/radar` (pourcentage observe de nuls dans la zone
  d'ecart de chaque match + pastille).
- **Test en avant complet (saison 179014, 27 rounds / 270 matchs, predictions 6 a 38 s avant le depart)** :
  Predire 61 %, PrediML 61 %, favori 63 %, consensus 62 % ; picks surs 67/95 (71 %) ; total exact 24 % ;
  score exact 9 %. Schemas verifies apres coup : Everton 2,15 buts/match (ref. 2,95, 27 matchs) et Spurs
  3,44 (confirmes), jeu egal -> nul 7/23 (30 % vs 27 % attendu, +7 %), "equipe a l'exterieur sur 2 victoires
  gagne" 33 % vs 38 % attendu (sous le marche, comme annonce), "a l'exterieur apres une defaite -> 3 buts"
  sans effet. `scripts/forward-eval.ts <dossier>` refait ce bilan.
- **Phase du jeu (`lib/ml/phases.ts`)** : sur les 5 derniers rounds, favoris "instables" (nul ou defaite plus
  que prevu), "explosion" / "restriction" de buts, derniers coups de theatre ; carte "Phase du jeu" sur
  `/ml` ; famille "Phases" ajoutee au detecteur (206 hypotheses). Apres 5 rounds instables les favoris
  gagnent 70 % vs 56 % attendu (n=50, z 2,0 : a surveiller, non confirme). Jeu egal -> nul : 35,8 % vs
  26,5 % sur 148 matchs (z 2,56, stable depuis 115 matchs), toujours "a surveiller".
- **Pages Classement et Resultats** : `/classement` (route `/api/ranking`, source `.../instantleagues/8035/ranking`,
  copie du classement Bet261 : points, places, historique des 5 derniers matchs, le plus recent a gauche,
  rafraichi toutes les 10 s) et `/resultats` (route `/api/results`, scores, mi-temps, minutes des buts).
  **Limite de l'API** : un round n'est publie qu'une fois termine (~88 s apres le depart, score final complet) ;
  pas de score minute par minute. La page affiche donc le round en cours (equipes, "– : –", compte a rebours).
  Menu du bas : 4 onglets (Predictions, Resultats, Classement, ML ; libelle de l'onglet actif seulement sur mobile).
- **Page `/radar` (nouvelle, 2026-12-04)** : PrediML + cas de figure, match par match, sur le round a
  venir ; se recalcule seule a chaque nouveau round. `app/api/alerts/upcoming` applique les alertes de
  l'etude aux matchs a venir (`alertsForFixtures` dans `lib/ml/patterns.ts`, memes regles que l'etude,
  resultats inconnus jamais utilises) ; les alertes generales (ex. score 1-0 plus ou moins frequent que
  prevu) qui s'appliquent a presque tous les matchs ne sont pas attachees aux matchs. Aucune page
  existante modifiee, sauf un bouton "Predictions ML du round" dans l en-tete de `/ml` (acces aussi par `/radar`).
- **Test en avant sur une saison complete (saison 179005, rounds 2 a 37, 360 matchs, predictions
  faites 38 s avant a 45 s apres l'heure annoncee, 2026-12-04)** : Predire 204/360 (57 %), PrediML
  205/360, favori 205/360, consensus 209/360 (58 %) ; picks surs (>= 60 %) 93/138 (67 %) ; total de
  buts exact 79/360 (22 %) ; score exact 33/360 (9 %). Le round 38 n'est jamais publie par l'API.
- **Detecteur elargi (193 hypotheses, 1 480 matchs, `lib/ml/patterns.ts`)** : recidive (apres un match a
  >= 5 buts, le suivant en refait 16,4 % vs 16,1 % de base : aucun effet), series V/N/D, classement
  (haut contre bas du tableau, leader, dernier, ecart de places), surprises (favori battu, montee ou
  chute brutale de places), jeu egal, rebond apres nul / defaite. Decouverte/confirmation coupees par
  hypothese (sur les cas concernes). Resultat : 13 significatives (hasard ~9,7), 3 confirmees (Everton
  moins de buts, scores 3-0 / 2-0 vs Poisson). Rien d'exploitable confirme.
- **A surveiller : "jeu egal -> nul"** : quand les cotes 1 et 2 different de moins de 6 pts, le nul sort
  35,7 % vs 26,5 % attendu (n=115, z 2,2, rendement du nul +28 %, 3 saisons sur 4 dans le meme sens,
  41 % si ecart < 3 pts). Non confirme (decouverte z 1,0) et non corrige (193 tests) : a re-tester avec
  plus de matchs.
- **Alertes (`PatternReport.alerts`)** : trois niveaux — opportunite (confirmee + rendement positif),
  constat solide (confirme, non pariable), a surveiller. Affichees sur `/ml` (carte "Alertes &
  opportunites"), pastilles sur la carte ML du dashboard et point sur l'onglet ML du menu du bas.
- **Classement (`lib/ml/standings.ts`)** reconstitue par saison (3 pts / 1 / 0, difference de buts),
  avec forme et evolution sur 5 rounds ; affiche sur `/ml` avec les equipes aux matchs a >= 5 buts.
- **Suivi reel hors echantillon (`lib/ml/track.ts`, 2026-12-04, 1 040 matchs / 104 rounds)** :
  reconstitue chaque round avec Predire (90 % cotes d'ouverture archivees + 10 %
  Elo/Poisson, matchs precedents seulement). Predire 57,7 % (cotes seules 57,4 %) ; picks surs
  (>= 60 % et avis concordants) 72,2 % sur 363 picks, rendement -2,4 % ; tres surs (>= 65 %)
  78,6 % sur 262, rendement +2,9 % (bruit, +-4 pts) ; **pick du round** (le plus probable) 79,8 %
  sur 104 rounds, cote moy. 1,25, rendement -0,7 %. Stable par saison (67-78 %). Affiche sur
  `/ml` (bloc "Suivi reel"), recalcule a chaque entrainement.
- **Schema confirme et solide** : les matchs d'Everton ont moins de buts (2,4 vs 3,0 ; n=125 ;
  p corrige 0,002) ; Spurs plus de buts (3,4 ; p corrige 0,12). A tester contre les cotes
  Over/Under quand assez de matchs auront `markets`.
- **Dashboard** : "Picks surs" affiche TOUS les picks surs (jamais un seul) ; le premier est
  marque "Pick du round", ceux >= 65 % "tres sur".
- **Limite API** : les scores du dernier round (38) de chaque saison ne sont jamais publies
  (l'API efface la saison terminee des que la suivante demarre) ; `forward-test.ts` le saute.
- **Test en avant sur 7 rounds (rounds 4 et 6 a 11, 70 matchs, predictions faites 4 a 39 s
  AVANT le depart, 2026-12-04)** : Predire 39/70 (56 %), PrediML 38/70, favori des cotes 39/70,
  consensus 39/70 ; **picks surs (>= 60 %) : 22/28 (79 %)** ; total de buts exact 15/70 (21 %) ;
  score exact 9/70 (13 %). Marge d'erreur ~ +-12 pts (1X2) et ~ +-15 pts (picks surs).
  Les trois methodes choisissent presque toujours le meme resultat. Coherent avec le plafond
  mesure (56-60 %) et avec ~73 % attendus sur les favoris >= 60 %.
- **Marches de buts : premiere analyse (2026-12-04, 240 matchs avec marches + score)** :
  marge du marche "Total de buts" ~12 % (vs ~6 % en 1X2) ; rendement moyen en jouant
  toutes les selections a chaque match = -18,5 % (cout de la marge). 49 selections
  testees, meilleur z = 1,8 (hasard attendu : ~2,5 selections avec |z| >= 2) -> **rien
  d'exploitable**. Cible >= 5 buts : Multi-Buts "superieur a 4" reel 16,7 % vs cote
  17,7 % (rendement -9 %, z -0,4) ; Total=5 reel 11,3 % vs 13,8 % ; Total=6 5,4 % vs
  4,3 %. Les marches sont coherents entre eux (P(5+) 17,7 % via Multi-Buts vs 18,0 %
  via Total de buts). Les gros scores sont donc correctement cotes. A refaire avec
  >= 2000 matchs. Le total de buts du moteur (log loss 1,78, exact 27,7 % sur 560
  matchs) fait mieux que le mode du marche (1,83 / 21,3 % sur 240) ; echantillons
  differents, a comparer sur les memes matchs.
- **Test en avant (`scripts/forward-test.ts`)** : predit les matchs a venir AVANT le
  depart (Predire, PrediML, consensus), enregistre, puis compare aux scores reels ;
  mode `auto <dossier> <n>` pour enchainer n rounds. Round 4 : 5/10 pour toutes les
  methodes (picks surs 2/3, total exact 3/10, score exact 0/10).
- **Total de buts / scores (2026-12-04, 750 matchs)** : repartition reelle des totaux :
  0:5,1 % 1:12,1 % 2:21,6 % 3:26,3 % 4:19,6 % 5:11,7 % 6:3,6 % (jamais > 6). Hypothese
  "une equipe qui a eu des matchs a 5-6 buts en aura d'autres" testee : gain de log
  loss 0,0008 a 0,0036, persistance 0,30 (bruit +-0,45) -> **non exploitable**. Defaut
  trouve : le Poisson du moteur etait mal cale (3 buts : 22,9 % predit vs 27,1 % reel ;
  6 buts : 6,2 % vs 3,8 %). Correction : `TOTAL_BLEND = 0.5` dans `lib/engine.ts`
  (melange avec la repartition observee, grille de scores rescalee). Walk-forward :
  log loss du total 1,7876 -> 1,7755, total exact 24,4 % -> 27,7 %.
- **Bouton "Predire" ameliore (2026-12-04)** : mesure walk-forward sur 430 matchs avec
  cotes (decouverte 258 / test 172) : Elo/Poisson seul = 52,3 % de precision, log loss
  1,001 ; cotes seules = 57,6 %, 0,970. Le melange optimal en decouverte est ~90 %
  cotes + 10 % Elo/Poisson (`MARKET_WEIGHT = 0.9` dans `lib/predict1X2.ts`). Elo/Poisson
  n'apporte pratiquement rien au-dela des cotes (utile surtout pour les buts). Le score
  affiche est desormais le plus probable parmi ceux du resultat choisi
  (`best_score_by_outcome`). Les LLM (Groq/Gemini) n'ajoutent aucune information
  predictive sur un jeu aleatoire : a n'utiliser, au mieux, que pour expliquer.
- **Effets d'equipe par saison (`lib/ml/seasons.ts`, 2026-12-04, 610 matchs, 2 saisons)** :
  correlation entre equipes (bruit ~ +-0,32) ; **dans la saison** (1re vs 2e moitie) :
  buts marques 0,69, buts encaisses 0,46, resultats vs cotes -0,09 ; **entre saisons** :
  buts marques 0,79, encaisses 0,61, resultats vs cotes -0,08. Donc la force
  offensive/defensive des equipes est un trait REEL et durable (meme d'une saison a
  l'autre), mais **les cotes 1X2 l'integrent deja** (aucun ecart de resultats
  persistant). Equipes tres marquees en saison courante : Leeds (attaque -0,83 but/match,
  z -5), Newcastle (attaque +1,01), Man Blue/London Reds (defense forte).
  Mesure de l'utilite : un modele de buts par equipe gagne seulement 0,003 (total de
  buts) a 0,006 (Over 2.5) de log loss vs la moyenne de ligue, et rien sur les
  >= 5 buts : l'effet est reel mais petit face au hasard d'un match. Piste : le
  tester contre les cotes Over/Under (marches archives depuis le 2026-12-04).
- **Variables du modele** (12) : cotes (3), phases (3), forme 5 matchs (2), forme sur
  toute la saison (2), ecart de la saison vs cotes (2) ; ces 4 dernieres repartent de
  zero a chaque nouvelle saison (un effet qui disparait est "oublie"). Ablation
  walk-forward : aucun groupe n'ameliore "cotes seules" (0,956) ; "tout" sur-apprend
  (1,021) ; forme 5 matchs et forme saison sont redondantes (corr 0,72). Tout est
  affiche sur `/ml`.
- **Chasse aux schemas (`lib/ml/patterns.ts`, 2026-12-04)** : l'entrainement teste
  ~107 hypotheses (cotes par tranche, effet de chaque equipe sur victoires et buts,
  numero de round, heure de coup d'envoi, series apres un round riche/pauvre en
  buts ou en favoris, frequence de chaque score vs Poisson) avec decouverte sur les
  60 % anciens, confirmation sur les 40 % recents et correction de Bonferroni.
  Premier passage (580 matchs) : 5 significatives (hasard attendu ~5,4), 1
  confirmee : les matchs de Spurs ont plus de buts (3,6 vs 2,9; p corrige 0,06,
  limite). Rien d'autre d'exploitable pour l'instant. Affiche sur `/ml`.
  Prochaine etape : retester avec plus de matchs et avec `markets` (Over/Under).
- **Archivage de marches supplementaires (2026-12-04)** : l'API `/matches`
  expose 33 marches par match (1X2, score exact, total de buts 0-6, multi-buts
  "total superieur a 4", +/- 0.5..3.5, G/NG, totaux par equipe, mi-temps...).
  Le collecteur enregistre desormais a l'ouverture, dans `vfl_matches.markets`
  (JSONB, jamais ecrase) : `Total de buts`, `Multi-Buts`, `+/-`, `G/NG`,
  `Score exact`. ~1,3 Ko/match (~9,5 Mo/jour) : `RETENTION_DAYS` passe a 30.
  Objectif : tester si les >= 5 buts sortent plus souvent que leur cote
  (`Multi-Buts` "superieur a 4" / `Total de buts` 5 et 6) et si les marches sont
  coherents entre eux. Les cotes de ces marches n'existent pas apres le match :
  seuls les matchs collectes apres cette date ont `markets`. A analyser quand
  >= 1000 matchs auront `markets`.
- **Plafond mesure sur 330 matchs avec cotes (2026-12-04)** : le jeu suit ses
  cotes (calibration bonne : proba attendue ~ frequence reelle par tranche).
  Plafond theorique de precision sur tous les matchs = moyenne de la proba du
  favori = **55,7 %**; precision reelle du favori = 59,4 % (+-5 pts, compatible).
  Donc **80 % sur tous les matchs est impossible quel que soit le volume de
  donnees** : plus de donnees affinent l'estimation, elles ne creent pas de
  predictibilite. En revanche, en ne jouant que les matchs ou le favori est tres
  probable : favori >= 60 % -> 73,0 % de reussite sur 35 % des matchs; >= 70 % ->
  75,0 % sur 16 %. Ces favoris ont des cotes ~1,3 : avec la marge (~6 %) le
  rendement reste ~0 ou negatif. Objectif realiste : "70 % sur les picks
  selectionnes", pas "70 % sur tous les matchs". Mesure par la requete
  ci-dessus (script ephemere, a refaire avec plus de donnees).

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
  marge. Le test est fait dans `lib/ml/core.ts` (variables de phase) et
  `scripts/analyze-archive.ts` (autocorrelation entre rounds, calibration par
  tranche de cote).

## Ce qui a ete mis en place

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
- **Apprentissage automatique (remplace l'ancien `ml-train.mjs`, supprime)** :
  - `lib/ml/core.ts` : etude walk-forward pure. Regression logistique
    multinomiale (L2) sur : log-ratios des probabilites du marche, marge,
    taux de favoris/nuls/buts des 5 derniers rounds ("phases"), forme des
    equipes. (La derive de cote est retiree : les cotes ne bougent pas avant
    le match, verifie dans Neon.) Compare toujours au marche (log loss), simule
    des paris "value" (`p*cote >= 1.08`) et passe en "test de fumee" sous 500
    matchs avec cotes.
  - `lib/ml/store.ts` : lecture de `vfl_matches`, ecriture/lecture de la table
    `ml_runs` (JSONB, 200 derniers resultats gardes).
  - `scripts/ml-run.ts` : entraine, evalue, enregistre. Lance par
    `.github/workflows/train-ml.yml` toutes les 2 h, sans intervention.
    Manuel : `npx tsx --env-file=.env.local scripts/ml-run.ts`.
  - `app/api/ml/route.ts` + page `/ml` (`components/modules/MlModule.tsx`) :
    affichent verdict, precision et log loss modele/marche, rentabilite apres
    marge, >=5 buts, phases, calibration des cotes, historique. Lien depuis le
    dashboard. Necessite `DATABASE_URL` dans les variables d'environnement
    Vercel (lecture seule recommandee).
  - Validation : `validated = true` seulement si >= 500 matchs testes, gain de
    log loss >= 0.01 sur le marche, >= 200 paris value et rendement > 0.
    **Le modele ne "se regle" jamais pour atteindre 70 %** : cela le
    surajusterait. Les coefficients appris sont stockes dans `ml_runs`
    (`model_coefficients`) mais **ne sont pas encore branches** sur
    `/api/predict/1x2` : a faire seulement apres une validation reelle.
- `scripts/logger.ts` : ancien archiveur JSON local (`data/archive.json`,
  ignore par git), remplace par Neon; `scripts/analyze-archive.ts` lit ce JSON.
- Git : depot `https://github.com/Kage14nooi/bet3` (identite locale
  `kage14nooi`, jamais l'identite professionnelle de la machine). L'application
  est deployee sur Vercel et lue sur telephone; elle utilise l'API Bet261 en
  direct, **pas Neon**, et `DATABASE_URL` n'est pas defini sur Vercel.

## Etat de l'archive au 2026-12-04 (~11h45 locale)

310 matchs joues en base, dont 100 avec cotes pre-match et 90 avec cotes + score
(les ~220 premiers matchs, joues avant le debut de la collecte, n'ont pas de
cotes et n'en auront jamais). Le champ `expected_rounds` de `vfl_seasons`
fluctue (10 a 17) car il est deduit de `eventsCount`; il est faux et fausse le
statut "saison complete" (a corriger avant d'utiliser ce statut).

## Securite : a traiter

- Le depot est public et l'ancien historique git contient `.env.local` avec une
  cle Groq et une cle Google. Le fichier n'est plus suivi, mais les cles restent
  lisibles dans l'historique. L'utilisateur a juge Groq sans enjeu (gratuit);
  la cle Google reste a regenerer. Le mot de passe Neon a ete colle dans une
  conversation : le regenerer (Neon -> Roles -> Reset password) puis mettre a
  jour `.env.local` et le secret GitHub.

## Prochaines etapes (dans l'ordre)

1. Laisser la collecte tourner (>= 1500 matchs avec cotes, soit environ
   5-6 h de collecte continue; viser plusieurs jours). Verifier qu'il n'y a pas
   de trous de rounds (comparer `round_number` consecutifs dans Neon) et que le
   run GitHub se relance bien apres ~5 h 50.
2. Consulter la page `/ml` (ou relancer `scripts/ml-run.ts`). Le modele n'a de valeur que si son log loss est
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


## Etude complete multi-angles (2026-12-07)
- `scripts/study-full.ts` + workflow manuel `.github/workflows/study.yml` : l'etude tourne dans
  GitHub Actions (aucun gros volume ne sort du PC) et ecrit un petit rapport JSON dans la table
  Neon `study_reports`.
- Protocole : decouverte 60 % / validation 20 % / test final 20 % (chronologique), seuil
  Bonferroni sur ~1000+ hypotheses, hypotheses "confirmees" = ROI>0 sur les 3 periodes et t global >= seuil.
- Angles : calibration par bande de proba et de cote (tous marches), marge, equipes, duels, heures,
  rounds, series V/N/D, classement, manche precedente, cotes exactes, double chance, echelle de
  precision par seuil (objectif 70 %), repetition de resultats entre saisons, autocorrelation par manche.
- Test local sans reseau : `STUDY_SYNTH=1 npx tsx scripts/study-full.ts` (donnees fictives).

### Resultats de l'etude complete (run #1, 16 050 matchs avec cotes, 49 saisons)
- Protocole : decouverte 9 630 / validation 3 210 / final 3 210 ; 2 072 hypotheses testees (seuil Bonferroni z=4,06 ;
  ~13 faux positifs attendus au seuil t>=2,5). **0 hypothese de profit confirmee, 0 prometteuse** (ROI>0 en decouverte ET validation).
- Seule derive de calibration stable : "0-0 surcote" (<0.5 buts a cote 10+ : 4,7 % reel vs 7,3 % cote) ; inexploitable
  (la contrepartie "> 0.5" est cotee 0,99).
- Faux signaux eclaircis par controle sur les cotes : meme duel -> meme resultat (43,7 % vs 43,3 % attendu d'apres les
  cotes, effet negligeable) ; alternance des victoires a domicile entre manches (brut r=-0,12 / +0,11) = artefact du calendrier
  (residu vs cotes r=-0,004). Aucune autocorrelation des buts/nuls, pas de sur-dispersion par manche (ratio 1,015),
  aucune combinaison de cotes repetee (14 815 combinaisons distinctes).
- Echelle de precision (stable sur les 3 periodes) en suivant le marche, toujours ROI ~ -5 % (= la marge) :
  Plus de 1,5 buts sur tous les matchs 83,4 % (cote 1,15) ; double chance la plus probable sur tous les matchs 80,7 %
  (cote theorique 1,18) ; favori 1X2 si p>=60 % : 70,1 % (n=5 792, cote 1,37), p>=65 % : 73,6 %, p>=70 % : 77,2 % ;
  Plus/Moins 2,5 favori p>=65 % : 70,8 % ; Moins de 3,5 favori p>=65 % : 70,8 %. Tous les marches sont calibres : la
  precision monte avec la probabilite du marche, jamais au-dessus.
- Conclusion : 70 % de reussite = atteignable (double chance, +1,5 buts, favoris >=60 %), profit = non (marge ~5-6 %).

## Etude "plus de 4 buts" (2026-12-07)
- `scripts/study-over4.ts` (workflow `study.yml`, choix `study-over4`) : cible total >= 5 buts. Signaux un par un
  (equipes, duels, scores passes, series, classement, heures, absurdites) contre le marche Multi-Buts ">4" calibre,
  puis regression logistique marche seul vs marche + signaux (decouverte/validation/final), precision du top-k.
  Rapport dans Neon `study_reports` (kind = "over4").

### Resultats "plus de 4 buts" (15 750 matchs avec Multi-Buts, 43+ saisons)
- Base : 16,1 % / 15,7 % / 16,2 % (decouverte / validation / final), stable.
- Marche Multi ">4" bien calibre et monotone : bande la plus chere (cote ~13) 7,4 % reel ; bande la plus basse
  (cote ~3,3) 26,5 % reel (cote juste 3,77 -> ROI ~ -12 %).
- 209 signaux testes (equipes, duels, scores passes, series de manche, "depuis le dernier", classement, heures, absurdites) :
  **0 stable** sur decouverte+validation, 0 Bonferroni (z=3,49), ~2,6 faux positifs attendus.
- Regression logistique (marche seul vs +equipes/ligue/classement/heure) : final log-loss 0,4353 -> 0,4336, AUC 0,600 -> 0,608
  = gain negligeable. Aucun groupe ne depasse le bruit.
- Meilleurs matchs predits (val+final) : top 1-2 % = 21-25 % de reussite (vs 16 % base), jamais >~26 % ; ROI -20 a -36 %.
- Seule hetero : saisons (chi2 ratio 1,56 ; persistance 1re->2e moitie r=0,27, z=1,8 non significatif).
- Conclusion : prevoir ">4 buts" a plus de ~25 % n'est pas possible avec les donnees disponibles.

## Etude "paris rentables" (2026-12-07)
- `scripts/study-value.ts` (workflow `study.yml`, choix `study-value`, rapport Neon kind="value") : A) arbitrage garanti sur le
  total de buts (Total exact + +/- + Multi-Buts, programmation dynamique des couvertures), B) valeur "consensus" (cote d'un
  instrument vs proba deduite du Total exact), C) paris de valeur par regression logistique par pari (seuil d'edge, controle
  marche seul, decouverte/validation/final), D) cotes exactes par marche, E) equipes x tous les paris (Bonferroni).

### Resultats "paris rentables" (15 840 matchs avec marches)
- A) Arbitrage : 0 sur 15 840 matchs. Cout minimal de couverture du total de buts = 1,055 (mediane 1,058) : la marge
  est toujours >= 5,5 % meme en combinant Total exact, +/- et Multi-Buts.
- B) Consensus : les instruments "moins chers que le consensus" rapportent quand meme -5 a -10 % (MULTI -9,5 %, +/- -7 %).
- C) Modeles de valeur (22 paris, seuils d'edge 0 a 25 %) : ROI val/final negatifs a tous les seuils (ex. edge>=6 % :
  -5,3 % / -9,1 %, edge>=10 % : -1,3 % / -31,5 %) ; pas mieux que le marche seul.
- D/E) 3 074 hypotheses (cotes exactes, equipes x tous les paris), Bonferroni z=4,16 : 0 prometteuse, 0 confirmee.
- Au total sur 3 etudes (~5 000 hypotheses) : aucun pari rentable detecte. Marge du jeu = 5,5 a 12 % non battue.

### Recherche de failles mathematiques (2026-12-07)
- Cotes plafonnees a 100 (scores exacts rares) : 147 728 cas, 460 reussis = 0,31 % reel vs 1 % implique -> ROI -69 %
  (la maison SURCOTE ces scores, pas de faille). Aucun score plafonne n'est rentable (meilleur : 3-2 -13 %, n=345).
- Totaux de buts reels : 0..6 uniquement (jamais 7+) : 883/2101/3868/4611/3681/2172/694 -> le jeu tronque a 6 buts ; les
  cotes en tiennent compte (calibrage OK).
- Arbitrage : cout min de couverture 1,055 (aucun gain garanti). Marge uniforme ~5,5 % (1X2 ~6 %, buts ~12 %).

## Etude des structures (2026-12-07)
- `scripts/study-structure.ts` (workflow `study.yml`, choix `study-structure`, rapport Markdown dans Neon kind="structure") :
  cycles/repetitions (ACF, PACF, Ljung-Box, runs test, periodogramme FFT, information mutuelle + permutations, fenetres 5/10/20/50,
  heures), transitions par equipe (Markov ordre 1-3 vs cotes, apres un score), modeles de scores (Poisson, Dixon-Coles, bivarie,
  ZIP, binomiale negative, shrinkage hierarchique), marches (calibration, ROI, stabilite, conditionnelles).

### Resultats etude des structures (16 670 matchs ; rapport complet : `docs/ANALYSE-STRUCTURES.md`)
- Cycles : ACF residuelle 34/600 decalages significatifs (30 attendus), Ljung-Box 0/24 sous 1e-4, periodogramme sans pic, runs test OK,
  dispersion par blocs de 5/10/20/50 ~1, pas de cycle horaire (p>0,05). Seule alerte brute : meme resultat 1N2 a 20 matchs d'ecart
  (z=4,2, effet de calendrier/force des equipes ; la serie residuelle vs cotes n'a rien a ce decalage).
- Transitions : victoire/nul/defaite apres V/N/D = exactement les cotes (chi2 p=0,89). Legere "inertie" Over 2,5 / BTTS (+0,7 pt, p~0,003-0,006)
  mais les chaines de Markov d'ordre 1-3 font PIRE que les cotes seules hors echantillon (z -3,1 a -3,9).
- Scores : Poisson tronque a 6 buts + Dixon-Coles (rho=-0,1) meilleur ; bivarie/ZIP/binomiale negative n'apportent rien (theta=0, pi=0, r=infini) ;
  shrinkage 0 ; correlation buts dom/ext -0,27 brute, -0,15 apres force des equipes (troncature a 6). Modele log-loss 1N2 0,9814 vs marche 0,9727.
- Marches : tous calibres, ROI -4,4 % (Plus de 3,5 / +/-, BTTS Oui) a -15 % (scores exacts, totaux exacts) ; ROI eleves sur scores rares = bruit (<1 sigma).

## Audit Neon + etudes cotes / biais / ML (2026-12-07)
- Audit : 18 700 matchs, 18 010 joues, 51 saisons, 4 tables (vfl_seasons, vfl_matches, ml_runs, study_reports). 10 matchs par round (1 870 rounds),
  rounds espaces de 120 s, saisons enchainees (5 min), 0 doublon, 0 match equipe=equipe, 0 total > 6, round 38 jamais publie (440 matchs sans score),
  1 340 matchs joues sans cotes et 1 700 sans marches (debut de collecte), 7 saisons partielles (debut/fin de collecte).
  Marge 1X2 quasi constante (min 5,6 %, max 6,4 %). **Cotes d'ouverture = dernieres cotes dans 100 % des 17 360 cas : les cotes ne bougent pas**
  (aucune variation de cote a analyser).
- `scripts/study-odds.ts` (kind "odds") : distribution des cotes, calibration par role/periode (Benjamini-Hochberg), marge Shin/puissance, biais du
  generateur (programmation, entropie, CUSUM, equipes/saisons/periodes), coherence entre marches. `scripts/study-ml.ts` (kind "ml") : information
  mutuelle + BH, logistique/boosting/foret/reseau/isotonique/Platt/empilement vs cotes, clustering, backtesting avec drawdown/profit factor/Sharpe/IC/ruine.

### Resultats etude cotes / biais (16 670 matchs ; `docs/ANALYSE-COTES.md`)
- Marge 1X2 : 5,6 - 6,4 % (mediane 6,0 %, ecart-type 0,12 %) : constante. Les cotes ne bougent jamais.
- Calibration : la probabilite normalisee est dans l'IC 95 % de la frequence observee a chaque cote de reference (1,20 a 10,00). Benjamini-Hochberg sur 14 tranches : 0 significative.
  Seul ecart notable non corrige : favoris >= 80 % de proba gagnent 86,4 % vs 82,1 % attendu (z=2,5, n=507, meme signe sur 5/6 periodes) -> niveau B (anomalie), a surveiller.
- Retrait de la marge : proportionnel = meilleur (puissance k=1,06 et Shin font legerement PIRE, z=-2,5).
- Generateur : chaque equipe joue 1 fois par round (1 667/1 667 rounds), differences entre equipes apres cotes : chi2 p=0,67/0,91/0,55 (rien) ;
  saisons : heterogeneite legere (chi2/ddl 1,41, p=0,043), 3 saisons a |z|>2,5 sur 41 (buts) ; CUSUM : pas de rupture significative apres correction (nuls p=0,04) ;
  entropie des sequences k=3 z=-3,05 (blocs plus concentres que le hasard).
- Verification : meme resultat 1N2 a 20 matchs d'ecart = 38,28 % observe vs 38,41 % attendu d'apres les cotes (z=-0,35) ; 49 % des paires a ce decalage
  partagent une equipe -> effet de calendrier, pas un biais. Idem entropie k=3 probablement.
- Backtesting (6 524 matchs recents, mise fixe 1) : toutes les strategies ont un ROI <= 0 ; meilleur : "toujours nul" -1,9 % (IC -6,0 a +2,8 %) ; value betting
  ensemble -2,2 % (IC -27,8 a +27,1 %, 265 paris) ; value logistique -6,3 % ; favori >= 70 % -6,9 %. Aucun IC entierement positif.
- Modeles (test final, log-loss 1N2) : aucun ne bat les cotes (logistique -0,0060, z=-3,9 ; boosting 3 -0,0001 ; foret -0,00004 ; reseau -0,0009 ; ensemble -0,0011).
- BUG corrige dans study-ml : l'information mutuelle initiale comparait aux signes de surprise (confondu avec le resultat) -> "93 dependances" artefact ;
  nouvelle version = information mutuelle conditionnelle au niveau des cotes (strates), permutations intra-strate.

## Rapport scientifique final (2026-12-07)
- `docs/RAPPORT-SCIENTIFIQUE.md` : synthese et classification A-E de toutes les decouvertes. Resultat : niveau E = aucune, C/D = aucune ;
  B : favoris >= 80 % (86,4 % vs 82,1 %), inertie Over/BTTS, heterogeneite saisons. "Match serre -> nuls" et "Everton/Spurs" NON confirmes sur 16 000 matchs.
- Information mutuelle corrigee (conditionnelle aux cotes) : 0 dependance retenue sur 168 tests.

## Page « 3 paris par match » (7 décembre 2026)

Nouvelle page `/paris` (onglet 🎯 « 3 paris ») : pour chaque match du prochain round, un bloc avec trois paris à forte probabilité, chacun accompagné de son taux de réussite historique mesuré sur ~16 000 matchs.

| Pari | Réussite passée | Source des cotes |
|---|---|---|
| Plus de 1,5 buts | ≈ 83 % (jusqu'à 90 % si probabilité ≥ 90 %) | marché « +/- » ligne 1,5 de Bet261 |
| Double chance la plus probable | ≈ 81 % (jusqu'à 93 %) | marché « Double Chance » de Bet261 |
| Favori du 1X2 si ≥ 60 % | ≈ 70 % (jusqu'à 86 %) | marché « 1X2 » |

Fichiers : `lib/safeBets.ts` (calcul + tables historiques), `lib/sportyApi.ts` (`fetchUpcomingBetMarkets`), `app/api/paris/route.ts`, `components/modules/ParisModule.tsx`, `app/paris/page.tsx`, `components/BottomNav.tsx`.
Rappel affiché sur la page : ces paris perdent environ 5 % sur la durée (marge du bookmaker) ; gagner les 3 d'un même match arrive environ 1 fois sur 2.

## Étude des combinaisons de signaux (`study-combo`, 7 décembre 2026)

16 310 matchs, 50 signaux connus avant le match, 16 paris, combinaisons de 1 à 3 signaux : **114 624 stratégies testées** (≥ 150 cas en découverte). Protocole : découverte 60 % / validation 20 % / test final 20 %, plus 3 tirages « hasard pur » (résultats mélangés).

| Étape | Réel | Hasard pur (3 tirages) |
|---|---|---|
| Passent la découverte (t ≥ 2,5) | 2 | 7 / 13 / 10 |
| …et gagnent en validation | 0 | 1 / 3 / 3 |
| …et gagnent au test final | 0 | 1 / 1 / 0 |

**Résultat : aucune stratégie ne survit, et le réel n'a pas plus de gagnantes apparentes que le hasard.** Aucun signal combiné n'a de valeur.

Les 3 paris sans filtre : Plus de 1,5 buts 83,4 % (rendement −4,8 %, IC −5,5 / −4,1) ; double chance 80,4 % (−5,2 %, cotes reconstruites) ; favori sans seuil 56,2 % (−4,9 %).

Meilleures stratégies à ≥ 70 % de réussite dans les 3 périodes (18 336 en tout) : rendement de −0,1 % à +1,7 %, intervalles de confiance de ±4 points, donc indiscernables de zéro ; elles sont en plus choisies en regardant toutes les périodes (biais de sélection). Les « rendements » de +17 à +22 % de la liste des moins mauvaises reposent sur 400 à 600 cas à cote élevée, intervalles contenant 0, et ont échoué à la découverte : ce sont des coups de chance typiques d'un tri sur 115 000 stratégies.

## Collecte élargie (7 décembre 2026)

Le collecteur archive désormais aussi, pour chaque match : Double Chance, Mi-tps 1X2, Mi-tps DC, Pair/Impair, FTTS et les totaux par équipe (domicile/extérieur). Ces marchés n'étaient pas archivés : leurs cotes ne seront disponibles qu'à partir des nouvelles collectes. Après environ une semaine, relancer `study-combo` et `study-odds` pour les tester avec de vraies cotes (la double chance utilise aujourd'hui des cotes reconstruites).

## Collecte élargie (7 décembre 2026)

Le collecteur archive désormais aussi, pour chaque match : Double Chance, Mi-tps 1X2, Mi-tps DC, Pair/Impair, FTTS et les totaux par équipe (domicile/extérieur). Ces marchés n'étaient pas archivés : leurs cotes ne seront disponibles qu'à partir des nouvelles collectes. Après environ une semaine, relancer `study-combo` et `study-odds` pour les tester avec de vraies cotes (la double chance utilise aujourd'hui des cotes reconstruites).

## Étude des paris à grosse cote (`study-longshot`, 7 décembre 2026)

16 310 matchs, tous les paris à cote ≥ 4 jusqu'au plafond de 100 : 1X2, totaux exacts, scores exacts, multi-buts, lignes Plus/Moins. 40 types de paris, 50 signaux, **287 800 stratégies** (combinaisons de 1 à 3 signaux). Première exécution inutilisable (expressions régulières abîmées : scores exacts et Plus/Moins absents), corrigée et relancée.

**Calibration** : dans toutes les familles et toutes les tranches, la réussite observée est inférieure à celle que la cote suppose, et la perte grandit avec la cote.

| Tranche de cote | Rendement moyen |
|---|---|
| 4 à 6 | −5 % (1X2) à −12 % (Plus/Moins, totaux) |
| 6 à 10 | −7 % à −14 % |
| 10 à 20 | −6 % à −11 % |
| 20 à 50 | −11 % à −13 % (1X2 : −49 % sur 128 cas) |
| 50 à 100 (scores rares) | **−52 %** (scores, 200 944 paris), −34 % (totaux) |

Aucun des 40 types de paris n'est positif sans filtre ; le moins mauvais est le nul à −5,7 %. Aucune tranche n'est positive sur les trois périodes.

**Combinaisons de signaux** : 13 stratégies passent la découverte (hasard pur : 22, 13, 12), 2 gagnent aussi en validation et au test final (hasard pur : 0, 1, 3), 0 après correction de Bonferroni. Résultat identique au hasard : aucun signal. Les « meilleures » (+60 à +90 % sur 400 à 500 cas, intervalles de confiance jusqu'à ±70 points) sont des coups de chance typiques d'un tri sur près de 300 000 stratégies.

Conclusion : le plafond de 100 sur les scores rares est la surcote la plus nette du jeu (réussite 0,59 % contre 1,12 % annoncé), mais elle joue **contre** le parieur.

## Collecte du détail des matchs (7 décembre 2026)

L'API `results` de Bet261 fournit, pour chaque match terminé, `halfTimeScore` (score à la mi-temps) et `goals` (minute et équipe de chaque but). Le collecteur les archive désormais dans `vfl_matches` : colonnes `half_time_home`, `half_time_away`, `goal_events` (JSONB `[{m: minute, t: "H"|"A"}]`). Il relit jusqu'à 960 rounds de résultats à chaque passage : les matchs récents de l'archive se complètent donc d'eux-mêmes. Cela rend testables : mi-temps 1X2 / double chance, première équipe qui marque (FTTS), minute des buts. Les buteurs individuels ne sont pas fournis. Les cotes de ces marchés ne sont archivées que pour les nouveaux matchs (collecte élargie du même jour) : l'étude `study-newmarkets` sera écrite et lancée après environ une semaine, quand les noms exacts des sélections et assez de matchs seront disponibles.

## Étude cibles Over/Under cotes 5-10 (`study-ou510`, 7 décembre 2026)

Rapport complet : `docs/RAPPORT-OVER-UNDER-5-10.md`. 16 310 matchs, 6 événements (Moins de 0,5, Moins de 1,5, Plus de 3,5, Plus de 4,5 via Multi-Buts, 5 buts, Plus de 5,5 via total exact 6), 114 tests, 0 retenu après correction FDR ; aucun modèle (logistique, Poisson par équipe) ne bat les cotes en marche avant ; rendement aux cotes 5 à 10 de −8,6 % à −10,8 % sur les trois événements à gros échantillon. Tous classés en catégorie 1 (non significatif). Seule piste à surveiller : léger recul de la fréquence de l'événement après un événement rare (−1,4 point, non retenu après FDR).

## Études par équipe et « après un événement » (7 décembre 2026, requêtes agrégées en lecture seule)

- **Après un événement, même équipe** (377 tests : total, score, résultat du match précédent → total/résultat du suivant, comparés aux cotes du match suivant) : 0 retenu après FDR. Après un match à 6 buts : 3-1/1-3 à 9,6 % contre 10,2 % attendu (z −0,7) ; total 4 à 18,9 % contre 20,1 % (z −1,1). Hypothèse « après 6 buts, 3-1/1-3/total 4 » non confirmée.
- **Chaque équipe selon son rôle** (favori ≥ 60 %, moyen, outsider ≤ 25 % × gagne/nul/perd, 150 tests) : 0 retenu.
- **Après une surprise** (favori qui perd/fait nul/gagne 3-1 ou 2-0, outsider qui gagne, toutes équipes puis équipe par équipe, 345 tests) : 0 retenu (plus petit p : 0,0018, attendu par hasard sur 318 tests).
- **Chaque équipe × score exact** (776 tests, écart à ses propres cotes de score calibrées par score) : 2 retenus par FDR : London Reds à l'extérieur 0-4 (49 observés contre 25,6 attendus ; rendement +12 %, IC très large, tiers : 15/17/17 gagnés) et Sunderland à domicile 0-5 (21 contre 9 attendus ; **rendement −17 %** : l'excès n'existe que contre la calibration générale, pas contre les cotes de cette équipe). Les rendements positifs vus sur d'autres équipes × scores (Man. Red domicile 3-1 +32 %, London Blues domicile 1-3 +29 %, London Reds extérieur 1-3 +17 %, Wolverhampton domicile 0-0 +14 %) sont à moins de 1 à 2 erreurs-types de zéro (erreur-type du rendement : ±14 à ±31 points) et choisis parmi 776. À figer comme pistes et à suivre sur de nouveaux matchs quand le collecteur sera relancé.

## Bloc « Opportunités à gros gain » (7 décembre 2026)

Nouveau bloc affiché sur la page « 3 paris » et en tête du tableau de bord : pour chaque match du prochain round, il applique les pistes repérées dans l'archive (London Reds gagne 4-0 à l'extérieur : seule piste retenue après correction ; Manchester Red 3-1 à domicile, London Blues 1-3, London Reds 3-1 à l'extérieur, Wolverhampton 0-0, et la piste de marché « 3-1 si extérieur ≥ 40 %, BTTS ≥ 55 %, round ≥ 30 »). Il affiche la cote réelle du score, combien de fois plus souvent que la cote le score est sorti dans l'archive, la marge d'erreur du rendement passé, et un avertissement pour les cotes ≥ 50 (tranche à −52 % en moyenne). Aucune piste n'est prouvée rentable. Fichiers : `lib/opportunities.ts`, `lib/sportyApi.ts` (cotes « Score exact » et BTTS), `app/api/paris/route.ts`, `components/modules/OpportunitesBlock.tsx`, `ParisModule.tsx`, `app/dashboard/page.tsx`. Prochaine étape : suivre ces pistes sur les matchs joués après le redémarrage du collecteur et retirer celles qui ne tiennent pas.

## Étude des schémas (suites de résultats, miroirs, retour des gros totaux) — 8 décembre 2026

Script : `scripts/study-patterns.ts` (lecture seule). 22 830 matchs, 9 382 tests (1X2, total ≥ 5, total ≥ 6), chacun comparé à ce que les cotes annoncent, validé sur deux moitiés du temps, correction Bonferroni (seuil |z| > 4,40).

- **Schémas miroir / complémentaires** (équipe A « 1 0 x 0 » contre équipe B « 0 1 x 1 », sur 3 à 6 matchs), identiques, inversés, palindromes : aucun écart durable. Exemple : miroir sur 4 matchs → victoire domicile 145 fois sur 321 (143 attendues), nul 72 (70), défaite 104 (108).
- **Changements de phase** (défaite puis nul, nul puis victoire, etc.), toutes équipes confondues : rien.
- **Retour des gros totaux** : après un total ≥ 5 ou ≥ 6, selon l'écart de temps, l'adversaire déjà vu avec 5/6 buts, le nombre de totaux ≥ 5 sur les 5 derniers matchs : tous les écarts restent dans le bruit (|z| < 2,4). Les taux de total ≥ 5 (16,0 %) et ≥ 6 (3,9 %) ne dépendent pas de l'historique.
- **Un seul survivant** : Everton à l'extérieur après « victoire puis défaite » perd moins que prévu (31 défaites sur 98, 52 attendues, z = −4,6). Choisi parmi 9 382 tests et déjà vu comme fausse piste pour Everton auparavant : à suivre en avant, pas à jouer.
- 25 autres pistes cohérentes sur les deux moitiés avec |z| > 3 (ex. Manchester Blue à domicile après un total de 2 → total ≥ 6, Liverpool à l'extérieur après un total de 5 → total ≥ 6) : le hasard en produit ~25 par construction sur 9 382 tests. À surveiller seulement.
- Vérification de la méthode : sur des données simulées sans aucun signal, le même script ne sort aucun survivant.

## Vrai football (football-data.co.uk, 28 285 matchs, 2013-2025) — 7 décembre 2026

Script : `scripts/study-realfoot.ts`, données dans `data/realfoot/` (à ne pas versionner). Marge des cotes de clôture 2,5 %, cotes calibrées, aucune stratégie simple ni modèle Elo ne bat le marché hors échantillon.

## Étude des phases (régulier / irrégulier) — 8 décembre 2026

Script : `scripts/study-phases.ts`. 21 060 matchs, écarts aux cotes sur des fenêtres de 1, 3, 10 et 38 rounds.
- Surdispersion : variance des écarts ≈ 1 (hasard pur) pour le nul, le favori, le total ≥ 5 et ≥ 6. Seule trace : victoires à domicile et à l'extérieur varient un peu plus que le hasard sur 10 rounds (variance 1,21 et 1,26, ~2,5 sigmas, sous le seuil de 3), sans persistance d'une fenêtre à la suivante (autocorrélation +0,13 pour un bruit de ±0,14).
- Position dans la saison et heure (402 tests) : un seul écart passe la correction (domicile à 2 h UTC, z = −3,9), sur ~1 faux positif attendu à |z|>3.
- Schémas miroir en phase régulière ou irrégulière : aucun écart durable dans l'un ou l'autre cas (le plus fort : miroir sur 4 matchs en phase régulière → total ≥ 5, z = 2,1, un parmi ~70).
- Conclusion : pas de phases exploitables ; le jeu se comporte comme un tirage calibré sur ses cotes.

## Alertes de schémas dans le bloc « Opportunités »

`lib/patternAlerts.ts` + `app/api/paris/route.ts` + `components/modules/OpportunitesBlock.tsx` : à chaque round, affiche les schémas détectés (Everton à l'extérieur après victoire-défaite, Manchester Blue à domicile après un total de 2, Liverpool à l'extérieur après un total de 5, schémas miroir sur 4 matchs et plus), toujours étiquetés « non prouvés ».
