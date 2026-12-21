# 02 — Product Requirements Document (PRD): Proyecto **C**

> **Equipo:** Product Manager Senior · Learning Scientist · Staff Software Architect  
> **Versión:** 1.0 (Propuesta MVP para Checkpoint 1)  
> **Base científica:** [`docs/01-research.md`](./01-research.md)  
> **Nota de neutralidad tecnológica:** Este documento define el *qué*, el *por qué* y los requisitos verificables del producto sin asumir lenguaje, framework, base de datos ni librerías específicas. Toda decisión técnica se investigará y documentará en la Fase 2 (`docs/adr/`).

---

## 1. Visión y Propuesta de Valor

### 1.1 El problema
Un adulto hispanohablante que empieza chino mandarín desde cero suele chocar contra dos extremos rotos:
1. **Apps gamificadas masivas (tipo Duolingo):** Priorizan retención comercial (rachas, vidas, XP, traducciones mecánicas español ↔ pinyin) por encima de la adquisición real. El usuario "avanza de nivel" durante meses sin poder distinguir el Tono 2 del Tono 3 en habla real y queda atrapado en la muleta del pinyin.
2. **Herramientas técnicas fragmentadas (Anki + Pleco + Praat + PDFs):** Son efectivas para autodidactas avanzados, pero imponen una carga cognitiva y de configuración brutal a alguien en nivel 0 que aún no sabe qué es un radical, qué es *tone sandhi* ni cómo filtrar un mazo adecuado.

### 1.2 Visión del producto
**C** es una aplicación web minimalista y de alto rigor cognitivo diseñada específicamente para **hispanohablantes desde nivel 0 absoluto**, que unifica en un único protocolo diario —sin fricción ni ruido visual— los cuatro pilares con mayor respaldo empírico para adquirir mandarín:
1. **Reentrenamiento auditivo HVPT multivoz** sobre los 20 pares tonales y reglas de *tone sandhi*.
2. **Adquisición ortográfica por *chunking* de componentes** con **desvanecimiento progresivo automático del pinyin**.
3. **Repetición espaciada moderna multimodal** centrada en recuperación activa (*audio-first* y contexto oracional).
4. **Input comprensible desde el día 1** acoplado a una **microsesión nocturna de consolidación** antes de dormir.

### 1.3 Propuesta de valor diferencial
- **Diseñada para el oído y el alfabeto del hispanohablante:** Ataca explícitamente la interferencia del acento léxico español, el contraste de aspiración (VOT `b/p`, `d/t`, `g/k`), la fusión `zh/ch/sh` vs. `j/q/x` y la confusión `T2 ↔ T3`.
- **Cero trampa del pinyin:** El pinyin es una muleta con fecha de caducidad automática por ítem según la memoria demostrada.
- **Métricas de aprendizaje real, no de vanidad:** El usuario ve exactamente qué pares tonales confunde, qué porcentaje de su vocabulario ya lee sin pinyin y cuál es su retención real proyectada.

---

## 2. Persona Objetivo y Contexto de Uso

### Persona primaria: Adulto hispanohablante autodidacta (Nivel 0 absoluto)
- **Perfil:** 22–45 años, hispanohablante nativo (sin experiencia previa con lenguas tonales ni escrituras logográficas), motivado por competencia real (entender, hablar y leer mandarín útil), no por coleccionar insignias.
- **Disponibilidad real:**
  - **Sesión principal diaria:** **30–40 minutos** continuos o en bloques breves (escritorio o móvil, normalmente con auriculares).
  - **Microsesión nocturna:** **5 minutos** antes de dormir (móvil o tablet en ambiente de poca luz, sin ganas de leer explicaciones largas ni escribir).
- **Dolores principales:**
  - Siente que "todos los tonos suenan igual" y que los caracteres son "garabatos imposibles de memorizar".
  - Se frustra si una app lo castiga por equivocarse o lo obliga a dibujar 50 veces un carácter antes de poder entender una frase básica.
  - Abandona cuando percibe que acumula puntos pero no entiende una frase hablada a velocidad natural.

---

## 3. Core Learning Loop (Protocolo Diario)

