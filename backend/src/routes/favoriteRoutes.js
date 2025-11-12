const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middleware/auth');
const { addFavorite, removeFavorite, listMyFavorites } = require('../controllers/favoritesController');

// All routes require authentication
router.use(authenticate);

// List my favorites (any authenticated user, but typically clients)
router.get('/mine', listMyFavorites);

// Only clients can add/remove favorites
router.post('/:businessId', requireRole('client'), addFavorite);
router.delete('/:businessId', requireRole('client'), removeFavorite);

module.exports = router;
