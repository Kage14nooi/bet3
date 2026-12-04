"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { Collapsible } from "@/components/ui/Collapsible";
import type { DrawLead, GapZone } from "@/lib/ml/drawLead";

// Noms simples pour chaque zone d'écart de cotes.
const ZONE_NAMES: Record<number, string> = {
  0: "Équipes pareilles",
  3: "Presque pareilles",
  6: "Un peu d'avance",
  10: "Avance claire",
  15: "Avance nette",
  25: "Gros favori",
  40: "Très gros favori",
};

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] leading-relaxed text-white/75">{children}</p>;
}
function B({ children }: { children: React.ReactNode }) {
  return <span className="font-semibold text-white">{children}</span>;
}
function Tip({ children, tone = "amber" }: { children: React.ReactNode; tone?: "amber" | "green" | "pink" }) {
  const cls =
    tone === "green"
      ? "border-accent-green/30 bg-accent-green/[0.07] text-accent-green/90"
      : tone === "pink"
        ? "border-accent-pink/30 bg-accent-pink/[0.07] text-accent-pink/90"
        : "border-accent-amber/30 bg-accent-amber/[0.07] text-accent-amber/90";
  return <p className={`rounded-xl border px-3 py-2 text-[12px] leading-relaxed ${cls}`}>{children}</p>;
}
function Item({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 text-lg leading-none">{icon}</span>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-white">{title}</p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-white/60">{children}</p>
      </div>
    </div>
  );
}

function verdict(z: GapZone): { text: string; cls: string } {
  if (z.stable) return { text: "Résultat stable", cls: "bg-accent-green/20 text-accent-green" };
  if (z.tight) return { text: "Match serré", cls: "bg-accent-amber/20 text-accent-amber" };
  return { text: "Mixte", cls: "bg-white/[0.08] text-white/55" };
}

