"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  mantraCategories,
  mantras,
  type Mantra,
  type MantraCategory,
} from "@/lib/content";
import { IconChevronLeft, IconHeart } from "../icons";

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
  return (
    <div className="flex flex-1 flex-col px-6 pb-8 pt-10">
      <button
        onClick={onBack}
        className="-ml-2 flex w-fit items-center gap-1 rounded-full px-2 py-1 font-sans text-[13px] text-ink-soft"
      >
        <IconChevronLeft className="h-4 w-4" />
        Mantras
      </button>

      <div className="relative flex flex-1 flex-col items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute h-56 w-56 rounded-full bg-gold-soft/30"
        />
        <p className="relative px-2 text-center font-display text-[26px] leading-snug text-ink">
          {mantra.text}
        </p>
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
