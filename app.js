// Referencias al DOM
const btnToggleTheme = document.getElementById('btnToggleTheme');
const btnConsultar = document.getElementById('btnConsultar');
const btnVolver = document.getElementById('btnVolver');
const pantallaIngreso = document.getElementById('pantallaIngreso');
const pantallaResultados = document.getElementById('pantallaResultados');

// Elementos del Formulario
const selectDestino = document.getElementById('selectDestino');
const inputCoordenadas = document.getElementById('inputCoordenadas');
const inputTurno = document.getElementById('inputTurno');
const inputNombreLote = document.getElementById('inputNombreLote');

// --- FASE 5: PERSISTENCIA Y OFFLINE ---
function cargarDestinos() {
    const destinosStr = localStorage.getItem('agroviajes_destinos');
    if (destinosStr) {
        const destinos = JSON.parse(destinosStr);
        selectDestino.innerHTML = '<option value="">Seleccione o ingrese nuevo...</option>';
        destinos.forEach(d => {
            const opt = document.createElement('option');
            opt.value = JSON.stringify(d.coords);
            opt.textContent = d.nombre;
            selectDestino.appendChild(opt);
        });
    }
}

function intentarGuardarDestino(coords) {
    const nombre = inputNombreLote.value.trim();
    if (nombre !== "") {
        let destinos = [];
        const destinosStr = localStorage.getItem('agroviajes_destinos');
        if (destinosStr) destinos = JSON.parse(destinosStr);
        
        if (!destinos.some(d => d.nombre === nombre)) {
            destinos.push({ nombre: nombre, coords: coords });
            localStorage.setItem('agroviajes_destinos', JSON.stringify(destinos));
            cargarDestinos(); 
            inputNombreLote.value = "";
            inputCoordenadas.value = "";
        }
    }
}

// Cargar al iniciar
cargarDestinos();

// Alternar Tema (Día/Noche)
btnToggleTheme.addEventListener('click', () => {
    const isDark = document.body.classList.contains('theme-dark');
    
    if (isDark) {
        document.body.classList.remove('theme-dark');
        document.body.classList.add('theme-light');
        btnToggleTheme.textContent = '🌙';
    } else {
        document.body.classList.remove('theme-light');
        document.body.classList.add('theme-dark');
        btnToggleTheme.textContent = '☀️';
    }
});

// Regex para extraer Latitud y Longitud (Más robusta)
function parseCoordinates(text) {
    // Busca y extrae todos los números decimales (positivos o negativos) en todo el texto
    const regex = /-?\d{1,3}\.\d+/g;
    const matches = text.match(regex);
    // Si encontró al menos 2 números decimales, asume que son lat y lon
    if (matches && matches.length >= 2) {
        return { lat: parseFloat(matches[0]), lon: parseFloat(matches[1]) };
    }
    return null;
}

// Navegación y Validación (Fase 3)
btnConsultar.addEventListener('click', () => {
    // 1. Validar Origen de Datos (Select o Input)
    const tieneSelect = selectDestino.value !== "";
    const tieneInput = inputCoordenadas.value.trim() !== "";
    
    if (!tieneSelect && !tieneInput) {
        alert("⚠️ Por favor, selecciona un destino guardado o pega unas coordenadas de Google Maps.");
        return; // Evita navegar a la otra pantalla
    }

    // 2. Extraer y Validar Coordenadas
    let coords = null;
    if (tieneInput) {
        coords = parseCoordinates(inputCoordenadas.value);
        if (!coords) {
            alert("❌ Las coordenadas no son válidas. Asegúrate de pegar algo como: -33.123, -64.456");
            return;
        }
        intentarGuardarDestino(coords);
    } else {
        coords = JSON.parse(selectDestino.value);
    }

    // 3. Validar Fecha/Hora
    if (inputTurno.value === "") {
        alert("⚠️ Por favor, indica a qué hora estimas llegar a cargar.");
        return;
    }

    const ahoraLocal = new Date();
    ahoraLocal.setMinutes(0, 0, 0); // Normalizar al inicio de la hora actual para evitar conflictos de minutos
    const fechaSeleccionada = new Date(inputTurno.value);

    if (fechaSeleccionada < ahoraLocal) {
        alert("⏳ La fecha y hora ingresada ya pasó. El pronóstico es solo para turnos futuros o la hora actual.");
        return;
    }

    const limiteFuturo = new Date();
    limiteFuturo.setDate(limiteFuturo.getDate() + 6); // Límite de la API (7 días)
    if (fechaSeleccionada > limiteFuturo) {
        alert("📅 El satélite solo proporciona pronósticos hasta 7 días hacia el futuro. Por favor elige una fecha más cercana.");
        return;
    }

    // Fase 4: Llamada a la API
    consultarClima(coords, inputTurno.value);
});

