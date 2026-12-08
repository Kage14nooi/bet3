# Robustesse du générateur de référence

Généré le 2026-12-08 par `scripts/study-generator-robustness.ts` (lecture seule ; aucune table, page ni étude existante modifiée). 21290 matchs avec cotes, 2129 journées, 64 saisons, 1000 simulations par modèle.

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
| Fréquences de résultats (V/N/D) | 0.9411 | 0.9491 | 0.9241 | 0.9421 | 0.0030 ✗ |
| Distribution des scores exacts | 1.0000 | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ |
| Buts marqués par équipe | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | 0.0589 |
| Buts encaissés par équipe | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | 0.9091 |
| Buts à domicile par équipe | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | 0.1329 |
| Buts à l'extérieur par équipe | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | 0.0260 |
| Distribution des buts domicile | 1.0000 | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ |
| Distribution des buts extérieur | 1.0000 | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ |
| Total de buts par saison | 0.1938 | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | 0.0959 |
| Total moyen selon résultat × favori | 1.0000 | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ |
| P(total ≥ 5) selon résultat × favori | 1.0000 | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | ≤ 0.0010 ✗ | 0.0210 |

- Modèle A : **mal calibré** sur : Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe.
- Modèle B : **mal calibré** sur : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe, Distribution des buts domicile, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori, P(total ≥ 5) selon résultat × favori.
- Modèle C : **mal calibré** sur : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe, Distribution des buts domicile, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori, P(total ≥ 5) selon résultat × favori.
- Modèle D1 : **mal calibré** sur : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe, Distribution des buts domicile, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori, P(total ≥ 5) selon résultat × favori.
- Modèle D2 : **mal calibré** sur : Fréquences de résultats (V/N/D), Distribution des scores exacts, Distribution des buts domicile, Distribution des buts extérieur, Total moyen selon résultat × favori.

Un modèle mal calibré ne sert pas à conclure : ses résultats sont affichés mais exclus du verdict.

## 4. Tests refaits, modèle par modèle

Valeur p Monte-Carlo (rang corrigé) avec intervalle de Wilson à 95 % sur la proportion de simulations dépassant la donnée réelle (incertitude due au nombre de simulations). Holm calculé par modèle sur les 14 tests.

