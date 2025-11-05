package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.Receta;
import com.colombiarepas.arepas.model.RecetaDetalle;
import com.colombiarepas.arepas.service.ProductService;
import com.colombiarepas.arepas.service.RecetaService;
import com.colombiarepas.arepas.service.InsumoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/admin/produccion/recetas")
@RequiredArgsConstructor
public class RecetaController {

    private final RecetaService recetaService;
    private final ProductService productService;
    private final InsumoService insumoService;

    @GetMapping("")
    public String listar(Model model) {
        model.addAttribute("recetas", recetaService.listarTodas());
        return "admin/produccion/recetas_list";
    }

    @GetMapping("/nuevo")
    public String formNuevo(@RequestParam(required = false) Long productoId, Model model) {
        Receta receta = new Receta();
        if (productoId != null) {
            Product producto = productService.obtenerPorId(productoId);
            if (producto != null) {
                receta.setProducto(producto);
            }
        }
        model.addAttribute("receta", receta);
        model.addAttribute("productos", productService.listar());
        List<com.colombiarepas.arepas.model.Insumo> insumos = insumoService.listarTodos();
        model.addAttribute("insumos", insumos);
        
        // Crear una lista simple para JavaScript (solo id, nombre, unidad)
        List<Map<String, String>> insumosSimple = new ArrayList<>();
        for (com.colombiarepas.arepas.model.Insumo insumo : insumos) {
            Map<String, String> map = new HashMap<>();
            map.put("id", insumo.getId().toString());
            map.put("nombre", insumo.getNombre());
            map.put("unidad", insumo.getUnidad().getDescripcion());
            insumosSimple.add(map);
        }
        model.addAttribute("insumosSimple", insumosSimple);
        model.addAttribute("detalles", new ArrayList<RecetaDetalle>());
        return "admin/produccion/receta_form";
    }

    @GetMapping("/editar/{id}")
    public String formEditar(@PathVariable Long id, Model model) {
        Receta receta = recetaService.obtenerPorId(id);
        if (receta == null) {
            return "redirect:/admin/produccion/recetas";
        }
        model.addAttribute("receta", receta);
        model.addAttribute("productos", productService.listar());
        List<com.colombiarepas.arepas.model.Insumo> insumos = insumoService.listarTodos();
        model.addAttribute("insumos", insumos);
        
        // Crear una lista simple para JavaScript (solo id, nombre, unidad)
        List<Map<String, String>> insumosSimple = new ArrayList<>();
        for (com.colombiarepas.arepas.model.Insumo insumo : insumos) {
            Map<String, String> map = new HashMap<>();
            map.put("id", insumo.getId().toString());
            map.put("nombre", insumo.getNombre());
            map.put("unidad", insumo.getUnidad().getDescripcion());
            insumosSimple.add(map);
        }
        model.addAttribute("insumosSimple", insumosSimple);
        model.addAttribute("costoEstimado", recetaService.calcularCostoEstimado(id));
        return "admin/produccion/receta_form";
    }

    @GetMapping("/producto/{productoId}")
    public String verPorProducto(@PathVariable Long productoId, Model model) {
        Receta receta = recetaService.obtenerPorProducto(productoId);
        if (receta == null) {
            model.addAttribute("error", "No existe una receta para este producto");
            model.addAttribute("producto", productService.obtenerPorId(productoId));
            return "admin/produccion/receta_no_existe";
        }
        model.addAttribute("receta", receta);
        model.addAttribute("costoEstimado", recetaService.calcularCostoEstimado(receta.getId()));
        return "admin/produccion/receta_detail";
    }

    @PostMapping("/guardar")
    public String guardar(
            @RequestParam Long productoId,
            @RequestParam(required = false) String descripcion,
            @RequestParam(required = false) Long[] insumoIds,
            @RequestParam(required = false) Double[] cantidades,
            @RequestParam(required = false) Long recetaId,
            RedirectAttributes redirectAttributes) {
        try {
            Receta receta = new Receta();
            if (recetaId != null) {
                receta = recetaService.obtenerPorId(recetaId);
                if (receta == null) {
                    throw new RuntimeException("Receta no encontrada");
                }
            }
            
            Product producto = productService.obtenerPorId(productoId);
            if (producto == null) {
                throw new RuntimeException("Producto no encontrado");
            }
            
            receta.setProducto(producto);
            receta.setDescripcion(descripcion);

            List<RecetaDetalle> detalles = new ArrayList<>();
            if (insumoIds != null && cantidades != null) {
                for (int i = 0; i < insumoIds.length; i++) {
                    if (insumoIds[i] != null && cantidades[i] != null && cantidades[i] > 0) {
                        RecetaDetalle detalle = new RecetaDetalle();
                        detalle.setInsumo(insumoService.obtenerPorId(insumoIds[i]));
                        detalle.setCantidadPorUnidad(cantidades[i]);
                        detalles.add(detalle);
                    }
                }
            }

            recetaService.guardar(receta, detalles);
            redirectAttributes.addFlashAttribute("success", "Receta guardada exitosamente");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
            return "redirect:/admin/produccion/recetas/nuevo?productoId=" + productoId;
        }
        return "redirect:/admin/produccion/recetas";
    }
}

