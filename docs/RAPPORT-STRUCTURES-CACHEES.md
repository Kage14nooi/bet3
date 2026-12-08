# Recherche de structures cachées dans le générateur

Généré le 2026-12-08 par `scripts/study-hidden.ts` (lecture seule). 21240 matchs avec cotes, 2124 journées, 64 saisons, 3000 simulations de référence.

## Méthode

- **Générateur de référence** : pour chaque match réel, le résultat est tiré au hasard d'après les cotes sans marge ; le score est tiré dans la distribution réelle des scores du même résultat et du même niveau de favori (donc plafond de 6 buts et fréquences de scores respectés). Les équipes, journées et saisons restent identiques. Indépendance garantie par construction.
- **Test** : on calcule la même statistique sur les vraies données et sur chaque simulation. La valeur p est le rang de la donnée réelle parmi les simulations. Pour les statistiques à plusieurs composantes, on retient le plus grand écart (en σ) : cela corrige déjà les composantes entre elles. La résolution minimale est 1/3001.
- **Corrections** : Holm et Benjamini-Hochberg sur les 36 tests ci-dessous.
- **Pourquoi ces méthodes** : l'information mutuelle et l'entropie conditionnelle voient des dépendances non linéaires que l'autocorrélation ne voit pas. Le Markov ordre 1-3 est limité à 3 matchs car au-delà les états deviennent trop rares (27 états × 3 issues déjà). Les motifs rares et les séries sont comparés à la simulation, pas à une loi théorique, car les cotes changent d'un match à l'autre. Les cycles sont testés sur beaucoup de périodes en prenant le maximum, pour ne pas fabriquer de faux positifs.

## Résultats (toutes données)

