package com.colombiarepas.arepas.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/politicas")
public class LegalController {

    @GetMapping("/privacidad")
    public String privacidad(Model model) {
        model.addAttribute("titulo", "Política de Privacidad");
        return "legal/privacidad";
    }

    @GetMapping("/terminos")
    public String terminos(Model model) {
        model.addAttribute("titulo", "Términos y Condiciones");
        return "legal/terminos";
    }

    @GetMapping("/envios")
    public String envios(Model model) {
        model.addAttribute("titulo", "Política de Envíos");
        return "legal/envios";
    }

    @GetMapping("/devoluciones")
    public String devoluciones(Model model) {
        model.addAttribute("titulo", "Política de Devoluciones");
        return "legal/devoluciones";
    }
}



