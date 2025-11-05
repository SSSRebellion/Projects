package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.*;
import com.colombiarepas.arepas.repository.OrderItemRepository;
import com.colombiarepas.arepas.repository.OrderRepository;
import com.colombiarepas.arepas.repository.UserRepository;
import com.colombiarepas.arepas.service.InventoryService;
import com.colombiarepas.arepas.service.OrderService;
import com.colombiarepas.arepas.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Controlador para reportes administrativos mejorado con inventario
 */
@Controller
@RequestMapping("/admin/reportes")
@RequiredArgsConstructor
public class ReportController {

    private final OrderService orderService;
    private final ProductService productService;
    private final InventoryService inventoryService;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;
    private final com.colombiarepas.arepas.service.NotificationService notificationService;
    private final com.colombiarepas.arepas.service.InsumoService insumoService;
    private final com.colombiarepas.arepas.service.LoteInsumoService loteInsumoService;
    private final com.colombiarepas.arepas.service.ProveedorService proveedorService;

    /**
     * Panel principal de reportes con dashboard analítico
     */
    @GetMapping("")
    public String panelReportes(Model model) {
        try {
            List<Order> todosLosPedidos = orderService.findAll();
            List<Product> productos = productService.listar();

            // Reporte de ventas (usar todos los pedidos para el cálculo)
            BigDecimal totalVentas = todosLosPedidos.stream()
                    .filter(p -> p.getTotal() != null)
                    .map(Order::getTotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Long totalPedidos = (long) todosLosPedidos.size();
            
            // Ordenar pedidos por fecha descendente (más recientes primero) y limitar a los últimos 10 para mostrar
            List<Order> pedidos = todosLosPedidos.stream()
                    .sorted((p1, p2) -> {
                        if (p1.getFecha() == null && p2.getFecha() == null) return 0;
                        if (p1.getFecha() == null) return 1;
                        if (p2.getFecha() == null) return -1;
                        return p2.getFecha().compareTo(p1.getFecha());
                    })
                    .limit(10)
                    .collect(Collectors.toList());

            // Productos por estado
            List<Product> productosBajoStock = productos.stream()
                    .filter(p -> p.getStock() != null && p.getStock() > 0 && p.getStock() <= 20)
                    .collect(Collectors.toList());

            List<Product> productosAgotados = productos.stream()
                    .filter(p -> p.getStock() == null || p.getStock() == 0)
                    .collect(Collectors.toList());

            // Productos por categoría
            Map<String, Long> productosPorCategoria = productos.stream()
                    .filter(p -> p.getCategoria() != null)
                    .collect(Collectors.groupingBy(
                            p -> p.getCategoria().getNombre(),
                            Collectors.counting()
                    ));

            // Estadísticas de inventario (manejar errores si las tablas no existen)
            InventoryService.InventoryStats stats = null;
            List<InventoryLot> lotesPorVencer = new java.util.ArrayList<>();
            List<InventoryLot> lotesVencidos = new java.util.ArrayList<>();

            try {
                stats = inventoryService.getEstadisticas();
                lotesPorVencer = inventoryService.getLotesPorVencer(7);
                lotesVencidos = inventoryService.getLotesVencidos();
            } catch (Exception e) {
                // Si las tablas de inventario no existen, usar valores por defecto
                e.printStackTrace();
                stats = new InventoryService.InventoryStats(
                    productos.size(),
                    productos.stream().mapToInt(p -> p.getStock() != null ? p.getStock() : 0).sum(),
                    productos.stream().filter(p -> p.getStock() != null && p.getStock() > 20).count(),
                    (long) productosBajoStock.size(),
                    (long) productosAgotados.size(),
                    0
                );
            }

            model.addAttribute("totalVentas", totalVentas);
            model.addAttribute("totalPedidos", totalPedidos);
            model.addAttribute("stats", stats);
            model.addAttribute("productosBajoStock", productosBajoStock);
            model.addAttribute("productosAgotados", productosAgotados);
            model.addAttribute("lotesPorVencer", lotesPorVencer != null ? lotesPorVencer : new java.util.ArrayList<>());
            model.addAttribute("lotesVencidos", lotesVencidos != null ? lotesVencidos : new java.util.ArrayList<>());
            model.addAttribute("productosPorCategoria", productosPorCategoria);
            model.addAttribute("pedidos", pedidos);

            // Ventas diarias y semanales
            LocalDateTime hoy = LocalDateTime.now();
            LocalDateTime inicioDia = hoy.withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime finDia = hoy.withHour(23).withMinute(59).withSecond(59);
            LocalDateTime inicioSemana = inicioDia.minusDays(7);
            
            BigDecimal ventasHoy = orderRepository.sumTotalByFechaBetween(inicioDia, finDia);
            if (ventasHoy == null) ventasHoy = BigDecimal.ZERO;
            Long pedidosHoy = orderRepository.countByFechaBetween(inicioDia, finDia);
            
            BigDecimal ventasSemana = orderRepository.sumTotalByFechaBetween(inicioSemana, finDia);
            if (ventasSemana == null) ventasSemana = BigDecimal.ZERO;
            Long pedidosSemana = orderRepository.countByFechaBetween(inicioSemana, finDia);
            
            model.addAttribute("ventasHoy", ventasHoy);
            model.addAttribute("pedidosHoy", pedidosHoy);
            model.addAttribute("ventasSemana", ventasSemana);
            model.addAttribute("pedidosSemana", pedidosSemana);
            
            // Productos más vendidos (últimos 30 días)
            LocalDateTime inicio30Dias = inicioDia.minusDays(30);
            List<Object[]> productosMasVendidos = orderItemRepository.findProductosMasVendidos(inicio30Dias, finDia);
            List<Map<String, Object>> topProductos = new ArrayList<>();
            for (Object[] row : productosMasVendidos) {
                Long productoId = (Long) row[0];
                Long cantidadVendida = (Long) row[1];
                Product producto = productService.obtenerPorId(productoId);
                if (producto != null) {
                    Map<String, Object> productoData = new HashMap<>();
                    productoData.put("producto", producto);
                    productoData.put("cantidadVendida", cantidadVendida);
                    topProductos.add(productoData);
                }
            }
            model.addAttribute("topProductos", topProductos.stream().limit(10).collect(Collectors.toList()));
            
            // Usuarios nuevos (últimos 30 días)
            // Nota: Necesitaríamos agregar fecha de registro a User, por ahora usamos el total
            Long totalUsuarios = userRepository.countTotalUsuarios();
            if (totalUsuarios == null) totalUsuarios = 0L;
            model.addAttribute("totalUsuarios", totalUsuarios);

            // Notificaciones internas
            Map<String, Object> notificaciones = notificationService.getNotificaciones();
            model.addAttribute("notificaciones", notificaciones);
            model.addAttribute("contadorNotificaciones", notificaciones.get("total"));

            // Métricas de Producción (con manejo de errores si las tablas no existen)
            try {
                List<com.colombiarepas.arepas.model.Insumo> insumosStockBajo = insumoService.listarConStockBajo();
                List<com.colombiarepas.arepas.model.LoteInsumo> lotesInsumosPorVencer = loteInsumoService.listarLotesPorVencer(30);
                List<com.colombiarepas.arepas.model.Proveedor> proveedoresActivos = proveedorService.listarActivos();
                com.colombiarepas.arepas.model.Proveedor mejorProveedor = proveedoresActivos != null && !proveedoresActivos.isEmpty() 
                    ? proveedoresActivos.get(0) : null;

                model.addAttribute("insumosStockBajo", insumosStockBajo != null ? insumosStockBajo : new ArrayList<>());
                model.addAttribute("lotesInsumosPorVencer", lotesInsumosPorVencer != null ? lotesInsumosPorVencer : new ArrayList<>());
                model.addAttribute("mejorProveedor", mejorProveedor);
                model.addAttribute("totalInsumosStockBajo", insumosStockBajo != null ? insumosStockBajo.size() : 0);
                model.addAttribute("totalLotesPorVencer", lotesInsumosPorVencer != null ? lotesInsumosPorVencer.size() : 0);
            } catch (Exception e) {
                // Si las tablas de producción no existen, usar valores por defecto
                model.addAttribute("insumosStockBajo", new ArrayList<>());
                model.addAttribute("lotesInsumosPorVencer", new ArrayList<>());
                model.addAttribute("mejorProveedor", null);
                model.addAttribute("totalInsumosStockBajo", 0);
                model.addAttribute("totalLotesPorVencer", 0);
            }

            return "admin/reports";
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("error", "Error al cargar los reportes: " + e.getMessage());
            return "admin/reports";
        }
    }

    /**
     * Vista de historial de movimientos
     */
    @GetMapping("/movimientos")
    public String historialMovimientos(Model model) {
        List<InventoryMovement> movimientos = inventoryService.getMovimientos(null);
        model.addAttribute("movimientos", movimientos);
        return "admin/inventory_movements";
    }
    
    /**
     * Vista de inventario detallado
     */
    @GetMapping("/inventario")
    public String inventarioDetallado(Model model) {
        List<Product> productos = productService.listar();
        InventoryService.InventoryStats stats = inventoryService.getEstadisticas();
        model.addAttribute("productos", productos);
        model.addAttribute("stats", stats);
        return "admin/inventory_list";
    }
}


