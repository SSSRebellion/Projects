// ===============================
// SISTEMA DE NOTIFICACIONES ADMIN
// ===============================

(function() {
    'use strict';

    // Función para actualizar el badge de notificaciones
    function updateNotificationBadge() {
        fetch('/admin/api/notificaciones/contador')
            .then(response => response.json())
            .then(data => {
                if (data.success && data.contador > 0) {
                    let badge = document.querySelector('.notification-badge');
                    if (!badge) {
                        // Crear badge si no existe
                        const notifLink = document.querySelector('a[href="/admin/reportes"]');
                        if (notifLink && notifLink.parentElement) {
                            const newBadge = document.createElement('span');
                            newBadge.className = 'notification-badge';
                            newBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #dc3545; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 600;';
                            newBadge.textContent = data.contador > 99 ? '99+' : data.contador;
                            notifLink.appendChild(newBadge);
                        }
                    } else {
                        badge.textContent = data.contador > 99 ? '99+' : data.contador;
                        badge.style.display = 'flex';
                    }
                } else {
                    // Ocultar badge si no hay notificaciones
                    const badge = document.querySelector('.notification-badge');
                    if (badge) {
                        badge.style.display = 'none';
                    }
                }
            })
            .catch(error => {
                console.error('Error al actualizar notificaciones:', error);
            });
    }

    // Actualizar cada 30 segundos
    if (document.querySelector('.notification-badge') || window.location.pathname.includes('/admin')) {
        updateNotificationBadge();
        setInterval(updateNotificationBadge, 30000); // 30 segundos
    }

    // Hacer la función global para uso manual
    window.updateNotificationBadge = updateNotificationBadge;
})();



