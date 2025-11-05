package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Order;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.io.File;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    /**
     * Envía un correo de confirmación de pedido con la factura adjunta
     */
    public void enviarCorreoConfirmacionPedido(Order pedido, String rutaFactura) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            // Configurar destinatario y remitente
            helper.setFrom(fromEmail);
            // Usar el email de contacto del formulario, si no existe usar el del usuario registrado
            String emailDestino = pedido.getEmailContacto() != null && !pedido.getEmailContacto().trim().isEmpty() 
                    ? pedido.getEmailContacto().trim() 
                    : pedido.getUsuario().getEmail();
            helper.setTo(emailDestino);
            helper.setSubject("Confirmación de Pedido #" + pedido.getId() + " - ColombiArepas");

            // Cuerpo del correo en HTML
            String cuerpoCorreo = construirCuerpoCorreo(pedido);
            helper.setText(cuerpoCorreo, true);

            // Adjuntar factura PDF
            if (rutaFactura != null && !rutaFactura.isEmpty()) {
                File archivoFactura = new File(rutaFactura);
                if (archivoFactura.exists()) {
                    FileSystemResource file = new FileSystemResource(archivoFactura);
                    helper.addAttachment("Factura_" + pedido.getId() + ".pdf", file);
                    log.info("Factura adjunta: {}", rutaFactura);
                } else {
                    log.warn("El archivo de factura no existe: {}", rutaFactura);
                }
            }

            // Enviar correo
            mailSender.send(message);
            log.info("Correo de confirmación enviado exitosamente a: {}", emailDestino);

        } catch (MessagingException e) {
            log.error("Error al enviar el correo de confirmación: {}", e.getMessage(), e);
            // No lanzamos la excepción para que el pedido se complete aunque falle el envío del correo
        } catch (Exception e) {
            log.error("Error inesperado al enviar correo: {}", e.getMessage(), e);
        }
    }

    /**
     * Envía un correo de confirmación de entrega con botón para confirmar recepción
     */
    public void enviarCorreoConfirmacionEntrega(Order pedido, String tokenConfirmacion, String urlBase) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            // Configurar destinatario y remitente
            helper.setFrom(fromEmail);
            String emailDestino = pedido.getEmailContacto() != null && !pedido.getEmailContacto().trim().isEmpty() 
                    ? pedido.getEmailContacto().trim() 
                    : pedido.getUsuario().getEmail();
            helper.setTo(emailDestino);
            helper.setSubject("✅ Tu pedido #" + pedido.getId() + " ha sido entregado - ColombiArepas");

            // Construir URL de confirmación
            String urlConfirmacion = urlBase + "/pedido/confirmar-entrega?token=" + tokenConfirmacion;

            // Cuerpo del correo en HTML
            String cuerpoCorreo = construirCuerpoCorreoEntrega(pedido, urlConfirmacion);
            helper.setText(cuerpoCorreo, true);

            // Enviar correo
            mailSender.send(message);
            log.info("Correo de confirmación de entrega enviado exitosamente a: {}", emailDestino);

        } catch (MessagingException e) {
            log.error("Error al enviar el correo de confirmación de entrega: {}", e.getMessage(), e);
        } catch (Exception e) {
            log.error("Error inesperado al enviar correo de entrega: {}", e.getMessage(), e);
        }
    }

    /**
     * Construye el cuerpo del correo de confirmación de entrega en HTML
     */
    private String construirCuerpoCorreoEntrega(Order pedido, String urlConfirmacion) {
        StringBuilder html = new StringBuilder();

        html.append("<!DOCTYPE html>");
        html.append("<html lang='es'>");
        html.append("<head>");
        html.append("<meta charset='UTF-8'>");
        html.append("<meta name='viewport' content='width=device-width, initial-scale=1.0'>");
        html.append("<style>");
        html.append("body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }");
        html.append(".container { max-width: 600px; margin: 0 auto; padding: 20px; }");
        html.append(".header { background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }");
        html.append(".header h1 { color: white; margin: 0; font-size: 28px; }");
        html.append(".content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }");
        html.append(".info-box { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #4caf50; }");
        html.append(".info-box h3 { margin-top: 0; color: #2e7d32; }");
        html.append(".btn-confirmar { display: inline-block; background: #4caf50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 20px 0; text-align: center; }");
        html.append(".btn-confirmar:hover { background: #45a049; }");
        html.append(".footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }");
        html.append(".pedido-info { background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 15px 0; }");
        html.append("</style>");
        html.append("</head>");
        html.append("<body>");
        html.append("<div class='container'>");
        
        // Header
        html.append("<div class='header'>");
        html.append("<h1>✅ ¡Tu pedido ha sido entregado!</h1>");
        html.append("</div>");
        
        // Content
        html.append("<div class='content'>");
        html.append("<p style='font-size: 16px;'>Hola <strong>").append(pedido.getNombre() != null ? pedido.getNombre() : "Cliente").append("</strong>,</p>");
        html.append("<p>Nos complace informarte que tu pedido <strong>#").append(pedido.getId()).append("</strong> ha sido entregado exitosamente.</p>");
        
        // Info del pedido
        html.append("<div class='pedido-info'>");
        html.append("<p style='margin: 5px 0;'><strong>Número de Pedido:</strong> #").append(pedido.getId()).append("</p>");
        html.append("<p style='margin: 5px 0;'><strong>Fecha de Entrega:</strong> ").append(java.time.LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))).append("</p>");
        html.append("<p style='margin: 5px 0;'><strong>Total:</strong> $").append(pedido.getTotal() != null ? pedido.getTotal().toString() : "0").append("</p>");
        html.append("</div>");
        
        // Botón de confirmación
        html.append("<div style='text-align: center; margin: 30px 0;'>");
        html.append("<p style='font-size: 16px; margin-bottom: 20px;'>Por favor, confirma que recibiste tu pedido correctamente:</p>");
        html.append("<a href='").append(urlConfirmacion).append("' class='btn-confirmar' style='display: inline-block; background: #4caf50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;'>✅ Confirmo Entrega de las Arepas</a>");
        html.append("</div>");
        
        html.append("<p style='color: #666; font-size: 14px; margin-top: 20px;'>Si el botón no funciona, copia y pega este enlace en tu navegador:</p>");
        html.append("<p style='color: #2196f3; font-size: 12px; word-break: break-all;'>").append(urlConfirmacion).append("</p>");
        
        html.append("<p style='margin-top: 30px;'>Gracias por confiar en <strong>ColombiArepas</strong>.</p>");
        html.append("<p>¡Esperamos que disfrutes de tus arepas!</p>");
        
        // Footer
        html.append("<div class='footer'>");
        html.append("<p>ColombiArepas - Arepas Artesanales</p>");
        html.append("<p>Este es un correo automático, por favor no responder.</p>");
        html.append("</div>");
        
        html.append("</div>");
        html.append("</div>");
        html.append("</body>");
        html.append("</html>");

        return html.toString();
    }

    /**
     * Construye el cuerpo del correo en HTML
     */
    private String construirCuerpoCorreo(Order pedido) {
        StringBuilder html = new StringBuilder();

        html.append("<!DOCTYPE html>");
        html.append("<html lang='es'>");
        html.append("<head>");
        html.append("<meta charset='UTF-8'>");
        html.append("<meta name='viewport' content='width=device-width, initial-scale=1.0'>");
        html.append("<style>");
        html.append("body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }");
        html.append(".container { max-width: 600px; margin: 0 auto; padding: 20px; }");
        html.append(".header { background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }");
        html.append(".header h1 { color: #8B4513; margin: 0; font-size: 28px; }");
        html.append(".content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }");
        html.append(".info-box { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #FFA500; }");
        html.append(".info-box h3 { margin-top: 0; color: #FFA500; }");
        html.append(".product-table { width: 100%; border-collapse: collapse; margin: 20px 0; }");
        html.append(".product-table th, .product-table td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }");
        html.append(".product-table th { background: #FFD700; color: #8B4513; font-weight: bold; }");
        html.append(".total { text-align: right; font-size: 20px; font-weight: bold; color: #FFA500; margin-top: 20px; }");
        html.append(".footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }");
        html.append("</style>");
        html.append("</head>");
        html.append("<body>");
        html.append("<div class='container'>");

        // Header
        html.append("<div class='header'>");
        html.append("<h1>🍽️ ColombiArepas</h1>");
        html.append("<p style='color: white; font-size: 18px; margin: 10px 0 0 0;'>¡Pedido Confirmado!</p>");
        html.append("</div>");

        // Contenido
        html.append("<div class='content'>");
        String nombreCompleto = (pedido.getNombre() != null && !pedido.getNombre().isEmpty()) 
                ? pedido.getNombre() + (pedido.getApellidos() != null && !pedido.getApellidos().isEmpty() ? " " + pedido.getApellidos() : "")
                : pedido.getUsuario().getNombre();
        html.append("<p>Estimado/a <strong>").append(nombreCompleto).append("</strong>,</p>");
        html.append("<p>¡Gracias por tu compra! Tu pedido ha sido confirmado y está siendo procesado.</p>");

        // Información del pedido
        html.append("<div class='info-box'>");
        html.append("<h3>📋 Información del Pedido</h3>");
        html.append("<p><strong>Número de Pedido:</strong> #").append(pedido.getId()).append("</p>");
        html.append("<p><strong>Fecha:</strong> ").append(
                pedido.getFecha().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))
        ).append("</p>");
        html.append("<p><strong>Total:</strong> $").append(pedido.getTotal()).append("</p>");
        html.append("</div>");

        // Información de pago
        html.append("<div class='info-box'>");
        html.append("<h3>💳 Información de Pago</h3>");
        html.append("<p><strong>Método de Pago:</strong> ").append(pedido.getMetodoPago() != null ? pedido.getMetodoPago() : "N/A").append("</p>");
        
        // Información de tarjeta (para todos los métodos de pago)
        if (pedido.getNumeroTarjeta() != null && !pedido.getNumeroTarjeta().isEmpty()) {
            if (pedido.getTipoTarjeta() != null && !pedido.getTipoTarjeta().isEmpty()) {
                html.append("<p><strong>Tipo de Tarjeta:</strong> ").append(pedido.getTipoTarjeta()).append("</p>");
            }
            html.append("<p><strong>Tarjeta:</strong> <code style='background: #f0f0f0; padding: 4px 8px; border-radius: 4px; font-weight: bold;'>").append(pedido.getNumeroTarjeta()).append("</code></p>");
            if (pedido.getNombreTarjeta() != null && !pedido.getNombreTarjeta().isEmpty()) {
                html.append("<p><strong>Titular:</strong> ").append(pedido.getNombreTarjeta()).append("</p>");
            }
        }
        
        if (pedido.getBanco() != null && !pedido.getBanco().isEmpty()) {
            html.append("<p><strong>Banco:</strong> ").append(pedido.getBanco()).append("</p>");
        }
        if (pedido.getReferenciaPago() != null && !pedido.getReferenciaPago().isEmpty()) {
            html.append("<p><strong>Referencia de Pago:</strong> <code style='background: #f0f0f0; padding: 4px 8px; border-radius: 4px;'>").append(pedido.getReferenciaPago()).append("</code></p>");
        }
        String estadoPagoEmoji = "Aprobado".equals(pedido.getEstadoPago()) ? "✅" : "⏳";
        html.append("<p><strong>Estado del Pago:</strong> ").append(estadoPagoEmoji).append(" ").append(pedido.getEstadoPago() != null ? pedido.getEstadoPago() : "Pendiente").append("</p>");
        html.append("</div>");

        // Información de entrega
        html.append("<div class='info-box'>");
        html.append("<h3>🚚 Información de Entrega</h3>");
        html.append("<p><strong>Dirección:</strong> ").append(pedido.getDireccion() != null ? pedido.getDireccion() : "N/A").append("</p>");
        if (pedido.getApartamento() != null && !pedido.getApartamento().isEmpty()) {
            html.append("<p><strong>Apartamento/Oficina:</strong> ").append(pedido.getApartamento()).append("</p>");
        }
        if (pedido.getBarrio() != null && !pedido.getBarrio().isEmpty()) {
            html.append("<p><strong>Barrio:</strong> ").append(pedido.getBarrio()).append("</p>");
        }
        html.append("<p><strong>Ciudad:</strong> ").append(pedido.getCiudad() != null ? pedido.getCiudad() : "N/A").append("</p>");
        html.append("<p><strong>Teléfono:</strong> ").append(pedido.getTelefono() != null ? pedido.getTelefono() : "N/A").append("</p>");
        if (pedido.getServicioDomicilio() != null && !pedido.getServicioDomicilio().isEmpty()) {
            html.append("<p><strong>Servicio de Domicilio:</strong> ").append(pedido.getServicioDomicilio()).append("</p>");
        }
        String estadoPedidoEmoji = "Entregado".equals(pedido.getEstadoPedido()) ? "✅" : "🚚";
        html.append("<p><strong>Estado del Pedido:</strong> ").append(estadoPedidoEmoji).append(" ").append(pedido.getEstadoPedido() != null ? pedido.getEstadoPedido() : "En preparación").append("</p>");
        html.append("</div>");

        // Productos
        html.append("<div class='info-box'>");
        html.append("<h3>🛒 Productos del Pedido</h3>");
        html.append("<table class='product-table'>");
        html.append("<thead>");
        html.append("<tr>");
        html.append("<th>Cantidad</th>");
        html.append("<th>Producto</th>");
        html.append("<th>Precio Unit.</th>");
        html.append("<th>Subtotal</th>");
        html.append("</tr>");
        html.append("</thead>");
        html.append("<tbody>");

        for (var item : pedido.getItems()) {
            html.append("<tr>");
            html.append("<td>").append(item.getCantidad()).append("</td>");
            html.append("<td>").append(item.getProducto().getNombre()).append("</td>");
            html.append("<td>$").append(item.getProducto().getPrecio()).append("</td>");
            html.append("<td>$").append(item.getSubtotal()).append("</td>");
            html.append("</tr>");
        }

        html.append("</tbody>");
        html.append("</table>");
        html.append("<div class='total'>Total: $").append(pedido.getTotal()).append("</div>");
        html.append("</div>");

        html.append("<p><strong>📎 Adjunto encontrarás la factura en formato PDF.</strong></p>");
        html.append("<p>Si tienes alguna pregunta o inquietud, no dudes en contactarnos.</p>");

        html.append("</div>"); // cierra content

        // Footer
        html.append("<div class='footer'>");
        html.append("<p>Gracias por elegir ColombiArepas</p>");
        html.append("<p>Arepas artesanales 100% colombianas</p>");
        html.append("<p>Email: colombiaarepas622@gmail.com</p>");
        html.append("</div>");

        html.append("</div>"); // cierra container
        html.append("</body>");
        html.append("</html>");

        return html.toString();
    }
}

