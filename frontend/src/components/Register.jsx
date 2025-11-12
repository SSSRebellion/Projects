import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client'
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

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
      case 'email':
        if (!value.trim()) {
          errors.email = 'El email es obligatorio';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errors.email = 'Debe ser un email válido';
        } else {
          delete errors.email;
        }
        break;
      case 'password':
        if (!value) {
          errors.password = 'La contraseña es obligatoria';
        } else if (value.length < 8) {
          errors.password = 'La contraseña debe tener al menos 8 caracteres';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
          errors.password = 'Debe contener al menos una mayúscula, una minúscula y un número';
        } else {
          delete errors.password;
        }
        // Validar confirmación si ya hay valor
        if (formData.confirmPassword) {
          if (value !== formData.confirmPassword) {
            errors.confirmPassword = 'Las contraseñas no coinciden';
          } else {
            delete errors.confirmPassword;
          }
        }
        break;
      case 'confirmPassword':
        if (!value) {
          errors.confirmPassword = 'Debes confirmar la contraseña';
        } else if (value !== formData.password) {
          errors.confirmPassword = 'Las contraseñas no coinciden';
        } else {
          delete errors.confirmPassword;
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

  const validateForm = () => {
    const errors = {};
    
    if (!formData.nombre.trim()) {
      errors.nombre = 'El nombre es obligatorio';
    } else if (formData.nombre.trim().length < 2) {
      errors.nombre = 'El nombre debe tener al menos 2 caracteres';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'El email es obligatorio';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Debe ser un email válido';
    }
    
    if (!formData.password) {
      errors.password = 'La contraseña es obligatoria';
    } else if (formData.password.length < 8) {
      errors.password = 'La contraseña debe tener al menos 8 caracteres';
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Debes confirmar la contraseña';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      setError('Por favor, corrige los errores en el formulario');
      return;
    }

    setLoading(true);

    const { confirmPassword, ...dataToSend } = formData;
    const result = await register(dataToSend);
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8">
            <div className="card border-0 shadow-lg">
              <div className="card-header bg-primary text-center p-4">
                <h1 className="text-white m-0">Registro de Usuario</h1>
              </div>
              <div className="card-body rounded-bottom bg-white p-5">
                <form onSubmit={handleSubmit}>
                  {error && (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                  )}
                  
                  <div className="form-group">
                    <label htmlFor="nombre">Nombre *</label>
                    <input
                      type="text"
                      id="nombre"
                      name="nombre"
                      className={`form-control p-4 ${fieldErrors.nombre ? 'is-invalid' : formData.nombre ? 'is-valid' : ''}`}
                      placeholder="Tu nombre completo"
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
                  
                  <div className="form-group">
                    <label htmlFor="email">Email *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className={`form-control p-4 ${fieldErrors.email ? 'is-invalid' : formData.email && !fieldErrors.email ? 'is-valid' : ''}`}
                      placeholder="tu@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={(e) => validateField(e.target.name, e.target.value)}
                      required
                    />
                    {fieldErrors.email && (
                      <div className="invalid-feedback">{fieldErrors.email}</div>
                    )}
                    {!fieldErrors.email && formData.email && (
                      <div className="valid-feedback">✓ Email válido</div>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="password">Contraseña *</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      className={`form-control p-4 ${fieldErrors.password ? 'is-invalid' : formData.password && !fieldErrors.password ? 'is-valid' : ''}`}
                      placeholder="Mínimo 8 caracteres"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={(e) => validateField(e.target.name, e.target.value)}
                      required
                      minLength={8}
                    />
                    {fieldErrors.password && (
                      <div className="invalid-feedback">{fieldErrors.password}</div>
                    )}
                    {!fieldErrors.password && formData.password && (
                      <div className="valid-feedback">✓ Contraseña válida</div>
                    )}
                    <small className="form-text text-muted">
                      Mínimo 8 caracteres, con mayúscula, minúscula y número
                    </small>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirmar Contraseña *</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      className={`form-control p-4 ${fieldErrors.confirmPassword ? 'is-invalid' : formData.confirmPassword && !fieldErrors.confirmPassword ? 'is-valid' : ''}`}
                      placeholder="Confirma tu contraseña"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onBlur={(e) => validateField(e.target.name, e.target.value)}
                      required
                    />
                    {fieldErrors.confirmPassword && (
                      <div className="invalid-feedback">{fieldErrors.confirmPassword}</div>
                    )}
                    {!fieldErrors.confirmPassword && formData.confirmPassword && (
                      <div className="valid-feedback">✓ Las contraseñas coinciden</div>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="role">Tipo de Usuario</label>
                    <select
                      id="role"
                      name="role"
                      className="custom-select px-4"
                      style={{ height: '47px' }}
                      value={formData.role}
                      onChange={handleChange}
                    >
                      <option value="client">Cliente</option>
                      <option value="entrepreneur">Emprendedor</option>
                    </select>
                  </div>
                  
                  <div>
                    <button
                      type="submit"
                      className="btn btn-primary btn-block py-3"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                          Registrando...
                        </>
                      ) : (
                        'Registrarse'
                      )}
                    </button>
                  </div>
                </form>
                
                <div className="text-center mt-4">
                  <p className="mb-0">
                    ¿Ya tienes cuenta? <Link to="/login" className="text-primary">Inicia sesión aquí</Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