| Test | A p [IC] (Holm) | B p [IC] (Holm) | C p [IC] (Holm) | D1 p [IC] (Holm) | D2 p [IC] (Holm) |
|---|---|---|---|---|---|
| Info. mutuelle résultat précédent → résultat | 0.8202 [0.795–0.843] (1.0000) | 0.8631 [0.840–0.883] (1.0000) | 0.8501 [0.827–0.871] (1.0000) | 0.8571 [0.834–0.877] (1.0000) | 0.5465 [0.515–0.577] (1.0000) |
| Entropie conditionnelle, ordre 2 | 0.6414 [0.611–0.670] (1.0000) | 0.6853 [0.656–0.713] (1.0000) | 0.6753 [0.645–0.703] (1.0000) | 0.6454 [0.615–0.674] (1.0000) | 0.5445 [0.513–0.575] (1.0000) |
| Entropie conditionnelle, ordre 3 | 0.1948 [0.171–0.220] (1.0000) | 0.1908 [0.167–0.215] (1.0000) | 0.1808 [0.157–0.205] (1.0000) | 0.1828 [0.159–0.207] (1.0000) | 0.7922 [0.766–0.816] (1.0000) |
| Info. mutuelle total de buts précédent → résultat | 0.0100 [0.005–0.017] (0.1399) | 0.0799 [0.064–0.097] (0.7193) | 0.0330 [0.023–0.045] (0.2967) | 0.6464 [0.616–0.675] (1.0000) | 0.5664 [0.535–0.596] (1.0000) |
| Dépendance (précédent dom × précédent ext) → résultat | 0.8591 [0.836–0.879] (1.0000) | 0.8861 [0.865–0.904] (1.0000) | 0.8821 [0.861–0.901] (1.0000) | 0.9081 [0.888–0.924] (1.0000) | 0.3936 [0.363–0.424] (1.0000) |
| Info. mutuelle à distance 1-20 | 0.5644 [0.533–0.594] (1.0000) | 0.4635 [0.432–0.494] (1.0000) | 0.5315 [0.500–0.562] (1.0000) | 0.5524 [0.521–0.583] (1.0000) | 0.6643 [0.634–0.693] (1.0000) |
| Séquences rares (motifs de 5) | 0.8462 [0.822–0.867] (1.0000) | 0.7982 [0.772–0.822] (1.0000) | 0.8691 [0.847–0.889] (1.0000) | 0.7592 [0.732–0.784] (1.0000) | 0.0290 [0.019–0.040] (0.4056) |
| Longueur des séries | 0.5674 [0.536–0.597] (1.0000) | 0.4476 [0.416–0.478] (1.0000) | 0.5514 [0.520–0.582] (1.0000) | 0.5325 [0.501–0.563] (1.0000) | 0.0659 [0.051–0.082] (0.8571) |
| Répétitions de score par équipe | 0.9301 [0.912–0.944] (1.0000) | ≤ 0.0010 [0.000–0.004] (0.0140) | ≤ 0.0010 [0.000–0.004] (0.0140) | ≤ 0.0010 [0.000–0.004] (0.0140) | 0.9311 [0.914–0.945] (1.0000) |
| Répétitions de score par affiche | 0.3816 [0.351–0.412] (1.0000) | ≤ 0.0010 [0.000–0.004] (0.0140) | 0.0020 [0.000–0.006] (0.0200) | 0.0360 [0.025–0.048] (0.3596) | 0.5954 [0.564–0.625] (1.0000) |
| Dépendances dans la journée | 0.4855 [0.454–0.516] (1.0000) | ≤ 0.0010 [0.000–0.004] (0.0140) | ≤ 0.0010 [0.000–0.004] (0.0140) | ≤ 0.0010 [0.000–0.004] (0.0140) | 0.2997 [0.271–0.328] (1.0000) |
| Dépendances entre journées | 0.3227 [0.294–0.352] (1.0000) | 0.0020 [0.000–0.006] (0.0200) | ≤ 0.0010 [0.000–0.004] (0.0140) | ≤ 0.0010 [0.000–0.004] (0.0140) | 0.1978 [0.174–0.223] (1.0000) |
| Changements entre saisons (écarts V/N/total) | 0.2787 [0.251–0.307] (1.0000) | ≤ 0.0010 [0.000–0.004] (0.0140) | ≤ 0.0010 [0.000–0.004] (0.0140) | ≤ 0.0010 [0.000–0.004] (0.0140) | 0.5035 [0.472–0.534] (1.0000) |
| Changements entre saisons (scores) | 0.3267 [0.298–0.356] (1.0000) | 0.2967 [0.269–0.325] (1.0000) | 0.4635 [0.432–0.494] (1.0000) | 0.2547 [0.228–0.282] (1.0000) | 0.2717 [0.244–0.299] (1.0000) |

Valeurs observées de l'information mutuelle total précédent → résultat : 0.0003111 ; moyennes simulées : A 0.0001189, B 0.0001832, C 0.0001595, D1 0.0002651, D2 0.0002566.

## 5. Puissance des tests

On injecte artificiellement un vrai effet : la probabilité de victoire à domicile augmente de δ quand l'équipe à domicile a fait au moins 4 buts au match précédent. Puissance = part des 150 jeux truqués où le test d'information mutuelle (total précédent → résultat) passe sous 0,05.

| Modèle | δ = +2 points | δ = +4 points |
|---|---|---|
| A | 7 % | 9 % |
| B | 5 % | 5 % |
| C | 7 % | 6 % |

Un test à faible puissance ne prouve pas l'absence d'effet : il prouve seulement que l'effet, s'il existe, est plus petit que ce qu'il détecte.

