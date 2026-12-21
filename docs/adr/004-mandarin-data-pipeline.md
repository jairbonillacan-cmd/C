# ADR-004: Fuentes Lingüísticas, Esquema de Datos del Mandarín, Trazos, *Tone Sandhi* y Pipeline Curricular

- **Estado:** Propuesto (pendiente de aprobación en Checkpoint 2)
- **Fecha:** 2026-12-21
- **Alineación PRD:** Bloque 2 (*Chunking* + micro-trazado opcional + *Progressive Fading*), Bloque 4 (Microdiálogos y extracción de *chunks*), FR-03 (*Tone Sandhi*), FR-04 (Descomposición), FR-05 (Micro-trazado), Sección 4 de `01-research.md` (HSK 3.0 + licencias).

---

## Contexto

Para que la app sea utilizable desde el minuto 1 y escalable después hacia HSK 3.0 completo (300–1,000+ palabras) sin deuda técnica ni conflictos de licencias, necesitamos definir:
1. Cómo representar con precisión lingüística hanzi, descomposición fono-semántica, tonos léxicos vs. superficiales (*tone sandhi*), contornos $F_0$ y microdiálogos segmentados en *chunks*.
2. Cómo renderizar animaciones y micro-trazado guiado de caracteres 100% offline.
3. Cómo separar el **currículo semilla original en español** (MVP) de la ingesta futura de datasets abiertos (`Make Me a Hanzi`, `Unihan`, `CC-CEDICT`, `Tatoeba cmn–spa`, `Kaikki/Wiktionary`).

---

## Opciones Evaluadas

### 1. Renderizado interactivo de trazos y micro-trazado guiado
- **Opción A — `hanzi-writer` (`3.7.x`, MIT) + subconjunto local de `hanzi-writer-data` (`2.0.x`, datos derivados de *Make Me a Hanzi* / Arphic Public License)**
  - *Pros:* Estándar maduro de la industria (~10 KB gz), soporta animación paso a paso, resaltado de radicales y modo quiz táctil/ratón (`quiz()`) con tolerancia configurable y corrección de orden de trazos. Al incluir localmente solo los ~45–55 JSON de caracteres/componentes del currículo semilla en `public/hanzi-data/` (~120 KB total) mediante `charDataLoader`, funciona **100% offline sin depender de CDNs externos**.
  - *Contras:* Requiere aviso explícito de la Arphic Public License en `ATTRIBUTION.md` para los datos de trazos.
- **Opción B — `cnchar` + `cnchar-draw`**
  - *Pros:* Suite multifunción (pinyin, trazos, etc.).
  - *Contras:* `cnchar-draw` envuelve internamente a `hanzi-writer` añadiendo peso e indirección innecesaria cuando ya implementamos nuestra propia lógica fonológica y de *sandhi* adaptada a hispanohablantes.
- **Opción C — Motor SVG propio sobre `graphics.txt` de *Make Me a Hanzi***
  - *Pros:* Control absoluto.
  - *Contras:* Reinventar la validación de trazos por puntero/táctil (matching geométrico de medianas) consumiría gran parte del esfuerzo del MVP sin aportar valor pedagógico extra.

### 2. Motor de *Tone Sandhi* y transformación de Pinyin
- **Opción A — Módulo de dominio determinístico en TypeScript (`src/domain/phonology/`)**
  - *Pros:* Precisión auditada al 100% para las reglas de nivel 0–3:
    - **Doble T3:** `T3 + T3 → T2 + T3` (respetando fronteras de palabra prosódica cuando hay 3+ terceros tonos).
    - **Sandhi de 不 (`bù`):** `不(T4) + T4 → bú(T2) + T4`.
    - **Sandhi de 一 (`yī`):** `一(T1) + T4 → yí(T2) + T4`; `一(T1) + {T1, T2, T3} → yì(T4) + {T1, T2, T3}`; conserva `yī(T1)` en conteo, ordinales (`第一`) y posición final (mediante bandera morfológica `yiContext`).
    - **Anotación acústica *half-third*:** Marca `T3` ante `{T1, T2, T4, T0}` como `[21]` para el renderizado del contorno $F_0$.
    - **Formateador de pinyin (`formatPinyinWithFading`):** Genera la vista exacta para `Nivel 0` (diacríticos estándar `nǐ hǎo` según reglas oficiales de colocación de tilde sobre `a/o/e/iu/ui`), `Nivel 1` (solo marcas/contornos tonales `ˇ ˇ` o `ˊ ˇ` sin letras latinas) y `Nivel 2` (cadena vacía).
  - *Contras:* En fases avanzadas (frases arbitrarias sin etiquetar), los límites prosódicos en cadenas largas de T3 requieren segmentación léxica adicional.
