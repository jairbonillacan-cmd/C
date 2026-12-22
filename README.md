# C — Aprendizaje de Chino Mandarín Basado en Evidencia Neurocientífica

Aplicación web minimalista, **offline-first** y diseñada desde cero para **hispanohablantes que parten de nivel 0 absoluto hasta Mandarín Básico completo (A2 / HSK 3.0 Niveles 1–2)**, construida a partir de principios verificados de neurociencia cognitiva, fonología del mandarín y adquisición de segundas lenguas.

> **Filosofía:** Cero gamificación manipuladora (sin rachas punitivas, vidas, puntos XP ni traducciones pasivas aisladas español ↔ pinyin). Cada módulo responde a un mecanismo cognitivo o neurológico documentado en [`docs/01-research.md`](./docs/01-research.md) y secuenciado en [`docs/05-basic-curriculum-roadmap.md`](./docs/05-basic-curriculum-roadmap.md).

---

## Ruta de Mandarín Básico (Nivel 0 → A2 Completo · 6 Módulos)

| Módulo | Nivel CEFR / HSK 3.0 | Enfoque principal | Contenido estructurado |
| :--- | :--- | :--- | :--- |
| **M0** | Nivel 0 · Pre-A1 | Cimientos Auditivos y Pinyin | 5 tonos, **66 ejercicios HVPT** (20 pares `4 × 5`), *Tone Sandhi*, **10 pares mínimos español-L1** y tabla Pinyin |
| **M1** | Básico I · A1 inicial | Supervivencia Inmediata | 18 componentes, 41 lexemas, 5 diálogos, 3 lecturas `i+1`, 6 patrones |
| **M2** | Básico II · A1 | Tiempo, Números y Vida Diaria | 6 componentes, 19 lexemas, 2 diálogos, 1 lectura `i+1`, 2 patrones |
| **M3** | Básico III · A1+ | Familia, Números 4–10 y Rutina | 6 componentes, 25 lexemas, 2 diálogos, 2 lecturas `i+1`, 2 patrones (`没有`, horarios) |
| **M4** | Básico IV · A2 inicial | Ciudad, Transporte, Compras y Clima | 6 componentes, 25 lexemas, 2 diálogos, 2 lecturas `i+1`, 2 patrones (`怎么/坐`, `太…了`) |
| **M5** | Básico V · A2 completo | Experiencias, Pasado y Conversación A2 | 6 componentes, 25 lexemas, 2 diálogos, 2 lecturas `i+1`, 4 patrones (`会/可以`, `了/过`, `因为…所以`, `比`) |

**Totales de Mandarín Básico:** **42 componentes productivos**, **135 lexemas HSK 3.0 N1–2**, **13 microdiálogos**, **10 lecturas calibradas `i+1`**, **16 patrones gramaticales (48 ejercicios activos)**, **66 ejercicios HVPT**, **10 pares mínimos** y **12 tríos de confusables visuales VWFA** con **100% de trazos Hanzi offline**.

---

## Módulos de la Aplicación (Protocolo Diario)

1. **Onboarding Nivel 0 (< 2 min):** Prueba rápida de audio y los 5 tonos de referencia (`T1–T4` + neutro) con contornos visuales y notas específicas para hispanohablantes.
2. **Ruta de Niveles (`Ruta` · M0–M5) y Chequeos Multimodales:**
   - Mapa estructurado del progreso real en los 6 módulos (vocabulario estable FSRS-6, independencia del pinyin, patrones, diálogos y precisión tonal), **sin candados punitivos**.
   - **Foco activo de cola SRS:** alterna en un clic entre **Progresivo (`M1→M5`)** o enfocar un módulo concreto (`M1`..`M5`).
   - **Chequeo de nivel (5 preguntas) por módulo:** evaluación diagnóstica multimodal (tono/sandhi, Hanzi puro sin pinyin, estructura sintáctica y *cloze* contextual) con retroalimentación por habilidad y cero penalizaciones.
3. **Laboratorio de Tonos (HVPT + Contorno + *Tone Sandhi*):**
   - **66 ejercicios HVPT reales** (≥ 3 palabras distintas por cada uno de los **20 pares tonales `4 × 5`**), **Simulador interactivo de *Tone Sandhi*** (`不`, `一`, cadenas `T3+T3`), **10 pares mínimos** (`b/p`, `d/t`, `g/k`, `z/c`, `ch/q`, `sh/x`, `zh/j`, `r/l`, `u/ü`, `en/eng`) y **Tabla Pinyin interactiva (`T1–T4`)**.
   - Rotación de 4 perfiles de hablantes (2 mujeres + 2 hombres), 3 velocidades (`0.8× / 1× / 1.15×`), modo **"Solo contorno $F_0$ puro"**, curva Chao `1–5` en `<canvas>`, *shadowing*, mapa de calor `4 × 5` y **rastreador de pitch por micrófono 100% local (*opt-in*)** con `AudioWorklet` + `pitchy`.
4. **Descomposición de Caracteres (*Chunking* VWFA — M1–M5):**
   - **42 componentes productivos** → **135 palabras y caracteres derivados** con **búsqueda instantánea**, filtros por módulo (`Todos | M1–M5`), familia semántica (`Familia`, `Ciudad y clima`, `Conectores`, etc.), *fading* y sandhi.
   - **Invarianza tipográfica VWFA (`Sans / Serif / Caligrafía`)**, clasificación etimológica y **12 tríos de Confusables Visuales (VWFA)**.
   - **Micro-trazado guiado y modo memoria activa** con `hanzi-writer` **100% offline** (JSONs locales en `public/hanzi-data/`).
   - ***Progressive Fading* automático del pinyin** por ítem (`Nivel 0 Completo → Nivel 1 Solo pista tonal → Nivel 2 Hanzi puro`).
