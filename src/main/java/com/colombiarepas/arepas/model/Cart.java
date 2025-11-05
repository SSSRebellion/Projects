package com.colombiarepas.arepas.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "cart")
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId; 

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "cart_id")
    private List<CartItem> items = new ArrayList<>();

    public Cart() {}

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public List<CartItem> getItems() {
        return items;
    }

    public void setItems(List<CartItem> items) {
        this.items = items;
    }

    // ✅ MÉTODO QUE NECESITABA EL OrderController
    public java.math.BigDecimal getTotal() {
        try {
            if (items == null || items.isEmpty()) {
                return java.math.BigDecimal.ZERO;
            }
            return items.stream()
                    .filter(item -> item != null && item.getSubtotal() != null)
                    .map(CartItem::getSubtotal)
                    .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        } catch (Exception e) {
            System.err.println("Error en getTotal(): " + e.getMessage());
            return java.math.BigDecimal.ZERO;
        }
    }
}
