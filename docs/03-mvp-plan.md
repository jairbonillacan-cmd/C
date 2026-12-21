# 03 — Plan de Implementación y Verificación del MVP

> **Basado en:** [`docs/02-PRD.md`](./02-PRD.md) y [`docs/adr/001–005`](./adr/)  
> **Principio rector:** Entregar un MVP completo, verificable, offline-first y utilizable desde el minuto 1 con currículo semilla real (Módulos 0 y 1), sin *placeholders* ni deuda estructural.

---

## 1. Arquitectura de Carpetas

Separación estricta por capas para mantener el dominio lingüístico y cognitivo 100% puro, independiente de React, IndexedDB o APIs de audio:

```text
C/
├── docs/
│   ├── 01-research.md
│   ├── 02-PRD.md
│   ├── 03-mvp-plan.md
│   └── adr/
│       ├── 001-tech-stack.md
│       ├── 002-srs-engine.md
│       ├── 003-audio-and-pitch.md
│       ├── 004-mandarin-data-pipeline.md
│       └── 005-persistence-and-sync.md
├── public/
│   ├── audio/                      # Clips multivoz HVPT y microdiálogos (Kokoro-82M Apache 2.0)
│   ├── hanzi-data/                 # Subconjunto JSON de trazos offline (hanzi-writer-data)
│   ├── worklets/
│   │   └── pitch-processor.js      # AudioWorkletNode para captura PCM fuera del hilo UI
│   └── icons/                      # Iconos PWA
├── scripts/
│   ├── audio/
│   │   └── generate-audio.py       # Pipeline reproducible Kokoro-82M + FFmpeg (4 hablantes)
│   └── data/
│       └── sync-hanzi-data.mjs     # Extrae solo los ~50 JSON de trazos del currículo semilla
├── src/
│   ├── domain/                     # Lógica 100% pura (cero React, cero DOM, 100% testeable)
│   │   ├── phonology/
│   │   │   ├── toneSandhi.ts       # Reglas T3+T3, 不, 一 + half-third [21]
│   │   │   ├── tonePairs.ts        # Matriz 4x5 (20 pares), selector adaptativo HVPT, confusiones
│   │   │   ├── toneContours.ts     # Curvas canónicas Chao 1–5 para SVG/Canvas y síntesis fallback
│   │   │   └── pitchDsp.ts         # Voicing gate, filtro de mediana 5-frame, normalización semitonos
│   │   ├── orthography/
│   │   │   └── pinyinFading.ts     # Cálculo fadingLevel (0/1/2) y formateo de diacríticos/pistas
│   │   ├── srs/
│   │   │   ├── scheduler.ts        # Adaptador FSRS-6 (ts-fsrs) + previews + same-day reviews
│   │   │   ├── interleaver.ts      # Micro-bloqueo inicial + intercalado inteligente de cola
│   │   │   └── nightMode.ts        # Selector acotado (≤5 min / ≤12 ítems vistos hoy)
│   │   └── metrics/
│   │       └── learningMetrics.ts  # Calibración SRS, % independencia pinyin, precisión 4x5, D+1
│   ├── data/
│   │   ├── schemas.ts              # Validación estricta Zod (currículo y backup JSON)
│   │   ├── audioManifest.ts        # Mapa tipado audioKey -> clips por hablante
│   │   ├── module0-phonetics.ts    # 5 tonos, 20 pares reales, reglas sandhi, notas hispanohablantes
│   │   ├── module1-components.ts   # 18 componentes productivos con rol, etimología y confusables
│   │   ├── module1-lexemes.ts      # ~32 palabras/caracteres derivados (HSK 3.0 N1 ∩ oral)
│   │   └── module1-dialogues.ts    # 5 microdiálogos prácticos de supervivencia segmentados
│   ├── services/
│   │   ├── storage/
│   │   │   ├── repository.ts       # Interfaz LearningRepository (puerto desacoplado)
│   │   │   ├── dexieRepository.ts  # Implementación IndexedDB (Dexie.js v4) + BroadcastChannel
│   │   │   └── backupService.ts    # Exportación/importación atómica validada con Zod
│   │   └── audio/
│   │       ├── audioPlayer.ts      # Cadena resiliente 3 niveles (Clips -> SpeechSynthesis -> Synth F0)
│   │       └── pitchTracker.ts     # Orquestador opt-in AudioWorklet + pitchy (100% local)
│   ├── hooks/
│   │   ├── useDevandUI.ts          # Hooks seguros con cleanup() (tema, modales, tabs, toasts)
│   │   └── useLearningStore.ts     # Estado reactivo sincronizado con LearningRepository
│   ├── styles/
│   │   └── app.css                 # @layer app sobre devand-ui (foco, tarjetas hanzi, modo nocturno)
│   ├── components/
│   │   ├── layout/                 # Shell de navegación devand-ui + switcher tema/nocturno
│   │   ├── onboarding/             # Bienvenida nivel 0 (<2 min) + prueba de auriculares
│   │   ├── tone-lab/               # Laboratorio HVPT, matriz 4x5, contorno F0, pitch opt-in, shadowing
│   │   ├── characters/             # Descomposición fono-semántica, familia, Hanzi Writer opcional
│   │   ├── srs/                    # Tarjetas Audio-first, Cloze, Hanzi con fading, Sandhi
│   │   ├── dialogues/              # Lector comprensible, inspector de chunk y extracción al SRS
│   │   ├── night/                  # Sesión serena de 5 min (consolidación pre-sueño)
│   │   └── metrics/                # Dashboard de métricas reales + exportar/importar JSON
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   ├── unit/                       # Vitest: sandhi, pares, fading, FSRS, interleaver, DSP, schemas
│   └── integration/                # Vitest + fake-indexeddb: flujo SRS, extracción chunks, backup
├── ATTRIBUTION.md                  # Atribuciones explícitas (APL, Kokoro Apache 2.0, etc.)
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── wrangler.jsonc                  # Listo para Cloudflare Workers (Static Assets)
```

