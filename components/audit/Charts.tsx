"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import type { ChartSeries } from "@/lib/audit/types";

const COLORS = ["#34d399", "#60a5fa", "#fbbf24", "#f472b6", "#a78bfa"];
const axis = { stroke: "rgba(255,255,255,0.35)", fontSize: 10 };
const tip = { contentStyle: { background: "#0a0d1f", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 12, fontSize: 11 }, labelStyle: { color: "#fff" } };

/** Graphique générique de l'audit (barres, courbes ou nuage de points) alimenté par un ChartSeries. */
export function AuditChart({ chart }: { chart: ChartSeries }) {
  const xKey = chart.kind === "scatter" ? "x" : Object.keys(chart.data[0] ?? {}).find((k) => !chart.keys.includes(k)) ?? "";
  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
      <p className="mb-2 text-[12px] font-semibold text-white">{chart.title}</p>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chart.kind === "bar" ? (
            <BarChart data={chart.data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey={xKey} {...axis} />
              <YAxis {...axis} />
              <Tooltip {...tip} />
              {chart.keys.length > 1 && <Legend wrapperStyle={{ fontSize: 10 }} />}
              {chart.keys.map((k, i) => <Bar key={k} dataKey={k} fill={COLORS[i % COLORS.length]} radius={[3, 3, 0, 0]} />)}
            </BarChart>
          ) : chart.kind === "line" ? (
            <LineChart data={chart.data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey={xKey} {...axis} />
              <YAxis {...axis} />
              <Tooltip {...tip} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              {chart.id === "breaks-cusum" && [<ReferenceLine key="a" y={1.36} stroke="#f472b6" strokeDasharray="4 4" />, <ReferenceLine key="b" y={-1.36} stroke="#f472b6" strokeDasharray="4 4" />]}
              {chart.id === "odds-ecart-saison" && [<ReferenceLine key="a" y={2} stroke="#f472b6" strokeDasharray="4 4" />, <ReferenceLine key="b" y={-2} stroke="#f472b6" strokeDasharray="4 4" />]}
              {chart.keys.map((k, i) => <Line key={k} type="monotone" dataKey={k} stroke={COLORS[i % COLORS.length]} dot={false} strokeWidth={1.6} connectNulls />)}
            </LineChart>
          ) : (
            <ScatterChart margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis type="number" dataKey="x" domain={[0, 1]} {...axis} />
              <YAxis type="number" domain={[0, 1]} {...axis} />
              <Tooltip {...tip} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke="rgba(255,255,255,0.4)" strokeDasharray="4 4" />
              {chart.keys.map((k, i) => <Scatter key={k} name={k.slice(1)} data={chart.data.filter((d) => d[k] !== undefined).map((d) => ({ x: d.x, y: d[k] }))} fill={COLORS[i % COLORS.length]} />)}
            </ScatterChart>
          )}
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[10px] text-white/40">
        {chart.xLabel ? `Axe horizontal : ${chart.xLabel}. ` : ""}{chart.yLabel ? `Axe vertical : ${chart.yLabel}. ` : ""}{chart.note ?? ""}
      </p>
    </div>
  );
}
