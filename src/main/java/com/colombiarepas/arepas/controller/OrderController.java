package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Cart;
import com.colombiarepas.arepas.model.CartItem;
import com.colombiarepas.arepas.model.Invoice;
import com.colombiarepas.arepas.model.Order;
import com.colombiarepas.arepas.model.OrderItem;
import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.service.CartService;
import com.colombiarepas.arepas.service.EmailService;
import com.colombiarepas.arepas.service.InvoiceService;
import com.colombiarepas.arepas.service.OrderService;
import com.colombiarepas.arepas.service.PaymentService;
import com.colombiarepas.arepas.service.ProductService;
import com.colombiarepas.arepas.service.UserService;

import lombok.RequiredArgsConstructor;

import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.io.File;
import java.util.function.Consumer;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Controller
@RequiredArgsConstructor
public class OrderController {

    private final CartService cartService;
    private final OrderService orderService;
    private final UserService userService;
    private final InvoiceService invoiceService;
    private final ProductService productService;
    private final com.colombiarepas.arepas.service.InventoryService inventoryService;
    private final EmailService emailService;
    private final PaymentService paymentService;

    // ✅ Mostrar todos los pedidos del usuario
    @GetMapping("/mis-pedidos")
    public String misPedidos(Authentication auth, Model model) {
        User usuario = userService.findByEmail(auth.getName());
        List<Order> pedidos = orderService.findByUsuarioId(usuario.getId());
        
        // Ordenar por fecha descendente (más recientes primero)
        pedidos.sort((p1, p2) -> p2.getFecha().compareTo(p1.getFecha()));
        
        model.addAttribute("pedidos", pedidos);
        model.addAttribute("usuario", usuario);
        
        return "mis_pedidos";
    }

    // ✅ Mostrar resumen de compra antes de confirmar
    @GetMapping("/pedido/resumen")
    public String mostrarResumen(Authentication auth, Model model) {

        User usuario = userService.findByEmail(auth.getName());
        Cart carrito = cartService.obtenerCarrito(usuario.getId());

        model.addAttribute("carrito", carrito);
        model.addAttribute("total", carrito.getTotal());

        return "order_resumen"; // HTML con el resumen (lo puedes crear después)
    }