- **Opción B — Librería genérica `pinyin-pro`**
  - *Pros:* Convierte cualquier texto libre a pinyin automáticamente.
  - *Contras:* Añade diccionario pesado (~200+ KB), falla en casos morfológicos sutiles de `一` y no expone explicaciones pedagógicas de *sandhi* (`léxico → superficial`) ni modo *Progressive Fading* por ítem.

### 3. Fuente y Curación del Currículo Semilla vs. Pipeline Futuro
- **En el MVP (Módulos 0 y 1):** Currículo semilla **100% curado en español natural** (sin traducciones automáticas literales del inglés), validado por esquemas `zod` en tiempo de build/test:
  - **Módulo 0:** 5 tonos de referencia (T1–T4 + T0), **20 pares tonales (`4 × 5`)** con ejemplos disilábicos reales de alta utilidad, notas de *sandhi* y contrastes críticos para hispanohablantes (aspiración VOT, `zh/ch/sh` vs. `j/q/x`, `ü`).
  - **Módulo 1:** **18 componentes/radicales productivos** (p. ej. 人/亻, 口, 女, 子, 日, 月, 木, 水/氵, 火/灬, 心/忄, 手/扌, 言/讠, 食/饣, 门, 马, 十, 大, 小) → **~32 caracteres y palabras/chunks derivados** (intersección HSK 3.0 Nivel 1 ∩ alta frecuencia oral SUBTLEX-CH) → **5 microdiálogos prácticos de supervivencia** construidos estrictamente con ese vocabulario.
- **Post-MVP (Pipeline extensible `scripts/data/`):** Script CLI offline que ingesta `Unihan` (Unicode License), `Make Me a Hanzi` (APL + LGPL), `Kaikki/Wiktionary es` (CC BY-SA 4.0) y `Tatoeba cmn–spa` (CC BY 2.0 FR), valida contra los mismos esquemas `zod` y genera paquetes por módulo (`module-02.json`, etc.) sin cambiar una sola línea de la UI.

---

## Decisión

1. Adoptar **`hanzi-writer` (`^3.7.3`)** con `charDataLoader` local leyendo JSONs empaquetados desde `public/hanzi-data/` (copiados en build desde `hanzi-writer-data` únicamente para los caracteres activos del currículo) para garantizar operación 100% offline y atribución limpia en `ATTRIBUTION.md`.
2. Implementar un **motor fonológico y ortográfico puro en TypeScript** (`src/domain/phonology/toneSandhi.ts`, `src/domain/phonology/toneContours.ts`, `src/domain/orthography/pinyinFading.ts`) con 100% de cobertura en tests unitarios.
3. Definir un **esquema de datos canónico validado con `zod`** (`src/data/schemas.ts`) compuesto por cinco entidades desacopladas:
   - `ComponentEntry`: `{ id, glyph, variants, meaningEs, mnemonicEs, roleHint, strokeCount, radicalCode, derivedLexemeIds, visualConfusables }`
   - `LexemeEntry`: `{ id, hanzi, syllables: Array<{ hanzi, initial, final, lexicalTone, yiContext? }>, meaningEs, literalEs, clusterTag, hsk3Level, components: Array<{ componentId, role: 'semantic' | 'phonetic' | 'structural', noteEs }>, exampleSentence: { hanzi, syllables, meaningEs, clozeTargetIndex }, audioKey }`
   - `TonePairDrill`: `{ id, pairKey: '1-1'..'4-0', firstTone, secondTone, hanzi, syllables, meaningEs, isSandhi, sandhiExplanationEs?, difficultyTier: 'anchor' | 'core' | 'confusable', audioKey }`
   - `MicroDialogue`: `{ id, titleEs, situationEs, levelTag, speakers: Array<{ id, name, voiceId }>, turns: Array<{ id, speakerId, chunks: Array<{ text, lexemeId?, syllables, glossEs, extractable }>, translationEs, audioKey }> }`
   - `SpanishPhonologyNote`: `{ id, titleEs, contrastPair, explanationEs, tipEs, exampleAudioKeys }`

---

## Consecuencias

- **Positivas:**
  - Cero dependencia de internet para trazos, descomposición, reglas de *sandhi* o currículo semilla.
  - Separación estricta entre código de la app (MIT) y datos lingüísticos externos (atribuidos en `ATTRIBUTION.md`), evitando contaminación de licencias.
  - Validación automática en tests: ningún microdiálogo puede referenciar un `lexemeId` o `componentId` inexistente, y todo *sandhi* queda verificado por pruebas unitarias.
- **Compromisos:**
  - Al expandir el currículo más allá de los Módulos 0 y 1, habrá que ejecutar el script extractor de `hanzi-writer-data` y el pipeline de audio para los nuevos ítems antes de publicar cada módulo.
