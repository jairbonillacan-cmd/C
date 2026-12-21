# Atribuciones y Licencias de Recursos de Terceros

El código fuente de la aplicación **C** se distribuye de forma independiente a los datos lingüísticos y recursos de terceros integrados. A continuación se detallan las fuentes, licencias y avisos correspondientes:

## 1. Datos de trazos vectoriales de caracteres (Hanzi)
- **Fuente:** `hanzi-writer-data` (derivado de *Make Me a Hanzi*, creado por Shaunak Kishore, basado en las fuentes tipográficas Arphic PL KaitiM GB y Arphic PL UKai de Arphic Technology Co., Ltd., 1999).
- **Archivos en este proyecto:** Subconjunto local en `public/hanzi-data/*.json` generado mediante `scripts/data/sync-hanzi-data.mjs`.
- **Licencia de los datos gráficos:** **Arphic Public License (APL)**. Cualquier modificación redistribuida de dichos archivos de trazos debe conservar este aviso y distribuirse bajo la misma licencia APL.
- **Librería de renderizado:** `hanzi-writer` — Licencia **MIT**.

## 2. Algoritmo de Repetición Espaciada (FSRS-6)
- **Librería:** `ts-fsrs` (`open-spaced-repetition`, Jarrett Ye y colaboradores).
- **Licencia:** **MIT**.

## 3. Detección de frecuencia fundamental ($F_0$)
- **Librería:** `pitchy` (McLeod Pitch Method).
- **Licencia:** **MIT**.

## 4. Audio multivoz HVPT (Pipeline reproducible)
- **Motor neural de referencia:** **Kokoro-82M** (`v1.1-zh` / `kokoro-onnx` / `sherpa-onnx`, voces chinas `zf_xiaobei`, `zf_xiaoxiao`, `zm_yunxi`, `zm_yunjian`).
- **Licencia:** **Apache License 2.0**.

## 5. Currículo semilla (Módulos 0 y 1)
- Redactado originalmente en español para este proyecto con base en principios fonológicos, intersección de alta frecuencia oral y referencias abiertas públicas (HSK 3.0 oficial de CTI, nov. 2025).
- Preparado para ingesta futura opcional de **Unicode Unihan** (Unicode License), **Tatoeba `cmn–spa`** (CC BY 2.0 FR), **CC-CEDICT** (CC BY-SA 4.0) y **Kaikki / Wiktionary** (CC BY-SA 4.0).
