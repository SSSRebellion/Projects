package com.colombiarepas.arepas.config;

import com.colombiarepas.arepas.model.*;
import com.colombiarepas.arepas.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.io.File;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.stream.Stream;

@Configuration
@RequiredArgsConstructor
public class DataInit {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    private final ResourceLoader resourceLoader;

    @Bean
    CommandLineRunner initData() {
        return args -> {

            if (roleRepository.findByName("ROLE_ADMIN") == null) {
                Role r1 = new Role();
                r1.setName("ROLE_ADMIN");
                roleRepository.save(r1);
            }
            if (roleRepository.findByName("ROLE_CLIENTE") == null) {
                Role r2 = new Role();
                r2.setName("ROLE_CLIENTE");
                roleRepository.save(r2);
            }
            if (roleRepository.findByName("ROLE_EMPLEADO") == null) {
                Role r3 = new Role();
                r3.setName("ROLE_EMPLEADO");
                roleRepository.save(r3);
            }

            if (userRepository.findByEmail("admin@admin.com") == null) {
                User admin = new User();
                admin.setNombre("Administrador");
                admin.setEmail("admin@admin.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                Role adminRole = roleRepository.findByName("ROLE_ADMIN");
                admin.setRoles(Set.of(adminRole));
                userRepository.save(admin);
            }

            if (categoryRepository.count() == 0) {
                Category c1 = new Category();
                c1.setNombre("Arepas Tradicionales");
                categoryRepository.save(c1);

                Category c2 = new Category();
                c2.setNombre("Arepas Rellenas");
                categoryRepository.save(c2);

                // Crear productos para todas las imágenes con "arepa" en el nombre
                createProductsFromImages(c1);
                
                // Productos de ejemplo originales (solo si no existen)
                if (productRepository.findByImagen("arepa1.jpg").isEmpty()) {
                    Product p1 = new Product();
                    p1.setNombre("Arepa de Queso");
                    p1.setDescripcion("Arepa con queso fresco.");
                    p1.setPrecio(new BigDecimal("8000"));
                    p1.setImagen("arepa1.jpg");
                    p1.setStock(50);
                    p1.setCategoria(c1);
                    productRepository.save(p1);
                }
            } else {
                // Si las categorías ya existen, solo agregar nuevas imágenes
                Category c1 = categoryRepository.findByNombre("Arepas Tradicionales").orElse(null);
                if (c1 == null) {
                    c1 = new Category();
                    c1.setNombre("Arepas Tradicionales");
                    categoryRepository.save(c1);
                }
                
                // Crear productos para nuevas imágenes
                createProductsFromImages(c1);
            }
            
            // Crear productos de ofertas especiales
            crearProductosOfertas();
        };
    }
    
    private void crearProductosOfertas() {
        Category categoriaOfertas = categoryRepository.findByNombre("Arepas Rellenas")
            .orElse(categoryRepository.findByNombre("Arepas Tradicionales").orElse(null));
        
        if (categoriaOfertas == null) {
            categoriaOfertas = new Category();
            categoriaOfertas.setNombre("Arepas Tradicionales");
            categoriaOfertas = categoryRepository.save(categoriaOfertas);
        }
        
        // Producto 1: Oferta Especial
        if (productRepository.findByImagen("oferta-especial.png").isEmpty() && 
            productRepository.findByImagen("oferta especial.png").isEmpty()) {
            Product ofertaEspecial = new Product();
            ofertaEspecial.setNombre("Arepa Oferta Especial");
            ofertaEspecial.setDescripcion("¡Oferta especial! Arepa artesanal con ingredientes seleccionados. Perfecta para compartir con tu familia.");
            ofertaEspecial.setDescripcionDetallada("Paquete especial con arepas artesanales elaboradas con los mejores ingredientes. Incluye variedad de sabores tradicionales. Ideal para compartir en familia o disfrutar solo. Conservar en lugar fresco y seco.");
            ofertaEspecial.setPrecio(new BigDecimal("12000"));
            // Usar el nombre de archivo que existe en /images/
            ofertaEspecial.setImagen("oferta-especial.png");
            ofertaEspecial.setStock(30);
            ofertaEspecial.setUnidadesPorPaquete(6);
            ofertaEspecial.setCategoria(categoriaOfertas);
            productRepository.save(ofertaEspecial);
            System.out.println("✓ Producto creado: Arepa Oferta Especial (imagen: oferta-especial.png)");
        }
        
        // Producto 2: Tortilla/Trotilla
        if (productRepository.findByImagen("trotilla.jpg").isEmpty()) {
            Product tortilla = new Product();
            tortilla.setNombre("Arepa Tortilla");
            tortilla.setDescripcion("Deliciosa arepa tipo tortilla, fina y crujiente. Perfecta para cualquier momento del día.");
            tortilla.setDescripcionDetallada("Arepa tipo tortilla tradicional colombiana, elaborada con maíz molido y cocida a la perfección. Textura fina y crujiente, ideal para acompañar con mantequilla, queso o cualquier ingrediente de tu preferencia. Paquete con múltiples unidades.");
            tortilla.setPrecio(new BigDecimal("8500"));
            tortilla.setImagen("trotilla.jpg");
            tortilla.setStock(25);
            tortilla.setUnidadesPorPaquete(4);
            tortilla.setCategoria(categoriaOfertas);
            productRepository.save(tortilla);
            System.out.println("✓ Producto creado: Arepa Tortilla");
        }
    }

    private void createProductsFromImages(Category defaultCategory) {
        try {
            // Intentar diferentes rutas posibles
            String[] possiblePaths = {
                "src/main/resources/static/images",
                "arepas/src/main/resources/static/images",
                System.getProperty("user.dir") + "/src/main/resources/static/images",
                System.getProperty("user.dir") + "/arepas/src/main/resources/static/images",
                "src/main/resources/static/css/js/images",
                "arepas/src/main/resources/static/css/js/images"
            };

            Path imagesPath = null;
            for (String pathStr : possiblePaths) {
                Path path = Paths.get(pathStr);
                if (Files.exists(path) && Files.isDirectory(path)) {
                    imagesPath = path;
                    break;
                }
            }

            if (imagesPath == null) {
                // Intentar con ResourceLoader
                try {
                    Resource resource = resourceLoader.getResource("classpath:static/images");
                    if (resource.exists()) {
                        File imagesDir = resource.getFile();
                        if (imagesDir.isDirectory()) {
                            imagesPath = imagesDir.toPath();
                        }
                    }
                } catch (IOException e) {
                    System.out.println("No se pudo acceder a la carpeta de imágenes: " + e.getMessage());
                    return;
                }
            }

            if (imagesPath != null && Files.exists(imagesPath)) {
                try (Stream<Path> paths = Files.list(imagesPath)) {
                    long existingProducts = productRepository.count();
                    final int[] productNumber = {(int)existingProducts + 1};

                    paths.filter(Files::isRegularFile)
                         .map(Path::getFileName)
                         .map(Path::toString)
                         .filter(name -> {
                             String lowerName = name.toLowerCase();
                             return (lowerName.contains("arepa") || lowerName.contains("aerpa"))
                                 && (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")
                                     || lowerName.endsWith(".png") || lowerName.endsWith(".gif")
                                     || lowerName.endsWith(".webp"));
                         })
                         .forEach(imageName -> {
                             if (productRepository.findByImagen(imageName).isEmpty()) {
                                 Product producto = new Product();
                                 
                                 // Generar nombre más descriptivo basado en el nombre del archivo
                                 String nombreProducto = generarNombreProducto(imageName);
                                 producto.setNombre(nombreProducto);
                                 producto.setDescripcion("Descripción pendiente - Editar desde el panel de administración");
                                 producto.setPrecio(new BigDecimal("10000"));
                                 producto.setImagen(imageName);
                                 producto.setStock(50);
                                 producto.setCategoria(defaultCategory);
                                 productRepository.save(producto);
                                 System.out.println("✓ Producto creado: " + nombreProducto + " (imagen: " + imageName + ")");
                                 productNumber[0]++;
                             }
                         });
                } catch (IOException e) {
                    System.out.println("Error al leer archivos de imágenes: " + e.getMessage());
                }
            } else {
                System.out.println("No se encontró la carpeta de imágenes");
            }
        } catch (Exception e) {
            System.out.println("Error al crear productos desde imágenes: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private String generarNombreProducto(String nombreArchivo) {
        // Remover extensión
        String nombre = nombreArchivo.replaceFirst("[.][^.]+$", "");
        
        // Convertir a título (primera letra mayúscula, resto minúsculas)
        nombre = nombre.toLowerCase();
        
        // Reemplazar números con formato más legible
        nombre = nombre.replace("arepa", "Arepa ");
        nombre = nombre.replace("aerpa", "Arepa ");
        
        // Limpiar espacios extra
        nombre = nombre.trim().replaceAll("\\s+", " ");
        
        // Si termina con un número, formatearlo mejor
        if (nombre.matches(".*\\d+$")) {
            nombre = nombre.replaceFirst("(\\d+)$", "#$1");
        }
        
        // Capitalizar primera letra
        if (!nombre.isEmpty()) {
            nombre = nombre.substring(0, 1).toUpperCase() + nombre.substring(1);
        }
        
        return nombre.isEmpty() ? "Arepa" : nombre;
    }
}
