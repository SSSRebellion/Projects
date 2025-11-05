package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Insumo;
import com.colombiarepas.arepas.service.InsumoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/admin/produccion/insumos")
@RequiredArgsConstructor
public class InsumoController {

    private final InsumoService insumoService;

    @GetMapping("")
    public String listar(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String busqueda,
            Model model) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Insumo> insumos;
        
        if (busqueda != null && !busqueda.trim().isEmpty()) {
            insumos = insumoService.buscar(busqueda, pageable);
        } else {
            insumos = insumoService.listarPaginado(pageable);
        }
        
        model.addAttribute("insumos", insumos);
        model.addAttribute("busqueda", busqueda);
        model.addAttribute("insumosStockBajo", insumoService.listarConStockBajo());
        return "admin/produccion/insumos_list";
    }

    @GetMapping("/nuevo")
    public String formNuevo(Model model) {
        model.addAttribute("insumo", new Insumo());
        return "admin/produccion/insumo_form";
    }

    @GetMapping("/editar/{id}")
    public String formEditar(@PathVariable Long id, Model model) {
        Insumo insumo = insumoService.obtenerPorId(id);
        if (insumo == null) {
            return "redirect:/admin/produccion/insumos";
        }
        model.addAttribute("insumo", insumo);
        return "admin/produccion/insumo_form";
    }

    @PostMapping("/guardar")
    public String guardar(@ModelAttribute Insumo insumo, RedirectAttributes redirectAttributes) {
        try {
            insumoService.guardar(insumo);
            redirectAttributes.addFlashAttribute("success", "Insumo guardado exitosamente");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
            if (insumo.getId() == null) {
                return "redirect:/admin/produccion/insumos/nuevo";
            } else {
                return "redirect:/admin/produccion/insumos/editar/" + insumo.getId();
            }
        }
        return "redirect:/admin/produccion/insumos";
    }

    @PostMapping("/eliminar/{id}")
    public String eliminar(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            insumoService.eliminar(id);
            redirectAttributes.addFlashAttribute("success", "Insumo eliminado exitosamente");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
        }
        return "redirect:/admin/produccion/insumos";
    }
}



