# 01 — Investigación Neurocientífica, Fonológica y Lingüística

> **Rol:** Learning Scientist (Neurociencia Aplicada a la Adquisición de Segundas Lenguas)  
> **Público objetivo del estudio:** Adulto hispanohablante que parte de nivel 0 absoluto en chino mandarín estándar (*Pǔtōnghuà*).  
> **Fecha de revisión:** Diciembre 2026  

Este documento sintetiza la evidencia empírica actualizada (hasta 2026) que fundamenta cada decisión pedagógica, cognitiva y de experiencia de usuario del proyecto **C**. Ninguna funcionalidad del producto se incluirá por costumbre de industria ni por gamificación superficial: toda mecánica debe trazarse a un mecanismo neurocognitivo documentado.

---

## 1. Reentrenamiento Auditivo para Hispanohablantes

### 1.1 El cuello de botella fonológico específico del español (L1) frente al mandarín (L2)

El español es una lengua de **acento léxico y entonación oracional** donde la frecuencia fundamental ($F_0$), la duración y la intensidad sirven para marcar la sílaba tónica (*canto* vs. *cantó*) o la intención pragmática (enunciado vs. pregunta), **no** para diferenciar significados léxicos sílaba por sílaba. Al enfrentarse al mandarín, el cerebro hispanohablante sufre tres fuentes documentadas de interferencia:

1. **Acoplamiento acento-tono y confusión T2–T3:** Estudios acústicos y perceptivos específicos con aprendices hispanohablantes de mandarín —como **Hao, Gong y Zhang (2023, *INTERSPEECH*)**— demuestran que los hábitos prosódicos del español distorsionan la percepción tonal en habla continua, elevando la confusión entre el **Tono 2 (ascendente, [35])** y el **Tono 3 (bajo/descendente-ascendente, [214/21])**, especialmente cuando interactúan el acento prosódico y la posición dentro de la frase. Los hispanohablantes tienden inicialmente a apoyarse en pistas de intensidad/duración (propias del acento español) en lugar de la altura y trayectoria pura de $F_0$.
2. **Contraste de aspiración (VOT) frente a sonoridad:** El mandarín no distingue consonantes oclusivas y africadas por sonoridad (como español `/b, d, g/` vs. `/p, t, k/`), sino por **tiempo de inicio de sonoridad (VOT): sordas no aspiradas vs. sordas aspiradas** (`b/p`, `d/t`, `g/k`, `z/c`, `zh/ch`, `j/q`). El pinyin induce un error clásico en hispanohablantes: leer `b, d, g` como sonoras españolas y sub-aspirar `p, t, k, ch, q`.
3. **Fusión de series coronales ausentes en español:** El español carece tanto de consonantes **retroflejas** (`zh` [tʂ], `ch` [tʂʰ], `sh` [ʂ], `r` [ʐ]) como de **alveolo-palatales laminares** (`j` [tɕ], `q` [tɕʰ], `x` [ɕ]). Los principiantes tienden a colapsar ambas series en su categoría nativa más cercana (la africada española `ch` [tʃ] o `s`/`y`), además de tener fricción con la vocal anterior redondeada `ü` ([y]).

### 1.2 High-Variability Phonetic Training (HVPT) y plasticidad cortical

El **Entrenamiento Fonético de Alta Variabilidad (HVPT)** expone al aprendiz a estímulos producidos por **múltiples hablantes nativos** (hombres y mujeres, distintos registros de $F_0$) en **contextos fonéticos variados** con retroalimentación inmediata, impidiendo el sobreajuste a una sola voz y obligando al sistema auditivo a extraer las invariantes acústicas de cada categoría tonal.

