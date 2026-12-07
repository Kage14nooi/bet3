# Etude des structures : cycles, transitions, scores, marches

Source : 16 670 matchs avec cotes (archive Neon). Genere par `scripts/study-structure.ts` dans GitHub Actions. Principe : chaque effet est compare a ce que le **hasard** (et les cotes, qui integrent la force des equipes) produirait ; une valeur de p proche de 0 = signal, sinon bruit. Avec plusieurs centaines de tests, il faut p < 0,0001 environ pour croire a un signal (correction de Bonferroni).

## 2. Cycles et repetitions (suite chronologique de tous les matchs)

Les series sont des **ecarts a ce que les cotes predisaient** (resultat reel - probabilite des cotes), pour retirer l'effet de la force des equipes. Une dependance entre matchs successifs s'y verrait comme une autocorrelation.

| Serie | Decalages significatifs (ACF 1-100) | Plus forte autocorrelation | Ljung-Box p (10/20/50/100 decalages) | 3 pics du periodogramme (Fourier) : periode et p |
|---|---|---|---|---|
| Victoire domicile | 6/100 (attendu ~5) | 0.025 (decalage 66) | 0.1451 / 0.2359 / 0.4709 / 0.1202 | 3.1 matchs (p=1.0000) ; 6.0 matchs (p=1.0000) ; 58.8 matchs (p=1.0000) |
| Nul | 7/100 (attendu ~5) | -0.025 (decalage 92) | 0.1731 / 0.5657 / 0.4731 / 0.1831 | 9.2 matchs (p=1.0000) ; 4.9 matchs (p=1.0000) ; 2.2 matchs (p=1.0000) |
| Victoire exterieur | 6/100 (attendu ~5) | 0.020 (decalage 66) | 0.1496 / 0.2459 / 0.6301 / 0.7339 | 2.5 matchs (p=1.0000) ; 9.0 matchs (p=1.0000) ; 3.4 matchs (p=1.0000) |
| Total de buts | 6/100 (attendu ~5) | 0.023 (decalage 76) | 0.5651 / 0.4116 / 0.1577 / 0.2745 | 9.7 matchs (p=1.0000) ; 2.4 matchs (p=1.0000) ; 474.9 matchs (p=1.0000) |
| Plus de 2,5 buts | 5/100 (attendu ~5) | 0.018 (decalage 99) | 0.9683 / 0.9823 / 0.9788 / 0.8860 | 2.3 matchs (p=0.4672) ; 6.2 matchs (p=1.0000) ; 3.6 matchs (p=1.0000) |
| Les 2 marquent | 4/100 (attendu ~5) | -0.027 (decalage 85) | 0.8569 / 0.6278 / 0.5096 / 0.2535 | 3.8 matchs (p=0.1976) ; 3.3 matchs (p=0.7100) ; 2.5 matchs (p=1.0000) |

Bilan : 34 decalages sur 600 sortent de la zone de hasard a 95 % (on en attend environ 30 par pur hasard). Ljung-Box : 0 tests sur 24 sous 0,0001.

PACF "Victoire domicile" (decalages 1 a 10) : -0.004, 0.011, 0.012, -0.017, 0.005, 0.007, 0.000, -0.014, -0.005, 0.002 (zone de hasard +/- 0.015).
PACF "Total de buts" (decalages 1 a 10) : -0.007, -0.000, -0.008, -0.001, -0.002, 0.007, 0.015, 0.012, 0.002, 0.003 (zone de hasard +/- 0.015).

**Test des series (Runs test)** : alternance anormale de resultats par rapport au hasard (z entre -2 et 2 = normal).

| Suite binaire | Series observees | Attendues | z | p |
|---|---|---|---|---|
| Victoire domicile (oui/non) | 8273 | 8319 | -0.71 | 0.4757 |
| Plus de 2,5 buts | 7912 | 7857 | 0.91 | 0.3623 |
| Les 2 marquent | 8156 | 8148 | 0.13 | 0.8983 |
| Ecart victoire domicile >0 (surprise) | 8273 | 8319 | -0.71 | 0.4757 |

**Repetitions a distance** : probabilite que le match i ait le meme score / meme resultat 1N2 / meme total que le match i-k, comparee a ce qu'un tirage independant donnerait (somme des frequences au carre).

*Score exact* (attendu au hasard : 5.92 %)

