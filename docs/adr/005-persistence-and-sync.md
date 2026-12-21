# ADR-005: Estrategia de Persistencia de Datos, Progreso Local-First y Ruta de Evolución a Sincronización

- **Estado:** Propuesto (pendiente de aprobación en Checkpoint 2)
- **Fecha:** 2026-12-21
- **Alineación PRD:** FR-01 (arranque en < 30 s sin login), FR-10 (métricas reales históricas), FR-11 (exportar/importar JSON), NFR-04 (privacidad local), NFR-05 (offline-first), NFR-06 (validación segura al importar).

---

## Contexto

El MVP debe permitir a un principiante empezar a entrenar en menos de 30 segundos sin registro, contraseña ni latencia de servidor, operando incluso sin conexión. Al mismo tiempo, necesita persistir de forma fiable datos relacionales y cronológicos que crecen con el uso diario:
- Estado FSRS de cada tarjeta multimodal (`cards`).
- Historial completo de repasos (`reviewLogs`) con `timestamp`, calificación, estabilidad previa/posterior y `sessionType` (`daily` vs. `night`) — indispensable para el Modo Consolidación Nocturna y para medir retención D+1 y calibración real.
- Ensayos individuales del Laboratorio HVPT (`toneTrials`) para calcular en vivo el mapa de calor `4 × 5` y la matriz de confusión `T2 ↔ T3`.
- *Chunks* extraídos por el usuario desde microdiálogos (`extractedChunks`).
- Preferencias del usuario (`userSettings`: tema, modo nocturno, retención objetivo, velocidades de audio).

Además, la arquitectura debe dejar un camino limpio para añadir cuentas y sincronización multi-dispositivo en una fase posterior sin reescribir la capa de dominio ni la UI.

---

## Opciones Evaluadas

| Opción | Complejidad MVP | Consultas e índices | Peso / Requisitos navegador | Offline / Fricción cero | Evolución a Sync remoto |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. `localStorage` (JSON plano)** | Mínima | Nula (reescribe el blob entero en cada repaso; límite ~5 MB; síncrono en hilo UI) | 0 KB | Sí | Frágil ante crecimiento de `reviewLogs` y `toneTrials` |
| **2. `idb` sobre IndexedDB (~1.2 KB gz)** | Baja-Media | Nativas de IndexedDB (más boilerplate en migraciones y consultas compuestas) | ~1.2 KB | Sí | Buena |
| **3. `Dexie.js` (`4.4.x`) sobre IndexedDB (~16 KB gz)** | **Baja** | **Excelentes** (índices compuestos `[pairKey+timestamp]`, `[state+due]`, transacciones atómicas, migraciones declarativas y tipos `EntityTable<T>`) | ~16 KB, sin headers especiales ni Workers obligatorios | **Sí** + `navigator.storage.persist()` | **Excelente** tras patrón Repository + log append-only |
| **4. SQLite WASM + OPFS (~400 KB)** | Alta | SQL completo | ~400 KB + Dedicated Worker + Web Locks para multi-tab | Sí | Muy buena, pero sobreingeniería para el volumen de datos del MVP (miles, no millones de filas) |
| **5. Backend remoto desde Día 1 (Supabase / Cloudflare D1 + Auth)** | Alta | SQL remoto | Requiere login, red, gestión de sesiones y reglas RLS/seguridad | No (añade fricción de registro y bloquea el MVP) | Nativa, pero viola la prioridad de cero fricción inicial |

---

## Decisión

Adoptar una **arquitectura Local-First sobre IndexedDB usando `Dexie.js` (`^4.4.7`)**, desacoplada del resto de la aplicación mediante un **puerto de repositorio (`LearningRepository`)** y acompañada de:

### 1. Esquema IndexedDB Versionado (`C_MandarinDB`, v1)
- `cards`: clave `id`; índices `itemId`, `modality`, `state`, `due`, `[state+due]`, `updatedAt`.
- `reviewLogs`: clave autoincremental `++id` (inmutable / *append-only*); índices `cardId`, `itemId`, `reviewedAt`, `sessionType`, `[itemId+reviewedAt]`.
- `toneTrials`: clave autoincremental `++id` (*append-only*); índices `pairKey`, `expectedPair`, `chosenPair`, `createdAt`, `[pairKey+createdAt]`.
- `extractedChunks`: clave `id`; índices `dialogueId`, `turnId`, `createdAt`.
- `userSettings`: clave `key` (singleton `'profile'`).

### 2. Protección contra pérdida de datos y portabilidad
- Al inicializar la app, se solicita silenciosamente almacenamiento persistente (`navigator.storage?.persist?.()`) para reducir riesgo de desalojo por cuota del navegador.
- **Exportación / Importación segura (FR-11, NFR-06):**
  - Exporta un JSON versionado (`schemaVersion: 1`, `exportedAt`, `deviceId`, tablas completas).
  - Al importar, el archivo pasa por **validación estricta con `zod`** (rechazando tamaños excesivos, claves inesperadas, tipos inválidos o campos fuera de rango) y se aplica dentro de una **transacción atómica Dexie** (si algo falla, no corrompe el estado existente).

### 3. Ruta limpia de evolución a Sincronización Remota (Post-MVP)
Sin escribir backend en el MVP, diseñamos los registros pensando en sincronización futura con **Cloudflare Workers + D1**:
- Todas las tablas de eventos (`reviewLogs`, `toneTrials`) son **append-only** con `clientEventId` (UUID) y `createdAt` (ISO UTC), lo que hace su fusión idempotente y libre de conflictos.
- Las entidades mutables (`cards`, `extractedChunks`, `userSettings`) llevan `updatedAt` y `deviceId` (preparadas para resolución LWW / sincronización incremental por cursor).
- Toda la UI y servicios de aplicación consumen únicamente la interfaz `LearningRepository`, nunca `Dexie` directamente; conectar sincronización remota en el futuro consistirá en añadir un `SyncEngine` en segundo plano junto al `DexieLearningRepository` local.

---

## Consecuencias

- **Positivas:**
  - Arranque instantáneo en nivel 0 sin registro ni servidor; 100% funcional offline y en móvil.
  - Consultas instantáneas para el mapa de calor `4 × 5`, matriz de confusión `T2 ↔ T3`, cola del Modo Consolidación Nocturna ("ítems vistos hoy") y analítica D+1.
  - 100% testeable en Vitest usando `fake-indexeddb` sin levantar bases de datos externas.
- **Compromisos y mitigaciones:**
  - Los datos viven en el navegador del dispositivo actual hasta activar sync en fases futuras; se mitiga con el botón visible de **Exportar / Restaurar copia de seguridad JSON** en Configuración y aviso transparente de privacidad local.
  - En pestañas múltiples simultáneas, las transacciones de IndexedDB evitan corrupción y un `BroadcastChannel('c-mandarin-sync')` ligero notificará recargas de estado si el usuario abre dos pestañas a la vez.
