package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.service.ProductService;
import com.colombiarepas.arepas.service.CategoryService;
import com.colombiarepas.arepas.service.CommentService;
import com.colombiarepas.arepas.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
@RequestMapping("/productos")
public class ProductController {

    private final ProductService productService;
    private final CategoryService categoryService;
    private final CommentService commentService;
    private final com.colombiarepas.arepas.service.FavoriteService favoriteService;
    private final UserService userService;

    // ✅ Mostrar catálogo completo (solo productos disponibles) con búsqueda y filtros
    @GetMapping("")
    public String listarProductos(
            @RequestParam(required = false) Long agregado,
            @RequestParam(required = false) Integer cantidad,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoria,
            @RequestParam(required = false) String precioMin,
            @RequestParam(required = false) String precioMax,
            @RequestParam(required = false) String sortBy,
            Model model) {
        
        // Obtener categorías para el filtro
        model.addAttribute("categorias", categoryService.listarTodas());
        
        // Aplicar búsqueda y filtros
        List<Product> productos;
        if (search != null && !search.trim().isEmpty() || 
            categoria != null || 
            (precioMin != null && !precioMin.trim().isEmpty()) || 
            (precioMax != null && !precioMax.trim().isEmpty())) {
            
            java.math.BigDecimal precioMinBD = null;
            java.math.BigDecimal precioMaxBD = null;
            
            try {
                if (precioMin != null && !precioMin.trim().isEmpty()) {
                    precioMinBD = new java.math.BigDecimal(precioMin.trim());
                }
                if (precioMax != null && !precioMax.trim().isEmpty()) {
                    precioMaxBD = new java.math.BigDecimal(precioMax.trim());
                }
            } catch (NumberFormatException e) {
                // Ignorar errores de formato
            }
            
            productos = productService.buscarConFiltros(search, categoria, precioMinBD, precioMaxBD);
        } else {
            productos = productService.listarDisponibles();
        }
        
        // Ordenar productos
        if (sortBy != null) {
            switch (sortBy) {
                case "precio-asc":
                    productos.sort((a, b) -> a.getPrecio().compareTo(b.getPrecio()));
                    break;
                case "precio-desc":
                    productos.sort((a, b) -> b.getPrecio().compareTo(a.getPrecio()));
                    break;
                case "nombre-asc":
                    productos.sort((a, b) -> a.getNombre().compareToIgnoreCase(b.getNombre()));
                    break;
                case "nombre-desc":
                    productos.sort((a, b) -> b.getNombre().compareToIgnoreCase(a.getNombre()));
                    break;
            }
        }
        
        model.addAttribute("productos", productos);
        model.addAttribute("searchQuery", search != null ? search : "");
        model.addAttribute("selectedCategoria", categoria);
        model.addAttribute("precioMin", precioMin != null ? precioMin : "");
        model.addAttribute("precioMax", precioMax != null ? precioMax : "");
        model.addAttribute("sortBy", sortBy != null ? sortBy : "");
        
        // Si hay parámetros de producto agregado, agregarlos al modelo para mostrar toast
        if (agregado != null) {
            Product producto = productService.obtenerPorId(agregado);
            if (producto != null) {
                model.addAttribute("productoAgregado", producto);
                model.addAttribute("cantidadAgregada", cantidad != null ? cantidad : 1);
            }
        }
        return "catalog"; // catálogo completo
    }

    // ✅ Detalle de un producto
    @GetMapping("/{id}")
    public String detalleProducto(@PathVariable Long id, Model model, org.springframework.security.core.Authentication auth) {
        Product producto = productService.obtenerPorId(id);
        if (producto == null) {
            return "redirect:/productos";
        }
        model.addAttribute("producto", producto);
        model.addAttribute("comentarios", commentService.findByProductoId(id));
        
        // Verificar si es favorito (si el usuario está autenticado)
        if (auth != null && auth.isAuthenticated()) {
            User usuario = userService.findByEmail(auth.getName());
            if (usuario != null) {
                boolean esFavorito = favoriteService.esFavorito(usuario, producto);
                model.addAttribute("esFavorito", esFavorito);
            }
        }
        
        return "product_detail";
    }

