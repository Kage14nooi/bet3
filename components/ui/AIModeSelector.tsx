"use client";

import { AI_MODES, AIMode } from "@/types/aiMode";

interface AIModeSelectorProps {
  value: AIMode;
  onChange: (mode: AIMode) => void;
  disabled?: boolean;
}

export function AIModeSelector({
  value,
  onChange,
  disabled = false,
}: AIModeSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-white/50 font-medium uppercase tracking-widest mb-1">
        Moteur d&apos;analyse IA
      </p>
      <div className="grid grid-cols-2 gap-2">
        {AI_MODES.map((mode) => {
          const isSelected = value === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => !disabled && onChange(mode.id)}
              disabled={disabled}
              className={[
                "relative flex flex-col items-start gap-1 rounded-xl border px-3 py-3 text-left transition-all duration-200",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue",
                isSelected
                  ? "border-accent-blue bg-accent-blue/10 text-white shadow-sm shadow-accent-blue/20"
                  : "border-white/10 bg-white/5 text-white/60 hover:border-white/20 hover:text-white/80",
                disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
              ].join(" ")}
            >
              {/* Badge optionnel */}
              {mode.badge && (
                <span className="absolute top-2 right-2 text-[9px] font-bold uppercase tracking-wider bg-accent-green/20 text-accent-green px-1.5 py-0.5 rounded-full">
                  {mode.badge}
                </span>
              )}

              {/* Icône + label */}
              <div className="flex items-center gap-1.5">
                <span className="text-lg leading-none">{mode.emoji}</span>
                <span
                  className={[
                    "text-sm font-semibold",
                    isSelected ? "text-white" : "text-white/70",
                  ].join(" ")}
                >
                  {mode.label}
                </span>
              </div>

              {/* Description */}
              <p className="text-[11px] leading-snug text-white/40 mt-0.5">
                {mode.description}
              </p>

              {/* Indicateur sélectionné */}
              {isSelected && (
                <span className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-accent-blue" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
