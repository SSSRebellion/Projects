package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Proveedor;
import com.colombiarepas.arepas.service.ProveedorService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/admin/produccion/proveedores")
@RequiredArgsConstructor
public class ProveedorController {

    private final ProveedorService proveedorService;

    @GetMapping("")
    public String listar(Model model) {
        model.addAttribute("proveedores", proveedorService.listarPorCalificacion());
        return "admin/produccion/proveedores_list";
    }

    @GetMapping("/nuevo")
    public String formNuevo(Model model) {
        model.addAttribute("proveedor", new Proveedor());
        return "admin/produccion/proveedor_form";
    }

    @GetMapping("/editar/{id}")
    public String formEditar(@PathVariable Long id, Model model) {
        Proveedor proveedor = proveedorService.obtenerPorId(id);
        if (proveedor == null) {
            return "redirect:/admin/produccion/proveedores";
        }
        model.addAttribute("proveedor", proveedor);
        return "admin/produccion/proveedor_form";
    }

    @PostMapping("/guardar")
    public String guardar(@ModelAttribute Proveedor proveedor, RedirectAttributes redirectAttributes) {
        try {
            proveedorService.guardar(proveedor);
            redirectAttributes.addFlashAttribute("success", "Proveedor guardado exitosamente");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
            return "redirect:/admin/produccion/proveedores/nuevo";
        }
        return "redirect:/admin/produccion/proveedores";
    }

    @PostMapping("/eliminar/{id}")
    public String eliminar(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            proveedorService.eliminar(id);
            redirectAttributes.addFlashAttribute("success", "Proveedor eliminado exitosamente");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
        }
        return "redirect:/admin/produccion/proveedores";
    }
}



