const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const adminController = require('../controllers/adminController');
const adminReportsController = require('../controllers/adminReportsController');

// Todas las rutas requieren autenticación y rol admin
router.use(authenticate, requireRole('admin'));

// Usuarios
router.get('/users', adminController.listUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);
router.post('/users/:id/reset-password', adminController.resetPassword);

// Reportes
router.get('/reports/interactions', adminReportsController.getInteractionsReport);

module.exports = router;
