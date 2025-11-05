package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.*;
import com.colombiarepas.arepas.repository.InventoryLotRepository;
import com.colombiarepas.arepas.repository.InventoryMovementRepository;
import com.colombiarepas.arepas.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Servicio para gestión avanzada de inventario con lotes y FIFO
 */
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryLotRepository lotRepository;
    private final InventoryMovementRepository movementRepository;
    private final ProductRepository productRepository;

    /**
     * Agregar un nuevo lote de inventario (ENTRADA)
     */
    @Transactional
    public InventoryLot agregarLote(Long productoId, String numeroLote, Integer cantidad, 
                                   LocalDate fechaVencimiento, String notas, User usuario) {
        Product producto = productRepository.findById(productoId)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        // Verificar que el número de lote sea único
        if (lotRepository.findByNumeroLote(numeroLote).isPresent()) {
            throw new RuntimeException("El número de lote ya existe: " + numeroLote);
        }

        InventoryLot lote = new InventoryLot();
        lote.setProducto(producto);
        lote.setNumeroLote(numeroLote);
        lote.setCantidad(cantidad);
        lote.setFechaVencimiento(fechaVencimiento);
        lote.setNotas(notas);
        // Establecer fecha de ingreso explícitamente
        lote.setFechaIngreso(LocalDate.now());

        lote = lotRepository.save(lote);

        // Actualizar stock del producto
        Integer stockAnterior = producto.getStock() != null ? producto.getStock() : 0;
        producto.setStock(stockAnterior + cantidad);
        productRepository.save(producto);

        // Registrar movimiento
        registrarMovimiento(producto, lote, usuario, InventoryMovement.MovementType.ENTRADA, 
                          cantidad, stockAnterior, producto.getStock(), "Ingreso de lote: " + numeroLote);

        return lote;
    }

    /**
     * Retirar stock usando FIFO (First In First Out) - SALIDA
     */
    @Transactional
    public void retirarStockFIFO(Long productoId, Integer cantidad, User usuario, String motivo) {
        Product producto = productRepository.findById(productoId)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        if (producto.getStock() == null || producto.getStock() < cantidad) {
            throw new RuntimeException("Stock insuficiente. Disponible: " + 
                                     (producto.getStock() != null ? producto.getStock() : 0));
        }

        // Obtener lotes ordenados por fecha de ingreso (más antiguos primero - FIFO)
        List<InventoryLot> lotes = lotRepository.findByProductoOrderByFechaIngresoAsc(producto)
                .stream()
                .filter(l -> l.getCantidad() != null && l.getCantidad() > 0)
                .collect(Collectors.toList());

        Integer cantidadRestante = cantidad;
        Integer stockAnterior = producto.getStock();

        // Retirar de los lotes más antiguos primero
        for (InventoryLot lote : lotes) {
            if (cantidadRestante <= 0) break;

            Integer cantidadDelLote = Math.min(lote.getCantidad(), cantidadRestante);
            lote.setCantidad(lote.getCantidad() - cantidadDelLote);
            lotRepository.save(lote);

            cantidadRestante -= cantidadDelLote;
        }

        // Actualizar stock del producto
        producto.setStock(producto.getStock() - cantidad);
        productRepository.save(producto);

        // Registrar movimiento
        registrarMovimiento(producto, null, usuario, InventoryMovement.MovementType.SALIDA, 
                          cantidad, stockAnterior, producto.getStock(), motivo);
    }

    /**
     * Obtener lotes próximos a vencer (menos de 7 días)
     */
    public List<InventoryLot> getLotesPorVencer(int dias) {
        try {
            LocalDate fechaLimite = LocalDate.now().plusDays(dias);
            return lotRepository.findLotesPorVencer(fechaLimite);
        } catch (Exception e) {
            // Si las tablas no existen aún, retornar lista vacía
            return new java.util.ArrayList<>();
        }
    }

    /**
     * Obtener lotes vencidos
     */
    public List<InventoryLot> getLotesVencidos() {
        try {
            return lotRepository.findLotesVencidos(LocalDate.now());
        } catch (Exception e) {
            // Si las tablas no existen aún, retornar lista vacía
            return new java.util.ArrayList<>();
        }
    }

    /**
     * Obtener movimientos de inventario de un producto
     * Si productoId es null, retorna todos los movimientos
     */
    public List<InventoryMovement> getMovimientos(Long productoId) {
        if (productoId != null) {
            return movementRepository.findByProductoIdOrderByFechaDesc(productoId);
        } else {
            return movementRepository.findAll();
        }
    }

    /**
     * Obtener movimientos por rango de fechas
     */
    public List<InventoryMovement> getMovimientosPorFecha(LocalDateTime inicio, LocalDateTime fin) {
        return movementRepository.findByFechaBetween(inicio, fin);
    }

    /**
     * Obtener todos los lotes de un producto
     */
    public List<InventoryLot> getLotesPorProducto(Long productoId) {
        return lotRepository.findByProductoId(productoId);
    }

    /**
     * Registrar un movimiento de inventario
     */
    @Transactional
    private void registrarMovimiento(Product producto, InventoryLot lote, User usuario, 
                                    InventoryMovement.MovementType tipo, Integer cantidad,
                                    Integer stockAnterior, Integer stockNuevo, String motivo) {
        InventoryMovement movimiento = new InventoryMovement();
        movimiento.setProducto(producto);
        movimiento.setLote(lote);
        movimiento.setUsuario(usuario);
        movimiento.setTipo(tipo);
        movimiento.setCantidad(cantidad);
        movimiento.setStockAnterior(stockAnterior);
        movimiento.setStockNuevo(stockNuevo);
        // Establecer fecha explícitamente
        movimiento.setFecha(LocalDateTime.now());
        movimiento.setMotivo(motivo);

        movementRepository.save(movimiento);
    }

    /**
     * Obtener estadísticas de inventario
     */
    public InventoryStats getEstadisticas() {
        try {
            List<Product> productos = productRepository.findAll();
            
            long totalProductos = productos.size();
            int totalInventario = productos.stream()
                    .mapToInt(p -> p.getStock() != null ? p.getStock() : 0)
                    .sum();
            
            long productosAltoStock = productos.stream()
                    .filter(p -> p.getStock() != null && p.getStock() > 20)
                    .count();
            
            long productosBajoStock = productos.stream()
                    .filter(p -> p.getStock() != null && p.getStock() > 0 && p.getStock() <= 20)
                    .count();
            
            long productosAgotados = productos.stream()
                    .filter(p -> p.getStock() == null || p.getStock() == 0)
                    .count();

            long lotesPorVencer = 0;
            try {
                lotesPorVencer = getLotesPorVencer(7).size();
            } catch (Exception e) {
                // Si hay error al consultar lotes, usar 0
                lotesPorVencer = 0;
            }
            
            return new InventoryStats(totalProductos, totalInventario, productosAltoStock, 
                                     productosBajoStock, productosAgotados, lotesPorVencer);
        } catch (Exception e) {
            // Si hay error general, retornar estadísticas básicas
            return new InventoryStats(0, 0, 0, 0, 0, 0);
        }
    }

    /**
     * Clase interna para estadísticas
     */
    public static class InventoryStats {
        public final long totalProductos;
        public final int totalInventario;
        public final long productosAltoStock;
        public final long productosBajoStock;
        public final long productosAgotados;
        public final long lotesPorVencer;

        public InventoryStats(long totalProductos, int totalInventario, long productosAltoStock,
                             long productosBajoStock, long productosAgotados, long lotesPorVencer) {
            this.totalProductos = totalProductos;
            this.totalInventario = totalInventario;
            this.productosAltoStock = productosAltoStock;
            this.productosBajoStock = productosBajoStock;
            this.productosAgotados = productosAgotados;
            this.lotesPorVencer = lotesPorVencer;
        }
    }
}

