// Establece conexión WebSocket con el servidor
const socket = new WebSocket('ws://192.168.1.3:8080/websocket_sesssion/servidor/');
let bancos = [];
let cajeros = [];
let usuarioActual = null;
let token = localStorage.getItem('jwtToken') || null;
let tabActual = 'bancos';

// ========== ELEMENTOS DEL DOM - GENERALES ==========
const loginSection = document.getElementById('loginSection');
const mainSection = document.getElementById('mainSection');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const perfilBtn = document.getElementById('perfilBtn');
const perfilInfo = document.getElementById('perfilInfo');
const avisoError = document.getElementById('avisoError');

// ========== ELEMENTOS DEL DOM - PESTAÑAS ==========
const tabButtons = document.querySelectorAll('.tab-button');
const bancosTab = document.getElementById('bancos-tab');
const cajerosTab = document.getElementById('cajeros-tab');
const welcomeMessage = document.getElementById('welcome-message');

// ========== ELEMENTOS DEL DOM - BANCO ==========
const nuevoBancoBtn = document.getElementById('nuevoBanco');
const cuerpoTabla = document.getElementById('cuerpoTabla');
const tablaBancos = document.getElementById('tablaBancos');
const bancoModal = document.getElementById('bancoModal');
const bancoForm = document.getElementById('bancoForm');
const modalTitulo = document.getElementById('modalTitulo');
const codigoInput = document.getElementById('codigo');
const nombreInput = document.getElementById('nombre');
const codTransaccionInput = document.getElementById('cod_transaccion');
const cancelarBtn = document.getElementById('cancelar');

// ========== ELEMENTOS DEL DOM - CAJERO ==========
const nuevoCajeroBtn = document.getElementById('nuevoCajero');
const cuerpoTablaCajeros = document.getElementById('cuerpoTablaCajeros');
const tablaCajeros = document.getElementById('tablaCajeros');
const cajeroModal = document.getElementById('cajeroModal');
const cajeroForm = document.getElementById('cajeroForm');
const modalTituloCajero = document.getElementById('modalTituloCajero');
const cajeroIdInput = document.getElementById('cajeroId');
const cajeroNombresInput = document.getElementById('cajeroNombres');
const cajeroApellidosInput = document.getElementById('cajeroApellidos');
const cajeroCiudadInput = document.getElementById('cajeroCiudad');
const cajeroTelefonoInput = document.getElementById('cajeroTelefono');
const cajeroRankingInput = document.getElementById('cajeroRanking');
const cancelarCajeroBtn = document.getElementById('cancelarCajero');

// ========== ELEMENTOS DEL DOM - PERFIL ==========
const perfilModal = document.getElementById('perfilModal');
const cerrarPerfilBtn = document.getElementById('cerrarPerfil');
const editNombre = document.getElementById('editNombre');
const viewUsername = document.getElementById('viewUsername');
const editEmail = document.getElementById('editEmail');
const viewRol = document.getElementById('viewRol');
const editRol = document.getElementById('editRol');
const editarPerfilBtn = document.getElementById('editarPerfilBtn');
const guardarPerfilBtn = document.getElementById('guardarPerfilBtn');
const cancelarEdicionBtn = document.getElementById('cancelarEdicionBtn');
const cambiarPasswordBtn = document.getElementById('cambiarPasswordBtn');
const passwordContainer = document.getElementById('passwordContainer');
const currentPassword = document.getElementById('currentPassword');
const newPassword = document.getElementById('newPassword');
const confirmPassword = document.getElementById('confirmPassword');

// ========== FUNCIONES DE INTERFAZ ==========

// Mostrar/ocultar secciones según autenticación
function actualizarInterfaz() {
    if (usuarioActual) {
        loginSection.style.display = 'none';
        mainSection.style.display = 'block';
        perfilInfo.textContent = `Bienvenido, ${usuarioActual.nombre} (${usuarioActual.rol})`;

        // Los botones de crear se mostrarán solo cuando se active cada pestaña
        // Por ahora los ocultamos
        if (nuevoBancoBtn) nuevoBancoBtn.style.display = 'none';
        if (nuevoCajeroBtn) nuevoCajeroBtn.style.display = 'none';
        
        // Mostrar pantalla inicial de bienvenida
        mostrarPantallaInicial();
    } else {
        loginSection.style.display = 'block';
        mainSection.style.display = 'none';
        perfilInfo.textContent = '';
    }
}

