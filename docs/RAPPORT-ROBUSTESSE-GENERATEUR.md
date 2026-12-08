# Robustesse du générateur de référence

Généré le 2026-12-08 par `scripts/study-generator-robustness.ts` (lecture seule ; aucune table, page ni étude existante modifiée). 21290 matchs avec cotes, 2129 journées, 64 saisons, 30 simulations par modèle.

## 1. Audit du modèle précédent (`study-hidden.ts`)

- **Résultat** : tiré au hasard d'après les cotes 1X2 converties en probabilités par la méthode proportionnelle (1/cote divisé par la somme). La marge est répartie au prorata, sans correction favori/outsider.
- **Score** : tiré parmi les scores réels du même résultat et du même niveau de favori (3 classes de |P(dom) − P(ext)|). Plafond de 6 buts au total et 6 buts par équipe respecté par construction.
- **Variables conservées** : saison, journée, équipes présentes, cotes, résultat tiré. **Ignorées** : identité, attaque et défense des équipes, évolution dans le temps, lien entre cote Multi-Buts et score.
- **Conséquence** : dans la simulation, le total de buts précédent d'une équipe n'a aucun lien avec sa force. Dans les vraies données si, puisque les équipes à beaucoup de buts sont aussi les plus fortes. Cela peut fabriquer une dépendance qui n'est qu'un effet d'équipe.
- **Valeur p** : rang de la donnée réelle parmi les simulations, avec correction (1 + c)/(1 + N). Pas d'intervalle d'incertitude sur la valeur p (ajouté ici).
- **Séparation apprentissage / validation** : aucune pour le générateur (distribution de scores estimée sur toutes les données). Pour le modèle de Markov : 60 % apprentissage, 20 % sélection, 20 % lecture.

## 2. Modèles de référence

| Modèle | Principe | Estimation |
|---|---|---|
| A | Actuel : score tiré selon résultat × niveau du favori | toutes les données |
| B | Équipes : λ domicile = base_dom × attaque(dom) × défense(ext), λ ext = base_ext × attaque(ext) × défense(dom) ; score tiré dans la grille de Poisson tronquée au plafond de 6, conditionnée sur le résultat déjà tiré d'après les cotes | 60 % les plus anciens seulement |
| C | Temporel : mêmes formules, forces = moyenne pondérée à décroissance (0,98 par match, lissage vers la moyenne) des buts passés ; mise à jour à la fin de chaque journée, aucune information d'un match futur | passé seulement, match après match |
| D1 | Grille de scores (Poisson tronqué) dont les probabilités 1X2 collent aux cotes sans marge ; le résultat découle du score | cotes seulement |
| D2 | D1 réajustée pour que la distribution des totaux de buts colle à celle des 60 % anciens | 60 % les plus anciens |

Le Poisson simple n'est pas supposé juste : il sert de base, puis sa qualité est mesurée à l'étape suivante, et D2 corrige une partie de ses défauts.

## 3. Qualité des modèles de référence

Chaque ligne : valeur p de l'écart cumulé entre les données réelles et ce que le modèle produit (une p très petite = le modèle ne reproduit pas ce critère). Seuil retenu : 0,005 (0,05 divisé par 11 critères).

| Critère | A | B | C | D1 | D2 |
|---|---|---|---|---|---|
| Fréquences de résultats (V/N/D) | 1.0000 | 1.0000 | 0.8387 | 0.8065 | ≤ 0.0323 |
| Distribution des scores exacts | 1.0000 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 |
| Buts marqués par équipe | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | 0.0645 |
| Buts encaissés par équipe | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | 0.8065 |
| Buts à domicile par équipe | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | 0.1935 |
| Buts à l'extérieur par équipe | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 |
| Distribution des buts domicile | 1.0000 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 |
| Distribution des buts extérieur | 1.0000 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 |
| Total de buts par saison | 0.0968 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 |
| Total moyen selon résultat × favori | 1.0000 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 |
| P(total ≥ 5) selon résultat × favori | 1.0000 | ≤ 0.0323 | ≤ 0.0323 | ≤ 0.0323 | 0.0968 |

- Modèle A : **calibré** sur les 11 critères.
- Modèle B : **calibré** sur les 11 critères.
- Modèle C : **calibré** sur les 11 critères.
- Modèle D1 : **calibré** sur les 11 critères.
- Modèle D2 : **calibré** sur les 11 critères.

Un modèle mal calibré ne sert pas à conclure : ses résultats sont affichés mais exclus du verdict.

## 4. Tests refaits, modèle par modèle

Valeur p Monte-Carlo (rang corrigé) avec intervalle de Wilson à 95 % sur la proportion de simulations dépassant la donnée réelle (incertitude due au nombre de simulations). Holm calculé par modèle sur les 14 tests.

