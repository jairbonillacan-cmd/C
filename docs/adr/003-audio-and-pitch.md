# ADR-003: Estrategia de Audio Multivoz (HVPT) y Análisis de Pitch ($F_0$) en Tiempo Real en el Navegador

- **Estado:** Propuesto (pendiente de aprobación en Checkpoint 2)
- **Fecha:** 2026-12-21
- **Alineación PRD:** Bloque 1 (Laboratorio HVPT + Contorno + *Shadowing* + evaluación de micrófono), NFR-01 (latencia < 150 ms), NFR-04 (privacidad 100% local), NFR-05 (offline-first).

---

## Contexto

El entrenamiento fonético **HVPT** (High-Variability Phonetic Training) exige **variabilidad real de hablantes nativos** (al menos múltiples voces masculinas y femeninas con registros de $F_0$ distintos) y reproducción instantánea (< 150 ms) que preserve fielmente los contornos tonales y el *tone sandhi*. Paralelamente, el PRD pide evaluar la viabilidad técnica de capturar micrófono en el navegador para mostrar en tiempo real la curva de pitch ($F_0$) del usuario superpuesta al contorno de referencia.

---

## Parte A — Estrategia de Audio Multivoz para HVPT

### Opciones Evaluadas

| Opción | Variabilidad multivoz real | Calidad tonal y *sandhi* | Latencia y Offline | Costo / Licencias (repo público) | Veredicto |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Solo Web Speech API (`speechSynthesis`)** | Muy mala (0–1 voz `zh-CN` en muchos navegadores/Linux; inconsistente entre OS) | Variable/robótica; suele fallar en *sandhi* | Offline parcial, latencia errática | Gratis | **Rechazada como primaria** (rompe el principio HVPT) |
| **2. API TTS neural en runtime (Azure, Google Cloud, ElevenLabs)** | Excelente | Excelente | Requiere red (>300–600 ms), falla offline | Requiere backend/API keys y costo por uso | **Rechazada para MVP** (bloquea local-first y offline) |
| **3. TTS neural ONNX/WASM dentro del navegador (Kokoro/Sherpa-ONNX WASM)** | Excelente | Muy alta | Offline tras descargar ~80–300 MB de modelo | Apache 2.0 | **Rechazada para MVP** (peso inicial excesivo en móvil) |
| **4. Audios neurales pregenerados en build/pipeline (Kokoro-82M multi-hablante, Apache 2.0) + cadena de *fallback* de 3 niveles** | **Excelente** (4 hablantes distintos: 2 mujeres + 2 hombres) | **Alta** (verificable y curada por clip para los 20 pares, ~30 palabras y 5 microdiálogos) | **< 50 ms** (Web Audio `AudioBuffer` + caché PWA), **100% offline** (~1.5–2.5 MB total en MP3/Opus 32–48 kbps) | **Apache 2.0** (sin restricciones de redistribución ni API keys) | **Seleccionada** |

### Detalle de Voces y Licenciamiento
- **Kokoro-82M (`v1.1-zh` / `kokoro-onnx` / `sherpa-onnx`)** ofrece pesos abiertos bajo **Apache 2.0** con voces chinas nativas diferenciadas por género y timbre, por ejemplo:
  - Voces femeninas: `zf_xiaobei`, `zf_xiaoxiao` (y `zf_xiaoni`, `zf_xiaoyi`).
  - Voces masculinas: `zm_yunxi`, `zm_yunjian` (y `zm_yunxia`, `zm_yunyang`).
- Se evita deliberadamente redistribuir en el repositorio público clips generados con servicios propietarios gratuitos cuyos términos restringen redistribución (p. ej. endpoints no oficiales de Edge TTS).
- Un script reproducible (`scripts/audio/generate-audio.py`) generará y comprimirá con `ffmpeg` los clips estáticos del currículo semilla en `public/audio/`, produciendo un manifiesto tipado (`src/data/audioManifest.ts`).

### Cadena de Reproducción Resiliente (3 Niveles)
El servicio `AudioPlayer` (`src/services/audio/audioPlayer.ts`) implementa degradación elegante garantizada:
1. **Nivel 1 (Primario):** Clips estáticos multivoz pregenerados (decodificados y cacheados en memoria mediante Web Audio API `AudioBuffer` para latencia casi nula y control limpio de velocidad `1.0x` / `0.8x`). En ensayos HVPT se selecciona aleatoriamente un hablante distinto al ensayo anterior.
2. **Nivel 2 (Fallback dinámico):** `window.speechSynthesis` filtrando voces `zh-CN` si algún texto personalizado o clip aún no existe en el manifiesto.
3. **Nivel 3 (Fallback acústico garantizado):** Sintetizador Web Audio de **contorno tonal $F_0$** (oscilador suavizado con envolvente vocálica que traza exactamente la curva Chao `[55, 35, 214/21, 51, 3]` del par tonal en registro masculino/femenino). Garantiza que nunca haya silencio roto en pruebas automatizadas o dispositivos sin códecs/voces del sistema.

