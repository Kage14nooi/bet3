# Cotes Bet261, biais du generateur et coherence des marches

Source : 16 670 matchs avec cotes d'ouverture (archive Neon). Genere par `scripts/study-odds.ts`.

## 7A. Distribution des cotes 1X2 et resultats associes

Marge totale du bookmaker (somme des 1/cote - 1) : min 5.62 %, mediane 6.00 %, max 6.38 % (ecart-type 0.119 %) : la marge est pratiquement **constante**.

| Categorie | Issue | Cas | Part | Frequence reelle | IC 95 % | Proba brute (1/cote) | Proba normalisee | ROI |
|---|---|---|---|---|---|---|---|---|
| Cotes faibles (< 1,5) | 1 | 3971 | 23.8 % | 72.0 % | 70.6 % - 73.4 % | 75.8 % | 71.5 % | -5.0 % |
| Cotes faibles (< 1,5) | 2 | 804 | 4.8 % | 72.6 % | 69.5 % - 75.6 % | 76.1 % | 71.8 % | -4.7 % |
| Cotes faibles (< 1,5) | tous | 4775 | 9.5 % | 72.1 % | 70.9 % - 73.4 % | 75.8 % | 71.6 % | -4.9 % |
| Cotes moyennes (1,5 - 2,5) | 1 | 7684 | 46.1 % | 50.7 % | 49.5 % - 51.8 % | 53.2 % | 50.2 % | -4.8 % |
| Cotes moyennes (1,5 - 2,5) | 2 | 3564 | 21.4 % | 51.2 % | 49.5 % - 52.8 % | 52.9 % | 49.9 % | -3.0 % |
| Cotes moyennes (1,5 - 2,5) | tous | 11248 | 22.5 % | 50.8 % | 49.9 % - 51.7 % | 53.1 % | 50.1 % | -4.2 % |
| Cotes elevees (2,5 - 5) | 1 | 3406 | 20.4 % | 28.8 % | 27.3 % - 30.3 % | 31.0 % | 29.3 % | -6.7 % |
| Cotes elevees (2,5 - 5) | N | 13269 | 79.6 % | 24.3 % | 23.6 % - 25.1 % | 25.7 % | 24.3 % | -5.6 % |
| Cotes elevees (2,5 - 5) | 2 | 7239 | 43.4 % | 26.9 % | 25.9 % - 27.9 % | 29.1 % | 27.5 % | -7.0 % |
| Cotes elevees (2,5 - 5) | tous | 23914 | 47.8 % | 25.8 % | 25.2 % - 26.3 % | 27.5 % | 26.0 % | -6.2 % |
| Cotes extremes (>= 5) | 1 | 1609 | 9.7 % | 14.0 % | 12.4 % - 15.8 % | 14.6 % | 13.8 % | -6.1 % |
| Cotes extremes (>= 5) | N | 3401 | 20.4 % | 15.6 % | 14.4 % - 16.8 % | 16.8 % | 15.8 % | -7.3 % |
| Cotes extremes (>= 5) | 2 | 5063 | 30.4 % | 11.8 % | 10.9 % - 12.7 % | 13.5 % | 12.8 % | -13.1 % |
| Cotes extremes (>= 5) | tous | 10073 | 20.1 % | 13.4 % | 12.8 % - 14.1 % | 14.8 % | 14.0 % | -10.0 % |

## 7B. Probabilite implicite brute / normalisee / frequence observee

Cotes a +/- 5 % de chaque valeur de reference (toutes issues confondues) :

