package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.Receta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RecetaRepository extends JpaRepository<Receta, Long> {
    
    Optional<Receta> findByProducto(Product producto);
    
    Optional<Receta> findByProductoId(Long productoId);
    
    @Query("SELECT r FROM Receta r JOIN FETCH r.detalles WHERE r.id = :id")
    Optional<Receta> findByIdWithDetalles(@Param("id") Long id);
    
    @Query("SELECT r FROM Receta r JOIN FETCH r.detalles WHERE r.producto.id = :productoId")
    Optional<Receta> findByProductoIdWithDetalles(@Param("productoId") Long productoId);
}