// Cambiar entre pestañas
function cambiarTab(nombreTab) {
    tabActual = nombreTab;
    
    // Ocultar mensaje de bienvenida
    if (welcomeMessage) {
        welcomeMessage.classList.remove('active');
    }
    
    // Actualizar botones de pestaña
    tabButtons.forEach(btn => {
        if (btn.dataset.tab === nombreTab) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Mostrar/ocultar contenido
    if (nombreTab === 'bancos') {
        // Mostrar pestaña de bancos
        bancosTab.style.display = 'block';
        bancosTab.classList.add('active');
        cajerosTab.style.display = 'none';
        cajerosTab.classList.remove('active');
        
        // Mostrar tabla de bancos
        if (tablaBancos) tablaBancos.style.display = 'table';
        
        // Mostrar botón de crear según rol
        if (usuarioActual && ['editor', 'admin'].includes(usuarioActual.rol)) {
            if (nuevoBancoBtn) nuevoBancoBtn.style.display = 'block';
        }
        
        // Ocultar elementos de cajeros
        if (tablaCajeros) tablaCajeros.style.display = 'none';
        if (nuevoCajeroBtn) nuevoCajeroBtn.style.display = 'none';
        
        // Cargar datos
        cargarBancos();
        
    } else if (nombreTab === 'cajeros') {
        // Mostrar pestaña de cajeros
        cajerosTab.style.display = 'block';
        cajerosTab.classList.add('active');
        bancosTab.style.display = 'none';
        bancosTab.classList.remove('active');
        
        // Mostrar tabla de cajeros
        if (tablaCajeros) tablaCajeros.style.display = 'table';
        
        // Mostrar botón de crear según rol
        if (usuarioActual && ['editor', 'admin'].includes(usuarioActual.rol)) {
            if (nuevoCajeroBtn) nuevoCajeroBtn.style.display = 'block';
        }
        
        // Ocultar elementos de bancos
        if (tablaBancos) tablaBancos.style.display = 'none';
        if (nuevoBancoBtn) nuevoBancoBtn.style.display = 'none';
        
        // Cargar datos
        cargarCajeros();
    }
}

// Mostrar pantalla de bienvenida
function mostrarPantallaInicial() {
    // Ocultar todas las pestañas
    bancosTab.style.display = 'none';
    bancosTab.classList.remove('active');
    cajerosTab.style.display = 'none';
    cajerosTab.classList.remove('active');
    
    // Ocultar todas las tablas
    if (tablaBancos) tablaBancos.style.display = 'none';
    if (tablaCajeros) tablaCajeros.style.display = 'none';
    
    // Ocultar botones de crear
    if (nuevoBancoBtn) nuevoBancoBtn.style.display = 'none';
    if (nuevoCajeroBtn) nuevoCajeroBtn.style.display = 'none';
    
    // Desactivar todos los botones de pestaña
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar mensaje de bienvenida
    if (welcomeMessage) {
        welcomeMessage.classList.add('active');
    }
    
    tabActual = null;
}

// Muestra un mensaje de aviso/error
function mostrarAviso(mensaje, esError = true) {
    if (!avisoError) return;

    avisoError.textContent = mensaje;
    avisoError.style.display = 'block';
    avisoError.style.color = esError ? 'red' : 'green';
    setTimeout(ocultarAviso, 5000);
}

// Oculta el aviso/error
function ocultarAviso() {
    if (avisoError) {
        avisoError.textContent = '';
        avisoError.style.display = 'none';
    }
}

// Generar estrellas para el ranking
function generarEstrellas(ranking) {
    return '⭐'.repeat(ranking);
}

// ========== WEBSOCKET EVENTS ==========

// Evento cuando se establece la conexión WebSocket
socket.onopen = function (e) {
    console.log('Conexión establecida');
    actualizarInterfaz();

    // Intento de autologin si hay token almacenado
    if (token) {
        socket.send(JSON.stringify({
            action: 'login',
            token: token
        }));
    }
};

// Evento cuando se recibe un mensaje del servidor WebSocket
socket.onmessage = function (event) {
    try {
        const response = JSON.parse(event.data);
        ocultarAviso();

        switch (response.action) {
            case 'login':
                if (response.status === 'success') {
                    usuarioActual = response.usuario;
                    token = response.token;
                    localStorage.setItem('jwtToken', token);
                    actualizarInterfaz();
                    mostrarAviso('Sesión iniciada correctamente', false);
                } else {
                    mostrarAviso(response.message || 'Error en el login');
                }
                break;

            case 'logout':
                if (response.status === 'success') {
                    usuarioActual = null;
                    token = null;
                    localStorage.removeItem('jwtToken');
                    actualizarInterfaz();
                    mostrarAviso('Sesión cerrada correctamente', false);
                } else {
                    mostrarAviso(response.message || 'Error al cerrar sesión');
                }
                break;

            case 'perfil':
                if (response.status === 'success') {
                    mostrarPerfil(response.usuario);
                } else {
                    mostrarAviso(response.message || 'Error al cargar perfil');
                }
                break;

            case 'actualizarPerfil':
                if (response.status === 'success') {
                    usuarioActual = response.usuario;
                    token = response.token;
                    localStorage.setItem('jwtToken', token);
                    actualizarInterfaz();
                    mostrarAviso('Perfil actualizado correctamente', false);
                    cancelarEdicionPerfil();
                } else {
                    mostrarAviso(response.message || 'Error al actualizar perfil');
                }
                break;

            case 'listar':
                if (response.status === 'success') {
                    bancos = response.data;
                    actualizarTabla();
                    if (!bancos || bancos.length === 0) {
                        mostrarAviso('No hay bancos registrados.', false);
                    }
                } else {
                    mostrarAviso(response.message || 'Error al listar bancos.');
                }
                break;

            case 'listarCajeros':
                if (response.status === 'success') {
                    cajeros = response.data;
                    actualizarTablaCajeros();
                    if (!cajeros || cajeros.length === 0) {
                        mostrarAviso('No hay cajeros registrados.', false);
                    }
                } else {
                    mostrarAviso(response.message || 'Error al listar cajeros.');
                }
                break;

            case 'crear':
            case 'actualizar':
            case 'eliminar':
                if (response.status === 'success') {
                    mostrarAviso(`Operación ${response.action} realizada con éxito`, false);
                } else {
                    mostrarAviso(response.message || `Error en la operación ${response.action}`);
                }
                break;

            case 'crearCajero':
            case 'actualizarCajero':
            case 'eliminarCajero':
                if (response.status === 'success') {
                    mostrarAviso(`Operación realizada con éxito`, false);
                } else {
                    mostrarAviso(response.message || `Error en la operación`);
                }
                break;

            case 'notificacion':
                if (response.tipo === 'actualizacion') {
                    if (response.entidad === 'banco' && tabActual === 'bancos') {
                        cargarBancos();
                    } else if (response.entidad === 'cajero' && tabActual === 'cajeros') {
                        cargarCajeros();
                    }
                }
                break;

            default:
                if (response.status === 'error') {
                    mostrarAviso(response.message);
                }
        }
    } catch (e) {
        console.error('Error al procesar mensaje:', e);
        mostrarAviso('Error al procesar la respuesta del servidor');
    }
};

// Evento cuando se cierra la conexión WebSocket
socket.onclose = function (event) {
    if (event.wasClean) {
        console.log(`Conexión cerrada limpiamente, código=${event.code} motivo=${event.reason}`);
    } else {
        console.log('La conexión se cayó');
        mostrarAviso('Conexión perdida. Intentando reconectar...');
        setTimeout(() => {
            window.location.reload();
        }, 5000);
    }
};

// Evento cuando ocurre un error en la conexión WebSocket
socket.onerror = function (error) {
    console.log(`Error en WebSocket: ${error.message}`);
    mostrarAviso('Error de conexión con el servidor');
};

// ========== FUNCIONES DE BANCO ==========

// Carga la lista de bancos desde el servidor
function cargarBancos() {
    socket.send(JSON.stringify({
        action: 'listar',
        token: token
    }));
}

// Actualiza la tabla HTML con los datos de los bancos
function actualizarTabla() {
    if (!cuerpoTabla) return;

    cuerpoTabla.innerHTML = '';

    if (!bancos || bancos.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="4" style="text-align: center;">No hay bancos registrados</td>';
        cuerpoTabla.appendChild(tr);
        return;
    }

    bancos.forEach(banco => {
        const tr = document.createElement('tr');

        let botones = '';
        if (usuarioActual) {
            if (usuarioActual.rol === 'admin') {
                botones = `
                    <button onclick="editarBanco(${banco.codigo})">Editar</button>
                    <button onclick="eliminarBanco(${banco.codigo})">Eliminar</button>
                `;
            } else if (usuarioActual.rol === 'editor') {
                botones = `
                    <button onclick="editarBanco(${banco.codigo})">Editar</button>
                `;
            } else {
                botones = '<span>Solo lectura</span>';
            }
        }

        tr.innerHTML = `
            <td>${banco.codigo}</td>
            <td>${banco.nombre}</td>
            <td>${banco.cod_transaccion}</td>
            <td>${botones}</td>
        `;
        cuerpoTabla.appendChild(tr);
    });
}

// Prepara el formulario para editar un banco existente
function editarBanco(codigo) {
    const banco = bancos.find(b => b.codigo == codigo);
    if (!banco) {
        mostrarAviso('Banco no encontrado');
        return;
    }

    if (modalTitulo) modalTitulo.textContent = 'Editar Banco';
    if (codigoInput) codigoInput.value = banco.codigo;
    if (nombreInput) nombreInput.value = banco.nombre;
    if (codTransaccionInput) codTransaccionInput.value = banco.cod_transaccion;
    if (bancoModal) bancoModal.style.display = 'block';
}

// Solicita al servidor eliminar un banco
function eliminarBanco(codigo) {
    if (confirm('¿Está seguro de eliminar este banco? Esta acción no se puede deshacer.')) {
        socket.send(JSON.stringify({
            action: 'eliminar',
            codigo: codigo,
            token: token
        }));
    }
}

// ========== FUNCIONES DE CAJERO ==========

// Carga la lista de cajeros desde el servidor
function cargarCajeros() {
    socket.send(JSON.stringify({
        action: 'listarCajeros',
        token: token
    }));
}

// Actualiza la tabla HTML con los datos de los cajeros
function actualizarTablaCajeros() {
    if (!cuerpoTablaCajeros) return;

    cuerpoTablaCajeros.innerHTML = '';

    if (!cajeros || cajeros.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="7" style="text-align: center;">No hay cajeros registrados</td>';
        cuerpoTablaCajeros.appendChild(tr);
        return;
    }

    cajeros.forEach(cajero => {
        const tr = document.createElement('tr');

        let botones = '';
        if (usuarioActual) {
            if (usuarioActual.rol === 'admin') {
                botones = `
                    <button onclick="editarCajero(${cajero.id})">Editar</button>
                    <button onclick="eliminarCajero(${cajero.id})">Eliminar</button>
                `;
            } else if (usuarioActual.rol === 'editor') {
                botones = `
                    <button onclick="editarCajero(${cajero.id})">Editar</button>
                `;
            } else {
                botones = '<span>Solo lectura</span>';
            }
        }

        tr.innerHTML = `
            <td>${cajero.id}</td>
            <td>${cajero.nombres}</td>
            <td>${cajero.apellidos}</td>
            <td>${cajero.ciudad}</td>
            <td>${cajero.telefono}</td>
            <td>${generarEstrellas(cajero.ranking)}</td>
            <td>${botones}</td>
        `;
        cuerpoTablaCajeros.appendChild(tr);
    });
}

// Prepara el formulario para editar un cajero existente
function editarCajero(id) {
    const cajero = cajeros.find(c => c.id == id);
    if (!cajero) {
        mostrarAviso('Cajero no encontrado');
        return;
    }

    if (modalTituloCajero) modalTituloCajero.textContent = 'Editar Cajero';
    if (cajeroIdInput) cajeroIdInput.value = cajero.id;
    if (cajeroNombresInput) cajeroNombresInput.value = cajero.nombres;
    if (cajeroApellidosInput) cajeroApellidosInput.value = cajero.apellidos;
    if (cajeroCiudadInput) cajeroCiudadInput.value = cajero.ciudad;
    if (cajeroTelefonoInput) cajeroTelefonoInput.value = cajero.telefono;
    if (cajeroRankingInput) cajeroRankingInput.value = cajero.ranking;
    if (cajeroModal) cajeroModal.style.display = 'block';
}

// Solicita al servidor eliminar un cajero
function eliminarCajero(id) {
    if (confirm('¿Está seguro de eliminar este cajero? Esta acción no se puede deshacer.')) {
        socket.send(JSON.stringify({
            action: 'eliminarCajero',
            id: id,
            token: token
        }));
    }
}

// ========== FUNCIONES DE PERFIL ==========

// Función para mostrar el perfil del usuario
function mostrarPerfil(usuario) {
    if (!perfilModal || !editNombre || !viewUsername || !editEmail || !viewRol || !editRol) {
        console.error('Elementos del modal de perfil no encontrados');
        return;
    }

    editNombre.value = usuario.nombre;
    viewUsername.textContent = usuario.username;
    editEmail.value = usuario.email;
    viewRol.textContent = usuario.rol;
    editRol.value = usuario.rol;

    // Configurar según rol
    if (usuarioActual.rol !== 'admin') {
        editRol.style.display = 'none';
        viewRol.style.display = 'block';
    }

    // Resetear campos de contraseña
    if (passwordContainer) {
        passwordContainer.style.display = 'none';
    }
    if (currentPassword) currentPassword.value = '';
    if (newPassword) newPassword.value = '';
    if (confirmPassword) confirmPassword.value = '';

    // Configurar botones
    if (editarPerfilBtn) editarPerfilBtn.style.display = 'inline-block';
    if (guardarPerfilBtn) guardarPerfilBtn.style.display = 'none';
    if (cancelarEdicionBtn) cancelarEdicionBtn.style.display = 'none';
    if (cambiarPasswordBtn) cambiarPasswordBtn.style.display = 'inline-block';

    // Mostrar modal
    perfilModal.style.display = 'block';
}

// Habilitar edición del perfil
function habilitarEdicionPerfil() {
    if (!editNombre || !editEmail || !viewUsername || !viewRol || !editRol) return;

    editNombre.style.display = 'block';
    editEmail.style.display = 'block';
    viewUsername.style.display = 'none';
    viewRol.style.display = 'none';

    if (usuarioActual.rol === 'admin') {
        editRol.style.display = 'block';
    }

    if (editarPerfilBtn) editarPerfilBtn.style.display = 'none';
    if (guardarPerfilBtn) guardarPerfilBtn.style.display = 'inline-block';
    if (cancelarEdicionBtn) cancelarEdicionBtn.style.display = 'inline-block';
    if (cambiarPasswordBtn) cambiarPasswordBtn.style.display = 'none';
    if (passwordContainer) passwordContainer.style.display = 'none';
}

// Cancelar edición del perfil
function cancelarEdicionPerfil() {
    if (!usuarioActual || !editNombre || !editEmail || !editRol) return;

    editNombre.value = usuarioActual.nombre;
    editEmail.value = usuarioActual.email;
    editRol.value = usuarioActual.rol;

    editNombre.style.display = 'none';
    editEmail.style.display = 'none';
    editRol.style.display = 'none';

    if (viewUsername) viewUsername.style.display = 'block';
    if (viewRol) viewRol.style.display = 'block';

    if (viewUsername) viewUsername.textContent = usuarioActual.username;
    if (viewRol) viewRol.textContent = usuarioActual.rol;

    if (editarPerfilBtn) editarPerfilBtn.style.display = 'inline-block';
    if (guardarPerfilBtn) guardarPerfilBtn.style.display = 'none';
    if (cancelarEdicionBtn) cancelarEdicionBtn.style.display = 'none';
    if (cambiarPasswordBtn) cambiarPasswordBtn.style.display = 'inline-block';
    if (passwordContainer) passwordContainer.style.display = 'none';
}

// ========== EVENT LISTENERS ==========

// Login
if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        const username = usernameInput?.value.trim();
        const password = passwordInput?.value.trim();

        if (!username || !password) {
            mostrarAviso('Por favor ingrese usuario y contraseña');
            return;
        }

        socket.send(JSON.stringify({
            action: 'login',
            username: username,
            password: password
        }));
    });
}

