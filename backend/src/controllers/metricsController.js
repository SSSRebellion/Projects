const { models } = require('../models');
const { Sequelize, Op } = require('sequelize');

/**
 * RF-017: Visualizar Métricas de Negocio
 */
const getBusinessMetrics = async (req, res) => {
  try {
    const { businessId } = req.params;

    const business = await models.Business.findByPk(businessId);
    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    // Validar propiedad o admin
    if (business.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No eres el dueño de este negocio' });
    }

    // Obtener estadísticas de reseñas
    const reviewStats = await models.Review.findAll({
      where: { businessId },
      attributes: [
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'total'],
        [Sequelize.fn('AVG', Sequelize.col('rating')), 'promedio'],
        [Sequelize.fn('MIN', Sequelize.col('rating')), 'minimo'],
        [Sequelize.fn('MAX', Sequelize.col('rating')), 'maximo']
      ],
      raw: true
    });

    // Distribución de calificaciones (1-5 estrellas)
    const distribution = await models.Review.findAll({
      where: { businessId },
      attributes: [
        'rating',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'cantidad']
      ],
      group: ['rating'],
      raw: true
    });

    // Tendencias: reseñas por mes (últimos 6 meses)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const trends = await models.Review.findAll({
      where: {
        businessId,
        createdAt: { [Op.gte]: sixMonthsAgo }
      },
      attributes: [
        [Sequelize.fn('DATE_TRUNC', 'month', Sequelize.col('createdAt')), 'mes'],
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'cantidad'],
        [Sequelize.fn('AVG', Sequelize.col('rating')), 'promedio']
      ],
      group: [Sequelize.fn('DATE_TRUNC', 'month', Sequelize.col('createdAt'))],
      order: [[Sequelize.fn('DATE_TRUNC', 'month', Sequelize.col('createdAt')), 'ASC']],
      raw: true
    });

    // Últimas reseñas
    const recentReviews = await models.Review.findAll({
      where: { businessId },
      limit: 5,
      include: [
        {
          model: models.User,
          attributes: ['id', 'nombre', 'avatar']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    const stats = reviewStats[0] || {
      total: 0,
      promedio: 0,
      minimo: 0,
      maximo: 0
    };

    // Formatear distribución
    const distributionMap = {};
    for (let i = 1; i <= 5; i++) {
      distributionMap[i] = 0;
    }
    distribution.forEach(item => {
      distributionMap[item.rating] = parseInt(item.cantidad);
    });

    return res.json({
      business: {
        id: business.id,
        nombre: business.nombre,
        promedio_rating: business.promedio_rating
      },
      metrics: {
        totalResenas: parseInt(stats.total) || 0,
        promedioRating: parseFloat(stats.promedio) || 0,
        minimoRating: parseInt(stats.minimo) || 0,
        maximoRating: parseInt(stats.maximo) || 0,
        distribucion: distributionMap,
        tendencias: trends,
        ultimasResenas: recentReviews
      }
    });
  } catch (error) {
    console.error('Error al obtener métricas:', error);
    return res.status(500).json({ error: 'Error al obtener métricas' });
  }
};

/**
 * RF-018: Análisis de Impacto y Visibilidad
 */
const getBusinessImpact = async (req, res) => {
  try {
    const { businessId } = req.params;

    const business = await models.Business.findByPk(businessId);
    if (!business) {
      return res.status(404).json({ error: 'Negocio no encontrado' });
    }

    // Validar propiedad o admin
    if (business.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No eres el dueño de este negocio' });
    }

    // Obtener total de reseñas
    const totalReviews = await models.Review.count({ where: { businessId } });

    // Comparar con otros negocios del mismo tipo
    const sameTypeBusinesses = await models.Business.findAll({
      where: { tipo: business.tipo },
      attributes: [
        'id',
        'nombre',
        'promedio_rating',
        [Sequelize.fn('COUNT', Sequelize.col('Reviews.id')), 'total_resenas']
      ],
      include: [
        {
          model: models.Review,
          attributes: []
        }
      ],
      group: ['Business.id'],
      order: [['promedio_rating', 'DESC']],
      limit: 10
    });

    // Calcular ranking
    const ranking = sameTypeBusinesses.findIndex(b => b.id === business.id) + 1;

    return res.json({
      business: {
        id: business.id,
        nombre: business.nombre,
        tipo: business.tipo
      },
      impact: {
        totalResenas,
        promedioRating: business.promedio_rating,
        ranking: ranking > 0 ? ranking : null,
        totalNegociosMismoTipo: sameTypeBusinesses.length,
        comparacion: sameTypeBusinesses.slice(0, 5).map(b => ({
          nombre: b.nombre,
          promedio_rating: parseFloat(b.promedio_rating) || 0,
          total_resenas: parseInt(b.total_resenas) || 0
        }))
      }
    });
  } catch (error) {
    console.error('Error al obtener análisis de impacto:', error);
    return res.status(500).json({ error: 'Error al obtener análisis de impacto' });
  }
};

module.exports = {
  getBusinessMetrics,
  getBusinessImpact
};

