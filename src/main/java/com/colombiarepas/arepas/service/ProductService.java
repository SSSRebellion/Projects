package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CommentRepository commentRepository;
    private final CartItemRepository cartItemRepository;
    private final InventoryMovementRepository inventoryMovementRepository;

    public List<Product> listar() {
        return productRepository.findAll();
    }

    @Transactional
    public Product guardar(Product p) {
        try {
            // Si el producto tiene ID, es una actualización
            if (p.getId() != null) {
                // Cargar el producto existente dentro de la transacción para evitar problemas con relaciones lazy
                Product productoExistente = productRepository.findById(p.getId()).orElse(null);
                if (productoExistente != null) {
                    // Actualizar solo los campos que deben cambiarse
                    productoExistente.setNombre(p.getNombre());
                    productoExistente.setDescripcion(p.getDescripcion());
                    productoExistente.setDescripcionDetallada(p.getDescripcionDetallada());
                    productoExistente.setPrecio(p.getPrecio());
                    productoExistente.setStock(p.getStock());
                    productoExistente.setUnidadesPorPaquete(p.getUnidadesPorPaquete());
                    productoExistente.setImagen(p.getImagen());
                    productoExistente.setImagenMuestra(p.getImagenMuestra());
                    productoExistente.setImagenNutricional(p.getImagenNutricional());
                    
                    // Manejar categoría: asegurar que la categoría esté correctamente asociada
                    // Si p.getCategoria() es null, establecer null explícitamente
                    // Si no es null, usar la referencia del producto que viene del controlador
                    productoExistente.setCategoria(p.getCategoria());
                    
                    // Guardar el producto actualizado
                    // Spring Data JPA hace merge automático de la entidad administrada
                    return productRepository.save(productoExistente);
                } else {
                    // Producto no existe, crear nuevo
                    return productRepository.save(p);
                }
            } else {
                // Nuevo producto
                return productRepository.save(p);
            }
        } catch (Exception e) {
            System.err.println("Error en ProductService.guardar: " + e.getMessage());
            e.printStackTrace();
            if (e.getCause() != null) {
                System.err.println("Causa: " + e.getCause().getMessage());
                e.getCause().printStackTrace();
            }
            throw e;
        }
    }

    public Product obtenerPorId(Long id) {
        return productRepository.findById(id).orElse(null);
    }

    @Transactional
    public void eliminar(Long id) {
        Product producto = obtenerPorId(id);
        if (producto == null) {
            throw new RuntimeException("Producto no encontrado con ID: " + id);
        }
        
        try {
            // Primero eliminar las relaciones que tienen cascade o que podemos eliminar manualmente
            
            // Eliminar comentarios asociados
            try {
                commentRepository.findByProductoId(id).forEach(commentRepository::delete);
            } catch (Exception e) {
                // Si no se pueden eliminar comentarios, continuar
                System.err.println("Advertencia: No se pudieron eliminar algunos comentarios: " + e.getMessage());
            }
            
            // Eliminar items de carrito asociados
            try {
                cartItemRepository.findAll().stream()
                    .filter(item -> item.getProducto() != null && item.getProducto().getId().equals(id))
                    .forEach(cartItemRepository::delete);
            } catch (Exception e) {
                System.err.println("Advertencia: No se pudieron eliminar algunos items de carrito: " + e.getMessage());
            }
            
            // Eliminar lotes de inventario (tienen cascade en Product)
            // Estos deberían eliminarse automáticamente
            
            // Eliminar movimientos de inventario
            try {
                inventoryMovementRepository.findAll().stream()
                    .filter(mov -> mov.getProducto() != null && mov.getProducto().getId().equals(id))
                    .forEach(inventoryMovementRepository::delete);
            } catch (Exception e) {
                System.err.println("Advertencia: No se pudieron eliminar algunos movimientos: " + e.getMessage());
            }
            
            // Los OrderItem NO se pueden eliminar porque están relacionados con pedidos históricos
            // Solo intentamos eliminar si la BD permite (ON DELETE CASCADE)
            
            // Ahora intentar eliminar el producto
            productRepository.deleteById(id);
            productRepository.flush(); // Forzar la ejecución inmediata para detectar errores
            
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            // Error de integridad referencial
            String errorMsg = e.getCause() != null ? e.getCause().getMessage() : e.getMessage();
            if (errorMsg != null && errorMsg.contains("foreign key constraint")) {
                throw new RuntimeException("No se puede eliminar el producto porque tiene pedidos asociados. Los pedidos históricos no pueden eliminarse.", e);
            }
            throw new RuntimeException("No se puede eliminar el producto: " + errorMsg, e);
        } catch (jakarta.persistence.PersistenceException e) {
            // Error de JPA/Hibernate
            String errorMsg = e.getCause() != null ? e.getCause().getMessage() : e.getMessage();
            if (errorMsg != null && (errorMsg.contains("foreign key") || errorMsg.contains("constraint"))) {
                throw new RuntimeException("No se puede eliminar el producto porque tiene relaciones con pedidos históricos que no pueden eliminarse.", e);
            }
            throw new RuntimeException("Error al eliminar el producto: " + errorMsg, e);
        } catch (Exception e) {
            // Cualquier otro error
            String errorMsg = e.getMessage();
            if (errorMsg != null && (errorMsg.contains("foreign key") || errorMsg.contains("constraint"))) {
                throw new RuntimeException("No se puede eliminar el producto porque tiene relaciones con pedidos históricos.", e);
            }
            throw new RuntimeException("Error al eliminar el producto: " + errorMsg, e);
        }
    }

    @Transactional
    public void actualizarStock(Long productoId, Integer cantidad) {
        Product producto = obtenerPorId(productoId);
        if (producto != null) {
            producto.setStock(cantidad);
            guardar(producto);
        }
    }

    /**
     * Obtener productos disponibles para el catálogo (solo los que tienen stock)
     */
    public List<Product> listarDisponibles() {
        return productRepository.findAll().stream()
                .filter(p -> p.getStock() != null && p.getStock() > 0)
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * Búsqueda de productos por texto
     */
    public List<Product> buscar(String query) {
        if (query == null || query.trim().isEmpty()) {
            return listarDisponibles();
        }
        return productRepository.buscarPorNombreODescripcion(query.trim()).stream()
                .filter(p -> p.getStock() != null && p.getStock() > 0)
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * Búsqueda con filtros avanzados
     */
    public List<Product> buscarConFiltros(String query, Long categoriaId, BigDecimal precioMin, BigDecimal precioMax) {
        String queryNormalized = (query != null && !query.trim().isEmpty()) ? query.trim() : null;
        return productRepository.buscarConFiltros(queryNormalized, categoriaId, precioMin, precioMax).stream()
                .filter(p -> p.getStock() != null && p.getStock() > 0)
                .collect(java.util.stream.Collectors.toList());
    }

    public List<Product> listarDisponiblesOld() {
        return productRepository.findAll().stream()
                .filter(Product::isDisponible)
                .collect(java.util.stream.Collectors.toList());
    }
}