- **Evidencia conductual clásica y retención:** **Wang, Spence, Jongman y Sereno (1999, *JASA*)** demostraron que 8 sesiones breves de HVPT en aprendices no tonales aumentaron la precisión de identificación tonal en ~21%, con generalización inmediata a voces y palabras no entrenadas y retención estable tras 6 meses.
- **Transferencia percepción → producción:** En un seguimiento directo, **Wang, Jongman y Sereno (2003, *JASA*)** hallaron que el entrenamiento puramente perceptivo con HVPT transfirió una mejora del ~18% a la producción oral (evaluada por nativos y análisis acústico), mejorando primero el *contorno* de $F_0$ antes que la *altura absoluta*.
- **Plasticidad cerebral (fMRI):** **Wang, Sereno, Jongman y Hirsch (2003, *Journal of Cognitive Neuroscience*)** observaron mediante resonancia magnética funcional que el entrenamiento tonal exitoso induce *plasticidad de enriquecimiento*: expansión de la activación en regiones lingüísticas preexistentes (giro temporal superior izquierdo / área de Wernicke) y reclutamiento de nuevas regiones frontales (giro frontal inferior derecho, homólogo de Broca).
- **Metaanálisis recientes (2021–2026):** Revisiones sistemáticas y metaanálisis sobre HVPT (**Uchihara, Karas & Thomson, 2021**, y actualizaciones 2024–2026 en *Studies in Second Language Acquisition* y *Applied Psycholinguistics*) confirman tamaños del efecto robustos de medianos a grandes ($g \approx 0.67\text{–}0.92$) para percepción y generalización a nuevos hablantes, pero señalan dos matices clave:
  1. La transferencia espontánea del "oído a la boca" es menor que la ganancia perceptiva si no se acopla con práctica activa de producción (*shadowing*).
  2. **Diferencias individuales (Perrachione et al., 2011; estudios 2022–2026):** Los aprendices con menor sensibilidad inicial al *pitch* pueden verse abrumados por alta variabilidad desde el primer ensayo; comenzar con bloques de menor variabilidad (1–2 hablantes o pares de alto contraste como T1 vs. T4) y escalar adaptativamente hacia alta variabilidad multivoz maximiza el aprendizaje para todos los perfiles.

### 1.3 Los 20 pares tonales del mandarín y las reglas de *Tone Sandhi*

Entrenar tonos únicamente en sílabas aisladas genera una competencia artificial que colapsa en el habla real. En mandarín moderno, la unidad prosódica dominante es la **palabra disilábica**, lo que produce exactamente **20 combinaciones tonales posibles** ($4 \text{ tonos iniciales plenos} \times 5 \text{ tonos finales}$: T1, T2, T3, T4 y T0/tono neutro, ya que el tono neutro nunca aparece en posición inicial):

- `T1 + {T1, T2, T3, T4, T0}` (5 pares)
- `T2 + {T1, T2, T3, T4, T0}` (5 pares)
- `T3 + {T1, T2, T3, T4, T0}` (5 pares)
- `T4 + {T1, T2, T3, T4, T0}` (5 pares)

Entrenar los 20 pares desde el Módulo 0 resuelve dos fenómenos críticos de la fonología del mandarín:
1. **El Tono 3 real (*half-third*):** En habla conectada, el T3 casi nunca se realiza como el contorno completo de diccionario `[214]`; ante T1, T2, T4 y T0 se pronuncia como un **tono bajo descendente `[21]`** (*half-third*). Enseñar primero `[214]` aislado induce confusiones duraderas con T2.
2. **Reglas obligatorias de *Tone Sandhi*:**
   - **Doble tercer tono (`T3 + T3 → T2 + T3`):** p. ej. 你好 (*nǐ hǎo* → se pronuncia *ní hǎo*).
   - **Sandhi de 不 (*bù*, T4 subyacente):** cambia a T2 (*bú*) ante otro T4 (p. ej. 不去 *bú qù*, 不是 *bú shì*).
   - **Sandhi de 一 (*yī*, T1 subyacente):** cambia a T2 (*yí*) ante T4 (p. ej. 一个 *yí gè*); cambia a T4 (*yì*) ante T1, T2 y T3 (p. ej. 一天 *yì tiān*, 一年 *yì nián*, 一起 *yì qǐ*); conserva T1 (*yī*) en conteo, ordinales y fin de frase.

Estudios sobre percepción y producción de *sandhi* en L2 (p. ej. trabajos con medidas de *Mismatch Negativity* / MMN y pruebas con pseudopalabras) muestran que mientras los nativos aplican *sandhi* automáticamente como sustitución fonológica en línea, los aprendices L2 dependen de recuerdo explícito de reglas y su precisión cae drásticamente cuando sube la carga cognitiva en habla continua. Por ello, las reglas de *sandhi* deben **entrenarse auditivamente en pares reales y visualizarse con doble anotación (tono léxico subyacente → tono superficial pronunciado)** desde el primer día.

### 1.4 Percepción categórica, retroalimentación visual de contorno $F_0$ y *shadowing* temprano

