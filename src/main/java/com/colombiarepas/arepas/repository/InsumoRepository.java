package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Insumo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InsumoRepository extends JpaRepository<Insumo, Long> {
    
    Page<Insumo> findByNombreContainingIgnoreCase(String nombre, Pageable pageable);
    
    List<Insumo> findByCategoria(Insumo.CategoriaInsumo categoria);
    
    @Query("SELECT i FROM Insumo i WHERE i.stockActual < i.stockMinimo ORDER BY (i.stockActual - i.stockMinimo) ASC")
    List<Insumo> findInsumosConStockBajo();
    
    @Query("SELECT i FROM Insumo i WHERE i.nombre LIKE %:busqueda% OR i.categoria = :categoria")
    Page<Insumo> buscarInsumos(@Param("busqueda") String busqueda, @Param("categoria") Insumo.CategoriaInsumo categoria, Pageable pageable);
}



