package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.InventoryMovement;
import com.colombiarepas.arepas.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface InventoryMovementRepository extends JpaRepository<InventoryMovement, Long> {
    
    List<InventoryMovement> findByProductoIdOrderByFechaDesc(Long productoId);
    
    List<InventoryMovement> findByProductoOrderByFechaDesc(Product producto);
    
    List<InventoryMovement> findByFechaBetween(LocalDateTime inicio, LocalDateTime fin);
    
    @Query("SELECT m FROM InventoryMovement m WHERE m.lote.id = :loteId ORDER BY m.fecha DESC")
    List<InventoryMovement> findByLoteId(@Param("loteId") Long loteId);
}



