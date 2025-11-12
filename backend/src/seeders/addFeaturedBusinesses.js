require('dotenv').config();
const { sequelize, models } = require('../models');
const bcrypt = require('bcrypt');

// Negocios destacados basados en las imágenes proporcionadas
const featuredBusinesses = [
  {
    nombre: 'DeliaRepa Food Truck',
    descripcion: 'Food truck especializado en arepas artesanales y waffles dulces. Ambiente nocturno único con luces decorativas, perfecto para disfrutar de comida rápida de calidad en un ambiente relajado y social. Nuestras arepas son preparadas al momento con ingredientes frescos y nuestras opciones de waffles son el complemento perfecto para endulzar tu noche.',
    tipo: 'Comida Rápida',
    lat: 6.2476,
    lng: -75.5658,
    address: 'Carrera 70 con Calle 44, Medellín - Laureles',
    horario: 'Lun-Dom: 6:00 PM - 2:00 AM',
    imagen: '/images/delia-repa-food-truck.jpg',
    promedio_rating: 4.7,
    destacado: true
  },
  {
    nombre: 'Los Perritos',
    descripcion: 'El lugar favorito de Medellín para los amantes de los perros calientes. Especializados en comidas rápidas con más de 15 años de experiencia. Ofrecemos perros especiales, hamburguesas, chuzos y mucho más. Ambiente familiar y acogedor, perfecto para disfrutar en cualquier momento del día. Nuestro menú digital facilita la elección y nuestros precios son accesibles para toda la familia.',
    tipo: 'Comida Rápida',
    lat: 6.2450,
    lng: -75.5700,
    address: 'Carrera 43A # 7-50, Medellín - Laureles',
    horario: 'Lun-Dom: 11:00 AM - 11:00 PM',
    imagen: '/images/los-perritos.jpg',
    promedio_rating: 4.5,
    destacado: true
  },
  {
    nombre: 'Rápida 33',
    descripcion: 'Puesto de comida rápida tradicional en el corazón de Medellín. Especialistas en perros calientes, hamburguesas y chuzos de pollo. Nuestro menú incluye opciones desde el perro sencillo hasta el especial, todos preparados con ingredientes frescos y salsas caseras. Ambiente casual y servicio rápido, ideal para un snack delicioso a cualquier hora.',
    tipo: 'Comida Rápida',
    lat: 6.2430,
    lng: -75.5750,
    address: 'Calle 33 # 65-45, Medellín - Centro',
    horario: 'Lun-Dom: 10:00 AM - 12:00 AM',
    imagen: '/images/rapida-33.jpg',
    promedio_rating: 4.3,
    destacado: true
  }
];

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Conexión a la base de datos establecida.');

    // Obtener o crear usuario admin para asociar los negocios
    const pass = await bcrypt.hash('admin123', 10);
    const [admin] = await models.User.findOrCreate({ 
      where: { email: 'admin@queparche.local' }, 
      defaults: { nombre: 'Admin', password_hash: pass, role: 'admin' }
    });

    console.log('Usuario admin listo:', admin.email);

    // Verificar si los negocios ya existen y crearlos o actualizarlos
    for (const businessData of featuredBusinesses) {
      const [business, created] = await models.Business.findOrCreate({
        where: { nombre: businessData.nombre },
        defaults: {
          ...businessData,
          userId: admin.id
        }
      });

      if (!created) {
        // Si ya existe, actualizar para asegurar que esté destacado
        await business.update({
          ...businessData,
          destacado: true,
          promedio_rating: businessData.promedio_rating,
          userId: admin.id // Asegurar que tenga userId
        });
        console.log(`Negocio actualizado: ${business.nombre} (ID: ${business.id})`);
      } else {
        console.log(`Negocio creado: ${business.nombre} (ID: ${business.id})`);
      }
    }

    console.log('✅ Negocios destacados agregados exitosamente');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
})();