| Test | A p [IC] (Holm) | B p [IC] (Holm) | C p [IC] (Holm) | D1 p [IC] (Holm) | D2 p [IC] (Holm) |
|---|---|---|---|---|---|
| Info. mutuelle résultat précédent → résultat | 1.0000 [0.886–1.000] (1.0000) | 0.5484 [0.361–0.698] (1.0000) | 0.7419 [0.556–0.858] (1.0000) | 0.9677 [0.833–0.994] (1.0000) | 0.4516 [0.274–0.608] (1.0000) |
| Entropie conditionnelle, ordre 2 | 0.8387 [0.664–0.927] (1.0000) | 0.8065 [0.627–0.905] (1.0000) | 0.6774 [0.488–0.808] (1.0000) | 0.7419 [0.556–0.858] (1.0000) | 0.3226 [0.167–0.479] (1.0000) |
| Entropie conditionnelle, ordre 3 | 0.2581 [0.118–0.409] (1.0000) | 0.1613 [0.053–0.297] (0.9032) | 0.2581 [0.118–0.409] (1.0000) | 0.1290 [0.035–0.256] (1.0000) | 0.8710 [0.703–0.947] (1.0000) |
| Info. mutuelle total de buts précédent → résultat | 0.0645 [0.006–0.167] (0.9032) | 0.0968 [0.018–0.213] (0.7742) | ≤ 0.0323 [0.000–0.114] (0.4516) | 0.7097 [0.521–0.833] (1.0000) | 0.4839 [0.302–0.639] (1.0000) |
| Dépendance (précédent dom × précédent ext) → résultat | 0.9677 [0.833–0.994] (1.0000) | 0.6452 [0.455–0.781] (1.0000) | 0.7419 [0.556–0.858] (1.0000) | 0.9355 [0.787–0.982] (1.0000) | 0.3548 [0.192–0.512] (1.0000) |
| Info. mutuelle à distance 1-20 | 0.6774 [0.488–0.808] (1.0000) | 0.1290 [0.035–0.256] (0.9032) | 0.7742 [0.591–0.882] (1.0000) | 0.1613 [0.053–0.297] (1.0000) | 0.7742 [0.591–0.882] (1.0000) |
| Séquences rares (motifs de 5) | 0.0645 [0.006–0.167] (0.9032) | ≤ 0.0323 [0.000–0.114] (0.4516) | 0.5806 [0.392–0.726] (1.0000) | 0.2581 [0.118–0.409] (1.0000) | ≤ 0.0323 [0.000–0.114] (0.4516) |
| Longueur des séries | 0.2581 [0.118–0.409] (1.0000) | 0.3226 [0.167–0.479] (1.0000) | 0.0968 [0.018–0.213] (0.7742) | 0.4516 [0.274–0.608] (1.0000) | ≤ 0.0323 [0.000–0.114] (0.4516) |
| Répétitions de score par équipe | 0.8710 [0.703–0.947] (1.0000) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | 0.8387 [0.664–0.927] (1.0000) |
| Répétitions de score par affiche | 0.4194 [0.246–0.577] (1.0000) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | 0.6452 [0.455–0.781] (1.0000) |
| Dépendances dans la journée | 0.3871 [0.219–0.545] (1.0000) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | 0.4839 [0.302–0.639] (1.0000) |
| Dépendances entre journées | 0.0645 [0.006–0.167] (0.9032) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | 0.0968 [0.018–0.213] (1.0000) |
| Changements entre saisons (écarts V/N/total) | 0.2258 [0.095–0.373] (1.0000) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | ≤ 0.0323 [0.000–0.114] (0.4516) | 0.5161 [0.332–0.668] (1.0000) |
| Changements entre saisons (scores) | 0.2258 [0.095–0.373] (1.0000) | 0.1290 [0.035–0.256] (0.9032) | 0.5484 [0.361–0.698] (1.0000) | 0.2581 [0.118–0.409] (1.0000) | 0.2903 [0.142–0.444] (1.0000) |

Valeurs observées de l'information mutuelle total précédent → résultat : 0.0003111 ; moyennes simulées : A 0.0001271, B 0.0001812, C 0.0001504, D1 0.0002601, D2 0.0002662.

## 5. Puissance des tests

On injecte artificiellement un vrai effet : la probabilité de victoire à domicile augmente de δ quand l'équipe à domicile a fait au moins 4 buts au match précédent. Puissance = part des 150 jeux truqués où le test d'information mutuelle (total précédent → résultat) passe sous 0,05.

| Modèle | δ = +2 points | δ = +4 points |
|---|---|---|
| A | 8 % | 10 % |
| B | 5 % | 5 % |
| C | 22 % | 23 % |

Un test à faible puissance ne prouve pas l'absence d'effet : il prouve seulement que l'effet, s'il existe, est plus petit que ce qu'il détecte.

## 6. Stabilité entre saisons (4 blocs chronologiques)