    // ✅ Admin: formulario editar producto
    @GetMapping("/admin/editar/{id}")
    public String editarProductoForm(@PathVariable Long id, Model model) {
        try {
            Product producto = productService.obtenerPorId(id);
            if (producto == null) {
                model.addAttribute("error", "Producto no encontrado con ID: " + id);
                model.addAttribute("productos", productService.listar());
                return "admin/product_list";
            }
            model.addAttribute("producto", producto);
            model.addAttribute("categorias", categoryService.listar());
            return "admin/product_form";
        } catch (Exception e) {
            System.err.println("Error al cargar producto para edición: " + e.getMessage());
            e.printStackTrace();
            model.addAttribute("error", "Error al cargar el producto: " + e.getMessage());
            model.addAttribute("productos", productService.listar());
            return "admin/product_list";
        }
    }

    // ✅ Admin: formulario nuevo producto
    @GetMapping("/admin/nuevo")
    public String nuevoProductoForm(Model model) {
        model.addAttribute("producto", new Product());
        model.addAttribute("categorias", categoryService.listar());
        return "admin/product_form";
    }

    // ✅ Admin: guardar producto
    @PostMapping("/admin/guardar")
    public String guardarProducto(
            @RequestParam(required = false) Long id,
            @RequestParam(required = false, defaultValue = "") String nombre,
            @RequestParam(required = false, defaultValue = "") String descripcion,
            @RequestParam(required = false, defaultValue = "") String descripcionDetallada,
            @RequestParam(required = false) Integer unidadesPorPaquete,
            @RequestParam(required = false) String precioStr,
            @RequestParam(required = false) Integer stock,
            @RequestParam(required = false) MultipartFile imagenArchivo,
            @RequestParam(required = false) String imagenActual,
            @RequestParam(required = false) MultipartFile imagenMuestraArchivo,
            @RequestParam(required = false) String imagenMuestraActual,
            @RequestParam(required = false) MultipartFile imagenNutricionalArchivo,
            @RequestParam(required = false) String imagenNutricionalActual,
            @RequestParam(required = false) String categoriaIdStr,
            Model model) {
        try {
            Product producto;
            
            // Si es edición (tiene ID), cargar el producto existente
            if (id != null && id > 0) {
                producto = productService.obtenerPorId(id);
                if (producto == null) {
                    model.addAttribute("error", "Producto no encontrado");
                    model.addAttribute("producto", new Product());
                    model.addAttribute("categorias", categoryService.listar());
                    return "admin/product_form";
                }
            } else {
                // Nuevo producto
                producto = new Product();
            }
            
            // Validar y convertir precio
            BigDecimal precio;
            try {
                if (precioStr != null && !precioStr.trim().isEmpty()) {
                    precio = new BigDecimal(precioStr.trim());
                } else {
                    precio = BigDecimal.ZERO;
                }
            } catch (NumberFormatException e) {
                model.addAttribute("error", "El precio debe ser un número válido");
                model.addAttribute("producto", producto);
                model.addAttribute("categorias", categoryService.listar());
                return "admin/product_form";
            }
            
            // Actualizar campos
            producto.setNombre(nombre != null ? nombre.trim() : "");
            producto.setDescripcion(descripcion != null ? descripcion.trim() : "");
            producto.setDescripcionDetallada(descripcionDetallada != null ? descripcionDetallada.trim() : null);
            producto.setUnidadesPorPaquete(unidadesPorPaquete);
            producto.setPrecio(precio);
            producto.setStock(stock != null && stock >= 0 ? stock : 0);
            
            // Manejar imagen: si se sube un archivo nuevo, guardarlo; si no, mantener la actual
            String nombreImagen = null;
            if (imagenArchivo != null && !imagenArchivo.isEmpty()) {
                try {
                    // Validar tamaño del archivo (máximo 50MB)
                    long maxSize = 50 * 1024 * 1024; // 50MB en bytes
                    if (imagenArchivo.getSize() > maxSize) {
                        model.addAttribute("error", "La imagen es demasiado grande. El tamaño máximo permitido es 50MB.");
                        model.addAttribute("producto", producto);
                        model.addAttribute("categorias", categoryService.listar());
                        return "admin/product_form";
                    }
                    
                    // Validar tipo de archivo
                    String contentType = imagenArchivo.getContentType();
                    if (contentType == null || (!contentType.startsWith("image/"))) {
                        model.addAttribute("error", "El archivo debe ser una imagen válida (JPG, PNG, GIF, WEBP).");
                        model.addAttribute("producto", producto);
                        model.addAttribute("categorias", categoryService.listar());
                        return "admin/product_form";
                    }
                    
                    // Obtener el nombre original del archivo
                    String nombreOriginal = imagenArchivo.getOriginalFilename();
                    if (nombreOriginal != null && !nombreOriginal.isEmpty()) {
                        // Determinar la imagen actual a eliminar (del parámetro o del producto cargado)
                        String imagenAEliminar = null;
                        if (imagenActual != null && !imagenActual.trim().isEmpty()) {
                            imagenAEliminar = imagenActual.trim();
                        } else if (id != null && id > 0 && producto.getImagen() != null && !producto.getImagen().trim().isEmpty()) {
                            imagenAEliminar = producto.getImagen().trim();
                        }
                        
                        // Si estamos editando y hay una imagen actual, eliminarla antes de guardar la nueva
                        if (imagenAEliminar != null && !imagenAEliminar.isEmpty()) {
                            try {
                                Path directorioImagenes = Paths.get("src/main/resources/static/images");
                                Path imagenAntigua = directorioImagenes.resolve(imagenAEliminar);
                                if (Files.exists(imagenAntigua)) {
                                    Files.delete(imagenAntigua);
                                    System.out.println("DEBUG: Imagen antigua eliminada: " + imagenAEliminar);
                                }
                            } catch (IOException e) {
                                // Si no se puede eliminar la imagen antigua, registrar el error pero continuar
                                System.err.println("Advertencia: No se pudo eliminar la imagen antigua: " + e.getMessage());
                            }
                        }
                        
                        // Generar un nombre único para evitar conflictos
                        String extension = "";
                        int lastDotIndex = nombreOriginal.lastIndexOf('.');
                        if (lastDotIndex > 0) {
                            extension = nombreOriginal.substring(lastDotIndex).toLowerCase();
                        }
                        nombreImagen = UUID.randomUUID().toString() + extension;
                        
                        // Obtener la ruta del directorio de imágenes
                        Path directorioImagenes = Paths.get("src/main/resources/static/images");
                        if (!Files.exists(directorioImagenes)) {
                            Files.createDirectories(directorioImagenes);
                        }
                        
                        // Guardar el archivo
                        Path rutaArchivo = directorioImagenes.resolve(nombreImagen);
                        Files.copy(imagenArchivo.getInputStream(), rutaArchivo, StandardCopyOption.REPLACE_EXISTING);
                        System.out.println("DEBUG: Nueva imagen guardada: " + nombreImagen);
                    }
                } catch (IOException e) {
                    e.printStackTrace();
                    model.addAttribute("error", "Error al guardar la imagen: " + e.getMessage());
                    model.addAttribute("producto", producto);
                    model.addAttribute("categorias", categoryService.listar());
                    return "admin/product_form";
                }
            } else {
                // Si no se sube una nueva imagen, mantener la actual
                // Priorizar imagenActual del formulario, si no existe usar la del producto cargado
                if (imagenActual != null && !imagenActual.trim().isEmpty()) {
                    nombreImagen = imagenActual.trim();
                } else if (id != null && id > 0 && producto.getImagen() != null && !producto.getImagen().trim().isEmpty()) {
                    nombreImagen = producto.getImagen().trim();
                } else {
                    nombreImagen = null;
                }
                System.out.println("DEBUG: Manteniendo imagen actual: " + nombreImagen);
            }
            
            producto.setImagen(nombreImagen);
            
            // Manejar imagen de muestra
            // Si no hay imagenActual del formulario, usar la del producto cargado
            String imagenMuestraActualFinal = imagenMuestraActual;
            if ((imagenMuestraActualFinal == null || imagenMuestraActualFinal.trim().isEmpty()) && 
                id != null && id > 0 && producto.getImagenMuestra() != null && !producto.getImagenMuestra().trim().isEmpty()) {
                imagenMuestraActualFinal = producto.getImagenMuestra().trim();
            }
            String nombreImagenMuestra = guardarImagenSiExiste(imagenMuestraArchivo, imagenMuestraActualFinal);
            producto.setImagenMuestra(nombreImagenMuestra);
            
            // Manejar imagen nutricional
            // Si no hay imagenNutricionalActual del formulario, usar la del producto cargado
            String imagenNutricionalActualFinal = imagenNutricionalActual;
            if ((imagenNutricionalActualFinal == null || imagenNutricionalActualFinal.trim().isEmpty()) && 
                id != null && id > 0 && producto.getImagenNutricional() != null && !producto.getImagenNutricional().trim().isEmpty()) {
                imagenNutricionalActualFinal = producto.getImagenNutricional().trim();
            }
            String nombreImagenNutricional = guardarImagenSiExiste(imagenNutricionalArchivo, imagenNutricionalActualFinal);
            producto.setImagenNutricional(nombreImagenNutricional);
            
            // Manejar categoría - Convertir string a Long y validar
            Long categoriaId = null;
            if (categoriaIdStr != null && !categoriaIdStr.trim().isEmpty()) {
                try {
                    categoriaId = Long.parseLong(categoriaIdStr.trim());
                    System.out.println("DEBUG: categoriaIdStr recibido: '" + categoriaIdStr + "', convertido a: " + categoriaId);
                } catch (NumberFormatException e) {
                    categoriaId = null;
                    System.out.println("DEBUG: Error convirtiendo categoriaIdStr: " + categoriaIdStr);
                }
            }
            
            // Si se proporcionó un ID válido de categoría, cargarla desde la base de datos
            if (categoriaId != null && categoriaId > 0) {
                try {
                    var categoria = categoryService.obtenerPorId(categoriaId);
                    if (categoria != null) {
                        producto.setCategoria(categoria);
                        System.out.println("DEBUG: Categoría asignada: " + categoria.getId() + " - " + categoria.getNombre());
                    } else {
                        // Si la categoría no existe, establecer como null
                        System.out.println("DEBUG: Categoría con ID " + categoriaId + " no encontrada, estableciendo null");
                        producto.setCategoria(null);
                    }
                } catch (Exception e) {
                    System.err.println("Error al cargar categoría: " + e.getMessage());
                    producto.setCategoria(null);
                }
            } else {
                // Si no hay categoría seleccionada, establecer explícitamente como null
                System.out.println("DEBUG: No hay categoría seleccionada, estableciendo null explícitamente");
                producto.setCategoria(null);
            }
            
            System.out.println("DEBUG: Producto antes de guardar - ID: " + producto.getId() + ", categoria: " + (producto.getCategoria() == null ? "NULL" : producto.getCategoria().getId()));
            
            // Validar que el precio sea válido
            if (producto.getPrecio() == null || producto.getPrecio().compareTo(BigDecimal.ZERO) < 0) {
                model.addAttribute("error", "El precio debe ser mayor o igual a 0");
                model.addAttribute("producto", producto);
                model.addAttribute("categorias", categoryService.listar());
                return "admin/product_form";
            }
            
            // Validar campos requeridos
            if (producto.getNombre().isEmpty()) {
                model.addAttribute("error", "El nombre del producto es requerido");
                model.addAttribute("producto", producto);
                model.addAttribute("categorias", categoryService.listar());
                return "admin/product_form";
            }
            
            if (producto.getDescripcion().isEmpty()) {
                model.addAttribute("error", "La descripción del producto es requerida");
                model.addAttribute("producto", producto);
                model.addAttribute("categorias", categoryService.listar());
                return "admin/product_form";
            }
            
            // Asegurar que el producto tenga todos los campos necesarios antes de guardar
            try {
                System.out.println("DEBUG: Guardando producto - ID: " + producto.getId() + ", Nombre: " + producto.getNombre() + ", Imagen: " + producto.getImagen());
                productService.guardar(producto);
                System.out.println("DEBUG: Producto guardado exitosamente");
                return "redirect:/productos/admin/lista";
            } catch (Exception saveException) {
                System.err.println("ERROR al guardar producto en la base de datos:");
                saveException.printStackTrace();
                throw saveException; // Re-lanzar para que sea capturado por el catch externo
            }
        } catch (Exception e) {
            System.err.println("ERROR CRÍTICO en guardarProducto:");
            e.printStackTrace();
            if (e.getCause() != null) {
                System.err.println("Causa: " + e.getCause().getMessage());
                e.getCause().printStackTrace();
            }
            String errorMsg = "Error al guardar el producto: " + (e.getCause() != null ? e.getCause().getMessage() : e.getMessage());
            if (errorMsg.length() > 200) {
                errorMsg = errorMsg.substring(0, 200) + "...";
            }
            model.addAttribute("error", errorMsg);
            Product productoError = new Product();
            try {
                if (id != null && id > 0) {
                    productoError = productService.obtenerPorId(id);
                    if (productoError == null) {
                        productoError = new Product();
                    }
                }
            } catch (Exception ex) {
                System.err.println("Error al cargar producto para mostrar error: " + ex.getMessage());
                productoError = new Product();
            }
            model.addAttribute("producto", productoError);
            model.addAttribute("categorias", categoryService.listar());
            return "admin/product_form";
        }
    }
    
