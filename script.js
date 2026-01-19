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

const eventsContainer = document.getElementById('eventos-container'); // En index.html
const adminListContainer = document.getElementById('admin-event-list'); // En admin.html
const eventForm = document.getElementById('evento-form');

// 1. CARGAR EVENTOS
async function cargarEventos() {
    let eventosJSON = [];
    
    // Cargar JSON Base (Solo lectura)
    try {
        const response = await fetch('eventos.json');
        if (response.ok) eventosJSON = await response.json();
    } catch (e) { console.warn("Sin JSON base"); }

    // Cargar LocalStorage (Editables)
    const eventosLocales = JSON.parse(localStorage.getItem('mis_eventos_ras')) || [];
    
    // Si estamos en index.html, mostramos las tarjetas bonitas
    if (eventsContainer) {
        const agendaCompleta = [...eventosJSON, ...eventosLocales];
        renderizarPublico(agendaCompleta);
    }

    // Si estamos en admin.html, mostramos lista de gestión
    if (adminListContainer) {
        renderizarAdmin(eventosLocales); // Solo permitimos gestionar los locales
    }
}

// 2. RENDERIZAR VISTA PÚBLICA (TARJETAS)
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

// 3. RENDERIZAR VISTA ADMIN (LISTA CON BORRAR)
function renderizarAdmin(lista) {
    adminListContainer.innerHTML = '';
    if(lista.length === 0) {
        adminListContainer.innerHTML = '<p>No has creado eventos personalizados aún.</p>';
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
            <button onclick="borrarEvento(${index})" class="delete-btn"><i class="fas fa-trash"></i> Borrar</button>
        `;
        adminListContainer.appendChild(item);
    });
}

// 4. GUARDAR NUEVO EVENTO
if(eventForm) {
    eventForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nuevoEvento = {
            id: Date.now(),
            nombre: document.getElementById('nombre').value,
            lugar: document.getElementById('lugar').value,
            fecha: document.getElementById('fecha').value,
            hora: document.getElementById('hora').value,
            descripcion: document.getElementById('descripcion').value,
            link: document.getElementById('link').value
        };

        const eventos = JSON.parse(localStorage.getItem('mis_eventos_ras')) || [];
        eventos.push(nuevoEvento);
        localStorage.setItem('mis_eventos_ras', JSON.stringify(eventos));

        alert('Evento guardado con éxito');
        eventForm.reset();
        cargarEventos(); // Refrescar la lista de abajo
    });
}

// 5. FUNCIÓN BORRAR (Global para que el HTML la vea)
window.borrarEvento = function(index) {
    if(confirm('¿Seguro que quieres eliminar este evento?')) {
        const eventos = JSON.parse(localStorage.getItem('mis_eventos_ras')) || [];
        eventos.splice(index, 1); // Quitar el elemento
        localStorage.setItem('mis_eventos_ras', JSON.stringify(eventos)); // Guardar cambios
        cargarEventos(); // Repintar
    }
};

document.addEventListener('DOMContentLoaded', cargarEventos);