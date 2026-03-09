/* INICIALIZACIÓN DE ANIMACIONES Y NAVBAR */
// Solo inicia AOS si existe la librería cargada (evita errores en admin simple)
if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 1000, once: true, offset: 100 });
}

// Navbar dinámico (Solo corre si existe el navbar en el HTML)
const nav = document.getElementById('navbar');
if (nav) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            nav.style.background = 'rgba(0, 51, 102, 0.98)';
            nav.style.boxShadow = '0 5px 20px rgba(0,0,0,0.2)';
            nav.style.padding = '10px 8%';
        } else {
            nav.style.background = '#003366';
            nav.style.boxShadow = 'none';
            nav.style.padding = '15px 8%';
        }
    });
}

// Suavizado de navegación interna
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
        }
    });
});

/* ==========================================
   LÓGICA DE BASE DE DATOS (ADMIN Y PUBLIC)
   ========================================== */

const eventsContainer = document.getElementById('eventos-container'); 
const adminListContainer = document.getElementById('admin-event-list'); 
const eventForm = document.getElementById('evento-form');

const roadmapContainer = document.getElementById('roadmap-container');
const adminRoadmapContainer = document.getElementById('admin-roadmap-list');
const roadmapForm = document.getElementById('roadmap-form');

// 1. CARGAR TODO
async function cargarDatos() {
    // Eventos
    let eventosJSON = [];
    try {
        const response = await fetch('eventos.json');
        if (response.ok) eventosJSON = await response.json();
    } catch (e) { console.warn("Sin JSON base de eventos"); }
    const eventosLocales = JSON.parse(localStorage.getItem('mis_eventos_ras')) || [];
    
    // Roadmap
    let roadmapJSON = [];
    try {
        const response = await fetch('roadmap.json');
        if (response.ok) roadmapJSON = await response.json();
    } catch (e) { console.warn("Sin JSON base de roadmap"); }
    const roadmapLocales = JSON.parse(localStorage.getItem('mis_hitos_ras')) || [];

    // Renderizar según página
    if (eventsContainer) renderizarPublico( [...eventosJSON, ...eventosLocales] );
    if (roadmapContainer) renderizarRoadmapPublico( [...roadmapJSON, ...roadmapLocales] );
    
    if (adminListContainer) renderizarAdmin(eventosLocales);
    if (adminRoadmapContainer) renderizarRoadmapAdmin(roadmapLocales);
}

// 2. RENDERIZAR EVENTOS (PÚBLICO)
function renderizarPublico(lista) {
    eventsContainer.innerHTML = '';
    if(lista.length === 0) {
        eventsContainer.innerHTML = '<p style="text-align:center; width:100%;">No hay eventos próximos.</p>';
        return;
    }
    lista.forEach(evento => {
        const card = document.createElement('div');
        card.className = 'event-card';
        card.setAttribute('data-aos', 'fade-up');
        card.innerHTML = `
            <h3>${evento.nombre}</h3>
            <div class="meta"><span><i class="far fa-calendar-alt"></i> ${evento.fecha}</span><span><i class="far fa-clock"></i> ${evento.hora}</span></div>
            <div class="meta"><span><i class="fas fa-map-marker-alt"></i> ${evento.lugar}</span></div>
            <p>${evento.descripcion}</p>
            <a href="${evento.link}" target="_blank" class="btn-event">Inscribirse <i class="fas fa-arrow-right"></i></a>
        `;
        eventsContainer.appendChild(card);
    });
}

// 3. RENDERIZAR ROADMAP (PÚBLICO)
function renderizarRoadmapPublico(lista) {
    if (!roadmapContainer) return;
    roadmapContainer.innerHTML = '';
    lista.forEach((item, index) => {
        const side = index % 2 === 0 ? 'left' : 'right';
        const anim = side === 'left' ? 'fade-right' : 'fade-left';
        
        const div = document.createElement('div');
        div.className = `timeline-item ${side}`;
        div.setAttribute('data-aos', anim);
        div.innerHTML = `
            <div class="content">
                <h3>${item.mes}</h3>
                <p>${item.descripcion}</p>
            </div>
        `;
        roadmapContainer.appendChild(div);
    });
}

