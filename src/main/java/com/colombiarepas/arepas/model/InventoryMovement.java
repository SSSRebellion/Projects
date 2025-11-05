package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * Modelo para registrar todos los movimientos de inventario
 */
@Entity
@Data
@Table(name = "inventory_movements")
public class InventoryMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = true)
    private Product producto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lote_id")
    private InventoryLot lote;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private User usuario; // Usuario que realizó el movimiento

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MovementType tipo; // ENTRADA o SALIDA

    private Integer cantidad; // Cantidad movida

    private Integer stockAnterior; // Stock antes del movimiento

    private Integer stockNuevo; // Stock después del movimiento

    @Column(nullable = false)
    private LocalDateTime fecha; // Fecha del movimiento

    private String motivo; // Razón del movimiento (compra, venta, ajuste, etc.)

    public enum MovementType {
        ENTRADA,
        SALIDA
    }
}

