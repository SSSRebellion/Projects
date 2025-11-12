const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const { models } = require('../models');

const listUsers = async (req, res) => {
  try {
    const { search = '', role = '', limit = 50, offset = 0 } = req.query;
    const where = {};
    if (role) where.role = role;
    if (search) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }
    const users = await models.User.findAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['password_hash'] }
    });
    const total = await models.User.count({ where });
    return res.json({ users, pagination: { total, limit: parseInt(limit), offset: parseInt(offset), hasMore: parseInt(offset) + users.length < total } });
  } catch (error) {
    return res.status(500).json({ error: 'Error al listar usuarios' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!['client', 'entrepreneur', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Rol inválido' });
    }
    const user = await models.User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    user.role = role;
    await user.save();
    return res.json({ user: { id: user.id, nombre: user.nombre, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (error) {
    return res.status(500).json({ error: 'Error al actualizar rol' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (String(req.user.id) === String(id)) {
      return res.status(400).json({ error: 'No puedes eliminarte a ti mismo' });
    }
    const user = await models.User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    await user.destroy();
    return res.json({ message: 'Usuario eliminado' });
  } catch (error) {
    return res.status(500).json({ error: 'Error al eliminar usuario' });
  }
};

module.exports = { listUsers, updateUserRole, deleteUser };
 
// Resetear contraseña de un usuario, genera una temporal y la retorna
const resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await models.User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    // Generar contraseña temporal segura
    const tempPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-4);
    const password_hash = await bcrypt.hash(tempPassword, 10);
    user.password_hash = password_hash;
    await user.save();

    return res.json({ message: 'Contraseña reseteada', tempPassword });
  } catch (error) {
    return res.status(500).json({ error: 'Error al resetear contraseña' });
  }
};

module.exports = { listUsers, updateUserRole, deleteUser, resetPassword };
