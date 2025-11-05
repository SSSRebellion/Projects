package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Produccion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProduccionRepository extends JpaRepository<Produccion, Long> {
    
    List<Produccion> findByProductoId(Long productoId);
    
    List<Produccion> findByEstado(Produccion.EstadoProduccion estado);
    
    @Query("SELECT p FROM Produccion p WHERE p.fechaProduccion BETWEEN :inicio AND :fin ORDER BY p.fechaProduccion DESC")
    List<Produccion> findByFechaProduccionBetween(@Param("inicio") LocalDateTime inicio, @Param("fin") LocalDateTime fin);
    
    @Query("SELECT p FROM Produccion p ORDER BY p.fechaProduccion DESC")
    List<Produccion> findAllOrderByFechaProduccionDesc();
    
    @Query("SELECT DISTINCT p FROM Produccion p " +
           "LEFT JOIN FETCH p.detalles d " +
           "LEFT JOIN FETCH d.loteInsumo l " +
           "LEFT JOIN FETCH l.insumo i " +
           "LEFT JOIN FETCH l.proveedor " +
           "LEFT JOIN FETCH p.producto " +
           "LEFT JOIN FETCH p.receta " +
           "LEFT JOIN FETCH p.usuario " +
           "WHERE p.id = :id")
    Optional<Produccion> findByIdWithDetalles(@Param("id") Long id);
    
    @Modifying
    @Transactional
    @Query("UPDATE Produccion p SET p.costoTotal = :costoTotal WHERE p.id = :id")
    void actualizarCostoTotal(@Param("id") Long id, @Param("costoTotal") BigDecimal costoTotal);
    
    /**
     * Obtiene el costo total de producción de un producto sumando todas las producciones
     */
    @Query("SELECT COALESCE(SUM(p.costoTotal), 0) FROM Produccion p WHERE p.producto.id = :productoId")
    BigDecimal findCostoTotalProduccionPorProducto(@Param("productoId") Long productoId);
    
    /**
     * Obtiene el costo total de producción de un producto en un rango de fechas
     */
    @Query("SELECT COALESCE(SUM(p.costoTotal), 0) FROM Produccion p " +
           "WHERE p.producto.id = :productoId " +
           "AND p.fechaProduccion >= :fechaInicio AND p.fechaProduccion <= :fechaFin")
    BigDecimal findCostoTotalProduccionPorProductoYFecha(@Param("productoId") Long productoId,
                                                         @Param("fechaInicio") LocalDateTime fechaInicio,
                                                         @Param("fechaFin") LocalDateTime fechaFin);
    
    /**
     * Obtiene la cantidad total producida de un producto
     */
    @Query("SELECT COALESCE(SUM(p.cantidadProducida), 0) FROM Produccion p WHERE p.producto.id = :productoId")
    Integer findCantidadTotalProducidaPorProducto(@Param("productoId") Long productoId);
    
    /**
     * Obtiene la cantidad total producida de un producto en un rango de fechas
     */
    @Query("SELECT COALESCE(SUM(p.cantidadProducida), 0) FROM Produccion p " +
           "WHERE p.producto.id = :productoId " +
           "AND p.fechaProduccion >= :fechaInicio AND p.fechaProduccion <= :fechaFin")
    Integer findCantidadTotalProducidaPorProductoYFecha(@Param("productoId") Long productoId,
                                                           @Param("fechaInicio") LocalDateTime fechaInicio,
                                                           @Param("fechaFin") LocalDateTime fechaFin);
}

