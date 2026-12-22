# 04 — Benchmark de Producto: Lemma (`trylemma.io`) y Síntesis para Proyecto C

**Fecha:** 2026-12-22  
**Fuente analizada:** Inspección directa en navegador de `https://www.trylemma.io/` (`/`, `/en`, `/en/learn-chinese`, `/en/blog`, cursos abiertos sin cuenta `/es/curso/chino-desde-cero/pinyin-y-tonos` y `/es/curso/chino-desde-cero/caracteres-y-trazos`) + documentación pública.

---

## 1. Qué es Lemma (`trylemma.io`) y qué resuelve bien

**Lemma** ("Your personal language coach") es una web app adaptativa de aprendizaje de idiomas (incluyendo chino mandarín alineado a HSK 3.0) que rompe explícitamente con el modelo de cursos estáticos y rachas tipo Duolingo:

- **Perfil multidimensional de 6 habilidades:** en lugar de un nivel genérico o XP, mapea fortalezas y debilidades en un gráfico radar (`Vocabulary`, `Grammar`, `Reading`, `Writing`, `Listening`, `Speaking`).
- **Anti-gamificación real:** rechaza las rachas punitivas; muestra actividad semanal tranquila (`L–D`) y metas reales de dominio.
- **Quick Practice (lectura y escucha calibrada):** microtextos breves con audio sincronizado (`Follow along`), control de velocidad, toggle de pinyin y **subrayado sutil punteado** para distinguir palabras desconocidas o frágiles sin ensuciar la página.
- **Ayudas contextuales dentro de la tarjeta SRS:** pista (*lightbulb*), ejemplos extra, explicación y grabación de micrófono para comprobar pronunciación sin abandonar la sesión.
- **Entrenamiento por patrones gramaticales (`Train`):** lista de estructuras concretas con porcentaje de dominio individual y práctica activa de producción.
- **Curso abierto de caracteres (`caracteres-y-trazos`):** clasificación estructural (pictogramas, ideogramas, compuestos asociativos y fono-semánticos) y **comparador interactivo de tipografías (`Sans / Serif / Caligrafía`)** sobre el mismo carácter para que el alumno reconozca hanzi reales fuera de una sola fuente digital.
- **Estética editorial libre de distracciones:** barra segmentada de progreso de sesión y acentos cromáticos suaves por modalidad de estudio.

---

## 2. Matriz de Decisiones: Qué adoptamos, qué adaptamos y qué rechazamos

Cada decisión pasa por los filtros obligatorios de **Proyecto C** ([`docs/01-research.md`](./01-research.md), [`docs/02-PRD.md`](./02-PRD.md) y ADRs `001–005`): rigor neurocientífico, arquitectura **100% local-first / offline-first** y cero dependencia de cuentas o APIs de pago.

| Elemento de Lemma (`trylemma.io`) | Decisión en Proyecto C | Justificación neurocientífica y arquitectónica |
|---|---|---|
| **Gráfico Radar de 6 dimensiones** | **Adoptar (100% local)** | Reemplaza métricas de vanidad por un perfil real derivado de IndexedDB: *Oído Tonal HVPT*, *Sandhi*, *Forma VWFA*, *Independencia del Pinyin*, *Memoria FSRS-6* y *Patrones/Contexto*. |
| **Subrayado de familiaridad en lectura + *Quick Practice* calibrado** | **Adoptar y adaptar (`i+1` FSRS)** | Muestra subrayados discretos según estabilidad real de FSRS-6 (`nuevo / frágil / sólido`) y selecciona automáticamente microlecturas de 1–2 min con cobertura óptima (`70–95%` conocido) + *Follow along* sincronizado y extracción de *chunks* al SRS. |
| **Comparador de tipografías (`Sans / Serif / Caligrafía`) + tipo de formación del carácter** | **Adoptar (invarianza VWFA)** | Entrenar reconocimiento visual en múltiples tipografías produce **invarianza perceptual en la VWFA** (análogo visual del HVPT auditivo) sin sobrecargar con caligrafía obligatoria. |
| **Ayudas en tarjeta SRS (`Pista`, `Descomposición`, `Micrófono F0`)** | **Adoptar (100% local)** | El *scaffolding* gradual (pista de componentes/tonos antes de revelar) reduce bloqueos improductivos; la verificación de voz reutiliza `AudioWorklet + Pitchy` 100% en navegador sin enviar audio a servidores. |
| **Dominio por patrones gramaticales (`Train`)** | **Adoptar (ensamblaje de *chunks*)** | Practicar 6 patrones estructurales de Nivel 0–1 (`S+是+N`, `S+很+Adj`, `吗`, `不`, `想/要`, `一+个`) mediante **construcción activa de oraciones por bloques** fortalece la sintaxis sin traducción mecánica aislada. |
| **Barra de progreso segmentada + acentos calmados por modo + actividad semanal `L–D`** | **Adoptar (sin rachas)** | Aumenta la orientación espacial y reduce la carga cognitiva durante la sesión; la tira semanal muestra solo puntos de presencia de la semana en curso, **sin contador de rachas ni castigos**. |
| **Novelas con LLM en la nube / Chat libre con IA / Coach flotante / Suscripción** | **Rechazar en MVP** | Rompe ADR-005 (offline-first sin cuentas ni llaves API) y en Nivel 0 el chat abierto con LLM genera sobrecarga cognitiva y riesgo de alucinaciones tonales/gramaticales. |
| **Cuenta regresiva a examen ("188 días restantes")** | **Rechazar** | Introduce presión artificial innecesaria para un principiante absoluto en fase de reentrenamiento auditivo. |

---

## 3. Plan de Integración Técnica (Zero Breaking Changes)

1. **Persistencia `Dexie` v2 (`src/services/storage/dexieRepository.ts`):** añade tabla `patternAttempts` con migración transparente y compatibilidad retroactiva con respaldos JSON v1 en `backupService.ts`.
2. **Módulos puros de dominio:**
   - `src/domain/metrics/skillRadar.ts`: radar de 6 ejes + tira semanal `L–D` (sin rachas).
   - `src/domain/orthography/familiarity.ts`: estado de familiaridad real por lexema/chunk desde FSRS-6.
   - `src/data/module1-patterns.ts`: 6 patrones gramaticales (18 ejercicios de construcción) + 4 microlecturas calibradas *Quick Practice* con cobertura `i+1` calculada dinámicamente.
3. **Componentes UI sobre `devand-ui`:**
   - `SkillRadarChart.tsx` (SVG accesible) y `SegmentedProgressBar.tsx`.
   - Selector `Sans / Serif / Caligrafía` + píldoras etimológicas en `CharactersView.tsx` y `VisualConfusablesDrill.tsx`.
   - `Pista (P)`, `Anatomía relacionada` y `Tu voz (F0 local)` dentro de `SrsSessionView.tsx`.
   - Subrayados de familiaridad + pestañas **Lectura Rápida (`i+1`)** (`QuickPracticeReader.tsx`) y **Patrones** (`GrammarPatternsView.tsx`) dentro de `DialoguesView.tsx`.
   - Atajos de teclado completos en `NightConsolidationView.tsx` (`Espacio/Enter`, `1–3`, `R`).
