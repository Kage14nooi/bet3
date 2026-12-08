# Robustesse du générateur de référence — modèle E

Généré le 2026-12-08 par `scripts/study-generator-e.ts` (lecture seule ; aucune table Neon, page, fonctionnalité ni ancien module d'étude modifié). 21350 matchs avec cotes, 2135 journées, 64 saisons.

Découpage chronologique : apprentissage 12854 matchs (60 %), validation 3948 (20 %), confirmation 4548 (20 %). Simulations : 3000 pour A, E et E2, 1000 pour B, C, D1 et D2.

## 1. Principe du modèle E

Le résultat de chaque match est tiré d'après les cotes sans marge (comme A). Le score est ensuite tiré **parmi les scores réellement observés** (donc pas de loi de Poisson), mais dans un groupe de matchs comparables : même résultat, même niveau de favori, et même profil de buts attendus. Le profil est le total de buts attendu et la part du domicile, calculés à partir des forces offensives et défensives des deux équipes. Les fréquences de la cellule sont mélangées à celles de la cellule parente (résultat × favori) avec un poids de 20 matchs, pour éviter les cellules trop petites. Le plafond de 6 buts est respecté : seuls les scores possibles sont tirés.

Trois sources de forces ont été comparées. **B** : une force offensive et défensive par équipe, ajustée sur l'apprentissage. **B2** : forces distinctes à domicile et à l'extérieur (4 paramètres par équipe). **C** : forces estimées avec le passé seulement, mises à jour à la fin de chaque journée, ce qui prend en compte l'évolution dans le temps. Pour chacune, 8 découpages en classes (de 1×1 à 8×5, sans imposer 3 niveaux) et 3 variantes à noyau continu (approche continue, pas de classes) ont été testés. Le choix se fait uniquement sur la validation.

### Sélection sur la validation (log-vraisemblance moyenne du score observé, par match ; plus haut = mieux)

| Rang | Candidat | Validation | Confirmation (lecture seule) |
|---|---|---|---|
| 1 | B2 · noyau continu h=0.5 | -1.89255 | -1.90272 |
| 2 | B2 · noyau continu h=1 | -1.89850 | -1.90723 |
| 3 | B2 · noyau continu h=0.25 | -1.90100 | -1.91065 |
| 4 | B · noyau continu h=0.5 | -1.90119 | -1.91083 |
| 5 | C · noyau continu h=0.5 | -1.90478 | -1.91680 |
| 6 | B · noyau continu h=1 | -1.90540 | -1.91421 |
| 7 | B · noyau continu h=0.25 | -1.90757 | -1.91664 |
| 8 | C · noyau continu h=1 | -1.90933 | -1.91837 |
| 9 | B2 · 3×3 classes | -1.91167 | -1.92117 |
| 10 | C · 3×3 classes | -1.91210 | -1.92969 |
| 11 | B · 3×3 classes | -1.91237 | -1.92536 |
| 12 | B2 · 5×5 classes | -1.91375 | -1.92258 |

Candidat 1×1 (équivalent du modèle A estimé sur l'apprentissage) : validation -1.92020. Retenu : **E = B2 · noyau continu h=0.5** ; variante de sensibilité : **E2 = B · noyau continu h=0.5**. 33 candidats évalués : le choix du meilleur sur 3948 matchs comporte un risque de surajustement à la validation, d'où le contrôle sur la confirmation ci-dessus et plus bas.

### Log-vraisemblance du score sachant le résultat, tous modèles

| Modèle | Validation | Confirmation |
|---|---|---|
| A (cellules résultat × favori) | -1.92020 | -1.92726 |
| B (Poisson, équipes) | -1.90618 | -1.91605 |
| C (Poisson, passé seul) | -1.91615 | -1.92273 |
| D1 (grille cotes) | -1.90337 | -1.91341 |
| D2 (grille cotes recalée) | -1.88504 | -1.89479 |
| E (B2 · noyau continu h=0.5) | -1.89255 | -1.90272 |
| E2 (B · noyau continu h=0.5) | -1.90119 | -1.91083 |

### Stabilité des paramètres d'équipe (modèle B ajusté séparément sur chaque période)

- Corrélation entre équipes de la force offensive : apprentissage↔validation 0.979, apprentissage↔confirmation 0.989.
- Force défensive : 0.976 et 0.978.
- Écart entre la meilleure et la moins bonne équipe : attaque ×2.53, défense ×2.18.
- Une corrélation proche de 0 signifierait que les forces d'équipe ne se conservent pas dans le temps, donc que l'effet « équipe » est faible ou instable.

## 2. Qualité : 11 critères, plus effet mesuré

Pour chaque critère : valeur p de l'écart cumulé (très petite = le modèle ne reproduit pas ce critère) et plus grand écart d'une composante en écarts-types (zmax). Un critère est jugé raté si p < 0,005. Ce seuil n'est pas le seul juge : zmax donne la taille de l'écart, et la section 3 montre les distributions.

### Toutes les données

| Critère | A | E | E2 | B | C | D1 | D2 |
|---|---|---|---|---|---|---|---|
| Fréquences de résultats (V/N/D) | 0.9470 (z 0.3) | 0.9533 (z 0.3) | 0.9603 (z 0.3) | 0.9640 (z 0.2) | 0.9481 (z 0.3) | 0.9451 (z 0.3) | 0.0070 (z 3.3) |
| Distribution des scores exacts | 1.0000 (z 0.2) | 0.8357 (z 2.0) | 0.8057 (z 1.9) | ≤ 0.0010 ✗ (z 13.5) | ≤ 0.0010 ✗ (z 13.5) | ≤ 0.0010 ✗ (z 14.4) | ≤ 0.0010 ✗ (z 5.9) |
| Buts marqués par équipe | ≤ 0.0003 ✗ (z 7.8) | 0.0010 ✗ (z 3.8) | 0.0010 ✗ (z 3.8) | ≤ 0.0010 ✗ (z 4.9) | ≤ 0.0010 ✗ (z 6.0) | ≤ 0.0010 ✗ (z 6.7) | 0.0519 (z 2.9) |
| Buts encaissés par équipe | ≤ 0.0003 ✗ (z 7.7) | 0.0040 ✗ (z 3.5) | 0.0007 ✗ (z 3.8) | ≤ 0.0010 ✗ (z 4.8) | ≤ 0.0010 ✗ (z 6.0) | ≤ 0.0010 ✗ (z 5.4) | 0.8811 (z 1.9) |
| Buts à domicile par équipe | ≤ 0.0003 ✗ (z 5.4) | 0.1649 (z 2.0) | ≤ 0.0003 ✗ (z 3.5) | ≤ 0.0010 ✗ (z 5.8) | ≤ 0.0010 ✗ (z 6.9) | ≤ 0.0010 ✗ (z 5.7) | 0.1169 (z 2.9) |
| Buts à l'extérieur par équipe | ≤ 0.0003 ✗ (z 6.3) | 0.0177 (z 3.9) | ≤ 0.0003 ✗ (z 4.6) | ≤ 0.0010 ✗ (z 5.5) | ≤ 0.0010 ✗ (z 5.6) | ≤ 0.0010 ✗ (z 6.6) | 0.0310 (z 3.0) |
| Distribution des buts domicile | 1.0000 (z 0.2) | 0.3052 (z 2.1) | 0.2223 (z 1.9) | ≤ 0.0010 ✗ (z 7.5) | ≤ 0.0010 ✗ (z 7.2) | ≤ 0.0010 ✗ (z 11.7) | ≤ 0.0010 ✗ (z 3.9) |
| Distribution des buts extérieur | 1.0000 (z 0.1) | 0.4828 (z 2.0) | 0.4425 (z 2.0) | ≤ 0.0010 ✗ (z 10.4) | ≤ 0.0010 ✗ (z 9.1) | ≤ 0.0010 ✗ (z 11.2) | ≤ 0.0010 ✗ (z 4.1) |
| Total de buts par saison | 0.2059 (z 3.0) | 0.1016 (z 3.4) | 0.1106 (z 3.4) | ≤ 0.0010 ✗ (z 4.6) | ≤ 0.0010 ✗ (z 4.1) | ≤ 0.0010 ✗ (z 5.0) | 0.1029 (z 3.2) |
| Total moyen selon résultat × favori | 1.0000 (z 0.0) | 0.3342 (z 2.1) | 0.0810 (z 2.5) | ≤ 0.0010 ✗ (z 9.5) | ≤ 0.0010 ✗ (z 9.3) | ≤ 0.0010 ✗ (z 9.3) | ≤ 0.0010 ✗ (z 3.0) |
| P(total ≥ 5) selon résultat × favori | 1.0000 (z 0.0) | 0.8827 (z 1.2) | 0.4049 (z 2.0) | ≤ 0.0010 ✗ (z 4.1) | ≤ 0.0010 ✗ (z 4.2) | ≤ 0.0010 ✗ (z 4.1) | 0.0140 (z 2.9) |

- A : ratés : Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe
- E : ratés : Buts marqués par équipe, Buts encaissés par équipe
- E2 : ratés : Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe
- B : ratés : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe, Distribution des buts domicile, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori, P(total ≥ 5) selon résultat × favori
- C : ratés : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe, Distribution des buts domicile, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori, P(total ≥ 5) selon résultat × favori
- D1 : ratés : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe, Distribution des buts domicile, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori, P(total ≥ 5) selon résultat × favori
- D2 : ratés : Distribution des scores exacts, Distribution des buts domicile, Distribution des buts extérieur, Total moyen selon résultat × favori

### Confirmation seule (20 % les plus récents, jamais utilisés pour ajuster E)

| Critère | A | E | E2 | B | C | D1 | D2 |
|---|---|---|---|---|---|---|---|
| Fréquences de résultats (V/N/D) | 0.1356 (z 1.7) | 0.1639 (z 1.7) | 0.1559 (z 1.7) | 0.1608 (z 1.7) | 0.1658 (z 1.7) | 0.1698 (z 1.7) | 0.0240 (z 2.6) |
| Distribution des scores exacts | 0.3542 (z 2.5) | 0.0423 (z 2.7) | 0.0293 (z 2.8) | ≤ 0.0010 ✗ (z 6.8) | ≤ 0.0010 ✗ (z 7.1) | ≤ 0.0010 ✗ (z 7.2) | 0.0749 (z 2.5) |
| Buts marqués par équipe | ≤ 0.0003 ✗ (z 3.5) | 0.4375 (z 1.7) | 0.4102 (z 1.9) | 0.0020 ✗ (z 3.1) | 0.0020 ✗ (z 3.0) | ≤ 0.0010 ✗ (z 3.6) | 0.4575 (z 1.6) |
| Buts encaissés par équipe | ≤ 0.0003 ✗ (z 4.4) | 0.0836 (z 2.2) | 0.0393 (z 2.4) | ≤ 0.0010 ✗ (z 3.3) | ≤ 0.0010 ✗ (z 3.0) | ≤ 0.0010 ✗ (z 3.6) | 0.5135 (z 1.8) |
| Buts à domicile par équipe | ≤ 0.0003 ✗ (z 3.4) | 0.2816 (z 2.0) | 0.0397 (z 2.4) | 0.0320 (z 2.7) | 0.0150 (z 2.4) | 0.0140 (z 3.2) | 0.3726 (z 1.9) |
| Buts à l'extérieur par équipe | ≤ 0.0003 ✗ (z 3.0) | 0.6451 (z 1.7) | 0.1030 (z 2.0) | ≤ 0.0010 ✗ (z 3.2) | ≤ 0.0010 ✗ (z 2.9) | ≤ 0.0010 ✗ (z 2.7) | 0.9391 (z 1.4) |
| Distribution des buts domicile | 0.3542 (z 1.7) | 0.0350 (z 2.6) | 0.0260 (z 2.5) | 0.0140 (z 3.2) | 0.0180 (z 3.0) | ≤ 0.0010 ✗ (z 4.9) | 0.0240 (z 2.7) |
| Distribution des buts extérieur | 0.2249 (z 1.9) | 0.0243 (z 2.9) | 0.0247 (z 2.9) | ≤ 0.0010 ✗ (z 5.0) | ≤ 0.0010 ✗ (z 4.5) | ≤ 0.0010 ✗ (z 5.4) | 0.0300 (z 3.2) |
| Total de buts par saison | 0.6498 (z 1.4) | 0.4975 (z 1.6) | 0.4745 (z 1.7) | ≤ 0.0010 ✗ (z 3.2) | ≤ 0.0010 ✗ (z 2.9) | ≤ 0.0010 ✗ (z 3.2) | 0.6134 (z 1.4) |
| Total moyen selon résultat × favori | 0.7934 (z 1.7) | 0.4015 (z 2.6) | 0.2009 (z 2.7) | ≤ 0.0010 ✗ (z 4.1) | ≤ 0.0010 ✗ (z 4.5) | ≤ 0.0010 ✗ (z 4.1) | 0.3107 (z 2.0) |
| P(total ≥ 5) selon résultat × favori | 0.9850 (z 0.9) | 0.9064 (z 1.1) | 0.7807 (z 1.2) | 0.3077 (z 1.8) | 0.2348 (z 1.8) | 0.1798 (z 2.2) | 0.8861 (z 1.6) |

- A : ratés : Buts marqués par équipe, Buts encaissés par équipe, Buts à domicile par équipe, Buts à l'extérieur par équipe
- E : aucun critère raté
- E2 : aucun critère raté
- B : ratés : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à l'extérieur par équipe, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori
- C : ratés : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à l'extérieur par équipe, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori
- D1 : ratés : Distribution des scores exacts, Buts marqués par équipe, Buts encaissés par équipe, Buts à l'extérieur par équipe, Distribution des buts domicile, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori
- D2 : aucun critère raté

### Distance entre distribution de scores observée et simulée (variation totale, 0 = identique)

| Modèle | Toutes données | Seuil 95 % du hasard | Confirmation | Seuil 95 % du hasard |
|---|---|---|---|---|
| A | 0.0010 | 0.0157 | 0.0308 | 0.0340 |
| E | 0.0111 | 0.0157 | 0.0376 | 0.0341 |
| E2 | 0.0115 | 0.0158 | 0.0381 | 0.0342 |
| B | 0.0793 | 0.0157 | 0.0722 | 0.0338 |
| C | 0.0797 | 0.0157 | 0.0725 | 0.0341 |
| D1 | 0.0924 | 0.0157 | 0.0829 | 0.0340 |
| D2 | 0.0212 | 0.0157 | 0.0350 | 0.0340 |

## 3. Diagnostics détaillés du modèle E

### Scores exacts, modèle E, toutes données (fréquence observée, moyenne simulée, intervalle 95 % des simulations, écart en σ)

| Score | Observé | Simulé | Intervalle 95 % | z | Écart |
|---|---|---|---|---|---|
| 1-1 | 10.84 % | 10.99 % | 10.58–11.40 % | -0.7 | −█ |
| 2-1 | 9.67 % | 9.47 % | 9.09–9.86 % | 1.0 | +██ |
| 1-2 | 7.53 % | 7.46 % | 7.12–7.81 % | 0.4 | +█ |
| 3-1 | 6.30 % | 6.65 % | 6.32–6.97 % | -2.0 | −████ |
| 2-0 | 6.43 % | 6.35 % | 6.04–6.67 % | 0.5 | +█ |
| 1-0 | 6.29 % | 5.98 % | 5.66–6.29 % | 1.9 | +████ |
| 2-2 | 5.95 % | 5.96 % | 5.63–6.28 % | -0.0 | − |
| 3-0 | 5.73 % | 5.93 % | 5.62–6.24 % | -1.2 | −██ |
| 0-1 | 5.24 % | 5.29 % | 4.99–5.58 % | -0.3 | −█ |
| 0-0 | 5.04 % | 4.91 % | 4.63–5.20 % | 0.9 | +██ |
| 0-2 | 4.24 % | 4.15 % | 3.87–4.42 % | 0.7 | +█ |
| 1-3 | 3.70 % | 3.77 % | 3.51–4.02 % | -0.6 | −█ |
| 3-2 | 3.23 % | 3.25 % | 3.01–3.50 % | -0.2 | − |
| 4-0 | 3.06 % | 3.21 % | 2.99–3.45 % | -1.3 | −███ |
| 4-1 | 2.98 % | 2.96 % | 2.74–3.20 % | 0.1 | + |
| 0-3 | 2.67 % | 2.65 % | 2.44–2.86 % | 0.2 | + |
| 2-3 | 2.53 % | 2.50 % | 2.30–2.71 % | 0.2 | + |
| autres | 1.85 % | 1.80 % | 1.63–1.98 % | 0.5 | +█ |
| 1-4 | 1.41 % | 1.43 % | 1.27–1.59 % | -0.3 | −█ |
| 5-0 | 1.48 % | 1.43 % | 1.27–1.59 % | 0.7 | +█ |
| 0-4 | 1.24 % | 1.30 % | 1.15–1.46 % | -0.8 | −██ |
| 4-2 | 0.93 % | 0.97 % | 0.84–1.10 % | -0.5 | −█ |
| 5-1 | 0.91 % | 0.88 % | 0.76–1.01 % | 0.4 | +█ |
| 3-3 | 0.74 % | 0.70 % | 0.59–0.82 % | 0.6 | +█ |

### Scores exacts, modèle E, confirmation (fréquence observée, moyenne simulée, intervalle 95 % des simulations, écart en σ)

| Score | Observé | Simulé | Intervalle 95 % | z | Écart |
|---|---|---|---|---|---|
| 1-1 | 10.44 % | 11.00 % | 10.14–11.92 % | -1.2 | −██ |
| 2-1 | 9.96 % | 9.47 % | 8.62–10.33 % | 1.1 | +██ |
| 1-2 | 8.47 % | 7.47 % | 6.73–8.22 % | 2.5 | +█████ |
| 3-1 | 5.91 % | 6.63 % | 5.94–7.37 % | -2.0 | −████ |
| 2-0 | 6.95 % | 6.34 % | 5.65–7.04 % | 1.7 | +███ |
| 1-0 | 6.05 % | 5.98 % | 5.28–6.68 % | 0.2 | + |
| 2-2 | 5.91 % | 5.97 % | 5.30–6.68 % | -0.2 | − |
| 3-0 | 5.36 % | 5.90 % | 5.23–6.57 % | -1.5 | −███ |
| 0-1 | 5.12 % | 5.29 % | 4.66–5.96 % | -0.5 | −█ |
| 0-0 | 5.41 % | 4.92 % | 4.29–5.56 % | 1.5 | +███ |
| 0-2 | 4.46 % | 4.16 % | 3.61–4.73 % | 1.1 | +██ |
| 1-3 | 3.98 % | 3.78 % | 3.23–4.33 % | 0.7 | +█ |
| 3-2 | 2.95 % | 3.24 % | 2.75–3.78 % | -1.1 | −██ |
| 4-0 | 2.51 % | 3.20 % | 2.70–3.72 % | -2.7 | −█████ |
| 4-1 | 2.79 % | 2.96 % | 2.48–3.47 % | -0.7 | −█ |
| 0-3 | 2.40 % | 2.66 % | 2.20–3.12 % | -1.1 | −██ |
| 2-3 | 2.55 % | 2.51 % | 2.07–2.97 % | 0.2 | + |
| autres | 1.93 % | 1.81 % | 1.45–2.20 % | 0.7 | +█ |
| 1-4 | 1.34 % | 1.44 % | 1.12–1.78 % | -0.6 | −█ |
| 5-0 | 1.58 % | 1.42 % | 1.08–1.78 % | 0.9 | +██ |
| 0-4 | 1.14 % | 1.31 % | 0.99–1.65 % | -1.0 | −██ |
| 4-2 | 1.08 % | 0.97 % | 0.70–1.28 % | 0.8 | +██ |
| 5-1 | 0.84 % | 0.88 % | 0.62–1.14 % | -0.3 | −█ |
| 3-3 | 0.86 % | 0.71 % | 0.48–0.97 % | 1.2 | +██ |

### Par équipe et par saison (|z| > 3 attendu pour moins de 0,3 % des composantes)

| Critère | A | E | E2 | B | C | D1 | D2 |
|---|---|---|---|---|---|---|---|
| Buts marqués par équipe (composantes avec |z|>3 / total, max |z|) | 9/20, 7.8 | 1/20, 3.8 | 2/20, 3.8 | 10/20, 4.9 | 9/20, 6.0 | 12/20, 6.7 | 0/20, 2.9 |
| Buts encaissés par équipe (composantes avec |z|>3 / total, max |z|) | 7/20, 7.7 | 1/20, 3.5 | 2/20, 3.8 | 11/20, 4.8 | 12/20, 6.0 | 15/20, 5.4 | 0/20, 1.9 |
| Buts à domicile par équipe (composantes avec |z|>3 / total, max |z|) | 8/20, 5.4 | 0/20, 2.0 | 3/20, 3.5 | 5/20, 5.8 | 7/20, 6.9 | 8/20, 5.7 | 0/20, 2.9 |
| Buts à l'extérieur par équipe (composantes avec |z|>3 / total, max |z|) | 8/20, 6.3 | 1/20, 3.9 | 2/20, 4.6 | 7/20, 5.5 | 8/20, 5.6 | 8/20, 6.6 | 0/20, 3.0 |
| Total de buts par saison (composantes avec |z|>3 / total, max |z|) | 0/64, 3.0 | 2/64, 3.4 | 2/64, 3.4 | 8/64, 4.6 | 8/64, 4.1 | 12/64, 5.0 | 3/64, 3.2 |

Équipes les plus éloignées pour E (toutes données) :
- teamAway Leeds z=-3.9
- teamFor Leeds z=-3.8
- teamAgainst London Reds z=-3.5
- teamAgainst Everton z=-2.8
- teamFor Everton z=-2.7
- teamAway London Reds z=2.2

Saisons les plus éloignées pour E : n°27 (z=-3.4), n°44 (z=-3.1), n°18 (z=2.7).

## 4. Verdict de calibration

| Modèle | Toutes données | Confirmation | Utilisable pour conclure |
|---|---|---|---|
| A | raté (4 critères) | raté (4 critères) | non |
| E | raté (2 critères) | calibré | non |
| E2 | raté (4 critères) | calibré | non |
| B | raté (10 critères) | raté (7 critères) | non |
| C | raté (10 critères) | raté (7 critères) | non |
| D1 | raté (10 critères) | raté (8 critères) | non |
| D2 | raté (4 critères) | calibré | non |

**Aucun modèle n'est suffisamment calibré : aucune conclusion statistique fiable ne peut être tirée des comparaisons ci-dessous.** Elles sont montrées pour mémoire.

## 5. Tests refaits avec chaque modèle

Valeur p Monte-Carlo (rang corrigé (1+c)/(1+N)) avec intervalle de Wilson 95 % sur la part de simulations dépassant la donnée réelle (incertitude due au nombre de simulations) et p corrigée par Holm sur les 14 tests. Une cellule marquée ⚠ vient d'un modèle non utilisable.

| Test | A | E | E2 | B | C | D1 | D2 |
|---|---|---|---|---|---|---|---|
| Info. mutuelle résultat précédent → résultat | 0.8224 [0.808–0.836] H 1.0000 ⚠ | 0.8121 [0.798–0.826] H 1.0000 ⚠ | 0.7947 [0.780–0.809] H 1.0000 ⚠ | 0.8062 [0.780–0.829] H 1.0000 ⚠ | 0.7852 [0.758–0.809] H 1.0000 ⚠ | 0.8591 [0.836–0.879] H 1.0000 ⚠ | 0.5485 [0.517–0.579] H 1.0000 ⚠ |
| Entropie conditionnelle, ordre 2 | 0.6495 [0.632–0.666] H 1.0000 ⚠ | 0.6738 [0.657–0.690] H 1.0000 ⚠ | 0.6628 [0.646–0.679] H 1.0000 ⚠ | 0.6364 [0.606–0.665] H 1.0000 ⚠ | 0.7013 [0.672–0.729] H 1.0000 ⚠ | 0.6124 [0.581–0.642] H 1.0000 ⚠ | 0.6224 [0.592–0.652] H 1.0000 ⚠ |
| Entropie conditionnelle, ordre 3 | 0.1866 [0.173–0.201] H 1.0000 ⚠ | 0.1753 [0.162–0.189] H 1.0000 ⚠ | 0.1766 [0.163–0.190] H 1.0000 ⚠ | 0.1528 [0.131–0.176] H 1.0000 ⚠ | 0.1868 [0.163–0.211] H 1.0000 ⚠ | 0.1439 [0.123–0.166] H 1.0000 ⚠ | 0.7053 [0.676–0.732] H 1.0000 ⚠ |
| Info. mutuelle total de buts précédent → résultat | 0.0017 [0.001–0.003] H 0.0233 ⚠ | 0.0733 [0.064–0.083] H 1.0000 ⚠ | 0.0320 [0.026–0.039] H 0.4479 ⚠ | 0.0719 [0.057–0.089] H 0.6474 ⚠ | 0.0260 [0.017–0.037] H 0.2338 ⚠ | 0.5744 [0.543–0.604] H 1.0000 ⚠ | 0.4615 [0.430–0.492] H 1.0000 ⚠ |
| Dépendance (précédent dom × précédent ext) → résultat | 0.8454 [0.832–0.858] H 1.0000 ⚠ | 0.8301 [0.816–0.843] H 1.0000 ⚠ | 0.8274 [0.813–0.840] H 1.0000 ⚠ | 0.8452 [0.821–0.866] H 1.0000 ⚠ | 0.8102 [0.785–0.833] H 1.0000 ⚠ | 0.8871 [0.866–0.905] H 1.0000 ⚠ | 0.4076 [0.377–0.438] H 1.0000 ⚠ |
| Info. mutuelle à distance 1-20 | 0.5108 [0.493–0.529] H 1.0000 ⚠ | 0.4952 [0.477–0.513] H 1.0000 ⚠ | 0.4902 [0.472–0.508] H 1.0000 ⚠ | 0.4196 [0.389–0.450] H 1.0000 ⚠ | 0.5245 [0.493–0.555] H 1.0000 ⚠ | 0.5285 [0.497–0.559] H 1.0000 ⚠ | 0.5534 [0.522–0.584] H 1.0000 ⚠ |
| Séquences rares (motifs de 5) | 0.8424 [0.829–0.855] H 1.0000 ⚠ | 0.8217 [0.808–0.835] H 1.0000 ⚠ | 0.7737 [0.758–0.788] H 1.0000 ⚠ | 0.8182 [0.793–0.841] H 1.0000 ⚠ | 0.8951 [0.874–0.913] H 1.0000 ⚠ | 0.8901 [0.869–0.908] H 1.0000 ⚠ | 0.0460 [0.034–0.060] H 0.6434 ⚠ |
| Longueur des séries | 0.5098 [0.492–0.528] H 1.0000 ⚠ | 0.5961 [0.578–0.613] H 1.0000 ⚠ | 0.5278 [0.510–0.545] H 1.0000 ⚠ | 0.6484 [0.618–0.677] H 1.0000 ⚠ | 0.6264 [0.596–0.655] H 1.0000 ⚠ | 0.6513 [0.621–0.680] H 1.0000 ⚠ | 0.0669 [0.052–0.083] H 0.8701 ⚠ |
| Répétitions de score par équipe | 0.9374 [0.928–0.945] H 1.0000 ⚠ | 0.8680 [0.855–0.880] H 1.0000 ⚠ | 0.8434 [0.830–0.856] H 1.0000 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | 0.9341 [0.917–0.948] H 1.0000 ⚠ |
| Répétitions de score par affiche | 0.4722 [0.454–0.490] H 1.0000 ⚠ | 0.4469 [0.429–0.465] H 1.0000 ⚠ | 0.4842 [0.466–0.502] H 1.0000 ⚠ | 0.0020 [0.000–0.006] H 0.0220 ⚠ | 0.0030 [0.001–0.007] H 0.0300 ⚠ | 0.0240 [0.015–0.034] H 0.2398 ⚠ | 0.5844 [0.553–0.614] H 1.0000 ⚠ |
| Dépendances dans la journée | 0.4902 [0.472–0.508] H 1.0000 ⚠ | 0.4455 [0.428–0.463] H 1.0000 ⚠ | 0.4825 [0.464–0.500] H 1.0000 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | 0.3467 [0.317–0.376] H 1.0000 ⚠ |
| Dépendances entre journées | 0.2546 [0.239–0.270] H 1.0000 ⚠ | 0.2889 [0.273–0.305] H 1.0000 ⚠ | 0.2816 [0.266–0.298] H 1.0000 ⚠ | 0.0030 [0.001–0.007] H 0.0300 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | 0.1568 [0.135–0.180] H 1.0000 ⚠ |
| Changements entre saisons (écarts V/N/total) | 0.2932 [0.277–0.310] H 1.0000 ⚠ | 0.2916 [0.275–0.308] H 1.0000 ⚠ | 0.2952 [0.279–0.312] H 1.0000 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | ≤ 0.0010 [0.000–0.004] H 0.0140 ⚠ | 0.3916 [0.361–0.422] H 1.0000 ⚠ |
| Changements entre saisons (scores) | 0.3286 [0.312–0.345] H 1.0000 ⚠ | 0.2966 [0.280–0.313] H 1.0000 ⚠ | 0.3279 [0.311–0.345] H 1.0000 ⚠ | 0.2607 [0.234–0.288] H 1.0000 ⚠ | 0.4905 [0.459–0.521] H 1.0000 ⚠ | 0.2458 [0.219–0.273] H 1.0000 ⚠ | 0.2737 [0.246–0.301] H 1.0000 ⚠ |

Information mutuelle total précédent → résultat : observée 0.0003191 ; moyennes simulées A 0.0001175, E 0.0001883, E2 0.0001653, B 0.0001879, C 0.0001588, D1 0.0002674, D2 0.0002519.

## 6. Puissance des tests

Effet injecté : la probabilité de victoire à domicile augmente de δ quand l'équipe à domicile a fait au moins 4 buts au match précédent. Puissance = part de 150 jeux modifiés où le test d'information mutuelle passe sous 0,05.

| Modèle | +2 points | +4 points |
|---|---|---|
| A | 7 % | 7 % |
| E | 5 % | 5 % |

## 7. Stabilité des tests entre 4 blocs de saisons

| Bloc (matchs) | Modèle | Info. mutuelle total précédent | Entropie ordre 2 | Dépendances journée | Scores par saison |
|---|---|---|---|---|---|
| 1 (5160) | A | 0.5381 | 0.4382 | 0.0275 | 0.5943 |
| 1 (5160) | E | 0.4669 | 0.4382 | 0.0275 | 0.5680 |
| 1 (5160) | E2 | 0.5006 | 0.4382 | 0.0275 | 0.5943 |
| 2 (5570) | A | 0.8914 | 0.0325 | 0.7665 | 0.0949 |
| 2 (5570) | E | 0.7803 | 0.0325 | 0.7328 | 0.0961 |
| 2 (5570) | E2 | 0.8764 | 0.0325 | 0.7428 | 0.1024 |
| 3 (5310) | A | 0.2659 | 0.8202 | 0.9251 | 0.2809 |
| 3 (5310) | E | 0.5805 | 0.8202 | 0.7191 | 0.2322 |
| 3 (5310) | E2 | 0.4894 | 0.8202 | 0.7678 | 0.2422 |
| 4 (5310) | A | 0.5630 | 0.7478 | 0.6467 | 0.1373 |
| 4 (5310) | E | 0.7353 | 0.7478 | 0.6479 | 0.1536 |
| 4 (5310) | E2 | 0.6754 | 0.7478 | 0.6592 | 0.1498 |

## 8. Information prédictive par rapport aux cotes

Même protocole qu'avant : facteur appris sur l'apprentissage selon un état, sélection du meilleur état sur la validation, lecture sur la confirmation. Gain = perte logarithmique des cotes moins celle du modèle (positif = mieux que les cotes).

| État | Validation | Confirmation | IC 95 % |
|---|---|---|---|
| prev1 | -0.00055 | -0.00063 | -0.00143 à 0.00017 |
| prevTot | -0.00057 | -0.00023 | -0.00160 à 0.00114 |
| equipeDom | -0.00230 | -0.00129 | -0.00261 à 0.00004 |
| equipeExt | -0.00136 | -0.00020 | -0.00144 à 0.00103 |
| forceC | -0.00083 | -0.00058 | -0.00155 à 0.00039 |

État retenu : **prev1**, gain de confirmation -0.00063 (z = -1.54) ; avec le modèle E sans structure, 14/40 jeux simulés font aussi bien ou mieux (z moyen simulé -1.64).

## 9. Réponses

1. **Le modèle E reproduit-il correctement les données ?** Pas entièrement : 2 critère(s) raté(s) sur toutes les données, 0 sur la confirmation. Distance de scores : 0.0111 (seuil du hasard 0.0157).
2. **Critères réussis et ratés par E :** réussis : Fréquences de résultats (V/N/D), Distribution des scores exacts, Buts à domicile par équipe, Buts à l'extérieur par équipe, Distribution des buts domicile, Distribution des buts extérieur, Total de buts par saison, Total moyen selon résultat × favori, P(total ≥ 5) selon résultat × favori. Ratés : Buts marqués par équipe, Buts encaissés par équipe.
3. **Le signal d'information mutuelle persiste-t-il ?** Valeur p : A 0.0017, E 0.0733, E2 0.0320. Aucun modèle utilisable : on ne peut ni l'affirmer ni l'écarter. Holm : 0.0233, 1.0000, 0.4479.
4. **Les dépendances précédentes sont-elles réelles ou liées aux modèles ?** Les tests suivants changent de côté de 0,05 selon le modèle : Info. mutuelle total de buts précédent → résultat, Séquences rares (motifs de 5), Répétitions de score par équipe, Répétitions de score par affiche, Dépendances dans la journée, Dépendances entre journées, Changements entre saisons (écarts V/N/total). Aucun modèle n'étant utilisable, on ne peut pas dire laquelle des deux explications est la bonne. Les écarts très forts obtenus avec des modèles qui ratent la distribution des scores sont la piste d'un artefact.
5. **Anomalie confirmée ?** Non. Aucun modèle n'est suffisamment calibré : aucune anomalie ne peut être présentée comme confirmée.
6. **Amélioration prédictive hors échantillon ?** Non : gain de confirmation de -0.00063, intervalle -0.00143 à 0.00017.

## 10. Trois catégories

- **Anomalie statistique** : aucune confirmée.
- **Signal prédictif** : aucun.
- **Rentabilité économique** : aucune ; aucune stratégie de pari n'est testée ni recommandée.

## 11. Limites

- Les forces d'équipe de B et B2 sont estimées sur l'apprentissage seulement ; si elles évoluent, seul C en tient compte (lissage et décroissance choisis, non optimisés).
- Le choix de E parmi 33 candidats se fait sur 3948 matchs ; la confirmation sert de contrôle, pas d'ajustement.
- Les tests d'anomalie portent sur toute la période et les 20 % de confirmation ont déjà été vus par les études précédentes ; une vraie confirmation indépendante demande de nouvelles données.
- Le simulateur E ne reproduit pas la dépendance éventuelle d'un score avec l'historique récent de l'équipe (c'est précisément ce que les tests recherchent).
- La disponibilité des cotes avant le match reste invérifiable.
