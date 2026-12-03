"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { breathTechniques, type BreathTechnique } from "@/lib/content";
import { IconChevronLeft, IconPause, IconPlay, IconSparkle } from "../icons";

export function RespirarScreen({
  onCycleComplete,
}: {
  onCycleComplete: (cycles: number) => void;
}) {
  const [technique, setTechnique] = useState<BreathTechnique | null>(null);

  if (!technique) {
    return <TechniqueList onSelect={setTechnique} />;
  }

  return (
    <GuidedSession
      technique={technique}
      onBack={() => setTechnique(null)}
      onCycleComplete={onCycleComplete}
    />
  );
}

function TechniqueList({
  onSelect,
}: {
  onSelect: (t: BreathTechnique) => void;
}) {
  return (
    <div className="flex flex-col gap-6 px-6 pb-8 pt-10">
      <header>
        <p className="font-sans text-xs uppercase tracking-[0.22em] text-ink-soft">
          Respirar
        </p>
        <h1 className="mt-1 font-display text-[26px] text-ink">
          Técnicas guiadas
        </h1>
      </header>

      <div className="flex flex-col gap-3">
        {breathTechniques.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t)}
            className="rounded-[20px] border border-line bg-surface-alt px-5 py-4 text-left transition-colors active:bg-gold-soft/30"
          >
            <div className="flex items-baseline justify-between">
              <span className="font-display text-[18px] text-ink">
                {t.name}
              </span>
              <span className="font-sans text-[11px] text-ink-soft">
                {t.defaultCycles} ciclos
              </span>
            </div>
            <p className="mt-1 font-sans text-[13px] font-medium text-gold-deep">
              {t.subtitle}
            </p>
            <p className="mt-1.5 font-sans text-[13px] leading-relaxed text-ink-soft">
              {t.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function scaleFor(label: string, prev: number) {
  if (label.toLowerCase().startsWith("inhal")) return 1.3;
  if (label.toLowerCase().startsWith("exhal")) return 1;
  return prev;
}

function GuidedSession({
  technique,
  onBack,
  onCycleComplete,
}: {
  technique: BreathTechnique;
  onBack: () => void;
  onCycleComplete: (cycles: number) => void;
}) {
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(technique.phases[0].seconds);
  const [cycle, setCycle] = useState(1);
  const [done, setDone] = useState(false);
  const [scale, setScale] = useState(1);
  const reportedRef = useRef(false);

  const phase = technique.phases[phaseIdx];

  useEffect(() => {
    // Intentional: the breathing circle's target scale is driven by the
    // current phase ("Inhalá" grows it, "Exhalá" shrinks it, "Sostené"
    // holds whatever it last was) — there's no way to derive that from
    // props alone without remembering the previous target.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScale((prev) => scaleFor(phase.label, prev));
  }, [phase.label]);

  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s > 1) return s - 1;

        const isLastPhase = phaseIdx === technique.phases.length - 1;
        if (isLastPhase) {
          if (cycle >= technique.defaultCycles) {
            setDone(true);
            setRunning(false);
            return 0;
          }
          setCycle((c) => c + 1);
          setPhaseIdx(0);
          return technique.phases[0].seconds;
        }
        setPhaseIdx((p) => p + 1);
        return technique.phases[phaseIdx + 1].seconds;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, done, phaseIdx, cycle]);

  useEffect(() => {
    if (done && !reportedRef.current) {
      reportedRef.current = true;
      onCycleComplete(technique.defaultCycles);
    }
  }, [done, onCycleComplete, technique.defaultCycles]);

  function start() {
    setRunning(true);
  }
  function pause() {
    setRunning(false);
  }
  function restart() {
    setDone(false);
    setRunning(false);
    setPhaseIdx(0);
    setCycle(1);
    setSecondsLeft(technique.phases[0].seconds);
    setScale(1);
    reportedRef.current = false;
  }

  return (
    <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
      <button
        onClick={onBack}
        className="-ml-2 flex w-fit items-center gap-1 rounded-full px-2 py-1 font-sans text-[13px] text-ink-soft"
      >
        <IconChevronLeft className="h-4 w-4" />
        Técnicas
      </button>

      <h1 className="mt-3 font-display text-[24px] text-ink">
        {technique.name}
      </h1>
      <p className="font-sans text-[13px] text-gold-deep">
        {technique.subtitle}
      </p>

      <div className="relative mt-6 flex flex-1 flex-col items-center justify-center">
        <motion.div
          animate={{ scale }}
          transition={{
            duration: done ? 0.3 : phase.seconds,
            ease: "easeInOut",
          }}
          className="flex h-[200px] w-[200px] items-center justify-center rounded-full border border-gold-soft bg-gradient-to-b from-surface-alt to-gold-soft/40"
        >
          {done ? (
            <div className="flex flex-col items-center gap-2">
              <IconSparkle className="h-6 w-6 text-gold-deep" />
              <span className="font-display text-base text-ink">Listo</span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <span className="font-display text-lg text-ink">
                {phase.label}
              </span>
              <span className="mt-1 font-display text-4xl tabular-nums text-gold-deep">
                {secondsLeft}
              </span>
            </div>
          )}
        </motion.div>

        {!done && (
          <p className="mt-6 font-sans text-[12px] uppercase tracking-wide text-ink-soft">
            Ciclo {cycle} de {technique.defaultCycles}
          </p>
        )}
      </div>

      <div className="flex items-center justify-center pb-2">
        {done ? (
          <button
            onClick={restart}
            className="rounded-full bg-ink px-8 py-3.5 font-sans text-sm font-semibold text-surface"
          >
            Repetir
          </button>
        ) : (
          <button
            onClick={running ? pause : start}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-surface shadow-[0_10px_24px_-8px_rgba(176,141,79,0.65)]"
            aria-label={running ? "Pausar" : "Comenzar"}
          >
            {running ? (
              <IconPause className="h-6 w-6" />
            ) : (
              <IconPlay className="ml-0.5 h-6 w-6" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
