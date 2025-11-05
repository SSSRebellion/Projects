package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Insumo;
import com.colombiarepas.arepas.model.LoteInsumo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LoteInsumoRepository extends JpaRepository<LoteInsumo, Long> {
    
    List<LoteInsumo> findByInsumo(Insumo insumo);
    
    List<LoteInsumo> findByInsumoOrderByFechaCompraAsc(Insumo insumo);
    
    @Query("SELECT l FROM LoteInsumo l WHERE l.insumo.id = :insumoId AND l.cantidadDisponible > 0 ORDER BY l.fechaCompra ASC")
    List<LoteInsumo> findLotesDisponiblesPorInsumoOrderByFechaCompra(@Param("insumoId") Long insumoId);
    
    @Query("SELECT l FROM LoteInsumo l WHERE l.fechaVencimiento IS NOT NULL AND l.fechaVencimiento <= :fechaLimite AND l.cantidadDisponible > 0")
    List<LoteInsumo> findLotesPorVencer(@Param("fechaLimite") LocalDate fechaLimite);
    
    @Query("SELECT l FROM LoteInsumo l WHERE l.fechaVencimiento IS NOT NULL AND l.fechaVencimiento < :fechaActual AND l.cantidadDisponible > 0")
    List<LoteInsumo> findLotesVencidos(@Param("fechaActual") LocalDate fechaActual);
}