| Hypothèse | Détail | p | p Holm | p BH |
|---|---|---|---|---|
| Information mutuelle : résultat précédent de l'équipe → résultat (V/N/D) | observé 0.00076001 · simulé 0.00080780 ± 0.000209 | 0.8181 | 1.0000 | 0.9500 |
| Entropie conditionnelle : 2 derniers résultats de l'équipe (Markov ordre 2) | observé 0.0061841 · simulé 0.0059663 ± 0.000541 | 0.6844 | 1.0000 | 0.9415 |
| Entropie conditionnelle : 3 derniers résultats de l'équipe (Markov ordre 3) | observé 0.0084381 · simulé 0.0076484 ± 0.000602 | 0.1916 | 1.0000 | 0.9248 |
| Information mutuelle : total de buts précédent de l'équipe → résultat | observé 0.00031617 · simulé 0.00011910 ± 0.0000540 | 0.0023 | 0.0840 | 0.0840 |
| Dépendance conditionnelle : (résultat précédent domicile × résultat précédent extérieur) → résultat du match | observé 0.0053894 · simulé 0.0055149 ± 0.000729 | 0.8647 | 1.0000 | 0.9728 |
| Information mutuelle entre résultats à distance 1 à 20 matchs (non linéaire, max) | 20 composantes, plus grand écart 2.22 σ à la composante 19 | 0.4898 | 1.0000 | 0.9248 |
| Information mutuelle entre résultats à distance 1 à 20 matchs (non linéaire, max) — écart cumulé | Σ z² = 21.7 pour 20 composantes (attendu ≈ 20) | 0.3309 | 1.0000 | 0.9248 |
| Séquences rares : 81 motifs V/N/D de 4 matchs par équipe (écart max aux fréquences simulées) | 81 composantes, plus grand écart 2.39 σ à la composante 67 | 0.6778 | 1.0000 | 0.9415 |
| Séquences rares : 81 motifs V/N/D de 4 matchs par équipe (écart max aux fréquences simulées) — écart cumulé | Σ z² = 81.1 pour 81 composantes (attendu ≈ 81) | 0.4558 | 1.0000 | 0.9248 |
| Séquences rares : 243 motifs V/N/D de 5 matchs par équipe (écart max aux fréquences simulées) | 243 composantes, plus grand écart 2.72 σ à la composante 121 | 0.7564 | 1.0000 | 0.9500 |
| Séquences rares : 243 motifs V/N/D de 5 matchs par équipe (écart max aux fréquences simulées) — écart cumulé | Σ z² = 240.5 pour 243 composantes (attendu ≈ 243) | 0.5072 | 1.0000 | 0.9248 |
| Longueur des séries (V, N, D, invaincu, sans victoire) par équipe | 60 composantes, plus grand écart 2.53 σ à la composante 17 | 0.4802 | 1.0000 | 0.9248 |
| Longueur des séries (V, N, D, invaincu, sans victoire) par équipe — écart cumulé | Σ z² = 58.2 pour 60 composantes (attendu ≈ 60) | 0.3166 | 1.0000 | 0.9248 |
| Répétition du même score / même total que 1, 2, 3 matchs avant pour une équipe | 9 composantes, plus grand écart 0.81 σ à la composante 6 | 0.9467 | 1.0000 | 0.9983 |
| Répétition du même score / même total que 1, 2, 3 matchs avant pour une équipe — écart cumulé | Σ z² = 1.3 pour 9 composantes (attendu ≈ 9) | 0.9573 | 1.0000 | 0.9983 |
| Même affiche (dom/ext) rejouée : même score, même total, même résultat que la fois d'avant | 3 composantes, plus grand écart 1.43 σ à la composante 3 | 0.3762 | 1.0000 | 0.9248 |
| Même affiche (dom/ext) rejouée : même score, même total, même résultat que la fois d'avant — écart cumulé | Σ z² = 3.1 pour 3 composantes (attendu ≈ 3) | 0.3642 | 1.0000 | 0.9248 |
| Cycles : victoires domicile selon (n° de match modulo m), m = 2 à 60 | 59 composantes, plus grand écart 3.19 σ à la composante 57 | 0.1829 | 1.0000 | 0.9248 |
| Cycles : victoires domicile selon (n° de match modulo m), m = 2 à 60 — écart cumulé | Σ z² = 70.5 pour 59 composantes (attendu ≈ 59) | 0.1943 | 1.0000 | 0.9248 |
| Dépendances dans la journée : variance des écarts V / N / total de buts sur les 10 matchs | 3 composantes, plus grand écart 1.31 σ à la composante 2 | 0.4575 | 1.0000 | 0.9248 |
| Dépendances dans la journée : variance des écarts V / N / total de buts sur les 10 matchs — écart cumulé | Σ z² = 2.1 pour 3 composantes (attendu ≈ 3) | 0.5395 | 1.0000 | 0.9248 |
| Diversité des scores dans une journée (nombre moyen de scores différents sur 10) | observé 7.7702 · simulé 7.7853 ± 0.0239 | 0.5322 | 1.0000 | 0.9248 |
| Journées au contenu de scores identique (même multiensemble de 10 scores) | observé 0.0000 · simulé 0.54767 ± 0.738 | 0.6828 | 1.0000 | 0.9415 |
| Dépendances entre journées successives (décalage 1 à 3, V / N / total) | 9 composantes, plus grand écart 2.05 σ à la composante 4 | 0.3042 | 1.0000 | 0.9248 |
| Dépendances entre journées successives (décalage 1 à 3, V / N / total) — écart cumulé | Σ z² = 12.6 pour 9 composantes (attendu ≈ 9) | 0.1873 | 1.0000 | 0.9248 |
| Changement après un événement (journée à beaucoup de V, de N, de totaux ≥ 5) : journée suivante | 9 composantes, plus grand écart 0.72 σ à la composante 1 | 0.9963 | 1.0000 | 0.9983 |
| Changement après un événement (journée à beaucoup de V, de N, de totaux ≥ 5) : journée suivante — écart cumulé | Σ z² = 1.3 pour 9 composantes (attendu ≈ 9) | 0.9983 | 1.0000 | 0.9983 |
| Changement entre saisons : hétérogénéité des écarts V / N / total par saison | 3 composantes, plus grand écart 1.63 σ à la composante 1 | 0.2696 | 1.0000 | 0.9248 |
| Changement entre saisons : hétérogénéité des écarts V / N / total par saison — écart cumulé | Σ z² = 3.5 pour 3 composantes (attendu ≈ 3) | 0.3196 | 1.0000 | 0.9248 |
| Changement entre saisons : distribution des scores exacts par saison | observé 1495.3 · simulé 1438.0 ± 54.3 | 0.2989 | 1.0000 | 0.9248 |
| Cycles : écart des victoires par journée selon (n° de journée modulo m), m = 2 à 60 | 59 composantes, plus grand écart 2.19 σ à la composante 30 | 0.6941 | 1.0000 | 0.9415 |
| Cycles : écart des victoires par journée selon (n° de journée modulo m), m = 2 à 60 — écart cumulé | Σ z² = 43.8 pour 59 composantes (attendu ≈ 59) | 0.7681 | 1.0000 | 0.9500 |
| Cycles : écart des nuls par journée selon (n° de journée modulo m) | 59 composantes, plus grand écart 2.19 σ à la composante 39 | 0.6784 | 1.0000 | 0.9415 |
| Cycles : écart des nuls par journée selon (n° de journée modulo m) — écart cumulé | Σ z² = 56.7 pour 59 composantes (attendu ≈ 59) | 0.4312 | 1.0000 | 0.9248 |
| Cycles : écart des totaux de buts par journée selon (n° de journée modulo m) | 59 composantes, plus grand écart 2.04 σ à la composante 20 | 0.8004 | 1.0000 | 0.9500 |
| Cycles : écart des totaux de buts par journée selon (n° de journée modulo m) — écart cumulé | Σ z² = 46.3 pour 59 composantes (attendu ≈ 59) | 0.7061 | 1.0000 | 0.9415 |