---

## 2. Diseño del Currículo Semilla Real (Sin *Placeholders*)

Todo el contenido del MVP está redactado en **español natural** específicamente para hispanohablantes desde nivel 0:

### Módulo 0 — Fonética, 20 Pares Tonales y *Tone Sandhi*
- **Anclaje de 5 tonos:** `T1 [55]`, `T2 [35]`, `T3 [214 / half-third 21]`, `T4 [51]`, `T0 [neutro]`.
- **Los 20 pares tonales (`4 × 5`):** Cada par tiene una palabra disilábica real y de alta frecuencia (p. ej. `1-1` 今天 *jīntiān*, `1-2` 中国 *Zhōngguó*, `1-3` 听写 *tīngxiě*, `1-4` 咖啡 *kāfēi* / 知道 *zhīdào*, `1-0` 妈妈 *māma*, `2-1` 明天 *míngtiān*, `2-2` 学习 *xuéxí*, `2-3` 牛奶 *niúnǎi*, `2-4` 朋友/名字 *míngzi*, `3-1` 老师 *lǎoshī*, `3-2` 美国/语言 *yǔyán*, `3-3` 你好 *nǐhǎo → níhǎo* [sandhi], `3-4` 米饭 *mǐfàn*, `3-0` 喜欢 *xǐhuan*, `4-1` 大家 *dàjiā*, `4-2` 问题 *wèntí*, `4-3` 电脑 *diànnǎo*, `4-4` 再见 *zàijiàn*, `4-0` 谢谢 *xièxie*), más un set dedicado a *sandhi* de **不** (不是 *bú shì*, 不客气 *bú kèqi*, 不吃 *bù chī*) y **一** (一个人 *yí gè rén*, 一天 *yì tiān*, 一年 *yì nián*, 一起 *yì qǐ*).
- **Notas fonológicas para hispanohablantes (4 tarjetas interactivas):**
  1. Aspiración (VOT) en `b/p`, `d/t`, `g/k` (por qué `b` suena como una `p` suave sin aire).
  2. Retroflejas `zh/ch/sh/r` vs. alveolo-palatales `j/q/x` (romper la fusión con la `ch` española).
  3. Vocal `ü` (`女 nǚ`, `去 qù`) y la regla ortográfica de `j/q/x + u`.
  4. Acento español vs. tono léxico (cómo evitar arrastrar entonación de pregunta al final de la frase).

