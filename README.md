# C — Aprendizaje de Chino Mandarín Basado en Evidencia Neurocientífica

Aplicación web minimalista, **offline-first** y diseñada desde cero para **hispanohablantes que parten de nivel 0 absoluto**, construida a partir de principios verificados de neurociencia cognitiva, fonología del mandarín y adquisición de segundas lenguas.

> **Filosofía:** Cero gamificación manipuladora (sin rachas punitivas, vidas, puntos XP ni traducciones pasivas aisladas español ↔ pinyin). Cada módulo responde a un mecanismo cognitivo o neurológico documentado en [`docs/01-research.md`](./docs/01-research.md).

---

## Módulos del MVP (Protocolo Diario)

1. **Onboarding Nivel 0 (< 2 min):** Prueba rápida de audio y los 5 tonos de referencia (`T1–T4` + neutro) con contornos visuales y notas específicas para hispanohablantes.
2. **Laboratorio de Tonos (HVPT + Contorno + *Tone Sandhi*):**
   - Entrenamiento adaptativo sobre los **20 pares tonales (`4 × 5`)**, **Simulador interactivo de *Tone Sandhi*** (`不`, `一`, cadenas `T3+T3` con agrupación prosódica) y **mini-drill de pares mínimos para hispanohablantes** (aspiración VOT `b/p`, `d/t`; retroflejas vs. palatales `ch/q`, `sh/x`; vocal `u` vs. `ü`).
   - Rotación de 4 perfiles de hablantes (2 mujeres + 2 hombres), modo **"Solo contorno $F_0$ puro"**, visualización de curva Chao `1–5` en `<canvas>`, modo *shadowing*, mapa de calor `4 × 5`, guía fonológica y **rastreador de pitch por micrófono 100% local (*opt-in*)** con `AudioWorklet` + `pitchy`.
3. **Descomposición de Caracteres (*Chunking* VWFA):**
   - **18 componentes productivos base** → **41 palabras y caracteres derivados** (intersección HSK 3.0 Nivel 1 ∩ frecuencia oral) con filtros por familia semántica, nivel de *fading*, sandhi y clasificación estructural (*Pictograma / Ideograma / Asociativo / Fono-semántico*).
   - **Invarianza tipográfica VWFA (`Sans / Serif / Caligrafía`):** alterna en un clic la tipografía de componentes, palabras y confusables para entrenar reconocimiento fuera de una sola fuente digital.
   - **Entrenador de Confusables Visuales (VWFA):** discriminación rápida sin pinyin en 6 tríos frecuentes (`人/大/天`, `口/日/月`, `马/妈/吗`, `他/她/也`, `门/问/们`, `木/米/水`) con enlace directo al trazado.
   - **Micro-trazado guiado opcional** con `hanzi-writer` funcionando **100% offline** (JSONs locales en `public/hanzi-data/`).
   - ***Progressive Fading* automático del pinyin** por ítem (`Nivel 0 Completo → Nivel 1 Solo pista tonal → Nivel 2 Hanzi puro`).
4. **SRS Multimodal (`ts-fsrs` FSRS-6):**
   - Tarjetas activas (`Audio-first`, `Hanzi con fading`, `Oración con hueco / Cloze`, `Contraste de Sandhi`) con barra segmentada de sesión, **pista de andamiaje (`P`)**, anatomía y palabras relacionadas en tarjeta, **verificación de tono con micrófono 100% local**, **deshacer atómico (`Z`)** y guía de atajos (`?`).
5. **Input Comprensible, Lectura Rápida (`i+1`) y Patrones:**
   - **5 Microdiálogos de supervivencia** con **subrayado sutil de familiaridad FSRS** (`nuevo / frágil / consolidado`), *shadowing* y extracción de *chunks* al SRS.
   - **Lectura Rápida calibrada (`i+1`):** microhistorias de 1–2 min ordenadas dinámicamente según tu cobertura real en FSRS-6 con lectura sincronizada *Follow along*.
   - **6 Patrones gramaticales Nivel 0–1:** seguimiento de dominio individual y ensamblaje activo de oraciones por bloques (18 ejercicios con resolución automática de *tone sandhi*).
6. **Modo Consolidación Nocturna (5 min máx.):**
   - Interfaz oscura cálida de baja carga cognitiva, **cero ítems nuevos**, barra segmentada, atajos de teclado (`Espacio`, `1–3`, `R`) y reactivación tranquila *audio-first* antes del sueño SWS.
7. **Métricas Reales, Perfil Radar de 6 Ejes y Portabilidad Local-First:**
   - **Radar SVG de 6 habilidades neurocognitivas** (*Oído Tonal*, *Sandhi*, *Forma VWFA*, *Sin Pinyin*, *Memoria FSRS-6*, *Patrones y Uso*), tira de ritmo semanal `L–D` sin rachas punitivas, precisión por par tonal, confusión `T2 ↔ T3`, **% de independencia del pinyin**, temas `devand-ui` y **exportar / importar copias JSON validadas con Zod** (compatibles v1 y v2).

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
