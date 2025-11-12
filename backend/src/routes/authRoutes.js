const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// RF-001: Registro de usuario
router.post('/register', authController.register);

// RF-002: Login
router.post('/login', authController.login);

// Obtener perfil (requiere autenticación)
router.get('/profile', authenticate, authController.getProfile);

// RF-003: Actualizar perfil (requiere autenticación)
router.put('/profile', authenticate, authController.updateProfile);

// Cambiar contraseña (requiere autenticación)
router.post('/change-password', authenticate, authController.changePassword);

// Recuperación de contraseña (público)
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

module.exports = router;

