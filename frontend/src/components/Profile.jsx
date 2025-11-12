import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService, uploadService } from '../services/api';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    avatar: ''
  });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        nombre: user.nombre || '',
        email: user.email || '',
        avatar: user.avatar || ''
      });
    }
  }, [user]);

  const validateForm = () => {
    const errors = {};
    
    if (!formData.nombre.trim()) {
      errors.nombre = 'El nombre es obligatorio';
    } else if (formData.nombre.trim().length < 2) {
      errors.nombre = 'El nombre debe tener al menos 2 caracteres';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePwdChange = (e) => {
    const { name, value } = e.target;
    setPwdForm(prev => ({ ...prev, [name]: value }));
  };

  const submitPasswordChange = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');
    if (!pwdForm.currentPassword || !pwdForm.newPassword || !pwdForm.confirmPassword) {
      setPwdError('Todos los campos son requeridos');
      return;
    }
    if (pwdForm.newPassword.length < 8) {
      setPwdError('La nueva contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError('La nueva contraseña y la confirmación no coinciden');
      return;
    }
    try {
      setPwdLoading(true);
      await authService.changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
        confirmPassword: pwdForm.confirmPassword
      });
      setPwdSuccess('Contraseña actualizada correctamente. Por seguridad, inicia sesión nuevamente.');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      // Forzar re-login
      setTimeout(() => {
        try { logout(); } catch {}
        navigate('/login');
      }, 1200);
    } catch (err) {
      setPwdError(err.response?.data?.error || 'Error al cambiar la contraseña');
    } finally {
      setPwdLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      setError('Por favor, corrige los errores en el formulario');
      return;
    }

    setLoading(true);

    try {
      const response = await authService.updateProfile(formData);
      updateUser(response.data.user);
      setSuccess('Perfil actualizado correctamente');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al actualizar el perfil');
      if (err.response?.data?.errors) {
        setFieldErrors(err.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  const validateField = (name, value) => {
    const errors = { ...fieldErrors };
    
    switch (name) {
      case 'nombre':
        if (!value.trim()) {
          errors.nombre = 'El nombre es obligatorio';
        } else if (value.trim().length < 2) {
          errors.nombre = 'El nombre debe tener al menos 2 caracteres';
        } else if (value.trim().length > 100) {
          errors.nombre = 'El nombre no puede exceder 100 caracteres';
        } else {
          delete errors.nombre;
        }
        break;
      default:
        break;
    }
    
    setFieldErrors(errors);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    validateField(name, value);
  };

  const handleAvatarFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setError('');
    setSuccess('');
    // Validaciones básicas
    const allowedTypes = ['image/jpeg','image/jpg','image/png','image/gif','image/webp','image/bmp','image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      setError('Formato no permitido. Usa JPG, PNG, GIF, WEBP, BMP o SVG');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen supera 5MB');
      return;
    }
    try {
      setUploadingAvatar(true);
      // Subir archivo
      const res = await uploadService.uploadAvatar(file);
      const imagePath = res.data?.imagePath || res.data?.path || (res.data?.images && res.data.images[0]?.path);
      if (!imagePath) {
        throw new Error('Respuesta de subida inválida');
      }
      // Actualizar perfil inmediatamente con el nuevo avatar
      const payload = { ...formData, avatar: imagePath };
      const updateRes = await authService.updateProfile(payload);
      updateUser(updateRes.data.user);
      setFormData((prev) => ({ ...prev, avatar: imagePath }));
      setSuccess('Avatar actualizado correctamente');
    } catch (err) {
      console.error('Error al subir/actualizar avatar', err);
      setError(err.response?.data?.error || err.message || 'Error al subir el avatar');
    } finally {
      setUploadingAvatar(false);
      // Limpiar el input de archivo
      if (e.target) e.target.value = '';
    }
  };

  if (!user) {
    return (
      <div className="container-fluid py-5">
        <div className="container text-center">
          <p>Debes iniciar sesión para ver tu perfil</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="bg-white shadow rounded p-5">
              <h2 className="mb-4">Mi Perfil</h2>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="alert alert-success" role="alert">
                  {success}
                </div>
              )}

              <div className="mb-4 text-center">
                {formData.avatar ? (
                  <img
                    src={formData.avatar}
                    alt="Avatar"
                    className="rounded-circle"
                    style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    className="rounded-circle bg-primary d-inline-flex align-items-center justify-content-center"
                    style={{ width: '150px', height: '150px' }}
                  >
                    <i className="fa fa-user fa-4x text-white"></i>
                  </div>
                )}
                <div className="mt-3">
                  <label className="btn btn-outline-primary mb-0">
                    <i className="fa fa-upload mr-2"></i>{uploadingAvatar ? 'Subiendo...' : 'Cambiar foto'}
                    <input type="file" accept="image/*" onChange={handleAvatarFile} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group mb-3">
                  <label htmlFor="nombre">Nombre Completo *</label>
                  <input
                    type="text"
                    className={`form-control ${fieldErrors.nombre ? 'is-invalid' : formData.nombre ? 'is-valid' : ''}`}
                    id="nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    onBlur={(e) => validateField(e.target.name, e.target.value)}
                    required
                  />
                  {fieldErrors.nombre && (
                    <div className="invalid-feedback">{fieldErrors.nombre}</div>
                  )}
                  {!fieldErrors.nombre && formData.nombre && (
                    <div className="valid-feedback">✓ Nombre válido</div>
                  )}
                </div>

                <div className="form-group mb-3">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled
                  />
                  <small className="form-text text-muted">El email no se puede cambiar</small>
                </div>

                {/* Campo de URL de avatar removido: ahora solo con subida de archivo */}

                <div className="form-group mb-3">
                  <label>Rol</label>
                  <input
                    type="text"
                    className="form-control"
                    value={user.role === 'entrepreneur' ? 'Emprendedor' : user.role === 'admin' ? 'Administrador' : 'Cliente'}
                    disabled
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  disabled={loading}
                >
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </form>

              <hr className="my-4" />

              <h4 className="mb-3">Cambiar contraseña</h4>

              {pwdError && (
                <div className="alert alert-danger" role="alert">{pwdError}</div>
              )}
              {pwdSuccess && (
                <div className="alert alert-success" role="alert">{pwdSuccess}</div>
              )}

              <form onSubmit={submitPasswordChange}>
                <div className="form-group mb-3">
                  <label htmlFor="currentPassword">Contraseña actual</label>
                  <input
                    type="password"
                    className="form-control"
                    id="currentPassword"
                    name="currentPassword"
                    value={pwdForm.currentPassword}
                    onChange={handlePwdChange}
                    required
                  />
                </div>
                <div className="form-group mb-3">
                  <label htmlFor="newPassword">Nueva contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    id="newPassword"
                    name="newPassword"
                    value={pwdForm.newPassword}
                    onChange={handlePwdChange}
                    required
                    minLength={8}
                  />
                  <small className="form-text text-muted">Mínimo 8 caracteres</small>
                </div>
                <div className="form-group mb-4">
                  <label htmlFor="confirmPassword">Confirmar nueva contraseña</label>
                  <input
                    type="password"
                    className="form-control"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={pwdForm.confirmPassword}
                    onChange={handlePwdChange}
                    required
                    minLength={8}
                  />
                </div>
                <button type="submit" className="btn btn-outline-secondary" disabled={pwdLoading}>
                  {pwdLoading ? 'Actualizando...' : 'Actualizar contraseña'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

