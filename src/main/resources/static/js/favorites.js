// ===============================
// SISTEMA DE FAVORITOS
// ===============================

function toggleFavorite(button, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    const productoId = button.getAttribute('data-producto-id');
    if (!productoId) {
        console.error('Producto ID no encontrado');
        return;
    }

    // Mostrar feedback visual inmediato
    const icon = button.querySelector('.favorite-icon, .favorite-icon-detail');
    const originalIcon = icon.textContent;
    icon.textContent = '⏳';
    button.disabled = true;

    // Hacer la petición AJAX
    fetch(`/favoritos/toggle/${productoId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.redirect) {
            // Si necesita login, redirigir
            window.location.href = data.redirect;
            return;
        }

        if (data.success) {
            // Actualizar el icono
            if (data.esFavorito) {
                icon.textContent = '❤️';
                button.classList.add('is-favorite');
                button.title = 'Quitar de favoritos';
                
                // Mostrar toast
                if (window.showToast) {
                    window.showToast(data.message || 'Producto agregado a favoritos', 'success');
                }
            } else {
                icon.textContent = '🤍';
                button.classList.remove('is-favorite');
                button.title = 'Agregar a favoritos';
                
                // Si estamos en la página de favoritos, recargar
                if (window.location.pathname === '/favoritos') {
                    setTimeout(() => {
                        window.location.reload();
                    }, 500);
                }
                
                // Mostrar toast
                if (window.showToast) {
                    window.showToast(data.message || 'Producto eliminado de favoritos', 'info');
                }
            }
        } else {
            // Error, restaurar icono original
            icon.textContent = originalIcon;
            if (window.showToast) {
                window.showToast(data.message || 'Error al procesar la solicitud', 'error');
            }
        }
    })
    .catch(error => {
        console.error('Error:', error);
        icon.textContent = originalIcon;
        if (window.showToast) {
            window.showToast('Error de conexión. Intenta nuevamente.', 'error');
        }
    })
    .finally(() => {
        button.disabled = false;
    });
}

// Hacer la función global
window.toggleFavorite = toggleFavorite;



