import { useState, useEffect } from 'react';
import { businessService } from '../services/api';

const FeaturedDestinations = () => {
  const [featuredBusinesses, setFeaturedBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedBusinesses();
  }, []);

  const loadFeaturedBusinesses = async () => {
    try {
      setLoading(true);
      
      // Primero intentar obtener negocios destacados
      let businessesData = [];
      try {
        const response = await businessService.getAll({ 
          destacado: 'true', 
          limit: 6 
        });
        businessesData = response.data.businesses || response.data || [];
        console.log('Negocios destacados cargados:', businessesData.map(b => ({ id: b.id, nombre: b.nombre, imagen: b.imagen })));
      } catch (err) {
        console.warn('No se pudieron cargar negocios destacados, intentando todos:', err);
      }
      
      // Si no hay suficientes destacados, obtener los mejor calificados o todos
      if (businessesData.length < 6) {
        try {
          const allResponse = await businessService.getAll({ 
            limit: 6,
            ...(businessesData.length === 0 ? {} : { minRating: '3' })
          });
          const allBusinesses = allResponse.data.businesses || allResponse.data || [];
          
          // Combinar destacados con otros negocios, evitando duplicados
          const combined = [...businessesData];
          const ids = new Set(businessesData.map(b => b.id));
          allBusinesses.forEach(b => {
            if (!ids.has(b.id) && combined.length < 6) {
              combined.push(b);
              ids.add(b.id);
            }
          });
          setFeaturedBusinesses(combined.slice(0, 6));
        } catch (err) {
          console.error('Error al cargar negocios adicionales:', err);
          // Si al menos tenemos algunos destacados, mostrarlos
          setFeaturedBusinesses(businessesData.slice(0, 6));
        }
      } else {
        setFeaturedBusinesses(businessesData.slice(0, 6));
      }
    } catch (err) {
      console.error('Error general al cargar negocios destacados:', err);
      setFeaturedBusinesses([]);
    } finally {
      setLoading(false);
    }
  };

  // Función para obtener imagen por defecto basada en el tipo de negocio
  const getDefaultImage = (tipo) => {
    const imageMap = {
      'Restaurante': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
      'Cafetería': 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800',
      'Heladería': 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800',
      'Panadería': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800',
      'Comida Rápida': 'https://images.unsplash.com/photo-1562967914-608f82629710?w=800',
    };
    return imageMap[tipo] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800';
  };

  // Función para manejar errores de carga de imágenes
  const handleImageError = (e, business) => {
    // Si la imagen falla, usar la imagen por defecto
    e.target.src = getDefaultImage(business.tipo);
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

  if (featuredBusinesses.length === 0) {
    return null;
  }

  return (
    <div className="container-fluid py-5">
      <div className="container pt-5 pb-3">
        <div className="text-center mb-3 pb-3">
          <h6 className="text-primary text-uppercase" style={{ letterSpacing: '5px' }}>Destinos</h6>
          <h1>Explora Los Negocios Más Destacados</h1>
        </div>
        <div className="row">
          {featuredBusinesses.map((business) => {
            console.log('Renderizando negocio destacado:', business.id, business.nombre);
            return (
            <div key={business.id} className="col-lg-4 col-md-6 mb-4">
              <div 
                className="text-decoration-none cursor-pointer" 
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  console.log('Click en negocio destacado:', business.id, business.nombre);
                  // Usar window.location para forzar recarga completa y evitar React Router
                  window.location.href = `/business-detail.html?id=${business.id}`;
                }}
              >
                <div className="destination-item position-relative overflow-hidden mb-2">
                  <img 
                    className="img-fluid" 
                    src={business.imagen || getDefaultImage(business.tipo)} 
                    alt={business.nombre}
                    style={{ height: '300px', width: '100%', objectFit: 'cover', backgroundColor: '#f0f0f0' }}
                    onError={(e) => {
                      console.error('❌ Error cargando imagen:', business.imagen, 'para negocio:', business.nombre);
                      console.error('Intentando cargar desde:', window.location.origin + business.imagen);
                      handleImageError(e, business);
                    }}
                    onLoad={() => console.log('✅ Imagen cargada exitosamente:', business.imagen || 'imagen por defecto')}
                    loading="lazy"
                  />
                  <div className="destination-overlay text-white text-decoration-none">
                    <h5 className="text-white mb-2">{business.nombre}</h5>
                    <span>
                      {business.tipo} · {business.promedio_rating > 0 ? `${business.promedio_rating.toFixed(1)} ⭐` : 'Nuevo'}
                    </span>
                    {business.address && (
                      <small className="d-block mt-2">
                        <i className="fa fa-map-marker-alt mr-1"></i>
                        {business.address.split(',')[0]}
                      </small>
                    )}
                  </div>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FeaturedDestinations;