## 6. Stabilité entre saisons (4 blocs chronologiques)

| Bloc (matchs) | Modèle | Info. mutuelle total précédent (p) | Entropie ordre 2 (p) | Dépendances journée (p) | Scores par saison (p) |
|---|---|---|---|---|---|
| 1 (5160) | A | 0.5655 | 0.4669 | 0.0137 | 0.6841 |
| 1 (5160) | B | 0.4320 | 0.4669 | 0.0037 | 0.5668 |
| 1 (5160) | C | 0.5081 | 0.4669 | 0.0025 | 0.7803 |
| 2 (5570) | A | 0.8552 | 0.0437 | 0.7241 | 0.1124 |
| 2 (5570) | B | 0.8602 | 0.0437 | 0.0237 | 0.0811 |
| 2 (5570) | C | 0.9513 | 0.0437 | 0.0262 | 0.1099 |
| 3 (5310) | A | 0.2896 | 0.8689 | 0.8964 | 0.2709 |
| 3 (5310) | B | 0.5119 | 0.8689 | 0.2285 | 0.2609 |
| 3 (5310) | C | 0.4544 | 0.8689 | 0.1323 | 0.3109 |
| 4 (5250) | A | 0.6155 | 0.6929 | 0.6042 | 0.1598 |
| 4 (5250) | B | 0.8689 | 0.6929 | 0.0449 | 0.1373 |
| 4 (5250) | C | 0.7803 | 0.6929 | 0.0325 | 0.1211 |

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

## 8. Réponses (version corrigée)

> **Correction.** La version générée automatiquement affichait des conclusions du type « non » ou « ne persiste pas » qui supposaient des modèles de référence valides. Or, dans la section 3, **aucun des cinq modèles n'est calibré** : A ne reproduit pas les buts par équipe, et B, C, D1 et D2 ratent en plus la distribution des scores exacts (D2 rate aussi les fréquences de résultats). Les résultats d'un modèle mal calibré **ne permettent ni de confirmer ni d'écarter une anomalie**. Les tableaux ci-dessus sont conservés tels quels, y compris les écarts entre modèles. Voir `RAPPORT-ROBUSTESSE-GENERATEUR-E.md` pour la suite avec le modèle E.

1. **Le générateur précédent (A) était-il assez réaliste ?** Non : il ne reproduit pas les buts marqués, encaissés, à domicile et à l'extérieur par équipe.
2. **Le signal d'information mutuelle persiste-t-il avec le modèle par équipe ?** On ne peut pas conclure. Les valeurs p sont 0,010 (A), 0,080 (B), 0,033 (C), 0,65 (D1) et 0,57 (D2), mais B et C sont mal calibrés. Aucune de ces valeurs ne passe la correction de Holm.
3. **Les résultats changent-ils selon le modèle ?** Oui, fortement : les dépendances dans la journée, entre journées, entre saisons et les répétitions de score sont « significatives » avec B, C et D1 mais pas avec A et D2. Cela est compatible avec un artefact de modèles qui reproduisent mal les scores, mais ne le démontre pas.
4. **Une anomalie résiste-t-elle à toutes les validations ?** Aucune anomalie ne peut être présentée comme confirmée : aucun modèle n'est utilisable pour conclure.
5. **Information prédictive supplémentaire par rapport aux cotes ?** Aucune mise en évidence : le meilleur état sélectionné donne un gain de confirmation de −0,0002 par match, intervalle contenant 0. Cette réponse ne dépend pas du simulateur (les gains sont mesurés sur les vraies données).
6. **Stabilité entre saisons ?** Aucun bloc ne ressort pour l'information mutuelle (p entre 0,29 et 0,95), avec la même réserve sur la calibration des modèles.

Faute de modèle suffisamment calibré, **aucune conclusion statistique fiable ne peut être tirée de ce rapport sur l'existence ou l'absence d'anomalies.**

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
