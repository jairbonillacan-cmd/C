# 05 — Hoja de Ruta del Currículo Básico Completo (Nivel 0 → A2 / HSK 3.0 Niveles 1–2)

> **Rol:** Curriculum Architect · Learning Scientist  
> **Público objetivo:** Adulto hispanohablante desde nivel 0 absoluto hasta competencia funcional **Básico Completo (MCER A2 / HSK 3.0 Niveles 1–2)**.  
> **Principio rector:** Progresión estructurada, verificable, 100% *local-first / offline-first* y basada en evidencia neurocognitiva — **cero gamificación vacía** (sin rachas punitivas, sin vidas, sin XP ni traducciones aisladas español ↔ pinyin).  
> **Implementación asociada:** [`src/data/schemas.ts`](../src/data/schemas.ts) · [`src/domain/curriculum/levelRoadmap.ts`](../src/domain/curriculum/levelRoadmap.ts)

---

## 1. Visión del Currículo Básico Completo (M0–M5)

El MVP inicial de **C Mandarín** cubría el arranque fonético (M0) y la supervivencia inicial (M1–M2). Esta hoja de ruta completa todo el arco del **Mandarín Básico (Nivel 0 → A2)** en **6 módulos coherentes (M0–M5)**, diseñados para que el aprendiz pase de no distinguir los tonos a sostener conversaciones cotidianas, describir rutinas, moverse por la ciudad, negociar precios, relatar experiencias pasadas y leer microhistorias en **Hanzi puro sin muletas de pinyin**.

### Inventario consolidado del currículo M0–M5

| Módulo | Nivel MCER / HSK 3.0 | Componentes VWFA | Lexemas clave | Diálogos | Lecturas *i+1* | Patrones activos | Ritmo estimado (35 min/día) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **M0 · Cimientos Auditivos y Pinyin** | Nivel 0 · Pre-A1 | — *(5 tonos + 20 pares HVPT + 10 pares mínimos)* | — *(66 palabras HVPT)* | — | — | — *(Tone Sandhi: T3+T3, 不, 一)* | 7–10 días |
| **M1 · Supervivencia Inmediata** | Básico I · A1 inicial *(HSK 3.0 N1 núcleo)* | 18 | 41 | 5 | 3 | 6 (`是`, `很`, `吗`, `不`, `想/要`, `个`) | 14–21 días |
| **M2 · Tiempo, Números y Vida Diaria** | Básico II · A1 *(HSK 3.0 N1)* | 6 | 19 | 2 | 1 | 2 (`在 + lugar`, `Modificador + 的`) | 10–14 días |
| **M3 · Familia, Números 4–10 y Rutina** | Básico III · A1+ *(HSK 3.0 N1 completo)* | 6 | 25 | 2 | 2 | 2 (`没有`, `S + X点 + Verbo`) | 14–20 días |
| **M4 · Ciudad, Transporte, Compras y Clima** | Básico IV · A2 inicial *(HSK 3.0 N1–2)* | 6 | 25 | 2 | 2 | 2 (`怎么 / 坐+transporte`, `太+Adj+了`) | 14–21 días |
| **M5 · Experiencias, Pasado y Conversación A2** | Básico V · A2 completo *(HSK 3.0 N2)* | 6 | 25 | 2 | 2 | 4 (`会/可以`, `了/过`, `因为…所以`, `比`) | 18–25 días |
| **Total Básico Completo** | **Nivel 0 → A2 Completo** | **42 componentes** *(+ 12 confusables VWFA)* | **135 lexemas** | **13 diálogos** | **10 lecturas** | **16 patrones (48 ejercicios)** | **77–111 días (~11–16 sem.)** |

---

## 2. Secuenciación Neurocientífica: Por qué este orden

Cada salto de módulo responde a un cuello de botella real del cerebro adulto hispanohablante documentado en [`docs/01-research.md`](./01-research.md):

```mermaid
flowchart LR
  M0["M0: Oído Tonal HVPT\n20 pares · VOT · Sandhi"] --> M1["M1: Supervivencia A1-\n18 radicales · 41 lexemas"]
  M1 --> M2["M2: Tiempo y Lugar A1\n在 + lugar · 的 · 19 lexemas"]
  M2 --> M3["M3: Familia y Rutina A1+\n4-10 · horas · 没有"]
  M3 --> M4["M4: Ciudad y Clima A2-\n怎么 · 坐地铁 · 多少钱 · 太…了"]
  M4 --> M5["M5: Discurso A2 Completo\n会/能/可以 · 了/过 · 因为…所以 · 比"]
```