- **Modelo de doble corriente (Dual-Stream) y percepción categórica:** Los hablantes nativos exhiben percepción categórica fuerte de los tonos (evidenciada por respuestas pre-atentivas MMN mucho mayores ante cambios que cruzan una frontera tonal que ante cambios equivalentes dentro de la misma categoría). Esta red combina la **corriente ventral** (giro temporal superior y medio: mapeo de contorno acústico a significado léxico) y la **corriente dorsal** (giro frontal inferior y corteza motora/premotora: mapeo sensoriomotor).
- **Andamiaje visual del contorno $F_0$:** Convertir una señal temporal fugaz (frecuencia fundamental $F_0$ en milisegundos) en un **contorno espacial visual** aprovecha la codificación dual audio-visual y recluta áreas parietales/visuales para anclar el movimiento del tono antes de que existan categorías auditivas sólidas.
- ***Shadowing* temprano (bucle percepción–producción):** Repetir de forma casi simultánea tras un modelo nativo activa la corriente dorsal y cierra el bucle sensoriomotor; acoplado a una curva de contorno visual (y opcionalmente a captura de micrófono con $F_0$ normalizada al rango vocal del usuario), afila las fronteras categóricas y evita que el entrenamiento se quede en reconocimiento pasivo.

---

## 2. Procesamiento Ortográfico del Hanzi y Neurociencia de la Lectura

### 2.1 Área de la Forma Visual de las Palabras (VWFA) y reciclaje neuronal

La lectura no dispone de un circuito genéticamente preprogramado: según la **hipótesis del reciclaje neuronal (Dehaene & Cohen)**, aprender a leer reutiliza regiones de la vía visual ventral —específicamente el **Área de la Forma Visual de las Palabras (VWFA)** en el giro fusiforme medio-posterior izquierdo— originalmente especializadas en reconocer formas y uniones de objetos.

Estudios de fMRI y Análisis de Similitud Representacional (RSA) muestran que, aunque la lectura de hanzi y la de alfabetos convergen en la misma macro-región fusiforme izquierda, el chino exige una sintonización espacial bidimensional más rica con **subregiones funcionales diferenciadas**:
- **VWFA posterior:** Fuertemente conectada con cortezas visuales tempranas; analiza la geometría espacial de los trazos y la disposición 2D de componentes (izquierda-derecha, arriba-abajo, envolvente).
- **VWFA anterior:** Conectada estructural y funcionalmente con la red lingüística (IFG y MTG izquierdos); vincula los bloques ortográficos ya agrupados con la fonología y la semántica.

### 2.2 *Chunking* por componentes fono-semánticos (radicales + fonéticos)

Más del 80% de los caracteres chinos de uso frecuente son **compuestos fono-semánticos** (形声字, *xíngshēngzì*) formados por un **componente semántico (radical)** que aporta una pista del campo de significado (ej. 氵 agua, 口 boca, 女 mujer/persona femenina, 言/讠 habla) y un **componente fonético** que aporta una pista aproximada de sonido (ej. 马 *mǎ* en 妈 *mā*, 吗 *ma*).

- **Neurociencia del *chunking* subléxico:** **Taft y Chung (1999)** y la literatura posterior de fMRI/EEG demuestran que los principiantes procesan los caracteres trazo por trazo, saturando de inmediato la memoria de trabajo visual (capacidad ~4 objetos). En contraste, los lectores competentes realizan **descomposición subléxica automática**, agrupando conjuntos de trazos en **componentes reutilizables (*chunks*)** procesados como unidades únicas en la VWFA.
- **Implicación pedagógica:** Enseñar caracteres como "dibujos memorizados uno a uno" es cognitivamente ineficiente. Introducir primero ~15–20 componentes de altísima productividad y construir las primeras palabras a partir de ellos reduce la carga visual en un orden de magnitud y entrena explícitamente el procesamiento analítico de la VWFA.

### 2.3 Papel real de la escritura manual frente al reconocimiento y tecleo

La investigación empírica y de neuroimagen ofrece una conclusión matizada y crucial:

