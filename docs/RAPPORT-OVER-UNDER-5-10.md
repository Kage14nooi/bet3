# Recherche de signaux sur les événements rares à cotes 5 à 10 (Over/Under)

Date : 7 décembre 2026 · Script : `scripts/study-ou510.ts` (GitHub Actions, rapport Neon `kind = ou510`) · Études complémentaires : `docs/RAPPORT-SCIENTIFIQUE.md`, `study-combo`, `study-longshot` dans `docs/AVANCEMENT.md`.

## 1. Données réellement disponibles

- 16 310 matchs joués avec cotes complètes du « Total de buts » (0 à 6), du 4 au 7 décembre 2026 (4 jours, 51 saisons partielles). Aucune donnée modifiée.
- Lignes Plus/Moins archivées : **0,5, 1,5, 2,5, 3,5 seulement**. Il n'existe **pas** de marché Plus de 4,5, 5,5, 6,5 ou 7,5. Le total est plafonné à 6 (maximum observé : 6), donc Plus de 6,5 et 7,5 sont impossibles.
- Événements testés, tous avec de vraies cotes archivées (une seule cote par match : ouverture = dernière, aucune cote inventée) : Moins de 0,5, Moins de 1,5, Plus de 3,5, **Plus de 4,5 = Multi-Buts « supérieur à 4 »**, exactement 5 buts, **Plus de 5,5 = total exact 6**.
- Cotes de 5 à 10 : surtout Moins de 1,5 (10 403 cotes), Plus de 4,5 et 5 buts exacts. Moins de 0,5 (803), Plus de 3,5 (123) et 6 buts (peu) ont très peu de cas dans cette tranche : leurs conclusions sont fragiles.
- Découpe chronologique 60 / 20 / 20. Les modèles sont évalués en marche avant (entraînement sur le passé, test sur la suite) sur les 9 786 derniers matchs.

## 2. Découvertes statistiques

**Distribution du total de buts.** Moyenne 2,970 ; variance 2,167 ; rapport variance/moyenne 0,73 (le plafond de 6 rend le jeu plus régulier que Poisson).

| Modèle | χ² (ddl) | Verdict |
|---|---|---|
| Poisson | 806 (5) | rejeté |
| Binomiale négative | 806 (4) | dégénère en Poisson (sous-dispersion) : inadaptée |
| Binomiale à 6 essais | 2 229 (5) | rejetée |
| **Cotes, marge retirée** | **8,3 (6), p = 0,22** | **compatible avec les résultats** |

Aucun modèle simple ne décrit le jeu ; seules ses cotes le décrivent. Fréquences des queues (intervalle à 95 %) : 0 but 4,97 % [4,64 ; 5,31] contre 5,29 % impliqué ; 5 buts 12,13 % contre 12,25 % ; 6 buts 3,91 % [3,62 ; 4,21] contre 3,82 %. Tous les écarts aux cotes ont |z| ≤ 1,8.

## 3. Anomalies observées (114 tests au total, 0 retenu après correction FDR à 5 %)

- **Indépendance dans un round** : rapport variance observée/variance indépendante de 0,93 à 1,02 (permutation p de 0,43 à 0,66) : pas de facteur commun entre les 10 matchs d'un round.
- **Série** : Ljung-Box (30 retards par match, 20 par round) : p ≥ 0,11 ; test des runs : |z| ≤ 2,07.
- **Après un événement rare**, l'événement suivant est un peu **moins** fréquent que prévu : Moins de 1,5 15,7 % contre 17,3 % (z = −2,2, négatif dans les 3 périodes : −2,0 / −1,1 / −0,4) ; Plus de 4,5 14,7 % contre 16,1 % (z = −1,9) ; 5 buts 10,8 % contre 12,2 % (z = −2,0). Les événements se recoupent, ce ne sont pas des preuves indépendantes ; p les plus bas de la famille : 0,031 à 0,043, sans correction FDR.
- **Heures** (UTC) : 9 h Plus de 3,5 41,5 % contre 36,1 % (z = 2,9, n = 650) ; 10 h Plus de 5,5 5,6 % contre 3,8 % (z = 2,6) ; 10 h Moins de 0,5 7,5 % contre 5,3 % (z = 2,7). Sur 6 événements × ~14 heures, quelques |z| > 2,5 sont attendus ; le test d'ensemble par heure n'est pas retenu. Seulement 4 jours : aucun test par jour de semaine possible.
- **Cycles de rounds** (modulo 2 à 10) : plus petit p = 0,04 (Moins de 1,5, modulo 2 et 10), non retenu. **Blocs** : p de 0,16 à 0,90. **Rupture (CUSUM)** : p de 0,10 à 0,69 : pas de changement de régime.
- **Équipes** (40 profils domicile/extérieur par événement) : 0 retenu ; test d'ensemble : un seul sur six à p < 0,05 (Plus de 5,5, p = 0,038), conforme au hasard.