1. **Primero el oído, nunca el alfabeto latino (M0 → M1 en paralelo):**
   - **HVPT multivoz (Wang et al., 1999, 2003; Perrachione et al., 2011):** Recalibra las categorías de frecuencia fundamental ($F_0$) con 4 hablantes nativos antes de que el cerebro ancle palabras al acento español (Hao, Gong & Zhang, 2023).
   - **Medio tono 3 (`[21]`) y *Tone Sandhi* desde el día 1:** Automatizar `T3+T3 → T2+T3`, `不` (*bù → bú*) y `一` (*yī → yí / yì*) en el arranque evita reaprender decenas de palabras después.
   - **10 pares mínimos español-L1:** Atacan directamente las colisiones VOT (`b/p`, `d/t`, `g/k`, `z/c`), retroflejas vs. palatales (`ch/q`, `sh/x`, `zh/j`), líquidas (`r/l`), vocal redondeada (`u/ü`) y nasalización (`en/eng`).
2. **Descomposición ortográfica VWFA antes de acumular caracteres (M1–M2):**
   - **Taft & Chung (1999) + Dehaene (VWFA):** Agrupar trazos en **42 componentes productivos** (empezando por 18 + 6) evita saturar la memoria de trabajo visual (~4 objetos) y convierte cada carácter nuevo en un patrón combinatorio reconocible.
   - ***Progressive Fading* automático (Perfetti & Hart, 2002; Chung, 2007):** El pinyin se retira ítem por ítem en 3 fases (`Nivel 0 Completo → Nivel 1 Solo pista tonal sin letras latinas → Nivel 2 Hanzi puro`) en función de la estabilidad real FSRS-6, eliminando el efecto de bloqueo ortográfico (*overshadowing*).
   - **Discriminación fina (12 tríos confusables + micro-trazado selectivo opcional; Guan et al., 2011; Cao et al., 2013):** Refuerza la VWFA posterior ante pares de alto riesgo (`人/大/天`, `口/日/月`, `买/卖/实`, `午/牛/年`, `休/体/住`, etc.).
3. **Inversión sintáctica antes de subordinación compleja (M2–M3 → M4 → M5):**
   - El hispanohablante tiende a poner el tiempo y el lugar al final de la oración (*«Estudio en casa a las 8»*). M2 y M3 fijan el eje troncal mandarín **`Sujeto + Tiempo + 在 Lugar + Verbo + Objeto`** y distinguen **`不` vs. `没有`** antes de escalar a verbos seriales de transporte (M4) y subordinación/aspecto A2 (M5).
4. **Input comprensible calibrado *i+1* y consolidación nocturna SWS (transversal M1–M5):**
   - Las **10 lecturas rápidas** se reordenan en vivo según la cobertura léxica real del usuario en FSRS-6 (objetivo zona óptima 65–95% familiar).
   - Los **13 microdiálogos** permiten extraer *chunks* auténticos directamente a la cola SRS con su oración real como *cloze*.

---

## 3. Mapa Detallado por Módulo (M0–M5)

### Módulo 0 — Cimientos Auditivos y Pinyin *(Nivel 0 · Pre-A1)*
- **Foco cognitivo:** Percepción categórica de los 5 tonos, 20 pares tonales (`4 × 5`), *Tone Sandhi* obligatorio y contraste segmental español-L1.
- **Contenido:** 5 tonos de referencia, **66 ejercicios HVPT** (≥ 3 palabras por cada uno de los 20 pares + sandhi de `你好`, `不是`, `不去`, `不要`, `不对`, `一个`, `一天`, `一起`, `一半`, `可以`), **10 pares mínimos español-L1**, simulador interactivo de Sandhi y tabla Pinyin interactiva.
- **Lo que dominarás:**
  - Reconocer los 20 pares tonales con voces masculinas y femeninas distintas sin depender de texto.
  - Aplicar *Tone Sandhi* real al hablar y escuchar.
  - Separar consonantes aspiradas/no aspiradas y retroflejas/palatales sin arrastrar la `ch` o la entonación española.