Tests sous 0,05 avant correction : 1 sur 36 (hasard attendu : environ 1.8). Après Holm : 0.

## Robustesse : saisons complètes seulement

| Hypothèse | p (toutes) | p (saisons complètes) |
|---|---|---|
| Information mutuelle : résultat précédent de l'équipe → résultat (V/N/D) | 0.8181 | 0.8481 |
| Entropie conditionnelle : 2 derniers résultats de l'équipe (Markov ordre 2) | 0.6844 | 0.3264 |
| Entropie conditionnelle : 3 derniers résultats de l'équipe (Markov ordre 3) | 0.1916 | 0.1359 |
| Information mutuelle : total de buts précédent de l'équipe → résultat | 0.0023 | 0.0033 |
| Dépendance conditionnelle : (résultat précédent domicile × résultat précédent extérieur) → résultat du match | 0.8647 | 0.7502 |
| Information mutuelle entre résultats à distance 1 à 20 matchs (non linéaire, max) | 0.4898 | 0.1492 |
| Information mutuelle entre résultats à distance 1 à 20 matchs (non linéaire, max) — écart cumulé | 0.3309 | 0.0713 |
| Séquences rares : 81 motifs V/N/D de 4 matchs par équipe (écart max aux fréquences simulées) | 0.6778 | 0.8135 |
| Séquences rares : 81 motifs V/N/D de 4 matchs par équipe (écart max aux fréquences simulées) — écart cumulé | 0.4558 | 0.3518 |
| Séquences rares : 243 motifs V/N/D de 5 matchs par équipe (écart max aux fréquences simulées) | 0.7564 | 0.8887 |
| Séquences rares : 243 motifs V/N/D de 5 matchs par équipe (écart max aux fréquences simulées) — écart cumulé | 0.5072 | 0.4104 |
| Longueur des séries (V, N, D, invaincu, sans victoire) par équipe | 0.4802 | 0.6136 |
| Longueur des séries (V, N, D, invaincu, sans victoire) par équipe — écart cumulé | 0.3166 | 0.5143 |
| Répétition du même score / même total que 1, 2, 3 matchs avant pour une équipe | 0.9467 | 0.9354 |
| Répétition du même score / même total que 1, 2, 3 matchs avant pour une équipe — écart cumulé | 0.9573 | 0.9387 |
| Même affiche (dom/ext) rejouée : même score, même total, même résultat que la fois d'avant | 0.3762 | 0.2712 |
| Même affiche (dom/ext) rejouée : même score, même total, même résultat que la fois d'avant — écart cumulé | 0.3642 | 0.4137 |
| Cycles : victoires domicile selon (n° de match modulo m), m = 2 à 60 | 0.1829 | 0.9167 |
| Cycles : victoires domicile selon (n° de match modulo m), m = 2 à 60 — écart cumulé | 0.1943 | 0.8981 |
| Dépendances dans la journée : variance des écarts V / N / total de buts sur les 10 matchs | 0.4575 | 0.5350 |
| Dépendances dans la journée : variance des écarts V / N / total de buts sur les 10 matchs — écart cumulé | 0.5395 | 0.5636 |
| Diversité des scores dans une journée (nombre moyen de scores différents sur 10) | 0.5322 | 0.2998 |
| Journées au contenu de scores identique (même multiensemble de 10 scores) | 0.6828 | 1.0000 |
| Dépendances entre journées successives (décalage 1 à 3, V / N / total) | 0.3042 | 0.3018 |
| Dépendances entre journées successives (décalage 1 à 3, V / N / total) — écart cumulé | 0.1873 | 0.2179 |
| Changement après un événement (journée à beaucoup de V, de N, de totaux ≥ 5) : journée suivante | 0.9963 | 0.9893 |
| Changement après un événement (journée à beaucoup de V, de N, de totaux ≥ 5) : journée suivante — écart cumulé | 0.9983 | 0.9987 |
| Changement entre saisons : hétérogénéité des écarts V / N / total par saison | 0.2696 | 0.3897 |
| Changement entre saisons : hétérogénéité des écarts V / N / total par saison — écart cumulé | 0.3196 | 0.2911 |
| Changement entre saisons : distribution des scores exacts par saison | 0.2989 | 0.0886 |
| Cycles : écart des victoires par journée selon (n° de journée modulo m), m = 2 à 60 | 0.6941 | 0.6729 |
| Cycles : écart des victoires par journée selon (n° de journée modulo m), m = 2 à 60 — écart cumulé | 0.7681 | 0.3977 |
| Cycles : écart des nuls par journée selon (n° de journée modulo m) | 0.6784 | 0.1566 |
| Cycles : écart des nuls par journée selon (n° de journée modulo m) — écart cumulé | 0.4312 | 0.4177 |
| Cycles : écart des totaux de buts par journée selon (n° de journée modulo m) | 0.8004 | 0.5863 |
| Cycles : écart des totaux de buts par journée selon (n° de journée modulo m) — écart cumulé | 0.7061 | 0.1579 |

