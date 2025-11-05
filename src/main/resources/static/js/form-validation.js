// ===============================
// VALIDACIÓN DE FORMULARIOS
// ===============================

(function() {
    'use strict';

    // Validar email
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validar contraseña fuerte
    function isValidPassword(password) {
        return password && password.length >= 6;
    }

    // Validar que no esté vacío
    function isEmpty(value) {
        return !value || value.trim().length === 0;
    }

    // Validar número
    function isValidNumber(value, min, max) {
        const num = parseFloat(value);
        if (isNaN(num)) return false;
        if (min !== undefined && num < min) return false;
        if (max !== undefined && num > max) return false;
        return true;
    }

    // Función para mostrar error en campo
    function showFieldError(field, message) {
        field.style.borderColor = '#dc3545';
        
        // Remover mensaje de error anterior
        const existingError = field.parentElement.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
        
        // Agregar mensaje de error
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.style.cssText = 'color: #dc3545; font-size: 0.875rem; margin-top: 0.25rem;';
        errorDiv.textContent = message;
        field.parentElement.appendChild(errorDiv);
    }

    // Función para limpiar error de campo
    function clearFieldError(field) {
        field.style.borderColor = '';
        const errorDiv = field.parentElement.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    // Validar formulario de registro
    function validateRegisterForm(form) {
        let isValid = true;
        
        const nombre = form.querySelector('#nombre');
        const email = form.querySelector('#email');
        const password = form.querySelector('#password');
        
        // Limpiar errores previos
        [nombre, email, password].forEach(field => {
            if (field) clearFieldError(field);
        });
        
        // Validar nombre
        if (!nombre || isEmpty(nombre.value)) {
            if (nombre) showFieldError(nombre, 'El nombre es requerido');
            isValid = false;
        }
        
        // Validar email
        if (!email || isEmpty(email.value)) {
            if (email) showFieldError(email, 'El email es requerido');
            isValid = false;
        } else if (!isValidEmail(email.value)) {
            showFieldError(email, 'El formato del email no es válido');
            isValid = false;
        }
        
        // Validar contraseña
        if (!password || isEmpty(password.value)) {
            if (password) showFieldError(password, 'La contraseña es requerida');
            isValid = false;
        } else if (!isValidPassword(password.value)) {
            showFieldError(password, 'La contraseña debe tener al menos 6 caracteres');
            isValid = false;
        }
        
        return isValid;
    }

    // Validar formulario de login
    function validateLoginForm(form) {
        let isValid = true;
        
        // Buscar campo de email/username (puede ser id="email" o id="username")
        const email = form.querySelector('#email') || form.querySelector('#username');
        const password = form.querySelector('#password');
        
        // Limpiar errores previos
        [email, password].forEach(field => {
            if (field) clearFieldError(field);
        });
        
        // Validar email
        if (!email || isEmpty(email.value)) {
            if (email) showFieldError(email, 'El email es requerido');
            isValid = false;
        } else if (!isValidEmail(email.value)) {
            showFieldError(email, 'El formato del email no es válido');
            isValid = false;
        }
        
        // Validar contraseña
        if (!password || isEmpty(password.value)) {
            if (password) showFieldError(password, 'La contraseña es requerida');
            isValid = false;
        }
        
        return isValid;
    }

    // Validar formulario de pedido
    function validateOrderForm(form) {
        let isValid = true;
        
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            clearFieldError(field);
            if (field.type === 'email' && !isEmpty(field.value) && !isValidEmail(field.value)) {
                showFieldError(field, 'El formato del email no es válido');
                isValid = false;
            } else if (isEmpty(field.value)) {
                showFieldError(field, 'Este campo es requerido');
                isValid = false;
            }
        });
        
        return isValid;
    }

    // Inicializar validaciones en carga de página
    document.addEventListener('DOMContentLoaded', function() {
        // Formulario de registro
        const registerForm = document.querySelector('form[action*="/register"]');
        if (registerForm) {
            registerForm.addEventListener('submit', function(e) {
                if (!validateRegisterForm(this)) {
                    e.preventDefault();
                    return false;
                }
            });
            
            // Validación en tiempo real
            const nombre = registerForm.querySelector('#nombre');
            const email = registerForm.querySelector('#email');
            const password = registerForm.querySelector('#password');
            
            if (nombre) {
                nombre.addEventListener('blur', function() {
                    if (isEmpty(this.value)) {
                        showFieldError(this, 'El nombre es requerido');
                    } else {
                        clearFieldError(this);
                    }
                });
            }
            
            if (email) {
                email.addEventListener('blur', function() {
                    if (isEmpty(this.value)) {
                        showFieldError(this, 'El email es requerido');
                    } else if (!isValidEmail(this.value)) {
                        showFieldError(this, 'El formato del email no es válido');
                    } else {
                        clearFieldError(this);
                    }
                });
            }
            
            if (password) {
                password.addEventListener('blur', function() {
                    if (isEmpty(this.value)) {
                        showFieldError(this, 'La contraseña es requerida');
                    } else if (!isValidPassword(this.value)) {
                        showFieldError(this, 'La contraseña debe tener al menos 6 caracteres');
                    } else {
                        clearFieldError(this);
                    }
                });
            }
        }

        // Formulario de login
        const loginForm = document.querySelector('form[action*="/login"]');
        if (loginForm) {
            // Validación en tiempo real para campos de login (solo visual, no bloquea envío)
            const emailField = loginForm.querySelector('#email') || loginForm.querySelector('#username');
            const passwordField = loginForm.querySelector('#password');
            
            if (emailField) {
                emailField.addEventListener('blur', function() {
                    if (isEmpty(this.value)) {
                        showFieldError(this, 'El email es requerido');
                    } else if (!isValidEmail(this.value)) {
                        showFieldError(this, 'El formato del email no es válido');
                    } else {
                        clearFieldError(this);
                    }
                });
            }
            
            if (passwordField) {
                passwordField.addEventListener('blur', function() {
                    if (isEmpty(this.value)) {
                        showFieldError(this, 'La contraseña es requerida');
                    } else {
                        clearFieldError(this);
                    }
                });
            }
            
            // Validación en submit - solo prevenir si hay errores de formato
            // No bloquear si los campos están llenos (el HTML5 required ya valida)
            loginForm.addEventListener('submit', function(e) {
                const emailField = this.querySelector('#email') || this.querySelector('#username');
                const passwordField = this.querySelector('#password');
                
                // Solo validar formato de email si está presente, pero no bloquear por campos vacíos
                // (el atributo HTML5 'required' ya maneja eso)
                if (emailField && emailField.value && !isValidEmail(emailField.value)) {
                    e.preventDefault();
                    showFieldError(emailField, 'El formato del email no es válido');
                    return false;
                }
                
                // Si todo está bien, permitir el envío
                return true;
            });
        }

        // Formulario de pedido
        const orderForm = document.querySelector('form[action*="/pedido/confirmar"]');
        if (orderForm) {
            orderForm.addEventListener('submit', function(e) {
                if (!validateOrderForm(this)) {
                    e.preventDefault();
                    return false;
                }
            });
        }
    });

    // Hacer funciones globales para uso manual
    window.validateRegisterForm = validateRegisterForm;
    window.validateLoginForm = validateLoginForm;
    window.validateOrderForm = validateOrderForm;
})();

