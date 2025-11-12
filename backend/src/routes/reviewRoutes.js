const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

// RF-010: Listar reseñas de un negocio (público)
router.get('/business/:businessId', reviewController.getReviewsByBusiness);

// RF-009: Crear reseña (requiere autenticación)
router.post('/business/:businessId', authenticate, reviewController.createReview);

// RF-011: Actualizar reseña (requiere autenticación)
router.put('/:id', authenticate, reviewController.updateReview);

// RF-012: Eliminar reseña (requiere autenticación)
router.delete('/:id', authenticate, reviewController.deleteReview);

module.exports = router;