| Decalage | 1 | 2 | 3 | 5 | 10 | 20 | 50 |
|---|---|---|---|---|---|---|---|
| Observe | 5.46 % | 6.16 % | 6.00 % | 5.94 % | 5.86 % | 6.23 % | 5.94 % |
| z | -2.5 | 1.3 | 0.4 | 0.1 | -0.4 | 1.7 | 0.1 |

*Resultat 1N2* (attendu au hasard : 36.70 %)

| Decalage | 1 | 2 | 3 | 5 | 10 | 20 | 50 |
|---|---|---|---|---|---|---|---|
| Observe | 36.29 % | 37.20 % | 36.56 % | 36.77 % | 36.42 % | 38.28 % | 37.74 % |
| z | -1.1 | 1.3 | -0.4 | 0.2 | -0.8 | 4.2 | 2.8 |

*Total de buts* (attendu au hasard : 18.51 %)

| Decalage | 1 | 2 | 3 | 5 | 10 | 20 | 50 |
|---|---|---|---|---|---|---|---|
| Observe | 17.74 % | 18.57 % | 18.73 % | 18.38 % | 18.41 % | 18.47 % | 18.86 % |
| z | -2.6 | 0.2 | 0.7 | -0.4 | -0.3 | -0.1 | 1.2 |

Plus grand ecart sur les 150 mesures (score/1N2/total x decalages 1 a 50) : z = 4.22 (Resultat 1N2, decalage 20). Seuil de Bonferroni a 150 tests : |z| > 3,4.

**Combinaisons de scores successifs** (score du match i puis du match i+1) : chi2 = 461, 435 degres de liberte, p = 0.1840 (295 combinaisons trop rares regroupees).

**Sequences de 5, 10, 20, 50 matchs** : on decoupe la suite en blocs ; si les resultats arrivaient en "vagues" (series de victoires, periodes riches en buts), la variance des blocs depasserait celle du hasard. Indice = chi2 / degres de liberte (1 = hasard).

| Evenement | Blocs de 5 | Blocs de 10 | Blocs de 20 | Blocs de 50 |
|---|---|---|---|---|
| Victoires domicile | 1.001 (p=0.4779) | 1.008 (p=0.3999) | 1.039 (p=0.2094) | 1.083 (p=0.1433) |
| Nuls | 0.953 (p=0.9727) | 0.928 (p=0.9834) | 0.867 (p=0.9976) | 0.922 (p=0.8438) |
| Plus de 2,5 buts | 0.979 (p=0.7983) | 1.001 (p=0.4821) | 0.967 (p=0.7490) | 0.968 (p=0.6508) |
| Les 2 marquent | 1.010 (p=0.3408) | 1.027 (p=0.2176) | 1.041 (p=0.1982) | 0.925 (p=0.8333) |

**Information mutuelle** entre le resultat 1N2 du match i et du match i+k (0 = independants), avec test de permutation (300 melanges) :

| Decalage | Information mutuelle (nats) | p (permutation) |
|---|---|---|
| 1 | 0.00030 | 0.0299 |
| 2 | 0.00032 | 0.0166 |
| 3 | 0.00012 | 0.4186 |
| 5 | 0.00016 | 0.2658 |
| 10 | 0.00007 | 0.7209 |

Attention : sur la suite brute, la force des equipes (donc les memes equipes qui reviennent) peut creer de petites dependances ; le test sur les ecarts aux cotes ci-dessus est plus strict.

**Cycles journaliers et hebdomadaires**

Les donnees couvrent 3.0 jours : un cycle **hebdomadaire est impossible a tester** (pas assez de jours) ; le cycle journalier est testable.

| Decoupage | Serie | chi2 | ddl | p |
|---|---|---|---|---|
| Heure du jour (UTC) | Victoire domicile | 35.8 | 24 | 0.0570 |
| Heure du jour (UTC) | Total de buts | 31.7 | 24 | 0.1350 |
| Heure du jour (UTC) | Plus de 2,5 | 25.4 | 24 | 0.3869 |
| Minute dans l'heure (30 creneaux de 2 min) | Victoire domicile | 31.1 | 30 | 0.4120 |
| Minute dans l'heure (30 creneaux de 2 min) | Total de buts | 35.6 | 30 | 0.2228 |

## 3. Sequences et transitions (par equipe, dans l'ordre chronologique)