// Logout
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        socket.send(JSON.stringify({
            action: 'logout',
            token: token
        }));
    });
}

// Perfil
if (perfilBtn) {
    perfilBtn.addEventListener('click', () => {
        socket.send(JSON.stringify({
            action: 'perfil',
            token: token
        }));
    });
}

if (cerrarPerfilBtn) {
    cerrarPerfilBtn.addEventListener('click', () => {
        if (perfilModal) perfilModal.style.display = 'none';
        cancelarEdicionPerfil();
    });
}

// Pestañas
tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        cambiarTab(btn.dataset.tab);
    });
});

// Banco - Modal
if (nuevoBancoBtn) {
    nuevoBancoBtn.addEventListener('click', () => {
        if (modalTitulo) modalTitulo.textContent = 'Nuevo Banco';
        if (bancoForm) bancoForm.reset();
        if (codigoInput) codigoInput.value = '';
        if (bancoModal) bancoModal.style.display = 'block';
    });
}

if (cancelarBtn) {
    cancelarBtn.addEventListener('click', () => {
        if (bancoModal) bancoModal.style.display = 'none';
    });
}

if (bancoForm) {
    bancoForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const codigo = codigoInput?.value;
        const nombre = nombreInput?.value.trim();
        const cod_transaccion = codTransaccionInput?.value.trim();

        if (!nombre || !cod_transaccion) {
            mostrarAviso('Por favor complete todos los campos');
            return;
        }

        if (cod_transaccion.length !== 4) {
            mostrarAviso('El código de transacción debe tener 4 caracteres');
            return;
        }

        const action = codigo ? 'actualizar' : 'crear';

        socket.send(JSON.stringify({
            action: action,
            codigo: codigo || null,
            nombre: nombre,
            cod_transaccion: cod_transaccion,
            token: token
        }));

        if (bancoModal) bancoModal.style.display = 'none';
    });
}