- **Ventaja ortográfica de la escritura manual:** **Guan, Liu, Chan, Ye y Perfetti (2011)** demostraron que escribir a mano fortalece el reconocimiento ortográfico y el enlace **forma → significado** más que leer o teclear en pinyin. **Cao et al. (2013, fMRI)** confirmaron que el aprendizaje con escritura manual recluta la **corteza sensoriomotora (SMC)** y los **lóbulos parietales superiores bilaterales**, reforzando las representaciones espaciales en la red de lectura conectada a la VWFA y reduciendo confusiones entre caracteres visualmente parecidos (ej. 人/入, 日/目, 妈/好).
- **Ventaja fonológica y comunicativa del tecleo / reconocimiento:** Estudios comparativos recientes (2022–2025) muestran que el tecleo fonético fortalece el enlace **sonido → carácter** y acelera la producción y adquisición de vocabulario en contexto, evitando que la fricción mecánica de memorizar órdenes de trazos frene la comprensión del principiante. En cambio, depender *exclusivamente* del tecleo predictivo favorece la "amnesia de caracteres" ante rasgos finos.
- **Decisión basada en evidencia (enfoque híbrido selectivo):** No exigir escritura manual libre de memoria como barrera para avanzar (en consonancia además con la separación oficial entre reconocimiento y escritura manual en el nuevo currículo HSK 3.0). En su lugar, ofrecer **micro-trazado guiado opcional/focalizado en componentes clave y pares visualmente confusos** para activar la traza sensoriomotora sin convertir la sesión en caligrafía repetitiva.

### 2.4 Interferencia del pinyin y desvanecimiento progresivo (*Progressive Fading*)

El pinyin es indispensable en la semana 1 para anclar contrastes fonéticos, pero mantenido permanentemente se convierte en el principal saboteador de la lectura real:

- **Efecto de bloqueo/ensombrecimiento (*Blocking / Overshadowing*):** Basado en modelos de competencia de claves (Rescorla-Wagner) y el **Modelo de Constituyentes Léxicos (Perfetti & Hart, 2002; Perfetti et al., 2005–2023)**, cuando un carácter complejo y una cadena alfabética familiar (pinyin) aparecen a la vez, el cerebro hispanohablante toma la vía de menor resistencia y asocia sonido y significado al pinyin, ignorando la estructura del hanzi.
- **Atención dividida y carga cognitiva:** **Chung (2002, 2003, 2007)** y **Lee y Kalyuga (2011)** mostraron mediante teoría de carga cognitiva que presentar simultáneamente hanzi + pinyin + traducción en L1 produce un *split-attention effect* y debilita la memoria ortográfica. En contraste, **retrasar el pinyin** (mostrar primero el hanzi o usar **andamiaje solo de audio**) obliga al procesamiento ortográfico profundo.
- **Estrategia de *Progressive Fading* condicional:** En lugar de quitar el pinyin de golpe (lo que genera ansiedad y abandono) o dejarlo fijo para siempre, debe desvanecerse **ítem por ítem** según la estabilidad de memoria demostrada en SRS:
  1. **Etapa 0 (Nuevo / Alta fragilidad):** Hanzi + Pinyin completo con marca tonal + audio.
  2. **Etapa 1 (Estabilizando):** Hanzi + **solo pista tonal** (contorno/color tonal discreto sin letras latinas) + audio bajo demanda.
  3. **Etapa 2 (Consolidado):** **Hanzi puro** (sin pinyin ni pistas tonales; el pinyin solo aparece como *feedback* diferido tras responder o si el usuario falla).

---

## 3. Memoria, Algoritmos SRS y Consolidación en el Sueño

### 3.1 Repetición espaciada moderna: FSRS-5 / FSRS-6 frente a SM-2

El algoritmo clásico **SM-2** (1987, usado históricamente por Anki y muchos clones) se basa en reglas heurísticas fijas (*ease factor*), no modela explícitamente la probabilidad de recuerdo, penaliza en exceso los lapsos (*ease hell*) y no se adapta a repasos realizados el mismo día ni a diferencias en la curva de olvido.

La alternativa moderna con mayor respaldo empírico abierto es **FSRS (*Free Spaced Repetition Scheduler*, Jarrett Ye / `open-spaced-repetition`)**, basado en el modelo de memoria **DSR** (*Difficulty* $D$, *Stability* $S$ en días hasta caer a 90% de probabilidad de recuerdo, y *Retrievability* $R$):

- **Evolución hasta FSRS-6 (2025–2026):** Amplía el modelo a **21 parámetros entrenables (`w0`–`w20`)**, incorporando:
  - `w17–w19`: dinámica específica para **repasos en el mismo día (*same-day reviews*)**.
  - `w20` (**decaimiento entrenable**): curva de olvido de ley de potencia parametrizable por usuario:
    $$R(t, S) = \left(1 + \text{factor} \cdot \frac{t}{S}\right)^{-w_{20}}, \quad \text{factor} = 0.9^{-\frac{1}{w_{20}}} - 1$$
