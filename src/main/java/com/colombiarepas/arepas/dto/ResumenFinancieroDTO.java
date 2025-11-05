package com.colombiarepas.arepas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * DTO para el resumen financiero consolidado
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResumenFinancieroDTO {
    private List<ProductoFinancieroDTO> productos;
    private BigDecimal totalVentas;
    private BigDecimal totalCostos;
    private BigDecimal utilidadNeta;
    private BigDecimal rentabilidadPorcentual;
    private String periodo; // "Día", "Semana", "Mes", "Año", "Todo el tiempo"
}