function GapTable({ zones }: { zones: GapZone[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.1]">
      <div className="grid grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))] gap-x-2 bg-white/[0.07] px-3 py-2 text-[9px] font-semibold uppercase tracking-wide text-white/50 sm:text-[10px]">
        <span>Écart de cotes</span>
        <span className="text-center">Favori gagne</span>
        <span className="text-center">Nul</span>
        <span className="text-center">Outsider gagne</span>
        <span className="text-center">À 1 but ou moins</span>
      </div>
      {zones.map((z) => {
        const v = verdict(z);
        const favDiff = z.favWinPct - z.favExpectedPct;
        const drawDiff = z.drawPct - z.drawExpectedPct;
        const tone = (d: number) => (d >= 5 ? "text-accent-amber" : d <= -5 ? "text-accent-blue" : "text-white");
        return (
          <div key={z.label} className="border-t border-white/[0.07] px-3 py-2.5">
            <div className="grid grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))] items-center gap-x-2 text-center text-[12px]">
              <div className="text-left">
                <p className="text-[12px] font-semibold text-white">{ZONE_NAMES[z.minPts] ?? z.label}</p>
                <p className="text-[10px] text-white/40">
                  {z.label} · {z.n} matchs
                </p>
              </div>
              <div>
                <p className={`font-mono font-semibold ${tone(favDiff)}`}>{z.favWinPct.toFixed(0)}%</p>
                <p className="text-[9px] text-white/35">cotes {z.favExpectedPct.toFixed(0)}%</p>
              </div>
              <div>
                <p className={`font-mono font-semibold ${tone(drawDiff)}`}>{z.drawPct.toFixed(0)}%</p>
                <p className="text-[9px] text-white/35">cotes {z.drawExpectedPct.toFixed(0)}%</p>
              </div>
              <p className="font-mono font-semibold text-white">{z.underdogPct.toFixed(0)}%</p>
              <p className="font-mono font-semibold text-white">{z.tightPct.toFixed(0)}%</p>
            </div>
            <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold ${v.cls}`}>{v.text}</span>
          </div>
        );
      })}
    </div>
  );
}

export function HelpModule() {
  const [lead, setLead] = useState<DrawLead | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/ml", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => active && setLead(j?.latest?.result?.drawLead ?? null))
      .catch(() => {})
      .finally(() => active && setLoaded(true));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-3">
      <Card accent>
        <CardTitle className="text-gradient">L&apos;essentiel en 30 secondes</CardTitle>
        <ul className="space-y-2 text-[13px] leading-relaxed text-white/75">
          <li>
            🔮 <B>Prédire</B> et <B>PrédiML</B> donnent, pour chaque match, les chances (en %) que gagne l&apos;équipe 1, qu&apos;il y ait match nul (X)
            ou que gagne l&apos;équipe 2.
          </li>
          <li>
            ★ Un <B>pick sûr</B> est un match où les deux sont d&apos;accord et où le choix atteint 60 % de chances ou plus.
          </li>
          <li>
            📊 Sur nos tests : environ <B>6 matchs sur 10</B> bien prédits en général, et <B>7 sur 10</B> pour les picks sûrs.
          </li>
          <li>
            💰 Mais gagner souvent ne veut pas dire gagner de l&apos;argent : les cotes sont basses et le jeu garde une petite part (la « marge »).
          </li>
        </ul>
      </Card>

      <Collapsible title="Prédire" icon="🔮" accent="green" summary="Le bouton vert : les cotes + un petit calcul" defaultOpen>
        <div className="space-y-3">
          <P>
            <B>Ce que fait Prédire :</B> il regarde d&apos;abord les <B>cotes du jeu</B> (c&apos;est la meilleure information qu&apos;on ait), puis il y
            ajoute un petit calcul à partir des résultats de la saison : la force de chaque équipe et le nombre de buts qu&apos;elle marque.
          </P>
          <div className="space-y-2.5 rounded-xl bg-white/[0.04] p-3">
            <Item icon="1️⃣" title="Le gros chiffre (1, X ou 2) et son pourcentage">
              C&apos;est le résultat le plus probable pour ce match : 1 = l&apos;équipe de gauche gagne, X = match nul, 2 = l&apos;équipe de droite gagne. Le
              pourcentage dit à quel point c&apos;est probable. 72 % veut dire « environ 7 fois sur 10 ».
            </Item>
            <Item icon="🏷️" title="Le badge : ★ Sûr, Moyen ou Incertain">
              ★ Sûr = 60 % ou plus. Moyen = entre 45 et 60 %. Incertain = moins de 45 %. Plus le pourcentage est haut, plus le match est facile à lire.
            </Item>
            <Item icon="💶" title="La cote">
              C&apos;est ce que le jeu paie. Cote 1,40 : pour 1 000 Ar misés, vous récupérez 1 400 Ar si ça passe (soit 400 Ar de gain).
            </Item>
            <Item icon="🥅" title="Score probable et nombre de buts">
              Le score le plus fréquent pour ce genre de match, et le total de buts le plus probable (de 0 à 6). Ce sont des indications : le score exact
              est juste environ 1 fois sur 10, et le total de buts environ 1 fois sur 4.
            </Item>
            <Item icon="📋" title="« Détails du calcul »">
              Les barres comparent les chances annoncées par les cotes et celles de Prédire. La forme montre les 5 derniers matchs de chaque équipe (V = victoire,
              N = nul, D = défaite).
            </Item>
          </div>
          <Tip tone="green">
            Fiabilité mesurée : environ 57 à 61 % de bons résultats sur les 10 matchs d&apos;un round, soit autant que de choisir simplement l&apos;équipe favorite.
            Prédire ne bat pas les cotes : il les suit de près.
          </Tip>
        </div>
      </Collapsible>

      <Collapsible title="PrédiML" icon="🧠" accent="violet" summary="Le deuxième avis, appris sur des milliers de matchs">
        <div className="space-y-3">
          <P>
            <B>Ce que fait PrédiML :</B> c&apos;est un modèle qui <B>apprend tout seul</B> sur tous les matchs déjà enregistrés (leurs cotes et leurs
            résultats). Toutes les 2 heures, il se remet à jour avec les nouveaux matchs. Ensuite, il donne lui aussi les chances de 1, X et 2.
          </P>
          <div className="space-y-2.5 rounded-xl bg-white/[0.04] p-3">
            <Item icon="🎯" title="Les trois pourcentages (1 · X · 2)">
              Les chances de chaque résultat selon PrédiML. Le gros carré violet montre le résultat qu&apos;il juge le plus probable.
            </Item>
            <Item icon="🤝" title="« Même choix » ou « diffère du marché »">
              Le marché, ce sont les cotes du jeu. « Même choix » : PrédiML et les cotes pensent la même chose. « Diffère du marché » : ils ne sont pas
              d&apos;accord, soyez prudent.
            </Item>
            <Item icon="⚠️" title="« Modèle non validé »">
              Le modèle n&apos;a pas encore prouvé qu&apos;il fait mieux que les cotes. Il n&apos;est donc pas plus fiable qu&apos;elles : il sert de second
              avis pour confirmer ou freiner un choix.
            </Item>
          </div>
          <Tip>
            En pratique, PrédiML suit presque toujours les cotes, donc il donne souvent le même résultat que Prédire. Quand les deux sont d&apos;accord
            et que le choix dépasse 60 %, le match devient un <B>pick sûr</B>.
          </Tip>
        </div>
      </Collapsible>

      <Collapsible title="Picks sûrs et Pick du round" icon="★" accent="amber" summary="Les matchs les plus faciles à lire">
        <div className="space-y-3">
          <Item icon="★" title="Pick sûr">
            Un match où PrédiML, Prédire et les cotes choisissent le même résultat, avec 60 % de chances ou plus. Il y en a en général 3 ou 4 par round,
            parfois aucun.
          </Item>
          <Item icon="⭐" title="Pick du round">
            Le pick sûr le plus probable du round. C&apos;est le choix avec le moins de risque.
          </Item>
          <Item icon="🔷" title="Très sûr">
            Un pick sûr à 65 % ou plus.
          </Item>
          <Tip tone="green">Mesuré sur nos tests : environ 7 picks sûrs sur 10 sont gagnés.</Tip>
          <Tip tone="pink">
            Attention : ces matchs ont une cote basse (environ 1,3 à 1,4). Il faudrait gagner environ 73 % des paris pour ne pas perdre d&apos;argent,
            et on en gagne environ 71 %. Gagner souvent ne suffit pas : en moyenne, on perd un tout petit peu à chaque pari.
          </Tip>
        </div>
      </Collapsible>

      <Collapsible title="Écart de cotes : le tableau" icon="↔" accent="blue" summary="Quand le résultat est stable, et quand le match se joue à un but" defaultOpen>
        <div className="space-y-3">
          <P>
            <B>L&apos;écart de cotes</B> mesure à quel point les deux équipes sont proches pour le jeu. 0 point : deux équipes pareilles. 50 points : une équipe
            bien plus forte que l&apos;autre. Le tableau montre ce qui s&apos;est vraiment passé dans le passé, selon cet écart.
          </P>
          {lead?.zones?.length ? (
            <GapTable zones={lead.zones} />
          ) : (
            <p className="rounded-xl bg-white/[0.04] px-3 py-4 text-center text-xs text-white/50">
              {loaded ? "Le tableau apparaît dès que l'étude automatique a tourné (toutes les 2 heures)." : "Chargement du tableau…"}
            </p>
          )}
          <div className="space-y-2 rounded-xl bg-white/[0.04] p-3 text-[12px] leading-relaxed text-white/65">
            <p>
              <B>Favori gagne</B> : le nombre de fois où l&apos;équipe avec la plus petite cote a gagné. Sous chaque chiffre, « cotes X % » : ce que les cotes
              annonçaient.
            </p>
            <p>
              <B>Nul</B> : le nombre de matchs nuls. <B>Outsider gagne</B> : l&apos;équipe la moins favorite a gagné.
            </p>
            <p>
              <B>À 1 but ou moins</B> : les matchs qui finissent par un match nul ou une victoire d&apos;un seul but. Plus ce chiffre est haut, plus le match
              est serré.
            </p>
            <p>
              Les chiffres <span className="font-semibold text-accent-amber">orange</span> : cela arrive plus souvent que les cotes ne le disaient. Les
              chiffres <span className="font-semibold text-accent-blue">bleus</span> : moins souvent.
            </p>
          </div>
          <Tip tone="green">
            <B>Résultat stable</B> (très gros favori) : le favori gagne environ 7 fois sur 10, comme les cotes l&apos;annoncent. On peut se fier aux
            cotes.
          </Tip>
          <Tip>
            <B>Match serré</B> : quand les équipes sont proches, 6 à 7 matchs sur 10 se jouent à un but ou moins, et le match nul sort plus souvent que prévu.
            Le favori y est moins sûr qu&apos;il n&apos;en a l&apos;air.
          </Tip>
          <P>
            Cette information apparaît aussi dans <B>chaque bloc de match</B>, sous les cotes, avec le nom de la zone et les étiquettes « Résultat stable » ou
            « Match serré ».
          </P>
        </div>
      </Collapsible>

      <Collapsible title="Schémas, alertes et opportunités" icon="🚨" accent="pink" summary="Les petites pastilles colorées sous chaque match">
        <div className="space-y-3">
          <P>
            Le système cherche, tout seul, des situations qui se répètent (par exemple « deux équipes au même niveau, le nul sort plus souvent »). Quand un
            match correspond à l&apos;une d&apos;elles, une pastille apparaît.
          </P>
          <div className="space-y-2.5 rounded-xl bg-white/[0.04] p-3">
            <Item icon="🚨" title="Opportunité">
              Une situation confirmée sur des matchs récents et qui aurait rapporté de l&apos;argent. Pour l&apos;instant, il n&apos;y en a aucune.
            </Item>
            <Item icon="✅" title="Constat solide">
              Un fait bien établi (par exemple « Everton marque peu de buts »), mais sur lequel on ne peut pas miser directement.
            </Item>
            <Item icon="👀" title="À surveiller">
              Un écart net mais pas encore prouvé. Ce n&apos;est pas une consigne de jeu : il faut encore plus de matchs pour savoir si c&apos;est réel.
            </Item>
            <Item icon="▲ ▼" title="Plus souvent / moins souvent que prévu">
              ▲ : cela arrive plus souvent que ce que disent les cotes. ▼ : moins souvent. Exemple « 35% vs 26% » : 35 % observé contre 26 % annoncé.
            </Item>
          </div>
          <Tip>
            Parmi tant de situations testées, certaines paraissent gagnantes par pur hasard. C&apos;est pour cela qu&apos;une pastille 👀 n&apos;est jamais une
            promesse.
          </Tip>
        </div>
      </Collapsible>

      <Collapsible title="Les pages de l'application" icon="🗂️" accent="blue" summary="À quoi sert chaque page">
        <div className="space-y-3">
          <Item icon="🔮" title="Prédictions (accueil)">
            Les prochains matchs avec leurs cotes, le bouton Actualiser, les picks sûrs, puis la liste des 10 matchs avec Prédire et PrédiML. Le round est
            mis à jour tout seul, et le bouton « Actualiser » force la mise à jour tout de suite.
          </Item>
          <Item icon="⚽" title="Résultats">
            Les scores de chaque journée, avec le score à la mi-temps (MT) et la minute de chaque but. Le jeu publie un round une fois terminé, environ une
            minute et demie après le départ : pendant le match, la page affiche « – : – » et un compte à rebours.
          </Item>
          <Item icon="🏆" title="Classement">
            Le classement officiel de la saison : points, place, et les 5 derniers résultats (vert = victoire, gris = nul, rouge = défaite, le plus récent à
            gauche). Mis à jour toutes les 10 secondes.
          </Item>
          <Item icon="🧠" title="Machine learning">
            Le tableau de bord du modèle appris : ce qu&apos;il a appris, s&apos;il bat les cotes, les alertes, le suivi réel, la phase du jeu, le classement et les
            pistes en cours.
          </Item>
          <Item icon="🎯" title="Prédictions ML (bouton violet sur la page Machine learning)">
            Les prédictions de PrédiML pour le round qui arrive, avec, sur chaque match, les schémas et opportunités qu&apos;il suit.
          </Item>
        </div>
      </Collapsible>

      <Collapsible title="La page Machine learning, section par section" icon="🧠" accent="violet" summary="Ce que veut dire chaque carte">
        <div className="space-y-3">
          <Item icon="⚖️" title="Verdict">
            Dit si le modèle appris est meilleur que les cotes. Aujourd&apos;hui : non, il fait à peu près pareil. Les cotes restent la meilleure information.
          </Item>
          <Item icon="🚨" title="Alertes & opportunités">
            Les situations repérées (voir plus haut). Vide = rien d&apos;exploitable pour l&apos;instant.
          </Item>
          <Item icon="🎯" title="Piste : jeu égal → nul">
            Quand deux équipes sont au même niveau, le nul sort plus souvent que prévu. La barre montre combien de matchs il faut encore pour être sûr que
            c&apos;est réel. Tant que ce n&apos;est pas « confirmée », ne rien miser dessus.
          </Item>
          <Item icon="🌡️" title="Phase du jeu">
            Dit si, ces 5 derniers rounds, les favoris perdent plus que d&apos;habitude (jeu « instable ») et si le nombre de buts explose ou baisse. C&apos;est
            une photo du moment, pas une prédiction.
          </Item>
          <Item icon="📈" title="Suivi réel">
            Ce qui se serait passé si on avait suivi les prédictions avant chaque match : pourcentage de bons résultats, picks sûrs, pick du round, et le gain ou
            la perte en moyenne.
          </Item>
          <Item icon="🏆" title="Classement et équipes à 5 buts">
            Le classement de la saison, et les équipes dont les matchs font souvent 5 buts ou plus.
          </Item>
          <Item icon="🧪" title="Quelles variables servent ?">
            Montre quelles informations aident vraiment le modèle. Résultat : ajouter des informations n&apos;améliore presque rien par rapport aux cotes seules.
          </Item>
          <Item icon="🔎" title="Chasse aux schémas">
            La liste de tout ce que le système a testé (équipes, heures, séries…) et ce qu&apos;il en reste après vérification.
          </Item>
        </div>
      </Collapsible>

      <Collapsible title="Peut-on gagner de l'argent ?" icon="💰" accent="pink" summary="La réponse honnête">
        <div className="space-y-3">
          <P>
            Ces outils aident à <B>mieux lire</B> les matchs et à éviter les mauvais choix. Ils ne garantissent aucun gain.
          </P>
          <ul className="list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-white/70">
            <li>Le jeu garde une petite part sur chaque pari (la marge, environ 6 %). C&apos;est elle qui fait que, sur la durée, on perd un peu.</li>
            <li>Un pick sûr gagne environ 7 fois sur 10, mais paie peu. Une seule défaite efface les gains de 3 victoires.</li>
            <li>Jouer plusieurs matchs en combiné fait baisser les chances de gagner et augmente la perte moyenne.</li>
            <li>Les bonnes séries sont normales (ça arrive avec le hasard) : elles ne prouvent pas que la méthode gagne.</li>
          </ul>
          <Tip tone="pink">
            Si vous jouez : mise minimale, un seul pari à la fois, un budget fixé à l&apos;avance, et arrêt dès qu&apos;il est atteint. Ne jouez jamais pour vous
            refaire.
          </Tip>
        </div>
      </Collapsible>

      <Collapsible title="Petit lexique" icon="📖" accent="green" summary="Les mots utilisés, en simple">
        <dl className="space-y-2.5 text-[13px]">
          {[
            ["Round / journée", "Une série de 10 matchs joués en même temps, toutes les 2 minutes."],
            ["Cote", "Ce que le jeu paie. Plus elle est basse, plus le jeu pense que l'équipe va gagner."],
            ["Favori / outsider", "Le favori est l'équipe avec la plus petite cote. L'outsider est l'autre."],
            ["1 · X · 2", "1 = l'équipe à domicile gagne, X = match nul, 2 = l'équipe à l'extérieur gagne."],
            ["Probabilité (%)", "Les chances qu'une chose arrive. 70 % : environ 7 fois sur 10."],
            ["Marge", "La petite part que le jeu garde sur chaque pari. Elle rend le gain moyen légèrement négatif."],
            ["MT", "Le score à la mi-temps."],
            ["Marché", "Les cotes du jeu, vues comme une prédiction."],
          ].map(([term, def]) => (
            <div key={term}>
              <dt className="font-semibold text-white">{term}</dt>
              <dd className="text-white/60">{def}</dd>
            </div>
          ))}
        </dl>
      </Collapsible>
    </div>
  );
}
