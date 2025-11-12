const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { models } = require('../models');

/**
 * RF-001: Registro de Usuario
 */
const register = async (req, res) => {
  try {
    const { nombre, email, password, role } = req.body;

    // Validaciones
    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }

    // Validar formato de email básico
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Formato de email inválido' });
    }

    // Verificar si el email ya existe
    const existingUser = await models.User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    // Encriptar contraseña
    const password_hash = await bcrypt.hash(password, 10);

    // Crear usuario
    const user = await models.User.create({
      nombre: nombre || null,
      email,
      password_hash,
      role: role || 'client'
    });

    // Retornar usuario sin contraseña
    return res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Error en registro:', error);
    return res.status(500).json({ error: 'Error al registrar usuario' });
  }
};

/**
 * Solicitar restablecimiento de contraseña
 * Body: { email }
 * Devuelve: { message, resetToken }  // En producción se enviaría por email
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email es requerido' });

    const user = await models.User.findOne({ where: { email } });
    if (!user) {
      // No revelar si existe
      return res.json({ message: 'Si el email existe, se envió un enlace para restablecer la contraseña' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 60); // 1 hora
    user.reset_token = resetToken;
    user.reset_expires = expires;
    await user.save();

    // Aquí normalmente enviaríamos email. Por ahora devolvemos el token para pruebas.
    return res.json({ message: 'Enlace de restablecimiento generado', resetToken });
  } catch (error) {
    console.error('Error en forgotPassword:', error);
    return res.status(500).json({ error: 'Error al procesar la solicitud' });
  }
};

/**
 * Restablecer contraseña
 * Body: { token, password }
 */
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: 'Token y nueva contraseña son requeridos' });
    if (password.length < 8) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });

    const user = await models.User.findOne({ where: { reset_token: token } });
    if (!user) return res.status(400).json({ error: 'Token inválido' });
    if (!user.reset_expires || new Date(user.reset_expires).getTime() < Date.now()) {
      return res.status(400).json({ error: 'El token ha expirado' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    user.password_hash = password_hash;
    user.reset_token = null;
    user.reset_expires = null;
    await user.save();

    return res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error en resetPassword:', error);
    return res.status(500).json({ error: 'Error al restablecer la contraseña' });
  }
};

/**
 * RF-002: Autenticación de Usuario (Login)
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    // Buscar usuario
    const user = await models.User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Generar token JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ error: 'Error al autenticar usuario' });
  }
};

/**
 * Obtener perfil del usuario autenticado
 */
const getProfile = async (req, res) => {
  try {
    const user = await models.User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] },
      include: [
        {
          model: models.Business,
          as: 'Businesses',
          attributes: ['id', 'nombre', 'tipo', 'promedio_rating']
        }
      ]
    });

    return res.json({ user });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    return res.status(500).json({ error: 'Error al obtener perfil' });
  }
};

/**
 * RF-003: Actualizar perfil de usuario
 */
const updateProfile = async (req, res) => {
  try {
    const { nombre, avatar } = req.body;
    const user = await models.User.findByPk(req.user.id);

    if (nombre !== undefined) user.nombre = nombre;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    return res.status(500).json({ error: 'Error al actualizar perfil' });
  }
};

/**
 * Cambiar contraseña autenticado (cliente, emprendedor o admin)
 * Body: { currentPassword, newPassword, confirmPassword }
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'La nueva contraseña y la confirmación no coinciden' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres' });
    }

    const user = await models.User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    const valid = await bcrypt.compare(currentPassword, user.password_hash || '');
    if (!valid) {
      return res.status(401).json({ error: 'La contraseña actual es incorrecta' });
    }

    user.password_hash = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error en changePassword:', error);
    return res.status(500).json({ error: 'Error al cambiar la contraseña' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword,
  changePassword
};

