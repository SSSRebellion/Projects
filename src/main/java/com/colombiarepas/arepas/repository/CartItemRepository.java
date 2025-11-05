package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
}
