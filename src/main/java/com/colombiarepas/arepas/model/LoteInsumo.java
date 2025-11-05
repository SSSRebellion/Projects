package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Entidad para gestionar lotes de insumos con control FIFO
 */
@Entity
@Table(name = "lotes_insumos")
@Data
public class LoteInsumo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "insumo_id", nullable = false)
    private Insumo insumo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proveedor_id", nullable = false)
    private Proveedor proveedor;

    @Column(name = "cantidad_inicial", nullable = false)
    private Double cantidadInicial;

    @Column(name = "cantidad_disponible", nullable = false)
    private Double cantidadDisponible;

    @Column(name = "costo_unitario", nullable = false, precision = 10, scale = 2)
    private BigDecimal costoUnitario;

    @Column(name = "fecha_compra", nullable = false)
    private LocalDate fechaCompra;

    @Column(name = "fecha_vencimiento")
    private LocalDate fechaVencimiento; // nullable para insumos no perecederos

    @Column(name = "numero_lote", length = 50)
    private String numeroLote; // Número de lote del proveedor

    /**
     * Verifica si el lote está próximo a vencer (menos de 30 días)
     */
    public boolean estaPorVencer() {
        if (fechaVencimiento == null || !insumo.getPerecedero()) {
            return false;
        }
        return fechaVencimiento.isBefore(LocalDate.now().plusDays(30)) 
            && !fechaVencimiento.isBefore(LocalDate.now());
    }

    /**
     * Verifica si el lote está vencido
     */
    public boolean estaVencido() {
        if (fechaVencimiento == null || !insumo.getPerecedero()) {
            return false;
        }
        return fechaVencimiento.isBefore(LocalDate.now());
    }

    /**
     * Obtiene los días restantes para vencimiento
     */
    public Long getDiasRestantes() {
        if (fechaVencimiento == null || !insumo.getPerecedero()) {
            return null;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(), fechaVencimiento);
    }
}



