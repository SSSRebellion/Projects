const express = require('express');
const router = express.Router();
const metricsController = require('../controllers/metricsController');
const { authenticate } = require('../middleware/auth');

// RF-017: Métricas de negocio (requiere autenticación)
router.get('/business/:businessId', authenticate, metricsController.getBusinessMetrics);

// RF-018: Análisis de impacto (requiere autenticación)
router.get('/business/:businessId/impact', authenticate, metricsController.getBusinessImpact);

module.exports = router;

