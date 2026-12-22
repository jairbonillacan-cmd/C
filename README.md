# C — Aprendizaje de Chino Mandarín Basado en Evidencia Neurocientífica

Aplicación web minimalista, **offline-first** y diseñada desde cero para **hispanohablantes que parten de nivel 0 absoluto**, construida a partir de principios verificados de neurociencia cognitiva, fonología del mandarín y adquisición de segundas lenguas.

> **Filosofía:** Cero gamificación manipuladora (sin rachas punitivas, vidas, puntos XP ni traducciones pasivas aisladas español ↔ pinyin). Cada módulo responde a un mecanismo cognitivo o neurológico documentado en [`docs/01-research.md`](./docs/01-research.md).

---

## Módulos del MVP (Protocolo Diario)

1. **Onboarding Nivel 0 (< 2 min):** Prueba rápida de audio y los 5 tonos de referencia (`T1–T4` + neutro) con contornos visuales y notas específicas para hispanohablantes.
2. **Laboratorio de Tonos (HVPT + Contorno + *Tone Sandhi*):**
   - **46 ejercicios HVPT reales** (≥ 2 palabras distintas por cada uno de los **20 pares tonales `4 × 5`** para generalización perceptual real), **Simulador interactivo de *Tone Sandhi*** (`不`, `一`, cadenas `T3+T3`), **mini-drill de pares mínimos** (`b/p`, `d/t`, `ch/q`, `sh/x`, `u/ü`) y **Tabla Pinyin interactiva (`T1–T4`)** para hispanohablantes.
   - Rotación de 4 perfiles de hablantes (2 mujeres + 2 hombres), 3 velocidades (`0.8× / 1× / 1.15×`), modo **"Solo contorno $F_0$ puro"**, curva Chao `1–5` en `<canvas>`, modo *shadowing*, mapa de calor `4 × 5` y **rastreador de pitch por micrófono 100% local (*opt-in*)** con `AudioWorklet` + `pitchy`.
3. **Descomposición de Caracteres (*Chunking* VWFA — Módulos 1 y 2):**
   - **24 componentes productivos** → **60 palabras y caracteres derivados** (HSK 3.0 Nivel 1–2 ∩ frecuencia oral) con **búsqueda instantánea** (hanzi, pinyin sin tonos o español), filtros por módulo (`M1/M2`), familia semántica, *fading* y sandhi.
   - **Invarianza tipográfica VWFA (`Sans / Serif / Caligrafía`)** y clasificación etimológica (*Pictograma / Ideograma / Asociativo / Fono-semántico*).
   - **Entrenador de Confusables Visuales (VWFA):** discriminación rápida sin pinyin en 6 tríos frecuentes (`人/大/天`, `口/日/月`, `马/妈/吗`, `他/她/也`, `门/问/们`, `木/米/水`) con enlace directo al trazado.
   - **Micro-trazado guiado y modo memoria activa ("Probar sin silueta")** con `hanzi-writer` **100% offline** (JSONs locales en `public/hanzi-data/`).
   - ***Progressive Fading* automático del pinyin** por ítem (`Nivel 0 Completo → Nivel 1 Solo pista tonal → Nivel 2 Hanzi puro`).
4. **SRS Multimodal (`ts-fsrs` FSRS-6):**
   - Tarjetas activas (`Audio-first`, `Hanzi con fading`, `Oración con hueco / Cloze`, `Contraste de Sandhi`) con barra segmentada de sesión, **pista de andamiaje (`P`)**, anatomía y palabras relacionadas en tarjeta, **verificación de tono con micrófono 100% local**, **deshacer atómico (`Z`)**, presupuesto configurable de tarjetas nuevas (`3/5/8/10`) y guía de atajos (`?`).
5. **Input Comprensible, Lectura Rápida (`i+1`) y Patrones:**
   - **7 Microdiálogos de supervivencia (Módulos 1 y 2)** con **subrayado sutil de familiaridad FSRS** (`nuevo / frágil / consolidado`), *shadowing* y extracción de *chunks* al SRS.
   - **4 Lecturas Rápidas calibradas (`i+1`):** microhistorias ordenadas dinámicamente según tu cobertura real en FSRS-6 con lectura sincronizada *Follow along*.
   - **8 Patrones gramaticales (24 ejercicios):** seguimiento de dominio individual y ensamblaje activo de oraciones por bloques con resolución automática de *tone sandhi*.
6. **Modo Consolidación Nocturna (5 min máx.):**
   - Interfaz oscura cálida de baja carga cognitiva, **cero ítems nuevos**, barra segmentada, atajos de teclado (`Espacio`, `1–3`, `R`) y reactivación tranquila *audio-first* antes del sueño SWS.
7. **Métricas Reales, Radar de 6 Ejes, Pronóstico FSRS y Portabilidad Local-First:**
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
- **Architecture Decision Records (ADRs):**
  - [ADR-001: Stack tecnológico, estilos (`devand-ui`), build y despliegue](./docs/adr/001-tech-stack.md)
  - [ADR-002: Motor SRS (FSRS-6), *Progressive Fading* e *Interleaving*](./docs/adr/002-srs-engine.md)
  - [ADR-003: Audio multivoz HVPT y análisis de pitch ($F_0$) en tiempo real](./docs/adr/003-audio-and-pitch.md)
  - [ADR-004: Fuentes lingüísticas, datos de mandarín, trazos y *tone sandhi*](./docs/adr/004-mandarin-data-pipeline.md)
  - [ADR-005: Persistencia local-first (IndexedDB/Dexie) y evolución a sync](./docs/adr/005-persistence-and-sync.md)
- [ATTRIBUTION.md](./ATTRIBUTION.md) — Licencias y atribuciones de recursos abiertos.
