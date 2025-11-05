package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Entity
@Data
@Table(name = "productos")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(columnDefinition = "TEXT")
    private String descripcionDetallada; // Descripción detallada con información adicional

    private BigDecimal precio;

    private String imagen; // ruta en /static/images/
    
    private String imagenMuestra; // imagen de muestra de la arepa
    
    private String imagenNutricional; // tabla de información nutricional

    private Integer stock = 0; // Inventario disponible
    
    private Integer unidadesPorPaquete; // Cantidad de unidades que trae el paquete

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id", nullable = true)
    private Category categoria;

    @OneToMany(mappedBy = "producto", fetch = FetchType.LAZY)
    private List<Comment> comentarios;

    @OneToMany(mappedBy = "producto", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<InventoryLot> lotes;

    @OneToMany(mappedBy = "producto", fetch = FetchType.LAZY)
    private List<InventoryMovement> movimientos;

    /**
     * Obtiene el estado del stock del producto
     * @return "ALTO", "BAJO" o "AGOTADO"
     */
    public String getEstadoStock() {
        if (stock == null || stock == 0) {
            return "AGOTADO";
        } else if (stock <= 20) {
            return "BAJO";
        } else {
            return "ALTO";
        }
    }

    /**
     * Verifica si el producto debe mostrarse en el catálogo
     * @return true si tiene stock, false si está agotado
     */
    public boolean isDisponible() {
        return stock != null && stock > 0;
    }
}
