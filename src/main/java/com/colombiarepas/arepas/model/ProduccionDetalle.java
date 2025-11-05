package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

/**
 * Detalle de insumos utilizados en una producción
 */
@Entity
@Table(name = "produccion_detalles")
@Data
public class ProduccionDetalle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "produccion_id", nullable = false)
    private Produccion produccion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lote_insumo_id", nullable = false)
    private LoteInsumo loteInsumo;

    @Column(nullable = false)
    private Double cantidadUtilizada; // Cantidad del lote utilizada

    @Column(name = "costo_unitario", precision = 10, scale = 2)
    private BigDecimal costoUnitario; // Costo unitario del lote al momento de la producción

    @Column(name = "costo_total", precision = 10, scale = 2)
    private BigDecimal costoTotal; // costoUnitario * cantidadUtilizada
    
    // Registro histórico de stocks
    @Column(name = "cantidad_lote_antes")
    private Double cantidadLoteAntes; // Cantidad disponible del lote antes de la producción
    
    @Column(name = "cantidad_lote_despues")
    private Double cantidadLoteDespues; // Cantidad disponible del lote después de la producción
    
    @Column(name = "stock_insumo_antes")
    private Double stockInsumoAntes; // Stock del insumo antes de la producción
    
    @Column(name = "stock_insumo_despues")
    private Double stockInsumoDespues; // Stock del insumo después de la producción
}

