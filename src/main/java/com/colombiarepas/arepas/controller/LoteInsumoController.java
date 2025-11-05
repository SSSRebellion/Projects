package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.LoteInsumo;
import com.colombiarepas.arepas.service.InsumoService;
import com.colombiarepas.arepas.service.LoteInsumoService;
import com.colombiarepas.arepas.service.ProveedorService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.math.BigDecimal;
import java.time.LocalDate;

@Controller
@RequestMapping("/admin/produccion/lotes")
@RequiredArgsConstructor
public class LoteInsumoController {

    private final LoteInsumoService loteService;
    private final InsumoService insumoService;
    private final ProveedorService proveedorService;

    @GetMapping("")
    public String listar(Model model) {
        model.addAttribute("lotes", loteService.listarTodos());
        model.addAttribute("lotesPorVencer", loteService.listarLotesPorVencer(30));
        model.addAttribute("lotesVencidos", loteService.listarLotesVencidos());
        return "admin/produccion/lotes_list";
    }

    @GetMapping("/nuevo")
    public String formNuevo(@RequestParam(required = false) Long insumoId, Model model) {
        model.addAttribute("lote", new LoteInsumo());
        model.addAttribute("insumos", insumoService.listarTodos());
        model.addAttribute("proveedores", proveedorService.listarActivos());
        if (insumoId != null) {
            model.addAttribute("insumoSeleccionado", insumoService.obtenerPorId(insumoId));
        }
        return "admin/produccion/lote_form";
    }

    @PostMapping("/guardar")
    public String guardar(
            @RequestParam Long insumoId,
            @RequestParam Long proveedorId,
            @RequestParam Double cantidadInicial,
            @RequestParam BigDecimal costoUnitario,
            @RequestParam String fechaCompra,
            @RequestParam(required = false) String fechaVencimiento,
            @RequestParam(required = false) String numeroLote,
            RedirectAttributes redirectAttributes) {
        try {
            LocalDate fechaCompraDate = LocalDate.parse(fechaCompra);
            LocalDate fechaVencimientoDate = fechaVencimiento != null && !fechaVencimiento.isEmpty() 
                ? LocalDate.parse(fechaVencimiento) : null;

            loteService.guardar(insumoId, proveedorId, cantidadInicial, costoUnitario, 
                              fechaCompraDate, fechaVencimientoDate, numeroLote);
            redirectAttributes.addFlashAttribute("success", "Lote guardado exitosamente");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
            return "redirect:/admin/produccion/lotes/nuevo?insumoId=" + insumoId;
        }
        return "redirect:/admin/produccion/lotes";
    }

    @GetMapping("/insumo/{insumoId}")
    public String listarPorInsumo(@PathVariable Long insumoId, Model model) {
        model.addAttribute("insumo", insumoService.obtenerPorId(insumoId));
        model.addAttribute("lotes", loteService.listarPorInsumo(insumoId));
        return "admin/produccion/lotes_insumo";
    }
}

