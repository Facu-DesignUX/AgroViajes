# Documento de Especificación Técnica y Funcional

## Proyecto: Asistente Predictivo de Carga Logística (Sector Manisero)

### 1. Visión General del Proyecto

La aplicación es una herramienta web progresiva y de consulta rápida, diseñada específicamente para choferes de camiones en la industria agropecuaria (cosecha de maní). Su propósito es cruzar datos meteorológicos hiperlocales con reglas físicas del cultivo para predecir si habrá condiciones de carga en el lote, evitando tiempos de espera improductivos debido a parates de maquinaria por humedad o rocío.

**Principios de Diseño:**

* **Ultra-Ligera:** Pensada para zonas rurales con conectividad mínima (Edge/3G).
* **Fricción Cero:** Sin registros, sin mapas pesados, orientada a la acción inmediata.
* **Decisión Visual:** Interfaz basada en colores (Semáforo) y tendencias claras.

---

### 2. Stack Tecnológico

El proyecto se basa en una arquitectura *Serverless* (sin backend propio) y *Client-Side* total.

| Componente | Tecnología Seleccionada | Justificación |
| --- | --- | --- |
| **Frontend Core** | HTML5 y Vanilla JS (ES6+) | Máxima velocidad de carga, sin dependencias de frameworks que requieran actualizaciones. |
| **Estilos** | CSS3 Puro (Flexbox/Grid) | Diseño *Mobile First*, uso de variables CSS para los estados de alerta, sin librerías pesadas. |
| **Fuente de Datos** | API Open-Meteo | Gratuita, sin API Keys, precisión por coordenadas, incluye `weathercodes` y punto de rocío exacto. |
| **Persistencia** | `localStorage` nativo del navegador | Almacenamiento temporal de la última consulta y ubicaciones frecuentes para uso offline parcial. |

---

### 3. Arquitectura de la Interfaz (UX/UI)

La aplicación funcionará como una *Single Page Application* (SPA). Las transiciones entre pantallas se manejarán manipulando la clase CSS `display: none` mediante JavaScript.

#### Pantalla 1: Ingreso de Parámetros (Inicio)

**Pantalla 1: Ingreso de Parámetros (Inicio)**
Formulario optimizado para uso Intuitivo y practico

Selector de Destinos Guardados: Un <select> que se alimenta dinámicamente del localStorage. Mostrará los lotes y plantas que el usuario haya guardado previamente.

Input de Coordenadas (Nuevo Destino): Un campo de texto donde el usuario puede pegar las coordenadas extraídas de Google Maps. Un algoritmo (Regex) en JS limpiará el texto para extraer Latitud y Longitud.

Guardar en Agenda (Opcional): Si el usuario ingresa coordenadas nuevas, aparecerá un pequeño campo de texto adicional y un botón que diga: "Guardar este lote como..." (Ej: "Lote de los Pérez"). Al guardar, se añade a la lista desplegable para futuros viajes.

Selector de Turno: Input tipo datetime-local etiquetado como "¿A qué hora estimás cargar?".

Llamado a la acción: Botón primario "Consultar Pronóstico".

#### Pantalla 2: Panel de Decisión (Tablero)

Estructura visual dividida en tres niveles de profundidad de información.

1. **El Veredicto (Header):**
* Diseño: Contenedor superior con `border-radius: 0 0 50% 50%`.
* Comportamiento: El color de fondo y el texto cambian según el estado de la hora consultada (Verde: "Vía Libre", Amarillo: "Riesgo de Demora", Rojo: "Probabilidad de NO CARGA: ALTA").
* Datos visibles: Humedad (%), Temperatura (°C), Punto de Rocío (°C) y Probabilidad de Lluvia (%).


2. **Carrusel de 24 Horas (Timeline):**
* Diseño: Contenedor con `overflow-x: auto` para deslizamiento horizontal.
* Tarjetas: Cada bloque horario muestra la hora, ícono del clima, humedad y probabilidad de lluvia. Los bordes superior e inferior de la tarjeta se colorean (verde, amarillo o rojo) según el riesgo de esa hora.
* Tendencia: Un ícono de flecha (↘️ o ↗️) indica si las condiciones están mejorando o empeorando respecto a la hora anterior (Inercia térmica de la maquinaria).


3. **Pronóstico Extendido de 7 Días:**
* Diseño: Acordeón nativo usando las etiquetas `<details>` y `<summary>`.
* Contenido: Lista compacta para evaluar ventanas de carga a futuro si el día actual está bloqueado.



---

### 4. Motor Lógico y Reglas de Negocio

El núcleo de la aplicación es la función que procesa el JSON de Open-Meteo. La evaluación no es puramente matemática, sino que interpreta el contexto agrícola de la cosecha de maní (otoño/invierno).

**Parámetros Críticos Evaluados:**
Se define un margen de seguridad térmica de 3°C para compensar los microclimas de los lotes y los "bajos" topográficos.

* 🔴 **ESTADO ROJO (Carga Detenida / Riesgo Alto)**
* **Condición de Niebla:** Si el `weathercode` es 45 o 48 (Bloqueo absoluto por condensación visible).
* **Condición de Llovizna:** Si el `weathercode` es 51, 53 o 55 (Precipitación persistente).
* **Condición de Lluvia:** Si la precipitación esperada es > 0.5 mm.
* **Condición de Humedad Extrema:** Si la Humedad Relativa es >= 85%.
* **Condición de Helada:** Si la Temperatura es <= 2°C (Aviso de hielo en la andana, demora garantizada hasta el mediodía).


