package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategoriaId(Long categoriaId);
    Optional<Product> findByImagen(String imagen);
    
    // Búsqueda por nombre o descripción
    @Query("SELECT p FROM Product p WHERE " +
           "LOWER(p.nombre) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.descripcion) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Product> buscarPorNombreODescripcion(@Param("query") String query);
    
    // Búsqueda con filtros
    @Query("SELECT p FROM Product p WHERE " +
           "(:query IS NULL OR LOWER(p.nombre) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(p.descripcion) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:categoriaId IS NULL OR p.categoria.id = :categoriaId) AND " +
           "(:precioMin IS NULL OR p.precio >= :precioMin) AND " +
           "(:precioMax IS NULL OR p.precio <= :precioMax)")
    List<Product> buscarConFiltros(
            @Param("query") String query,
            @Param("categoriaId") Long categoriaId,
            @Param("precioMin") BigDecimal precioMin,
            @Param("precioMax") BigDecimal precioMax);
}
