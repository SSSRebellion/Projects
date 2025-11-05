package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.service.PasswordResetService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
@RequiredArgsConstructor
@Slf4j
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    /**
     * Muestra el formulario de "Olvidé mi contraseña"
     */
    @GetMapping("/forgot-password")
    public String mostrarFormularioOlvido(Model model) {
        return "forgot-password";
    }

    /**
     * Procesa la solicitud de recuperación
     */
    @PostMapping("/forgot-password")
    public String solicitarRecuperacion(@RequestParam String email, Model model) {
        boolean exito = passwordResetService.solicitarRecuperacion(email);
        
        if (exito) {
            model.addAttribute("mensaje", "Si el email está registrado, recibirás un correo con las instrucciones para restablecer tu contraseña.");
            model.addAttribute("tipo", "success");
        } else {
            model.addAttribute("mensaje", "Hubo un error al procesar tu solicitud. Por favor, intenta nuevamente.");
            model.addAttribute("tipo", "error");
        }
        
        return "forgot-password";
    }

    /**
     * Muestra el formulario para restablecer la contraseña
     */
    @GetMapping("/reset-password")
    public String mostrarFormularioReset(@RequestParam String token, Model model) {
        boolean tokenValido = passwordResetService.validarToken(token);
        
        if (!tokenValido) {
            model.addAttribute("error", "El enlace de recuperación es inválido o ha expirado. Por favor, solicita uno nuevo.");
            return "reset-password-error";
        }
        
        model.addAttribute("token", token);
        return "reset-password";
    }

    /**
     * Procesa el cambio de contraseña
     */
    @PostMapping("/reset-password")
    public String resetearContrasena(
            @RequestParam String token,
            @RequestParam String password,
            @RequestParam String confirmPassword,
            Model model) {
        
        // Validar que las contraseñas coincidan
        if (!password.equals(confirmPassword)) {
            model.addAttribute("error", "Las contraseñas no coinciden.");
            model.addAttribute("token", token);
            return "reset-password";
        }

        // Validar longitud mínima
        if (password.length() < 6) {
            model.addAttribute("error", "La contraseña debe tener al menos 6 caracteres.");
            model.addAttribute("token", token);
            return "reset-password";
        }

        // Intentar resetear la contraseña
        boolean exito = passwordResetService.resetearContrasena(token, password);
        
        if (exito) {
            model.addAttribute("mensaje", "Tu contraseña ha sido restablecida exitosamente. Ahora puedes iniciar sesión.");
            return "reset-password-success";
        } else {
            model.addAttribute("error", "El enlace de recuperación es inválido o ha expirado. Por favor, solicita uno nuevo.");
            return "reset-password-error";
        }
    }
}



