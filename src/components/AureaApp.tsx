"use client";

import React, { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { BottomNav } from "./BottomNav";
import { InicioScreen } from "./screens/InicioScreen";
import { MeditarScreen } from "./screens/MeditarScreen";
import { RespirarScreen } from "./screens/RespirarScreen";
import { MantrasScreen } from "./screens/MantrasScreen";
import { defaultStats, useLocalStorage, type AureaStats } from "@/lib/useLocalStorage";

export type TabId = "inicio" | "meditar" | "respirar" | "mantras";

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: "inicio", label: "Inicio" },
  { id: "meditar", label: "Meditar" },
  { id: "respirar", label: "Respirar" },
  { id: "mantras", label: "Mantras" },
];

class ScreenErrorBoundary extends React.Component<
  { children: React.ReactNode; resetKey: string },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode; resetKey: string }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || "Error inesperado" };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: "" });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[50dvh] flex-col items-center justify-center rounded-2xl border border-line bg-surface p-6 text-center">
          <p className="text-sm font-medium text-ink">No se pudo cargar esta vista</p>
          <p className="mt-1 max-w-sm text-xs text-ink/60">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: "" })}
            className="mt-4 rounded-xl bg-ink px-4 py-2 text-xs font-medium text-surface"
          >
            Reintentar
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function AureaApp() {
  const [tab, setTab] = useState<TabId>("inicio");
  const [stats, setStats] = useLocalStorage<AureaStats>("aurea:stats", defaultStats);

  // Fallback defensivo por si localStorage devuelve datos viejos o incompletos
  const safeStats: AureaStats = {
    sessions: stats?.sessions ?? 0,
    minutes: stats?.minutes ?? 0,
    breathCycles: stats?.breathCycles ?? 0,
    favoriteMantras: Array.isArray(stats?.favoriteMantras) ? stats.favoriteMantras : [],
    lastVisit: null
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh w-full min-w-0 flex-col overflow-x-clip bg-[radial-gradient(circle_at_50%_0%,#efe8d6_0%,#f6f3ec_55%,#f6f3ec_100%)] text-ink lg:flex-row">
        {/* Sidebar Desktop */}
        <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-line/70 bg-surface/75 px-4 py-6 backdrop-blur-sm lg:flex xl:w-64 xl:px-5 xl:py-8">
          <div className="space-y-7">
            <div className="px-2">
              <p className="text-[11px] font-medium uppercase tracking-widest text-ink/50">
                Espacio personal
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight">Áurea</h1>
            </div>

            <nav aria-label="Navegación principal" className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? "bg-ink text-surface shadow-xs"
                        : "text-ink/75 hover:bg-ink/5 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="rounded-2xl border border-line/70 bg-surface p-3.5 text-xs text-ink/70">
            <p className="font-medium text-ink">Tu ritmo hoy</p>
            <p className="mt-1">
              {safeStats.sessions} sesiones · {safeStats.minutes} min
            </p>
          </div>
        </aside>

        {/* Contenedor principal */}
        <main className="relative flex min-h-dvh min-w-0 flex-1 flex-col">
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3.5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] pt-4 min-[380px]:px-5 sm:px-8 sm:pt-8 lg:pb-10">
            <ScreenErrorBoundary resetKey={tab}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="flex min-w-0 flex-1 flex-col"
                >
                  {tab === "inicio" && (
                    <InicioScreen stats={safeStats} onNavigate={setTab} />
                  )}
                  {tab === "meditar" && (
                    <MeditarScreen
                      onComplete={(minutes) =>
                        setStats((s) => ({
                          ...safeStats,
                          ...s,
                          sessions: (s?.sessions ?? 0) + 1,
                          minutes: (s?.minutes ?? 0) + minutes,
                        }))
                      }
                    />
                  )}
                  {tab === "respirar" && (
                    <RespirarScreen
                      onCycleComplete={(cycles) =>
                        setStats((s) => ({
                          ...safeStats,
                          ...s,
                          breathCycles: (s?.breathCycles ?? 0) + cycles,
                        }))
                      }
                    />
                  )}
                  {tab === "mantras" && (
                    <MantrasScreen
                      favorites={safeStats.favoriteMantras}
                      onToggleFavorite={(id) =>
                        setStats((s) => {
                          const current = Array.isArray(s?.favoriteMantras)
                            ? s.favoriteMantras
                            : [];
                          return {
                            ...safeStats,
                            ...s,
                            favoriteMantras: current.includes(id)
                              ? current.filter((f) => f !== id)
                              : [...current, id],
                          };
                        })
                      }
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </ScreenErrorBoundary>
          </div>

          {/* BottomNav fijo en móvil y tablet, con safe-area para pantallas chicas */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
            <div className="mx-auto max-w-lg">
              <BottomNav active={tab} onChange={setTab} />
            </div>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}