// Cajero - Modal
if (nuevoCajeroBtn) {
    nuevoCajeroBtn.addEventListener('click', () => {
        if (modalTituloCajero) modalTituloCajero.textContent = 'Nuevo Cajero';
        if (cajeroForm) cajeroForm.reset();
        if (cajeroIdInput) cajeroIdInput.value = '';
        if (cajeroModal) cajeroModal.style.display = 'block';
    });
}

if (cancelarCajeroBtn) {
    cancelarCajeroBtn.addEventListener('click', () => {
        if (cajeroModal) cajeroModal.style.display = 'none';
    });
}

if (cajeroForm) {
    cajeroForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const id = cajeroIdInput?.value;
        const nombres = cajeroNombresInput?.value.trim();
        const apellidos = cajeroApellidosInput?.value.trim();
        const ciudad = cajeroCiudadInput?.value.trim();
        const telefono = cajeroTelefonoInput?.value.trim();
        const ranking = cajeroRankingInput?.value;

        if (!nombres || !apellidos || !ciudad || !telefono || !ranking) {
            mostrarAviso('Por favor complete todos los campos');
            return;
        }

        const action = id ? 'actualizarCajero' : 'crearCajero';

        socket.send(JSON.stringify({
            action: action,
            id: id || null,
            nombres: nombres,
            apellidos: apellidos,
            ciudad: ciudad,
            telefono: telefono,
            ranking: parseInt(ranking),
            token: token
        }));

        if (cajeroModal) cajeroModal.style.display = 'none';
    });
}

