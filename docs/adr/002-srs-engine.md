# ADR-002: Motor de Repetición Espaciada (SRS), Modelo de Estados, *Progressive Fading* e *Interleaving*

- **Estado:** Propuesto (pendiente de aprobación en Checkpoint 2)
- **Fecha:** 2026-12-21
- **Alineación PRD:** FR-06 (*Progressive Fading*), FR-07 (SRS multimodal e intercalado), FR-09 (Modo Consolidación Nocturna), Sección 8 (Métricas reales de retención y estabilidad).

---

## Contexto

El núcleo de memoria del proyecto **C** exige cuatro capacidades simultáneas que los algoritmos SRS clásicos no cubren adecuadamente:
1. **Calibración probabilística real** de estabilidad ($S$), dificultad ($D$) y recuperabilidad ($R$) para proyectar retención (~90%) sin caer en *ease hell*.
2. **Soporte nativo para repasos en el mismo día (*same-day reviews*)**, imprescindible para que el **Modo Consolidación Nocturna (5 min)** reactive trazas vistas esa mañana sin corromper los intervalos de largo plazo.
3. **Acoplamiento determinístico con el *Progressive Fading* del pinyin**, donde el nivel de ayuda visual (`0 = Completo → 1 = Solo pista tonal → 2 = Oculto`) evoluciona automáticamente por ítem según su estabilidad real.
4. **Cola multimodal con intercalado inteligente (*interleaving*)**, mezclando tarjetas *Audio-first*, *Cloze*, *Hanzi con fading* y *Sandhi* sin presentar bloques consecutivos redundantes ni de alta interferencia semántica.

---

## Opciones Evaluadas

### 1. Motor de cálculo SRS
- **Opción A — `ts-fsrs` (`6.0.x`, oficial de `open-spaced-repetition`) configurado en modelo `FSRS-6`**
  - *Pros:* Implementación oficial en TypeScript puro con tipado estricto y respaldo directo de la comunidad de FSRS. Soporta `FSRS-6` (21 parámetros `w0–w20`, incluyendo dinámica `w17–w19` para *same-day reviews* y decaimiento entrenable `w20`) y `FSRS-7`, incluye *fuzzing*, pasos de aprendizaje (`learningSteps`), cálculo de `retrievability` y previsualización de los 4 grados (`Again`, `Hard`, `Good`, `Easy`). Compatible con Node `>=24` (disponible en el entorno actual) y 100% ejecutable en navegador sin WASM.
  - *Contras:* Dependencia externa (aunque ligera, MIT y sin dependencias pesadas de red).
- **Opción B — `fsrs-rs` compilado a WebAssembly (WASM)**
  - *Pros:* Permite entrenar/optimizar parámetros por usuario en el navegador con máxima velocidad.
  - *Contras:* Añade complejidad de carga WASM innecesaria para un MVP donde los usuarios nuevos aún no tienen >1,000 repasos históricos para reentrenar pesos; los pesos por defecto de FSRS-6 ya superan ampliamente a SM-2.
- **Opción C — Implementación propia de FSRS-6 desde cero**
  - *Pros:* Cero dependencias.
  - *Contras:* Alto riesgo de bugs sutiles en fórmulas de estabilidad, *same-day reviews*, límites numéricos y compatibilidad futura con el optimizador oficial.
- **Opción D — Algoritmo SM-2 clásico**
  - *Pros:* Trivial de implementar (~30 líneas).
  - *Contras:* Descartado por evidencia empírica (`docs/01-research.md`): RMSE ~15–16%+ frente a ~5% en FSRS, *ease hell*, sin modelo probabilístico de recuperabilidad $R(t,S)$ ni soporte formal de *same-day*.

---

## Decisión

Adoptar **`ts-fsrs` (`^6.0.0`) configurado explícitamente en `FSRS-6`** (retención objetivo por defecto `desiredRetention = 0.90`, `enableFuzz = true`, pasos iniciales breves `learningSteps = ['1m', '10m']`) encapsulado tras un módulo de dominio puro (`src/domain/srs/`) que agrega:

### 1. Modelo de Tarjetas Multimodales y Estados
Cada ítem del currículo (`itemId`: componente, lexema o *chunk* extraído) genera tarjetas diferenciadas por modalidad (`modality`), nunca traducción aislada español ↔ pinyin:
- `audio_comprehension`: **Audio-first** → significado + reconocimiento del hanzi.
- `hanzi_fading`: **Hanzi (en su nivel actual de *fading*)** → lectura tonal + significado.
- `cloze_context`: **Oración natural con hueco** → recuperación/selección del *chunk* en contexto.
- `sandhi_contrast`: **Contraste de *tone sandhi*** (solo para ítems con `T3+T3`, `不` o `一`).

