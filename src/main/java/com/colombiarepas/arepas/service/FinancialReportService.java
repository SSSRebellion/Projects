package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.dto.ProductoFinancieroDTO;
import com.colombiarepas.arepas.dto.ResumenFinancieroDTO;
import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.repository.OrderItemRepository;
import com.colombiarepas.arepas.repository.ProduccionRepository;
import com.colombiarepas.arepas.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Servicio para generar reportes financieros
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FinancialReportService {

    private final OrderItemRepository orderItemRepository;
    private final ProduccionRepository produccionRepository;
    private final ProductRepository productRepository;

    /**
     * Genera reporte financiero por día
     */
    @Transactional(readOnly = true)
    public ResumenFinancieroDTO generarReporteDia(LocalDateTime fecha) {
        LocalDateTime inicio = fecha.with(LocalTime.MIN);
        LocalDateTime fin = fecha.with(LocalTime.MAX);
        return generarReporte(inicio, fin, "Día");
    }

    /**
     * Genera reporte financiero por semana
     */
    @Transactional(readOnly = true)
    public ResumenFinancieroDTO generarReporteSemana(LocalDateTime fecha) {
        LocalDateTime inicio = fecha.minusDays(fecha.getDayOfWeek().getValue() - 1).with(LocalTime.MIN);
        LocalDateTime fin = inicio.plusDays(6).with(LocalTime.MAX);
        return generarReporte(inicio, fin, "Semana");
    }

    /**
     * Genera reporte financiero por mes
     */
    @Transactional(readOnly = true)
    public ResumenFinancieroDTO generarReporteMes(int año, int mes) {
        LocalDateTime inicio = LocalDateTime.of(año, mes, 1, 0, 0);
        LocalDateTime fin = inicio.plusMonths(1).minusDays(1).with(LocalTime.MAX);
        return generarReporte(inicio, fin, "Mes");
    }

    /**
     * Genera reporte financiero por año
     */
    @Transactional(readOnly = true)
    public ResumenFinancieroDTO generarReporteAño(int año) {
        LocalDateTime inicio = LocalDateTime.of(año, 1, 1, 0, 0);
        LocalDateTime fin = LocalDateTime.of(año, 12, 31, 23, 59, 59);
        return generarReporte(inicio, fin, "Año");
    }

    /**
     * Genera reporte financiero de todo el tiempo
     */
    @Transactional(readOnly = true)
    public ResumenFinancieroDTO generarReporteTodo() {
        return generarReporte(null, null, "Todo el tiempo");
    }

    /**
     * Genera reporte financiero en un rango de fechas
     */
    @Transactional(readOnly = true)
    public ResumenFinancieroDTO generarReporte(LocalDateTime fechaInicio, LocalDateTime fechaFin, String periodo) {
        log.info("Generando reporte financiero - Periodo: {}, Desde: {}, Hasta: {}", periodo, fechaInicio, fechaFin);

        // Obtener ventas por producto
        List<Object[]> ventasPorProducto;
        if (fechaInicio != null && fechaFin != null) {
            ventasPorProducto = orderItemRepository.findVentasPorProducto(fechaInicio, fechaFin);
        } else {
            ventasPorProducto = orderItemRepository.findVentasPorProductoTodas();
        }

        List<ProductoFinancieroDTO> productosFinancieros = new ArrayList<>();
        BigDecimal totalVentas = BigDecimal.ZERO;
        BigDecimal totalCostos = BigDecimal.ZERO;

        // Procesar cada producto vendido
        for (Object[] venta : ventasPorProducto) {
            Long productoId = ((Number) venta[0]).longValue();
            Integer cantidadVendida = ((Number) venta[1]).intValue();
            BigDecimal ingresoTotal = (BigDecimal) venta[2];

            Product producto = productRepository.findById(productoId).orElse(null);
            if (producto == null) {
                continue;
            }

            // Obtener costo total de producción
            BigDecimal costoTotalProduccion;
            if (fechaInicio != null && fechaFin != null) {
                costoTotalProduccion = produccionRepository.findCostoTotalProduccionPorProductoYFecha(
                    productoId, fechaInicio, fechaFin);
                
                // Obtener cantidad producida para calcular costo proporcional
                Integer cantidadProducida = produccionRepository.findCantidadTotalProducidaPorProductoYFecha(
                    productoId, fechaInicio, fechaFin);
                
                // Calcular costo proporcional basado en cantidad vendida
                BigDecimal costoProporcional = cantidadProducida > 0
                    ? costoTotalProduccion.multiply(BigDecimal.valueOf(cantidadVendida))
                        .divide(BigDecimal.valueOf(cantidadProducida), 2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
                
                costoTotalProduccion = costoProporcional;
            } else {
                costoTotalProduccion = produccionRepository.findCostoTotalProduccionPorProducto(productoId);
                Integer cantidadProducida = produccionRepository.findCantidadTotalProducidaPorProducto(productoId);
                
                // Calcular costo proporcional
                BigDecimal costoProporcional = cantidadProducida > 0
                    ? costoTotalProduccion.multiply(BigDecimal.valueOf(cantidadVendida))
                        .divide(BigDecimal.valueOf(cantidadProducida), 2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
                
                costoTotalProduccion = costoProporcional;
            }

            // Calcular costo unitario promedio
            BigDecimal costoUnitario = costoTotalProduccion.compareTo(BigDecimal.ZERO) > 0 && cantidadVendida > 0
                ? costoTotalProduccion.divide(BigDecimal.valueOf(cantidadVendida), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

            // Calcular utilidad
            BigDecimal utilidadTotal = ingresoTotal.subtract(costoTotalProduccion);

            // Calcular margen porcentual
            BigDecimal margenPorcentual = BigDecimal.ZERO;
            if (ingresoTotal.compareTo(BigDecimal.ZERO) > 0) {
                margenPorcentual = utilidadTotal
                    .multiply(BigDecimal.valueOf(100))
                    .divide(ingresoTotal, 2, RoundingMode.HALF_UP);
            }

            ProductoFinancieroDTO dto = new ProductoFinancieroDTO(
                productoId,
                producto.getNombre(),
                cantidadVendida,
                ingresoTotal,
                costoUnitario,
                costoTotalProduccion,
                utilidadTotal,
                margenPorcentual
            );

            productosFinancieros.add(dto);
            totalVentas = totalVentas.add(ingresoTotal);
            totalCostos = totalCostos.add(costoTotalProduccion);
        }

        // Calcular utilidad neta y rentabilidad
        BigDecimal utilidadNeta = totalVentas.subtract(totalCostos);
        BigDecimal rentabilidadPorcentual = BigDecimal.ZERO;
        if (totalVentas.compareTo(BigDecimal.ZERO) > 0) {
            rentabilidadPorcentual = utilidadNeta
                .multiply(BigDecimal.valueOf(100))
                .divide(totalVentas, 2, RoundingMode.HALF_UP);
        }

        return new ResumenFinancieroDTO(
            productosFinancieros,
            totalVentas,
            totalCostos,
            utilidadNeta,
            rentabilidadPorcentual,
            periodo
        );
    }
}

