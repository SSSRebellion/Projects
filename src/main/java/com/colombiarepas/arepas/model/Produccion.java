package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Entidad para registrar producciones realizadas
 */
@Entity
@Table(name = "producciones")
@Data
public class Produccion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = false)
    private Product producto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receta_id", nullable = false)
    private Receta receta;

    @Column(nullable = false)
    private Integer cantidadProducida; // Cantidad de unidades producidas

    @Column(name = "costo_total", precision = 10, scale = 2, nullable = false, columnDefinition = "DECIMAL(10,2) DEFAULT 0")
    private BigDecimal costoTotal = BigDecimal.ZERO; // Costo total de los insumos utilizados

    @Column(name = "fecha_produccion", nullable = false)
    private LocalDateTime fechaProduccion = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private User usuario; // Usuario que registró la producción

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoProduccion estado = EstadoProduccion.COMPLETADA;

    @Column(columnDefinition = "TEXT")
    private String observaciones; // Notas sobre la producción

    @OneToMany(mappedBy = "produccion", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ProduccionDetalle> detalles = new ArrayList<>();

    public enum EstadoProduccion {
        COMPLETADA, CANCELADA, PENDIENTE
    }
}

