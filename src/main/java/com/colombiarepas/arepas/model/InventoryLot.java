package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;

/**
 * Modelo para gestionar lotes de inventario con control FIFO
 */
@Entity
@Data
@Table(name = "inventory_lots")
public class InventoryLot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id", nullable = true)
    private Product producto;

    @Column(nullable = false, unique = true)
    private String numeroLote; // Número único del lote

    private Integer cantidad; // Cantidad en este lote

    @Column(nullable = false)
    private LocalDate fechaVencimiento; // Fecha de vencimiento del lote

    @Column(nullable = false)
    private LocalDate fechaIngreso; // Fecha en que ingresó el lote

    private String notas; // Notas adicionales sobre el lote
}