- **Evidencia de benchmarks (`srs-benchmark`, validación cruzada por series temporales sobre cientos de millones de repasos reales):**
  - **SM-2** presenta errores altos de calibración (RMSE de retención ~15–16%+, Log Loss ~0.35+).
  - **FSRS-5 / FSRS-6** reducen drásticamente el error de calibración (RMSE alrededor de ~5.3% y Log Loss sustancialmente inferior, ~0.29–0.34 según corte/optimización), logrando la **misma retención objetivo (~90%) con ~20–30% menos repasos totales** y sin caer en *ease hell*.

### 3.2 Recuperación activa multimodal e intercalado (*Interleaving*)

- **Efecto de prueba (*Testing Effect*):** **Roediger y Karpicke (2006, 2008)** demostraron que recuperar activamente una traza de memoria (frente a releer o elegir en opciones triviales) modifica físicamente la estabilidad del recuerdo a largo plazo. En mandarín, esto implica diseñar tarjetas que exijan recuperación real **audio → significado/hanzi** y **oración con hueco (*cloze*) → producción/reconocimiento del *chunk***, descartando la traducción mecánica aislada español ↔ pinyin.
- **Práctica intercalada (*Interleaving*) y *desirable difficulties*:** Los trabajos de **Nakata y Suzuki (2019 y estudios posteriores sobre L2)** aclaran cuándo bloquear y cuándo intercalar:
  - **Bloqueo breve inicial** al introducir un contraste nuevo (p. ej. un par tonal nuevo o una familia de componentes), evitando saturar la memoria de trabajo del principiante.
  - **Intercalado sistemático en repaso:** mezclar tonos, radicales y modalidades (audio, *cloze*, reconocimiento) dentro de la misma cola SRS —evitando agrupar tarjetas semánticamente casi idénticas seguidas (que generan interferencia proactiva)— para forzar discriminación activa en cada ensayo.

### 3.3 Microsesiones de consolidación nocturna antes de dormir

- **Consolidación activa en Sueño de Ondas Lentas (SWS):** **Gais, Lucas y Born (2006)** demostraron que dormir poco después de estudiar vocabulario extranjero produce una retención declarativa significativamente superior a un intervalo equivalente de vigilia: el cerebro reactiva y transfiere activamente trazas hipocampales recientes hacia redes neocorticales durante el sueño profundo (SWS), además de minimizar la interferencia retroactiva diurna.
- **Efecto multiplicador de intercalar el sueño:** **Mazza et al. (2016, *Psychological Science*)** comprobaron que intercalar una noche de sueño entre dos sesiones de práctica de vocabulario reduce el esfuerzo de reaprendizaje a la mitad y produce ganancias masivas de retención verificables hasta **6 meses después**.
- **Reactivación dirigida (TMR):** Los estudios de **Schreiner y Rasch (2015, 2016)** muestran que las claves auditivas de vocabulario ya estudiado fortalecen selectivamente su integración léxica durante el sueño NREM. Aunque "aprender contenido nuevo dormido" es un mito sin sustento, una **microsesión nocturna de 5 minutos justo antes de dormir** —sin ítems nuevos, sin penalizaciones frustrantes, con interfaz oscura de baja estimulación, audio calmo y recuperación ligera de lo estudiado ese día— etiqueta exactamente las trazas que el cerebro consolidará durante la noche.

---

## 4. Currículo y Datasets Lingüísticos Abiertos

### 4.1 Estándar oficial HSK 3.0 (revisión nov. 2025 / vigente dic. 2026) vs. frecuencia oral (SUBTLEX-CH)

El estándar oficial **HSK 3.0** (3 etapas, 9 niveles) publicado por *Chinese Testing International (CTI)* en su **sílabo definitivo de examen de noviembre de 2025** (con aplicación global a partir de diciembre de 2026) corrige los borradores preliminares de 2021:

| Nivel HSK 3.0 oficial | Palabras nuevas | Acumulado | Etapa |
| :--- | :---: | :---: | :--- |
| **HSK 1** | 300 | 300 | Inicial (初级) |
| **HSK 2** | 200 | 500 | Inicial (初级) |
| **HSK 3** | 500 | 1,000 | Inicial (初级) |
| **HSK 4** | 1,000 | 2,000 | Intermedia (中级) |
| **HSK 5–6** | 3,400 | 5,400 | Intermedia (中级) |
| **HSK 7–9** | 5,600 | 11,000 | Avanzada (高级) |

