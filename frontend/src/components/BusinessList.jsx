import { useState, useEffect } from 'react';
import { businessService, favoritesService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import FeaturedDestinations from './FeaturedDestinations';

const BusinessList = () => {
  const { isAuthenticated, user } = useAuth();
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    tipo: '',
    minRating: '',
    destacado: ''
  });
  const [favoriteIds, setFavoriteIds] = useState(new Set());

  // Banners del hero (usar imágenes disponibles en public/images)
  const heroImages = [
    '/images/Smoking.png',
    '/images/Tonight.jpg',
    '/images/Bandidaje.jpg'
  ];
  const [currentSlide, setCurrentSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || heroImages.length <= 1) return;
    const id = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(id);
  }, [paused, heroImages.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroImages.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length);
  const goToSlide = (i) => setCurrentSlide(i);

  useEffect(() => {
    loadBusinesses();
  }, [search, filters]);

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        if (isAuthenticated && user?.role === 'client') {
          const res = await favoritesService.listMine();
          const ids = new Set((res.data.favorites || []).map((f) => f.Business?.id || f.businessId).filter(Boolean));
          setFavoriteIds(ids);
        } else {
          setFavoriteIds(new Set());
        }
      } catch (e) {
        // Silencioso
        console.warn('No se pudieron cargar favoritos', e);
      }
    };

  const handleToggleFavorite = async (businessId) => {
    try {
      if (!isAuthenticated || user?.role !== 'client') return;
      if (favoriteIds.has(businessId)) {
        await favoritesService.remove(businessId);
        setFavoriteIds(prev => {
          const next = new Set(prev);
          next.delete(businessId);
          return next;
        });
        try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { delta: -1 } })); } catch {}
      } else {
        await favoritesService.add(businessId);
        setFavoriteIds(prev => new Set(prev).add(businessId));
        try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { delta: +1 } })); } catch {}
      }
    } catch (err) {
      console.error('Favorito toggle error', err);
    }
  };
    loadFavorites();
  }, [isAuthenticated, user]);

  const loadBusinesses = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        search: search || undefined
      };
      // Limpiar parámetros vacíos
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === undefined) {
          delete params[key];
        }
      });
      
      const response = await businessService.getAll(params);
      // Manejar tanto el formato nuevo (con pagination) como el antiguo
      const businessesData = response.data.businesses || response.data || [];
      setBusinesses(Array.isArray(businessesData) ? businessesData : []);
      setError('');
    } catch (err) {
      console.error('Error al cargar negocios:', err);
      // Si el backend no está disponible, mostrar mensaje amigable
      if (err.code === 'ERR_NETWORK' || err.message.includes('Network Error')) {
        setError('No se pudo conectar con el servidor. Asegúrate de que el backend esté ejecutándose.');
      } else {
        setError('Error al cargar negocios. Por favor, intenta de nuevo.');
      }
      setBusinesses([]);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];
    
    for (let i = 0; i < fullStars; i++) {
      stars.push('★');
    }
    if (hasHalfStar) {
      stars.push('☆');
    }
    for (let i = stars.length; i < 5; i++) {
      stars.push('☆');
    }
    
    return stars.join('');
  };

  return (
    <>
      {/* Hero Section con banners rotativos */}
      <div
        className="position-relative"
        style={{
          height: '70vh',
          minHeight: '500px',
          backgroundImage: `url(${heroImages[currentSlide]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          transition: 'background-image 0.6s ease-in-out'
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Overlay oscuro para mejorar contraste del texto */}
        <div
          className="position-absolute w-100 h-100"
          style={{
            top: 0,
            left: 0,
            background: 'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.15) 100%)'
          }}
        />
        {/* Contenido del Hero */}
        <div 
          className="container position-relative" 
          style={{ 
            zIndex: 2,
            backgroundColor: 'transparent',
            background: 'transparent'
          }}
        >
          <div className="row">
            <div 
              className="col-lg-8 col-md-10"
              style={{
                backgroundColor: 'transparent',
                background: 'transparent'
              }}
            >
              {/* Texto decorativo en script */}
              <div 
                className="mb-3"
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: '1.5rem',
                  color: '#ffffff',
                  fontWeight: '300',
                  letterSpacing: '3px',
                  fontStyle: 'italic',
                  textTransform: 'uppercase',
                  textShadow: '2px 2px 8px rgba(0,0,0,0.8)'
                }}
              >
                Explora Medallo Mi Papá
              </div>
              
              {/* Título principal */}
              <h1 
                className="text-white mb-4"
                style={{
                  fontSize: '3.5rem',
                  fontWeight: '700',
                  lineHeight: '1.2',
                  textShadow: '2px 2px 8px rgba(0,0,0,0.8)'
                }}
              >
                Descubre los mejores<br />
                lugares para parchar<br />
                en Medallo
              </h1>
            </div>
          </div>
        </div>

        {/* Controles del slider */}
        {heroImages.length > 1 && (
          <>
            <button
              aria-label="Anterior"
              onClick={prevSlide}
              className="btn btn-dark position-absolute"
              style={{ top: '50%', left: '20px', transform: 'translateY(-50%)', opacity: 0.7 }}
            >
              <i className="fa fa-chevron-left"></i>
            </button>
            <button
              aria-label="Siguiente"
              onClick={nextSlide}
              className="btn btn-dark position-absolute"
              style={{ top: '50%', right: '20px', transform: 'translateY(-50%)', opacity: 0.7 }}
            >
              <i className="fa fa-chevron-right"></i>
            </button>
            {/* Indicadores */}
            <div className="position-absolute d-flex" style={{ bottom: 20, left: 0, right: 0, justifyContent: 'center', gap: 8 }}>
              {heroImages.map((_, i) => (
                <button
                  key={i}
                  aria-label={`Ir al slide ${i + 1}`}
                  onClick={() => goToSlide(i)}
                  className="btn p-0"
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: i === currentSlide ? '#7AB730' : 'rgba(255,255,255,0.6)'
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Barra de Features */}
      <div 
        className="container-fluid py-4"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border-color)',
          borderBottom: '1px solid var(--border-color)'
        }}
      >
        <div className="container">
          <div className="row justify-content-center text-center align-items-center">
            {/* Actividad */}
            <div className="col-md-4 d-flex flex-column align-items-center text-center py-3">
              <div className="mb-3">
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    backgroundColor: '#000000',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <i 
                    className="fa fa-flag"
                    style={{
                      fontSize: '1.5rem',
                      color: '#ffffff'
                    }}
                  ></i>
                </div>
              </div>
              <h5 className="mb-2" style={{ color: 'var(--text-primary)' }}>Actividad</h5>
              <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
                Encuentra tu actividad más reciente
              </p>
            </div>

            {/* Puntos cercanos */}
            <div className="col-md-4 d-flex flex-column align-items-center text-center py-3">
              <div className="mb-3">
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    backgroundColor: '#000000',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <i 
                    className="fa fa-map-marker-alt"
                    style={{
                      fontSize: '1.5rem',
                      color: '#ffffff'
                    }}
                  ></i>
                </div>
              </div>
              <h5 className="mb-2" style={{ color: 'var(--text-primary)' }}>
                Puntos cercanos a tu ubicación
              </h5>
              <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
                Descubre dónde puede ser tu próxima aventura
              </p>
            </div>

            {/* Top Locales */}
            <div className="col-md-4 d-flex flex-column align-items-center text-center py-3">
              <div className="mb-3">
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    backgroundColor: '#000000',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <i 
                    className="fa fa-utensils"
                    style={{
                      fontSize: '1.5rem',
                      color: '#ffffff'
                    }}
                  ></i>
                </div>
              </div>
              <h5 className="mb-2" style={{ color: 'var(--text-primary)' }}>Top Locales</h5>
              <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
                Explora los lugares más votados por los usuarios
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sección de Destinos Destacados */}
      <FeaturedDestinations />
      
      {/* Sección de Lista de Negocios */}
      <div className="container-fluid py-5">
        <div className="container pt-5 pb-3">
          {/* Section Header */}
          <div className="text-center mb-3 pb-3">
            <h6 className="text-primary text-uppercase" style={{ letterSpacing: '5px' }}>Negocios</h6>
            <h1>Explora Negocios de Comida Rápida en Medellín</h1>
          </div>

        {/* Search and Filters */}
        <div className="row mb-4">
          <div className="col-md-12">
            <div className="bg-light shadow p-4 rounded">
              <div className="row">
                <div className="col-md-4 mb-3 mb-md-0">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Buscar negocios..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="col-md-3 mb-3 mb-md-0">
                  <select
                    className="custom-select"
                    value={filters.tipo}
                    onChange={(e) => setFilters({ ...filters, tipo: e.target.value })}
                  >
                    <option value="">Todos los tipos</option>
                    <option value="Restaurante">Restaurante</option>
                    <option value="Cafetería">Cafetería</option>
                    <option value="Heladería">Heladería</option>
                    <option value="Panadería">Panadería</option>
                  </select>
                </div>
                <div className="col-md-3 mb-3 mb-md-0">
                  <select
                    className="custom-select"
                    value={filters.minRating}
                    onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
                  >
                    <option value="">Todas las calificaciones</option>
                    <option value="4">4+ estrellas</option>
                    <option value="3">3+ estrellas</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <div className="form-check mt-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="destacados"
                      checked={filters.destacado === 'true'}
                      onChange={(e) => setFilters({ ...filters, destacado: e.target.checked ? 'true' : '' })}
                    />
                    <label className="form-check-label" htmlFor="destacados">
                      Destacados
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
            <p className="lead">No se encontraron negocios</p>
          </div>
        )}

        {!loading && businesses.length > 0 && (
          <div className="row">
            {businesses.map((business) => (
              <div key={business.id} className="col-lg-4 col-md-6 mb-4">
                <div 
                  className="text-decoration-none" 
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    window.location.href = `/business-detail.html?id=${business.id}`;
                  }}
                >
                  <div className="package-item bg-white mb-2">
                    {isAuthenticated && user?.role === 'client' && (
                      <button
                        aria-label={favoriteIds.has(business.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                        className="btn btn-light position-absolute"
                        style={{ right: 10, top: 10, zIndex: 2, borderRadius: '50%', width: 36, height: 36, padding: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }}
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            if (favoriteIds.has(business.id)) {
                              await favoritesService.remove(business.id);
                              setFavoriteIds(prev => {
                                const next = new Set(prev);
                                next.delete(business.id);
                                return next;
                              });
                              try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { delta: -1 } })); } catch {}
                            } else {
                              await favoritesService.add(business.id);
                              setFavoriteIds(prev => new Set(prev).add(business.id));
                              try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { delta: +1 } })); } catch {}
                            }
                          } catch (err) {
                            console.error('Favorito toggle error', err);
                          }
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        <i className={`fa ${favoriteIds.has(business.id) ? 'fa-heart' : 'fa-heart-o'}`} style={{ color: favoriteIds.has(business.id) ? '#dc3545' : '#555' }}></i>
                      </button>
                    )}
                    {business.imagen ? (
                      <img 
                        className="img-fluid" 
                        src={business.imagen} 
                        alt={business.nombre} 
                        style={{ height: '200px', width: '100%', objectFit: 'cover' }}
                        onError={(e) => {
                          // Si la imagen falla, mostrar placeholder
                          e.target.style.display = 'none';
                          const placeholder = e.target.parentElement.querySelector('.image-placeholder');
                          if (placeholder) placeholder.style.display = 'flex';
                        }}
                        loading="lazy"
                      />
                    ) : null}
                    <div 
                      className="bg-light d-flex align-items-center justify-content-center image-placeholder" 
                      style={{ 
                        height: '200px',
                        display: business.imagen ? 'none' : 'flex'
                      }}
                    >
                      <i className="fa fa-store fa-3x text-primary"></i>
                    </div>
                    <div className="p-4">
                      {business.destacado && (
                        <small className="text-warning mb-2 d-block">
                          <i className="fa fa-star mr-1"></i>Destacado
                        </small>
                      )}
                      <div className="d-flex justify-content-between mb-3">
                        <small className="m-0">
                          <i className="fa fa-map-marker-alt text-primary mr-2"></i>
                          {business.address ? business.address.split(',')[0] : 'Medellín'}
                        </small>
                        <small className="m-0">
                          <i className="fa fa-utensils text-primary mr-2"></i>{business.tipo}
                        </small>
                      </div>
                      <h5 className="mb-3 text-dark">{business.nombre}</h5>
                      <div className="border-top mt-4 pt-4">
                        <div className="d-flex justify-content-between">
                          <h6 className="m-0">
                            {business.promedio_rating > 0 ? (
                              <>
                                <i className="fa fa-star text-primary mr-2"></i>
                                {business.promedio_rating.toFixed(1)} <small>({business.total_reviews || 0})</small>
                              </>
                            ) : (
                              <small className="text-muted">Sin calificaciones</small>
                            )}
                          </h6>
                          {business.address && (
                            <small className="text-muted">
                              <i className="fa fa-location-arrow"></i>
                            </small>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default BusinessList;

