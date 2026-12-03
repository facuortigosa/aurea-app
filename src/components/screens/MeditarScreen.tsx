"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { meditationDurations, guidedAudio } from "@/lib/content";
import { IconPause, IconPlay, IconReset, IconSparkle } from "../icons";

const RADIUS = 108;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type Phase = "setup" | "running" | "paused" | "done";

export function MeditarScreen({
  onComplete,
}: {
  onComplete: (minutes: number) => void;
}) {
  const [duration, setDuration] = useState(10);
  const [remaining, setRemaining] = useState(duration * 60);
  const [phase, setPhase] = useState<Phase>("setup");
  const total = duration * 60;
  const [mode, setMode] = useState<"timer" | "audio">("timer");
  const [audioTime, setAudioTime] = useState(0);
  const [audioTotal, setAudioTotal] = useState(guidedAudio.seconds);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const displayRemaining =
    mode === "audio"
      ? Math.max(0, Math.ceil(audioTotal - audioTime))
      : remaining;
  const displayTotal = mode === "audio" ? audioTotal : total;
  const progress = 1 - displayRemaining / displayTotal;

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase !== "running") return;
    tickRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(tickRef.current!);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === "running" && remaining === 0) {
      // Intentional: reacting to the countdown reaching zero to flip the
      // session into its "done" state and report it upward.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase("done");
      onComplete(duration);
    }
  }, [remaining, phase, duration, onComplete]);

  function selectDuration(mins: number) {
    if (phase === "running") return;
    setDuration(mins);
    setRemaining(mins * 60);
    setPhase("setup");
  }

  function toggle() {
    if (mode === "audio") {
      const el = audioRef.current;
      if (!el) return;
      if (phase === "running") {
        el.pause();
        setPhase("paused");
      } else {
        el.play();
        setPhase("running");
      }
      return;
    }
    if (phase === "setup" || phase === "paused") setPhase("running");
    else if (phase === "running") setPhase("paused");
  }

  function reset() {
    if (mode === "audio") {
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      setAudioTime(0);
      setPhase("setup");
      return;
    }
    setPhase("setup");
    setRemaining(duration * 60);
  }

  const mm = String(Math.floor(displayRemaining / 60)).padStart(2, "0");
  const ss = String(displayRemaining % 60).padStart(2, "0");

  return (
    <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
      <header>
        <p className="font-sans text-xs uppercase tracking-[0.22em] text-ink-soft">
          Meditar
        </p>
        <h1 className="mt-1 font-display text-[26px] text-ink">
          Escucha la meditación guiada o usa el temporizador para meditar en silencio.
        </h1>
      </header>

      <audio
        ref={audioRef}
        src={guidedAudio.src}
        onLoadedMetadata={(e) => setAudioTotal(e.currentTarget.duration)}
        onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setPhase("done");
          onComplete(Math.round(audioTotal / 60));
        }}
        className="hidden"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {meditationDurations.map((d) => (
          <button
            key={d}
            onClick={() => {
              setMode("timer");
              selectDuration(d);
            }}
            disabled={phase === "running"}
            className={`rounded-full border px-4 py-1.5 font-sans text-[13px] transition-colors ${
              mode === "timer" && duration === d
                ? "border-gold-deep bg-gold text-surface"
                : "border-line bg-surface-alt text-ink-soft"
            } disabled:opacity-50`}
          >
            {d} min
          </button>
        ))}

        <button
          onClick={() => {
            setMode("audio");
            setPhase("setup");
          }}
          disabled={phase === "running"}
          className={`rounded-full border px-4 py-1.5 font-sans text-[13px] transition-colors ${
            mode === "audio"
              ? "border-gold-deep bg-gold text-surface"
              : "border-line bg-surface-alt text-ink-soft"
          } disabled:opacity-50`}
        >
          Guiada
        </button>
      </div>

      <div className="relative mt-10 flex flex-1 flex-col items-center justify-center">
        <motion.div
          animate={
            phase === "running" ? { scale: [1, 1.035, 1] } : { scale: 1 }
          }
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          className="relative flex h-[260px] w-[260px] items-center justify-center"
        >
          <svg
            viewBox="0 0 240 240"
            className="absolute inset-0 h-full w-full -rotate-90"
          >
            <circle
              cx="120"
              cy="120"
              r={RADIUS}
              fill="none"
              stroke="var(--color-line)"
              strokeWidth="6"
            />
            <circle
              cx="120"
              cy="120"
              r={RADIUS}
              fill="none"
              stroke="var(--color-gold)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
              style={{ transition: "stroke-dashoffset 1s linear" }}
            />
          </svg>

          {phase === "done" ? (
            <div className="flex flex-col items-center gap-2">
              <IconSparkle className="h-7 w-7 text-gold-deep" />
              <span className="font-display text-lg text-ink">Completo</span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <span className="font-display text-5xl tabular-nums text-ink">
                {mm}:{ss}
              </span>
              <span className="mt-1 font-sans text-[12px] uppercase tracking-wide text-ink-soft">
                {phase === "paused" ? "en pausa" : "conectá"}
              </span>
            </div>
          )}
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-6 pb-2">
        <button
          onClick={reset}
          aria-label="Reiniciar"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-line text-ink-soft transition-colors active:bg-surface-alt"
        >
          <IconReset className="h-5 w-5" />
        </button>

        {phase === "done" ? (
          <button
            onClick={reset}
            className="rounded-full bg-ink px-8 py-3.5 font-sans text-sm font-semibold text-surface"
          >
            Meditar de nuevo
          </button>
        ) : (
          <button
            onClick={toggle}
            aria-label={phase === "running" ? "Pausar" : "Iniciar"}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-surface shadow-[0_10px_24px_-8px_rgba(176,141,79,0.65)]"
          >
            {phase === "running" ? (
              <IconPause className="h-6 w-6" />
            ) : (
              <IconPlay className="ml-0.5 h-6 w-6" />
            )}
          </button>
        )}

        <div className="h-12 w-12" aria-hidden />
      </div>
    </div>
  );
}