// Perfil - Edición
if (editarPerfilBtn) {
    editarPerfilBtn.addEventListener('click', habilitarEdicionPerfil);
}

if (guardarPerfilBtn) {
    guardarPerfilBtn.addEventListener('click', function () {
        const nuevoNombre = editNombre?.value;
        const nuevoEmail = editEmail?.value;
        const nuevoRol = usuarioActual?.rol === 'admin' ? editRol?.value : usuarioActual?.rol;

        if (!nuevoNombre || !nuevoEmail) {
            mostrarAviso('Nombre y email son requeridos');
            return;
        }

        socket.send(JSON.stringify({
            action: 'actualizarPerfil',
            token: token,
            nombre: nuevoNombre,
            email: nuevoEmail,
            rol: nuevoRol
        }));
    });
}

if (cancelarEdicionBtn) {
    cancelarEdicionBtn.addEventListener('click', cancelarEdicionPerfil);
}

if (cambiarPasswordBtn) {
    cambiarPasswordBtn.addEventListener('click', function () {
        if (passwordContainer) passwordContainer.style.display = 'block';
        if (currentPassword) currentPassword.value = '';
        if (newPassword) newPassword.value = '';
        if (confirmPassword) confirmPassword.value = '';
    });
}

// Cerrar modales al hacer clic fuera de ellos
window.addEventListener('click', (event) => {
    if (bancoModal && event.target === bancoModal) {
        bancoModal.style.display = 'none';
    }
    if (cajeroModal && event.target === cajeroModal) {
        cajeroModal.style.display = 'none';
    }
    if (perfilModal && event.target === perfilModal) {
        perfilModal.style.display = 'none';
        cancelarEdicionPerfil();
    }
});

// Inicializar interfaz al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    actualizarInterfaz();
});