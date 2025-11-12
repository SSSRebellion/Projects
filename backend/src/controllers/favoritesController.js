const { models } = require('../models');

// Add a business to user's favorites
const addFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const businessId = parseInt(req.params.businessId, 10);

    if (Number.isNaN(businessId)) {
      return res.status(400).json({ error: 'businessId inválido' });
    }

    const business = await models.Business.findByPk(businessId);
    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    const [fav, created] = await models.Favorite.findOrCreate({
      where: { userId, businessId },
      defaults: { userId, businessId },
    });

    return res.status(created ? 201 : 200).json({
      message: created ? 'Favorito agregado' : 'Ya estaba en favoritos',
      favorite: fav,
    });
  } catch (err) {
    console.error('addFavorite error:', err);
    return res.status(500).json({ error: 'Error al agregar a favoritos' });
  }
};

// Remove a business from user's favorites
const removeFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const businessId = parseInt(req.params.businessId, 10);

    if (Number.isNaN(businessId)) {
      return res.status(400).json({ error: 'businessId inválido' });
    }

    const deleted = await models.Favorite.destroy({ where: { userId, businessId } });
    if (!deleted) {
      return res.status(404).json({ error: 'No estaba en favoritos' });
    }

    return res.json({ message: 'Favorito eliminado' });
  } catch (err) {
    console.error('removeFavorite error:', err);
    return res.status(500).json({ error: 'Error al eliminar de favoritos' });
  }
};

// List current user's favorites with business info
const listMyFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const favorites = await models.Favorite.findAll({
      where: { userId },
      include: [{ model: models.Business }],
      order: [['createdAt', 'DESC']],
    });

    return res.json({ favorites });
  } catch (err) {
    console.error('listMyFavorites error:', err);
    return res.status(500).json({ error: 'Error al listar favoritos' });
  }
};

module.exports = { addFavorite, removeFavorite, listMyFavorites };