    /**
     * Método auxiliar para guardar imágenes si se proporciona un archivo nuevo
     */
    private String guardarImagenSiExiste(MultipartFile archivo, String imagenActual) {
        if (archivo != null && !archivo.isEmpty()) {
            try {
                // Validar tamaño del archivo (máximo 50MB)
                long maxSize = 50 * 1024 * 1024; // 50MB en bytes
                if (archivo.getSize() > maxSize) {
                    System.err.println("Advertencia: La imagen es demasiado grande. Tamaño: " + archivo.getSize());
                    return imagenActual; // Mantener la actual si hay error
                }
                
                // Validar tipo de archivo
                String contentType = archivo.getContentType();
                if (contentType == null || (!contentType.startsWith("image/"))) {
                    System.err.println("Advertencia: El archivo no es una imagen válida.");
                    return imagenActual; // Mantener la actual si hay error
                }
                
                // Obtener el nombre original del archivo
                String nombreOriginal = archivo.getOriginalFilename();
                if (nombreOriginal != null && !nombreOriginal.isEmpty()) {
                    // Si hay una imagen actual, eliminarla antes de guardar la nueva
                    if (imagenActual != null && !imagenActual.trim().isEmpty()) {
                        try {
                            Path directorioImagenes = Paths.get("src/main/resources/static/images");
                            Path imagenAntigua = directorioImagenes.resolve(imagenActual.trim());
                            if (Files.exists(imagenAntigua)) {
                                Files.delete(imagenAntigua);
                            }
                        } catch (IOException e) {
                            // Si no se puede eliminar la imagen antigua, registrar el error pero continuar
                            System.err.println("Advertencia: No se pudo eliminar la imagen antigua: " + e.getMessage());
                        }
                    }
                    
                    // Generar un nombre único para evitar conflictos
                    String extension = "";
                    int lastDotIndex = nombreOriginal.lastIndexOf('.');
                    if (lastDotIndex > 0) {
                        extension = nombreOriginal.substring(lastDotIndex).toLowerCase();
                    }
                    String nombreImagen = UUID.randomUUID().toString() + extension;
                    
                    // Obtener la ruta del directorio de imágenes
                    Path directorioImagenes = Paths.get("src/main/resources/static/images");
                    if (!Files.exists(directorioImagenes)) {
                        Files.createDirectories(directorioImagenes);
                    }
                    
                    // Guardar el archivo
                    Path rutaArchivo = directorioImagenes.resolve(nombreImagen);
                    Files.copy(archivo.getInputStream(), rutaArchivo, StandardCopyOption.REPLACE_EXISTING);
                    return nombreImagen;
                }
            } catch (IOException e) {
                System.err.println("Error al guardar la imagen: " + e.getMessage());
                e.printStackTrace();
                return imagenActual; // Mantener la actual si hay error
            }
        }
        // Si no se sube una nueva imagen, mantener la actual
        return (imagenActual != null && !imagenActual.trim().isEmpty()) ? imagenActual.trim() : null;
    }

    // ✅ Admin: lista productos
    @GetMapping("/admin/lista")
    public String listaAdmin(Model model) {
        model.addAttribute("productos", productService.listar());
        return "admin/product_list";
    }

    // ✅ Admin: eliminar producto
    @GetMapping("/admin/eliminar/{id}")
    public String eliminarProducto(@PathVariable Long id, Model model) {
        try {
            Product producto = productService.obtenerPorId(id);
            if (producto == null) {
                return "redirect:/productos/admin/lista?error=Producto+no+encontrado";
            }
            productService.eliminar(id);
            return "redirect:/productos/admin/lista?success=Producto+eliminado+exitosamente";
        } catch (Exception e) {
            e.printStackTrace();
            String errorMsg = e.getMessage() != null ? e.getMessage() : "Error desconocido";
            // Si es un error de restricción de clave foránea
            if (errorMsg.contains("foreign key constraint") || errorMsg.contains("violates foreign key")) {
                return "redirect:/productos/admin/lista?error=No+se+puede+eliminar+el+producto+porque+tiene+pedidos+o+comentarios+asociados";
            }
            return "redirect:/productos/admin/lista?error=Error+al+eliminar+producto:+" + errorMsg.replace(" ", "+");
        }
    }
}