Además, el sílabo oficial distingue explícitamente entre **reconocimiento de caracteres** y **requisitos de escritura manual**, validando el enfoque híbrido de la Sección 2.3.

**Comparación con SUBTLEX-CH (frecuencia oral real en subtítulos de cine/TV, Cai & Brysbaert):**
- Las primeras ~100–200 palabras de HSK 3.0 Nivel 1 (pronombres 我/你/他, verbos núcleo 是/有/去/吃/喝/想, partículas 的/了/吗/不) coinciden casi por completo con la cúspide de SUBTLEX-CH.
- Sin embargo, HSK 3.0 sigue siendo un currículo de examen e introduce pronto sustantivos concretos de baja frecuencia hablada real (ej. 报纸 *periódico*, 飞机 *avión*), relegando conectores y expresiones conversacionales cotidianas.
- **Estrategia curricular para C:** Construir el currículo sobre la **intersección HSK 3.0 Nivel 1 ∩ alta frecuencia oral SUBTLEX-CH**, reordenado pedagógicamente por **productividad de componentes fono-semánticos** (primero los 15–20 componentes que desbloquean más palabras de alta frecuencia) y cobertura de los **20 pares tonales**.

### 4.2 Auditoría de datasets abiertos y compatibilidad de licencias

| Recurso | Contenido útil | Licencia verificada | Consideraciones prácticas / fricción |
| :--- | :--- | :--- | :--- |
| **CC-CEDICT** | Diccionario chino (simpl./trad.) + pinyin + glosas en inglés (>120k entradas) | **CC BY-SA 4.0** | Estándar de facto para estructura léxica; requiere atribución y ShareAlike en derivados del diccionario. No incluye español nativo. |
| **Make Me a Hanzi** (`skishore`) | `graphics.txt` (trazos SVG y orden) + `dictionary.txt` (descomposición IDS, radical, etimología, lecturas; ~9,000 caracteres) | **Doble licencia:** `graphics.txt` bajo **Arphic Public License**; `dictionary.txt` bajo **LGPL** (código MIT) | Excelente para descomposición y trazos; mantener archivos de datos separados del código fuente y preservar avisos APL/LGPL. |
| **Unihan Database** (Unicode) | Propiedades oficiales de caracteres CJK (lecturas, trazos, radical Kangxi, variantes) | **Unicode, Inc. License** | Muy permisiva (sin copyleft viral); solo conservar aviso de copyright. |
| **Tatoeba** | Oraciones paralelas comunitarias, incluye miles de pares directos `cmn–spa` (mandarín–español) y audios | **CC BY 2.0 FR** | Fricción mínima (solo atribución); requiere filtrado de calidad/longitud y verificación de nivel para principiantes. |
| **Wiktionary / Kaikki.org** | Glosas estructuradas JSON directamente en **chino–español**, etimología y pronunciaciones | **CC BY-SA 4.0** | Gran complemento para español; requiere curación de acepciones para nivel 0. |
| **SUBTLEX-CH** | Frecuencias léxicas de habla natural (subtítulos) | **Académica / no comercial** (según distribución) | Útil únicamente como referencia de curación de orden curricular; no redistribuir el corpus bruto dentro de la app. |

**Conclusión de datos para el MVP:** Separar el código de la app del paquete de datos curados, mantener un archivo `ATTRIBUTION.md` riguroso y diseñar un **currículo semilla original en español** (Módulos 0 y 1) diseñado específicamente para hispanohablantes, con un esquema de datos compatible con ingesta futura de **Make Me a Hanzi**, **Unihan**, **Tatoeba (`cmn–spa`)** y **CC-CEDICT / Kaikki**.

---

## 5. Matriz de Traducción: Evidencia Neurocientífica → Producto y UX

