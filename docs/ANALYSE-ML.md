# Relations cachees, modeles et backtesting (axes 6, 9, 10)

Source : 16 310 matchs (cotes + marches). Decoupage chronologique : decouverte 9786 / validation 3262 / test final 3262. 49 variables connues AVANT le match (cotes, forme, serie, ecart precedent, cote precedente, temps de repos, classement, heure...). Genere par `scripts/study-ml.ts`.

## 6. Relations entre variables et resultat

**Information mutuelle (dependance lineaire OU non lineaire)** entre chaque variable (decoupee en 8 tranches) et le resultat, **une fois le niveau des cotes fixe** (10 strates de probabilite du marche ; les melanges de permutation se font a l'interieur de chaque strate), avec 120 permutations et correction de Benjamini-Hochberg sur l'ensemble des variables et cibles.

| Variable | Resultat etudie | Info. mutuelle conditionnelle (nats) | Correlation lineaire avec la surprise | p (permutation) | Retenue apres Benjamini-Hochberg |
|---|---|---|---|---|---|
| A_prevOver | Victoire domicile | 0.00112 | 0.0011 | 0.0083 | non |
| H_gfAvg | Plus de 2,5 buts | 0.00292 | 0.0077 | 0.0165 | non |
| H_prevGA | Victoire domicile | 0.00236 | -0.0027 | 0.0165 | non |
| A_prevGF | Plus de 2,5 buts | 0.00218 | 0.0143 | 0.0165 | non |
| H_prevDiff | Plus de 2,5 buts | 0.00254 | -0.0071 | 0.0331 | non |
| A_prevGF | Victoire exterieur | 0.00226 | 0.0097 | 0.0331 | non |
| A_streakW | Victoire exterieur | 0.00137 | -0.0063 | 0.0331 | non |
| H_cumG | Victoire exterieur | 0.00298 | 0.0086 | 0.0413 | non |
| H_rest | Victoire exterieur | 0.00059 | 0.0074 | 0.0413 | non |
| A_rest | Victoire exterieur | 0.00059 | 0.0074 | 0.0579 | non |
| rankA | Victoire exterieur | 0.00300 | -0.0078 | 0.0661 | non |
| H_cumW | Victoire exterieur | 0.00245 | -0.0049 | 0.0744 | non |
| A_cumW | Victoire domicile | 0.00270 | -0.0034 | 0.0826 | non |
| A_prevTot | Victoire domicile | 0.00232 | -0.0031 | 0.0826 | non |
| A_prevGA | Victoire domicile | 0.00205 | -0.0042 | 0.0826 | non |

0 dependance(s) retenue(s) sur 168 tests (au hasard, a q = 5 %, on en attend 0 si aucun effet reel). Les 15 plus fortes sont listees ci-dessus.

**Les relations que vous citez, une par une** (correlation entre la variable et la surprise du resultat ; 0 = aucune relation) :

| Variable | Cible | Correlation | z | p |
|---|---|---|---|---|
| Score precedent (buts marques par l'equipe a domicile) | Victoire domicile | -0.0012 | -0.16 | 0.8761 |
| Nombre de buts precedent | Plus de 2,5 buts | 0.0004 | 0.05 | 0.9607 |
| Ecart de buts precedent (domicile) | Victoire domicile | 0.0011 | 0.14 | 0.8903 |
| Serie de victoires (domicile) | Victoire domicile | -0.0004 | -0.05 | 0.9621 |
| Serie de defaites (domicile) | Victoire domicile | 0.0031 | 0.40 | 0.6888 |
| Cote precedente de l'equipe (proba de victoire) | Victoire domicile | 0.0008 | 0.10 | 0.9180 |
| Match precedent en Over 2,5 (domicile) | Plus de 2,5 buts | -0.0015 | -0.19 | 0.8482 |
| Victoires sur les 5 derniers matchs (domicile) | Victoire domicile | 0.0095 | 1.21 | 0.2261 |
| Temps ecoule depuis le dernier match (domicile) | Victoire domicile | -0.0121 | -1.55 | 0.1217 |
| Surprise du match precedent (domicile) | Victoire domicile | -0.0116 | -1.48 | 0.1391 |

## 9. Comparaison de familles de modeles (hors echantillon)

Tous les modeles partent des **cotes du bookmaker** et cherchent a les corriger. Metrique : log-loss sur le **test final** jamais vu (plus bas = mieux). Le "gain" est compare aux cotes seules, avec un z apparie (>2 = amelioration reelle). *XGBoost, LightGBM et CatBoost ne sont pas utilisables ici : le boosting de gradient d'arbres est implemente directement (meme famille d'algorithmes). SHAP exact n'est pas calcule ; on fournit l'importance par permutation.*

| Modele | Log-loss 1N2 (test) | Gain vs cotes | z | Log-loss Plus de 2,5 (test) | Gain vs cotes | z |
|---|---|---|---|---|---|---|
| Cotes seules | 0.97233 | - | - | 0.65768 | - | - |
| Platt (a*logit+b) | 0.97334 | -0.00101 | -2.22 | 0.65815 | -0.00048 | -1.46 |
| Calibration isotonique | 0.97343 | -0.00110 | -1.02 | 0.66240 | -0.00472 | -2.60 |
| Regression logistique (cotes + variables) | 0.97832 | -0.00599 | -3.88 | 0.66177 | -0.00409 | -3.27 |
| Boosting d'arbres, profondeur 1 (sans interactions) | 0.97315 | -0.00083 | -1.58 | 0.65773 | -0.00005 | -0.19 |
| Boosting d'arbres, profondeur 3 (avec interactions) | 0.97231 | 0.00002 | 0.10 | 0.65840 | -0.00072 | -1.67 |
| Foret aleatoire (sur l'ecart aux cotes) | 0.97246 | -0.00013 | -0.51 | 0.65802 | -0.00034 | -1.03 |
| Reseau de neurones (12 neurones) | 0.97383 | -0.00150 | -2.50 | 0.66051 | -0.00283 | -3.18 |
| Ensemble (moyenne des 4 modeles) | 0.97358 | -0.00125 | -2.31 | 0.65913 | -0.00145 | -2.56 |
| Empilement (regression sur la validation) | 0.97358 | -0.00125 | -1.78 | 0.65895 | -0.00128 | -2.28 |

Lecture : un gain **positif avec z > 2** serait une amelioration reelle ; un gain negatif signifie que le modele fait PIRE que le bookmaker. Le plus complexe n'est pas automatiquement le meilleur.

**Importance par permutation** (boosting profondeur 3, cible "victoire domicile" ; hausse du log-loss quand on melange la variable ; variables mkt_ = les cotes elles-memes) :

| Variable | Hausse du log-loss si melangee |
|---|---|
| A_cumG | 0.00010 |
| H_cumD | 0.00010 |
| A_prevTot | 0.00008 |
| H_prevSurprise | 0.00008 |
| A_gaAvg | 0.00005 |
| H_prevGA | 0.00005 |
| H_gaAvg | 0.00005 |
| hour | 0.00004 |
| H_form5Tot | 0.00004 |
| A_form5W | 0.00003 |
| A_form5Tot | 0.00002 |
| rankA | 0.00002 |

**Clustering des matchs (k-means, 6 groupes)** sur les probabilites 1X2, les buts attendus et le BTTS. Pour chaque groupe : taille, profil moyen, et resultats reels compares aux cotes.

| Groupe | Matchs | P(dom) | P(nul) | P(ext) | Buts attendus | P(BTTS) | Victoire dom. | Nul | Victoire ext. | Plus de 2,5 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2445 | 0.62 | 0.20 | 0.18 | 3.27 | 0.62 | 63.0 % (cotes 61.9 %, z=1.1) | 18.8 % (cotes 19.7 %, z=-1.1) | 18.2 % (cotes 18.4 %, z=-0.2) | 70.3 % (cotes 69.9 %) |
| 2 | 3295 | 0.39 | 0.28 | 0.34 | 2.55 | 0.55 | 38.1 % (cotes 38.6 %, z=-0.6) | 28.9 % (cotes 27.8 %, z=1.4) | 33.0 % (cotes 33.5 %, z=-0.7) | 49.3 % (cotes 50.6 %) |
| 3 | 2248 | 0.75 | 0.15 | 0.09 | 3.24 | 0.50 | 75.9 % (cotes 75.2 %, z=0.8) | 15.5 % (cotes 15.5 %, z=-0.0) | 8.6 % (cotes 9.3 %, z=-1.2) | 70.0 % (cotes 68.9 %) |
| 4 | 2062 | 0.16 | 0.21 | 0.63 | 2.88 | 0.52 | 15.8 % (cotes 15.5 %, z=0.4) | 19.9 % (cotes 21.3 %, z=-1.6) | 64.3 % (cotes 63.1 %, z=1.1) | 61.1 % (cotes 59.6 %) |
| 5 | 2550 | 0.58 | 0.23 | 0.19 | 2.83 | 0.55 | 56.2 % (cotes 57.6 %, z=-1.4) | 24.4 % (cotes 23.3 %, z=1.3) | 19.5 % (cotes 19.2 %, z=0.4) | 59.1 % (cotes 58.4 %) |
| 6 | 3710 | 0.40 | 0.24 | 0.36 | 3.03 | 0.64 | 41.1 % (cotes 40.0 %, z=1.4) | 24.1 % (cotes 24.2 %, z=-0.1) | 34.8 % (cotes 35.8 %, z=-1.3) | 65.4 % (cotes 64.0 %) |
Chi2 d'ensemble des ecarts aux cotes : 28.2 pour 24 cases (au hasard ~18) : les groupes se comportent comme les cotes le prevoient.

## 10. Backtesting chronologique des strategies

Periode evaluee : validation + test final (6524 matchs les plus recents), mise fixe de 1 unite, sans aucune information du futur ; les modeles sont appris uniquement sur la decouverte (9786 premiers matchs). Couts : aucun frais supplementaire (la marge est dans les cotes) ; limites de mise du site non modelisees (virtuel) ; cotes = cotes d'ouverture archivees (identiques aux cotes finales dans 100 % des cas).

| Strategie | Paris | Taux de reussite | Cote moy. | ROI | IC 95 % du ROI (bootstrap par round) | EV theorique (proba des cotes) | Perte max (unites) | Facteur de profit | Sharpe (par round) | Plus longue serie de pertes |
|---|---|---|---|---|---|---|---|---|---|---|
| Value betting : ensemble (edge >= 3 %) | 84 | 23.8 % | 6.00 | 8.2 % | -30.5 % a 66.2 % | 4.5 % | 15.9 | 1.107 | 0.041 | 10 |
| Toujours nul | 6524 | 23.5 % | 4.38 | -1.9 % | -6.2 % a 2.4 % | -5.7 % | 187.6 | 0.975 | -0.035 | 24 |
| BTTS Oui | 6524 | 57.9 % | 1.68 | -4.3 % | -6.6 % a -2.4 % | -4.3 % | 300.9 | 0.898 | -0.159 | 9 |
| Plus de 1,5 buts | 6524 | 83.3 % | 1.15 | -5.0 % | -5.9 % a -3.9 % | -4.9 % | 326.4 | 0.703 | -0.369 | 4 |
| Plus de 2,5 buts | 6524 | 61.8 % | 1.57 | -5.0 % | -6.9 % a -3.0 % | -5.7 % | 338.8 | 0.869 | -0.205 | 10 |
| Toujours le favori | 6524 | 55.7 % | 1.78 | -5.4 % | -7.8 % a -3.3 % | -5.7 % | 365.8 | 0.878 | -0.198 | 7 |
| Toujours domicile | 6524 | 47.0 % | 2.68 | -5.9 % | -9.2 % a -3.0 % | -5.7 % | 429.8 | 0.889 | -0.144 | 10 |
| Nul si match serre (< 6 pts) | 578 | 26.6 % | 3.57 | -6.1 % | -19.1 % a 7.5 % | -5.7 % | 47.2 | 0.917 | -0.047 | 17 |
| Value betting : regression logistique (edge >= 3 %) | 3321 | 32.4 % | 3.81 | -6.3 % | -12.0 % a -0.1 % | 7.6 % | 236.7 | 0.907 | -0.088 | 18 |
| Moins de 2,5 buts | 6524 | 38.2 % | 2.56 | -6.6 % | -9.5 % a -3.7 % | -5.7 % | 441.4 | 0.893 | -0.168 | 14 |
| Favori si proba >= 70 % | 980 | 75.1 % | 1.24 | -6.9 % | -10.2 % a -4.0 % | -5.7 % | 68.6 | 0.723 | -0.169 | 6 |
| Favori si proba >= 60 % | 2364 | 68.4 % | 1.37 | -7.3 % | -10.3 % a -4.7 % | -5.7 % | 175.7 | 0.769 | -0.214 | 7 |
| Hasard (1 issue 1X2 au hasard) | 6524 | 32.6 % | 3.88 | -7.6 % | -11.5 % a -3.7 % | -5.7 % | 515.2 | 0.887 | -0.152 | 20 |
| BTTS Non | 6524 | 42.1 % | 2.25 | -8.0 % | -10.6 % a -5.0 % | -3.4 % | 520.5 | 0.863 | -0.217 | 17 |
| Toujours exterieur | 6524 | 29.5 % | 4.52 | -8.3 % | -12.6 % a -4.1 % | -5.7 % | 576.6 | 0.882 | -0.151 | 18 |

Lecture : ROI > 0 avec un intervalle de confiance entierement positif serait necessaire pour parler d'avantage ; ici, observer l'IC : tout ce qui contient la perte de marge est du bruit. Facteur de profit < 1 = perdant.

**Simulation de robustesse (virtuelle)** : capital de depart 100 unites, 300 rounds tires au hasard (bootstrap) dans la periode de test, 600 trajectoires. "Ruine" = capital sous 1 unite.

| Strategie | Gestion de la mise | Risque de ruine | Capital median final | 5e centile | 95e centile |
|---|---|---|---|---|---|
| Favori si proba >= 70 % | mise fixe 1 unite | 0.0 % | 63.0 | 41.8 | 82.0 |
| Favori si proba >= 70 % | Kelly fractionnaire x 0,25 | 0.0 % | 100.0 | 100.0 | 100.0 |
| Plus de 1,5 buts | mise fixe 1 unite | 99.5 % | 0.7 | 0.1 | 1.0 |
| Plus de 1,5 buts | Kelly fractionnaire x 0,25 | 0.0 % | 18.0 | 5.7 | 56.0 |
| Value betting : ensemble (edge >= 3 %) | mise fixe 1 unite | 0.0 % | 129.2 | 58.8 | 199.3 |
| Value betting : ensemble (edge >= 3 %) | Kelly fractionnaire x 0,25 | 0.0 % | 113.0 | 97.4 | 131.4 |

Kelly ne mise que lorsque la probabilite estimee depasse celle des cotes : sans avantage reel, il ne mise presque jamais, ce qui illustre l'absence de valeur.