## Modèle de Markov prédictif, validé dans l'ordre du temps

Les cotes sans marge sont corrigées par un facteur appris sur les 60 % les plus anciens (état = séquence récente des équipes, heure ou numéro de journée), avec lissage. Le choix du meilleur modèle se fait sur les 20 % suivants, et le résultat est lu sur les 20 % les plus récents, jamais utilisés. Gain = perte logarithmique des cotes moins celle du modèle, par match (positif = le modèle fait mieux que les cotes).

| Modèle | Gain validation | Gain confirmation | Intervalle 95 % (confirmation) |
|---|---|---|---|
| prev1 | -0.00051 | -0.00068 | -0.00149 à 0.00013 |
| prev2 | -0.00020 | -0.00325 | -0.00496 à -0.00155 |
| prevTot | -0.00031 | -0.00035 | -0.00174 à 0.00103 |
| hour | -0.00168 | -0.00082 | -0.00225 à 0.00061 |
| roundPos | -0.00215 | -0.00237 | -0.00398 à -0.00077 |

Modèle retenu sur la validation : **prev2**. Gain sur la confirmation : -0.00325 par match (z = -3.74). La même procédure sur 40 jeux simulés sans structure donne un z moyen de -1.72 ; 40/40 jeux simulés ont un z au moins égal à celui des vraies données.

## Classement

- **A. Anomalie statistique** : aucune ne résiste à la correction des tests multiples.
- **B. Signal prédictif hors échantillon** : aucun (l'intervalle du gain contient 0 ou le résultat est dans la variabilité du hasard).
- **C. Signal exploitable économiquement** : aucun (il faudrait d'abord un signal B).

## Les 5 plus petits écarts, pour mémoire

- Information mutuelle : total de buts précédent de l'équipe → résultat : p = 0.0023, Holm 0.0840
- Cycles : victoires domicile selon (n° de match modulo m), m = 2 à 60 : p = 0.1829, Holm 1.0000
- Dépendances entre journées successives (décalage 1 à 3, V / N / total) — écart cumulé : p = 0.1873, Holm 1.0000
- Entropie conditionnelle : 3 derniers résultats de l'équipe (Markov ordre 3) : p = 0.1916, Holm 1.0000
- Cycles : victoires domicile selon (n° de match modulo m), m = 2 à 60 — écart cumulé : p = 0.1943, Holm 1.0000
