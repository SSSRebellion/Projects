package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Controlador para la página principal
 */
@Controller
@RequiredArgsConstructor
public class HomeController {

    private final ProductService productService;

    @GetMapping("/")
    public String home(Model model) {
        // Mostrar solo los primeros 5 productos disponibles en la página principal
        var productosDestacados = productService.listarDisponibles().stream()
                .limit(5)
                .collect(Collectors.toList());
        
        model.addAttribute("productos", productosDestacados);
        
        // Buscar productos de ofertas por imagen
        Optional<Product> ofertaEspecial = productService.listar().stream()
                .filter(p -> p.getImagen() != null && 
                    (p.getImagen().equals("oferta-especial.png") || 
                     p.getImagen().equals("oferta especial.png")))
                .findFirst();
        
        Optional<Product> ofertaTortilla = productService.listar().stream()
                .filter(p -> p.getImagen() != null && p.getImagen().equals("trotilla.jpg"))
                .findFirst();
        
        // Pasar los IDs de las ofertas a la vista
        ofertaEspecial.ifPresent(producto -> model.addAttribute("ofertaEspecialId", producto.getId()));
        ofertaTortilla.ifPresent(producto -> model.addAttribute("ofertaTortillaId", producto.getId()));
        
        return "index";
    }
}

