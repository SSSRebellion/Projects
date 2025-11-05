package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Category;
import com.colombiarepas.arepas.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequiredArgsConstructor
@RequestMapping("/categorias")
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping("/admin/lista")
    public String listar(Model model) {
        model.addAttribute("categorias", categoryService.listar());
        return "admin/category_list";
    }

    @GetMapping("/admin/nueva")
    public String nueva(Model model) {
        model.addAttribute("categoria", new Category());
        return "admin/category_form";
    }

    @PostMapping("/admin/guardar")
    public String guardar(@ModelAttribute Category categoria) {
        categoryService.guardar(categoria);
        return "redirect:/categorias/admin/lista";
    }

    @GetMapping("/admin/eliminar/{id}")
    public String eliminar(@PathVariable Long id) {
        categoryService.eliminar(id);
        return "redirect:/categorias/admin/lista";
    }
}
