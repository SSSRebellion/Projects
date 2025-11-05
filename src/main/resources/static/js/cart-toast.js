// Sistema de Toast Notifications para el Carrito

// Crear el contenedor de toasts si no existe
function initToastContainer() {
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
}

// Mostrar un toast notification
function showToast(message, type = 'success', duration = 4000) {
    
    try {
        initToastContainer();
        const container = document.getElementById('toast-container');
        
        if (!container) {
            console.error('No se pudo crear el contenedor de toast');
            return;
        }
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-icon">${icon}</span>
                <span class="toast-message">${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        container.appendChild(toast);
        
        // Forzar reflow para que la animación funcione
        toast.offsetHeight;
        
        // Animación de entrada
        setTimeout(() => {
            toast.classList.add('toast-show');
        }, 10);
        
        // Eliminar automáticamente después de la duración
        setTimeout(() => {
            toast.classList.remove('toast-show');
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, 300);
        }, duration);
    } catch (error) {
        console.error('Error al mostrar toast:', error);
    }
}

// Actualizar el badge del carrito
function updateCartBadge(count) {
    const cartLink = document.querySelector('a[href="/carrito"], a[href*="/carrito"]');
    if (!cartLink) return;
    
    // Buscar o crear el badge
    let badge = cartLink.querySelector('.cart-badge');
    if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cart-badge';
        cartLink.appendChild(badge);
    }
    
    if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// Obtener la cantidad de items del carrito
async function updateCartBadgeCount() {
    try {
        const response = await fetch('/carrito/api/cantidad');
        const data = await response.json();
        updateCartBadge(data.totalItems || 0);
    } catch (error) {
        console.error('Error al obtener cantidad del carrito:', error);
    }
}

// Agregar producto al carrito con AJAX
async function agregarAlCarrito(productoId, cantidad = 1, productoNombre = '') {
    console.log('agregarAlCarrito llamado:', { productoId, cantidad, productoNombre });
    
    try {
        const formData = new URLSearchParams();
        formData.append('productoId', productoId);
        formData.append('cantidad', cantidad);
        
        console.log('Enviando request a /carrito/api/agregar');
        const response = await fetch('/carrito/api/agregar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData.toString()
        });
        
        console.log('Response recibida:', response.status);
        const data = await response.json();
        console.log('Datos recibidos:', data);
        
        if (data.success) {
            // Mostrar toast de éxito
            const nombre = productoNombre || 'Producto';
            const cantidadTexto = cantidad > 1 ? `${cantidad} unidades de ` : '';
            const mensaje = `${cantidadTexto}${nombre} agregado${cantidad > 1 ? 's' : ''} al carrito`;
            console.log('Mostrando toast con mensaje:', mensaje);
            showToast(mensaje, 'success');
            
            // Actualizar badge del carrito
            updateCartBadge(data.totalItems || 0);
            
            return true;
        } else {
            // Si necesita redirección a login
            if (data.redirect) {
                window.location.href = data.redirect + '?mensaje=' + encodeURIComponent(data.message || 'Debes iniciar sesión');
            } else {
                showToast(data.message || 'Error al agregar producto', 'error');
            }
            return false;
        }
    } catch (error) {
        console.error('Error al agregar al carrito:', error);
        showToast('Error al agregar producto al carrito', 'error');
        return false;
    }
}

// Función para actualizar badge después de cambios en el carrito
function refreshCartBadge() {
    updateCartBadgeCount();
}

