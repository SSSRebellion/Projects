package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    @GetMapping("/login")
    public String login(Model model, @RequestParam(required = false) String mensaje) {
        // Si hay mensaje en los parámetros, decodificarlo y agregarlo al modelo
        if (mensaje != null && !mensaje.trim().isEmpty()) {
            try {
                // Decodificar el mensaje de la URL
                mensaje = java.net.URLDecoder.decode(mensaje, "UTF-8");
            } catch (Exception e) {
                // Si hay error decodificando, reemplazar + por espacios
                mensaje = mensaje.replace("+", " ");
            }
            // Agregar el mensaje al modelo
            model.addAttribute("mensajeLogin", mensaje);
        }
        return "login";
    }

    @GetMapping("/register")
    public String mostrarFormularioRegistro(Model model, @RequestParam(required = false) String mensaje) {
        model.addAttribute("usuario", new User());
        if (mensaje != null) {
            try {
                // Decodificar el mensaje de la URL
                mensaje = java.net.URLDecoder.decode(mensaje, "UTF-8");
            } catch (Exception e) {
                // Si hay error decodificando, usar el mensaje original
            }
            model.addAttribute("mensajeRegistro", mensaje);
        }
        return "register";
    }

    @PostMapping("/register")
    public String registrar(@ModelAttribute("usuario") User usuario, Model model) {
        
        // Validaciones backend
        if (usuario.getNombre() == null || usuario.getNombre().trim().isEmpty()) {
            model.addAttribute("error", "El nombre es requerido.");
            model.addAttribute("usuario", usuario);
            return "register";
        }
        
        if (usuario.getEmail() == null || usuario.getEmail().trim().isEmpty()) {
            model.addAttribute("error", "El email es requerido.");
            model.addAttribute("usuario", usuario);
            return "register";
        }
        
        // Validar formato de email
        String emailRegex = "^[A-Za-z0-9+_.-]+@(.+)$";
        if (!usuario.getEmail().matches(emailRegex)) {
            model.addAttribute("error", "El formato del email no es válido.");
            model.addAttribute("usuario", usuario);
            return "register";
        }
        
        if (usuario.getPassword() == null || usuario.getPassword().trim().isEmpty()) {
            model.addAttribute("error", "La contraseña es requerida.");
            model.addAttribute("usuario", usuario);
            return "register";
        }
        
        // Validar longitud de contraseña
        if (usuario.getPassword().length() < 6) {
            model.addAttribute("error", "La contraseña debe tener al menos 6 caracteres.");
            model.addAttribute("usuario", usuario);
            return "register";
        }
        
        // Validar que el email no esté registrado
        if (userService.findByEmail(usuario.getEmail()) != null) {
            model.addAttribute("error", "El correo ya está registrado.");
            model.addAttribute("usuario", usuario);
            return "register";
        }

        userService.registrarUsuario(usuario);
        model.addAttribute("mensaje", "Registro exitoso. Ya puedes iniciar sesión.");
        return "login";
    }
}
