# Rapport scientifique : y a-t-il un avantage exploitable dans les matchs Bet261 Virtual Football ?

Date : 7 décembre 2026 · Données : archive Neon (18 700 matchs, 18 010 joués, 51 saisons, 3 jours de collecte continue) · Code : dossier `scripts/` · Détails : `docs/ANALYSE-*.md`, `docs/AVANCEMENT.md`.

## 1. Conclusion en trois phrases

1. **Aucun avantage économique n'a été trouvé** (niveau E : aucune découverte). Sur environ 5 000 hypothèses testées proprement, aucune ne bat la marge du jeu (6 % sur le 1X2, 12 % sur les buts).
2. **Le jeu se comporte comme un tirage indépendant, fidèle à ses cotes** : pas de cycle, pas de dépendance entre matchs, pas de mouvement de cotes, pas de biais détectable du générateur.
3. **Un taux de réussite de 70 % ou plus est atteignable, mais seulement sur des paris à petites cotes** (Plus de 1,5 buts : 83 %, double chance : 81 %, favori à 60 % et plus : 70 %), qui perdent 5 % sur la durée.

## 2. Échelle de classification utilisée

| Niveau | Signification | Règle appliquée |
|---|---|---|
| A | Observation descriptive | Fait mesuré, sans prétention prédictive |
| B | Anomalie statistique détectée | Écart visible avant correction du nombre de tests |
| C | Signal prédictif identifié | Améliore la prédiction sur des données jamais vues, p corrigé |
| D | Signal confirmé hors échantillon | Confirmé sur une période de test verrouillée |
| E | Avantage économique robuste | ROI positif, intervalle de confiance entièrement positif, après marge |

Un résultat ne passe jamais de B à E directement. Les périodes sont chronologiques : découverte 60 %, validation 20 %, test final 20 %.

## 3. Qualité des données (audit)

- 4 tables ; 18 700 matchs, 10 par round, 1 870 rounds espacés de 120 s exactement ; saisons enchaînées sans trou (5 min).
- Aucun doublon, aucun match d'une équipe contre elle-même, aucun total supérieur à 6 (le jeu tronque à 6 buts).
- Limites : le round 38 de chaque saison n'est jamais publié (440 matchs sans score) ; 1 340 matchs joués sans cotes et 1 700 sans marchés (début de collecte) ; 7 saisons partielles (début/fin de collecte).
- **Les cotes d'ouverture et les dernières cotes sont identiques dans 100 % des 17 360 cas** : les cotes ne bougent pas. Les variations de cotes ne peuvent donc pas être étudiées (ce n'est pas un manque de données).
- Les horodatages de résultat sont ceux de la capture par le collecteur (66 s à 75 min après le début du round), pas ceux du jeu.

## 4. Découvertes classées