**Transitions du resultat d'une equipe** (ligne = resultat precedent, colonne = resultat suivant). Chaque case : frequence observee, frequence que les cotes predisaient, ecart z. Si la "forme" influençait le jeu, les cases s'ecarteraient des cotes.

|  | Victoire | Nul | Defaite | Matchs |
|---|---|---|---|---|
| Apres victoire | 40.6 % (cotes 41.0 %, z=-0.9) | 22.4 % (cotes 22.3 %, z=0.2) | 37.0 % (cotes 36.7 %, z=0.7) | 12901 |
| Apres nul | 38.8 % (cotes 38.4 %, z=0.8) | 22.5 % (cotes 22.6 %, z=-0.3) | 38.7 % (cotes 38.9 %, z=-0.4) | 7518 |
| Apres defaite | 36.8 % (cotes 36.6 %, z=0.3) | 22.8 % (cotes 22.8 %, z=0.0) | 40.5 % (cotes 40.6 %, z=-0.3) | 12901 |

Test d'ensemble : chi2 = 2.3 (ddl 6), p = 0.8867.

**Over/Under 2,5** (equipe, match precedent -> suivant)

|  | Under 2,5 | Over 2,5 | Matchs |
|---|---|---|---|
| Apres Under 2,5 | 38.3 % (cotes 38.6 %, z=-0.8) | 61.7 % (cotes 61.4 %, z=0.8) | 12668 |
| Apres Over 2,5 | 37.8 % (cotes 38.5 %, z=-2.1) | 62.2 % (cotes 61.5 %, z=2.1) | 20652 |

p = 0.0059.

**BTTS**

|  | BTTS Non | BTTS Oui | Matchs |
|---|---|---|---|
| Apres BTTS Non | 43.1 % (cotes 43.1 %, z=0.1) | 56.9 % (cotes 56.9 %, z=-0.1) | 14160 |
| Apres BTTS Oui | 42.0 % (cotes 42.8 %, z=-2.4) | 58.0 % (cotes 57.2 %, z=2.4) | 19160 |

p = 0.0029.

**Categories de buts (total du match)**

|  | 0-1 but | 2-3 buts | 4+ buts | Matchs |
|---|---|---|---|---|
| Apres 0-1 but | 16.9 % (cotes 17.3 %, z=-0.8) | 47.5 % (cotes 46.6 %, z=1.2) | 35.6 % (cotes 36.0 %, z=-0.7) | 5518 |
| Apres 2-3 buts | 16.7 % (cotes 17.3 %, z=-2.1) | 46.7 % (cotes 46.6 %, z=0.3) | 36.6 % (cotes 36.1 %, z=1.4) | 15638 |
| Apres 4 buts et plus | 16.2 % (cotes 17.2 %, z=-2.9) | 46.9 % (cotes 46.6 %, z=0.7) | 36.9 % (cotes 36.2 %, z=1.6) | 12164 |

p = 0.0021.