El corazón del producto es un **Protocolo Diario guiado** dividido en una sesión principal de **30–40 minutos** (4 bloques ordenados neurocognitivamente: *oído → forma → recuperación → comprensión*) más un cierre opcional de **5 minutos antes de dormir**. El usuario puede ejecutar la sesión guiada de principio a fin o entrar directamente a cualquiera de los módulos.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                    SESIÓN PRINCIPAL DIARIA (30–40 min)                     │
│                                                                            │
│  [1] Lab. de Tonos   ─▶ [2] Componentes   ─▶ [3] SRS Multimodal  ─▶ [4] Microdiálogos
│      HVPT + Contorno     Chunking VWFA       Audio & Cloze          Input Comprensible
│      (8–10 min)          (8–10 min)          (10–12 min)            (6–8 min)
│                                                    ▲                      │
│                                                    └── Extraer chunks ────┘
└────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼  (15–30 min antes de dormir)
┌────────────────────────────────────────────────────────────────────────────┐
│             [5] MODO CONSOLIDACIÓN NOCTURNA (5 min máx.)                   │
│   Solo trazas vistas hoy · Cero ítems nuevos · Audio-first · UI oscura     │
└────────────────────────────────────────────────────────────────────────────┘
```

### Bloque 1: Laboratorio de Tonos (HVPT + Contorno) — *8–10 min*
- **Objetivo cognitivo:** Recalibrar el espacio auditivo de $F_0$ hacia percepción categórica de tonos y automatizar reglas de *tone sandhi*.
- **Mecánica principal:**
  1. **Calentamiento / Entrenamiento HVPT por pares tonales (`4 × 5 = 20` pares):** Se reproduce una palabra disilábica real en una voz aleatoria (variabilidad entre múltiples hablantes masculinos/femeninos). El usuario identifica el par tonal escuchado (por ej. `T2 + T4`) antes de ver el pinyin.
  2. **Progresión adaptativa (antídoto a la sobrecarga inicial):**
     - *Etapa A (Anclaje):* Tonos aislados de referencia (`T1–T4` + `T0`) y pares de alto contraste (`T1+T4`, `T4+T1`) con notas breves para hispanohablantes (aspiración VOT, `zh/ch/sh` vs. `j/q/x`).
     - *Etapa B (Matriz de 20 pares):* Exposición sistemática priorizando los pares con menor precisión histórica del usuario (p. ej. `T2+T3`, `T3+T2`, `T3+T4`).
     - *Etapa C (Sandhi en acción):* Ejercicios específicos con `T3+T3 → T2+T3` (你好), `不` (*bù → bú* ante T4) y `一` (*yī → yí / yì*), mostrando tras la respuesta la transformación explícita **léxico → pronunciado**.
  3. **Visualización de contorno tonal ($F_0$):** Al revelar *feedback* (o en modo estudio), se muestra la curva estilizada/acústica del contorno tonal sincronizada con la reproducción (incluyendo el *half-third* `[21]` real en primera posición).
  4. ***Shadowing* inmediato:** Tras cada par o en un submodo dedicado, el usuario escucha y repite en voz alta siguiendo un marcador rítmico breve.
  5. **Evaluación de captura de micrófono con curva de pitch (F0):**
     - *Valor pedagógico:* Alto para principiantes que no oyen aún sus propios errores de contorno (cierra el bucle dorsal percepción–producción).
     - *Riesgo técnico/UX:* Ruido ambiente, permisos de micrófono, variabilidad de rango vocal (hombres/mujeres requieren normalización a semitonos/z-score) y uso en lugares públicos.
     - *Decisión de producto:* Se diseña como **modo opcional (*opt-in*) de práctica visual de contorno en vivo** (nunca obligatorio para completar la sesión). Su viabilidad técnica exacta y arquitectura de procesamiento 100% local en navegador se evaluarán en **Fase 2 (ADR-003)**.

### Bloque 2: Descomposición de Caracteres (*Chunking* VWFA) — *8–10 min*
- **Objetivo cognitivo:** Entrenar la VWFA para procesar hanzi por componentes reutilizables y prevenir la interferencia del pinyin.
- **Mecánica principal:**
  1. **Tarjetas de componentes primero:** Antes de introducir una palabra compuesta (ej. 妈 *mā* o 好 *hǎo*), el usuario explora sus componentes base (女 *mujer*, 马 *caballo / pista fonética "ma"*, 子 *niño*).
  2. **Anatomía visual interactiva del carácter:** Cada carácter muestra su descomposición estructural (izquierda-derecha, arriba-abajo, etc.) destacando con distinción visual clara **rol semántico** vs. **rol fonético** (y si la pista fonética es exacta, aproximada o desplazada), más una lista de "familia" (otros caracteres del currículo que reutilizan ese componente).
  3. **Micro-trazado guiado selectivo (opcional):** Disponible en la ficha de cada componente base y en pares de confusión visual (ej. 人/大, 日/目), permitiendo trazar 1–2 veces sobre guías de orden de trazo para activar memoria sensoriomotora (SMC) sin exigir caligrafía libre para avanzar.
  4. **Regla de *Progressive Fading* del pinyin (transversal a toda la app):** Cada ítem tiene un `fadingLevel` calculado automáticamente a partir de su estabilidad/historial SRS (con opción manual de revelar solo como *feedback* diferido):
     - **Nivel 0 — Completo:** Hanzi + pinyin con acento tonal (`nǐ hǎo`) + color/marca tonal discreta.
     - **Nivel 1 — Solo pista tonal:** Hanzi + indicador minimalista de tono (p. ej. número/contorno tonal o acento de color accesible, **sin letras latinas**).
     - **Nivel 2 — Oculto (Hanzi puro):** Únicamente hanzi. Si el usuario solicita ayuda o falla, el pinyin aparece **después** del intento de recuperación y el ítem retrocede temporalmente a Nivel 1.

### Bloque 3: SRS Multimodal — *10–12 min*
- **Objetivo cognitivo:** Maximizar retención a largo plazo mediante recuperación activa multimodal, espaciado probabilístico (modelo DSR) e intercalado.
- **Reglas de diseño de tarjetas (Anti-traducción aislada):**
  - **Prohibido:** Tarjetas que muestren una palabra aislada en español y pidan escribir/elegir pinyin suelto, o que muestren pinyin permanentemente junto al hanzi en el anverso.
  - **Modalidades activas soportadas en el MVP:**
    1. **Audio → Significado + Reconocimiento de Hanzi (*Audio-first*):** El anverso reproduce solo el audio (sin texto). El usuario recupera mentalmente significado y forma; antes de revelar puede elegir o confirmar el hanzi correcto entre distractores cuidados (p. ej. mismo tono o mismo radical).
    2. **Oración con hueco (*Cloze* contextual):** Se muestra una oración breve real con un hueco (`我 [ ___ ] 喝茶。`) + pista semántica mínima o audio contextual. El usuario recupera el *chunk* faltante (reconocimiento activo o producción oral + autoevaluación).
    3. **Hanzi (*Progressive Fading*) → Lectura + Significado:** Muestra el hanzi según su nivel de *fading* (`Nivel 0/1/2`). El usuario recupera pronunciación (tono incluido) y significado en voz alta antes de revelar el reverso con audio nativo, contorno tonal y descomposición.
    4. **Micro-tarjeta de *Sandhi* / Contraste tonal:** Para palabras con *sandhi* activo (你好, 不客气, 一个人), valida explícitamente la pronunciación real frente a la forma léxica.
- **Intercalado inteligente en la cola:**
  - Los ítems nuevos de un mismo concepto se introducen en un micro-bloque de 3–5 unidades para evitar saturación inicial.
  - Todas las tarjetas en repaso se **intercalan** mezclando modalidades y evitando presentar de forma consecutiva ítems con la misma respuesta o del mismo campo semántico estrecho.
- **Calificación transparente:** 4 botones con atajos de teclado (`1` Otra vez, `2` Difícil, `3` Bien, `4` Fácil) mostrando el próximo intervalo proyectado sin ocultar la lógica ni castigar con "vidas".

### Bloque 4: Input Comprensible Contextual (Microdiálogos) — *6–8 min*
- **Objetivo cognitivo:** Integrar tonos, hanzi y sintaxis en comprensión comunicativa real desde el nivel 0.
- **Mecánica principal:**
  - Microdiálogos breves (4–8 turnos) de situaciones cotidianas prácticas, construidos **estrictamente** con el vocabulario del Módulo 0 y Módulo 1 (≥90% comprensible).
  - **Lectura libre de muletas:** Por defecto cada palabra del diálogo respeta el nivel de *fading* del usuario (con selector global de vista: *Según mi progreso* / *Solo Hanzi* / *Ayuda temporal*).
  - **Inspector contextual bajo demanda:** Al tocar cualquier palabra o *chunk* del diálogo se abre un panel compacto con audio inmediato, tono (y *sandhi* si aplica), descomposición en componentes, traducción natural al español y botón **"Añadir chunk al SRS"** (con la frase del diálogo como contexto *cloze* real).
  - **Modo escucha y *shadowing*:** Botón para reproducir el diálogo completo (velocidad normal `1.0x` o clara `0.8x`) y modo línea por línea con pausa automática para repetir en voz alta.

### Bloque 5: Modo Consolidación Nocturna — *5 min antes de dormir*
- **Objetivo cognitivo:** Reactivar trazas codificadas hoy justo antes del sueño SWS minimizando la interferencia retroactiva y sin elevar la activación simpática/estrés.
- **Reglas estrictas del modo nocturno:**
  - **Tope duro:** Máximo 5 minutos o 12 tarjetas (lo que ocurra primero), con cierre amable y sin invitar a "seguir un poco más".
  - **Cero ítems nuevos:** Solo selecciona ítems introducidos hoy, fallados hoy o con recuperabilidad baja de la jornada actual.
  - **Baja carga cognitiva:** Interfaz automáticamente en tema oscuro suave (bajo contraste agresivo), sin animaciones estridentes, prioridad a tarjetas *audio-first* y reconocimiento sereno (sin cronómetros estresantes ni ejercicios de escritura).
  - **Impacto en SRS:** Las revisiones nocturnas se registran como repasos del mismo día (manejados nativamente por la dinámica *same-day* del motor SRS) sin inflar artificialmente intervalos largos.

---

## 4. Alcance Estricto del MVP (In-Scope vs. Out-of-Scope vs. Anti-Goals)

| Categoría | Elementos |
| :--- | :--- |
| **IN-SCOPE (MVP — Fase 3)** | • **Protocolo Diario unificado** (Panel de inicio con el flujo 1→2→3→4 y botón rápido de Modo Consolidación Nocturna).<br>• **Módulo 0 completo (Fonética y Tonos):** Los 4 tonos + neutro, matriz interactiva de los **20 pares tonales** con ejemplos reales, reglas explícitas de *tone sandhi* (`T3+T3`, `不`, `一`) y guía breve de contrastes críticos para hispanohablantes (VOT, `zh/ch/sh` vs. `j/q/x`, `ü`).<br>• **Laboratorio de Tonos HVPT:** Discriminación auditiva multivoz, progresión adaptativa, visualización de contorno $F_0$, modo *shadowing* y mapa de calor `4 × 5` por par tonal.<br>• **Pitch visual por micrófono (opt-in):** Incluido en el MVP si ADR-003 confirma viabilidad confiable y 100% local en navegador; en caso contrario, degradación elegante a contorno de referencia + grabación/comparación o *shadowing* guiado.<br>• **Módulo 1 completo (Currículo semilla real):** 15–20 componentes/radicales de altísima frecuencia, ~30 palabras/caracteres derivados (intersección HSK 3.0 Nivel 1 ∩ alta frecuencia oral) y **5 microdiálogos prácticos de supervivencia**.<br>• **Descomposición de caracteres + micro-trazado guiado opcional** en componentes/caracteres del currículo semilla.<br>• **Motor SRS moderno** (basado en FSRS) con tarjetas multimodales (*Audio-first*, *Cloze* oracional, *Hanzi con fading*, *Sandhi*) e intercalado automático.<br>• ***Progressive Fading* automático del pinyin** (`Nivel 0 → Nivel 1 → Nivel 2`) gobernado por el estado SRS de cada ítem.<br>• **Extracción directa de *chunks*** desde los microdiálogos al mazo SRS.<br>• **Modo Consolidación Nocturna (5 min)** con selección exclusiva de trazas del día.<br>• **Panel de Métricas Reales de Aprendizaje** (precisión por par tonal, calibración/retención proyectada, % de independencia del pinyin).<br>• **Persistencia local robusta** (sin exigir registro ni login para empezar en el minuto 1) + exportación/importación de progreso en JSON. |
| **OUT-OF-SCOPE (Post-MVP)** | • Currículo completo HSK 3.0 Niveles 1–3 (300–1,000+ palabras) e ingesta automatizada masiva.<br>• Cuentas de usuario, autenticación y sincronización multi-dispositivo en la nube.<br>• Reconocimiento automático de voz (ASR) con calificación de pronunciación segmental completa.<br>• Importación de textos libres externos o subtítulos de series por parte del usuario.<br>• Optimización de parámetros personalizados de SRS por usuario basada en >1,000 repasos históricos.<br>• Soporte de escritura tradicional (el MVP se centra en chino simplificado estándar). |
| **ANTI-GOALS (Prohibidos permanentemente)** | • **Nada de gamificación manipuladora:** Cero rachas (*streaks*) punitivas, cero corazones/vidas, cero puntos XP, cero ligas/leaderboards, cero cajas de recompensa ni notificaciones culpabilizadoras.<br>• **Cero ejercicios pasivos español ↔ pinyin aislado:** Nunca entrenar traducciones de palabras sueltas sin audio ni hanzi.<br>• **Cero subtítulos permanentes de pinyin** sobre diálogos o tarjetas consolidadas.<br>• **Cero escritura manual obligatoria** como bloqueo para desbloquear vocabulario o diálogos.<br>• **Cero falsas promesas pseudocientíficas** (como "aprender vocabulario nuevo mientras duermes"). |

---

## 5. Requisitos Funcionales y No Funcionales

### 5.1 Requisitos Funcionales (FR)

- **FR-01 — Arranque inmediato sin barreras (Nivel 0):** Al abrir la app por primera vez, el usuario puede iniciar el recorrido de Nivel 0 en menos de 30 segundos (opcionalmente realizando una breve calibración auditiva de 60 segundos o entrando directo al Módulo 0).
- **FR-02 — Laboratorio HVPT de 20 pares tonales:** El sistema debe gestionar ensayos auditivos aleatorizados con múltiples voces para los 20 pares tonales, registrar aciertos y matriz de confusión (tono escuchado vs. tono elegido), priorizar pares débiles y mostrar retroalimentación inmediata con contorno tonal y regla de *sandhi* si aplica.
- **FR-03 — Motor de *Tone Sandhi*:** El sistema debe calcular y representar de forma explícita tanto el tono léxico subyacente como el tono superficial pronunciado para `T3+T3`, `不` y `一` en palabras y frases del currículo.
- **FR-04 — Descomposición fono-semántica:** Cada carácter del currículo debe exponer sus componentes constituyentes, su rol (`semántico`, `fonético`, `estructural`), explicación breve en español natural y los caracteres relacionados que comparten cada componente.
- **FR-05 — Micro-trazado guiado opcional:** El usuario debe poder activar desde la vista de un componente o carácter un lienzo interactivo de orden de trazos para practicar 1–2 veces, sin bloquear nunca el progreso de la sesión.
- **FR-06 — *Progressive Fading* determinístico del pinyin:** El sistema debe calcular el nivel de visibilidad del pinyin por ítem (`0 = Completo`, `1 = Solo pista tonal`, `2 = Oculto`) en función de su estabilidad y racha limpia de recuperación en el SRS, nunca mostrar pinyin antes del intento en Nivel 1–2, y degradar temporalmente a Nivel 1 si ocurre un lapso (*Again*).
- **FR-07 — Motor SRS con intercalado:** El sistema debe programar tarjetas multimodales usando un modelo basado en dificultad, estabilidad y recuperabilidad (DSR), soportar repasos en el mismo día, calcular retención proyectada, e intercalar tarjetas para evitar bloques consecutivos redundantes o de alta interferencia semántica.
- **FR-08 — Microdiálogos comprensibles y extracción de *chunks*:** El usuario debe poder escuchar líneas individuales o el diálogo completo, inspeccionar cualquier palabra/chunk al tocarla y añadir *chunks* directamente a su cola SRS (con prevención de duplicados y contexto oracional preservado).
- **FR-09 — Modo Consolidación Nocturna:** El sistema debe generar una sesión acotada (≤5 min / ≤12 ítems) compuesta exclusivamente por trazas interactuadas durante el día actual, con UI oscura relajada y modalidad *audio-first* predominante.
- **FR-10 — Panel de Métricas Reales de Aprendizaje:** El usuario debe poder consultar en todo momento su mapa de calor de los 20 pares tonales, confusiones más frecuentes, retención real vs. proyectada, estabilidad promedio y porcentaje de independencia del pinyin.
- **FR-11 — Portabilidad del progreso:** El usuario debe poder exportar e importar su historial de estudio y estado SRS en un archivo local (JSON) sin depender de una cuenta en la nube.

### 5.2 Requisitos No Funcionales (NFR)

- **NFR-01 — Latencia de audio mínima:** La reproducción de estímulos HVPT y líneas de diálogo debe iniciarse con latencia percibida < 150 ms tras interacción del usuario, permitiendo repetición ilimitada instantánea y funcionando con degradación limpia si se pierde conectividad.
- **NFR-02 — Accesibilidad (WCAG 2.2 AA):** Navegación completa por teclado (incluyendo atajos para reproducir audio, revelar respuesta y calificar SRS), etiquetas ARIA claras, contraste mínimo 4.5:1 (incluso en modo nocturno y en pistas tonales de color — nunca depender *solo* del color, siempre acompañar con forma/contorno o símbolo), y respeto estricto de `prefers-reduced-motion`.
- **NFR-03 — Diseño responsivo (*mobile-first* y escritorio):** Totalmente usable tanto en escritorio (sesión de 30–40 min con teclado) como en móvil con una mano (microsesión nocturna de 5 min y práctica con auriculares).
- **NFR-04 — Privacidad por diseño:** Todo el progreso del aprendizaje y, si se habilita micrófono para curva de pitch, el procesamiento de audio permanecen 100% en el dispositivo del usuario (sin enviar grabaciones de voz a servidores externos).
- **NFR-05 — Resiliencia offline-first:** El currículo semilla, los contornos, el motor SRS y el progreso local deben poder funcionar sin conexión una vez cargada la aplicación.
- **NFR-06 — Seguridad:** Sin dependencias innecesarias con riesgos conocidos, sanitización estricta al importar progreso JSON (validación de esquema) y cero inyección HTML en contenido dinámico.

---

## 6. Flujos de Usuario Clave

### Flujo A — Primera visita (Onboarding Nivel 0, < 2 min)
1. Bienvenida sobria: explica en 3 líneas el método (oído antes que letras, componentes antes que memorización, adiós gradual al pinyin) sin pedir registro.
2. Breve prueba de audio ("Comprueba tus auriculares") + presentación interactiva de los **4 tonos + neutro** con sus contornos visuales.
3. Entrada directa al **Protocolo Diario — Día 1**: 5 pares tonales iniciales → 4 componentes base → 1 microdiálogo de saludo (你好 / 你好吗) → primeras tarjetas SRS.

### Flujo B — Sesión Principal Diaria (30–40 min)
1. El panel *Hoy* muestra una barra discreta de los 4 bloques del protocolo con tiempo estimado realista (sin presiones ni contadores regresivos ansiosos) y el estado real del mazo (pendientes de repaso + nuevos recomendados).
2. **Paso 1 — Laboratorio de Tonos (8–10 min):** 15–20 ensayos HVPT priorizando los pares en rojo/ámbar del mapa de calor + 2–3 frases breves de *shadowing*.
3. **Paso 2 — Componentes y Hanzi (8–10 min):** 2–3 componentes nuevos + 3–5 palabras compuestas derivadas, con opción de micro-trazado.
4. **Paso 3 — SRS Multimodal (10–12 min):** Cola intercalada de tarjetas vencidas (*Audio-first*, *Cloze*, *Hanzi con fading*, *Sandhi*).
5. **Paso 4 — Microdiálogo (6–8 min):** Escucha completa sin texto → escucha con hanzi (*fading* activo) → inspección de *chunks* desconocidos y botón *"Añadir al SRS"* → repetición (*shadowing*).
6. **Cierre limpio:** Resumen objetivo de aprendizaje (pares tonales mejorados hoy, ítems que subieron de nivel de *fading*, recordatorio suave de la microsesión de 5 min antes de dormir).

### Flujo C — Microsesión Nocturna (5 min antes de dormir)
1. Acceso con un toque desde *Hoy* ("Consolidación nocturna · 5 min").
2. La interfaz transiciona suavemente a modo nocturno atenuado.
3. Presenta 8–12 ítems vistos hoy (priorizando audio tranquilo → reconocimiento mental sin prisa).
4. Al terminar el lote o al cumplirse 5 minutos, muestra una pantalla serena de cierre ("Trazas listas para consolidar esta noche. Descansa.").

---

## 7. Principios de UX y Arquitectura Visual Cognitiva

1. **Carga cognitiva extrínseca cercana a cero:** En cada pantalla de práctica existe **una única tarea principal centrada** (foco limpio, amplio espacio negativo, cero banners promocionales, cero contadores de racha o XP).
2. **Jerarquía tipográfica optimizada para hanzi + español:** Caracteres chinos renderizados en tamaño generoso y alta legibilidad (`36–72px` en tarjetas de estudio), con separación clara entre texto en español (meta-lenguaje) y chino (lenguaje objeto).
3. **Movimiento funcional, no decorativo:** Las transiciones y microinteracciones —implementadas sobre el sistema de diseño atómico y de movimiento del proyecto (`devand-ui`)— sirven estrictamente para dar continuidad espacial (p. ej. desglosar un carácter en sus componentes, revelar el contorno tonal o abrir el inspector de un *chunk* desde la palabra tocada en el diálogo), respetando siempre `prefers-reduced-motion`.
4. **Codificación tonal redundante (accesible para daltonismo):** Cuando se muestre color tonal en Nivel 0 o Nivel 1, siempre se acompañará de forma/contorno gráfico (`ˉ`, `ˊ`, `ˇ`, `ˋ`, `·` o curva de pitch) para garantizar accesibilidad completa.
5. **Retroalimentación honesta y sin castigo:** Un error en discriminación tonal o SRS se presenta como información útil ("Escuchaste `T3+T4` · Elegiste `T2+T4`: escucha ambos en contraste aquí"), permitiendo comparar inmediatamente el par confundido.

---

## 8. Métricas Reales de Aprendizaje (Learning KPIs)

### 8.1 Métricas que SÍ medimos y mostramos al usuario

| Métrica | Definición operativa | Objetivo indicativo (primeras 4–8 semanas) | Base científica |
| :--- | :--- | :--- | :--- |
| **Precisión de discriminación tonal por par (`4 × 5`)** | % de acierto en los últimos $N$ ensayos HVPT por cada uno de los 20 pares + tasa específica de confusión `T2 ↔ T3` y *sandhi*. | ≥ 85% promedio global y ≥ 80% en pares críticos (`T2+T3`, `T3+T2`, `T3+T3`). | HVPT (Wang et al., 1999; Hao et al., 2023). |
| **Índice de independencia del pinyin** | % de ítems activos del currículo en **Nivel 1 (Solo pista tonal)** y **Nivel 2 (Hanzi puro)** sin retroceso por fallo. | ≥ 60% del Módulo 1 fuera de Nivel 0 en 3 semanas; ≥ 40% en Hanzi puro en 6 semanas. | *Blocking/Fading* (Chung, 2007; Lee & Kalyuga, 2011). |
| **Retención real vs. proyectada (SRS)** | Tasa observada de respuestas no-lapso (`Difícil/Bien/Fácil`) comparada con la retención objetivo del modelo (~90%), junto con estabilidad media $S$ (en días). | Retención observada dentro de `85%–93%`; crecimiento sostenido de estabilidad mediana $S$. | FSRS / DSR (`srs-benchmark`). |
| **Cobertura de componentes → palabras** | Número de componentes base consolidados y cuántas palabras compuestas desbloquean con reconocimiento correcto. | 100% de los 15–20 componentes semilla consolidados antes de ampliar currículo. | VWFA *chunking* (Taft & Chung, 1999). |
| **Adopción de *chunks* contextuales** | Número de frases/*chunks* extraídos desde microdiálogos que alcanzan estabilidad $S \ge 7$ días en SRS. | ≥ 10 *chunks* contextuales estabilizados en el Módulo 1. | *Testing effect* + input comprensible. |
| **Efectividad de consolidación nocturna (D+1)** | Tasa de recuerdo al día siguiente en ítems repasados en Modo Nocturno frente a ítems sin repaso nocturno. | Diferencial positivo observable en retención D+1 y menor tasa de lapsos matutinos. | Consolidación SWS (Gais et al., 2006; Mazza et al., 2016). |

### 8.2 Métricas de vanidad explícitamente rechazadas
- **NO** rachas de días consecutivos con penalización o "protectores de racha".
- **NO** puntos de experiencia (XP), niveles artificiales ni tablas de clasificación.
- **NO** conteo de "palabras vistas" pasivamente sin prueba de recuperación activa.
- **NO** tiempo total en pantalla sin distinguir recuperación activa de tiempo inactivo.
