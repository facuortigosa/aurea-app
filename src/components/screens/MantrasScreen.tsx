"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  mantraCategories,
  mantras,
  type Mantra,
  type MantraCategory,
} from "@/lib/content";
import { IconChevronLeft, IconHeart } from "../icons";

const DEFAULT_RATE = 1.01;
const STORAGE_VOICE_KEY = "mantra_voice_uri";

function pickPreferredVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  const esUsVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("es-us"));
  const allSpanishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("es"));

  const femaleHints =
    /female|woman|femenina|mujer|camila|sofia|valentina|lucia|martina|salome|paulina|monica|helena|elena|catalina|daniela|mia|isabella|victoria|laura/i;

  // priority
  const googleEsUs = esUsVoices.find(
    (v) => /google/i.test(v.name) && (femaleHints.test(v.name) || true),
  );
  if (googleEsUs) return googleEsUs;
  const esUsFemale = esUsVoices.find((v) => femaleHints.test(v.name));
  if (esUsFemale) return esUsFemale;
  if (esUsVoices[0]) return esUsVoices[0];

  // fallback
  const anySpanishGoogleFemale = allSpanishVoices.find(
    (v) => /google/i.test(v.name) || femaleHints.test(v.name),
  );
  if (anySpanishGoogleFemale) return anySpanishGoogleFemale;

  return allSpanishVoices[0] ?? voices[0];
}

