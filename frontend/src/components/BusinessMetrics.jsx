import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { metricsService, businessService } from '../services/api';

const BusinessMetrics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [metrics, setMetrics] = useState(null);
  const [impact, setImpact] = useState(null);
  const [business, setBusiness] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadData();
  }, [id, isAuthenticated, navigate]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Cargar información del negocio
      const businessResponse = await businessService.getById(id);
      const businessData = businessResponse.data.business;
      setBusiness(businessData);

      // Verificar que el usuario es dueño del negocio
      if (businessData.userId !== user?.id && user?.role !== 'admin') {
        navigate('/');
        return;
      }

      // Cargar métricas
      const metricsResponse = await metricsService.getBusinessMetrics(id);
      setMetrics(metricsResponse.data);

      // Cargar análisis de impacto
      try {
        const impactResponse = await metricsService.getBusinessImpact(id);
        setImpact(impactResponse.data);
      } catch (err) {
        console.warn('No se pudieron cargar datos de impacto:', err);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar las métricas');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderRatingDistribution = () => {
    if (!metrics?.ratingDistribution) return null;

    const distribution = metrics.ratingDistribution;
    const maxCount = Math.max(...Object.values(distribution));

    return (
      <div className="mb-4">
        <h5>Distribución de Calificaciones</h5>
        {[5, 4, 3, 2, 1].map((rating) => {
          const count = distribution[rating] || 0;
          const percentage = metrics.totalReviews > 0 ? (count / metrics.totalReviews) * 100 : 0;
          const barWidth = maxCount > 0 ? (count / maxCount) * 100 : 0;

          return (
            <div key={rating} className="mb-2">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span>
                  {rating} {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                </span>
                <span className="text-muted">
                  {count} ({percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="progress" style={{ height: '20px' }}>
                <div
                  className="progress-bar bg-warning"
                  role="progressbar"
                  style={{ width: `${barWidth}%` }}
                  aria-valuenow={count}
                  aria-valuemin="0"
                  aria-valuemax={maxCount}
                >
                  {count}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="container-fluid py-5">
        <div className="container text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="sr-only">Cargando...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid py-5">
        <div className="container">
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
          <Link to="/my-businesses" className="btn btn-primary">
            Volver a Mis Negocios
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="mb-4">
          <Link to="/my-businesses" className="btn btn-outline-secondary mb-3">
            ← Volver a Mis Negocios
          </Link>
          <h2>Métricas de {business?.nombre}</h2>
        </div>

        {metrics && (
          <div className="row">
            {/* Métricas Principales */}
            <div className="col-md-12 mb-4">
              <div className="bg-white shadow rounded p-4">
                <h4 className="mb-4">Resumen General</h4>
                <div className="row">
                  <div className="col-md-3 mb-3">
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary mb-0">{metrics.totalReviews || 0}</h3>
                      <p className="mb-0 text-muted">Total de Reseñas</p>
                    </div>
                  </div>
                  <div className="col-md-3 mb-3">
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary mb-0">
                        {metrics.averageRating ? metrics.averageRating.toFixed(1) : '0.0'}
                      </h3>
                      <p className="mb-0 text-muted">Calificación Promedio</p>
                      <div className="mt-2">
                        {'★'.repeat(Math.round(metrics.averageRating || 0))}
                        {'☆'.repeat(5 - Math.round(metrics.averageRating || 0))}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-3 mb-3">
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary mb-0">
                        {metrics.positiveReviews || 0}
                      </h3>
                      <p className="mb-0 text-muted">Reseñas Positivas (4-5★)</p>
                    </div>
                  </div>
                  <div className="col-md-3 mb-3">
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary mb-0">
                        {metrics.negativeReviews || 0}
                      </h3>
                      <p className="mb-0 text-muted">Reseñas Negativas (1-2★)</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Distribución de Calificaciones */}
            <div className="col-md-6 mb-4">
              <div className="bg-white shadow rounded p-4">
                {renderRatingDistribution()}
              </div>
            </div>

            {/* Tendencias */}
            {metrics.trends && (
              <div className="col-md-6 mb-4">
                <div className="bg-white shadow rounded p-4">
                  <h5>Tendencias</h5>
                  {metrics.trends.length > 0 ? (
                    <div>
                      <p className="text-muted">
                        Últimas {metrics.trends.length} calificaciones:
                      </p>
                      <div className="list-group">
                        {metrics.trends.slice(0, 5).map((trend, index) => (
                          <div key={index} className="list-group-item">
                            <div className="d-flex justify-content-between">
                              <span>
                                {'★'.repeat(trend.rating)}{'☆'.repeat(5 - trend.rating)}
                              </span>
                              <small className="text-muted">
                                {new Date(trend.date).toLocaleDateString()}
                              </small>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted">No hay datos de tendencias disponibles</p>
                  )}
                </div>
              </div>
            )}

            {/* Análisis de Impacto */}
            {impact && (
              <div className="col-md-12 mb-4">
                <div className="bg-white shadow rounded p-4">
                  <h4>Análisis de Impacto y Visibilidad</h4>
                  <div className="row mt-3">
                    {impact.ranking && (
                      <div className="col-md-4 mb-3">
                        <div className="text-center p-3 bg-light rounded">
                          <h3 className="text-info mb-0">#{impact.ranking}</h3>
                          <p className="mb-0 text-muted">Ranking de Popularidad</p>
                        </div>
                      </div>
                    )}
                    {impact.views && (
                      <div className="col-md-4 mb-3">
                        <div className="text-center p-3 bg-light rounded">
                          <h3 className="text-info mb-0">{impact.views}</h3>
                          <p className="mb-0 text-muted">Visualizaciones</p>
                        </div>
                      </div>
                    )}
                    {impact.clicks && (
                      <div className="col-md-4 mb-3">
                        <div className="text-center p-3 bg-light rounded">
                          <h3 className="text-info mb-0">{impact.clicks}</h3>
                          <p className="mb-0 text-muted">Clics en Perfil</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {!metrics && (
          <div className="text-center py-5">
            <p className="lead">No hay métricas disponibles aún</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessMetrics;

