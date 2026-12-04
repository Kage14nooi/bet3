import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function formatPct(n: number): string {
  return `${Math.round(n)}%`;
}

export function confidenceColor(c: "low" | "medium" | "high"): string {
  return { low: "text-accent-red", medium: "text-accent-yellow", high: "text-accent-green" }[c];
}

export function confidenceLabel(c: "low" | "medium" | "high"): string {
  return { low: "Faible", medium: "Moyen", high: "Élevé" }[c];
}

export function winnerLabel(
  w: "home" | "draw" | "away",
  home: string,
  away: string
): string {
  if (w === "home") return home;
  if (w === "away") return away;
  return "Nul";
}
