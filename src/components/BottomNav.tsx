"use client";

import { IconBreath, IconHome, IconLeaf, IconTimerRing } from "./icons";
import type { TabId } from "./AureaApp";

const items: { id: TabId; label: string; Icon: typeof IconHome }[] = [
  { id: "inicio", label: "Inicio", Icon: IconHome },
  { id: "respirar", label: "Respirar", Icon: IconBreath },
  { id: "mantras", label: "Mantras", Icon: IconLeaf },
  { id: "meditar", label: "Meditar", Icon: IconTimerRing },  
];

export function BottomNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
}) {
  return (
    <nav className="relative flex items-stretch justify-between border-t border-line bg-surface/95 px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-sm">
      {items.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className="relative flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-1.5 transition-colors"
            aria-label={label}
            aria-current={isActive}
          >
            <Icon
              className={`h-5 w-5 transition-colors ${
                isActive ? "text-gold-deep" : "text-ink-soft"
              }`}
              strokeWidth={isActive ? 1.8 : 1.5}
            />
            <span
              className={`font-sans text-[10.5px] tracking-wide transition-colors ${
                isActive ? "text-gold-deep font-semibold" : "text-ink-soft"
              }`}
            >
              {label}
            </span>
            {isActive && (
              <span className="absolute -top-2 h-1 w-1 rounded-full bg-gold-deep" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
