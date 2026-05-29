# Roadmap de Desarrollo - AgroViajes

Este documento establece el plan de acción paso a paso para la construcción de la aplicación. Seguiremos una progresión lógica donde cada fase valida la anterior.

## 🗂️ Fase 1: Setup y Estructura Base (Skeleton)
- [x] Crear estructura de archivos (`index.html`, `style.css`, `app.js`).
- [x] Configurar el `<head>` (metadatos móviles, viewport, importación de tipografías desde Google Fonts).
- [x] Armar el esqueleto HTML semántico de la **Pantalla 1** (Formulario de ingreso).
- [x] Armar el esqueleto HTML semántico de la **Pantalla 2** (Contenedores vacíos para Semáforo, Carrusel y Acordeón).

## 🎨 Fase 2: Sistema de Diseño y UI (CSS)
- [x] Definir Variables CSS (Colores de estado, tipografías, y paletas para Modo Claro y Modo Oscuro).
- [x] Estilizar la Pantalla 1 (Inputs limpios, selectores, botón de acción destacado).
- [x] Estilizar la Pantalla 2 (Efecto de luz difuminada para el semáforo, *glassmorfismo* en tarjetas, diseño sobrio del acordeón).
- [x] Implementar la funcionalidad básica en JS para alternar el Tema (Modo Día / Modo Noche).

## 🧭 Fase 3: Interfaz de Usuario y Navegación (SPA)
- [x] Configurar la navegación entre pantallas (ocultar Pantalla 1, mostrar Pantalla 2 al consultar).
- [x] Crear la función de saneamiento de coordenadas (Regex para extraer Lat/Lon de un texto pegado).
- [x] Validar que el usuario no pueda consultar con campos vacíos.

## ⚙️ Fase 4: Integración API y Motor Lógico (Core)
- [x] Escribir la función de `fetch` a la API de Open-Meteo (incluyendo parámetros de coordenadas y zona horaria).
- [x] Construir el **Motor de Reglas Agrícolas** (Algoritmo que cruza humedad, rocío y temperatura para devolver el color Rojo, Amarillo o Verde).
- [x] Inyectar los datos reales recibidos en el HTML de la Pantalla 2 (Renderizado dinámico del Veredicto y el Carrusel).

## 💾 Fase 5: Persistencia y Experiencia Offline (Storage)
- [x] Implementar lógica para guardar nuevas ubicaciones en el `localStorage`.
- [x] Poblar el selector de la Pantalla 1 automáticamente con las ubicaciones guardadas.
- [x] Guardar la respuesta JSON del clima en `localStorage` al hacer una consulta exitosa.
- [x] Implementar la lectura de esos datos offline en caso de que falle la red.

## 🛡️ Fase 6: Pulido y Sistemas de Seguridad (Failsafes)
- [x] Implementar temporizador de `fetch` (Timeout) por si la red es muy débil.
- [x] Implementar detector de sesión inactiva (*Stale Data*) al desbloquear el teléfono.
- [x] Ajustes finales de animaciones, transiciones y *testing* responsivo en DevTools.