### Módulo 1 — Supervivencia Inmediata *(Básico I · A1 inicial)*
- **18 componentes VWFA:** `人(亻)`, `口`, `女`, `子`, `日`, `月`, `木`, `水(氵)`, `火(灬)`, `心(忄)`, `手(扌)`, `言(讠)`, `食(饣)`, `门`, `马`, `十`, `大`, `小`.
- **41 lexemas:** Saludos y pronombres (`你`, `好`, `你好`, `我`, `他`, `她`, `我们`, `人`, `妈妈`, `朋友`, `老师`), partículas/cortesía (`吗`, `呢`, `不`, `是`, `不是`, `一个`, `很`, `也`, `有`, `什么`, `要`, `谢谢`, `不客气`, `再见`, `请问`), verbos esenciales (`叫`, `说`, `听`, `看`, `想`, `吃`, `喝`, `去`, `学习`) y supervivencia (`水`, `茶`, `米饭`, `明天`, `中文`, `一天`).
- **5 microdiálogos + 3 lecturas:** Presentación, cafetería, comer juntos, estudiar chino (pedir repetición `我听不懂`) y quedar para mañana.
- **6 patrones activos:** `S + 是 + Sust.`, `S + 很 + Adj.`, `Afirmación + 吗`, `S + 不 + Verbo`, `S + 想/要 + V/Obj`, `一 + 个 + Sust.`.
- **Trampas español-L1 atacadas:** Usar `*我是好` en lugar de `我很好`; subir la entonación en preguntas con `吗`; omitir el clasificador `个`.

### Módulo 2 — Tiempo, Números y Vida Diaria *(Básico II · A1)*
- **6 componentes VWFA:** `土`, `田`, `目`, `山`, `耳`, `车`.
- **19 lexemas:** Tiempo y números iniciales (`今天`, `现在`, `早上`, `时候`, `二`, `三`, `几`), ubicación y vida diaria (`在`, `来`, `买`, `写`, `知道`, `喜欢`, `住`, `家`, `中国`, `电话`, `书`, `苹果`).
- **2 microdiálogos + 1 lectura:** Comprar manzanas en el mercado (`dlg-6-market`) y agenda diaria en casa (`dlg-7-schedule`, `qr-weekend-home`).
- **2 patrones activos:** `S + 在 + Lugar + Verbo` (`pat-zai`) y `Modificador + 的 + Sustantivo` (`pat-de`).
- **Trampas español-L1 atacadas:** Poner el lugar al final de la frase (`*我看书在家`); invertir el orden de posesión y adjetivos con `的`.

### Módulo 3 — Familia, Números 4–10 y Rutina *(Básico III · A1+)*
- **6 componentes VWFA:** `金(钅)`, `雨`, `走`, `足`, `衣(衤)`, `力`.
- **25 lexemas:** Familia (`爸爸`, `哥哥`, `姐姐`, `弟弟`, `妹妹`, `儿子`, `女儿`), números 4–10 (`四`, `五`, `六`, `七`, `八`, `九`, `十`), reloj y calendario (`点`, `分钟`, `昨天`, `星期`, `晚上`, `中午`), rutina y negación de existencia (`起床`, `睡觉`, `工作`, `休息`, `没有`).
- **2 microdiálogos + 2 lecturas:** Presentar a la familia (`dlg-8-family`) y rutina diaria con horarios (`dlg-9-routine`).
- **2 patrones activos:** `S + 没有 + Sust. / Verbo` (`pat-meiyou`) y `S + Hora (X点) + Verbo` (`pat-time-hour`).
- **Trampas español-L1 atacadas:** Negar `有` con `*不有` (siempre es `没有`); pronunciar con tono lleno la segunda sílaba neutra de `爸爸`, `哥哥`, `妹妹`; colocar la hora al final de la oración.

