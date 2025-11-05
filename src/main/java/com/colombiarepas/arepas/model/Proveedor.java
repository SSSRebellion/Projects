package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * Entidad para gestionar proveedores de insumos y empaques
 */
@Entity
@Table(name = "proveedores")
@Data
public class Proveedor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String nombre;

    @Column(name = "tipo_identificacion", nullable = false, length = 20)
    private String tipoIdentificacion; // NIT, CC, CE, etc.

    @Column(name = "numero_identificacion", nullable = false, unique = true, length = 50)
    private String numeroIdentificacion;

    @Column(length = 20)
    private String telefono;

    @Column(length = 100)
    private String email;

    @Column(columnDefinition = "TEXT")
    private String direccion;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_proveedor", nullable = false)
    private TipoProveedor tipoProveedor; // MA_PRIMA, EMPAQUE

    @Column(nullable = false)
    private Integer calificacion = 3; // 1-5

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoProveedor estado = EstadoProveedor.ACTIVO;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    public enum TipoProveedor {
        MA_PRIMA("Materia Prima"),
        EMPAQUE("Empaque");

        private final String descripcion;

        TipoProveedor(String descripcion) {
            this.descripcion = descripcion;
        }

        public String getDescripcion() {
            return descripcion;
        }
    }

    public enum EstadoProveedor {
        ACTIVO, INACTIVO
    }
}



