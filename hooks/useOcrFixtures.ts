"use client";

import { useState } from "react";
import { fileToBase64 } from "@/lib/utils";
import { useVflStore } from "@/store/useVflStore";
import type { OcrFixturesPayload } from "@/types";

export function useOcrFixtures() {
  const setFixtures = useVflStore((s) => s.setFixtures);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OcrFixturesPayload | null>(null);

  async function processImage(file: File) {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const imageBase64 = await fileToBase64(file);
      const mimeType = file.type;

      const res = await fetch("/api/ocr-fixtures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setResult(data.data);
      setFixtures(data.data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return { processImage, loading, error, result };
}