### Módulo 4 — Ciudad, Transporte, Compras y Clima *(Básico IV · A2 inicial)*
- **6 componentes VWFA:** `王`, `贝`, `广`, `气`, `风`, `竹(⺮)`.
- **25 lexemas:** Transporte y movimiento (`汽车`, `火车`, `飞机`, `地铁`, `怎么`, `走`, `坐`), lugares urbanos y deícticos (`医院`, `商店`, `饭馆`, `这里`, `那里`), compras y precios (`钱`, `块`, `多少`, `贵`, `便宜`, `衣服`), clima y sensaciones (`天气`, `冷`, `热`, `下雨`, `风`, `太`, `舒服`).
- **2 microdiálogos + 2 lecturas:** Cómo llegar en metro o taxi (`dlg-10-transport`) y clima + comprar ropa (`dlg-11-shopping-weather`).
- **2 patrones activos:** `S + 怎么 + Verbo / 坐 + Transporte + 去` (`pat-zenme`) y `太 + Adjetivo + 了` (`pat-tai-le`).
- **Trampas español-L1 atacadas:** Traducir «ir en metro a…» al revés (en mandarín: `坐地铁去 + Lugar`); olvidar el cierre `了` en exclamaciones con `太` (`太冷了`, `太贵了`).

### Módulo 5 — Experiencias, Pasado y Conversación A2 *(Básico V · A2 completo)*
- **6 componentes VWFA:** `禾`, `虫`, `鸟`, `页`, `欠`, `见`.
- **25 lexemas:** Modalidad y aspecto (`会`, `能`, `可以`, `已经`, `过`, `开始`), conectores y discurso (`因为`, `所以`, `但是`, `和`, `觉得`, `希望`, `问题`, `意思`, `非常`, `比`), relaciones y ocio (`认识`, `准备`, `帮助`, `旅游`, `运动`, `电影`, `唱歌`, `大家`, `一起`).
- **2 microdiálogos + 2 lecturas:** Gustos, habilidades y motivos (`dlg-12-plans-reasons`) y experiencias de viaje y conversación A2 (`dlg-13-experience`).
- **4 patrones activos:** `S + 会 / 可以 + Verbo` (`pat-hui-keyi`), `S + Verbo + 了 / 过 + Obj.` (`pat-le-guo`), `因为 + Causa，所以 + Efecto` (`pat-yinwei-suoyi`) y `A + 比 + B + Adjetivo` (`pat-bi`).
- **Trampas español-L1 atacadas:** Confundir `会` (saber hacer algo aprendido) con `可以` (permiso); usar `了` y `过` como «pasado conjugado» español en vez de aspecto; añadir `*很` dentro de comparaciones con `比` (`*他比我很高` → correcto: `他比我高`).

---

## 4. Compuertas de Dominio (*Mastery Gates*) sin Bloqueos Artificiales

En **C Mandarín** los adultos aprenden con autonomía: **ningún módulo está bloqueado con candados**. Un estudiante con algo de experiencia previa puede saltar a M3 o M4 de inmediato, mientras que el motor `computeBasicLevelsProgress` (en [`src/domain/curriculum/levelRoadmap.ts`](../src/domain/curriculum/levelRoadmap.ts)) mide con transparencia el estado real de cada módulo:

| Estado | Significado cognitivo | Comportamiento en la app |
| :--- | :--- | :--- |
| **`Consolidado` (`mastered`)** | Se cumplen todos los criterios de estabilidad FSRS-6, fading y patrones del módulo. | Mantenimiento automático por FSRS-6 + chequeos opcionales. |
| **`En curso` (`in_progress`)** | Hay trazas activas (ensayos tonales, tarjetas repasadas, patrones o chunks). | Destacado como foco activo cuando es el módulo pendiente más temprano. |
| **`Listo` (`ready`)** | El módulo previo ya se consolidó (o M1 tras iniciar M0). | Recomendado como siguiente paso natural. |
| **`Próximo` (`upcoming`)** | Aún sin actividad iniciada. | 100% explorable y enfocable en cualquier momento sin penalizaciones. |

### Criterios cuantitativos de dominio real
- **Módulo 0 (Fonética HVPT):**
  - `≥ 12 / 20` pares tonales evaluados en HVPT,
  - precisión tonal global `≥ 80%`,
  - `≥ 6` ensayos completados de *Tone Sandhi*.
- **Módulos 1–5 (Currículo básico):**
  - `≥ 75%` de los lexemas del módulo **estabilizados en FSRS-6** (`stability ≥ 3` días),
  - `≥ 50%` de los lexemas activos del módulo **libres de letras latinas** (`fadingLevel ≥ 1`, solo pista tonal o Hanzi puro),
  - `≥ 60%` de los patrones gramaticales del módulo consolidados (`masteryPercent ≥ 70%`).

