"use client";

import { useOcrFixtures } from "@/hooks/useOcrFixtures";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { Card, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function UploadFixturesModule() {
  const { processImage, loading, error, result } = useOcrFixtures();

  return (
    <div className="flex flex-col gap-4 animate-fade-up">
      <Card>
        <CardTitle>🗓️ Matchs à Venir</CardTitle>
        <p className="text-xs text-white/40 mb-4">
          Prends en photo la prochaine journée. L&apos;IA extrait les équipes sans score.
        </p>
        <ImageUploader
          onFile={processImage}
          loading={loading}
          label="Photo des prochains matchs"
          sublabel="Journée à prédire"
        />
      </Card>

      {error && <StatusBadge status="error" message={error} />}

      {result && (
        <>
          <StatusBadge
            status="success"
            message={`Journée ${result.day} — ${result.fixtures.length} matchs détectés`}
          />
          <Card>
            <CardTitle>Journée {result.day}</CardTitle>
            <div className="flex flex-col gap-0">
              {result.fixtures.map((f, i) => (
                <div key={i} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                  <span className="text-white text-sm font-medium truncate flex-1">{f.home}</span>
                  <span className="text-white/30 text-xs px-3 shrink-0">VS</span>
                  <span className="text-white text-sm font-medium truncate flex-1 text-right">{f.away}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
