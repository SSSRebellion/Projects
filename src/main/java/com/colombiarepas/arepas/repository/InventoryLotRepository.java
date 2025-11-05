package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.InventoryLot;
import com.colombiarepas.arepas.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryLotRepository extends JpaRepository<InventoryLot, Long> {
    
    @Query("SELECT l FROM InventoryLot l WHERE l.producto.id = :productoId ORDER BY l.fechaIngreso ASC")
    List<InventoryLot> findByProductoId(@Param("productoId") Long productoId);
    
    List<InventoryLot> findByProductoOrderByFechaIngresoAsc(Product producto);
    
    Optional<InventoryLot> findByNumeroLote(String numeroLote);
    
    @Query("SELECT l FROM InventoryLot l WHERE l.fechaVencimiento <= :fecha AND l.cantidad > 0 ORDER BY l.fechaVencimiento ASC")
    List<InventoryLot> findLotesPorVencer(LocalDate fecha);
    
    @Query("SELECT l FROM InventoryLot l WHERE l.fechaVencimiento <= :fecha AND l.cantidad > 0")
    List<InventoryLot> findLotesVencidos(LocalDate fecha);
}

