import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationService, favoritesService } from '../services/api';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadUnreadNotifications();
      // Actualizar cada 30 segundos
      const interval = setInterval(loadUnreadNotifications, 30000);
      return () => clearInterval(interval);
    } else {
      setUnreadCount(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let intervalId;
    const loadFavs = async () => {
      try {
        if (isAuthenticated && user?.role === 'client') {
          const res = await favoritesService.listMine();
          const favs = res.data.favorites || [];
          setFavoriteCount(favs.length);
        } else {
          setFavoriteCount(0);
        }
      } catch (e) {
        // silencio
      }
    };
    loadFavs();
    if (isAuthenticated && user?.role === 'client') {
      intervalId = setInterval(loadFavs, 60000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isAuthenticated, user]);

  useEffect(() => {
    const handler = (e) => {
      const delta = Number(e.detail?.delta || 0);
      if (!Number.isNaN(delta)) {
        setFavoriteCount((c) => Math.max(0, (c || 0) + delta));
      }
    };
    window.addEventListener('favorites:changed', handler);
    return () => window.removeEventListener('favorites:changed', handler);
  }, []);

  const loadUnreadNotifications = async () => {
    try {
      const response = await notificationService.getAll();
      const notifications = response.data.notifications || response.data || [];
      const unread = notifications.filter(n => !n.leida).length;
      setUnreadCount(unread);
    } catch (err) {
      // Silenciar errores de red
      console.error('Error al cargar notificaciones:', err);
    }
  };

  return (
    <>
      {/* Topbar Start */}
      <div className="container-fluid bg-light pt-3 d-none d-lg-block">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 text-center text-lg-left mb-2 mb-lg-0">
              <div className="d-inline-flex align-items-center">
                <p className="mb-0"><i className="fa fa-envelope mr-2"></i>info@queparche.com</p>
                <p className="text-body px-3 mb-0">|</p>
                <p className="mb-0"><i className="fa fa-phone-alt mr-2"></i>+57 300 123 4567</p>
              </div>
            </div>
            <div className="col-lg-6 text-center text-lg-right">
              <div className="d-inline-flex align-items-center">
                <a className="text-primary px-3" href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a className="text-primary px-3" href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-twitter"></i>
                </a>
                <a className="text-primary px-3" href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-linkedin-in"></i>
                </a>
                <a className="text-primary px-3" href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                  <i className="fab fa-instagram"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Topbar End */}

      {/* Navbar Start */}
      <div className="container-fluid position-relative nav-bar p-0">
        <div className="container-xl position-relative p-0 px-lg-3" style={{ zIndex: 9 }}>
          <nav className="navbar navbar-expand-lg bg-light navbar-light shadow-lg py-3 py-lg-3 pl-3 pl-lg-5">
            <Link to="/" className="navbar-brand">
              <h1 className="m-0 text-primary">
                <span className="text-dark">QUE</span>PARCHE
              </h1>
            </Link>
            <button 
              type="button" 
              className="navbar-toggler" 
              data-toggle="collapse" 
              data-target="#navbarCollapse"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className="collapse navbar-collapse justify-content-center px-3" id="navbarCollapse">
              <div className="navbar-nav mx-auto py-0">
                <Link to="/" className="nav-item nav-link active">
                  Inicio
                </Link>
                <Link to="/" className="nav-item nav-link">
                  Negocios
                </Link>
                <Link to="/map" className="nav-item nav-link">
                  Mapa
                </Link>
                <Link to="/contact" className="nav-item nav-link">
                  Contáctanos
                </Link>
                {isAuthenticated && user?.role === 'entrepreneur' && (
                  <Link to="/my-businesses" className="nav-item nav-link">
                    Mis Negocios
                  </Link>
                )}
                {isAuthenticated && user?.role === 'client' && (
                  <Link to="/favorites" className="nav-item nav-link position-relative">
                    Mis Favoritos
                    {favoriteCount > 0 && (
                      <span 
                        className="badge badge-danger" 
                        style={{
                          position: 'absolute',
                          top: '0',
                          right: '-6px',
                          fontSize: '10px',
                          padding: '2px 5px',
                          borderRadius: '10px'
                        }}
                      >
                        {favoriteCount > 9 ? '9+' : favoriteCount}
                      </span>
                    )}
                  </Link>
                )}
                {isAuthenticated && (
                  <Link to="/notifications" className="nav-item nav-link position-relative">
                    <i className="fa fa-bell"></i>
                    {unreadCount > 0 && (
                      <span 
                        className="badge badge-danger" 
                        style={{
                          position: 'absolute',
                          top: '0',
                          right: '0',
                          fontSize: '10px',
                          padding: '2px 5px',
                          borderRadius: '10px'
                        }}
                      >
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Link>
                )}
                {isAuthenticated ? (
                  <>
                    <div className="nav-item dropdown">
                      <a 
                        href="#" 
                        className="nav-link dropdown-toggle" 
                        data-toggle="dropdown"
                        role="button"
                        aria-haspopup="true"
                        aria-expanded="false"
                      >
                        <span className="d-inline-flex align-items-center">
                          {user?.avatar ? (
                            <img
                              src={user.avatar}
                              alt="Avatar"
                              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', marginRight: 8 }}
                            />
                          ) : (
                            <i className="fa fa-user-circle mr-2" aria-hidden="true" style={{ fontSize: 36, marginRight: 8 }}></i>
                          )}
                          <span>{user?.nombre || user?.email || 'Usuario'}</span>
                        </span>
                      </a>
                      <div className="dropdown-menu border-0 rounded-0 m-0">
                        <Link to="/profile" className="dropdown-item">
                          <i className="fa fa-user mr-2"></i>Mi Perfil
                        </Link>
                        <Link to="/notifications" className="dropdown-item">
                          <i className="fa fa-bell mr-2"></i>Notificaciones
                          {unreadCount > 0 && (
                            <span className="badge badge-primary ml-2">{unreadCount}</span>
                          )}
                        </Link>
                        {user?.role === 'admin' && (
                          <Link to="/admin" className="dropdown-item">
                            <i className="fa fa-cog mr-2"></i>Panel Admin
                          </Link>
                        )}
                        {user?.role === 'client' && (
                          <Link to="/favorites" className="dropdown-item d-flex align-items-center justify-content-between">
                            <span><i className="fa fa-heart mr-2"></i>Mis Favoritos</span>
                            {favoriteCount > 0 && (
                              <span className="badge badge-primary ml-2">{favoriteCount}</span>
                            )}
                          </Link>
                        )}
                        <div className="dropdown-divider"></div>
                        <button 
                          className="dropdown-item" 
                          onClick={handleLogout}
                          style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
                        >
                          <i className="fa fa-sign-out-alt mr-2"></i>Cerrar Sesión
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="nav-item nav-link">
                      Iniciar Sesión
                    </Link>
                    <Link to="/register" className="nav-item nav-link">
                      Registrarse
                    </Link>
                  </>
                )}
              </div>
            </div>
          </nav>
        </div>
      </div>
      {/* Navbar End */}
    </>
  );
};

export default Navbar;