// --- MOTOR LÓGICO Y API (Fase 4) ---

// Evaluar condiciones agrícolas
function evaluarCondicion(temp, humedad, rocio, precipitacion, weatherCode) {
    const codigosNieblaLlovizna = [45, 48, 51, 53, 55];
    if (codigosNieblaLlovizna.includes(weatherCode) || weatherCode >= 61) return 'rojo';
    if (precipitacion > 0.5) return 'rojo';
    if (humedad >= 85) return 'rojo';
    if (temp <= 2) return 'rojo';
    
    const difTermica = temp - rocio;
    if (difTermica <= 3) return 'amarillo';
    if (humedad >= 70 && humedad < 85) return 'amarillo';
    
    return 'verde';
}

// Iconos por código de clima según la OMM
function obtenerIconoClima(wc, isDay = true) {
    if (wc === 0) return isDay ? '☀️' : '🌙';
    if (wc === 1 || wc === 2) return isDay ? '⛅' : '☁️';
    if (wc === 3) return '☁️'; // Nublado total
    if (wc >= 45 && wc <= 48) return '🌫️'; // Niebla
    if ((wc >= 51 && wc <= 67) || (wc >= 80 && wc <= 82)) return '🌧️'; // Lluvia / Llovizna
    if (wc >= 71 && wc <= 86) return '❄️'; // Nieve
    if (wc >= 95) return '⛈️'; // Tormenta
    return '⛅';
}

