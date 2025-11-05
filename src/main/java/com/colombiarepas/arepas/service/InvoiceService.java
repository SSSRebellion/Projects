package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Invoice;
import com.colombiarepas.arepas.model.Order;
import com.colombiarepas.arepas.model.OrderItem;
import com.colombiarepas.arepas.repository.InvoiceRepository;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.File;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;

    @Value("${invoices.path:./invoices}")
    private String invoicesPath;

    public Invoice save(Invoice invoice) {
        return invoiceRepository.save(invoice);
    }

    public Invoice findByOrderId(Long orderId) {
        return invoiceRepository.findByPedidoId(orderId);
    }

    /**
     * Genera una factura en PDF con el nuevo formato mejorado
     */
    public Invoice generarFactura(Order pedido) throws Exception {
        // Crear directorio si no existe
        File directory = new File(invoicesPath);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        // Nombre del archivo
        String fileName = "factura_" + pedido.getId() + "_" + 
                System.currentTimeMillis() + ".pdf";
        String filePath = invoicesPath + File.separator + fileName;

        // Crear PDF
        PdfWriter writer = new PdfWriter(filePath);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        // Encabezado centrado con emoji - Formato exacto
        document.add(new Paragraph("                 🫓 ColombiArepas 🫓")
                .setFontSize(22)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(10));

        document.add(new Paragraph("             ¡Gracias por tu compra!")
                .setFontSize(16)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20));

        // Línea separadora
        document.add(new Paragraph("-----------------------------------------------------")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10)
                .setMarginBottom(15));

        // Información de factura
        String numeroFactura = String.format("%06d", pedido.getId());
        document.add(new Paragraph("Factura de Venta N°: " + numeroFactura)
                .setFontSize(12)
                .setMarginBottom(5));

        String fechaHora = pedido.getFecha().format(DateTimeFormatter.ofPattern("dd/MM/yyyy - hh:mm a"));
        document.add(new Paragraph("Fecha y Hora: " + fechaHora)
                .setFontSize(12)
                .setMarginBottom(15));

        document.add(new Paragraph("-----------------------------------------------------")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10)
                .setMarginBottom(15));

        // Información del cliente
        String nombreCompleto = (pedido.getNombre() != null && !pedido.getNombre().isEmpty()) 
                ? pedido.getNombre() + (pedido.getApellidos() != null && !pedido.getApellidos().isEmpty() ? " " + pedido.getApellidos() : "")
                : pedido.getUsuario().getNombre();
        
        document.add(new Paragraph("Cliente: " + nombreCompleto)
                .setFontSize(12)
                .setMarginBottom(5));

        String emailFactura = pedido.getEmailContacto() != null && !pedido.getEmailContacto().trim().isEmpty() 
                ? pedido.getEmailContacto() 
                : pedido.getUsuario().getEmail();
        document.add(new Paragraph("Correo: " + emailFactura)
                .setFontSize(12)
                .setMarginBottom(5));

        String documento = pedido.getDocumentoCliente() != null && !pedido.getDocumentoCliente().isEmpty()
                ? pedido.getDocumentoCliente()
                : "N/A";
        document.add(new Paragraph("Documento: " + documento)
                .setFontSize(12)
                .setMarginBottom(15));

        document.add(new Paragraph("-----------------------------------------------------")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10)
                .setMarginBottom(15));

        // Tabla de productos con formato específico
        document.add(new Paragraph("Productos")
                .setFontSize(14)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(10));

        document.add(new Paragraph("-----------------------------------------------------")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10)
                .setMarginBottom(10));

        // Crear tabla con formato específico: | Producto | Cant. | Precio | Total |
        float[] columnWidths = {3.5f, 1f, 1.5f, 1.5f};
        Table table = new Table(UnitValue.createPercentArray(columnWidths));
        
        // Headers con formato de tabla ASCII
        table.addHeaderCell("| Producto").setBold();
        table.addHeaderCell("| Cant.").setBold();
        table.addHeaderCell("| Precio").setBold();
        table.addHeaderCell("| Total |").setBold();

        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItem item : pedido.getItems()) {
            String nombreProducto = item.getProducto().getNombre();
            table.addCell("| " + nombreProducto);
            table.addCell("|   " + String.valueOf(item.getCantidad()) + "   ").setTextAlignment(TextAlignment.CENTER);
            
            // Formatear precio con puntos como separadores de miles
            String precioStr = String.format("%,.0f", item.getProducto().getPrecio().doubleValue()).replace(",", ".");
            table.addCell("| " + precioStr).setTextAlignment(TextAlignment.RIGHT);
            
            BigDecimal itemTotal = item.getSubtotal();
            String totalStr = String.format("%,.0f", itemTotal.doubleValue()).replace(",", ".");
            table.addCell("| " + totalStr + " |").setTextAlignment(TextAlignment.RIGHT);
            
            subtotal = subtotal.add(itemTotal);
        }

        // Agregar línea separadora
        table.addCell("|---------------------------------------------------|").addCell("").addCell("").addCell("");
        
        // Totales
        String subtotalStr = String.format("%,.0f", subtotal.doubleValue()).replace(",", ".");
        table.addCell("|").setBold();
        table.addCell("");
        table.addCell("Subtotal:").setBold().setTextAlignment(TextAlignment.RIGHT);
        table.addCell("                               $" + subtotalStr + " |").setBold().setTextAlignment(TextAlignment.RIGHT);

        String totalStr = String.format("%,.0f", pedido.getTotal().doubleValue()).replace(",", ".");
        table.addCell("|").setBold();
        table.addCell("");
        table.addCell("Total Pagado:").setBold().setTextAlignment(TextAlignment.RIGHT);
        table.addCell("                             $" + totalStr + " |").setBold().setTextAlignment(TextAlignment.RIGHT);

        document.add(table);

        document.add(new Paragraph("-----------------------------------------------------")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10)
                .setMarginTop(15)
                .setMarginBottom(15));

        // Información de pago
        document.add(new Paragraph("Método de Pago: " + (pedido.getMetodoPago() != null ? pedido.getMetodoPago() : "N/A"))
                .setFontSize(12)
                .setMarginBottom(5));

        // Información de tarjeta (para todos los métodos de pago)
        if (pedido.getNumeroTarjeta() != null && !pedido.getNumeroTarjeta().isEmpty()) {
            if (pedido.getTipoTarjeta() != null && !pedido.getTipoTarjeta().isEmpty()) {
                document.add(new Paragraph("Tipo de Tarjeta: " + pedido.getTipoTarjeta())
                        .setFontSize(12)
                        .setMarginBottom(5));
            }
            document.add(new Paragraph("Tarjeta: " + pedido.getNumeroTarjeta())
                    .setFontSize(12)
                    .setMarginBottom(5));
            if (pedido.getNombreTarjeta() != null && !pedido.getNombreTarjeta().isEmpty()) {
                document.add(new Paragraph("Titular: " + pedido.getNombreTarjeta())
                        .setFontSize(12)
                        .setMarginBottom(5));
            }
        }

        if (pedido.getBanco() != null && !pedido.getBanco().isEmpty()) {
            document.add(new Paragraph("Banco: " + pedido.getBanco())
                    .setFontSize(12)
                    .setMarginBottom(5));
        }

        if (pedido.getReferenciaPago() != null && !pedido.getReferenciaPago().isEmpty()) {
            document.add(new Paragraph("Referencia de Pago: " + pedido.getReferenciaPago())
                    .setFontSize(12)
                    .setMarginBottom(5));
        }

        String estadoPagoText = "Estado del Pago: ";
        if ("Aprobado".equals(pedido.getEstadoPago())) {
            estadoPagoText += "✅ Aprobado";
        } else if ("Pendiente".equals(pedido.getEstadoPago())) {
            estadoPagoText += "⏳ Pendiente";
        } else {
            estadoPagoText += pedido.getEstadoPago() != null ? pedido.getEstadoPago() : "N/A";
        }
        document.add(new Paragraph(estadoPagoText)
                .setFontSize(12)
                .setMarginBottom(15));

        document.add(new Paragraph("-----------------------------------------------------")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10)
                .setMarginBottom(15));

        // Estado del pedido - formato específico
        String estadoPedidoText = "Estado del Pedido: ";
        if ("Entregado".equals(pedido.getEstadoPedido())) {
            estadoPedidoText += "✅ Entregado";
        } else if ("En preparación".equals(pedido.getEstadoPedido())) {
            estadoPedidoText += "🚚 En preparación";
        } else if ("Enviado".equals(pedido.getEstadoPedido())) {
            estadoPedidoText += "📦 Enviado";
        } else {
            String estado = pedido.getEstadoPedido() != null ? pedido.getEstadoPedido() : "En preparación";
            estadoPedidoText += "🚚 " + estado;
        }
        document.add(new Paragraph(estadoPedidoText)
                .setFontSize(12)
                .setMarginBottom(5));

        document.add(new Paragraph("Vendedor: Administrador del Sistema")
                .setFontSize(12)
                .setMarginBottom(15));

        document.add(new Paragraph("-----------------------------------------------------")
                .setTextAlignment(TextAlignment.CENTER)
                .setFontSize(10)
                .setMarginBottom(15));

        // Pie de página
        document.add(new Paragraph("Gracias por su compra en ColombiArepas ❤️")
                .setFontSize(14)
                .setBold()
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(10));

        document.add(new Paragraph("¡Esperamos volver a atenderte!")
                .setFontSize(12)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(30));

        document.close();

        // Guardar factura en BD
        Invoice invoice = new Invoice();
        invoice.setPedido(pedido);
        invoice.setArchivoPdf(filePath);
        invoice.setFecha(pedido.getFecha());
        
        return invoiceRepository.save(invoice);
    }
}