5. **SRS Multimodal (`ts-fsrs` FSRS-6):**
   - Tarjetas activas (`Audio-first`, `Hanzi con fading`, `Oración con hueco / Cloze`, `Contraste de Sandhi`) ordenadas progresivamente `M1→M5` con **foco por módulo**, modo 1 clic **"Reforzar tarjetas frágiles"** (lapsos o calificación *Otra vez*), pista de andamiaje (`P`), anatomía, verificación tonal con micrófono local, deshacer atómico (`Z`) y atajos (`?`).
6. **Input Comprensible, Lectura Rápida (`i+1`) y Patrones:**
   - **13 Microdiálogos (M1–M5)** con filtro por módulo, subrayado sutil de familiaridad FSRS, *shadowing* y extracción de *chunks* al SRS.
   - **10 Lecturas Rápidas calibradas (`i+1`):** microhistorias ordenadas según tu cobertura real en FSRS-6 con lectura sincronizada *Follow along* y filtro por módulo.
   - **16 Patrones gramaticales (48 ejercicios):** filtro `M1–M5`, seguimiento de dominio individual y ensamblaje activo por bloques con resolución automática de *tone sandhi*.
7. **Modo Consolidación Nocturna (5 min máx.):**
   - Interfaz oscura cálida de baja carga cognitiva, **cero ítems nuevos**, atajos de teclado (`Espacio`, `1–3`, `R`) y reactivación tranquila *audio-first* antes del sueño SWS.
8. **Métricas Reales, Radar de 6 Ejes, Pronóstico FSRS y Portabilidad Local-First:**
   - **Radar SVG de 6 habilidades neurocognitivas**, **pronóstico de carga FSRS-6 a 7 días**, diagnóstico del motor de audio local, tira semanal `L–D` sin rachas punitivas, temas `devand-ui` y **exportar / importar copias JSON validadas con Zod** (compatibles v1 y v2).

---

## Instalación y Uso Local

### Requisitos
- **Node.js `>= 24.0.0`** (requerido por `ts-fsrs@6.x`) y `npm`.
- Acceso autenticado a GitHub para instalar la dependencia de diseño [`jairbonillacan-cmd/devand-ui`](https://github.com/jairbonillacan-cmd/devand-ui).

### Comandos principales

```bash
# 1. Instalar dependencias (incluye devand-ui, ts-fsrs, dexie, hanzi-writer, pitchy)
npm install

# 2. Sincronizar los datos de trazos offline desde hanzi-writer-data a public/hanzi-data/
npm run sync:hanzi

# 3. Iniciar servidor de desarrollo
npm run dev
```

### Verificación, pruebas y compilación

```bash
# Validación estricta de tipos TypeScript
npm run typecheck

# Suite de tests unitarios e integración (Vitest + fake-indexeddb + Testing Library)
npm test

# Build de producción (PWA + Cloudflare Workers Static Assets en dist/)
npm run build
```

### Pipeline opcional de audio neural pregenerado (Kokoro-82M Apache 2.0)
La aplicación cuenta con una cadena de audio resiliente de 3 niveles (`Clips pregenerados → Web Speech API multivoz zh-CN → Sintetizador Web Audio F0`). Para pregenerar clips neurales estáticos de los 4 hablantes en `public/audio/`:

```bash
pip install kokoro-onnx soundfile
# Colocar kokoro-v1.0.onnx y voices-v1.0.bin (Apache 2.0) en scripts/audio/models/
python scripts/audio/generate-audio.py
```

### Despliegue (Cloudflare Workers con Static Assets)
El repositorio incluye [`wrangler.jsonc`](./wrangler.jsonc) configurado para servir `dist/` como SPA estática desde Cloudflare Workers (`npx wrangler deploy` tras `npm run build`).

---

## Documentación y Trazabilidad (`/docs`)

- [01 — Investigación Neurocientífica, Fonológica y Lingüística](./docs/01-research.md)
- [02 — Product Requirements Document (PRD)](./docs/02-PRD.md)
- [03 — Plan de Implementación y Verificación del MVP](./docs/03-mvp-plan.md)
- [04 — Benchmark de Producto: Lemma (`trylemma.io`) y Síntesis](./docs/04-trylemma-benchmark.md)
- [05 — Mapa Curricular Completo de Mandarín Básico (Nivel 0 → A2 · M0–M5)](./docs/05-basic-curriculum-roadmap.md)
- **Architecture Decision Records (ADRs):**
  - [ADR-001: Stack tecnológico, estilos (`devand-ui`), build y despliegue](./docs/adr/001-tech-stack.md)
  - [ADR-002: Motor SRS (FSRS-6), *Progressive Fading* e *Interleaving*](./docs/adr/002-srs-engine.md)
  - [ADR-003: Audio multivoz HVPT y análisis de pitch ($F_0$) en tiempo real](./docs/adr/003-audio-and-pitch.md)
  - [ADR-004: Fuentes lingüísticas, datos de mandarín, trazos y *tone sandhi*](./docs/adr/004-mandarin-data-pipeline.md)
  - [ADR-005: Persistencia local-first (IndexedDB/Dexie) y evolución a sync](./docs/adr/005-persistence-and-sync.md)
- [ATTRIBUTION.md](./ATTRIBUTION.md) — Licencias y atribuciones de recursos abiertos.
