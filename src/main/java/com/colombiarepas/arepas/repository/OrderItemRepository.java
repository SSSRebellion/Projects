package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    @Query("SELECT oi.producto.id, SUM(oi.cantidad) as totalVendido " +
           "FROM OrderItem oi " +
           "JOIN oi.pedido p " +
           "WHERE p.fecha >= :fechaInicio AND p.fecha <= :fechaFin " +
           "GROUP BY oi.producto.id " +
           "ORDER BY totalVendido DESC")
    List<Object[]> findProductosMasVendidos(@Param("fechaInicio") LocalDateTime fechaInicio, 
                                            @Param("fechaFin") LocalDateTime fechaFin);
    
    /**
     * Obtiene ventas por producto en un rango de fechas
     * Retorna: [productoId, cantidadTotal, ingresoTotal]
     */
    @Query("SELECT oi.producto.id, SUM(oi.cantidad) as cantidadTotal, SUM(oi.subtotal) as ingresoTotal " +
           "FROM OrderItem oi " +
           "JOIN oi.pedido p " +
           "WHERE p.fecha >= :fechaInicio AND p.fecha <= :fechaFin " +
           "GROUP BY oi.producto.id")
    List<Object[]> findVentasPorProducto(@Param("fechaInicio") LocalDateTime fechaInicio, 
                                         @Param("fechaFin") LocalDateTime fechaFin);
    
    /**
     * Obtiene todas las ventas por producto (sin filtro de fecha)
     */
    @Query("SELECT oi.producto.id, SUM(oi.cantidad) as cantidadTotal, SUM(oi.subtotal) as ingresoTotal " +
           "FROM OrderItem oi " +
           "GROUP BY oi.producto.id")
    List<Object[]> findVentasPorProductoTodas();
}