Cada tarjeta almacena el estado estándar FSRS (`state`: `New | Learning | Review | Relearning`, `due`, `stability`, `difficulty`, `reps`, `lapses`, `lastReview`) más metadatos propios (`itemId`, `modality`, `clusterTag`, `introducedAt`, `lastSessionType`).

### 2. Regla Determinística de *Progressive Fading* del Pinyin
El nivel de *fading* se calcula a nivel de **ítem léxico** (combinando la estabilidad y salud de sus tarjetas `hanzi_fading` / `cloze_context`) mediante una función pura `computeFadingLevel(card)`:

| `fadingLevel` | Visualización del anverso | Condición de entrada | Regla de retroceso |
| :---: | :--- | :--- | :--- |
| **0 — Completo** | Hanzi + pinyin con marca tonal + audio | Ítem nuevo, `reps < 2` o `stability < 1.5` días | Si sufre ≥ 2 lapsos consecutivos en Nivel 1 |
| **1 — Solo pista tonal** | Hanzi + indicador de tono (contorno/símbolo + color accesible, **sin letras latinas**) | `reps >= 2` y `1.5 <= stability < 7` días | Si sufre un lapso (*Again*) estando en Nivel 2 (descenso suave, nunca reseteo brutal) |
| **2 — Oculto (Hanzi puro)** | Únicamente hanzi (pinyin solo como *feedback* diferido tras responder) | `reps >= 4`, `stability >= 7` días y último repaso sin lapso | Retrocede a Nivel 1 ante un lapso (*Again*) |

### 3. Lógica de *Interleaving* (Práctica Intercalada)
El planificador de cola (`src/domain/srs/interleaver.ts`) sigue evidencia de Nakata & Suzuki (2019):
1. **Micro-bloqueo inicial para tarjetas `New`:** Al introducir conceptos totalmente nuevos del día (máx. 4–5 ítems nuevos por lote), se permiten 1–2 exposiciones iniciales antes de mezclarlas con la cola de repaso.
2. **Restricciones duras de intercalado en `Review`/`Relearning`:**
   - **Separación de hermanos (*sibling burying* / espaciado intra-sesión):** Dos tarjetas del mismo `itemId` (p. ej. `audio_comprehension` y `hanzi_fading` de la misma palabra) nunca aparecen con menos de `3` tarjetas de separación (o se difieren al día siguiente si ya se completó una modalidad de revisión larga).
   - **Diversidad de modalidad y clúster semántico:** Se penaliza colocar consecutivamente dos tarjetas del mismo `clusterTag` (ej. dos pronombres o dos bebidas seguidas) o más de 2 tarjetas seguidas de la misma modalidad, usando un algoritmo voraz con ventana de selección (*lookahead window* = 6) determinístico y testeable.

### 4. Regla del Modo Consolidación Nocturna (5 min)
El selector nocturno (`selectNightConsolidationQueue`) filtra exclusivamente tarjetas cuyo `lastReview` o `introducedAt` corresponde al **día local actual**, priorizando: (1) ítems con algún lapso hoy, (2) ítems nuevos introducidos hoy, (3) ítems con menor `stability` vistos hoy; con un tope estricto de **12 tarjetas o 5 minutos**, forzando presentación tranquila *audio-first* y registrando la revisión como *same-day review* en FSRS-6 (`w17–w19`) y en `reviewLogs` con `sessionType: 'night'` para medir la retención real al día siguiente (D+1).

---

## Consecuencias

- **Positivas:**
  - Toda la lógica SRS, *Progressive Fading* e *Interleaving* vive en funciones puras de TypeScript, 100% cubiertas por pruebas unitarias determinísticas (con reloj inyectable `now: Date`).
  - Se registran `reviewLogs` estructurados con formato compatible con `open-spaced-repetition`, dejando la puerta abierta a optimizar pesos FSRS personalizados cuando el usuario acumule historial suficiente post-MVP.
- **Compromisos:**
  - `ts-fsrs@6.x` requiere Node `>=24` en desarrollo/build/tests (verificado: el entorno ejecuta Node `26.13.0`); se declarará explícitamente en `package.json` (`engines.node`).
