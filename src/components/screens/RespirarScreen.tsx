"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { breathTechniques, type BreathTechnique } from "@/lib/content";
import { IconChevronLeft, IconPause, IconPlay, IconSparkle } from "../icons";

const DEFAULT_RATE = 1.01;
const STORAGE_VOICE_KEY = "mantra_voice_uri";

function pickPreferredVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  const esUsVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("es-us"),
  );
  const allSpanishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("es"),
  );

  const femaleHints =
    /female|woman|femenina|mujer|camila|sofia|valentina|lucia|martina|salome|paulina|monica|helena|elena|catalina|daniela|mia|isabella|victoria|laura/i;

  const googleEsUs = esUsVoices.find(
    (v) => /google/i.test(v.name) && (femaleHints.test(v.name) || true),
  );
  if (googleEsUs) return googleEsUs;

  const esUsFemale = esUsVoices.find((v) => femaleHints.test(v.name));
  if (esUsFemale) return esUsFemale;
  if (esUsVoices[0]) return esUsVoices[0];

  const anySpanishGoogleFemale = allSpanishVoices.find(
    (v) => /google/i.test(v.name) || femaleHints.test(v.name),
  );
  if (anySpanishGoogleFemale) return anySpanishGoogleFemale;

  return allSpanishVoices[0] ?? voices[0];
}

