package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Data
@Table(name = "pedidos")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime fecha = LocalDateTime.now();

    private BigDecimal total;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User usuario;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    private List<OrderItem> items;

    // Campos para domicilio
    private String emailContacto; // Email diferente al de registro
    private String nombre;
    private String apellidos;
    private String documentoCliente; // CC, TI, etc.
    private String direccion;
    private String apartamento;
    private String barrio;
    private String ciudad;
    private String telefono;
    private String servicioDomicilio; // Rappi, Uber Eats, Kick Buttowski
    
    // Campos para pago
    private String metodoPago; // Tarjeta, Banco, Nequi, Daviplata
    private String banco; // Bancolombia, Davivienda, BBVA (si método es Banco)
    
    // Campos para tarjeta (simulación)
    private String numeroTarjeta; // Solo últimos 4 dígitos se guardarán
    private String nombreTarjeta;
    private String fechaVencimiento;
    private String cvv; // No se guardará por seguridad
    private String tipoTarjeta; // Visa, Mastercard, etc.
    
    private String referenciaPago; // Código de transacción generado (ej: AP-784122)
    private String estadoPago = "Pendiente"; // Pendiente, Aprobado, Rechazado
    private String estadoPedido = "En preparación"; // En preparación, Enviado, Entregado, Confirmado por Cliente
    
    private LocalDateTime fechaConfirmacion; // Fecha en que el cliente confirmó la recepción
    private Boolean confirmadoPorCliente = false; // Indica si el cliente confirmó la recepción
    
    @Column(name = "token_confirmacion", length = 100, unique = true)
    private String tokenConfirmacion; // Token único para confirmar desde el email
}
