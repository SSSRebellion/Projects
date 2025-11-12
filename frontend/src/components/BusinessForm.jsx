import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { businessService, uploadService } from '../services/api';

const BusinessForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    tipo: '',
    lat: '',
    lng: '',
    address: '',
    horario: '',
    imagen: ''
  });
  const mapRef = useRef(null);
  const mapElRef = useRef(null);
  const markerRef = useRef(null);
  const autocompleteRef = useRef(null);
  const searchInputRef = useRef(null);

  const isEdit = !!id;

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'entrepreneur' && user?.role !== 'admin')) {
      navigate('/');
      return;
    }

    if (isEdit) {
      loadBusiness();
    }
  }, [id, isAuthenticated, user, navigate, isEdit]);

  useEffect(() => {
    const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!key) return;
    const existing = document.querySelector('script[data-gmaps="1"]');
    if (existing) {
      initMap();
      return;
    }
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
    s.async = true;
    s.defer = true;
    s.setAttribute('data-gmaps', '1');
    s.onload = () => initMap();
    document.body.appendChild(s);
  }, []);

  const initMap = () => {
    if (!window.google || !mapElRef.current) return;
    const center = {
      lat: formData.lat ? parseFloat(formData.lat) : 6.2442,
      lng: formData.lng ? parseFloat(formData.lng) : -75.5812
    };
    mapRef.current = new window.google.maps.Map(mapElRef.current, {
      center,
      zoom: 13,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true
    });
    markerRef.current = new window.google.maps.Marker({ map: mapRef.current, position: center, draggable: true });
    mapRef.current.addListener('click', (e) => {
      setPosition(e.latLng);
    });
    markerRef.current.addListener('dragend', () => {
      const pos = markerRef.current.getPosition();
      setPosition(pos);
    });
    if (searchInputRef.current) {
      autocompleteRef.current = new window.google.maps.places.Autocomplete(searchInputRef.current, { fields: ['geometry', 'formatted_address', 'name'] });
      autocompleteRef.current.addListener('place_changed', () => {
        const place = autocompleteRef.current.getPlace();
        if (!place.geometry || !place.geometry.location) return;
        mapRef.current.panTo(place.geometry.location);
        markerRef.current.setPosition(place.geometry.location);
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        setFormData((prev) => ({ ...prev, lat: String(lat), lng: String(lng), address: place.formatted_address || prev.address }));
      });
    }
  };

  const setPosition = (latLng) => {
    markerRef.current.setPosition(latLng);
    mapRef.current.panTo(latLng);
    const lat = latLng.lat();
    const lng = latLng.lng();
    setFormData((prev) => ({ ...prev, lat: String(lat), lng: String(lng) }));
    try {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          setFormData((prev) => ({ ...prev, address: results[0].formatted_address }));
        }
      });
    } catch {}
  };

  const loadBusiness = async () => {
    try {
      setLoading(true);
      const response = await businessService.getById(id);
      const business = response.data.business;
      
      // Verificar que el usuario es dueño del negocio
      if (business.userId !== user?.id && user?.role !== 'admin') {
        navigate('/');
        return;
      }

      setFormData({
        nombre: business.nombre || '',
        descripcion: business.descripcion || '',
        tipo: business.tipo || '',
        lat: business.lat?.toString() || '',
        lng: business.lng?.toString() || '',
        address: business.address || '',
        horario: business.horario || '',
        imagen: business.imagen || ''
      });
      // Cargar imágenes existentes
      if (business.imagenes) {
        try {
          const imagenesArray = typeof business.imagenes === 'string' 
            ? JSON.parse(business.imagenes) 
            : business.imagenes;
          if (Array.isArray(imagenesArray) && imagenesArray.length > 0) {
            setImagePreviews(imagenesArray);
          } else if (business.imagen) {
            setImagePreviews([business.imagen]);
          }
        } catch (e) {
          if (business.imagen) {
            setImagePreviews([business.imagen]);
          }
        }
      } else if (business.imagen) {
        setImagePreviews([business.imagen]);
      }
    } catch (err) {
      setError('Error al cargar el negocio');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) {
      setError('Por favor, corrige los errores en el formulario');
      return;
    }

    setLoading(true);

    try {
      // Subir imágenes si hay alguna seleccionada
      let imagePaths = [];
      if (selectedImages.length > 0) {
        try {
          imagePaths = await uploadImages();
          console.log('Imágenes subidas correctamente:', imagePaths);
        } catch (uploadErr) {
          console.error('Error al subir imágenes:', uploadErr);
          // Si falla la subida, preguntar si quiere continuar sin imágenes
          const continueWithoutImages = window.confirm(
            'Error al subir las imágenes. ¿Deseas continuar sin imágenes? Puedes agregarlas más tarde editando el negocio.'
          );
          if (!continueWithoutImages) {
            throw new Error(uploadErr.message || 'Error al subir las imágenes. Intenta nuevamente.');
          }
          // Continuar sin imágenes
          imagePaths = [];
        }
      } else if (imagePreviews.length > 0) {
        // Si hay imágenes previas (URLs), usarlas
        imagePaths = imagePreviews;
      } else if (formData.imagen) {
        // Si hay una imagen en el formulario (URL), usarla
        imagePaths = [formData.imagen];
      }

      const data = {
        ...formData,
        lat: formData.lat !== '' ? parseFloat(formData.lat) : undefined,
        lng: formData.lng !== '' ? parseFloat(formData.lng) : undefined,
        imagen: imagePaths.length > 0 ? imagePaths[0] : null, // Primera imagen como principal
        imagenes: imagePaths.length > 0 ? JSON.stringify(imagePaths) : null // Todas las imágenes
      };

      console.log('Datos a enviar:', data);

      if (isEdit) {
        await businessService.update(id, data);
        navigate('/my-businesses');
      } else {
        // Crear negocio y redirigir a pasarela de pagos
        console.log('Creando negocio...');
        const response = await businessService.create(data);
        console.log('Negocio creado:', response.data);
        
        if (response.data && response.data.business && response.data.business.id) {
          const businessId = response.data.business.id;
          console.log('Redirigiendo a payment con businessId:', businessId);
          navigate(`/payment?businessId=${businessId}`);
        } else {
          throw new Error('No se recibió el ID del negocio creado');
        }
      }
    } catch (err) {
      console.error('Error completo:', err);
      console.error('Error response:', err.response);
      
      let errorMessage = `Error al ${isEdit ? 'actualizar' : 'crear'} el negocio`;
      
      if (err.response) {
        // Error del servidor
        if (err.response.status === 404) {
          errorMessage = 'Ruta no encontrada. Verifica que el backend esté funcionando correctamente.';
        } else if (err.response.status === 403) {
          errorMessage = 'No tienes permisos para realizar esta acción.';
        } else if (err.response.status === 400) {
          errorMessage = err.response.data?.error || 'Datos inválidos. Verifica el formulario.';
        } else {
          errorMessage = err.response.data?.error || errorMessage;
        }
      } else if (err.message) {
        errorMessage = err.message;
      } else if (err.code === 'ERR_NETWORK') {
        errorMessage = 'Error de conexión. Verifica que el backend esté ejecutándose.';
      }
      
      setError(errorMessage);
      
      // Si hay errores de validación del backend, mostrarlos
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
          errors.nombre = 'El nombre del negocio es obligatorio';
        } else if (value.trim().length < 3) {
          errors.nombre = 'El nombre debe tener al menos 3 caracteres';
        } else if (value.trim().length > 100) {
          errors.nombre = 'El nombre no puede exceder 100 caracteres';
        } else {
          delete errors.nombre;
        }
        break;
      case 'tipo':
        if (!value) {
          errors.tipo = 'Debes seleccionar un tipo de negocio';
        } else {
          delete errors.tipo;
        }
        break;
      case 'lat':
        if (!isEdit && !value) {
          // opcional en creación
          delete errors.lat;
          break;
        }
        if (!value) {
          errors.lat = 'La latitud es obligatoria';
        } else {
          const latNum = parseFloat(value);
          if (isNaN(latNum)) {
            errors.lat = 'La latitud debe ser un número válido';
          } else if (latNum < -90 || latNum > 90) {
            errors.lat = 'La latitud debe estar entre -90 y 90';
          } else {
            delete errors.lat;
          }
        }
        break;
      case 'lng':
        if (!isEdit && !value) {
          // opcional en creación
          delete errors.lng;
          break;
        }
        if (!value) {
          errors.lng = 'La longitud es obligatoria';
        } else {
          const lngNum = parseFloat(value);
          if (isNaN(lngNum)) {
            errors.lng = 'La longitud debe ser un número válido';
          } else if (lngNum < -180 || lngNum > 180) {
            errors.lng = 'La longitud debe estar entre -180 y 180';
          } else {
            delete errors.lng;
          }
        }
        break;
      case 'descripcion':
        if (value && value.length > 1000) {
          errors.descripcion = 'La descripción no puede exceder 1000 caracteres';
        } else {
          delete errors.descripcion;
        }
        break;
      case 'imagen':
        if (value) {
          const pattern = /^(https?:\/\/|\/).+\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i; // allow absolute http(s) or root-relative
          if (!pattern.test(value)) {
            errors.imagen = 'Debe ser una URL válida o ruta que inicie con / (jpg, jpeg, png, gif, webp)';
          } else {
            delete errors.imagen;
          }
        } else {
          delete errors.imagen;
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

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const allowedTypes = [
      'image/jpeg', 
      'image/jpg', 
      'image/png', 
      'image/gif', 
      'image/webp',
      'image/bmp',
      'image/svg+xml'
    ];
    const maxSize = 5 * 1024 * 1024; // 5MB
    const maxImages = 10;

    // Validar cantidad de imágenes
    const totalImages = selectedImages.length + files.length;
    if (totalImages > maxImages) {
      setError(`Solo puedes subir un máximo de ${maxImages} imágenes. Ya tienes ${selectedImages.length} seleccionadas.`);
      return;
    }

    const validFiles = [];
    const invalidFiles = [];

    files.forEach((file) => {
      // Validar tipo de archivo
      if (!allowedTypes.includes(file.type.toLowerCase())) {
        invalidFiles.push(`${file.name}: Tipo no permitido`);
        return;
      }

      // Validar tamaño (5MB máximo)
      if (file.size > maxSize) {
        invalidFiles.push(`${file.name}: Excede 5MB`);
        return;
      }

      validFiles.push(file);
    });

    if (invalidFiles.length > 0) {
      setError(`Algunos archivos no son válidos:\n${invalidFiles.join('\n')}`);
    }

    if (validFiles.length > 0) {
      setSelectedImages([...selectedImages, ...validFiles]);
      setError('');

      // Crear previews para todas las imágenes válidas
      validFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews(prev => [...prev, reader.result]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index) => {
    const newSelected = selectedImages.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setSelectedImages(newSelected);
    setImagePreviews(newPreviews);
  };

  const uploadImages = async () => {
    if (selectedImages.length === 0) {
      // Si hay imágenes previas (URLs), devolverlas
      if (imagePreviews.length > 0 && imagePreviews[0].startsWith('http')) {
        return imagePreviews;
      }
      return formData.imagen ? [formData.imagen] : [];
    }

    try {
      setUploadingImage(true);
      const response = await uploadService.uploadBusinessImages(selectedImages);
      const imagePaths = response.data.imagePaths || [];
      
      // Combinar con imágenes previas (URLs) si existen
      const existingImages = imagePreviews.filter(img => 
        img.startsWith('http') || img.startsWith('/')
      );
      
      return [...existingImages, ...imagePaths];
    } catch (err) {
      throw new Error(err.response?.data?.error || 'Error al subir las imágenes');
    } finally {
      setUploadingImage(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.nombre.trim()) {
      errors.nombre = 'El nombre del negocio es obligatorio';
    } else if (formData.nombre.trim().length < 3) {
      errors.nombre = 'El nombre debe tener al menos 3 caracteres';
    }
    
    if (!formData.tipo) {
      errors.tipo = 'Debes seleccionar un tipo de negocio';
    }
    
    // Dirección: requerida por el backend
    if (!formData.address || !formData.address.trim()) {
      errors.address = 'La dirección es obligatoria';
    }

    // Lat/Lng: opcionales en creación; si se proporcionan, validar rango
    if (formData.lat !== '' && formData.lat !== undefined) {
      const latNum = parseFloat(formData.lat);
      if (isNaN(latNum) || latNum < -90 || latNum > 90) {
        errors.lat = 'La latitud debe ser un número válido entre -90 y 90';
      }
    }
    
    if (formData.lng !== '' && formData.lng !== undefined) {
      const lngNum = parseFloat(formData.lng);
      if (isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
        errors.lng = 'La longitud debe ser un número válido entre -180 y 180';
      }
    }
    
    if (formData.imagen) {
      const pattern = /^(https?:\/\/|\/).+\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i; // allow absolute http(s) or root-relative
      if (!pattern.test(formData.imagen)) {
        errors.imagen = 'Debe ser una URL válida o ruta que inicie con / (jpg, jpeg, png, gif, webp)';
      }
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  if (!isAuthenticated || (user?.role !== 'entrepreneur' && user?.role !== 'admin')) {
    return null;
  }

  return (
    <div className="container-fluid py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="bg-white shadow rounded p-5">
              <h2 className="mb-4">{isEdit ? 'Editar Negocio' : 'Nuevo Negocio'}</h2>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group mb-3">
                  <label htmlFor="nombre">Nombre del Negocio *</label>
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
                  <label htmlFor="descripcion">Descripción</label>
                  <textarea
                    className={`form-control ${fieldErrors.descripcion ? 'is-invalid' : ''}`}
                    id="descripcion"
                    name="descripcion"
                    rows="4"
                    value={formData.descripcion}
                    onChange={handleChange}
                    onBlur={(e) => validateField(e.target.name, e.target.value)}
                    maxLength={1000}
                  />
                  {fieldErrors.descripcion && (
                    <div className="invalid-feedback">{fieldErrors.descripcion}</div>
                  )}
                  <small className="form-text text-muted">
                    {formData.descripcion.length}/1000 caracteres
                  </small>
                </div>

                <div className="form-group mb-3">
                  <label htmlFor="tipo">Tipo de Comida *</label>
                  <select
                    className={`form-control ${fieldErrors.tipo ? 'is-invalid' : formData.tipo ? 'is-valid' : ''}`}
                    id="tipo"
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleChange}
                    onBlur={(e) => validateField(e.target.name, e.target.value)}
                    required
                  >
                    <option value="">Selecciona un tipo</option>
                    <option value="Restaurante">Restaurante</option>
                    <option value="Cafetería">Cafetería</option>
                    <option value="Heladería">Heladería</option>
                    <option value="Panadería">Panadería</option>
                    <option value="Comida Rápida">Comida Rápida</option>
                    <option value="Otro">Otro</option>
                  </select>
                  {fieldErrors.tipo && (
                    <div className="invalid-feedback">{fieldErrors.tipo}</div>
                  )}
                </div>

                {isEdit && (
                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label htmlFor="lat">Latitud</label>
                        <input
                          type="number"
                          step="any"
                          className={`form-control ${fieldErrors.lat ? 'is-invalid' : formData.lat ? 'is-valid' : ''}`}
                          id="lat"
                          name="lat"
                          value={formData.lat}
                          onChange={handleChange}
                          onBlur={(e) => validateField(e.target.name, e.target.value)}
                          placeholder="6.2476"
                        />
                        {fieldErrors.lat && (
                          <div className="invalid-feedback">{fieldErrors.lat}</div>
                        )}
                        {!fieldErrors.lat && formData.lat && (
                          <div className="valid-feedback">✓ Latitud válida</div>
                        )}
                        <small className="form-text text-muted">Ejemplo: 6.2476 (Medellín)</small>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-group mb-3">
                        <label htmlFor="lng">Longitud</label>
                        <input
                          type="number"
                          step="any"
                          className={`form-control ${fieldErrors.lng ? 'is-invalid' : formData.lng ? 'is-valid' : ''}`}
                          id="lng"
                          name="lng"
                          value={formData.lng}
                          onChange={handleChange}
                          onBlur={(e) => validateField(e.target.name, e.target.value)}
                          placeholder="-75.5658"
                        />
                        {fieldErrors.lng && (
                          <div className="invalid-feedback">{fieldErrors.lng}</div>
                        )}
                        {!fieldErrors.lng && formData.lng && (
                          <div className="valid-feedback">✓ Longitud válida</div>
                        )}
                        <small className="form-text text-muted">Ejemplo: -75.5658 (Medellín)</small>
                      </div>
                    </div>
                  </div>
                )}

                <div className="form-group mb-3">
                  <label htmlFor="address">Dirección *</label>
                  <input
                    type="text"
                    className={`form-control ${fieldErrors.address ? 'is-invalid' : formData.address ? 'is-valid' : ''}`}
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Calle 123, Medellín, Colombia"
                  />
                  {fieldErrors.address && (
                    <div className="invalid-feedback">{fieldErrors.address}</div>
                  )}
                </div>

                <div className="form-group mb-3">
                  <input ref={searchInputRef} type="text" className="form-control mb-2" placeholder="Buscar lugar o dirección" />
                  <div ref={mapElRef} style={{ width: '100%', height: '380px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                </div>

                <div className="form-group mb-3">
                  <label htmlFor="horario">Horario de Atención</label>
                  <input
                    type="text"
                    className="form-control"
                    id="horario"
                    name="horario"
                    value={formData.horario}
                    onChange={handleChange}
                    placeholder="Lun-Vie: 8:00 AM - 8:00 PM"
                  />
                </div>

                <div className="form-group mb-3">
                  <label htmlFor="imagenes">Imágenes del Negocio</label>
                  <div className="mb-2">
                    <input
                      type="file"
                      className="form-control-file"
                      id="imagenes"
                      name="imagenes"
                      accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/bmp,image/svg+xml"
                      onChange={handleImageChange}
                      multiple
                    />
                    <small className="form-text text-muted">
                      Formatos permitidos: JPG, PNG, GIF, WEBP, BMP, SVG. Tamaño máximo: 5MB por imagen. Máximo 10 imágenes.
                    </small>
                    {selectedImages.length > 0 && (
                      <div className="mt-2">
                        <small className="text-info">
                          {selectedImages.length} imagen(es) seleccionada(s)
                        </small>
                      </div>
                    )}
                  </div>
                  
                  {/* Vista previa de las imágenes */}
                  {imagePreviews.length > 0 && (
                    <div className="mt-3">
                      <div className="row">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="col-md-4 mb-3">
                            <div className="position-relative">
                              <img
                                src={preview}
                                alt={`Vista previa ${index + 1}`}
                                style={{
                                  width: '100%',
                                  height: '200px',
                                  borderRadius: '8px',
                                  border: '1px solid var(--border-color)',
                                  objectFit: 'cover'
                                }}
                              />
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger position-absolute"
                                style={{ top: '5px', right: '5px' }}
                                onClick={() => removeImage(index)}
                              >
                                <i className="fa fa-times"></i>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Opción alternativa: URL */}
                  <div className="mt-3">
                    <small className="text-muted">O ingresa URLs de imágenes (una por línea):</small>
                    <textarea
                      className="form-control mt-1"
                      rows="3"
                      placeholder="https://ejemplo.com/imagen1.jpg&#10;https://ejemplo.com/imagen2.jpg"
                      onChange={(e) => {
                        if (selectedImages.length === 0) {
                          const urls = e.target.value
                            .split('\n')
                            .map(url => url.trim())
                            .filter(url => url.length > 0);
                          setImagePreviews(urls);
                        }
                      }}
                      disabled={selectedImages.length > 0}
                    />
                    <small className="form-text text-muted">
                      Puedes ingresar múltiples URLs, una por línea
                    </small>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary flex-fill"
                    disabled={loading || uploadingImage}
                  >
                    {loading || uploadingImage ? (
                      <>
                        <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                        {uploadingImage ? 'Subiendo imagen...' : 'Guardando...'}
                      </>
                    ) : isEdit ? (
                      'Actualizar'
                    ) : (
                      'Registrar Negocio'
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate('/my-businesses')}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessForm;

