package com.colombiarepas.arepas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * DTO para reporte financiero por producto
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductoFinancieroDTO {
    private Long productoId;
    private String productoNombre;
    private Integer cantidadVendida;
    private BigDecimal ingresoTotal;
    private BigDecimal costoUnitario;
    private BigDecimal costoTotalProduccion;
    private BigDecimal utilidadTotal;
    private BigDecimal margenPorcentual;
}



