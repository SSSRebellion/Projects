package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Favorite;
import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.repository.FavoriteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;

    @Transactional
    public Favorite agregarFavorito(User usuario, Product producto) {
        // Verificar si ya existe
        if (favoriteRepository.existsByUsuarioAndProducto(usuario, producto)) {
            throw new RuntimeException("El producto ya está en tus favoritos");
        }

        Favorite favorite = new Favorite();
        favorite.setUsuario(usuario);
        favorite.setProducto(producto);
        
        return favoriteRepository.save(favorite);
    }

    @Transactional
    public void eliminarFavorito(User usuario, Product producto) {
        favoriteRepository.deleteByUsuarioAndProducto(usuario, producto);
    }

    @Transactional
    public boolean toggleFavorito(User usuario, Product producto) {
        Optional<Favorite> existing = favoriteRepository.findByUsuarioAndProducto(usuario, producto);
        
        if (existing.isPresent()) {
            favoriteRepository.delete(existing.get());
            return false; // Ya no es favorito
        } else {
            Favorite favorite = new Favorite();
            favorite.setUsuario(usuario);
            favorite.setProducto(producto);
            favoriteRepository.save(favorite);
            return true; // Ahora es favorito
        }
    }

    public List<Favorite> obtenerFavoritosPorUsuario(Long usuarioId) {
        return favoriteRepository.findByUsuarioId(usuarioId);
    }

    public boolean esFavorito(User usuario, Product producto) {
        return favoriteRepository.existsByUsuarioAndProducto(usuario, producto);
    }
}