---

## Parte B — Viabilidad Técnica del Análisis de Pitch ($F_0$) en Tiempo Real en Navegador

### Análisis de Viabilidad (2026)
La detección de frecuencia fundamental ($F_0$) en el navegador es **plenamente viable, ligera y 100% privada** si se diseña correctamente para los requisitos de habla tonal:

| Algoritmo / Enfoque | Precisión en tonos mandarín | Peso / CPU en navegador | Notas técnicas |
| :--- | :--- | :--- | :--- |
| **McLeod Pitch Method (`pitchy@4.1.0`) + `AudioWorklet`** | **Muy alta** con filtrado de claridad y mediana | **~4 KB**, < 1 ms por frame (2048 muestras @ 48 kHz ≈ 42 ms) | Incluye métrica nativa `clarity` (`0..1`) para descartar silencio y consonantes sordas (`s, sh, p, t, k, q, ch`). |
| **YIN / pYIN (JS o WASM)** | Excelente (pYIN con HMM evita saltos de octava) | YIN ligero; pYIN requiere WASM | Mayor complejidad de empaquetado para ganancia marginal frente a MPM + filtro de mediana en frases de 1–2 sílabas. |
| **CREPE (Red neuronal TF.js)** | Máxima en entornos ruidosos | ~15–30 MB + carga GPU/CPU alta | Desproporcionado para una PWA rápida y móvil. |

### Arquitectura Seleccionada para Pitch en Vivo (Modo *Opt-In*)
1. **Hilo dedicado (`AudioWorkletNode`):** Captura PCM crudo sin bloquear el hilo principal ni causar saltos de animación (evitando el obsoleto `ScriptProcessorNode`). Si el navegador no soporta `AudioWorklet` o el usuario no otorga permiso de micrófono, el botón se degrada limpiamente a modo *Shadowing* con contorno de referencia (sin romper el ejercicio).
2. **Estimación + Limpieza de señal (DSP puro testeable):**
   - Estimación de $F_0$ y `clarity` con **`pitchy` (MPM)** sobre ventanas de `2048` muestras (`~42 ms`).
   - **Compuerta de sonoridad (*voicing gate*):** Descarta frames con `RMS < umbral` o `clarity < 0.85` (o fuera del rango vocal humano `75 Hz – 500 Hz`), segmentando automáticamente las consonantes sordas aspiradas.
   - **Filtro de mediana temporal (ventana de 5 frames):** Elimina saltos aislados de octava (`F0/2` o `2*F0`).
   - **Normalización adaptativa al hablante en semitonos:**
     $$\Delta \text{semitonos} = 12 \cdot \log_2\left(\frac{F_0}{F_{\text{mediana\_usuario}}}\right)$$
     Mapea la voz de cualquier usuario (grave o aguda) a la escala Chao `1–5` del contorno visual de referencia.
3. **Visualización en `<canvas>` a 60 fps:** Dibuja el contorno objetivo (incluyendo *half-third* `[21]` y *sandhi*) en trazo tenue y superpone en vivo la traza normalizada del usuario.
4. **Regla de UX y Privacidad:**
   - **Siempre *opt-in*** ("Activar micrófono para ver mi contorno"), nunca obligatorio.
   - Procesamiento **100% local en memoria**: ningún buffer de audio se almacena en disco ni se transmite por red.

---

## Consecuencias

- **Positivas:**
  - Cumple estrictamente HVPT (4 voces reales distintas, 2M/2F) con latencia < 50 ms y funcionamiento offline completo.
  - Ofrece visualización de pitch en vivo sin comprometer rendimiento, privacidad ni el flujo de usuarios sin micrófono.
- **Compromisos y mitigaciones:**
  - Los clips pregenerados añaden ~1.5–2.5 MB al paquete estático; se mitiga usando compresión eficiente (MP3/Opus 32–48 kbps mono 24 kHz) y precache selectivo en el Service Worker.
  - En el entorno de compilación, si la generación neural de Kokoro no pudiera ejecutarse por falta de pesos descargados, el pipeline documentará el comando exacto y proveerá validación automática de cobertura del manifiesto antes de lanzar a producción (en Fase 3 generaremos los audios reales con Kokoro-82M o alternativa abierta verificada, nunca dejándolos rotos).