// Renderizar Veredicto y Carrusel
function renderizarResultados(data, horaCargaStr) {
    // 1. Encontrar la hora exacta de carga en los datos (Macheo exacto de strings, sin Date objects que desfasen)
    const targetString = horaCargaStr.substring(0, 13) + ":00"; // Corta los minutos y fuerza ":00"
    
    let index = data.hourly.time.indexOf(targetString);
    if (index === -1) {
        // Si el usuario pidió un día que ya pasó o es muy en el futuro, tomamos la primera hora de hoy
        index = 0; 
    }

    const temp = data.hourly.temperature_2m[index];
    const hum = data.hourly.relative_humidity_2m[index];
    const rocio = data.hourly.dew_point_2m[index];
    const precip = data.hourly.precipitation[index];
    const wc = data.hourly.weather_code[index];

    // 2. Evaluar Semáforo
    const riesgo = evaluarCondicion(temp, hum, rocio, precip, wc);
    const veredictoContainer = document.getElementById('veredictoContainer');
    const veredictoTexto = document.getElementById('veredictoTexto');
    
    if (riesgo === 'rojo') {
        veredictoContainer.style.background = `radial-gradient(circle at top, rgba(239, 68, 68, var(--glow-opacity)) 0%, transparent 70%)`;
        veredictoTexto.style.color = "var(--color-red)";
        veredictoTexto.textContent = "ALTO RIESGO";
    } else if (riesgo === 'amarillo') {
        veredictoContainer.style.background = `radial-gradient(circle at top, rgba(245, 158, 11, var(--glow-opacity)) 0%, transparent 70%)`;
        veredictoTexto.style.color = "var(--color-yellow)";
        veredictoTexto.textContent = "DEMORA POSIBLE";
    } else {
        veredictoContainer.style.background = `radial-gradient(circle at top, rgba(16, 185, 129, var(--glow-opacity)) 0%, transparent 70%)`;
        veredictoTexto.style.color = "var(--color-green)";
        veredictoTexto.textContent = "VÍA LIBRE";
    }

    // Formatear Fecha de forma 100% segura extrayendo del JSON, no del input
    const [fechaISO, horaISO] = data.hourly.time[index].split('T'); // ['2026-05-29', '15:00']
    const [year, month, day] = fechaISO.split('-');
    const fechaReal = new Date(year, month - 1, day); // Hora local 00:00, cero desfase
    const opcionesFecha = { weekday: 'long', day: 'numeric', month: 'short' };
    
    document.getElementById('veredictoFecha').textContent = `Datos para el ${fechaReal.toLocaleDateString('es-AR', opcionesFecha)} a las ${horaISO} hs`;

    document.getElementById('indHumedad').textContent = `Hum: ${hum}%`;
    document.getElementById('indTemp').textContent = `Temp: ${temp}°C`;
    document.getElementById('indRocio').textContent = `Rocío: ${rocio}°C`;
    document.getElementById('indLluvia').textContent = `Lluvia: ${precip}mm`;

    // 3. Renderizar Carrusel 24hs
    const carrusel = document.getElementById('carruselHoras');
    carrusel.innerHTML = ''; 
    
    // Iniciar el carrusel a partir de la hora solicitada
    let startIndex = index;

    for (let i = startIndex; i < startIndex + 24; i++) {
        if(i >= data.hourly.time.length) break;
        
        const hCorta = data.hourly.time[i].substring(11, 16); 
        const hTemp = data.hourly.temperature_2m[i];
        const hHum = data.hourly.relative_humidity_2m[i];
        const hRocio = data.hourly.dew_point_2m[i];
        const hPrecip = data.hourly.precipitation[i];
        const hWc = data.hourly.weather_code[i];

        const hRiesgo = evaluarCondicion(hTemp, hHum, hRocio, hPrecip, hWc);
        let claseRiesgo = '';
        if (hRiesgo === 'rojo') claseRiesgo = 'riesgo-rojo';
        if (hRiesgo === 'amarillo') claseRiesgo = 'riesgo-amarillo';
        
        // Determinar si es de día o de noche (aprox 7 a 19 hs)
        const hourInt = parseInt(hCorta.substring(0,2));
        const isDay = hourInt >= 7 && hourInt <= 19;

        const div = document.createElement('div');
        div.className = `tarjeta-hora ${claseRiesgo}`;
        div.innerHTML = `
            <span class="hora">${hCorta}</span>
            <span class="icono">${obtenerIconoClima(hWc, isDay)}</span>
            <span class="temp-carrusel">${Math.round(hTemp)}°C</span>
            <div class="detalles-extra">
                <span>💧 Hum: ${hHum}%</span>
                <span>🌱 Roc: ${Math.round(hRocio)}°</span>
                ${hPrecip > 0 ? `<span>☔ Lluvia: ${hPrecip}mm</span>` : ''}
            </div>
        `;
        carrusel.appendChild(div);
    }
    
    // 4. Renderizar Pronóstico Extendido
    renderizarExtendido(data);
}

function renderizarExtendido(data) {
    const contenedor = document.getElementById('listaExtendido');
    contenedor.innerHTML = '';
    
    if (!data.daily) return;

    const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    for (let i = 0; i < data.daily.time.length; i++) {
        // Asegurar que la fecha se parsea 100% local sin corrimientos extraños
        const [y, m, d] = data.daily.time[i].split('-');
        const fecha = new Date(y, m - 1, d); 
        
        const nombreDia = diasSemana[fecha.getDay()];
        const numeroDia = fecha.getDate();
        
        const wc = data.daily.weather_code[i];
        const tMax = Math.round(data.daily.temperature_2m_max[i]);
        const tMin = Math.round(data.daily.temperature_2m_min[i]);
        const precip = data.daily.precipitation_sum[i];

        const div = document.createElement('div');
        div.className = 'dia-extendido';
        div.innerHTML = `
            <span>${nombreDia} ${numeroDia}</span>
            <span>${obtenerIconoClima(wc, true)} ${tMax}° / ${tMin}°</span>
            <span>${precip} mm</span>
        `;
        contenedor.appendChild(div);
    }
}

