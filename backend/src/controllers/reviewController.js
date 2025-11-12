const { models } = require('../models');
const { Sequelize } = require('sequelize');

/**
 * RF-009: Crear Reseña y Calificación
 */
const createReview = async (req, res) => {
  try {
    const { businessId } = req.params;
    const { rating, comentario } = req.body;

    // Validaciones
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'La calificación debe estar entre 1 y 5' });
    }

    // Verificar que el negocio existe
    const business = await models.Business.findByPk(businessId);
    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    // Verificar si el usuario ya hizo una reseña para este negocio
    const existingReview = await models.Review.findOne({
      where: {
        userId: req.user.id,
        businessId: businessId
      }
    });

    if (existingReview) {
      return res.status(400).json({ error: 'Ya has calificado este negocio. Puedes editar tu reseña existente.' });
    }

    // Crear reseña
    const review = await models.Review.create({
      rating: parseInt(rating),
      comentario: comentario || null,
      userId: req.user.id,
      businessId: businessId
    });

    // Recalcular promedio de calificaciones del negocio
    await recalculateBusinessRating(businessId);

    // Crear notificación para el emprendedor
    await createNotificationForNewReview(business, review);

    // Obtener reseña con información del usuario
    const reviewWithUser = await models.Review.findByPk(review.id, {
      include: [
        {
          model: models.User,
          attributes: ['id', 'nombre', 'avatar']
        }
      ]
    });

    return res.status(201).json({ review: reviewWithUser });
  } catch (error) {
    console.error('Error al crear reseña:', error);
    return res.status(500).json({ error: 'Error al crear reseña' });
  }
};

/**
 * RF-010: Listar Reseñas de un Negocio
 */
const getReviewsByBusiness = async (req, res) => {
  try {
    const { businessId } = req.params;
    const { limit = 20, offset = 0, orderBy = 'createdAt', order = 'DESC' } = req.query;

    // Verificar que el negocio existe
    const business = await models.Business.findByPk(businessId);
    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    const validOrderBy = ['createdAt', 'rating'];
    const validOrder = ['ASC', 'DESC'];
    const orderField = validOrderBy.includes(orderBy) ? orderBy : 'createdAt';
    const orderDirection = validOrder.includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

    const reviews = await models.Review.findAll({
      where: { businessId },
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          model: models.User,
          attributes: ['id', 'nombre', 'avatar']
        }
      ],
      order: [[orderField, orderDirection]]
    });

    const total = await models.Review.count({ where: { businessId } });

    return res.json({
      reviews,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + reviews.length < total
      }
    });
  } catch (error) {
    console.error('Error al listar reseñas:', error);
    return res.status(500).json({ error: 'Error al listar reseñas' });
  }
};

/**
 * RF-011: Actualizar Reseña Propia
 */
const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comentario } = req.body;

    const review = await models.Review.findByPk(id);
    if (!review) {
      return res.status(404).json({ error: 'Reseña no encontrada' });
    }

    // Validar propiedad
    if (review.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No eres el autor de esta reseña' });
    }

    // Validar rating si se proporciona
    if (rating !== undefined) {
      if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'La calificación debe estar entre 1 y 5' });
      }
      review.rating = parseInt(rating);
    }

    if (comentario !== undefined) {
      review.comentario = comentario;
    }

    await review.save();

    // Recalcular promedio del negocio
    await recalculateBusinessRating(review.businessId);

    // Obtener reseña actualizada con información del usuario
    const updatedReview = await models.Review.findByPk(review.id, {
      include: [
        {
          model: models.User,
          attributes: ['id', 'nombre', 'avatar']
        }
      ]
    });

    return res.json({ review: updatedReview });
  } catch (error) {
    console.error('Error al actualizar reseña:', error);
    return res.status(500).json({ error: 'Error al actualizar reseña' });
  }
};

/**
 * RF-012: Eliminar Reseña Propia
 */
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await models.Review.findByPk(id);
    if (!review) {
      return res.status(404).json({ error: 'Reseña no encontrada' });
    }

    // Validar propiedad
    if (review.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No eres el autor de esta reseña' });
    }

    const businessId = review.businessId;
    await review.destroy();

    // Recalcular promedio del negocio
    await recalculateBusinessRating(businessId);

    return res.json({ message: 'Reseña eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar reseña:', error);
    return res.status(500).json({ error: 'Error al eliminar reseña' });
  }
};

/**
 * Función auxiliar: Recalcular promedio de calificaciones de un negocio
 */
const recalculateBusinessRating = async (businessId) => {
  try {
    const result = await models.Review.findAll({
      where: { businessId },
      attributes: [
        [Sequelize.fn('AVG', Sequelize.col('rating')), 'avgRating'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'totalReviews']
      ],
      raw: true
    });

    const avgRating = result[0]?.avgRating ? parseFloat(result[0].avgRating) : 0;

    await models.Business.update(
      { promedio_rating: avgRating },
      { where: { id: businessId } }
    );
  } catch (error) {
    console.error('Error al recalcular rating:', error);
  }
};

/**
 * Función auxiliar: Crear notificación cuando se crea una nueva reseña
 */
const createNotificationForNewReview = async (business, review) => {
  try {
    // Obtener el dueño del negocio
    const businessOwner = await models.User.findByPk(business.userId);
    if (!businessOwner) return;

    // Crear notificación
    await models.Notification.create({
      userId: businessOwner.id,
      tipo: 'nueva_resena',
      mensaje: `${review.rating} estrellas: ${review.comentario || 'Sin comentario'}`,
      referenciaId: business.id,
      referenciaTipo: 'Business'
    });
  } catch (error) {
    console.error('Error al crear notificación:', error);
  }
};

module.exports = {
  createReview,
  getReviewsByBusiness,
  updateReview,
  deleteReview
};

