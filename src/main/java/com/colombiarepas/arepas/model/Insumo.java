package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * Entidad para gestionar insumos y empaques (materia prima)
 */
@Entity
@Table(name = "insumos")
@Data
public class Insumo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String nombre;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CategoriaInsumo categoria; // INSUMO, EMPAQUE

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private UnidadMedida unidad; // KG, L, U

    @Column(name = "stock_actual", nullable = false)
    private Double stockActual = 0.0;

    @Column(name = "stock_minimo", nullable = false)
    private Double stockMinimo = 0.0;

    @Column(nullable = false)
    private Boolean perecedero = false;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    @OneToMany(mappedBy = "insumo", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private java.util.List<LoteInsumo> lotes = new java.util.ArrayList<>();

    public enum CategoriaInsumo {
        INSUMO("Insumo"),
        EMPAQUE("Empaque");

        private final String descripcion;

        CategoriaInsumo(String descripcion) {
            this.descripcion = descripcion;
        }

        public String getDescripcion() {
            return descripcion;
        }
    }

    public enum UnidadMedida {
        KG("Kilogramos"),
        L("Litros"),
        U("Unidades");

        private final String descripcion;

        UnidadMedida(String descripcion) {
            this.descripcion = descripcion;
        }

        public String getDescripcion() {
            return descripcion;
        }
    }

    /**
     * Verifica si el stock actual está por debajo del mínimo
     */
    public boolean tieneStockBajo() {
        return stockActual < stockMinimo;
    }
}