* 🟡 **ESTADO AMARILLO (Riesgo Intermedio / Al Límite)**
* **Condición Térmica:** Si la diferencia entre Temperatura y Punto de Rocío es <= 3°C.
* **Condición de Humedad:** Si la Humedad Relativa está entre 70% y 84%.


* 🟢 **ESTADO VERDE (Vía Libre)**
* Cualquier otra condición fuera de los parámetros de riesgo (Diferencia térmica > 3°C y Humedad < 70%).



---

### 5. Resiliencia, Prevención de Fallos y Casos Límite

Para garantizar que la aplicación no falle en condiciones de campo, se implementan los siguientes sistemas de seguridad (Failsafes) a nivel de JavaScript:

1. **Filtro de Zona Horaria (Timezone Sync):**
* Riesgo: Desfase horario entre la respuesta UTC del satélite y el reloj del teléfono.
* Solución: La llamada a la API incluirá por defecto el parámetro `timezone=America/Argentina/Cordoba` para alinear los datos de la franja horaria exactamente con el lugar de la carga.


2. **Modo Offline y Temporizador de Red (Timeout):**
* Riesgo: El usuario presiona consultar, la señal de red se corta y la pantalla queda cargando indefinidamente.
* Solución: Uso de `AbortController` en el `fetch` con un límite de 10 segundos. Si falla, el sistema captura el error y recupera el último JSON guardado en `localStorage`. Se muestra un *banner* fijo color amarillo: *"⚠️ DATOS SIN CONEXIÓN - Mostrando última consulta"*.


3. **Detección de Sesiones Huérfanas (Stale Data):**
* Riesgo: El usuario deja la aplicación abierta, bloquea el celular y vuelve a mirar la pantalla horas después. Los datos y el semáforo estarán desactualizados.
* Solución: Uso del evento `document.addEventListener("visibilitychange")`. Al desbloquear el teléfono, el sistema compara la hora actual con el *timestamp* de la última consulta. Si pasaron más de 30 minutos, se inyecta un botón pulsante de advertencia que exige "Actualizar Datos".


---

### 6. Despliegue y Distribución (Puesta en Producción)

Al ser una aplicación 100% *Client-Side* (solo archivos estáticos HTML, CSS y JS), no requiere la contratación ni configuración de servidores backend tradicionales.

* **Hosting Recomendado:** Plataformas de despliegue continuo gratuitas como **Vercel**, **Netlify** o **GitHub Pages**.
* **Distribución Fricción Cero:** El usuario final (el chofer) no necesita entrar a la Google Play Store ni instalar nada. Se le comparte un enlace web corto (URL) por WhatsApp. Al abrirlo en el navegador de su celular, la aplicación ya está operativa.
* **Transformación a PWA (Progressive Web App):** En una segunda fase (post-MVP), se agregará un archivo `manifest.json` y un *Service Worker* básico. Esto permitirá que al abrir la web, el navegador del celular sugiera automáticamente: *"Agregar a la pantalla principal"*. A partir de ese momento, funcionará y se verá exactamente igual que una app nativa, con su propio ícono junto a las demás aplicaciones del teléfono, operando sin la barra de direcciones del navegador.

### 7. Evolución y Escalabilidad (Roadmap Futuro)

La arquitectura en Vanilla JS fue elegida para garantizar la máxima velocidad en la versión inicial. Sin embargo, el proyecto está preparado para escalar sin necesidad de reescribir todo el código base:

1. **Sincronización en la Nube (Backup de Agenda)**:

Estado Actual (MVP): La agenda de destinos frecuentes (coordenadas y nombres) la crea el propio usuario y se guarda localmente en el localStorage de su navegador. Esto mantiene la app 100% offline y de costo cero.

Evolución: Si el usuario cambia de celular o borra los datos del navegador, perdería su libreta de lotes. A futuro, se podría agregar un botón de "Exportar/Importar Destinos" (que genere un archivo pequeño de texto para guardar en WhatsApp) o, en una versión más avanzada, conectar la app a una base de datos gratuita como Firebase únicamente para hacer un backup de la agenda de coordenadas.

### 8. Costos Operativos y Mantenimiento

Gracias a las decisiones de diseño arquitectónico, el costo de mantener esta aplicación en línea para una flota de camiones pequeña o mediana es de **$0 (Cero dólares)**.

* **Servidor (Hosting):** $0 (Planes gratuitos para sitios estáticos).
* **Base de Datos:** $0 (Uso de `localStorage` y Arrays locales).
* **API Meteorológica:** $0 (Open-Meteo no requiere pago ni suscripción para uso no comercial y soporta hasta 10.000 llamadas diarias por IP, un límite imposible de alcanzar para este caso de uso específico).
* **Mantenimiento Técnico:** Al no depender de librerías externas (como React, Angular o paquetes de Node.js), el código no sufre depreciación. No habrá alertas de seguridad ni módulos obsoletos que obliguen a actualizar la plataforma anualmente.

### 9. Conclusión de la Especificación

Este MVP (Producto Mínimo Viable) prioriza la resolución de un problema logístico real por encima de la complejidad técnica visual. Al cruzar datos meteorológicos hiperlocales con variables críticas del cultivo del maní (inercia térmica, rocío, neblina y heladas), la aplicación deja de ser un simple reporte del clima para convertirse en un **asistente de toma de decisiones**. Su diseño minimalista y sus sistemas de prevención de fallos sin conexión aseguran que sea una herramienta confiable en los entornos de peor conectividad de la zona agropecuaria.