### Módulo 1 — 18 Componentes → ~32 Palabras/Caracteres → 5 Microdiálogos
- **18 componentes productivos base:** `人 (亻)`, `口`, `女`, `子`, `日`, `月`, `木`, `水 (氵)`, `火 (灬)`, `心 (忄)`, `手 (扌)`, `言 (讠)`, `食 (饣)`, `门`, `马`, `十`, `大`, `小`.
- **~32 palabras y caracteres derivados (HSK 3.0 Nivel 1 ∩ alta frecuencia oral):**
  - Saludos y personas: `你`, `好`, `我`, `他`, `她`, `们`, `人`, `妈 (妈妈)`, `朋友`, `老师`.
  - Preguntas, partículas y negación (*sandhi*): `吗`, `呢`, `不`, `是`, `不是`, `的`, `了`, `一`, `个`.
  - Verbos y comunicación: `叫`, `说`, `听`, `看`, `想`, `吃`, `喝`, `去`, `来`, `学 (学习)`, `问 (请问)`.
  - Supervivencia cotidiana: `水`, `茶`, `咖啡`, `米饭`, `明天`, `今天`, `谢谢`, `不客气`, `再见`, `对不起`.
- **5 Microdiálogos de supervivencia (4–6 turnos cada uno):**
  1. *Primer saludo y presentación* (`你好`, `我叫…`, `你呢`).
  2. *En una cafetería* (`请问`, `我想喝茶/水`, `谢谢`, `不客气`).
  3. *Comer juntos* (`你吃米饭吗`, `我不吃`, `我们一起吃`).
  4. *Estudiar chino* (`你学习中文吗`, `我说一点`, `听不懂 / 请再说一次`).
  5. *Quedar para mañana y despedida* (`今天/明天去`, `好，明天见`, `再见`).

---

## 3. Plan de Implementación Incremental (Hitos de Fase 3)

