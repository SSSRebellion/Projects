import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { businessService, reviewService, uploadService, favoritesService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const BusinessDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [business, setBusiness] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comentario: '' });
  const [editingReview, setEditingReview] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favBusy, setFavBusy] = useState(false);

  useEffect(() => {
    loadBusiness();
  }, [id]);

  useEffect(() => {
    if (business) {
      loadReviews();
    }
  }, [business, id]);

  // Cargar estado de favorito para el negocio actual
  useEffect(() => {
    const loadFavoriteState = async () => {
      try {
        if (!isAuthenticated || user?.role !== 'client' || !id) {
          setIsFavorite(false);
          return;
        }
        const res = await favoritesService.listMine();
        const favIds = new Set((res.data.favorites || []).map(f => f.Business?.id || f.businessId).filter(Boolean));
        setIsFavorite(favIds.has(parseInt(id, 10)));
      } catch (e) {
        // silencioso
      }
    };
    loadFavoriteState();
  }, [id, isAuthenticated, user]);

  const loadBusiness = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Cargando negocio con ID:', id);
      const response = await businessService.getById(id);
      console.log('Respuesta del servidor:', response.data);
      if (response.data && response.data.business) {
        setBusiness(response.data.business);
        setError(''); // Limpiar cualquier error previo
      } else {
        console.error('Negocio no encontrado en la respuesta:', response.data);
        setError('Negocio no encontrado');
      }
    } catch (err) {
      console.error('Error al cargar el negocio:', err);
      console.error('URL solicitada:', err.config?.url);
      console.error('Status:', err.response?.status);
      console.error('Datos del error:', err.response?.data);
      if (err.response?.status === 404) {
        setError(`Negocio con ID ${id} no encontrado. Verifica que el negocio exista en la base de datos.`);
      } else if (err.code === 'ERR_NETWORK' || err.message.includes('Network Error')) {
        setError('Error de conexión. Verifica que el backend esté ejecutándose en http://localhost:3000');
      } else {
        setError(err.response?.data?.error || 'Error al cargar el negocio');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const response = await reviewService.getByBusiness(id);
      setReviews(response.data.reviews || []);
    } catch (err) {
      console.error('Error al cargar reseñas:', err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReview) {
        // Actualizar reseña existente
        await reviewService.update(editingReview.id, reviewForm);
        setEditingReview(null);
      } else {
        // Crear nueva reseña
        const res = await reviewService.create(id, reviewForm);
        const created = res?.data?.review || res?.data;
        if (created) {
          setReviews((prev) => [created, ...prev]);
        }
      }
      setShowReviewForm(false);
      setReviewForm({ rating: 5, comentario: '' });
      // Refrescar para asegurar consistencia y promedio actualizado
      loadReviews();
      loadBusiness(); // Recargar para actualizar promedio
    } catch (err) {
      setError(err.response?.data?.error || `Error al ${editingReview ? 'actualizar' : 'crear'} reseña`);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({ rating: review.rating, comentario: review.comentario || '' });
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta reseña?')) {
      return;
    }

    try {
      await reviewService.delete(reviewId);
      loadReviews();
      loadBusiness(); // Recargar para actualizar promedio
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar reseña');
    }
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
    setShowReviewForm(false);
    setReviewForm({ rating: 5, comentario: '' });
  };

  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const toggleFavorite = async () => {
    if (!isAuthenticated || user?.role !== 'client' || !business?.id || favBusy) return;
    try {
      setFavBusy(true);
      if (isFavorite) {
        await favoritesService.remove(business.id);
        setIsFavorite(false);
        try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { delta: -1 } })); } catch {}
      } else {
        await favoritesService.add(business.id);
        setIsFavorite(true);
        try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { delta: +1 } })); } catch {}
      }
    } catch (e) {
      // opcional: setError('No se pudo actualizar favoritos')
    } finally {
      setFavBusy(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Cargando...</div>;
  }

  if (!business) {
    return <div style={{ padding: '20px' }}>Negocio no encontrado</div>;
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <Link to="/" style={{ marginBottom: '20px', display: 'inline-block' }}>← Volver</Link>
      
      {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

      <div style={{ marginBottom: '30px' }}>
        {business.imagen && (
          <img
            src={business.imagen}
            alt={business.nombre}
            style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: '8px', marginBottom: '20px' }}
          />
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <h1 style={{ margin: 0 }}>{business.nombre}</h1>
          {isAuthenticated && user?.role === 'client' && (
            <button
              onClick={toggleFavorite}
              title={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              style={{
                border: 'none',
                background: '#ffffff',
                color: isFavorite ? '#dc3545' : '#555',
                borderRadius: 20,
                padding: '8px 12px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                cursor: favBusy ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8
              }}
              disabled={favBusy}
            >
              <i className={`fa ${isFavorite ? 'fa-heart' : 'fa-heart-o'}`}></i>
              <span style={{ fontWeight: 600 }}>{isFavorite ? 'En favoritos' : 'Agregar a favoritos'}</span>
            </button>
          )}
        </div>
        {business.destacado && (
          <div style={{ color: '#ff9800', fontWeight: 'bold', marginBottom: '10px' }}>⭐ Negocio Destacado</div>
        )}
        <p style={{ color: '#666', fontSize: '18px', marginBottom: '10px' }}>{business.tipo}</p>
        {business.promedio_rating > 0 && (
          <div style={{ marginBottom: '15px' }}>
            <span style={{ color: '#ff9800', fontSize: '24px' }}>
              {renderStars(Math.round(business.promedio_rating))}
            </span>
            <span style={{ marginLeft: '10px', fontSize: '18px', fontWeight: 'bold' }}>
              {business.promedio_rating.toFixed(1)} / 5.0
            </span>
            <span style={{ marginLeft: '10px', color: '#666' }}>
              ({reviews.length} {reviews.length === 1 ? 'reseña' : 'reseñas'})
            </span>
          </div>
        )}
        {business.descripcion && (
          <p style={{ marginBottom: '15px', lineHeight: '1.6' }}>{business.descripcion}</p>
        )}
        {business.address && (
          <p style={{ marginBottom: '10px' }}>📍 {business.address}</p>
        )}
        {business.horario && (
          <p style={{ marginBottom: '10px' }}>🕐 {business.horario}</p>
        )}
      </div>

      <div style={{ borderTop: '1px solid #ddd', paddingTop: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Reseñas</h2>
          {isAuthenticated && !editingReview && (
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              style={{
                padding: '10px 20px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {showReviewForm ? 'Cancelar' : 'Escribir Reseña'}
            </button>
          )}
        </div>

        {showReviewForm && (
          <form onSubmit={handleReviewSubmit} style={{ marginBottom: '30px', padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
            <h3>{editingReview ? 'Editar Reseña' : 'Escribir Reseña'}</h3>
            <div style={{ marginBottom: '15px' }}>
              <label>Calificación: </label>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}
                style={{ padding: '5px', marginLeft: '10px' }}
              >
                <option value={5}>5 estrellas</option>
                <option value={4}>4 estrellas</option>
                <option value={3}>3 estrellas</option>
                <option value={2}>2 estrellas</option>
                <option value={1}>1 estrella</option>
              </select>
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label>Comentario (opcional):</label>
              <textarea
                value={reviewForm.comentario}
                onChange={(e) => setReviewForm({ ...reviewForm, comentario: e.target.value })}
                rows="4"
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                {editingReview ? 'Actualizar Reseña' : 'Publicar Reseña'}
              </button>
              {editingReview && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <p>No hay reseñas aún. ¡Sé el primero en calificar!</p>
        ) : (
          <div>
            {reviews.map((review) => {
              const isOwner = isAuthenticated && (review.userId === user?.id || user?.role === 'admin');
              return (
                <div
                  key={review.id}
                  style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    padding: '15px',
                    marginBottom: '15px',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {review.User?.avatar ? (
                        <img
                          src={uploadService.getImageUrl(review.User.avatar)}
                          alt={review.User?.nombre || 'Usuario'}
                          style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', marginRight: 10 }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            backgroundColor: '#e9ecef',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#6c757d',
                            marginRight: 10
                          }}
                        >
                          <i className="fa fa-user"></i>
                        </div>
                      )}
                      <div>
                        <strong>{review.User?.nombre || 'Usuario'}</strong>
                        <span style={{ marginLeft: '10px', color: '#ff9800' }}>
                          {renderStars(review.rating)}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: '#666', fontSize: '14px' }}>
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                      {isOwner && (
                        <div style={{ display: 'flex', gap: '5px' }}>
                          <button
                            onClick={() => handleEditReview(review)}
                            style={{
                              padding: '5px 10px',
                              backgroundColor: '#007bff',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                            title="Editar reseña"
                          >
                            <i className="fa fa-edit"></i>
                          </button>
                          <button
                            onClick={() => handleDeleteReview(review.id)}
                            style={{
                              padding: '5px 10px',
                              backgroundColor: '#dc3545',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                            title="Eliminar reseña"
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  {review.comentario && (
                    <p style={{ margin: 0, lineHeight: '1.6' }}>{review.comentario}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessDetail;

