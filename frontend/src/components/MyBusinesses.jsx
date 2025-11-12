import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { businessService } from '../services/api';

const MyBusinesses = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'entrepreneur' && user?.role !== 'admin')) {
      navigate('/');
      return;
    }
    loadBusinesses();
  }, [user, isAuthenticated, navigate]);

  const loadBusinesses = async () => {
    try {
      setLoading(true);
      const response = await businessService.getAll({});
      // Filtrar solo los negocios del usuario actual
      const allBusinesses = response.data.businesses || response.data || [];
      const myBusinesses = allBusinesses.filter(
        business => business.userId === user?.id || user?.role === 'admin'
      );
      setBusinesses(myBusinesses);
      setError('');
    } catch (err) {
      console.error('Error al cargar negocios:', err);
      setError('Error al cargar tus negocios');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este negocio?')) {
      return;
    }

    try {
      await businessService.delete(id);
      loadBusinesses();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar el negocio');
    }
  };

  if (!isAuthenticated || (user?.role !== 'entrepreneur' && user?.role !== 'admin')) {
    return null;
  }

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Mis Negocios</h2>
          <Link to="/businesses/new" className="btn btn-primary">
            <i className="fa fa-plus mr-2"></i>Nuevo Negocio
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="sr-only">Cargando...</span>
            </div>
          </div>
        )}

        {!loading && businesses.length === 0 && (
          <div className="text-center py-5">
            <i className="fa fa-store fa-4x text-muted mb-3"></i>
            <p className="lead">Aún no tienes negocios registrados</p>
            <Link to="/businesses/new" className="btn btn-primary">
              Crear mi primer negocio
            </Link>
          </div>
        )}

        {!loading && businesses.length > 0 && (
          <div className="row">
            {businesses.map((business) => (
              <div key={business.id} className="col-lg-4 col-md-6 mb-4">
                <div className="package-item bg-white mb-2 h-100">
                  {business.imagen ? (
                    <img
                      className="img-fluid"
                      src={business.imagen}
                      alt={business.nombre}
                      style={{ height: '200px', width: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      className="bg-light d-flex align-items-center justify-content-center"
                      style={{ height: '200px' }}
                    >
                      <i className="fa fa-store fa-3x text-primary"></i>
                    </div>
                  )}
                  <div className="p-4">
                    {business.destacado && (
                      <small className="text-warning mb-2 d-block">
                        <i className="fa fa-star mr-1"></i>Destacado
                      </small>
                    )}
                    <h5 className="mb-3">{business.nombre}</h5>
                    <p className="text-muted mb-3">{business.tipo}</p>
                    <div className="mb-3">
                      {business.promedio_rating > 0 ? (
                        <span>
                          <i className="fa fa-star text-primary mr-1"></i>
                          {business.promedio_rating.toFixed(1)} / 5.0
                        </span>
                      ) : (
                        <span className="text-muted">Sin calificaciones</span>
                      )}
                    </div>
                    <div className="d-flex gap-2">
                      <Link
                        to={`/businesses/${business.id}`}
                        className="btn btn-sm btn-outline-primary flex-fill"
                      >
                        Ver
                      </Link>
                      <Link
                        to={`/businesses/${business.id}/edit`}
                        className="btn btn-sm btn-outline-secondary flex-fill"
                      >
                        Editar
                      </Link>
                      <Link
                        to={`/businesses/${business.id}/metrics`}
                        className="btn btn-sm btn-outline-info flex-fill"
                      >
                        Métricas
                      </Link>
                      <button
                        onClick={() => handleDelete(business.id)}
                        className="btn btn-sm btn-outline-danger"
                      >
                        <i className="fa fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBusinesses;

