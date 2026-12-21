# ADR-001: Selección del Stack Tecnológico, Sistema de Estilos, Build y Despliegue

- **Estado:** Propuesto (pendiente de aprobación en Checkpoint 2)
- **Fecha:** 2026-12-21
- **Alineación PRD:** NFR-01 (latencia < 150 ms), NFR-02 (WCAG 2.2 AA + `prefers-reduced-motion`), NFR-03 (móvil y escritorio), NFR-05 (offline-first PWA), Principios de UX (baja carga cognitiva, sistema atómico `devand-ui`).

---

## Contexto

El proyecto **C** es una aplicación web altamente interactiva, local-first y orientada a sesiones diarias de 30–40 min más microsesiones nocturnas de 5 min. Combina cinco vistas fuertemente acopladas por estado compartido (Laboratorio HVPT + mapa de calor `4×5`, Descomposición de caracteres + micro-trazado SVG, Cola SRS multimodal con *Progressive Fading* dinámico, Microdiálogos comprensibles con extracción de *chunks*, y Modo Consolidación Nocturna + Métricas).

Además, debe integrarse de forma limpia y sostenible con:
1. El sistema de diseño atómico y de animaciones **`devand-ui`** (capas CSS `@layer`, 19 temas `light-dark()`, modales `<dialog closedby="any">` con `liquid-goo`/`radial-origin` y helpers DOM ESM con `cleanup()`).
2. Librerías imperativas de DOM/Audio/SVG (`hanzi-writer`, Web Audio API / `AudioWorklet`, `<canvas>` para contornos $F_0$).
3. Estándares web modernos (**Modern Web Guidance**) y endurecimiento de seguridad (**Cloudflare Security Audit**).

---

## Opciones Evaluadas

### 1. Lenguaje
- **Opción A — TypeScript (modo `strict`)**
  - *Pros:* Seguridad de tipos en todo el dominio crítico (esquemas FSRS, matriz de 20 pares tonales, reglas de *tone sandhi*, estados de *progressive fading*, tipos oficiales incluidos en `ts-fsrs`, `dexie`, `hanzi-writer` y `devand-ui/src/js/index.d.ts`). Reduce errores silenciosos en lógica lingüística y migraciones de IndexedDB.
  - *Contras:* Paso adicional de verificación de tipos (`tsc --noEmit`) durante desarrollo/CI.
- **Opción B — JavaScript (ESM + JSDoc)**
  - *Pros:* Sin paso de compilación de tipos.
  - *Contras:* Mayor fragilidad al evolucionar esquemas complejos (tarjetas multimodales, logs SRS, descomposición fono-semántica) y menor ergonomía en refactorizaciones.

### 2. Framework Web (SPA / PWA)
Evaluado sobre el ecosistema vigente en 2026 (todos compatibles con Vite 8):

| Criterio | React 19 (`19.3.x`) | Svelte 5 (`5.63.x`, Runes) | SolidJS (`2.0.x`) | Vanilla TS + Web Components |
| :--- | :--- | :--- | :--- | :--- |
| **Tamaño base (min+gz)** | ~42 KB | ~3–7 KB | ~7–8 KB | ~0 KB |
| **Integración con `devand-ui`** | **Excelente** (recetas oficiales documentadas en `devand-ui` con `useEffect` + `cleanup()`) | Muy buena (`use:action`), requiere wrappers propios | Buena (`onMount`/`onCleanup`), menos ejemplos | Nativa, pero sincronización manual |
| **Librerías imperativas (`hanzi-writer`, Canvas $F_0$)** | Muy madura vía `useRef` + `useEffect` (Canvas a 60 fps fuera del ciclo VDOM) | Excelente con acciones DOM | Excelente, sin VDOM | Manual |
| **Ecosistema TypeScript y Testing** | **Líder:** `tsc --noEmit` estándar, Vitest + Testing Library maduro | Muy bueno, requiere `svelte-check` | Bueno, comunidad más reducida | Estándar, más código repetitivo |
| **Velocidad de iteración MVP y contribución pública** | **Muy alta** (estándar universal en repos públicos) | Alta | Media-Alta (curva en reactividad fina) | Baja al coordinar 5 módulos con estado compartido |