### Niveau A : observations descriptives (solides)
- 47,9 % de victoires à domicile, 22,5 % de nuls, 29,6 % de victoires à l'extérieur ; 2,97 buts par match ; jamais plus de 6 buts.
- Les équipes ont des forces très différentes (de 0,64 à 2,15 points par match) et **stables** (corrélation 0,99 entre première et seconde moitié de l'historique) ; avantage du terrain moyen de 0,55 point par match.
- Le même résultat 1N2 revient trop souvent à 20 matchs d'écart (z = 4,2). **Explication vérifiée** : 49 % de ces paires partagent une équipe ; une fois les cotes prises en compte, 38,28 % observé contre 38,41 % attendu (z = −0,35). Effet de calendrier, pas un biais.
- Les duels entre équipes s'expliquent par la force des équipes (écart aux cotes : ratio 1,06).
- Marge 1X2 quasi constante (5,6 à 6,4 %). Les cotes sont calibrées à chaque niveau de 1,20 à 10,00.

### Niveau B : anomalies non confirmées
| Anomalie | Chiffres | Pourquoi elle reste en B |
|---|---|---|
| Favoris à 80 % et plus gagnent plus que prévu | 86,4 % contre 82,1 %, z = 2,5, n = 507, même sens sur 5 périodes sur 6 | Disparaît après correction du nombre de tests ; cote moyenne 1,15, ROI de −1 % : aucun intérêt économique |
| Légère inertie Over 2,5 / BTTS après un match Over/BTTS | +0,7 point, p = 0,003 à 0,006 | Les chaînes de Markov d'ordre 1 à 3 font **moins bien** que les cotes hors échantillon (z de −3,1 à −3,9) |
| Hétérogénéité entre saisons | chi2/ddl = 1,41 (p = 0,04) ; 3 saisons sur 41 écartées en buts ; persistance 1re à 2e moitié r = 0,27 (z = 1,8) | Non significatif ; non prévisible à l'avance |
| Entropie des blocs de 3 résultats un peu basse | z = −3,05 | Probablement le même effet de calendrier que le décalage de 20 matchs (non testé séparément) |

### Anomalies annoncées plus tôt et **non confirmées** sur les 16 000 matchs
- « Match serré, donc plus de nuls » : sur l'archive complète, les nuls des matchs serrés (écart de moins de 6 points) tombent à 26,6 %, soit ce que les cotes prévoient. L'effet vu sur un petit échantillon était du hasard (régression vers la moyenne).
- « Everton marque moins, Spurs marque plus » : écart aux cotes de z = −0,55 pour Everton ; test d'ensemble des 20 équipes sans signification (p = 0,55 à 0,91).

### Niveaux C, D, E : aucune découverte
- **C (signal prédictif)** : aucun. Aucun modèle ne bat les cotes sur le test final : régression logistique −0,0060 (z = −3,9), boosting de profondeur 3 −0,0001, forêt aléatoire −0,00004, réseau de neurones −0,0009, ensemble −0,0011, calibration isotonique et Platt légèrement pires. Les modèles complexes ne battent pas les modèles simples.
- **Information mutuelle** entre chaque variable et le résultat, une fois le niveau des cotes fixé : 0 dépendance retenue sur 168 tests (Benjamini-Hochberg).
- **D, E** : par conséquent aucun.

## 5. Résultats négatifs importants (ce qui ne marche pas)

| Piste | Résultat |
|---|---|
| Score précédent, série de victoires/défaites, cote précédente, forme sur 5 matchs, temps écoulé (toujours 2 min) | Corrélation avec la surprise comprise entre −0,012 et +0,010, aucune significative |
| Cycles : ACF, PACF, Ljung-Box, Fourier, runs test, blocs de 5 à 50, heures | 34 décalages significatifs sur 600 (30 attendus) ; aucun pic spectral ; rien |
| Arbitrage entre marchés | Coût minimal de couverture 1,055 : jamais de gain garanti |
| Cotes plafonnées à 100 (scores rares) | Probabilité réelle 0,31 % au lieu de 1 % : la maison surcote ces scores |
| Plus de 4 buts | 25 % de réussite au mieux ; ROI de −20 à −36 % |
| Value betting (modèles) | ROI négatif à tous les seuils ; l'ensemble à −2,2 % avec un intervalle de −28 % à +27 % |
| Stratégies de sélection (cote, probabilité, marché, série) | Meilleur ROI : « toujours nul » −1,9 % (intervalle −6,0 % à +2,8 %), donc sans conclusion ; aucun intervalle entièrement positif |
| Retrait de la marge | La méthode proportionnelle est la meilleure ; puissance (k = 1,06) et Shin font légèrement pire |
| Marchés : 1X2, plus/moins, BTTS, totaux, multi-buts, scores exacts | Tous calibrés ; ROI de −4,4 % à −15 % |

**Où se situent les 70 %** (précision stable sur les trois périodes, rendement toujours d'environ −5 %) :

| Pari | Réussite | Cote moyenne |
|---|---|---|
| Plus de 1,5 buts | 83,4 % | 1,15 |
| Double chance la plus probable (cotes reconstruites, non archivées) | 80,7 % | 1,18 |
| Favori 1X2 à 60 % et plus | 70,1 % (5 792 matchs) | 1,37 |
| Favori 1X2 à 65 % et plus | 73,6 % | 1,31 |
| Favori 1X2 à 70 % et plus | 77,2 % | 1,24 |

Miser 1 unité sur Plus de 1,5 buts ruine le capital dans 99 % des 600 trajectoires simulées sur 300 rounds : une grande précision ne protège pas d'une marge négative.

## 6. Limites

- **Trois jours de données** : pas de test hebdomadaire ni saisonnier à long terme ; les changements de version du jeu ne sont pas documentés et ne peuvent pas être détectés.
- **Un seul instantané de cotes** : pas d'analyse de mouvement.
- **Cotes de double chance, mi-temps, buts par équipe et Over 4,5 non archivées** : conclusions limitées aux marchés présents.
- **Puissance statistique** : avec 16 000 matchs, un effet inférieur à environ 1 point de pourcentage n'est pas détectable ; les paris à grosses cotes (scores exacts) ont des intervalles de confiance très larges.
- **Outils** : XGBoost, LightGBM, CatBoost et SHAP exact n'étaient pas utilisables ; le boosting d'arbres a été recodé (même famille). Pas de modèle bayésien complet (lissage vers la moyenne seulement).
- **Hasard des permutations** : les tests par permutation utilisent un tirage aléatoire non fixé ; les p varient légèrement d'une exécution à l'autre.
- **Taux de coûts** : aucune commission, aucune limite de mise modélisée ; les paris réels peuvent différer des cotes archivées (aucune différence constatée entre ouverture et dernière cote).

## 7. Reproductibilité

| Étude | Script | Rapport |
|---|---|---|
| Descriptive | `scripts/analyse-historique.ts` | `docs/ANALYSE-HISTORIQUE.md` |
| Hypothèses de profit (~2 000) | `scripts/study-full.ts` | `docs/AVANCEMENT.md` |
| Plus de 4 buts | `scripts/study-over4.ts` | `docs/AVANCEMENT.md` |
| Paris rentables (arbitrage, valeur, ~3 000 hypothèses) | `scripts/study-value.ts` | `docs/AVANCEMENT.md` |
| Structures (cycles, Markov, scores, marchés) | `scripts/study-structure.ts` | `docs/ANALYSE-STRUCTURES.md` |
| Cotes et biais du générateur | `scripts/study-odds.ts` | `docs/ANALYSE-COTES.md` |
| Relations, modèles, backtesting | `scripts/study-ml.ts` | `docs/ANALYSE-ML.md` |

Toutes les études se lancent à la demande depuis GitHub Actions (`study.yml`) et écrivent un rapport dans la table Neon `study_reports`. Le volume de données ne transite pas par le PC. Un bug du test d'information mutuelle (comparaison avec le signe de la surprise, qui créait de fausses dépendances) a été détecté et corrigé en cours de route (version conditionnelle aux cotes).

## 8. Surveillance recommandée

1. **Relancer `study-full`, `study-odds` et `study-ml` quand l'archive aura doublé** (environ une semaine de collecte supplémentaire), puis tous les mois. Cela permettra de détecter des effets plus petits qu'aujourd'hui.
2. **Suivre en temps réel l'anomalie B des favoris à 80 % et plus** (le test hors échantillon attend environ 500 nouveaux cas) ; ne la promouvoir en C qu'après correction du nombre de tests.
3. **Détection de dérive** : surveiller chaque semaine la marge 1X2, la répartition 1N2 et la calibration (le moindre changement de version du jeu apparaîtra comme une rupture).
4. **Règle de promotion** : un résultat ne passe de B à C qu'avec un gain hors échantillon de z > 3, puis de D à E que si l'intervalle de confiance du ROI est entièrement positif après marge.
5. **Ne rien intégrer à la plateforme comme « conseil de pari rentable »** tant qu'aucune découverte n'atteint E. La plateforme peut continuer à afficher les probabilités et les taux de réussite, avec la marge du jeu clairement rappelée.