function playTone(
  ctx: AudioContext,
  {
    freq,
    duration,
    gainPeak,
    type = "sine",
  }: {
    freq: number;
    duration: number;
    gainPeak: number;
    type?: OscillatorType;
  },
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playSecondPulse(ctx: AudioContext) {
  playTone(ctx, { freq: 320, duration: 0.08, gainPeak: 0.025, type: "sine" });
}

function playPhaseChime(ctx: AudioContext, isDone = false) {
  if (isDone) {
    playTone(ctx, { freq: 528, duration: 0.55, gainPeak: 0.06, type: "sine" });
    return;
  }
  playTone(ctx, { freq: 440, duration: 0.25, gainPeak: 0.045, type: "sine" });
}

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
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [timerSoundEnabled, setTimerSoundEnabled] = useState(true);
  const [session, setSession] = useState({
    phaseIdx: 0,
    secondsLeft: technique.phases[0].seconds,
    cycle: 1,
  });
  const [done, setDone] = useState(false);
  const [scale, setScale] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");

  const reportedRef = useRef(false);
  const lastSpokenKeyRef = useRef<string>("");
  const lastPulseKeyRef = useRef<string>("");
  const audioCtxRef = useRef<AudioContext | null>(null);

  const phase = technique.phases[session.phaseIdx];

  const ensureAudioContext = (): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const savedURI = window.localStorage.getItem(STORAGE_VOICE_KEY) || "";

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (!available.length) return;
      setVoices(available);
      setSelectedVoiceURI((prev) => {
        if (prev && available.some((v) => v.voiceURI === prev)) return prev;
        if (savedURI && available.some((v) => v.voiceURI === savedURI)) {
          return savedURI;
        }
        return pickPreferredVoice(available)?.voiceURI ?? "";
      });
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  const speakCue = (text: string, cueKey: string) => {
    if (!voiceEnabled) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (lastSpokenKeyRef.current === cueKey) return;

    lastSpokenKeyRef.current = cueKey;

    const synth = window.speechSynthesis;
    synth.cancel();

    const availableVoices = voices.length ? voices : synth.getVoices();
    const chosenVoice =
      availableVoices.find((v) => v.voiceURI === selectedVoiceURI) ??
      pickPreferredVoice(availableVoices);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = chosenVoice?.lang || "es-US";
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }
    utterance.rate = DEFAULT_RATE;
    utterance.pitch = 1;

    synth.speak(utterance);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScale((prev) => scaleFor(phase.label, prev));
  }, [phase.label]);

  // Lee la fase y toca campanita suave al iniciar o cambiar de fase
  useEffect(() => {
    if (!running || done) return;
    const phaseKey = `cycle-${session.cycle}-phase-${session.phaseIdx}-${phase.label}`;

    if (timerSoundEnabled && lastPulseKeyRef.current !== `chime-${phaseKey}`) {
      lastPulseKeyRef.current = `chime-${phaseKey}`;
      const ctx = ensureAudioContext();
      if (ctx) playPhaseChime(ctx, false);
    }

    speakCue(phase.label, phaseKey);
  }, [
    running,
    done,
    session.cycle,
    session.phaseIdx,
    phase.label,
    voiceEnabled,
    timerSoundEnabled,
    selectedVoiceURI,
  ]);

  // Pulso suave en cada segundo restante del cronómetro
  useEffect(() => {
    if (!running || done || !timerSoundEnabled) return;
    if (session.secondsLeft <= 0) return;

    const tickKey = `tick-${session.cycle}-${session.phaseIdx}-${session.secondsLeft}`;
    if (lastPulseKeyRef.current === tickKey) return;
    lastPulseKeyRef.current = tickKey;

    const ctx = ensureAudioContext();
    if (ctx) playSecondPulse(ctx);
  }, [
    running,
    done,
    timerSoundEnabled,
    session.cycle,
    session.phaseIdx,
    session.secondsLeft,
  ]);

  // Sonido y voz de cierre al completar la sesión
  useEffect(() => {
    if (!done) return;

    if (timerSoundEnabled) {
      const ctx = ensureAudioContext();
      if (ctx) playPhaseChime(ctx, true);
    }

    speakCue("Listo, terminaste.", "session-done");
  }, [done, voiceEnabled, timerSoundEnabled, selectedVoiceURI]);

  useEffect(() => {
    if (!running || done) return;
    const id = setInterval(() => {
      setSession((prev) =>
        prev.secondsLeft > 0
          ? { ...prev, secondsLeft: prev.secondsLeft - 1 }
          : prev,
      );
    }, 1000);
    return () => clearInterval(id);
  }, [running, done]);

  useEffect(() => {
    if (!running || done || session.secondsLeft > 0) return;

    const isLastPhase = session.phaseIdx === technique.phases.length - 1;

    /* eslint-disable react-hooks/set-state-in-effect */
    if (isLastPhase && session.cycle >= technique.defaultCycles) {
      setDone(true);
      setRunning(false);
      return;
    }
    if (isLastPhase) {
      setSession({
        phaseIdx: 0,
        cycle: session.cycle + 1,
        secondsLeft: technique.phases[0].seconds,
      });
    } else {
      setSession({
        phaseIdx: session.phaseIdx + 1,
        cycle: session.cycle,
        secondsLeft: technique.phases[session.phaseIdx + 1].seconds,
      });
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [session, running, done, technique]);

  useEffect(() => {
    if (done && !reportedRef.current) {
      reportedRef.current = true;
      onCycleComplete(technique.defaultCycles);
    }
  }, [done, onCycleComplete, technique.defaultCycles]);

  function start() {
    ensureAudioContext();
    setRunning(true);
  }

  function pause() {
    setRunning(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function restart() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    lastSpokenKeyRef.current = "";
    lastPulseKeyRef.current = "";
    setDone(false);
    setRunning(false);
    setSession({
      phaseIdx: 0,
      cycle: 1,
      secondsLeft: technique.phases[0].seconds,
    });
    setScale(1);
    reportedRef.current = false;
  }

  function toggleVoice() {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  }

  function toggleTimerSound() {
    setTimerSoundEnabled((prev) => {
      const next = !prev;
      if (next) ensureAudioContext();
      return next;
    });
  }

  return (
    <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="-ml-2 flex w-fit items-center gap-1 rounded-full px-2 py-1 font-sans text-[13px] text-ink-soft"
        >
          <IconChevronLeft className="h-4 w-4" />
          Técnicas
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTimerSound}
            aria-pressed={timerSoundEnabled}
            className="rounded-full border border-line bg-surface-alt px-3 py-1 font-sans text-[12px] text-ink-soft transition-colors hover:text-ink"
          >
            {timerSoundEnabled ? "Pulso activo" : "Sin pulso"}
          </button>

          <button
            type="button"
            onClick={toggleVoice}
            aria-pressed={voiceEnabled}
            className="rounded-full border border-line bg-surface-alt px-3 py-1 font-sans text-[12px] text-ink-soft transition-colors hover:text-ink"
          >
            {voiceEnabled ? "Voz activa" : "Voz silenciada"}
          </button>
        </div>
      </div>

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
                {session.secondsLeft}
              </span>
            </div>
          )}
        </motion.div>

        {!done && (
          <p className="mt-6 font-sans text-[12px] uppercase tracking-wide text-ink-soft">
            Ciclo {session.cycle} de {technique.defaultCycles}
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