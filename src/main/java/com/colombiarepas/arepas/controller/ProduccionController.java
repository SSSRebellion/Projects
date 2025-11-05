package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.Produccion;
import com.colombiarepas.arepas.model.Receta;
import com.colombiarepas.arepas.model.RecetaDetalle;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.repository.UserRepository;
import com.colombiarepas.arepas.service.LoteInsumoService;
import com.colombiarepas.arepas.service.ProduccionService;
import com.colombiarepas.arepas.service.ProductService;
import com.colombiarepas.arepas.service.RecetaService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/admin/produccion/producciones")
@RequiredArgsConstructor
public class ProduccionController {

    private final ProduccionService produccionService;
    private final ProductService productService;
    private final RecetaService recetaService;
    private final LoteInsumoService loteInsumoService;
    private final UserRepository userRepository;

    @GetMapping("")
    public String listar(Model model) {
        model.addAttribute("producciones", produccionService.listarTodas());
        return "admin/produccion/producciones_list";
    }

    @GetMapping("/nuevo")
    public String formNuevo(@RequestParam(required = false) Long productoId, Model model) {
        model.addAttribute("productos", productService.listar());
        if (productoId != null) {
            Product producto = productService.obtenerPorId(productoId);
            if (producto != null) {
                model.addAttribute("productoSeleccionado", producto);
                Receta receta = recetaService.obtenerPorProducto(productoId);
                model.addAttribute("receta", receta);
                if (receta != null) {
                    model.addAttribute("costoEstimado", recetaService.calcularCostoEstimado(receta.getId()));
                    
                    // Calcular stock disponible por lotes para cada insumo de la receta
                    java.util.Map<Long, Double> stockDisponiblePorLotes = new java.util.HashMap<>();
                    for (RecetaDetalle detalle : receta.getDetalles()) {
                        Long insumoId = detalle.getInsumo().getId();
                        double stockDisponible = loteInsumoService.listarLotesDisponiblesPorInsumo(insumoId)
                            .stream()
                            .mapToDouble(lote -> lote.getCantidadDisponible() != null ? lote.getCantidadDisponible() : 0.0)
                            .sum();
                        stockDisponiblePorLotes.put(insumoId, stockDisponible);
                    }
                    model.addAttribute("stockDisponiblePorLotes", stockDisponiblePorLotes);
                }
            }
        }
        return "admin/produccion/produccion_form";
    }

    @PostMapping("/registrar")
    public String registrar(
            @RequestParam Long productoId,
            @RequestParam Integer cantidad,
            @RequestParam(required = false) String observaciones,
            @AuthenticationPrincipal UserDetails userDetails,
            RedirectAttributes redirectAttributes) {
        try {
            // Validar que existe receta
            Receta receta = recetaService.obtenerPorProducto(productoId);
            if (receta == null) {
                redirectAttributes.addFlashAttribute("error", 
                    "No existe una receta para este producto. Debe crear la receta primero.");
                return "redirect:/admin/produccion/producciones/nuevo?productoId=" + productoId;
            }

            // Validar stock antes de mostrar el formulario (validación adicional)
            String errorStock = recetaService.validarStockDisponible(receta.getId(), cantidad);
            if (errorStock != null) {
                redirectAttributes.addFlashAttribute("error", "Stock insuficiente:\n" + errorStock);
                return "redirect:/admin/produccion/producciones/nuevo?productoId=" + productoId;
            }

            // Obtener usuario
            Long usuarioId = null;
            if (userDetails != null) {
                User usuario = userRepository.findByEmail(userDetails.getUsername());
                if (usuario != null) {
                    usuarioId = usuario.getId();
                }
            }

            Produccion produccion = produccionService.registrarProduccion(
                productoId, cantidad, usuarioId, observaciones
            );

            redirectAttributes.addFlashAttribute("success", 
                String.format("Producción registrada exitosamente. Se produjeron %d unidades.", cantidad));
            return "redirect:/admin/produccion/producciones/ver/" + produccion.getId();
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
            return "redirect:/admin/produccion/producciones/nuevo?productoId=" + productoId;
        }
    }

    @GetMapping("/ver/{id}")
    public String ver(@PathVariable Long id, Model model) {
        try {
            Produccion produccion = produccionService.obtenerPorId(id);
            if (produccion == null) {
                model.addAttribute("error", "Producción no encontrada");
                return "redirect:/admin/produccion/producciones";
            }
            
            // Debug: imprimir información
            System.out.println("=== DEBUG PRODUCCIÓN ===");
            System.out.println("Producción ID: " + produccion.getId());
            System.out.println("Detalles: " + (produccion.getDetalles() != null ? produccion.getDetalles().size() : "null"));
            if (produccion.getDetalles() != null) {
                for (int i = 0; i < produccion.getDetalles().size(); i++) {
                    var detalle = produccion.getDetalles().get(i);
                    System.out.println("Detalle " + i + ": LoteInsumo=" + (detalle.getLoteInsumo() != null ? detalle.getLoteInsumo().getId() : "null"));
                    if (detalle.getLoteInsumo() != null) {
                        System.out.println("  - Insumo: " + (detalle.getLoteInsumo().getInsumo() != null ? detalle.getLoteInsumo().getInsumo().getNombre() : "null"));
                    }
                }
            }
            System.out.println("Costo Total: " + produccion.getCostoTotal());
            System.out.println("========================");
            
            // Asegurar que las relaciones estén cargadas
            if (produccion.getDetalles() != null) {
                produccion.getDetalles().size(); // Forzar carga lazy
                for (var detalle : produccion.getDetalles()) {
                    if (detalle.getLoteInsumo() != null) {
                        detalle.getLoteInsumo().getInsumo(); // Forzar carga lazy
                        detalle.getLoteInsumo().getProveedor(); // Forzar carga lazy
                    }
                }
            }
            
            // Calcular stock del producto antes y después
            Integer stockProductoAntes = produccion.getProducto() != null && produccion.getProducto().getStock() != null ? 
                produccion.getProducto().getStock() - produccion.getCantidadProducida() : 0;
            Integer stockProductoDespues = produccion.getProducto() != null && produccion.getProducto().getStock() != null ? 
                produccion.getProducto().getStock() : 0;
            
            model.addAttribute("produccion", produccion);
            model.addAttribute("stockProductoAntes", stockProductoAntes);
            model.addAttribute("stockProductoDespues", stockProductoDespues);
            return "admin/produccion/produccion_detail";
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("error", "Error al cargar la producción: " + e.getMessage());
            return "redirect:/admin/produccion/producciones";
        }
    }
}

