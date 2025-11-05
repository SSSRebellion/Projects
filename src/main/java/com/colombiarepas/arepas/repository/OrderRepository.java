package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUsuarioId(Long usuarioId);
    
    @Query("SELECT o FROM Order o LEFT JOIN FETCH o.usuario ORDER BY o.fecha DESC")
    List<Order> findAllWithUsuario();
    
    @Query("SELECT o FROM Order o WHERE o.fecha >= :fechaInicio AND o.fecha <= :fechaFin ORDER BY o.fecha DESC")
    List<Order> findByFechaBetween(@Param("fechaInicio") LocalDateTime fechaInicio, @Param("fechaFin") LocalDateTime fechaFin);
    
    @Query("SELECT SUM(o.total) FROM Order o WHERE o.fecha >= :fechaInicio AND o.fecha <= :fechaFin")
    BigDecimal sumTotalByFechaBetween(@Param("fechaInicio") LocalDateTime fechaInicio, @Param("fechaFin") LocalDateTime fechaFin);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.fecha >= :fechaInicio AND o.fecha <= :fechaFin")
    Long countByFechaBetween(@Param("fechaInicio") LocalDateTime fechaInicio, @Param("fechaFin") LocalDateTime fechaFin);
    
    @Query("SELECT o FROM Order o WHERE o.tokenConfirmacion = :token")
    Optional<Order> findByTokenConfirmacion(@Param("token") String token);
}
