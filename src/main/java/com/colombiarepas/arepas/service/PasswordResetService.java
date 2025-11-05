package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordResetService {

    private final UserRepository userRepository;
    private final JavaMailSender mailSender;
    private final PasswordEncoder passwordEncoder;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    /**
     * Genera un token de recuperación y envía el correo
     */
    @Transactional
    public boolean solicitarRecuperacion(String email) {
        User usuario = userRepository.findByEmail(email);
        
        if (usuario == null) {
            // Por seguridad, no revelamos si el email existe o no
            log.warn("Intento de recuperación de contraseña para email no registrado: {}", email);
            return true; // Retornamos true para no revelar si el email existe
        }

        // Generar token único
        String token = UUID.randomUUID().toString();
        
        // Establecer expiración (1 hora)
        LocalDateTime expiry = LocalDateTime.now().plusHours(1);
        
        usuario.setResetToken(token);
        usuario.setResetTokenExpiry(expiry);
        userRepository.save(usuario);

        // Enviar correo
        try {
            enviarCorreoRecuperacion(usuario, token);
            log.info("Correo de recuperación enviado a: {}", email);
            return true;
        } catch (Exception e) {
            log.error("Error al enviar correo de recuperación", e);
            return false;
        }
    }

    /**
     * Valida el token y cambia la contraseña
     */
    @Transactional
    public boolean resetearContrasena(String token, String nuevaContrasena) {
        User usuario = userRepository.findUserByResetToken(token);
        
        if (usuario == null) {
            return false;
        }

        // Verificar que el token no haya expirado
        if (usuario.getResetTokenExpiry() == null || 
            usuario.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            log.warn("Token de recuperación expirado para usuario: {}", usuario.getEmail());
            return false;
        }

        // Cambiar contraseña
        usuario.setPassword(passwordEncoder.encode(nuevaContrasena));
        usuario.setResetToken(null);
        usuario.setResetTokenExpiry(null);
        userRepository.save(usuario);

        log.info("Contraseña actualizada para usuario: {}", usuario.getEmail());
        return true;
    }

    /**
     * Verifica si un token es válido
     */
    public boolean validarToken(String token) {
        User usuario = userRepository.findUserByResetToken(token);
        
        if (usuario == null) {
            return false;
        }

        if (usuario.getResetTokenExpiry() == null || 
            usuario.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            return false;
        }

        return true;
    }

    /**
     * Envía el correo con el enlace de recuperación
     */
    private void enviarCorreoRecuperacion(User usuario, String token) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(usuario.getEmail());
        helper.setSubject("Recuperación de Contraseña - ColombiArepas");

        String resetUrl = baseUrl + "/reset-password?token=" + token;
        
        String htmlContent = construirCuerpoCorreoRecuperacion(usuario.getNombre(), resetUrl);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }

    /**
     * Construye el cuerpo del correo de recuperación
     */
    private String construirCuerpoCorreoRecuperacion(String nombre, String resetUrl) {
        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html>");
        html.append("<html>");
        html.append("<head>");
        html.append("<meta charset='UTF-8'>");
        html.append("<style>");
        html.append("body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }");
        html.append(".container { max-width: 600px; margin: 0 auto; padding: 20px; }");
        html.append(".header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }");
        html.append(".content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }");
        html.append(".button { display: inline-block; padding: 15px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }");
        html.append(".footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }");
        html.append("</style>");
        html.append("</head>");
        html.append("<body>");
        html.append("<div class='container'>");
        html.append("<div class='header'>");
        html.append("<h1>🔐 Recuperación de Contraseña</h1>");
        html.append("</div>");
        html.append("<div class='content'>");
        html.append("<p>Hola ").append(nombre != null ? nombre : "Usuario").append(",</p>");
        html.append("<p>Hemos recibido una solicitud para restablecer tu contraseña en <strong>ColombiArepas</strong>.</p>");
        html.append("<p>Haz clic en el siguiente botón para crear una nueva contraseña:</p>");
        html.append("<p style='text-align: center;'><a href='").append(resetUrl).append("' class='button'>Restablecer Contraseña</a></p>");
        html.append("<p>O copia y pega este enlace en tu navegador:</p>");
        html.append("<p style='word-break: break-all; color: #667eea;'>").append(resetUrl).append("</p>");
        html.append("<p><strong>⚠️ Importante:</strong> Este enlace expirará en 1 hora por seguridad.</p>");
        html.append("<p>Si no solicitaste este cambio, puedes ignorar este correo de forma segura.</p>");
        html.append("</div>");
        html.append("<div class='footer'>");
        html.append("<p>© 2025 ColombiArepas. Todos los derechos reservados.</p>");
        html.append("</div>");
        html.append("</div>");
        html.append("</body>");
        html.append("</html>");
        
        return html.toString();
    }
}

