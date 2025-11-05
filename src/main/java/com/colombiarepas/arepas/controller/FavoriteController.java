package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.service.FavoriteService;
import com.colombiarepas.arepas.service.ProductService;
import com.colombiarepas.arepas.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Controller
@RequestMapping("/favoritos")
@RequiredArgsConstructor
@Slf4j
public class FavoriteController {

    private final FavoriteService favoriteService;
    private final UserService userService;
    private final ProductService productService;

    /**
     * Toggle favorito (agregar o quitar)
     */
    @PostMapping("/toggle/{productoId}")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> toggleFavorito(
            @PathVariable Long productoId,
            Authentication auth) {
        
        Map<String, Object> response = new HashMap<>();
        
        if (auth == null || !auth.isAuthenticated()) {
            response.put("success", false);
            response.put("message", "Debes iniciar sesión para agregar favoritos");
            response.put("redirect", "/login");
            return ResponseEntity.ok(response);
        }

        try {
            User usuario = userService.findByEmail(auth.getName());
            Product producto = productService.obtenerPorId(productoId);
            
            if (producto == null) {
                response.put("success", false);
                response.put("message", "Producto no encontrado");
                return ResponseEntity.ok(response);
            }

            boolean esFavorito = favoriteService.toggleFavorito(usuario, producto);
            
            response.put("success", true);
            response.put("esFavorito", esFavorito);
            response.put("message", esFavorito ? "Producto agregado a favoritos" : "Producto eliminado de favoritos");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error al toggle favorito", e);
            response.put("success", false);
            response.put("message", "Error al procesar la solicitud");
            return ResponseEntity.ok(response);
        }
    }

    /**
     * Ver lista de favoritos del usuario
     */
    @GetMapping("")
    public String verFavoritos(Authentication auth, Model model) {
        if (auth == null || !auth.isAuthenticated()) {
            return "redirect:/login";
        }

        User usuario = userService.findByEmail(auth.getName());
        model.addAttribute("favoritos", favoriteService.obtenerFavoritosPorUsuario(usuario.getId()));
        
        return "favoritos";
    }

    /**
     * Eliminar favorito
     */
    @PostMapping("/eliminar/{productoId}")
    public String eliminarFavorito(
            @PathVariable Long productoId,
            Authentication auth) {
        
        if (auth == null || !auth.isAuthenticated()) {
            return "redirect:/login";
        }

        User usuario = userService.findByEmail(auth.getName());
        Product producto = productService.obtenerPorId(productoId);
        
        if (producto != null) {
            favoriteService.eliminarFavorito(usuario, producto);
        }
        
        return "redirect:/favoritos";
    }
}