    // ✅ Confirmar pedido (POST con datos de domicilio)
    @PostMapping(value = "/pedido/confirmar")
    public String confirmarPedidoPost(
            Authentication auth,
            @RequestParam(required = false, defaultValue = "") String nombre,
            @RequestParam(required = false, defaultValue = "") String apellidos,
            @RequestParam(required = false, defaultValue = "") String emailContacto,
            @RequestParam(required = false, defaultValue = "") String documentoCliente,
            @RequestParam(required = false, defaultValue = "") String direccion,
            @RequestParam(required = false, defaultValue = "") String apartamento,
            @RequestParam(required = false, defaultValue = "") String barrio,
            @RequestParam(required = false, defaultValue = "") String ciudad,
            @RequestParam(required = false, defaultValue = "") String telefono,
            @RequestParam(required = false) String servicioDomicilio,
            @RequestParam(required = false, defaultValue = "") String metodoPago,
            @RequestParam(required = false, defaultValue = "") String banco,
            @RequestParam(required = false, defaultValue = "") String numeroTarjeta,
            @RequestParam(required = false, defaultValue = "") String nombreTarjeta,
            @RequestParam(required = false, defaultValue = "") String fechaVencimiento,
            @RequestParam(required = false, defaultValue = "") String cvv,
            @RequestParam(required = false, defaultValue = "") String tipoTarjeta,
            Model model) {

        // Obtener usuario y carrito una sola vez
        User usuario = userService.findByEmail(auth.getName());
        Cart carrito = cartService.obtenerCarrito(usuario.getId());
        
        // Función auxiliar para retornar error con carrito
        Consumer<String> setError = (mensaje) -> {
            model.addAttribute("error", mensaje);
            model.addAttribute("carrito", carrito);
            model.addAttribute("total", carrito != null ? carrito.getTotal() : null);
        };

        // Validar que los campos requeridos no estén vacíos
        if (nombre == null || nombre.trim().isEmpty() ||
            apellidos == null || apellidos.trim().isEmpty() ||
            emailContacto == null || emailContacto.trim().isEmpty() ||
            documentoCliente == null || documentoCliente.trim().isEmpty() ||
            direccion == null || direccion.trim().isEmpty() || 
            barrio == null || barrio.trim().isEmpty() ||
            ciudad == null || ciudad.trim().isEmpty() || 
            telefono == null || telefono.trim().isEmpty() ||
            metodoPago == null || metodoPago.trim().isEmpty()) {
            setError.accept("Por favor, completa todos los campos requeridos marcados con *.");
            return "order_resumen";
        }

        // Validar formato de email
        if (emailContacto != null && !emailContacto.trim().isEmpty()) {
            String emailRegex = "^[A-Za-z0-9+_.-]+@(.+)$";
            if (!emailContacto.matches(emailRegex)) {
                setError.accept("El formato del email de contacto no es válido.");
                return "order_resumen";
            }
        }

        // Validar banco si método de pago es Banco
        if ("Banco".equals(metodoPago) && (banco == null || banco.trim().isEmpty())) {
            setError.accept("Por favor, selecciona un banco.");
            return "order_resumen";
        }

        // Validar campos de tarjeta para todos los métodos de pago
        if (metodoPago != null && !metodoPago.trim().isEmpty()) {
            if (numeroTarjeta == null || numeroTarjeta.trim().isEmpty() ||
                nombreTarjeta == null || nombreTarjeta.trim().isEmpty() ||
                fechaVencimiento == null || fechaVencimiento.trim().isEmpty() ||
                cvv == null || cvv.trim().isEmpty() ||
                tipoTarjeta == null || tipoTarjeta.trim().isEmpty()) {
                setError.accept("Por favor, completa todos los datos de la tarjeta.");
                return "order_resumen";
            }
            
            // Validar formato de número de tarjeta
            String numeroTarjetaLimpio = numeroTarjeta.replaceAll("\\s", "");
            if (numeroTarjetaLimpio.length() < 13 || numeroTarjetaLimpio.length() > 19) {
                setError.accept("El número de tarjeta debe tener entre 13 y 19 dígitos.");
                return "order_resumen";
            }
            
            // Validar formato de CVV
            if (cvv.length() < 3 || cvv.length() > 4 || !cvv.matches("\\d+")) {
                setError.accept("El CVV debe tener 3 o 4 dígitos numéricos.");
                return "order_resumen";
            }
        }

        if (carrito == null || carrito.getItems().isEmpty()) {
            model.addAttribute("error", "Tu carrito está vacío.");
            return "cart";
        }

        // Validar inventario antes de confirmar
        StringBuilder errores = new StringBuilder();
        for (CartItem item : carrito.getItems()) {
            if (item.getProducto().getStock() < item.getCantidad()) {
                errores.append("No hay suficiente stock de ").append(item.getProducto().getNombre())
                        .append(" (disponible: ").append(item.getProducto().getStock())
                        .append(", solicitado: ").append(item.getCantidad()).append(")\n");
            }
        }

        if (errores.length() > 0) {
            model.addAttribute("error", errores.toString());
            model.addAttribute("carrito", carrito);
            return "cart";
        }

        // Generar referencia de pago
        String referenciaPago = paymentService.generarReferenciaPago();
        
        // Simular procesamiento de pago (siempre aprueba en simulación)
        boolean pagoAprobado = paymentService.procesarPago(metodoPago, banco, referenciaPago);

        // Crear pedido con datos de domicilio
        Order pedido = new Order();
        pedido.setFecha(LocalDateTime.now());
        pedido.setUsuario(usuario);
        pedido.setTotal(carrito.getTotal());
        pedido.setNombre(nombre != null ? nombre.trim() : "");
        pedido.setApellidos(apellidos != null ? apellidos.trim() : "");
        pedido.setEmailContacto(emailContacto != null ? emailContacto.trim() : "");
        pedido.setDocumentoCliente(documentoCliente != null ? documentoCliente.trim() : "");
        pedido.setDireccion(direccion != null ? direccion.trim() : "");
        pedido.setApartamento(apartamento != null && !apartamento.trim().isEmpty() ? apartamento.trim() : null);
        pedido.setBarrio(barrio != null ? barrio.trim() : "");
        pedido.setCiudad(ciudad != null ? ciudad.trim() : "");
        pedido.setTelefono(telefono != null ? telefono.trim() : "");
        pedido.setServicioDomicilio(servicioDomicilio != null && !servicioDomicilio.trim().isEmpty() ? servicioDomicilio.trim() : null);
        
        // Datos de pago
        pedido.setMetodoPago(metodoPago != null ? metodoPago.trim() : "");
        pedido.setBanco(banco != null && !banco.trim().isEmpty() ? banco.trim() : null);
        
        // Datos de tarjeta (para todos los métodos de pago)
        if (metodoPago != null && !metodoPago.trim().isEmpty() && numeroTarjeta != null && !numeroTarjeta.trim().isEmpty()) {
            // Guardar solo los últimos 4 dígitos por seguridad
            String numeroTarjetaLimpio = numeroTarjeta.replaceAll("\\s", "");
            String ultimos4 = numeroTarjetaLimpio.length() >= 4 
                    ? numeroTarjetaLimpio.substring(numeroTarjetaLimpio.length() - 4) 
                    : numeroTarjetaLimpio;
            pedido.setNumeroTarjeta("**** **** **** " + ultimos4);
            pedido.setNombreTarjeta(nombreTarjeta != null ? nombreTarjeta.trim().toUpperCase() : "");
            pedido.setFechaVencimiento(fechaVencimiento != null ? fechaVencimiento.trim() : "");
            // No guardamos CVV por seguridad
            pedido.setTipoTarjeta(tipoTarjeta != null ? tipoTarjeta.trim() : "");
        }
        
        pedido.setReferenciaPago(referenciaPago);
        pedido.setEstadoPago(pagoAprobado ? "Aprobado" : "Pendiente");
        pedido.setEstadoPedido("En preparación");

        // Asegurar que la lista de items esté vacía inicialmente
        pedido.setItems(new ArrayList<>());

        // Guardar pedido PRIMERO (sin items) para obtener el ID
        try {
            pedido = orderService.guardarPedido(pedido);
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("error", "Error al guardar el pedido: " + e.getMessage());
            model.addAttribute("carrito", carrito);
            model.addAttribute("total", carrito != null ? carrito.getTotal() : null);
            return "order_resumen";
        }

        // Ahora que el pedido tiene ID, crear y asociar los items
        List<OrderItem> itemsPedido = new ArrayList<>();
        
        for (CartItem itemCarrito : carrito.getItems()) {
            OrderItem oi = new OrderItem();
            
            // IMPORTANTE: Asociar al pedido que ya tiene ID
            oi.setPedido(pedido);
            
            // Obtener producto fresco de la BD
            Product producto = productService.obtenerPorId(itemCarrito.getProducto().getId());
            if (producto == null) {
                model.addAttribute("error", "El producto " + itemCarrito.getProducto().getNombre() + " ya no está disponible.");
                model.addAttribute("carrito", carrito);
                model.addAttribute("total", carrito != null ? carrito.getTotal() : null);
                return "order_resumen";
            }
            
            oi.setProducto(producto);
            oi.setCantidad(itemCarrito.getCantidad());
            oi.setSubtotal(itemCarrito.getSubtotal());
            itemsPedido.add(oi);
        }
        
        // Asociar items al pedido (ahora el pedido ya tiene ID)
        pedido.setItems(itemsPedido);
        
        // Guardar pedido nuevamente con los items (cascade guardará los items)
        try {
            pedido = orderService.guardarPedido(pedido);
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("error", "Error al guardar los items del pedido: " + e.getMessage());
            model.addAttribute("carrito", carrito);
            model.addAttribute("total", carrito != null ? carrito.getTotal() : null);
            return "order_resumen";
        }

        // Ahora actualizar inventario usando FIFO después de que el pedido esté guardado
        for (OrderItem oi : pedido.getItems()) {
            try {
                inventoryService.retirarStockFIFO(oi.getProducto().getId(), oi.getCantidad(), 
                                                 usuario, "Venta - Pedido #" + pedido.getId());
            } catch (Exception e) {
                // Si hay error con FIFO, usar método tradicional como respaldo
                e.printStackTrace();
                Product producto = oi.getProducto();
                if (producto.getStock() != null && producto.getStock() >= oi.getCantidad()) {
                    producto.setStock(producto.getStock() - oi.getCantidad());
                    productService.guardar(producto);
                }
            }
        }

        // Vaciar carrito
        cartService.limpiarCarrito(carrito.getId());

        // Generar factura PDF
        Invoice factura = null;
        String rutaFactura = null;
        try {
            factura = invoiceService.generarFactura(pedido);
            rutaFactura = factura.getArchivoPdf();
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("error", "Pedido creado, pero hubo un error generando la factura.");
        }

        // Enviar correo de confirmación con la factura adjunta
        if (rutaFactura != null && !rutaFactura.isEmpty()) {
            try {
                emailService.enviarCorreoConfirmacionPedido(pedido, rutaFactura);
            } catch (Exception e) {
                // No mostramos error al usuario si falla el envío del correo
                // El pedido ya está confirmado
                System.err.println("Error al enviar correo: " + e.getMessage());
            }
        }

        model.addAttribute("pedido", pedido);
        model.addAttribute("factura", factura);

        return "order_confirmado";
    }

