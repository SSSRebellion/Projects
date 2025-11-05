package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Entidad para gestionar recetas de producción
 * Asocia un Producto Terminado con sus insumos necesarios
 */
@Entity
@Table(name = "recetas")
@Data
public class Receta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = false, unique = true)
    private Product producto; // Producto terminado

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    @Column(name = "fecha_actualizacion")
    private LocalDateTime fechaActualizacion;

    @Column(columnDefinition = "TEXT")
    private String descripcion; // Descripción de la receta

    @OneToMany(mappedBy = "receta", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<RecetaDetalle> detalles = new ArrayList<>();

    /**
     * Calcula el costo estimado de producción por unidad
     * Nota: Requiere que el servicio calcule esto usando los lotes disponibles
     */
    public java.math.BigDecimal calcularCostoEstimado() {
        // Este método será implementado en el servicio
        // ya que requiere acceso a los lotes disponibles
        return java.math.BigDecimal.ZERO;
    }
}