**Repetition du meme score pour une equipe** (match suivant = meme score que le precedent, du point de vue de l'equipe) : 5.98 % observe contre 6.21 % attendu (z = -1.70).

**Resultat du match suivant apres un score particulier** (score du point de vue de l'equipe : buts pour - buts contre) :

| Score precedent | Cas | Victoire | Nul | Defaite |
|---|---|---|---|---|
| 0-0 | 1648 | 36.3 % (cotes 37.6 %, z=-1.2) | 24.0 % (cotes 22.7 %, z=1.3) | 39.7 % (cotes 39.8 %, z=-0.1) |
| 1-0 | 1935 | 36.8 % (cotes 39.2 %, z=-2.4) | 22.7 % (cotes 22.4 %, z=0.3) | 40.5 % (cotes 38.4 %, z=2.1) |
| 0-1 | 1935 | 36.7 % (cotes 36.3 %, z=0.4) | 22.6 % (cotes 22.6 %, z=0.0) | 40.7 % (cotes 41.1 %, z=-0.4) |
| 1-1 | 3654 | 38.9 % (cotes 38.1 %, z=1.1) | 22.2 % (cotes 22.6 %, z=-0.5) | 38.9 % (cotes 39.4 %, z=-0.6) |
| 2-0 | 1748 | 39.5 % (cotes 40.9 %, z=-1.3) | 23.3 % (cotes 22.2 %, z=1.1) | 37.2 % (cotes 36.9 %, z=0.3) |
| 0-2 | 1748 | 36.4 % (cotes 36.0 %, z=0.4) | 22.5 % (cotes 22.7 %, z=-0.2) | 41.1 % (cotes 41.3 %, z=-0.3) |
| 2-1 | 2818 | 39.3 % (cotes 39.9 %, z=-0.7) | 23.7 % (cotes 22.5 %, z=1.5) | 37.0 % (cotes 37.5 %, z=-0.7) |
| 1-2 | 2818 | 39.4 % (cotes 37.7 %, z=2.1) | 21.7 % (cotes 22.8 %, z=-1.4) | 38.9 % (cotes 39.6 %, z=-0.8) |
| 3-0 | 1426 | 42.6 % (cotes 41.7 %, z=0.8) | 21.9 % (cotes 22.2 %, z=-0.2) | 35.5 % (cotes 36.1 %, z=-0.6) |
| 0-3 | 1426 | 35.5 % (cotes 36.1 %, z=-0.5) | 23.6 % (cotes 23.0 %, z=0.5) | 41.0 % (cotes 40.9 %, z=0.0) |
| 3-1 | 1672 | 42.2 % (cotes 41.8 %, z=0.4) | 22.5 % (cotes 22.2 %, z=0.3) | 35.2 % (cotes 36.0 %, z=-0.7) |
| 4-0 | 749 | 45.3 % (cotes 43.6 %, z=1.0) | 20.4 % (cotes 22.1 %, z=-1.1) | 34.3 % (cotes 34.2 %, z=0.0) |

**Chaine de Markov d'ordre 2** (9 contextes de 2 resultats precedents) : chi2 = 30.9 pour 18 ddl, p = 0.0294 ; 0 cases a |z|>3 sur 27 (attendu ~0.1). Les 5 plus fortes : apres VN -> victoire 45.1 % vs cotes 43.4 % (z=2.1, n=2892) ; apres NV -> victoire 38.4 % vs cotes 40.0 % (z=-1.9, n=2916) ; apres ND -> victoire 38.3 % vs cotes 36.9 % (z=1.7, n=2906) ; apres VN -> defaite 33.0 % vs cotes 34.2 % (z=-1.6, n=2892) ; apres VD -> nul 23.5 % vs cotes 22.7 % (z=1.4, n=4767). Seuil Bonferroni |z|>3.7.

**Chaine de Markov d'ordre 3** (27 contextes de 3 resultats precedents) : chi2 = 84.0 pour 54 ddl, p = 0.0056 ; 0 cases a |z|>3 sur 81 (attendu ~0.2). Les 5 plus fortes : apres DNN -> victoire 31.5 % vs cotes 35.0 % (z=-2.1, n=663) ; apres VND -> victoire 42.3 % vs cotes 39.4 % (z=2.0, n=952) ; apres DVV -> victoire 41.0 % vs cotes 43.0 % (z=-1.9, n=1737) ; apres VND -> defaite 35.0 % vs cotes 37.7 % (z=-1.9, n=952) ; apres DNV -> victoire 34.8 % vs cotes 37.4 % (z=-1.8, n=993). Seuil Bonferroni |z|>4.0.

**Les chaines de Markov battent-elles le modele independant ?** Apprentissage sur les 11669 premiers matchs, test sur les 5001 derniers (jamais vus). Mesure : log-loss 1N2 (plus bas = mieux).

| Modele | Log-loss test | Gain vs cotes | z du gain |
|---|---|---|---|
| Independant (cotes seules) | 0.96645 | - | - |
| Markov ordre 1 (cotes corrigees par l'historique de chaque equipe) | 0.96787 | -0.00142 | -3.30 |
| Markov ordre 2 (cotes corrigees par l'historique de chaque equipe) | 0.96846 | -0.00201 | -3.08 |
| Markov ordre 3 (cotes corrigees par l'historique de chaque equipe) | 0.96997 | -0.00353 | -3.87 |

Un gain positif avec z>2 serait un signal ; un gain nul ou negatif signifie que le passe d'une equipe n'apporte rien de plus que les cotes.

## 4. Analyse avancee des scores

| Probabilite empirique | Valeur |
|---|---|
| Domicile marque au moins 1 but | 81.1 % |
| Domicile ne marque pas | 18.9 % |
| Exterieur marque au moins 1 but | 71.5 % |
| Exterieur ne marque pas | 28.5 % |
| Domicile marque 2 buts ou plus | 51.1 % |
| Exterieur marque 2 buts ou plus | 35.3 % |
| Domicile concede 2 buts ou plus | 35.3 % |
| Exterieur concede 2 buts ou plus | 51.1 % |
| Victoire domicile sans encaisser | 23.6 % |
| Victoire exterieur sans encaisser | 14.0 % |
| Victoire domicile avec BTTS | 24.2 % |
| Victoire exterieur avec BTTS | 15.7 % |
| Nul 0-0 | 4.9 % |
| Nul avec 1 but par equipe (1-1) | 11.0 % |
| Nul avec 2 buts ou plus par equipe | 6.7 % |

**Distribution conjointe des buts** (ligne = buts domicile, colonne = buts exterieur, en % des matchs) :

| Dom \ Ext | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| 0 | 4.94 % | 5.27 % | 4.18 % | 2.72 % | 1.27 % | 0.44 % | 0.11 % |
| 1 | 6.35 % | 10.96 % | 7.31 % | 3.62 % | 1.41 % | 0.31 % | - |
| 2 | 6.31 % | 9.61 % | 5.95 % | 2.50 % | 0.56 % | - | - |
| 3 | 5.84 % | 6.42 % | 3.29 % | 0.70 % | - | - | - |
| 4 | 3.23 % | 3.04 % | 0.89 % | - | - | - | - |
| 5 | 1.45 % | 0.92 % | - | - | - | - | - |
| 6 | 0.39 % | - | - | - | - | - | - |

Correlation brute entre buts domicile et exterieur : **-0.272**. Test d'independance (buts domicile x buts exterieur) : chi2 = 1173, 27 cases, p = <0,0001 (la tronque a 6 buts au total impose une dependance negative aux gros scores).

**Modeles de scores** : on estime la force offensive/defensive de chaque equipe (modele de Maher) sur le premier 60 % des matchs, on regle le niveau de "shrinkage" (modele hierarchique : les equipes sont tirees vers la moyenne) et les parametres de chaque famille sur les 20 % suivants, puis on juge sur les 20 % derniers. Mesure : log-vraisemblance moyenne du score exact reel (plus haut = mieux).

| Modele | Parametre choisi (validation) | Log-vraisemblance validation | Log-vraisemblance TEST |
|---|---|---|---|
| Poisson independant (tronque a 6 buts) | - | -2.8789 | -2.8864 |
| Dixon-Coles | rho=-0.1 | -2.8756 | -2.8837 |
| Poisson bivarie | theta=0 | -2.8789 | -2.8864 |
| Poisson a zeros gonfles (ZIP) | pi=0 | -2.8789 | -2.8864 |
| Binomiale negative | r=infini | -2.8789 | -2.8864 |
Niveau de shrinkage retenu (equipes tirees vers la moyenne) : 0.

| Sur la periode test | Log-loss 1N2 | Log-loss Plus de 2,5 |
|---|---|---|
| Modele (Dixon-Coles + forces d'equipes) | 0.9814 | 0.6687 |
| Marche (cotes sans marge) | 0.9727 | 0.6581 |

Correlation des buts des deux equipes **apres retrait de la force des equipes** : -0.154.

## 5. Analyse des marches de paris

Marches disponibles dans l'archive : 1X2, Plus/Moins (lignes 0,5 a 3,5), BTTS (G/NG), Total de buts exact, Multi-Buts, Score exact. **Non disponibles** : Over/Under 4,5, buts par equipe, mi-temps, Double chance et Draw No Bet cotes (traites plus bas avec cotes theoriques).

| Pari | Matchs | Frequence reelle | Probabilite des cotes | Cote moyenne | Cotes 10/50/90 % | Calibration (max |z| sur 5 tranches) | Rentabilite (ROI) | ROI par periode (min a max, 6 periodes) | ROI sur les 2 dernieres periodes |
|---|---|---|---|---|---|---|---|---|---|
| 1X2 | Domicile | 16670 | 47.7 % | 47.5 % | 2.66 | 1.31/1.94/4.92 | 1.0 | -5.4 % | -11 % a -1 % | -4.8 % |
| 1X2 | Nul | 16670 | 22.6 % | 22.6 % | 4.38 | 3.43/4.04/5.85 | 1.3 | -5.9 % | -12 % a -0 % | -1.9 % |
| 1X2 | Exterieur | 16670 | 29.7 % | 29.9 % | 4.53 | 1.68/3.63/8.78 | 2.3 | -7.9 % | -14 % a -2 % | -8.7 % |
| Moins de 0.5 buts | 16310 | 5.0 % | 5.3 % | 20.49 | 11.70/19.33/31.53 | 1.8 | -10.8 % | -23 % a 1 % | -4.1 % |
| Plus de 1.5 buts | 16310 | 83.4 % | 82.7 % | 1.15 | 1.06/1.13/1.25 | 2.5 | -4.8 % | -6 % a -4 % | -5.2 % |
| Moins de 1.5 buts | 16310 | 16.6 % | 17.3 % | 5.97 | 3.86/5.70/8.57 | 2.4 | -8.5 % | -15 % a -3 % | -6.1 % |
| Plus de 2.5 buts | 16310 | 62.0 % | 61.4 % | 1.56 | 1.31/1.52/1.87 | 1.3 | -4.8 % | -6 % a -3 % | -5.5 % |
| Moins de 2.5 buts | 16310 | 38.0 % | 38.6 % | 2.56 | 1.91/2.48/3.35 | 1.3 | -7.3 % | -9 % a -3 % | -5.6 % |
| Plus de 3.5 buts | 16310 | 36.6 % | 36.1 % | 2.76 | 2.01/2.62/3.67 | 1.1 | -4.4 % | -8 % a -3 % | -6.5 % |
| Moins de 3.5 buts | 16310 | 63.4 % | 63.9 % | 1.50 | 1.27/1.47/1.78 | 1.2 | -6.5 % | -8 % a -4 % | -5.1 % |
| BTTS Oui | 16310 | 57.5 % | 57.0 % | 1.68 | 1.45/1.65/1.95 | 1.6 | -4.9 % | -6 % a -4 % | -4.6 % |
| BTTS Non | 16310 | 42.5 % | 43.0 % | 2.25 | 1.83/2.21/2.70 | 1.9 | -6.8 % | -8 % a -5 % | -7.4 % |
| Total exact = 0 | 16310 | 5.0 % | 5.9 % | 19.39 | 11.08/18.29/29.84 | - | -15.6 % | -27 % a -5 % | -9.2 % |
| Total exact = 1 | 16310 | 11.6 % | 13.4 % | 8.00 | 5.46/7.64/11.17 | - | -12.5 % | -16 % a -9 % | -12.1 % |
| Total exact = 2 | 16310 | 21.4 % | 23.9 % | 4.28 | 3.57/4.15/5.19 | - | -10.8 % | -13 % a -9 % | -9.7 % |
| Total exact = 3 | 16310 | 25.4 % | 28.4 % | 3.53 | 3.44/3.49/3.67 | - | -10.4 % | -13 % a -8 % | -9.3 % |
| Total exact = 4 | 16310 | 20.6 % | 22.4 % | 4.56 | 3.84/4.37/5.52 | - | -8.5 % | -12 % a -3 % | -11.8 % |
| Total exact = 5 | 16310 | 12.1 % | 13.7 % | 8.00 | 5.20/7.40/11.53 | - | -10.7 % | -20 % a -6 % | -10.4 % |
| Total exact = 6 | 16271 | 3.9 % | 4.3 % | 29.46 | 14.01/25.63/49.59 | - | -10.7 % | -18 % a 0 % | -12.7 % |
| Multi-Buts 0-1-2 | 16310 | 38.0 % | 42.4 % | 2.46 | 1.84/2.39/3.23 | - | -10.7 % | -13 % a -7 % | -9.0 % |
| Multi-Buts 1-2-3 | 16310 | 58.4 % | 64.5 % | 1.57 | 1.37/1.54/1.81 | - | -9.5 % | -11 % a -8 % | -8.6 % |
| Multi-Buts 2-3-4 | 16310 | 67.4 % | 73.3 % | 1.36 | 1.34/1.35/1.41 | - | -8.1 % | -10 % a -6 % | -8.4 % |
| Multi-Buts > 4 | 16310 | 16.0 % | 17.7 % | 6.38 | 3.87/5.85/9.54 | - | -8.9 % | -16 % a -2 % | -9.3 % |
| Score exact 0-0 | 16310 | 5.0 % | 5.9 % | 19.39 | 11.08/18.29/29.84 | - | -15.6 % | -27 % a -5 % | -9.2 % |
| Score exact 0-1 | 16310 | 5.3 % | 6.1 % | 20.35 | 10.15/17.53/34.88 | - | -12.3 % | -17 % a -7 % | -15.5 % |
| Score exact 0-2 | 15775 | 4.3 % | 4.9 % | 31.02 | 9.93/25.24/61.72 | - | -15.1 % | -30 % a -5 % | -12.0 % |
| Score exact 1-0 | 16310 | 6.3 % | 7.4 % | 15.08 | 9.64/13.96/20.98 | - | -13.6 % | -22 % a -4 % | -10.3 % |
| Score exact 1-1 | 16310 | 11.0 % | 11.7 % | 9.06 | 6.78/8.35/12.36 | - | -6.9 % | -13 % a -2 % | -5.6 % |
| Score exact 1-2 | 16310 | 7.3 % | 8.4 % | 14.43 | 7.94/11.72/24.77 | - | -15.1 % | -32 % a -3 % | -14.3 % |
| Score exact 1-3 | 15011 | 3.9 % | 4.4 % | 32.59 | 12.13/26.93/65.34 | - | -8.9 % | -21 % a 11 % | -15.5 % |
| Score exact 2-0 | 16123 | 6.4 % | 7.5 % | 17.24 | 8.94/12.95/32.43 | - | -15.2 % | -23 % a -4 % | -16.0 % |
| Score exact 2-1 | 16310 | 9.6 % | 10.8 % | 10.36 | 7.80/8.50/15.08 | - | -11.2 % | -22 % a -2 % | -6.7 % |
| Score exact 2-2 | 16310 | 6.0 % | 6.9 % | 15.67 | 11.26/14.33/21.39 | - | -13.0 % | -23 % a -4 % | -8.0 % |
| Score exact 2-3 | 15417 | 2.6 % | 2.9 % | 40.77 | 22.10/35.10/69.28 | - | -10.3 % | -30 % a 11 % | -16.5 % |
| Score exact 3-0 | 14968 | 6.3 % | 6.6 % | 23.15 | 8.27/16.19/51.07 | - | -3.6 % | -16 % a 10 % | -7.2 % |
| Score exact 3-1 | 16008 | 6.6 % | 7.0 % | 19.80 | 9.52/13.60/40.49 | - | -5.6 % | -20 % a 4 % | -10.7 % |
| Score exact 3-2 | 15966 | 3.3 % | 3.8 % | 30.82 | 17.55/25.98/50.43 | - | -12.7 % | -24 % a -3 % | -11.4 % |
| Score exact 4-0 | 12496 | 4.2 % | 4.2 % | 35.65 | 12.16/29.30/72.81 | - | -1.6 % | -12 % a 15 % | -6.9 % |
| Score exact 4-1 | 13282 | 3.6 % | 4.2 % | 32.76 | 13.56/26.21/63.17 | - | -17.1 % | -38 % a -1 % | -19.3 % |
| Score exact 4-2 | 7654 | 1.3 % | 1.6 % | 67.79 | 46.51/67.21/90.76 | - | -16.0 % | -51 % a 12 % | -44.1 % |
| Score exact 5-0 | 7733 | 2.6 % | 3.0 % | 46.79 | 16.50/40.84/86.11 | - | -11.0 % | -27 % a 12 % | -13.1 % |
| Score exact 5-1 | 5890 | 2.1 % | 2.0 % | 57.66 | 31.68/55.38/88.04 | - | 6.2 % | -17 % a 38 % | 28.2 % |
| Score exact 6-0 | 2606 | 1.6 % | 1.9 % | 61.27 | 30.89/59.94/91.58 | - | -23.4 % | -49 % a -2 % | -33.2 % |
| Score exact 0-3 | 12094 | 3.5 % | 3.9 % | 41.45 | 11.55/36.86/79.06 | - | -9.5 % | -21 % a 2 % | -6.5 % |
| Score exact 0-4 | 5513 | 3.0 % | 3.1 % | 46.87 | 16.67/41.07/84.65 | - | -8.9 % | -36 % a 16 % | -27.0 % |
| Score exact 0-5 | 2384 | 2.3 % | 2.4 % | 58.07 | 19.96/59.98/89.80 | - | -3.7 % | -47 % a 62 % | -14.2 % |
| Score exact 1-4 | 8199 | 2.4 % | 2.6 % | 50.94 | 22.10/46.39/88.16 | - | -0.7 % | -25 % a 20 % | 2.5 % |
| Score exact 2-4 | 2123 | 1.6 % | 1.3 % | 78.79 | 60.49/78.99/95.69 | - | 17.3 % | -60 % a 52 % | 38.6 % |
| Score exact 3-3 | 4314 | 1.3 % | 1.3 % | 78.31 | 58.52/79.18/96.26 | - | -4.9 % | -22 % a 25 % | -20.2 % |
| Plus de 0.5 buts | 4896 | 92.8 % | 92.2 % | 1.02 | 1.01/1.02/1.05 | 1.9 | -5.0 % | -6 % a -3 % | -5.7 % |
| Score exact 1-5 | 1115 | 1.5 % | 1.6 % | 68.63 | 42.54/75.44/95.30 | - | -2.8 % | -50 % a 97 % | -12.6 % |
| Score exact 0-6 | 434 | 1.8 % | 1.9 % | 59.95 | 35.58/52.18/90.53 | - | -5.8 % | -100 % a 118 % | -10.3 % |

Lecture : "Frequence reelle" proche de "Probabilite des cotes" et ROI proche de moins la marge = marche bien calibre. Le ROI par periode montre sa stabilite (les ecarts entre periodes sont du bruit pour les cotes elevees).

**Probabilites conditionnelles entre marches** (colonnes : resultat, plus de 2,5 buts, BTTS, buts moyens, dans chaque sous-ensemble) :

| Sous-ensemble | Matchs | Domicile | Nul | Exterieur | Plus 2,5 | BTTS | Buts moy. |
|---|---|---|---|---|---|---|---|
| Tous les matchs | 16670 | 47.7 % | 22.6 % | 29.7 % | 62.0 % | 57.5 % | 2.97 |
| Resultat = domicile | 7958 | 100.0 % | 0.0 % | 0.0 % | 73.5 % | 50.6 % | 3.27 |
| Resultat = nul | 3760 | 0.0 % | 100.0 % | 0.0 % | 29.5 % | 78.1 % | 2.21 |
| Resultat = exterieur | 4952 | 0.0 % | 0.0 % | 100.0 % | 68.2 % | 52.9 % | 3.06 |
| Plus de 2,5 buts | 10334 | 56.6 % | 10.7 % | 32.7 % | 100.0 % | 75.1 % | 3.91 |
| Moins de 2,5 buts | 6336 | 33.3 % | 41.8 % | 24.9 % | 0.0 % | 28.8 % | 1.43 |
| BTTS Oui | 9587 | 42.0 % | 30.6 % | 27.3 % | 80.9 % | 100.0 % | 3.62 |
| BTTS Non | 7083 | 55.5 % | 11.6 % | 32.9 % | 36.3 % | 0.0 % | 2.09 |
| Favori domicile > 60 % | 4823 | 70.3 % | 17.9 % | 11.8 % | 68.2 % | 53.5 % | 3.19 |
| Favori exterieur > 50 % | 2590 | 17.8 % | 20.2 % | 61.9 % | 60.8 % | 52.9 % | 2.92 |
| Match serre (ecart < 6 pts) | 1506 | 36.9 % | 26.6 % | 36.6 % | 56.8 % | 61.4 % | 2.83 |

**Double chance et Draw No Bet** (cotes theoriques : proba des cotes avec 6 % de marge, car ces cotes ne sont pas archivees) :

| Pari | Frequence reelle | Probabilite des cotes | ROI theorique |
|---|---|---|---|
| Double chance 1X | 70.3 % | 70.1 % | -6.0 % |
| Double chance X2 | 52.3 % | 52.5 % | -6.7 % |
| Double chance 12 | 77.4 % | 77.4 % | -6.0 % |
| Draw No Bet domicile (matchs non nuls) | 61.6 % | 61.2 % | - |

## Conclusion generale

Voir les valeurs de p : sans p < 0,0001 (apres correction pour le nombre de tests), aucune structure n'est consideree comme reelle. Ce rapport est genere automatiquement ; il peut etre relance quand l'archive aura grossi.