    // ✅ Actualizar servicio de domicilio
    @PostMapping("/pedido/actualizar-servicio/{orderId}")
    public String actualizarServicioDomicilio(
            @PathVariable Long orderId,
            @RequestParam String servicioDomicilio,
            Authentication auth,
            Model model) {

        Order pedido = orderService.findById(orderId);
        
        if (pedido == null || !pedido.getUsuario().getEmail().equals(auth.getName())) {
            model.addAttribute("error", "Pedido no encontrado.");
            return "redirect:/pedido/resumen";
        }

        pedido.setServicioDomicilio(servicioDomicilio);
        orderService.guardarPedido(pedido);

        // Generar factura si no existe
        Invoice factura = invoiceService.findByOrderId(orderId);
        if (factura == null) {
            try {
                factura = invoiceService.generarFactura(pedido);
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        model.addAttribute("pedido", pedido);
        model.addAttribute("factura", factura);
        model.addAttribute("mensaje", "Servicio de domicilio actualizado: " + servicioDomicilio);

        return "order_confirmado";
    }

    // ✅ Descargar factura PDF
    // Confirmar recepción del pedido por el cliente (desde la web)
    @PostMapping("/pedido/confirmar-recepcion/{orderId}")
    public String confirmarRecepcion(@PathVariable Long orderId, Authentication auth, RedirectAttributes redirectAttributes) {
        User usuario = userService.findByEmail(auth.getName());
        Order pedido = orderService.confirmarRecepcionPorCliente(orderId, usuario.getId());
        
        if (pedido != null) {
            redirectAttributes.addFlashAttribute("success", "¡Gracias! Has confirmado que recibiste tu pedido.");
        } else {
            redirectAttributes.addFlashAttribute("error", "No se pudo confirmar la recepción. Verifica que el pedido esté en estado 'Entregado'.");
        }
        
        return "redirect:/mis-pedidos";
    }

    // Confirmar recepción desde el email (público, usa token)
    @GetMapping("/pedido/confirmar-entrega")
    public String confirmarEntregaDesdeEmail(@RequestParam String token, Model model) {
        Order pedido = orderService.confirmarRecepcionPorToken(token);
        
        if (pedido != null) {
            model.addAttribute("pedido", pedido);
            model.addAttribute("confirmado", true);
            model.addAttribute("mensaje", "¡Gracias! Has confirmado que recibiste tu pedido #" + pedido.getId() + " correctamente.");
        } else {
            model.addAttribute("confirmado", false);
            model.addAttribute("error", "El enlace de confirmación no es válido o ya fue utilizado. Por favor, contacta con el administrador.");
        }
        
        return "order_confirmacion_entrega";
    }

    @GetMapping("/pedido/descargar-factura/{orderId}")
    public ResponseEntity<FileSystemResource> descargarFactura(@PathVariable Long orderId) {

        Invoice invoice = invoiceService.findByOrderId(orderId);

        if (invoice == null) {
            return ResponseEntity.notFound().build();
        }

        File archivo = new File(invoice.getArchivoPdf());

        if (!archivo.exists()) {
            return ResponseEntity.notFound().build();
        }

        FileSystemResource resource = new FileSystemResource(archivo);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + archivo.getName())
                .contentLength(archivo.length())
                .contentType(MediaType.APPLICATION_PDF)
                .body(resource);
    }
}
