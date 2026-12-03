# Aurea — Meditación

MVP de una app de bienestar para hackathon: meditación con temporizador,
respiración guiada (4-7-8, caja, calma simple) y mantras para la abundancia,
la calma y el sueño. Diseño propio minimalista en tonos crema y dorado, con
look & feel de app nativa (bottom nav, frame de dispositivo en desktop,
fullscreen en mobile).

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4**
- **Framer Motion** para las animaciones (anillo del timer, círculo de
  respiración, transiciones entre pantallas)
- Sin backend, sin login: todo el estado vive en el cliente y se persiste en
  `localStorage` (sesiones, minutos meditados, ciclos de respiración,
  mantras favoritos).

## Correr en local

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

## Deploy a Vercel

**Opción A — con GitHub (recomendada para la demo):**

1. Creá un repo nuevo en GitHub y subí este proyecto:
   ```bash
   git init
   git add .
   git commit -m "Aurea MVP"
   git branch -M main
   git remote add origin <URL-de-tu-repo>
   git push -u origin main
   ```
2. Entrá a [vercel.com](https://vercel.com) → **Add New → Project** → importá
   el repo. Vercel detecta Next.js automáticamente, no hace falta tocar nada.
   Build command: `next build` (default). Output: automático.
3. Deploy. Listo, te da una URL pública para mostrar en la hackathon.

**Opción B — desde la terminal, sin GitHub:**

```bash
npm i -g vercel
vercel
```

Seguí el wizard (login, nombre del proyecto, confirmar defaults de Next.js).

## Estructura

```
src/
  app/
    layout.tsx        # fuentes (Fraunces + Manrope), metadata
    page.tsx           # entrada, renderiza <AureaApp />
    globals.css         # tokens de color/tipografía (Tailwind v4 @theme)
  components/
    AureaApp.tsx         # shell: estado de tab activo, frame de dispositivo
    BottomNav.tsx
    Logo.tsx              # isotipo propio (loto lineal)
    icons.tsx              # set de íconos propio (no genérico)
    screens/
      InicioScreen.tsx
      MeditarScreen.tsx     # timer circular animado
      RespirarScreen.tsx     # técnicas + sesión guiada
      MantrasScreen.tsx       # categorías + modo foco + favoritos
  lib/
    content.ts          # mantras y técnicas de respiración (data)
    useLocalStorage.ts    # hook de persistencia cliente
```

## Roadmap — features para la defensa del proyecto

El MVP se mantuvo deliberadamente simple (sin audio, sin cuentas, sin
backend) para llegar a la demo. Estas son las features pensadas para la
siguiente iteración, y el argumento de por qué cada una tiene sentido:

- **Motor de respiración en Rust → WASM.** Las fases de la respiración
  guiada (4-7-8, caja, calma simple) dependen de timing preciso. Un módulo
  en Rust compilado a WebAssembly puede manejar ese reloj y la generación
  de un tono/campana de transición con menor jitter que `setInterval` en
  JS puro — un uso concreto de Rust dentro de un stack Next.js/Vercel, no
  decorativo.
- **IA para sesiones personalizadas.** Recomendar duración, técnica de
  respiración o categoría de mantra según el historial de uso guardado
  (hoy local, a futuro en una cuenta) usando un modelo de lenguaje.
- **Reconocimiento de voz para mantras.** Práctica guiada por voz: el
  usuario repite el mantra en voz alta y la app lo reconoce para marcar
  el ritmo de repetición, usando Web Speech API o un modelo de ASR.
- **Audio.** Campanas, tonos binaurales y narración de las técnicas de
  respiración y mantras.
- **Multi-idioma.** Traducción de la interfaz y de los mantras (inglés y
  portugués como primeros candidatos).
- **Cuentas y sincronización.** Persistencia entre dispositivos de
  estadísticas y favoritos, hoy limitados a `localStorage`.

La arquitectura actual (estado desacoplado en hooks, contenido separado en
`lib/content.ts`, pantallas independientes) está pensada para que estas
features se sumen sin reescribir el MVP.
