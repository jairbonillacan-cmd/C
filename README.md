# C — Aprendizaje de Chino Mandarín Basado en Evidencia Neurocientífica

Aplicación web diseñada desde cero para **hispanohablantes que parten de nivel 0 absoluto**, construida a partir de principios verificados de neurociencia cognitiva, fonología del mandarín y adquisición de segundas lenguas.

> **Filosofía:** Sin gamificación superficial (sin rachas artificiales, vidas ni traducciones aisladas pasivas). Cada decisión de diseño y arquitectura responde a un mecanismo cognitivo o neurológico documentado.

## Estado del Proyecto

- [x] **Fase 0:** Inicialización del repositorio y estructura de trazabilidad (`/docs`).
- [x] **Fase 1:** Investigación neurocientífica y lingüística ([`docs/01-research.md`](./docs/01-research.md)) + PRD ([`docs/02-PRD.md`](./docs/02-PRD.md)).
- [x] **Fase 2:** Investigación tecnológica, ADRs ([`docs/adr/`](./docs/adr)) y plan del MVP ([`docs/03-mvp-plan.md`](./docs/03-mvp-plan.md)).
- [ ] **Fase 3:** Implementación, currículo semilla y verificación integral del MVP.

## Documentación

- [01 — Investigación Neurocientífica, Fonológica y Lingüística](./docs/01-research.md)
- [02 — Product Requirements Document (PRD)](./docs/02-PRD.md)
- [03 — Plan de Implementación y Verificación del MVP](./docs/03-mvp-plan.md)
- **Architecture Decision Records (ADRs):**
  - [ADR-001: Stack tecnológico, estilos (`devand-ui`), build y despliegue](./docs/adr/001-tech-stack.md)
  - [ADR-002: Motor SRS (FSRS-6), *Progressive Fading* e *Interleaving*](./docs/adr/002-srs-engine.md)
  - [ADR-003: Audio multivoz HVPT y análisis de pitch ($F_0$) en tiempo real](./docs/adr/003-audio-and-pitch.md)
  - [ADR-004: Fuentes lingüísticas, datos de mandarín, trazos y *tone sandhi*](./docs/adr/004-mandarin-data-pipeline.md)
  - [ADR-005: Persistencia local-first (IndexedDB/Dexie) y evolución a sync](./docs/adr/005-persistence-and-sync.md)