// Handler global para clicks en agregar al carrito
function handleAddToCartClick(e) {
    console.log('🔵 Click detectado en:', e.target);
    
    // Buscar el link
    let link = e.target;
    while (link && link.tagName !== 'A') {
        link = link.parentElement;
    }
    
    if (!link || !link.href || !link.href.includes('/carrito/agregar/')) {
        console.log('⚠️ No es un link de agregar al carrito');
        return; // No es nuestro link, dejar que continúe
    }
    
    console.log('✅ Link encontrado:', link.href);
    
    const isAuth = document.querySelector('form[action*="/logout"]');
    console.log('Usuario autenticado:', !!isAuth);
    
    // Solo interceptar si el usuario está autenticado
    if (isAuth && !link.hasAttribute('data-no-ajax')) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        
        console.log('✅ Interceptando click - usando AJAX');
        
        // Extraer productoId de la URL
        const match = link.href.match(/\/carrito\/agregar\/(\d+)/);
        if (match) {
            const productoId = match[1];
            console.log('✅ Producto ID:', productoId);
            
            // Buscar nombre del producto
            let productoNombre = link.getAttribute('data-producto-nombre') || '';
            if (!productoNombre) {
                const nameElement = link.closest('.product-card, .product-detail-layout, .cart-action, .product-info-column')?.querySelector('h3, h1, h4, .product-name, .product-title');
                productoNombre = nameElement ? nameElement.textContent.trim() : 'Producto';
            }
            console.log('✅ Nombre:', productoNombre);
            
            // Buscar input de cantidad
            const cantidadInput = link.closest('.product-card, .cart-action, .product-info-column')?.querySelector('input[type="number"][name="cantidad"], input#cantidad-producto');
            let cantidad = 1;
            if (cantidadInput) {
                cantidad = parseInt(cantidadInput.value) || 1;
                if (cantidad < 1) cantidad = 1;
            }
            console.log('✅ Cantidad:', cantidad);
            
            console.log('🚀 Llamando agregarAlCarrito...');
            agregarAlCarrito(productoId, cantidad, productoNombre);
        } else {
            console.error('❌ No se pudo extraer el ID del producto');
        }
    } else {
        console.log('⚠️ Usuario no autenticado o tiene data-no-ajax, dejando comportamiento normal');
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Cart Toast JS inicializado');
    
    // Detectar si se agregó un producto desde la URL
    const urlParams = new URLSearchParams(window.location.search);
    const productoIdAgregado = urlParams.get('agregado');
    const cantidadAgregada = urlParams.get('cantidad');
    
    if (productoIdAgregado) {
        console.log('🔍 Producto agregado detectado en URL:', productoIdAgregado);
        
        // Obtener nombre del producto desde los datos del servidor o buscarlo
        let productoNombre = '';
        if (window.productoAgregadoData && window.productoAgregadoData.nombre) {
            productoNombre = window.productoAgregadoData.nombre;
        } else {
            // Buscar el producto en la página
            const productCard = document.querySelector(`[data-producto-id="${productoIdAgregado}"]`);
            if (productCard) {
                const nameElement = productCard.querySelector('h4, h3, .product-name');
                productoNombre = nameElement ? nameElement.textContent.trim() : 'Producto';
            } else {
                productoNombre = 'Producto';
            }
        }
        
        const cantidad = parseInt(cantidadAgregada) || 1;
        const cantidadTexto = cantidad > 1 ? `${cantidad} unidades de ` : '';
        const mensaje = `${cantidadTexto}${productoNombre} agregado${cantidad > 1 ? 's' : ''} al carrito`;
        
        console.log('📢 Mostrando toast:', mensaje);
        
        // Mostrar toast después de un pequeño delay para que la página cargue
        setTimeout(() => {
            showToast(mensaje, 'success');
            // Actualizar badge del carrito
            updateCartBadgeCount();
            // Limpiar la URL sin recargar la página
            const newUrl = window.location.pathname;
            window.history.replaceState({}, document.title, newUrl);
        }, 300);
    }
    
    // Cargar la cantidad inicial del carrito
    const isAuthenticated = document.querySelector('form[action*="/logout"]');
    if (isAuthenticated) {
        updateCartBadgeCount();
    }
    
    // Configurar listeners directos en cada botón de agregar al carrito
    function setupButtons() {
        const links = document.querySelectorAll('a[href*="/carrito/agregar/"]');
        console.log('🔍 Configurando', links.length, 'botones de agregar al carrito');
        
        links.forEach((link, index) => {
            // Remover onclick anterior si existe
            link.onclick = null;
            
            // Agregar nuevo onclick handler
            link.onclick = function(e) {
                console.log('🔵 Click en botón agregar al carrito', index + 1);
                
                const isAuth = document.querySelector('form[action*="/logout"]');
                
                if (!isAuth) {
                    console.log('⚠️ Usuario no autenticado, redirigiendo a login');
                    return true; // Dejar que el link redirija a login
                }
                
                e.preventDefault();
                e.stopPropagation();
                
                console.log('✅ Interceptando click');
                
                // Extraer productoId
                const url = link.getAttribute('href');
                const match = url.match(/\/carrito\/agregar\/(\d+)/);
                
                if (match) {
                    const productoId = match[1];
                    
                    // Obtener nombre del producto
                    let productoNombre = link.getAttribute('data-producto-nombre') || '';
                    if (!productoNombre) {
                        const nameElement = link.closest('.product-card, .product-detail-layout, .cart-action, .product-info-column')?.querySelector('h3, h1, h4, .product-name, .product-title');
                        productoNombre = nameElement ? nameElement.textContent.trim() : 'Producto';
                    }
                    
                    // Obtener cantidad
                    const cantidadInput = link.closest('.product-card, .cart-action, .product-info-column')?.querySelector('input[type="number"][name="cantidad"], input#cantidad-producto');
                    let cantidad = 1;
                    if (cantidadInput) {
                        cantidad = parseInt(cantidadInput.value) || 1;
                        if (cantidad < 1) cantidad = 1;
                    }
                    
                    console.log('🚀 Agregando:', { productoId, cantidad, productoNombre });
                    agregarAlCarrito(productoId, cantidad, productoNombre);
                }
                
                return false;
            };
            
            console.log(`  ✅ Botón ${index + 1} configurado`);
        });
    }
    
    // Configurar botones iniciales
    setupButtons();
    
    // Observar cambios en el DOM para configurar nuevos botones
    const observer = new MutationObserver(function() {
        setupButtons();
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
    // Configurar también listener global como backup
    document.body.addEventListener('click', handleAddToCartClick, true);
    console.log('✅ Listener global también configurado');
    
    // Hacer funciones globales para debug
    window.showToast = showToast;
    window.agregarAlCarrito = agregarAlCarrito;
    window.testToast = function() {
        showToast('Toast de prueba funcionando!', 'success');
    };
    console.log('✅ Funciones globales asignadas');
});
