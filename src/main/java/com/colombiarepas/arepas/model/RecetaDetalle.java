package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;

/**
 * Detalle de una receta - Insumo y cantidad necesaria por unidad de producto
 */
@Entity
@Table(name = "receta_detalles")
@Data
public class RecetaDetalle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receta_id", nullable = false)
    private Receta receta;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "insumo_id", nullable = false)
    private Insumo insumo;

    @Column(name = "cantidad_por_unidad", nullable = false)
    private Double cantidadPorUnidad; // Cantidad de insumo necesaria para 1 unidad de producto

    @Column(columnDefinition = "TEXT")
    private String observaciones; // Notas adicionales sobre este insumo en la receta
}