// 4. RENDERIZAR ADMIN
function renderizarAdmin(lista) {
    adminListContainer.innerHTML = '';
    if(lista.length === 0) {
        adminListContainer.innerHTML = '<p>No hay eventos locales.</p>';
        return;
    }
    lista.forEach((evento, index) => {
        const item = document.createElement('div');
        item.className = 'admin-item';
        item.innerHTML = `
            <div>
                <strong>${evento.nombre}</strong> <br>
                <small>${evento.fecha} - ${evento.lugar}</small>
            </div>
            <button onclick="borrarEvento(${index})" class="delete-btn"><i class="fas fa-trash"></i></button>
        `;
        adminListContainer.appendChild(item);
    });
}

function renderizarRoadmapAdmin(lista) {
    adminRoadmapContainer.innerHTML = '';
    if(lista.length === 0) {
        adminRoadmapContainer.innerHTML = '<p>No hay hitos locales.</p>';
        return;
    }
    lista.forEach((hito, index) => {
        const item = document.createElement('div');
        item.className = 'admin-item';
        item.innerHTML = `
            <div>
                <strong>${hito.mes}</strong> <br>
                <small>${hito.descripcion.substring(0, 50)}...</small>
            </div>
            <button onclick="borrarHito(${index})" class="delete-btn"><i class="fas fa-trash"></i></button>
        `;
        adminRoadmapContainer.appendChild(item);
    });
}

// 5. GUARDAR DATOS
if(eventForm) {
    eventForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nuevo = {
            id: Date.now(),
            nombre: document.getElementById('nombre').value,
            lugar: document.getElementById('lugar').value,
            fecha: document.getElementById('fecha').value,
            hora: document.getElementById('hora').value,
            descripcion: document.getElementById('descripcion').value,
            link: document.getElementById('link').value
        };
        const eventos = JSON.parse(localStorage.getItem('mis_eventos_ras')) || [];
        eventos.push(nuevo);
        localStorage.setItem('mis_eventos_ras', JSON.stringify(eventos));
        eventForm.reset();
        cargarDatos();
    });
}

if(roadmapForm) {
    roadmapForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nuevo = {
            id: Date.now(),
            mes: document.getElementById('roadmap-mes').value,
            descripcion: document.getElementById('roadmap-descripcion').value
        };
        const roadmap = JSON.parse(localStorage.getItem('mis_hitos_ras')) || [];
        roadmap.push(nuevo);
        localStorage.setItem('mis_hitos_ras', JSON.stringify(roadmap));
        roadmapForm.reset();
        cargarDatos();
    });
}

// 6. BORRAR
window.borrarEvento = function(index) {
    const eventos = JSON.parse(localStorage.getItem('mis_eventos_ras')) || [];
    eventos.splice(index, 1);
    localStorage.setItem('mis_eventos_ras', JSON.stringify(eventos));
    cargarDatos();
};

window.borrarHito = function(index) {
    const roadmap = JSON.parse(localStorage.getItem('mis_hitos_ras')) || [];
    roadmap.splice(index, 1);
    localStorage.setItem('mis_hitos_ras', JSON.stringify(roadmap));
    cargarDatos();
};

// 7. EXPORTAR PARA GITHUB PAGES
// (Descarga el JSON combinado para que el equipo lo suba al repo)
async function obtenerJSONCombinado(urlBase, storageKey) {
    let base = [];
    try {
        const res = await fetch(urlBase);
        if (res.ok) base = await res.json();
    } catch (e) {}
    const locales = JSON.parse(localStorage.getItem(storageKey)) || [];
    return JSON.stringify([...base, ...locales], null, 4);
}

function descargarArchivo(contenido, nombre) {
    const blob = new Blob([contenido], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
}

window.exportarEventos = async () => {
    const json = await obtenerJSONCombinado('eventos.json', 'mis_eventos_ras');
    descargarArchivo(json, 'eventos.json');
};

window.exportarRoadmap = async () => {
    const json = await obtenerJSONCombinado('roadmap.json', 'mis_hitos_ras');
    descargarArchivo(json, 'roadmap.json');
};

document.addEventListener('DOMContentLoaded', cargarDatos);