| Bloc (matchs) | Modèle | Info. mutuelle total précédent (p) | Entropie ordre 2 (p) | Dépendances journée (p) | Scores par saison (p) |
|---|---|---|---|---|---|
| 1 (5160) | A | 0.7419 | 0.4839 | ≤ 0.0323 | 0.5806 |
| 1 (5160) | B | 0.4194 | 0.4839 | ≤ 0.0323 | 0.6774 |
| 1 (5160) | C | 0.4839 | 0.4839 | ≤ 0.0323 | 0.7419 |
| 2 (5570) | A | 0.9355 | ≤ 0.0323 | 0.6452 | 0.1935 |
| 2 (5570) | B | 0.5161 | ≤ 0.0323 | 0.0968 | 0.4839 |
| 2 (5570) | C | 0.7742 | ≤ 0.0323 | 0.1290 | 0.2258 |
| 3 (5310) | A | 0.4194 | 0.7419 | 0.8710 | 0.2258 |
| 3 (5310) | B | 0.8387 | 0.7419 | 0.2258 | 0.1613 |
| 3 (5310) | C | 0.6129 | 0.7419 | 0.0968 | 0.2903 |
| 4 (5250) | A | 0.7419 | 0.5806 | 0.7419 | 0.2581 |
| 4 (5250) | B | 0.9032 | 0.5806 | ≤ 0.0323 | 0.0968 |
| 4 (5250) | C | 0.7097 | 0.5806 | ≤ 0.0323 | 0.1935 |

## 7. Information prédictive supplémentaire par rapport aux cotes

Les cotes sans marge sont multipliées par un facteur appris sur les 60 % anciens selon un « état » (séquence récente, total précédent, équipe, force estimée avec le passe). Sélection du meilleur état sur les 20 % suivants, lecture sur les 20 % les plus récents. Gain = perte logarithmique des cotes moins celle du modèle, par match (positif = mieux que les cotes).

| État | Gain sélection | Gain confirmation | IC 95 % |
|---|---|---|---|
| prev1 | -0.00049 | -0.00071 | -0.00152 à 0.00009 |
| prevTot | -0.00044 | -0.00018 | -0.00156 à 0.00119 |
| equipeDom | -0.00235 | -0.00140 | -0.00274 à -0.00005 |
| equipeExt | -0.00120 | -0.00024 | -0.00146 à 0.00098 |
| forceC | -0.00082 | -0.00068 | -0.00167 à 0.00031 |

État retenu à la sélection : **prevTot**, gain de confirmation -0.00018 (z = -0.26). Avec le modèle B sans aucune structure, 12/40 jeux simulés font aussi bien ou mieux ; z moyen simulé -1.04.

## 8. Réponses

1. **Le générateur précédent était-il assez réaliste ?** Oui sur les 11 critères testés.
2. **Le signal d'information mutuelle persiste-t-il avec le modèle par équipe ?** Modèle A : p = 0.0645. Modèle B : p = 0.0968. Modèle C : p = ≤ 0.0323. Il ne persiste pas à 0,05 avec au moins un des modèles par équipe, ce qui est compatible avec un simple effet d'équipe.
3. **Les résultats changent-ils selon le modèle ?** Oui pour : Info. mutuelle total de buts précédent → résultat, Séquences rares (motifs de 5), Longueur des séries, Répétitions de score par équipe, Répétitions de score par affiche, Dépendances dans la journée, Dépendances entre journées, Changements entre saisons (écarts V/N/total) (significatif à 0,05 pour certains modèles seulement).
4. **Une anomalie résiste-t-elle à toutes les validations ?** Non. Aucun test ne passe Holm sur tous les modèles calibrés.
5. **Information prédictive en plus des cotes ?** Non. Le meilleur état sélectionné donne un gain de confirmation dont l'intervalle contient 0 ou est négatif, comparable à ce que fait un jeu sans structure.
6. **Stabilité entre saisons ?** Plus petite valeur p du test total précédent → résultat sur les 4 blocs avec le modèle B : 0.4194. Aucun bloc ne ressort individuellement après correction (4 blocs, seuil 0,0125).

## 9. Trois catégories, sans les confondre

- **Anomalie statistique** : aucune confirmée.
- **Signal prédictif hors échantillon** : aucun.
- **Rentabilité économique** : aucune. Ce rapport ne teste pas de stratégie de pari et ne recommande aucun pari.

## 10. Limites

- Le modèle B est estimé sur les 60 % anciens puis appliqué à toute la période : les forces d'équipe évoluent peut-être (le modèle C en tient compte, mais avec un lissage choisi sans optimisation).
- La grille de Poisson suppose l'indépendance des buts domicile et extérieur à l'intérieur d'un match ; D2 corrige les totaux, pas la corrélation.
- Les seuils de calibration (0,005) et le lissage (k = 8, décroissance 0,98) sont des choix, pas des optimums.
- Les données de confirmation ont déjà été vues par l'étude précédente : une vraie confirmation indépendante demande de nouvelles données collectées après aujourd'hui.
- La disponibilité des cotes avant chaque match reste impossible à prouver à partir de la base.