| Hito | Entregables concretos | Criterio de salida (Exit Gate) |
| :--- | :--- | :--- |
| **Hito 1 — Cimientos y Sistema Visual** | Scaffolding Vite 8 + React 19 + TS strict + `devand-ui` + PWA manifest + `wrangler.jsonc` + `ATTRIBUTION.md` + shell de navegación + tema claro/oscuro/nocturno. | `tsc --noEmit` y `vite build` pasan en verde; navegación y toasts/modales de `devand-ui` montan y ejecutan `cleanup()` sin fugas. |
| **Hito 2 — Dominio Puro y Datos Semilla** | `toneSandhi.ts`, `tonePairs.ts`, `toneContours.ts`, `pitchDsp.ts`, `pinyinFading.ts`, `scheduler.ts` (`ts-fsrs` FSRS-6), `interleaver.ts`, `nightMode.ts`, `learningMetrics.ts`, esquemas `zod` y los 4 módulos de datos semilla + `sync-hanzi-data.mjs`. | Suite unitaria de Vitest al 100% verde cubriendo sandhi, 20 pares, fading, FSRS-6, intercalado, DSP y validación referencial del currículo. |
| **Hito 3 — Persistencia Local-First y Audio/Pitch** | `DexieLearningRepository` (`C_MandarinDB`), `backupService.ts` (Zod), generación de audios multivoz (Kokoro-82M / pipeline reproducible + fallback 3 niveles), `AudioPlayer` y `PitchTracker` opt-in (`AudioWorklet` + `pitchy`). | Tests de integración con `fake-indexeddb` en verde; reproducción < 150 ms verificada y degradación limpia sin micrófono. |
| **Hito 4 — Laboratorio HVPT y Descomposición de Caracteres** | Vistas completas de Onboarding Nivel 0, Laboratorio HVPT (20 pares, selector adaptativo, mapa de calor `4×5`, contorno $F_0$, *shadowing*, pitch en vivo opt-in) y Descomposición de Caracteres (componentes, roles semántico/fonético, micro-trazado opcional con `hanzi-writer` offline). | Flujo completo utilizable por teclado y ratón/táctil; sin dependencias de CDN externas para trazos. |
| **Hito 5 — SRS Multimodal, Microdiálogos y Modo Nocturno** | Cola SRS con tarjetas `audio_comprehension`, `hanzi_fading`, `cloze_context`, `sandhi_contrast`; lector de 5 microdiálogos con *fading* en vivo e inspector + extracción de *chunks* al SRS; Modo Consolidación Nocturna (≤5 min / ≤12 ítems); Panel de Métricas Reales + Exportar/Importar JSON. | Extraer un *chunk* de un diálogo lo inserta inmediatamente en SRS; repasar cambia el `fadingLevel` y actualiza métricas y Modo Nocturno en tiempo real. |
| **Hito 6 — Verificación Integral, Seguridad y Cierre** | Auditoría de seguridad (basada en skill `security-audit`), revisión de **Modern Web Guidance** y accesibilidad (WCAG 2.2 AA / `prefers-reduced-motion`), pruebas funcionales E2E en navegador real recorriendo todo el protocolo diario, actualización de `README.md`, commit final y `push`. | Todos los tests unitarios/integración en verde, `tsc` + `vite build` sin errores, recorrido completo verificado en navegador sin errores de consola. |

---

## 4. Estrategia de Pruebas y Verificación

1. **Pruebas unitarias críticas (`vitest`):**
   - **Tone Sandhi:** Casos de `T3+T3`, cadenas de 3 terceros tonos, `不` ante T1/T2/T3/T4, `一` ante T1/T2/T3/T4 y en conteo/ordinales, más anotación *half-third*.
   - **Matriz de 20 pares y selector HVPT:** Cobertura exhaustiva de las 20 combinaciones (`1-1`..`4-0`), registro en matriz de confusión y priorización adaptativa de pares débiles (p. ej. `T2+T3`).
   - ***Progressive Fading*:** Transiciones exactas `0 → 1 → 2`, retroceso suave `2 → 1` ante lapso, colocación correcta de diacríticos pinyin (`iu → iú`, `ui → uì`, `a/o/e` primero) y ocultamiento total de letras latinas en Niveles 1 y 2.
   - **Motor SRS (FSRS-6) e *Interleaving*:** Evolución de estabilidad/dificultad, *same-day reviews* del Modo Nocturno, separación de hermanos (`>= 3` tarjetas), no repetición de clúster semántico consecutivo y tope estricto de 12 tarjetas nocturnas.
   - **Pitch DSP:** Compuerta de sonoridad/claridad, filtro de mediana ante salto de octava artificial y normalización en semitonos para voz grave (110 Hz) vs. voz aguda (240 Hz).
   - **Integridad de datos y Backup:** Esquemas `zod` del currículo semilla (cero referencias rotas) y rechazo seguro de archivos JSON malformados o con payload inválido en importación.
2. **Validación estática y de producción:**
   - `npm run typecheck` (`tsc --noEmit`), `npm test` (`vitest run`), `npm run build` (`vite build` + verificación de assets PWA).
3. **Verificación funcional en navegador real:**
   - Arrancar el servidor local y recorrer el flujo completo como usuario nivel 0: Onboarding → ensayo HVPT + contorno + mapa de calor → ficha de componente + micro-trazado opcional → repaso SRS con los 4 grados + comprobación de *fading* → lectura de microdiálogo + extracción de *chunk* → Modo Consolidación Nocturna → Panel de Métricas y exportación JSON, comprobando cero errores de consola, responsividad móvil/escritorio y accesibilidad por teclado.
