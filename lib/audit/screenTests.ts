// Transforme les resultats du criblage en 3 etapes en tests d'audit.
import { mkTest, type Ctx } from "./context";
import { outLabel, type ScreenItem } from "./screen";
import type { AuditTest, ModuleKey } from "./types";

const FAMILY_TITLE: Record<ScreenItem["family"], string> = {
  team: "équipe", round: "numéro de journée", hour: "heure (UTC)", prev: "résultat précédent de l'équipe", prevtot: "total de buts du match précédent",
};

export function screenTests(items: ScreenItem[], module: ModuleKey, ctx: Ctx, families: ScreenItem["family"][]): AuditTest[] {
  return items.filter((x) => families.includes(x.family)).map((x) => {
    const t = mkTest({
      id: `screen:${x.family}:${x.group}:${x.outcome}`, module, family: `criblage-${x.family}`, ctx, n: x.n,
      title: `${FAMILY_TITLE[x.family]} · ${x.label} · ${outLabel(x.outcome)}`,
      hypothesis: `Pour le groupe « ${x.label} » (critère : ${FAMILY_TITLE[x.family]}), la fréquence de « ${outLabel(x.outcome)} » est celle annoncée par les cotes.`,
      statLabel: "z (observé − attendu)", statistic: x.z, p: x.p,
      params: "écart aux probabilités des cotes · exploration 60 % → validation 20 % → confirmation 20 % (détection : Benjamini-Hochberg q = 0,10 ; validation et confirmation : p < 0,05 dans le même sens)",
      limits: "Chaque groupe est testé pour 3 issues ; la correction porte sur la famille entière. Le résultat précédent est celui de l'historique réel (aucune fuite du futur).",
    });
    t.stages = x.stages;
    t.classification = x.status === "confirmee" ? "anomalie_confirmee" : x.status === "aucune" ? "aucune" : "anomalie_detectee";
    return t;
  });
}
