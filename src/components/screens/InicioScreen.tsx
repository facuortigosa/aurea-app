"use client";

import { useEffect, useState } from "react";
import { Logo } from "../Logo";
import { IconBreath, IconLeaf, IconTimerRing } from "../icons";
import type { TabId } from "../AureaApp";
import type { AureaStats } from "@/lib/useLocalStorage";

function computeGreeting() {
  const h = new Date().getHours();
  if (h < 6) return "Buenas noches";
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}

function useGreeting() {
  // Deferred to an effect: reading the clock during render would make this
  // page's prerender non-deterministic, so we start with a neutral label
  // and swap it in right after mount (imperceptible to the person).
  const [label, setLabel] = useState("Hola");
  useEffect(() => {
    // Intentional: reading the clock has to happen after mount so the
    // static prerender stays deterministic (see note above).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLabel(computeGreeting());
  }, []);
  return label;
}

const shortcuts: {
  id: TabId;
  title: string;
  copy: string;
  Icon: typeof IconTimerRing;
}[] = [
  {
    id: "respirar",
    title: "Respirar",
    copy: "3 versiones: para calmar la ansiedad, para dormir o para concentrarte.",
    Icon: IconBreath,
  },
  {
    id: "mantras",
    title: "Mantras",
    copy: "Abundancia, calma y sueño.",
    Icon: IconLeaf,
  },
  {
    id: "meditar",
    title: "Meditar",
    copy: "Encontra un espacio y elegí un tiempo.",
    Icon: IconTimerRing,
  },  
];

export function InicioScreen({
  stats,
  onNavigate,
}: {
  stats: AureaStats;
  onNavigate: (tab: TabId) => void;
}) {
  const hasActivity = stats.sessions > 0 || stats.breathCycles > 0;
  const greeting = useGreeting();

  return (
    <div className="flex flex-1 flex-col gap-8 px-6 pb-8 pt-10">
      <header className="flex items-center justify-between">
        <div>
          <p className="font-sans text-xs uppercase tracking-[0.22em] text-ink-soft">
            {greeting}
          </p>
          <h1 className="mt-1 font-display text-[28px] leading-tight text-ink">
            Un momento para vos
          </h1>
        </div>
        <Logo size={34} className="text-gold shrink-0" />
      </header>

      {hasActivity && (
        <div className="grid grid-cols-3 gap-2.5">
          <StatPill value={stats.sessions} label="sesiones" />
          <StatPill value={stats.minutes} label="minutos" />
          <StatPill value={stats.breathCycles} label="respiros" />
        </div>
      )}

      <section className="flex flex-col gap-3">
        {shortcuts.map(({ id, title, copy, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className="group flex items-center gap-4 rounded-[20px] border border-line bg-surface-alt px-5 py-4 text-left transition-colors active:bg-gold-soft/30"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-soft bg-surface text-gold-deep">
              <Icon className="h-5 w-5" strokeWidth={1.4} />
            </span>
            <span className="flex-1">
              <span className="block font-display text-[17px] text-ink">
                {title}
              </span>
              <span className="block font-sans text-[13px] text-ink-soft">
                {copy}
              </span>
            </span>
            <span className="font-sans text-gold-deep opacity-0 transition-opacity group-active:opacity-100">
              →
            </span>
          </button>
        ))}
      </section>

      <section className="mt-auto rounded-[20px] bg-ink px-6 py-5 text-surface">
        <p className="font-display text-[15px] leading-relaxed text-gold-soft">
          “La calma no es ausencia de tormenta, es la raíz firme dentro de
          ella.”
        </p>
      </section>
    </div>
  );
}

function StatPill({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-2xl border border-line bg-surface-alt py-3">
      <span className="font-display text-xl text-gold-deep">{value}</span>
      <span className="font-sans text-[10.5px] uppercase tracking-wide text-ink-soft">
        {label}
      </span>
    </div>
  );
}
