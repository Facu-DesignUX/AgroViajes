# Documento de Diseño UI/UX - AgroViajes

Este documento complementa a `Guia.md` y detalla las decisiones estéticas y visuales para el desarrollo de la interfaz de la aplicación.

## 1. Identidad
* **Nombre de la Aplicación:** AgroViajes
* **Estilo Visual Core:** Moderno, Premium, de alta legibilidad. Se utilizará un enfoque estético que incluye *glassmorfismo* (paneles ligeramente translúcidos con desenfoque de fondo), bordes redondeados suaves y contrastes marcados para la lectura rápida en el campo.

## 2. Sistema de Temas (Modo Oscuro / Claro)
La aplicación soportará ambos modos para adaptarse a las preferencias del chofer y las condiciones de luz ambiental.
* **Toggle de Tema:** Existirá un interruptor (switch) interactivo en la esquina superior derecha del encabezado que permitirá alternar fluidamente entre el Modo Día y el Modo Noche.
* **Modo Oscuro (Noche):** Fondos profundos (ej. `#121212`), paneles oscuros translúcidos, tipografía en tonos blancos/grises claros. Ideal para la madrugada, reduce la fatiga visual y hace resaltar enormemente los colores de alerta (Semáforo).
* **Modo Claro (Día):** Fondos claros (blancos o gris muy pálido), paneles blancos translúcidos con sombras suaves (drop shadow), tipografía oscura. Ideal para lectura bajo la luz directa del sol.

## 3. Disposición Estricta de Pantalla 1 (Ingreso)
El diseño respetará de forma estricta los elementos funcionales definidos en `Guia.md`. No se incluirán botones genéricos de navegación en el encabezado, a excepción del switch de tema.

**Estructura visual:**
1. **Encabezado (Header):** Título "AgroViajes" a la izquierda, y el Switch de Tema (Claro/Oscuro) a la derecha.
2. **Selector de Destinos Guardados:** Desplegable elegante (`<select>`) integrado estilísticamente.
3. **Nueva Ubicación:** Campo de texto limpio para pegar coordenadas.
4. **Guardar Localización:** Un campo de texto sutil y botón asociado para guardar la coordenada bajo un nombre personalizado (se guarda en `localStorage`).
5. **Selector de Turno:** Input de fecha y hora (`datetime-local`) con diseño moderno, etiquetado como "¿A qué hora estimás cargar?".
6. **Llamado a la Acción (CTA):** Botón principal ("Consultar Pronóstico") grande, vibrante y destacado.

## 4. Tipografía y Micro-interacciones
* **Tipografía:** Se utilizarán fuentes Google Fonts modernas y sin serifa (como *Inter*, *Roboto* u *Outfit*) garantizando que los números y textos sean muy legibles.
* **Interacciones:** Los elementos accionables (botones, tarjetas) tendrán retroalimentación táctil visual (ligeros cambios de escala o brillo al presionarlos) y la transición entre Modo Día y Noche será suave y animada.

## 5. Disposición Visual de Pantalla 2 (Resultados)
Esta pantalla es el núcleo de la aplicación, diseñada para que el chofer comprenda la viabilidad de carga en una fracción de segundo. Se divide visualmente en tres zonas de arriba hacia abajo:

1. **El Veredicto (El Semáforo Principal):**
   * **Luz Difuminada (Glow):** En lugar de un bloque de color sólido o rígido, el semáforo será un efecto de luz espectacular. Un semicírculo que nace desde el borde superior de la pantalla y se va difuminando (fade radial/lineal) suavemente hacia abajo, iluminando y fusionándose con el fondo general (ya sea en modo claro u oscuro).
   * **Jerarquía Espacial:** Esta luz de impacto ocupará casi la mitad superior de la pantalla.
   * **Contenido Integrado:** Directamente dentro de este "baño de luz" se ubicará el texto del veredicto en tipografía gigante, acompañado de los valores meteorológicos enunciados (Humedad, Temperatura, Punto de Rocío y Probabilidad de lluvia).

2. **Carrusel de 24 Horas (Timeline):**
   * **Estilo Glassmorfismo:** Inmediatamente debajo del veredicto principal, el pronóstico por hora se mostrará en una fila de scroll horizontal con tarjetas estilo "vidrio esmerilado" (translúcidas con desenfoque de fondo).
   * **Indicadores de Borde:** Para detectar rápidamente si las condiciones mejorarán o empeorarán más tarde, el borde superior e inferior de cada tarjeta esmerilada brillará con el color del riesgo asignado a esa hora específica (Verde, Amarillo o Rojo).

3. **Pronóstico Extendido de 7 Días (Acordeón):**
   * **Diseño Sobrio y Secundario:** En la parte inferior final de la pantalla, la información de la semana se presentará mediante un diseño mucho más limpio, sobrio y compacto (acordeones desplegables nativos). Su objetivo es estar disponible si se necesita planificar, pero sin robar protagonismo ni generar "ruido visual" al veredicto inmediato.