// Fetch API
async function consultarClima(coords, horaCarga) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,precipitation,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=America/Argentina/Cordoba`;
    
    try {
        btnConsultar.textContent = "Consultando satélite...";
        btnConsultar.disabled = true;

        // Fase 6: Timeout por red débil (10 segundos max)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        const data = await response.json();
        
        // Guardar para uso offline
        localStorage.setItem('agroviajes_ultimoClima', JSON.stringify({ data: data, horaCarga: horaCarga, timestamp: new Date().getTime() }));

        renderizarResultados(data, horaCarga);
        
        const bannerOffline = document.getElementById('bannerOffline');
        if(bannerOffline) bannerOffline.remove();
        
        pantallaIngreso.classList.add('hidden');
        pantallaResultados.classList.remove('hidden');
        btnVolver.classList.remove('hidden');
    } catch (error) {
        console.error("Error API:", error);
        
        // Fallback Offline
        const offlineStr = localStorage.getItem('agroviajes_ultimoClima');
        if (offlineStr) {
            const offline = JSON.parse(offlineStr);
            renderizarResultados(offline.data, offline.horaCarga);
            
            if(!document.getElementById('bannerOffline')) {
                const banner = document.createElement('div');
                banner.id = 'bannerOffline';
                banner.style.background = 'var(--color-yellow)';
                banner.style.color = '#000';
                banner.style.padding = '0.5rem';
                banner.style.textAlign = 'center';
                banner.style.fontWeight = '800';
                banner.style.borderBottom = '1px solid #000';
                banner.innerText = "⚠️ DATOS SIN CONEXIÓN - Mostrando última consulta";
                document.getElementById('pantallaResultados').prepend(banner);
            }
            
            pantallaIngreso.classList.add('hidden');
            pantallaResultados.classList.remove('hidden');
            btnVolver.classList.remove('hidden');
        } else {
            alert("❌ Hubo un error al conectar y no hay datos guardados. Verifica tu señal.");
        }
    } finally {
        btnConsultar.textContent = "Consultar Pronóstico";
        btnConsultar.disabled = false;
    }
}

btnVolver.addEventListener('click', () => {
    pantallaResultados.classList.add('hidden');
    btnVolver.classList.add('hidden');
    pantallaIngreso.classList.remove('hidden');
});

// --- FASE 6: DETECTOR DE STALE DATA ---
// Detectar cuando el usuario vuelve a abrir el navegador / desbloquea el teléfono
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !pantallaResultados.classList.contains('hidden')) {
        const offlineStr = localStorage.getItem('agroviajes_ultimoClima');
        if (offlineStr) {
            const offline = JSON.parse(offlineStr);
            const horasTranscurridas = (new Date().getTime() - offline.timestamp) / (1000 * 60 * 60);
            
            // Si pasaron más de 2 horas, advertir que es un pronóstico obsoleto y resetear la app
            if (horasTranscurridas > 2) {
                alert("⚠️ Los datos climáticos mostrados tienen más de 2 horas de antigüedad y podrían haber cambiado. Por favor, realiza una nueva consulta para mayor seguridad.");
                
                pantallaResultados.classList.add('hidden');
                btnVolver.classList.add('hidden');
                pantallaIngreso.classList.remove('hidden');
                
                const bannerOffline = document.getElementById('bannerOffline');
                if (bannerOffline) bannerOffline.remove();
            }
        }
    }
});
