import { useEffect, useState } from 'react';
import { favoritesService } from '../services/api';

const Favorites = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const res = await favoritesService.listMine();
      const favs = res.data.favorites || [];
      // Map to business objects (controller includes Business)
      const mapped = favs
        .map((f) => f.Business || null)
        .filter(Boolean);
      setItems(mapped);
      setError('');
    } catch (e) {
      console.error('Error al cargar favoritos', e);
      setError('No se pudieron cargar tus favoritos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const removeFav = async (businessId) => {
    try {
      await favoritesService.remove(businessId);
      setItems((prev) => prev.filter((b) => b.id !== businessId));
    } catch (e) {
      console.error('No se pudo eliminar de favoritos', e);
      alert('No se pudo eliminar de favoritos');
    }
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

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="text-center mb-4">
          <h6 className="text-primary text-uppercase" style={{ letterSpacing: '5px' }}>Favoritos</h6>
          <h1>Mis Negocios Favoritos</h1>
        </div>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {items.length === 0 ? (
          <div className="text-center py-5">
            <p className="lead">Aún no tienes favoritos.</p>
          </div>
        ) : (
          <div className="row">
            {items.map((b) => (
              <div key={b.id} className="col-lg-4 col-md-6 mb-4">
                <div className="package-item bg-white mb-2" style={{ cursor: 'pointer' }}
                  onClick={() => { window.location.href = `/business-detail.html?id=${b.id}`; }}>
                  {b.imagen ? (
                    <img className="img-fluid" src={b.imagen} alt={b.nombre}
                         style={{ height: '200px', width: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div className="bg-light d-flex align-items-center justify-content-center" style={{ height: 200 }}>
                      <i className="fa fa-store fa-3x text-primary"></i>
                    </div>
                  )}
                  <div className="p-4">
                    <div className="d-flex justify-content-between mb-2">
                      <small className="m-0">
                        <i className="fa fa-map-marker-alt text-primary mr-2"></i>
                        {b.address ? b.address.split(',')[0] : 'Medellín'}
                      </small>
                      <small className="m-0">
                        <i className="fa fa-utensils text-primary mr-2"></i>{b.tipo}
                      </small>
                    </div>
                    <h5 className="mb-3 text-dark">{b.nombre}</h5>
                    <div className="d-flex justify-content-between mt-3">
                      <button className="btn btn-outline-danger btn-sm" onClick={(e) => { e.stopPropagation(); removeFav(b.id); }}>
                        <i className="fa fa-heart"></i> Quitar
                      </button>
                      <button className="btn btn-outline-primary btn-sm" onClick={(e) => { e.stopPropagation(); window.open(`https://www.google.com/maps?q=${b.lat || ''},${b.lng || ''}`,'_blank'); }}>
                        <i className="fa fa-map"></i> Mapa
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

export default Favorites;
