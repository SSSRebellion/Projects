package com.colombiarepas.arepas.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AboutController {

    @GetMapping("/nosotros")
    public String nosotros(Model model) {
        return "nosotros";
    }
}