export function MantrasScreen({
  favorites,
  onToggleFavorite,
}: {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}) {
  const [category, setCategory] = useState<MantraCategory>("abundancia");
  const [focused, setFocused] = useState<Mantra | null>(null);

  const list = useMemo(
    () => mantras.filter((m) => m.category === category),
    [category],
  );

  if (focused) {
    return (
      <FocusView
        mantra={focused}
        isFavorite={favorites.includes(focused.id)}
        onToggleFavorite={() => onToggleFavorite(focused.id)}
        onBack={() => setFocused(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 px-6 pb-8 pt-10">
      <header>
        <p className="font-sans text-xs uppercase tracking-[0.22em] text-ink-soft">
          Mantras
        </p>
        <h1 className="mt-1 font-display text-[26px] text-ink">
          Palabras para repetir
        </h1>
      </header>

      <div className="flex gap-2">
        {mantraCategories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`rounded-full border px-4 py-1.5 font-sans text-[13px] transition-colors ${
              category === c.id
                ? "border-gold-deep bg-gold text-surface"
                : "border-line bg-surface-alt text-ink-soft"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {list.map((m) => {
          const fav = favorites.includes(m.id);
          return (
            <div
              key={m.id}
              className="flex items-start gap-3 rounded-[20px] border border-line bg-surface-alt px-5 py-4"
            >
              <button
                onClick={() => setFocused(m)}
                className="flex-1 text-left font-display text-[16px] leading-snug text-ink"
              >
                {m.text}
              </button>
              <button
                onClick={() => onToggleFavorite(m.id)}
                aria-label="Favorito"
                className="mt-0.5 shrink-0 text-gold-deep"
              >
                <IconHeart className="h-5 w-5" filled={fav} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FocusView({
  mantra,
  isFavorite,
  onToggleFavorite,
  onBack,
}: {
  mantra: Mantra;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");
  const [rate, setRate] = useState<number>(DEFAULT_RATE);
  const [showVoiceTester, setShowVoiceTester] = useState(false);

  useEffect(() => {
    const supported =
      typeof window !== "undefined" && "speechSynthesis" in window;
    setCanSpeak(supported);
    if (!supported) return;

    const savedURI = window.localStorage.getItem(STORAGE_VOICE_KEY) || "";

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (!available.length) return;

      // Ordenamos poniendo primero es-US, luego el resto de español
      const sorted = [...available].sort((a, b) => {
        const aUs = a.lang.toLowerCase().startsWith("es-us") ? -2 : 0;
        const bUs = b.lang.toLowerCase().startsWith("es-us") ? -2 : 0;
        const aEs = a.lang.toLowerCase().startsWith("es") ? -1 : 0;
        const bEs = b.lang.toLowerCase().startsWith("es") ? -1 : 0;
        return aUs + aEs - (bUs + bEs);
      });

      setVoices(sorted);

      setSelectedVoiceURI((prev) => {
        if (prev && sorted.some((v) => v.voiceURI === prev)) return prev;
        if (savedURI && sorted.some((v) => v.voiceURI === savedURI)) return savedURI;
        const preferred = pickPreferredVoice(sorted);
        return preferred?.voiceURI ?? "";
      });
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const speakWithVoice = (voiceURI?: string, customRate?: number) => {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    synth.cancel();

    const targetURI = voiceURI ?? selectedVoiceURI;
    const chosenVoice =
      voices.find((v) => v.voiceURI === targetURI) ?? pickPreferredVoice(voices);

    const utterance = new SpeechSynthesisUtterance(mantra.text);
    utterance.lang = chosenVoice?.lang || "es-US";
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }
    utterance.rate = customRate ?? rate;
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synth.speak(utterance);
  };

  const handleToggleSpeech = () => {
    if (!canSpeak) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    speakWithVoice();
  };

  const handleVoiceChange = (newURI: string) => {
    setSelectedVoiceURI(newURI);
    window.localStorage.setItem(STORAGE_VOICE_KEY, newURI);
    speakWithVoice(newURI, rate);
  };

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
  };

  return (
    <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="-ml-2 flex w-fit items-center gap-1 rounded-full px-2 py-1 font-sans text-[13px] text-ink-soft"
        >
          <IconChevronLeft className="h-4 w-4" />
          Mantras
        </button>

        {canSpeak && (
          <button
            type="button"
            onClick={() => setShowVoiceTester((prev) => !prev)}
            className="rounded-full border border-line bg-surface-alt px-3 py-1 font-sans text-[12px] text-ink-soft transition-colors hover:text-ink"
          >
            {showVoiceTester ? "Ocultar voces" : "Probar voces"}
          </button>
        )}
      </div>

      {canSpeak && showVoiceTester && (
        <div className="mt-4 flex flex-col gap-3 rounded-[18px] border border-line bg-surface-alt p-4 font-sans text-[12px] text-ink-soft">
          <div className="flex flex-col gap-1">
            <label htmlFor="voice-select" className="text-ink">
              Voz ({voices.length} disponibles)
            </label>
            <select
              id="voice-select"
              value={selectedVoiceURI}
              onChange={(e) => handleVoiceChange(e.target.value)}
              className="rounded-lg border border-line bg-surface px-2.5 py-2 text-[12px] text-ink"
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between">
              <label htmlFor="rate-range" className="text-ink">
                Velocidad
              </label>
              <span>{rate.toFixed(2)}x</span>
            </div>
            <input
              id="rate-range"
              type="range"
              min={0.65}
              max={1.25}
              step={0.01}
              value={rate}
              onChange={(e) => handleRateChange(parseFloat(e.target.value))}
              className="accent-gold-deep"
            />
          </div>
        </div>
      )}

      <div className="relative flex flex-1 flex-col items-center justify-center gap-6">
        <motion.div
          animate={{ scale: isSpeaking ? [1, 1.08, 1] : [1, 1.04, 1] }}
          transition={{
            duration: isSpeaking ? 3.5 : 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute h-56 w-56 rounded-full bg-gold-soft/30"
        />
        <p className="relative px-2 text-center font-display text-[26px] leading-snug text-ink">
          {mantra.text}
        </p>

        {canSpeak && (
          <button
            type="button"
            onClick={handleToggleSpeech}
            aria-pressed={isSpeaking}
            className="relative rounded-full border border-line bg-surface-alt px-4 py-2 font-sans text-[13px] text-ink-soft transition-colors hover:text-ink"
          >
            {isSpeaking ? "Detener lectura" : "Escuchar mantra"}
          </button>
        )}
      </div>

      <button
        onClick={onToggleFavorite}
        className={`mx-auto flex items-center gap-2 rounded-full border px-6 py-3 font-sans text-sm transition-colors ${
          isFavorite
            ? "border-gold-deep bg-gold text-surface"
            : "border-line bg-surface-alt text-ink-soft"
        }`}
      >
        <IconHeart className="h-4 w-4" filled={isFavorite} />
        {isFavorite ? "En tus favoritos" : "Guardar como favorito"}
      </button>
    </div>
  );
}
