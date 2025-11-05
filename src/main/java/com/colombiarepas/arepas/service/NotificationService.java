package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Order;
import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final OrderRepository orderRepository;
    private final ProductService productService;
    private final InventoryService inventoryService;

    /**
     * Obtiene todas las notificaciones para el admin
     */
    public Map<String, Object> getNotificaciones() {
        Map<String, Object> notificaciones = new HashMap<>();
        List<Map<String, Object>> alertas = new ArrayList<>();
        int totalNotificaciones = 0;

        // 1. Pedidos nuevos (últimas 2 horas)
        LocalDateTime hace2Horas = LocalDateTime.now().minusHours(2);
        List<Order> pedidosNuevos = orderRepository.findByFechaBetween(hace2Horas, LocalDateTime.now());
        pedidosNuevos = pedidosNuevos.stream()
                .filter(p -> "Pendiente".equals(p.getEstadoPago()) || "En preparación".equals(p.getEstadoPedido()))
                .collect(java.util.stream.Collectors.toList());
        
        if (!pedidosNuevos.isEmpty()) {
            Map<String, Object> notifPedidos = new HashMap<>();
            notifPedidos.put("tipo", "pedidos_nuevos");
            notifPedidos.put("titulo", "Pedidos Nuevos");
            notifPedidos.put("mensaje", pedidosNuevos.size() + " pedido(s) nuevo(s) pendiente(s) de revisar");
            notifPedidos.put("cantidad", pedidosNuevos.size());
            notifPedidos.put("prioridad", "alta");
            notifPedidos.put("icono", "🛒");
            notifPedidos.put("url", "/admin/pedidos");
            alertas.add(notifPedidos);
            totalNotificaciones += pedidosNuevos.size();
        }

        // 2. Productos con stock bajo
        try {
            List<Product> productos = productService.listar();
            List<Product> productosBajoStock = productos.stream()
                    .filter(p -> p.getStock() != null && p.getStock() > 0 && p.getStock() <= 20)
                    .collect(java.util.stream.Collectors.toList());
            
            if (!productosBajoStock.isEmpty()) {
                Map<String, Object> notifStock = new HashMap<>();
                notifStock.put("tipo", "stock_bajo");
                notifStock.put("titulo", "Stock Bajo");
                notifStock.put("mensaje", productosBajoStock.size() + " producto(s) con stock bajo (≤20 unidades)");
                notifStock.put("cantidad", productosBajoStock.size());
                notifStock.put("prioridad", productosBajoStock.size() > 5 ? "alta" : "media");
                notifStock.put("icono", "⚠️");
                notifStock.put("url", "/admin/inventario");
                alertas.add(notifStock);
                totalNotificaciones += productosBajoStock.size();
            }
        } catch (Exception e) {
            log.error("Error al obtener productos con stock bajo", e);
        }

        // 3. Lotes por vencer
        try {
            List<com.colombiarepas.arepas.model.InventoryLot> lotesPorVencer = inventoryService.getLotesPorVencer(7);
            if (lotesPorVencer != null && !lotesPorVencer.isEmpty()) {
                Map<String, Object> notifVencimiento = new HashMap<>();
                notifVencimiento.put("tipo", "lotes_vencimiento");
                notifVencimiento.put("titulo", "Lotes por Vencer");
                notifVencimiento.put("mensaje", lotesPorVencer.size() + " lote(s) próximo(s) a vencer (≤7 días)");
                notifVencimiento.put("cantidad", lotesPorVencer.size());
                notifVencimiento.put("prioridad", "alta");
                notifVencimiento.put("icono", "⏰");
                notifVencimiento.put("url", "/admin/inventario");
                alertas.add(notifVencimiento);
                totalNotificaciones += lotesPorVencer.size();
            }
        } catch (Exception e) {
            log.error("Error al obtener lotes por vencer", e);
        }

        // 4. Productos agotados
        try {
            List<Product> productos = productService.listar();
            List<Product> productosAgotados = productos.stream()
                    .filter(p -> p.getStock() == null || p.getStock() == 0)
                    .collect(java.util.stream.Collectors.toList());
            
            if (!productosAgotados.isEmpty()) {
                Map<String, Object> notifAgotados = new HashMap<>();
                notifAgotados.put("tipo", "productos_agotados");
                notifAgotados.put("titulo", "Productos Agotados");
                notifAgotados.put("mensaje", productosAgotados.size() + " producto(s) agotado(s)");
                notifAgotados.put("cantidad", productosAgotados.size());
                notifAgotados.put("prioridad", "media");
                notifAgotados.put("icono", "❌");
                notifAgotados.put("url", "/admin/inventario");
                alertas.add(notifAgotados);
                totalNotificaciones += productosAgotados.size();
            }
        } catch (Exception e) {
            log.error("Error al obtener productos agotados", e);
        }

        notificaciones.put("alertas", alertas);
        notificaciones.put("total", totalNotificaciones);
        notificaciones.put("tieneAlertas", totalNotificaciones > 0);

        return notificaciones;
    }

    /**
     * Obtiene solo el contador de notificaciones (para el badge)
     */
    public int getContadorNotificaciones() {
        Map<String, Object> notificaciones = getNotificaciones();
        return (int) notificaciones.get("total");
    }
}

