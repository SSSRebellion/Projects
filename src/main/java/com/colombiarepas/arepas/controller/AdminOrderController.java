package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Order;
import com.colombiarepas.arepas.service.EmailService;
import com.colombiarepas.arepas.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/admin/pedidos")
@RequiredArgsConstructor
@Slf4j
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService orderService;
    private final EmailService emailService;
    
    @Value("${app.url-base:http://localhost:8080}")
    private String urlBase;

    /**
     * Muestra el detalle de un pedido con opciones de cambio de estado
     */
    @GetMapping("/{id}")
    public String verDetallePedido(@PathVariable Long id, Model model) {
        Order pedido = orderService.findById(id);
        
        if (pedido == null) {
            return "redirect:/admin/reportes?error=Pedido+no+encontrado";
        }
        
        model.addAttribute("pedido", pedido);
        return "admin/order_detail";
    }

    /**
     * Actualiza el estado del pedido
     */
    @PostMapping("/{id}/actualizar-estado")
    public String actualizarEstadoPedido(
            @PathVariable Long id,
            @RequestParam String nuevoEstado,
            RedirectAttributes redirectAttributes) {
        
        Order pedido = orderService.findById(id);
        
        if (pedido == null) {
            redirectAttributes.addFlashAttribute("error", "Pedido no encontrado");
            return "redirect:/admin/reportes";
        }
        
        // Validar estado válido
        if (nuevoEstado != null && 
            (nuevoEstado.equals("En preparación") || 
             nuevoEstado.equals("Enviado") || 
             nuevoEstado.equals("Entregado"))) {
            
            pedido.setEstadoPedido(nuevoEstado);
            orderService.guardarPedido(pedido);
            
            // Si se marca como "Entregado", generar token y enviar email de confirmación
            if ("Entregado".equals(nuevoEstado) && !pedido.getConfirmadoPorCliente()) {
                try {
                    String token = orderService.generarTokenConfirmacion(id);
                    if (token != null) {
                        emailService.enviarCorreoConfirmacionEntrega(pedido, token, urlBase);
                        log.info("Correo de confirmación de entrega enviado para pedido {}", id);
                        redirectAttributes.addFlashAttribute("success", 
                            "Estado actualizado a 'Entregado' y correo de confirmación enviado al cliente.");
                    }
                } catch (Exception e) {
                    log.error("Error al enviar correo de confirmación de entrega: {}", e.getMessage(), e);
                    redirectAttributes.addFlashAttribute("success", 
                        "Estado actualizado a 'Entregado', pero hubo un error al enviar el correo.");
                }
            } else {
                log.info("Estado del pedido {} actualizado a: {}", id, nuevoEstado);
                redirectAttributes.addFlashAttribute("success", "Estado del pedido actualizado exitosamente a: " + nuevoEstado);
            }
        } else {
            redirectAttributes.addFlashAttribute("error", "Estado inválido");
        }
        
        return "redirect:/admin/pedidos/" + id;
    }

    /**
     * Actualiza el estado del pago
     */
    @PostMapping("/{id}/actualizar-pago")
    public String actualizarEstadoPago(
            @PathVariable Long id,
            @RequestParam String nuevoEstado,
            RedirectAttributes redirectAttributes) {
        
        Order pedido = orderService.findById(id);
        
        if (pedido == null) {
            redirectAttributes.addFlashAttribute("error", "Pedido no encontrado");
            return "redirect:/admin/reportes";
        }
        
        // Validar estado válido
        if (nuevoEstado != null && 
            (nuevoEstado.equals("Pendiente") || 
             nuevoEstado.equals("Aprobado") || 
             nuevoEstado.equals("Rechazado"))) {
            
            Order pedidoActualizado = orderService.actualizarEstadoPago(id, nuevoEstado);
            if (pedidoActualizado != null) {
                log.info("Estado de pago del pedido {} actualizado a: {}", id, nuevoEstado);
                redirectAttributes.addFlashAttribute("success", "Estado de pago actualizado exitosamente a: " + nuevoEstado);
            } else {
                redirectAttributes.addFlashAttribute("error", "No se pudo actualizar el estado de pago");
            }
        } else {
            redirectAttributes.addFlashAttribute("error", "Estado de pago inválido");
        }
        
        return "redirect:/admin/pedidos/" + id;
    }
}

