package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.*;
import com.colombiarepas.arepas.repository.UserRepository;
import com.colombiarepas.arepas.service.InventoryService;
import com.colombiarepas.arepas.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Controlador para gestión de inventario y lotes
 */
@Controller
@RequestMapping("/admin/inventario")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;
    private final ProductService productService;
    private final UserRepository userRepository;

    /**
     * Listar todos los productos con su inventario y lotes
     */
    @GetMapping("")
    public String listarInventario(Model model) {
        try {
            List<Product> productos = productService.listar();
            
            // Crear un mapa con los lotes de cada producto
            java.util.Map<Long, List<InventoryLot>> lotesPorProducto = new java.util.HashMap<>();
            for (Product producto : productos) {
                try {
                    List<InventoryLot> lotes = inventoryService.getLotesPorProducto(producto.getId());
                    if (lotes == null) {
                        lotes = new java.util.ArrayList<>();
                    }
                    lotesPorProducto.put(producto.getId(), lotes);
                    // Log para depuración
                    System.out.println("Producto ID: " + producto.getId() + " - Lotes encontrados: " + lotes.size());
                } catch (Exception e) {
                    // Si hay error al obtener lotes, usar lista vacía y log del error
                    System.err.println("Error al obtener lotes para producto " + producto.getId() + ": " + e.getMessage());
                    e.printStackTrace();
                    lotesPorProducto.put(producto.getId(), new java.util.ArrayList<>());
                }
            }
            
            model.addAttribute("productos", productos);
            model.addAttribute("lotesPorProducto", lotesPorProducto);
            return "admin/inventory_list";
        } catch (Exception e) {
            model.addAttribute("error", "Error al cargar el inventario: " + e.getMessage());
            e.printStackTrace();
            return "admin/inventory_list";
        }
    }

    /**
     * Mostrar formulario para agregar lote
     */
    @GetMapping("/lote/nuevo/{productoId}")
    public String formNuevoLote(@PathVariable Long productoId, Model model, 
                                 @RequestParam(required = false) String error) {
        try {
            Product producto = productService.obtenerPorId(productoId);
            if (producto == null) {
                return "redirect:/admin/inventario";
            }
            model.addAttribute("producto", producto);
            if (error != null) {
                model.addAttribute("error", error);
            }
            return "admin/inventory_lot_form";
        } catch (Exception e) {
            e.printStackTrace();
            return "redirect:/admin/inventario";
        }
    }

    /**
     * Guardar nuevo lote
     */
    @PostMapping("/lote/guardar")
    public String guardarLote(
            @RequestParam Long productoId,
            @RequestParam String numeroLote,
            @RequestParam Integer cantidad,
            @RequestParam String fechaVencimientoStr,
            @RequestParam(required = false) String notas,
            @AuthenticationPrincipal UserDetails userDetails,
            Model model
    ) {
        try {
            if (userDetails == null) {
                model.addAttribute("error", "Usuario no autenticado");
                return "redirect:/login";
            }

            User usuario = userRepository.findByEmail(userDetails.getUsername());
            if (usuario == null) {
                model.addAttribute("error", "Usuario no encontrado");
                return "redirect:/login";
            }

            LocalDate fechaVencimiento;
            try {
                fechaVencimiento = LocalDate.parse(fechaVencimientoStr);
            } catch (Exception e) {
                model.addAttribute("error", "Fecha inválida. Use el formato YYYY-MM-DD");
                Product producto = productService.obtenerPorId(productoId);
                model.addAttribute("producto", producto);
                return "admin/inventory_lot_form";
            }

            inventoryService.agregarLote(productoId, numeroLote, cantidad, 
                                       fechaVencimiento, notas, usuario);

            return "redirect:/admin/inventario/lote/detalle/" + productoId;
        } catch (RuntimeException e) {
            // Error conocido, redirigir con mensaje
            String errorMsg = java.net.URLEncoder.encode(e.getMessage(), java.nio.charset.StandardCharsets.UTF_8);
            return "redirect:/admin/inventario/lote/nuevo/" + productoId + "?error=" + errorMsg;
        } catch (Exception e) {
            // Error desconocido, mostrar en el formulario
            e.printStackTrace();
            Product producto = productService.obtenerPorId(productoId);
            model.addAttribute("producto", producto);
            model.addAttribute("error", "Error al guardar el lote: " + e.getMessage());
            return "admin/inventory_lot_form";
        }
    }

    /**
     * Ver detalle de lotes de un producto
     */
    @GetMapping("/lote/detalle/{productoId}")
    public String detalleLotes(@PathVariable Long productoId, Model model) {
        try {
            Product producto = productService.obtenerPorId(productoId);
            if (producto == null) {
                model.addAttribute("error", "Producto no encontrado");
                return "redirect:/admin/inventario";
            }

            System.out.println("=== DETALLE DE LOTES - Producto ID: " + productoId + " ===");
            List<InventoryLot> lotes = inventoryService.getLotesPorProducto(productoId);
            System.out.println("Lotes obtenidos: " + (lotes != null ? lotes.size() : "null"));
            if (lotes != null && !lotes.isEmpty()) {
                for (InventoryLot lote : lotes) {
                    System.out.println("  - Lote: " + lote.getNumeroLote() + ", Cantidad: " + lote.getCantidad());
                }
            }
            
            List<InventoryMovement> movimientos = inventoryService.getMovimientos(productoId);
            System.out.println("Movimientos obtenidos: " + (movimientos != null ? movimientos.size() : "null"));

            // Inicializar listas vacías si son null para evitar errores en el template
            if (lotes == null) {
                lotes = new java.util.ArrayList<>();
                System.out.println("Lotes era null, inicializado como lista vacía");
            }
            if (movimientos == null) {
                movimientos = new java.util.ArrayList<>();
            }

            model.addAttribute("producto", producto);
            model.addAttribute("lotes", lotes);
            model.addAttribute("movimientos", movimientos);
            model.addAttribute("lotesCount", lotes.size());

            return "admin/inventory_lot_detail";
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("ERROR en detalleLotes: " + e.getMessage());
            model.addAttribute("error", "Error al cargar el detalle: " + e.getMessage());
            try {
                String errorMsg = java.net.URLEncoder.encode(e.getMessage(), java.nio.charset.StandardCharsets.UTF_8);
                return "redirect:/admin/inventario?error=" + errorMsg;
            } catch (Exception ex) {
                return "redirect:/admin/inventario";
            }
        }
    }
}

