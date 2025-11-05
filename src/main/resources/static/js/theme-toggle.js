// ===============================
// MODO OSCURO - TOGGLE
// ===============================

(function() {
    'use strict';

    // Función para obtener el tema actual
    function getTheme() {
        return localStorage.getItem('theme') || 'light';
    }

    // Función para establecer el tema
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        updateThemeIcon(theme);
    }

    // Función para actualizar el icono del tema
    function updateThemeIcon(theme) {
        // Actualizar botones dark-mode-btn (nuevo estilo)
        const darkModeButtons = document.querySelectorAll('.dark-mode-btn');
        darkModeButtons.forEach(button => {
            button.textContent = theme === 'dark' ? '☀️' : '🌙';
        });
        
        // Actualizar iconos legacy (por compatibilidad)
        const themeIcon = document.getElementById('theme-icon');
        if (themeIcon) {
            themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
        
        const allThemeIcons = document.querySelectorAll('.theme-icon');
        allThemeIcons.forEach(icon => {
            icon.textContent = theme === 'dark' ? '☀️' : '🌙';
        });
    }

    // Función para alternar el tema
    function toggleTheme() {
        const currentTheme = getTheme();
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    }

    // Inicializar el tema al cargar la página
    document.addEventListener('DOMContentLoaded', function() {
        const savedTheme = getTheme();
        setTheme(savedTheme);
    });

    // Hacer la función toggleTheme global
    window.toggleTheme = toggleTheme;
})();

