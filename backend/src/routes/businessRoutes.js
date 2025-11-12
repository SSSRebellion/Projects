const express = require('express');
const router = express.Router();
const businessController = require('../controllers/businessController');
const { authenticate, requireRole } = require('../middleware/auth');

// RF-005: Listado de negocios (público)
router.get('/', businessController.getBusinesses);

// RF-022: Negocios para mapa (público)
router.get('/map', businessController.getBusinessesForMap);

// RF-006: Consulta de negocio individual (público)
router.get('/:id', businessController.getBusinessById);

// RF-004: Crear negocio (requiere autenticación - emprendedor o admin)
router.post('/', authenticate, requireRole('entrepreneur', 'admin'), businessController.createBusiness);

// RF-007: Actualizar negocio (requiere autenticación)
router.put('/:id', authenticate, businessController.updateBusiness);

// RF-008: Eliminar negocio (requiere autenticación)
router.delete('/:id', authenticate, businessController.deleteBusiness);

// RF-020: Marcar como destacado (solo admin)
router.patch('/:id/destacado', authenticate, requireRole('admin'), businessController.toggleDestacado);

module.exports = router;

