const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { authenticate, requireRole } = require('../middleware/auth');

// IMPORTANTE: Las rutas específicas deben ir ANTES de las rutas con parámetros
// Público - crear mensaje de contacto (debe ir primero)
router.post('/', (req, res, next) => {
  console.log('POST /api/v1/contact recibido');
  console.log('Body:', req.body);
  next();
}, contactController.createContactMessage);

// Rutas protegidas - solo administradores
// GET / debe ir antes de GET /:id para evitar conflictos
router.get('/', authenticate, requireRole('admin'), contactController.getContactMessages);
router.get('/:id', authenticate, requireRole('admin'), contactController.getContactMessageById);
router.patch('/:id/read', authenticate, requireRole('admin'), contactController.markAsRead);
router.delete('/:id', authenticate, requireRole('admin'), contactController.deleteContactMessage);

module.exports = router;