## 4. Stratégies testées, rejetées et pourquoi

| Stratégie | Résultat |
|---|---|
| 1 Transition (après un événement) | Écart de −1,4 point, sous le seuil FDR ; stable en signe mais jamais confirmé ; rejetée comme signal pariable |
| 2 Fréquence conditionnelle (49 signaux combinés) | Voir `study-longshot` : 0 survivant à Bonferroni, autant que le hasard pur |
| 3 Temporel (heure, cycles) | Écarts compatibles avec le hasard ; rejetée |
| 4 Rupture | Aucune détectée ; rejetée |
| 5 Divergence entre modèles | Les modèles ne divergent jamais assez des cotes pour produire un pari (logistique : moins de 20 paris à écart ≥ 10 %) |
| 6 Valeur (probabilité estimée > probabilité des cotes) | Voir §5 : rendement négatif ou intervalle contenant 0 |
| 7 Multivariable (logistique en marche avant) | Perd contre les cotes pour les 6 événements |

## 5. Backtests hors échantillon (9 786 derniers matchs, cotes réelles de 5 à 10 seulement)

Modèles contre les cotes (gain de log-perte moyen ; > 0 = mieux que les cotes) :

| Événement | Logistique multivariable | Poisson par équipe |
|---|---|---|
| Moins de 0,5 | −0,0004 (z = −0,9) | −0,0005 (z = −1,5) |
| Moins de 1,5 | −0,0005 (z = −1,4) | −0,0064 (z = −6,8) |
| Plus de 3,5 | 0,0000 (z = −0,1) | −0,0025 (z = −4,2) |
| Plus de 4,5 | −0,0007 (z = −2,7) | −0,0034 (z = −5,1) |
| 5 buts | −0,0009 (z = −3,1) | −0,0031 (z = −3,6) |
| Plus de 5,5 | −0,0004 (z = −1,3) | −0,0149 (z = −9,5) |

Aucun modèle ne bat les cotes. Parier à toutes les cotes de 5 à 10 :

| Événement | Paris | Réussite | Rendement [IC 95 %] |
|---|---|---|---|
| Moins de 1,5 | 5 998 | 13,8 % | −8,6 % [−14,5 ; −2,7] |
| Plus de 4,5 | 5 736 | 13,5 % | −10,2 % [−16,2 ; −4,2] |
| 5 buts | 7 226 | 12,9 % | −10,8 % [−16,2 ; −5,4] |
| Moins de 0,5 | 461 | 10,8 % | −2,0 % [−27,7 ; +23,7] |
| Plus de 3,5 | 70 | 5,6 % | +5,6 % [−43,9 ; +55,1] |
| Plus de 5,5 | 99 | 8,1 % | −27,9 % [−76 ; +20] |

Paris de valeur (modèle de Poisson, écart ≥ 25 % entre sa probabilité et celle des cotes) : Moins de 1,5, 1 905 paris, −5,4 % [−16,6 ; +5,8] ; Plus de 4,5, 363 paris, −21,1 %. Aucun intervalle n'est entièrement positif.

## 6. Classement des signaux

| Événement | Catégorie |
|---|---|
| Les 6 événements | **1 : signal non significatif** (0 anomalie retenue après FDR, aucun gain de modèle, aucun rendement positif) |
| Candidat à surveiller | « Après un événement rare, le suivant est moins fréquent » : catégorie 2 en puissance (intéressant, non confirmé, non prédictif) |

Aucun signal n'atteint les catégories 3 ou 4. Aucun signal ne doit être qualifié de rentable.

## 7. Recommandations

1. Relancer `study-ou510` quand l'archive aura doublé : la piste « répulsion après un événement » (−1,4 point) a un signe stable ; il faut environ 3 fois plus de données pour la confirmer ou l'écarter avec la correction FDR.
2. Plus de 3,5, Plus de 5,5 et Moins de 0,5 en cotes 5 à 10 ont trop peu de cas (70 à 461) pour conclure ; les intervalles de confiance vont de −44 % à +55 %.
3. Une fois la collecte élargie en place (mi-temps, buts par équipe, premier buteur), étendre cette étude à ces marchés ; la double chance et les lignes 4,5 et 5,5 ne sont pas disponibles comme marchés.
4. Garder la règle de promotion : un signal ne passe en catégorie 3 qu'avec un gain hors échantillon de z > 3, puis en catégorie 4 que si l'intervalle de confiance du rendement est entièrement positif.
