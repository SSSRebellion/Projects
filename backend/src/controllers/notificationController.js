const { models } = require('../models');

/**
 * RF-015: Consultar Notificaciones
 */
const getNotifications = async (req, res) => {
  try {
    const { leida, limit = 50, offset = 0 } = req.query;

    const where = { userId: req.user.id };
    if (leida !== undefined) {
      where.leida = leida === 'true';
    }

    const notifications = await models.Notification.findAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    const total = await models.Notification.count({ where });
    const unreadCount = await models.Notification.count({
      where: { userId: req.user.id, leida: false }
    });

    return res.json({
      notifications,
      unreadCount,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + notifications.length < total
      }
    });
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
    return res.status(500).json({ error: 'Error al obtener notificaciones' });
  }
};

/**
 * RF-016: Marcar Notificación como Leída
 */
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await models.Notification.findByPk(id);
    if (!notification) {
      return res.status(404).json({ error: 'Notificación no encontrada' });
    }

    // Validar propiedad
    if (notification.userId !== req.user.id) {
      return res.status(403).json({ error: 'No tienes acceso a esta notificación' });
    }

    notification.leida = true;
    await notification.save();

    return res.json({ notification });
  } catch (error) {
    console.error('Error al marcar notificación como leída:', error);
    return res.status(500).json({ error: 'Error al marcar notificación como leída' });
  }
};

/**
 * Marcar todas las notificaciones como leídas
 */
const markAllAsRead = async (req, res) => {
  try {
    await models.Notification.update(
      { leida: true },
      { where: { userId: req.user.id, leida: false } }
    );

    return res.json({ message: 'Todas las notificaciones han sido marcadas como leídas' });
  } catch (error) {
    console.error('Error al marcar todas como leídas:', error);
    return res.status(500).json({ error: 'Error al marcar todas como leídas' });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};

