package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Proveedor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProveedorRepository extends JpaRepository<Proveedor, Long> {
    
    Optional<Proveedor> findByNumeroIdentificacion(String numeroIdentificacion);
    
    List<Proveedor> findByEstado(Proveedor.EstadoProveedor estado);
    
    List<Proveedor> findByTipoProveedor(Proveedor.TipoProveedor tipoProveedor);
    
    @Query("SELECT p FROM Proveedor p ORDER BY p.calificacion DESC, p.nombre ASC")
    List<Proveedor> findAllOrderByCalificacionDesc();
    
    @Query("SELECT p FROM Proveedor p WHERE p.estado = 'ACTIVO' ORDER BY p.calificacion DESC")
    List<Proveedor> findActiveOrderByCalificacionDesc();
}



