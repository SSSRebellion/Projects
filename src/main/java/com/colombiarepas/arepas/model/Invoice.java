package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "facturas")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime fecha = LocalDateTime.now();

    private String archivoPdf; // nombre del archivo generado

    @OneToOne
    @JoinColumn(name = "pedido_id")
    private Order pedido;
}
