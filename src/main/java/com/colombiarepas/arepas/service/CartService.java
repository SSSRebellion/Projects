package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Cart;
import com.colombiarepas.arepas.model.CartItem;
import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.repository.CartRepository;
import com.colombiarepas.arepas.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;

    @Transactional
    public Cart obtenerCarrito(Long userId) {
        try {
            Cart cart = cartRepository.findByUserId(userId);
            if (cart == null) {
                // Si no existe, crear uno nuevo
                cart = new Cart();
                cart.setUserId(userId);
                cart.setItems(new java.util.ArrayList<>());
                return cartRepository.save(cart);
            }
            // Asegurar que la lista de items no sea null
            if (cart.getItems() == null) {
                cart.setItems(new java.util.ArrayList<>());
            }
            // Inicializar items para evitar lazy loading issues
            if (cart.getItems() != null) {
                cart.getItems().size(); // Force initialization
                // Inicializar productos dentro de cada item
                for (CartItem item : cart.getItems()) {
                    if (item != null && item.getProducto() != null) {
                        item.getProducto().getId(); // Force initialization
                    }
                }
            }
            return cart;
        } catch (Exception e) {
            e.printStackTrace();
            // Si hay error, intentar crear un carrito nuevo
            try {
                Cart cart = new Cart();
                cart.setUserId(userId);
                cart.setItems(new java.util.ArrayList<>());
                return cartRepository.save(cart);
            } catch (Exception ex) {
                ex.printStackTrace();
                // Si incluso esto falla, retornar un carrito vacío en memoria
                Cart emptyCart = new Cart();
                emptyCart.setUserId(userId);
                emptyCart.setItems(new java.util.ArrayList<>());
                return emptyCart;
            }
        }
    }

    public Cart crearCarrito(User usuario) {
        Cart cart = new Cart();
        cart.setUserId(usuario.getId());
        return cartRepository.save(cart);
    }

    @Transactional
    public void agregarProducto(Long cartId, Long productoId, int cantidad) {
        Cart cart = cartRepository.findById(cartId).orElseThrow();
        Product producto = productRepository.findById(productoId).orElseThrow();

        // Buscar si el producto ya está en el carrito
        CartItem existingItem = cart.getItems().stream()
                .filter(item -> item.getProducto().getId().equals(productoId))
                .findFirst()
                .orElse(null);

        if (existingItem != null) {
            // Actualizar cantidad
            existingItem.setCantidad(existingItem.getCantidad() + cantidad);
            existingItem.setSubtotal(producto.getPrecio().multiply(BigDecimal.valueOf(existingItem.getCantidad())));
        } else {
            // Crear nuevo item
            CartItem item = new CartItem();
            item.setProducto(producto);
            item.setCantidad(cantidad);
            item.setSubtotal(producto.getPrecio().multiply(BigDecimal.valueOf(cantidad)));
            item.setCarrito(cart);
            cart.getItems().add(item);
        }

        cartRepository.save(cart);
    }

    @Transactional
    public void limpiarCarrito(Long cartId) {
        Cart cart = cartRepository.findById(cartId).orElseThrow();
        cart.getItems().clear();
        cartRepository.save(cart);
    }

    @Transactional
    public void eliminarItem(Long cartId, Long itemId) {
        Cart cart = cartRepository.findById(cartId).orElseThrow();
        cart.getItems().removeIf(item -> item.getId().equals(itemId));
        cartRepository.save(cart);
    }

    @Transactional
    public void aumentarCantidad(Long cartId, Long itemId) {
        Cart cart = cartRepository.findById(cartId).orElseThrow();
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow();
        
        // Verificar stock disponible
        Product producto = item.getProducto();
        int nuevaCantidad = item.getCantidad() + 1;
        
        if (nuevaCantidad > producto.getStock()) {
            throw new IllegalArgumentException("No hay suficiente stock disponible. Stock disponible: " + producto.getStock());
        }
        
        item.setCantidad(nuevaCantidad);
        item.setSubtotal(producto.getPrecio().multiply(BigDecimal.valueOf(nuevaCantidad)));
        cartRepository.save(cart);
    }

    @Transactional
    public void disminuirCantidad(Long cartId, Long itemId) {
        Cart cart = cartRepository.findById(cartId).orElseThrow();
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow();
        
        int nuevaCantidad = item.getCantidad() - 1;
        
        if (nuevaCantidad <= 0) {
            // Si la cantidad es 0 o menor, eliminar el item
            cart.getItems().remove(item);
        } else {
            item.setCantidad(nuevaCantidad);
            item.setSubtotal(item.getProducto().getPrecio().multiply(BigDecimal.valueOf(nuevaCantidad)));
        }
        
        cartRepository.save(cart);
    }

    @Transactional
    public Cart guardarCarrito(Cart cart) {
        return cartRepository.save(cart);
    }
}