### 3. Sistema de Estilos y UI
- **Opción A — `devand-ui` + CSS moderno modular (`@layer app`) sin Tailwind**
  - *Pros:* `devand-ui` ya provee 10 capas `@layer` estrictamente ordenadas (`tokens`, `themes`, `atomic`, `presets`, `motion`, `nav`, `components`, `utilities`), 19 temas claro/oscuro vía `light-dark()`, utilidades atómicas, botones, tabs, toasts, modales top-layer con física *spring*/*liquid-goo* y soporte `prefers-reduced-motion` y `forced-colors`. Agregar un framework CSS adicional sería redundante y aumentaría el tamaño del bundle.
  - *Contras:* Requiere respetar disciplinadamente los tokens `--md-sys-color-*` y las capas `@layer` de `devand-ui`.
- **Opción B — Tailwind CSS v4 + `devand-ui`**
  - *Pros:* Utilidades rápidas adicionales.
  - *Contras:* Duplica la capa atómica ya existente en `devand-ui/atomic.css` y añade complejidad de configuración innecesaria para un MVP minimalista.

### 4. Herramienta de Build, PWA y Testing
- **Build:** **Vite 8 (`8.4.x`)** + `@vitejs/plugin-react@6.x` — arranque instantáneo, ESM nativo, build rápido con soporte completo para `AudioWorklet` y Web Workers.
- **PWA / Offline:** **`vite-plugin-pwa@2.x`** (Workbox, compatible con Vite 8) — precache automático del shell, datos semilla y audios pregenerados para funcionamiento 100% offline.
- **Testing:** **Vitest (`5.1.x`)** (mismo grafo de Vite, rápido y sin duplicar configuración) + `@testing-library/react` + `fake-indexeddb` + pruebas E2E en navegador real.
- **Validación de esquemas en runtime:** **`zod@4.x`** para validar datos del currículo y archivos JSON importados por el usuario (NFR-06).

### 5. Estrategia de Despliegue
Evaluación del panorama 2026:
- **Cloudflare Workers con Static Assets** (estándar oficial de Cloudflare, reemplazando a Cloudflare Pages que pasó a modo mantenimiento): sirve el `dist/` estático desde el edge global sin costo por solicitudes estáticas, soporta fallback SPA nativo (`not_found_handling: "single-page-application"`), y permite añadir rutas API / D1 / R2 en el futuro en el mismo despliegue sin migrar de plataforma.
- **Vercel / GitHub Pages:** Excelentes alternativas 100% compatibles al generar un build estático estándar en `dist/`.

---

## Decisión

1. **Lenguaje:** **TypeScript (`strict: true`)** sobre ESM.
2. **Framework UI:** **React 19 (`react@19.x`)** sobre **Vite 8 (`vite@8.x`)**.
   - *Justificación frente al tamaño de bundle:* La diferencia de ~35 KB gz frente a Svelte 5 representa menos del 2% del peso total cacheado de la PWA (dominado por los audios multivoz HVPT y trazos de hanzi), mientras que React 19 ofrece integración oficial documentada con `devand-ui`, verificación estándar con `tsc`, pruebas sumamente maduras y máxima accesibilidad para contribuidores en el repositorio público `C`. El renderizado en vivo del contorno $F_0$ a 60 fps correrá en `<canvas>` fuera del ciclo de reconciliación de React.
3. **Estilos y animaciones:** **`devand-ui`** (`github:jairbonillacan-cmd/devand-ui`) importando `devand-ui/reset.css` (ya que no usamos Tailwind/Preflight) + `devand-ui/styles.css`, complementado por hojas CSS modulares del dominio dentro de `@layer app` siguiendo **Modern Web Guidance**.
4. **Offline & PWA:** **`vite-plugin-pwa`** con estrategia de precache para el currículo semilla y los clips de audio.
5. **Testing y calidad:** **Vitest** + **Testing Library** + `tsc --noEmit` + validación en navegador real.
6. **Despliegue objetivo:** Build estático estándar en `dist/` con configuración lista para **Cloudflare Workers (Static Assets)** (`wrangler.jsonc`), manteniendo portabilidad total a cualquier hosting estático.

---

## Consecuencias

- **Positivas:**
  - Velocidad alta de iteración en la Fase 3 con tipado extremo a extremo entre dominio (`ts-fsrs`, sandhi, datos), persistencia (`dexie`) y UI (`react` + `devand-ui`).
  - Integración limpia de las 19 paletas y del tema oscuro suave para el **Modo Consolidación Nocturna** usando `initTheme()` de `devand-ui`.
  - Ruta directa a sincronización backend futura (Cloudflare Workers + D1) sin reescribir ni migrar el despliegue.
- **Compromisos y mitigaciones:**
  - Toda invocación a helpers imperativos de `devand-ui` (`initTheme`, `initPrettyTabs`, `wireAccessibleDialog`, `createToastHost`) y `hanzi-writer` debe encapsularse en hooks React con su `cleanup()` en el retorno de `useEffect` para prevenir fugas de listeners.
  - Dado que `devand-ui` vive en un repositorio privado (`github:jairbonillacan-cmd/devand-ui`), la instalación local usa el acceso autenticado de Git; en `README.md` y en el diseño del proyecto se documentará claramente la dependencia y, si en el futuro alguien clona el repo público `C` sin acceso al repo privado, podrá optar por publicar un release/paquete accesible o inyectar el bundle compilado. *(Nota de arquitectura para confirmar en Checkpoint 2).*
