package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Favorite;
import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUsuarioId(Long usuarioId);
    Optional<Favorite> findByUsuarioAndProducto(User usuario, Product producto);
    boolean existsByUsuarioAndProducto(User usuario, Product producto);
    void deleteByUsuarioAndProducto(User usuario, Product producto);
}



