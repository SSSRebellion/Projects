const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

// RF-015: Consultar notificaciones (requiere autenticación)
router.get('/', authenticate, notificationController.getNotifications);

// RF-016: Marcar notificación como leída (requiere autenticación)
router.patch('/:id/read', authenticate, notificationController.markAsRead);

// Marcar todas como leídas (requiere autenticación)
router.patch('/read-all', authenticate, notificationController.markAllAsRead);

module.exports = router;

