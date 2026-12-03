"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BottomNav } from "./BottomNav";
import { InicioScreen } from "./screens/InicioScreen";
import { MeditarScreen } from "./screens/MeditarScreen";
import { RespirarScreen } from "./screens/RespirarScreen";
import { MantrasScreen } from "./screens/MantrasScreen";
import { defaultStats, useLocalStorage, type AureaStats } from "@/lib/useLocalStorage";

export type TabId = "inicio" | "meditar" | "respirar" | "mantras";

export function AureaApp() {
  const [tab, setTab] = useState<TabId>("inicio");
  const [stats, setStats] = useLocalStorage<AureaStats>("aurea:stats", defaultStats);

  return (
    <div className="flex min-h-dvh w-full justify-center bg-[radial-gradient(circle_at_50%_0%,#efe8d6_0%,#f6f3ec_55%,#f6f3ec_100%)] sm:items-center sm:p-6">
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-surface sm:h-[840px] sm:max-h-[92vh] sm:w-[408px] sm:rounded-[2.75rem] sm:border sm:border-line sm:shadow-[0_30px_70px_-25px_rgba(60,48,20,0.35)]">
        {/* subtle device notch, desktop-only, purely decorative */}
        <div className="pointer-events-none absolute left-1/2 top-0 z-20 hidden h-5 w-32 -translate-x-1/2 rounded-b-2xl bg-ink/90 sm:block" />

        <div className="no-scrollbar relative flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex h-full flex-col"
            >
              {tab === "inicio" && (
                <InicioScreen stats={stats} onNavigate={setTab} />
              )}
              {tab === "meditar" && (
                <MeditarScreen
                  onComplete={(minutes) =>
                    setStats((s) => ({
                      ...s,
                      sessions: s.sessions + 1,
                      minutes: s.minutes + minutes,
                    }))
                  }
                />
              )}
              {tab === "respirar" && (
                <RespirarScreen
                  onCycleComplete={(cycles) =>
                    setStats((s) => ({
                      ...s,
                      breathCycles: s.breathCycles + cycles,
                    }))
                  }
                />
              )}
              {tab === "mantras" && (
                <MantrasScreen
                  favorites={stats.favoriteMantras}
                  onToggleFavorite={(id) =>
                    setStats((s) => ({
                      ...s,
                      favoriteMantras: s.favoriteMantras.includes(id)
                        ? s.favoriteMantras.filter((f) => f !== id)
                        : [...s.favoriteMantras, id],
                    }))
                  }
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <BottomNav active={tab} onChange={setTab} />
      </div>
    </div>
  );
}