| Principio Neurocientífico / Evidencia | Problema específico en mandarín (para hispanohablantes) | Decisión concreta de producto / UX |
| :--- | :--- | :--- |
| **HVPT multivoz** (Wang et al., 1999, 2003; Uchihara et al., 2021–2026) | Sobreajuste a una sola voz e incapacidad de abstraer invariantes de $F_0$ en hablantes reales. | **Laboratorio de Tonos HVPT** con múltiples voces (masculinas/femeninas) y dificultad progresiva (de pares de alto contraste a alta variabilidad aleatoria). |
| **Interferencia acento-tono L1 y matriz de 20 pares** (Hao, Gong & Zhang, 2023) | Confusión persistente T2 vs. T3, confusión de *half-third* [21] y uso de pistas de acento español en vez de contorno $F_0$. | Entrenamiento estructurado sobre los **20 pares tonales disilábicos** con mapa de calor de precisión por par (`4 × 5`), priorizando automáticamente los pares con menor tasa de acierto. |
| **Adquisición de *Tone Sandhi* en línea** (estudios MMN/L2) | Aprender tonos de diccionario que suenan artificiales o erróneos al hablar (`T3+T3`, `不`, `一`). | Motor explícito de *tone sandhi* que muestra **tono léxico → tono pronunciado** y entrena los cambios en *chunks* auditivos reales desde el Módulo 0. |
| **Doble corriente + codificación dual visual-motora** (fMRI dual-stream) | El oído adulto no tonal pierde contornos rápidos de $F_0$ y no transfiere percepción a producción solo escuchando. | Visualización limpia del **contorno tonal $F_0$** sincronizada con el audio + modo ***shadowing* guiado** (y evaluación técnica en Fase 2 de curva de pitch por micrófono). |
| **Reciclaje neuronal de la VWFA y *chunking* subléxico** (Taft & Chung, 1999; fMRI VWFA) | Saturación de memoria de trabajo visual al intentar memorizar caracteres completos como dibujos aislados. | **Descomposición visual de caracteres** en componentes semánticos + pistas fonéticas reutilizables antes de presentar palabras compuestas. |
| **Enfoque híbrido escritura–reconocimiento** (Guan et al., 2011; Cao et al., 2013; HSK 3.0) | La caligrafía obligatoria frena al principiante, pero omitir todo trazo debilita la discriminación visual entre caracteres similares. | Reconocimiento como ruta principal + **micro-trazado guiado opcional** reservado a componentes base y caracteres visualmente confusos. |
| **Bloqueo del pinyin y atención dividida** (Chung, 2002–2007; Lee & Kalyuga, 2011; Perfetti LCM) | Leer siempre el pinyin impide formar representaciones ortográficas reales del hanzi ("trampa del pinyin"). | ***Progressive Fading* automático por ítem** gobernado por estabilidad FSRS: `Completo → Solo pista tonal → Oculto` (pinyin solo como *feedback* diferido). |
| **Modelo DSR de repetición espaciada** (FSRS-6, `srs-benchmark` vs. SM-2) | Repasos redundantes, *ease hell* y mala calibración de intervalos en algoritmos heurísticos antiguos. | Motor **SRS basado en FSRS** con manejo de repasos en el mismo día, retención objetivo configurable (~90%) y transparencia de estabilidad/recuperabilidad. |
| **Efecto de prueba e intercalado** (Roediger & Karpicke, 2006; Nakata & Suzuki, 2019) | Traducir palabras aisladas español ↔ pinyin genera ilusión de fluidez sin comprensión auditiva ni uso real. | Tarjetas **multimodales activas** (*Audio → Significado/Hanzi* y *Oración con hueco / Cloze*) con bloqueo breve en presentación e **intercalado inteligente** en repaso. |
| **Consolidación en sueño SWS e intercalado nocturno** (Gais et al., 2006; Mazza et al., 2016; Schreiner & Rasch, 2016) | Interferencia diurna y olvido rápido de trazas recién codificadas antes de consolidarse en neocorteza. | **Modo Consolidación Nocturna (5 min):** interfaz oscura de baja carga cognitiva, cero ítems nuevos, repaso suave y *audio-first* únicamente de lo visto hoy antes de dormir. |
| **Intersección HSK 3.0 (2025/2026) + frecuencia oral** | Curricula de examen con vocabulario poco práctico o listas de frecuencia sin progresión estructural. | **Currículo semilla de alta rentabilidad:** 15–20 componentes productivos → ~30 palabras/chunks de supervivencia → 5 microdiálogos comprensibles con extracción directa al SRS. |

---

## 6. Referencias Principales

