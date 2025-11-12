const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const upload = require('../middleware/upload');
const { authenticate } = require('../middleware/auth');

// IMPORTANTE: Las rutas específicas deben ir ANTES de las rutas con parámetros
// Subir una o múltiples imágenes (requiere autenticación)
// Máximo 10 imágenes por negocio
router.post('/business', 
  (req, res, next) => {
    console.log('POST /api/v1/upload/business recibido');
    next();
  },
  authenticate, 
  upload.array('images', 10), // Permitir hasta 10 imágenes
  uploadController.uploadBusinessImages
);

// Subir imagen de avatar de usuario (single)
router.post('/avatar',
  (req, res, next) => {
    console.log('POST /api/v1/upload/avatar recibido');
    next();
  },
  authenticate,
  upload.single('image'),
  uploadController.uploadBusinessImage // reutiliza handler single
);

// Servir imágenes (público) - debe ir al final porque usa parámetro dinámico
router.get('/:filename', uploadController.getImage);

module.exports = router;