| Cote | Cas | 1/cote exact | Brute moyenne | Normalisee moyenne | Frequence observee | IC 95 % de la frequence |
|---|---|---|---|---|---|---|
| 1.20 | 1185 | 83.33 % | 83.29 % | 78.58 % | 78.23 % | 75.8 % - 80.5 % (normalisee dans l'IC) |
| 1.50 | 2343 | 66.67 % | 66.80 % | 63.02 % | 62.95 % | 61.0 % - 64.9 % (normalisee dans l'IC) |
| 2.00 | 2132 | 50.00 % | 50.13 % | 47.29 % | 48.17 % | 46.1 % - 50.3 % (normalisee dans l'IC) |
| 3.00 | 1955 | 33.33 % | 33.33 % | 31.45 % | 30.38 % | 28.4 % - 32.5 % (normalisee dans l'IC) |
| 5.00 | 2751 | 20.00 % | 20.07 % | 18.93 % | 19.05 % | 17.6 % - 20.6 % (normalisee dans l'IC) |
| 10.00 | 402 | 10.00 % | 10.03 % | 9.47 % | 7.96 % | 5.7 % - 11.0 % (normalisee dans l'IC) |

## 7C. Erreurs de calibration

| Role de l'issue | Tranche de proba normalisee | Cas | Attendu | Observe | z | Periodes de meme signe |
|---|---|---|---|---|---|---|
| Favori | 30 %-40 % | 1611 | 38.0 % | 37.2 % | -0.67 | 5/6 |
| Favori | 40 %-50 % | 4586 | 45.0 % | 46.3 % | 1.72 | 5/6 |
| Favori | 50 %-60 % | 4456 | 54.6 % | 54.8 % | 0.21 | 5/6 |
| Favori | 60 %-70 % | 3523 | 64.8 % | 65.1 % | 0.39 | 3/6 |
| Favori | 70 %-80 % | 1987 | 74.5 % | 74.6 % | 0.10 | 4/6 |
| Favori | 80 %-100 % | 507 | 82.1 % | 86.4 % | 2.52 | 5/6 |
| Milieu | 20 %-30 % | 2987 | 26.3 % | 25.9 % | -0.45 | 3/6 |
| Milieu | 30 %-40 % | 3435 | 33.6 % | 33.2 % | -0.49 | 4/6 |
| Outsider | 0 %-10 % | 1687 | 7.7 % | 7.2 % | -0.79 | 3/6 |
| Outsider | 10 %-20 % | 5616 | 15.3 % | 15.2 % | -0.36 | 4/6 |
| Outsider | 20 %-30 % | 2884 | 23.2 % | 21.8 % | -1.85 | 5/6 |
| Nul | 10 %-20 % | 4361 | 16.6 % | 16.2 % | -0.80 | 4/6 |
| Nul | 20 %-30 % | 12014 | 24.5 % | 24.6 % | 0.29 | 3/6 |
| Nul | 30 %-40 % | 295 | 30.8 % | 32.5 % | 0.66 | 4/6 |

Benjamini-Hochberg (q = 5 %) sur 14 tranches : **0** tranche(s) significative(s). Sans correction on en attendrait ~0.7 par hasard.

**Calibration par periode** (6 periodes egales ; erreur absolue moyenne ECE ; chi2 sur 10 tranches de proba, toutes issues) :

| Periode | Matchs | Erreur de calibration (ECE) | chi2 | p |
|---|---|---|---|---|
| 1 | 2779 | 1.51 % | 13.6 | 0.1899 |
| 2 | 2778 | 1.81 % | 19.2 | 0.0373 |
| 3 | 2778 | 1.28 % | 12.7 | 0.2426 |
| 4 | 2779 | 0.61 % | 2.3 | 0.9929 |
| 5 | 2778 | 0.63 % | 2.4 | 0.9926 |
| 6 | 2778 | 1.23 % | 8.2 | 0.6078 |

**Comment la marge est repartie (retrait de la marge)** : methode proportionnelle (p = (1/cote) / somme), methode de puissance (p proportionnel a (1/cote)^k) et methode de Shin. k est regle sur les 60 % premiers matchs, juge sur les 20 % derniers.

| Methode | Log-loss 1N2 (test) | Gain vs proportionnelle | z |
|---|---|---|---|
| Proportionnelle | 0.97266 | - | - |
| Puissance (k = 1.06) | 0.97402 | -0.00136 | -2.59 |
| Shin | 0.97386 | -0.00121 | -2.48 |

k = 1 signifie que la marge est repartie proportionnellement ; k > 1 signifie qu'elle est plus lourde sur les outsiders (biais favori-outsider).

## 7D. Variations de cotes

L'archive contient, pour chaque match, la cote d'ouverture et la derniere cote observee par le collecteur (toutes les ~40 s avant le coup d'envoi). Sur 17 360 matchs, **elles sont identiques dans 100 % des cas** : les cotes Bet261 ne bougent pas entre leur publication et le coup d'envoi. Il n'existe donc **aucun mouvement de cotes a analyser** (ni amplitude, ni direction) : ce n'est pas un manque de donnees, c'est une propriete du jeu.

## 8. Biais statistiques du generateur

**Programmation** : 20 equipes ; 1667 rounds sur 1667 (complets) font jouer chaque equipe exactement une fois ; 0 anomalie(s).

**Differences entre equipes, une fois les cotes prises en compte** (z de l'ecart entre resultats reels et resultats prevus par les cotes) :

| Equipe | z victoires | z nuls | z plus de 2,5 buts |
|---|---|---|---|
| Brighton | -1.08 | -1.02 | 1.29 |
| Burnley | 0.08 | -0.34 | 0.07 |
| C. Palace | 0.95 | -0.10 | 1.29 |
| Everton | -1.11 | 1.82 | -0.55 |
| Fulham | -1.33 | 0.84 | -0.93 |
| Leeds | -0.78 | -1.13 | -0.60 |
| Manchester Red | 1.29 | -0.00 | 0.73 |
| Newcastle | 0.30 | 0.89 | 0.87 |
| Spurs | 0.26 | -1.15 | 0.99 |
| Wolverhampton | -0.14 | 1.19 | -0.79 |
| A. Villa | 0.61 | 0.26 | 1.07 |
| Bournemouth | 0.24 | -0.36 | 0.95 |
| Brentford | 1.53 | -0.54 | 1.00 |
| Liverpool | -0.78 | -0.75 | 0.32 |
| London Blues | -1.35 | 0.29 | -0.35 |
| London Reds | 1.66 | -0.34 | 2.30 |
| N. Forest | -0.39 | 0.77 | 0.96 |
| Sunderland | -0.11 | -0.43 | -0.39 |
| West Ham | -0.80 | 0.02 | 1.00 |
| Manchester Blue | 0.72 | -0.23 | 0.47 |

Test d'ensemble (somme des z^2, 20 equipes) : victoires chi2 = 16.8 (p = 0.6654) ; nuls chi2 = 12.1 (p = 0.9140) ; plus de 2,5 chi2 = 18.6 (p = 0.5475). Un p tres petit signifierait que les cotes sous-estiment ou surestiment systematiquement certaines equipes.

**Differences entre saisons** (41 saisons completes) : heterogeneite des victoires a domicile (ecarts aux cotes) chi2/ddl = 1.41 (p = 0.0432) ; des buts moyens chi2/ddl = 1.36 (p = 0.0610). Saisons a |z| > 2,5 : 179209 (victoires z=0.6, buts z=2.8) ; 179331 (victoires z=-0.1, buts z=-3.2) ; 179515 (victoires z=1.8, buts z=-3.0).

**Differences entre periodes** (6 periodes egales) : repartition 1N2 chi2 = 21.0 (10 ddl, p = 0.0212) ; repartition du total de buts chi2 = 22.4 (30 ddl, p = 0.8381).

**Changements soudains de comportement (CUSUM)** : plus grand ecart cumule par rapport a la moyenne, avec test de permutation (300 melanges) :

| Serie | Statistique CUSUM normalisee | Position du point de rupture le plus probable | p |
|---|---|---|---|
| Victoire domicile | 1.345 | 55 % de l'historique | 0.0598 |
| Nul | 1.451 | 55 % de l'historique | 0.0399 |
| Total de buts | 0.818 | 65 % de l'historique | 0.4784 |
| Plus de 2,5 | 0.796 | 76 % de l'historique | 0.5548 |

**Entropie des sequences de resultats 1N2** (blocs de k resultats consecutifs ; comparee a 100 melanges aleatoires ; z proche de 0 = aucun ordre cache) :

| k | Entropie observee (bits) | Moyenne melangee | Ecart-type | z |
|---|---|---|---|---|
| 1 | 1.5141 | 1.5141 | 0.0000 | NaN |
| 2 | 3.0277 | 3.0279 | 0.0001 | -1.55 |
| 3 | 4.5402 | 4.5413 | 0.0004 | -3.05 |
| 4 | 6.0517 | 6.0532 | 0.0006 | -2.24 |
| 5 | 7.5576 | 7.5604 | 0.0012 | -2.28 |
| 6 | 9.0495 | 9.0530 | 0.0022 | -1.53 |

Entropie du total de buts : 2.5743 bits (max 2.807).

**Frequence des resultats extremes** (par periode) :

| Evenement | Matchs | Frequence | Par periode (6) |
|---|---|---|---|
| Total = 6 buts | 649 | 3.89 % | 3.8 % / 3.6 % / 4.4 % / 4.0 % / 4.1 % / 3.5 % |
| Total >= 5 buts | 2672 | 16.03 % | 15.9 % / 16.3 % / 17.1 % / 15.0 % / 16.6 % / 15.3 % |
| Total = 0 (0-0) | 824 | 4.94 % | 5.2 % / 4.3 % / 4.9 % / 4.5 % / 5.3 % / 5.4 % |
| Ecart >= 4 buts | 1354 | 8.12 % | 8.0 % / 8.1 % / 8.7 % / 8.9 % / 7.4 % / 7.7 % |
| Victoire par 5+ buts | 399 | 2.39 % | 2.2 % / 2.6 % / 2.6 % / 2.5 % / 2.4 % / 2.2 % |

**Total de buts : attendu d'apres les cotes (Total exact normalise) contre observe** :

| Total | Matchs | Attendu | Observe | z |
|---|---|---|---|---|
| 0 | 16310 | 5.29 % | 4.97 % | -1.83 |
| 1 | 16310 | 12.00 % | 11.61 % | -1.54 |
| 2 | 16310 | 21.31 % | 21.43 % | 0.39 |
| 3 | 16310 | 25.33 % | 25.39 % | 0.19 |
| 4 | 16310 | 20.02 % | 20.57 % | 1.76 |
| 5 | 16310 | 12.25 % | 12.13 % | -0.45 |
| 6 | 16310 | 3.82 % | 3.91 % | 0.58 |
Chi2 d'ensemble = 9.5 (6 ddl, p = 0.1458).

## 11D. Relations et coherence entre marches

Probabilite de "Plus de L buts" lue dans deux marches differents : le marche Plus/Moins (normalise) et le marche Total exact (normalise). Si le jeu etait incoherent entre marches, leur difference aurait un pouvoir predictif. beta = effet de la difference sur le resultat reel, au-dela du marche Plus/Moins :

| Ligne | Matchs | Proba Plus/Moins | Proba Total exact | Ecart moyen | Ecart-type de l'ecart | beta | z de beta | Log-loss Plus/Moins | Log-loss Total exact |
|---|---|---|---|---|---|---|---|---|---|
| Plus de 1.5 | 16310 | 82.72 % | 82.72 % | -0.00 % | 0.0004 | -2.330 | -0.30 | 0.44237 | 0.44237 |
| Plus de 2.5 | 16310 | 61.41 % | 61.41 % | 0.00 % | 0.0005 | -14.632 | -2.04 | 0.64946 | 0.64944 |
| Plus de 3.5 | 16310 | 36.09 % | 36.09 % | -0.00 % | 0.0005 | -9.533 | -1.32 | 0.64216 | 0.64215 |

Correlation entre la force du favori (proba du favori 1X2) et la probabilite de plus de 2,5 buts : **0.535** (plus le favori est fort, plus le marche attend de buts). Correlation 1X2 / BTTS, nombre de buts / BTTS et score exact / marches principaux : voir `docs/ANALYSE-STRUCTURES.md` (probabilites conditionnelles).