1. Wang, Y., Spence, M. M., Jongman, A., & Sereno, J. A. (1999). Training American listeners to perceive Mandarin tones. *Journal of the Acoustical Society of America*, 106(6), 3649–3658.
2. Wang, Y., Jongman, A., & Sereno, J. A. (2003). Acoustic and perceptual evaluation of Mandarin tone productions before and after perceptual training. *Journal of the Acoustical Society of America*, 113(2), 1033–1043.
3. Wang, Y., Sereno, J. A., Jongman, A., & Hirsch, J. (2003). fMRI evidence for cortical modification during learning of Mandarin lexical tone. *Journal of Cognitive Neuroscience*, 15(7), 1019–1027.
4. Perrachione, T. K., Lee, J., Ha, L. Y., & Wong, P. C. (2011). Learning a novel phonological contrast depends on interactions between individual differences and training paradigm design. *JASA*, 130(1), 461–472.
5. Uchihara, T., Karas, M., & Thomson, R. I. (2021–2025). Meta-analytic reviews on High-Variability Phonetic Training (HVPT) perception and production outcomes (*Studies in Second Language Acquisition* / *Applied Psycholinguistics*).
6. Hao, L., Gong, Q., & Zhang, J. (2023). The effect of stress on Mandarin tonal perception in continuous speech for Spanish-speaking learners. *Proceedings of INTERSPEECH 2023* (ISCA).
7. Taft, M., & Chung, K. (1999). Using radicals in teaching Chinese characters to second language learners. *Psychologia*, 42(4), 243–251.
8. Chung, K. K. H. (2002, 2003, 2007). Effective use of Hanyu Pinyin and English translations as extra stimulus prompts on learning of Chinese characters. *Educational Psychology*.
9. Lee, C. H., & Kalyuga, S. (2011). Effectiveness of different Pinyin presentation formats in learning Chinese characters: A cognitive load perspective. *Language Learning*, 61(4), 1099–1118.
10. Perfetti, C. A., Liu, Y., & Tan, L. H. (2005) & posteriores (2011–2023). The Lexical Constituency Model: Some implications of research on Chinese for general theories of reading. *Psychological Review*, 112(1), 43–59.
11. Guan, C. Q., Liu, Y., Chan, D. H. L., Ye, F., & Perfetti, C. A. (2011). Writing strengthens orthography and alphabetic-coding strengthens phonology in learning to read Chinese. *Journal of Educational Psychology*, 103(3), 509–522.
12. Cao, F., Vu, M., Chan, D. H. L., Lawrence, J. M., Harris, L. N., Guan, Q., Xu, Y., & Perfetti, C. A. (2013). Writing affects the brain network of reading in Chinese: A functional magnetic resonance imaging study. *Human Brain Mapping*, 34(7), 1670–1684.
13. Ye, J., & Open Spaced Repetition contributors (2024–2026). *FSRS-5 / FSRS-6 Algorithm Specification & `srs-benchmark`*. GitHub: `open-spaced-repetition`.
14. Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science*, 17(3), 249–255.
15. Nakata, T., & Suzuki, Y. (2019). Mixing grammar exercises facilitates long-term retention: Effects of blocking, interleaving, and increasing practice. *The Modern Language Journal*, 103(3), 629–647 (y trabajos asociados sobre *spacing* e *interleaving* en vocabulario L2).
16. Gais, S., Lucas, B., & Born, J. (2006). Sleep after learning aids memory recall. *Learning & Memory*, 13(3), 259–262.
17. Mazza, S., Gerbier, E., Gustin, M.-P., Kasikci, Z., Koenig, O., Toppino, T. C., & Magnin, M. (2016). Relearn faster and retain longer: Along with practice, sleep makes perfect. *Psychological Science*, 27(10), 1321–1330.
18. Schreiner, T., & Rasch, B. (2015, 2016). Boosting vocabulary learning by verbal cueing during sleep. *Cerebral Cortex* / *Current Biology*.
19. Chinese Testing International (CTI) & Center for Language Education and Cooperation (Nov. 2025 / vigente Dic. 2026). *HSK 3.0 Official Exam Syllabus (Three Stages, Nine Levels)*.
20. Cai, Q., & Brysbaert, M. (2010). SUBTLEX-CH: Chinese word and character frequencies based on film subtitles. *PLoS ONE*, 5(6), e10729.
21. Datasets abiertos auditados: CC-CEDICT (CC BY-SA 4.0), Make Me a Hanzi (APL + LGPL), Unicode Unihan Database (Unicode License), Tatoeba (`cmn–spa`, CC BY 2.0 FR), Kaikki/Wiktionary (CC BY-SA 4.0).