### Chequeo de Nivel Multimodal (5 preguntas, sin castigo)
Disponible en cada módulo `M1–M5` mediante `buildLevelCheckpointQuestions` (100% determinista y offline):
1. **1 pregunta de oído tonal y *Tone Sandhi*** (evalúa el par tonal superficial real en habla conectada).
2. **2 preguntas de lectura en Hanzi puro** (sin pinyin, midiendo reconocimiento directo en la VWFA).
3. **1 pregunta de orden y estructura gramatical** (discrimina el orden chino natural frente a calcos del español).
4. **1 pregunta *cloze* en oración contextual** (recuperación del carácter en su contexto semántico real).

El resultado nunca resta vidas ni bloquea el progreso: devuelve un **diagnóstico por eje cognitivo** (tonos, hanzi puro, estructura y contexto) señalando exactamente qué bloque conviene reforzar en la siguiente sesión.

---

## 5. Cadencia Sostenible (30–40 min/día + 5 min nocturno)

A un ritmo realista de **35 minutos diarios** (con `maxNewPerSession = 5` lexemas/día y retención objetivo `0.90` en FSRS-6) más **5 minutos de consolidación nocturna** pre-sueño (solo trazas vistas ese día, cero ítems nuevos):

| Etapa | Semanas aprox. | Distribución recomendada dentro de los 35 min | Uso de foco modular (`activeModuleFocus`) |
| :--- | :---: | :--- | :--- |
| **Arranque (M0 + M1)** | Semanas 1–4 | 10 min Tonos HVPT · 8 min Componentes · 10 min SRS · 7 min Diálogos/Patrones | `Progresivo (M1→M5)` (las tarjetas nuevas entran estrictamente en orden M1→M5). |
| **Asentamiento (M2 + M3)** | Semanas 5–9 | 6 min Tonos/Pares mínimos · 6 min Componentes · 13 min SRS · 10 min Diálogos/Lecturas | Mantener `Progresivo` o activar `Enfocar M2/M3` para cerrar estabilidad antes de pasar al siguiente. |
| **Expansión A2 (M4 + M5)** | Semanas 10–16 | 5 min Calentamiento Sandhi · 5 min Confusables VWFA · 13 min SRS (+ *Reforzar frágiles*) · 12 min Lecturas *i+1* y Patrones A2 | Alternar `Enfocar M4/M5` con filtro **Reforzar tarjetas frágiles** (`lapses > 0` o `lastRating === 1`). |

> **Nota sobre ritmo real:** Completar los 6 módulos con retención estable del 90% y lectura sin pinyin toma habitualmente entre **11 y 16 semanas (77–111 días activos)**. Reducir el ritmo a 20 min/día simplemente extiende el calendario de forma proporcional sin perder retención gracias a FSRS-6.

---

## 6. Contratos Técnicos y Compatibilidad Offline-First

- **Esquemas Zod ([`src/data/schemas.ts`](../src/data/schemas.ts)):**
  - `ComponentEntrySchema`, `LexemeEntrySchema` y `MicroDialogueSchema` aceptan `moduleNumber?: 1 | 2 | 3 | 4 | 5` (con compatibilidad completa para ítems heredados de M1/M2).
  - `UserSettingsSchema` añade `activeModuleFocus: "all" | 1 | 2 | 3 | 4 | 5` con valor por defecto `"all"`, garantizando **retrocompatibilidad total** al importar copias de seguridad JSON `schemaVersion: 1 | 2`.
- **Motor puro de progreso y chequeos ([`src/domain/curriculum/levelRoadmap.ts`](../src/domain/curriculum/levelRoadmap.ts)):**
  - Cero dependencias circulares con `curriculumIndex.ts` y cero acoplamiento con React o IndexedDB: recibe los arrays del currículo y el estado de aprendizaje como parámetros puros para máxima testeabilidad unitaria.
- **Ordenamiento inicial del SRS:** `buildInitialSeedCards()` ordena las tarjetas iniciales estrictamente por `moduleNumber` (`M1 → M2 → M3 → M4 → M5`), garantizando que un principiante absoluto siempre empiece por supervivencia M1 mientras conserva libertad total para enfocar cualquier módulo desde **Ruta** o **SRS**.
