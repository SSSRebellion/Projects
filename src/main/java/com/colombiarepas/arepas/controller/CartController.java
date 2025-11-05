package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.*;
import com.colombiarepas.arepas.service.CartService;
import com.colombiarepas.arepas.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@Controller
@RequiredArgsConstructor
@RequestMapping("/carrito")
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    @GetMapping("")
    public String verCarrito(@AuthenticationPrincipal UserDetails userDetails, Model model) {
        // Validar que el usuario esté autenticado
        if (userDetails == null) {
            return "redirect:/login";
        }

        try {
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            if (usuario == null) {
                return "redirect:/login";
            }

            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            // Asegurar que el carrito no sea null
            if (carrito == null) {
                carrito = cartService.crearCarrito(usuario);
            }
            // Asegurar que items no sea null
            if (carrito.getItems() == null) {
                carrito.setItems(new java.util.ArrayList<>());
            }
            
            model.addAttribute("carrito", carrito);
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("=== ERROR EN CARRITO ===");
            System.err.println("Tipo de error: " + e.getClass().getName());
            System.err.println("Mensaje: " + e.getMessage());
            if (e.getCause() != null) {
                System.err.println("Causa: " + e.getCause().getMessage());
            }
            e.printStackTrace();
            System.err.println("========================");
            
            // Crear un carrito vacío en caso de error para que el template no falle
            try {
                Cart carritoVacio = new Cart();
                carritoVacio.setItems(new java.util.ArrayList<>());
                model.addAttribute("carrito", carritoVacio);
                model.addAttribute("error", "Error al cargar el carrito: " + e.getMessage() + " (Tipo: " + e.getClass().getSimpleName() + ")");
            } catch (Exception ex) {
                System.err.println("Error crítico al crear carrito vacío: " + ex.getMessage());
                ex.printStackTrace();
            }
        }

        return "cart";
    }

    @GetMapping("/agregar/{productoId}")
    public String agregar(@PathVariable Long productoId, @RequestParam(required = false, defaultValue = "1") Integer cantidad) {
        // Verificar si el usuario está autenticado
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        
        // Verificar si es usuario anónimo o no autenticado
        boolean isAnonymous = auth == null 
            || !auth.isAuthenticated() 
            || auth.getPrincipal() == null
            || "anonymousUser".equals(String.valueOf(auth.getPrincipal()))
            || !(auth.getPrincipal() instanceof UserDetails);
        
        if (isAnonymous) {
            // Usuario no autenticado, redirigir a login con mensaje codificado
            String mensaje = "Para continuar con tu compra de arepas, necesitas registrarte o iniciar sesión en tu cuenta";
            try {
                mensaje = java.net.URLEncoder.encode(mensaje, "UTF-8");
            } catch (Exception e) {
                mensaje = mensaje.replace(" ", "+");
            }
            return "redirect:/login?mensaje=" + mensaje;
        }

        // Usuario autenticado, agregar al carrito
        try {
            UserDetails userDetails = (UserDetails) auth.getPrincipal();
            User usuario = userRepository.findByEmail(userDetails.getUsername());

            if (usuario == null) {
                return "redirect:/login?mensaje=Usuario+no+encontrado";
            }

            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            if (carrito == null) {
                carrito = cartService.crearCarrito(usuario);
            }

            cartService.agregarProducto(carrito.getId(), productoId, cantidad != null ? cantidad : 1);
            
            // Redirigir a la página anterior en lugar de al carrito
            return "redirect:/productos?agregado=" + productoId + "&cantidad=" + (cantidad != null ? cantidad : 1);
        } catch (Exception e) {
            // Si hay algún error, redirigir a login
            return "redirect:/login?mensaje=Error+al+agregar+producto";
        }
    }

    @PostMapping("/api/agregar")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> agregarAjax(
            @RequestParam Long productoId,
            @RequestParam(required = false, defaultValue = "1") Integer cantidad,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Map<String, Object> response = new HashMap<>();
        
        if (userDetails == null) {
            response.put("success", false);
            response.put("message", "Debes iniciar sesión para agregar productos al carrito");
            response.put("redirect", "/login");
            return ResponseEntity.ok(response);
        }

        try {
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            if (usuario == null) {
                response.put("success", false);
                response.put("message", "Usuario no encontrado");
                response.put("redirect", "/login");
                return ResponseEntity.ok(response);
            }

            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            if (carrito == null) {
                carrito = cartService.crearCarrito(usuario);
            }

            cartService.agregarProducto(carrito.getId(), productoId, cantidad != null ? cantidad : 1);
            
            // Obtener el carrito actualizado para contar items
            carrito = cartService.obtenerCarrito(usuario.getId());
            int totalItems = carrito.getItems() != null ? carrito.getItems().size() : 0;
            
            response.put("success", true);
            response.put("message", "Producto agregado al carrito");
            response.put("cantidad", cantidad != null ? cantidad : 1);
            response.put("totalItems", totalItems);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error al agregar producto: " + e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    @GetMapping("/api/cantidad")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> obtenerCantidadItems(@AuthenticationPrincipal UserDetails userDetails) {
        Map<String, Object> response = new HashMap<>();
        
        if (userDetails == null) {
            response.put("totalItems", 0);
            return ResponseEntity.ok(response);
        }

        try {
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            if (usuario == null) {
                response.put("totalItems", 0);
                return ResponseEntity.ok(response);
            }

            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            int totalItems = 0;
            if (carrito != null && carrito.getItems() != null) {
                totalItems = carrito.getItems().size();
            }
            
            response.put("totalItems", totalItems);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("totalItems", 0);
            return ResponseEntity.ok(response);
        }
    }

    @GetMapping("/eliminar/{itemId}")
    public String eliminarItem(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long itemId
    ) {
        if (userDetails == null) {
            return "redirect:/login";
        }
        
        try {
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            if (usuario == null) {
                return "redirect:/login";
            }
            
            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            
            if (carrito != null) {
                cartService.eliminarItem(carrito.getId(), itemId);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return "redirect:/carrito";
    }

    @GetMapping("/aumentar/{itemId}")
    public String aumentarCantidad(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("itemId") Long itemId,
            Model model
    ) {
        if (userDetails == null) {
            return "redirect:/login";
        }
        
        try {
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            if (usuario == null) {
                return "redirect:/login";
            }
            
            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            
            if (carrito != null) {
                cartService.aumentarCantidad(carrito.getId(), itemId);
            }
        } catch (IllegalArgumentException e) {
            // Error de stock insuficiente
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            model.addAttribute("error", e.getMessage());
            model.addAttribute("carrito", carrito);
            return "cart";
        } catch (Exception e) {
            // Cualquier otro error
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            model.addAttribute("error", "Error al actualizar la cantidad: " + e.getMessage());
            model.addAttribute("carrito", carrito);
            return "cart";
        }

        return "redirect:/carrito";
    }

    @GetMapping("/disminuir/{itemId}")
    public String disminuirCantidad(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("itemId") Long itemId
    ) {
        if (userDetails == null) {
            return "redirect:/login";
        }
        
        try {
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            if (usuario == null) {
                return "redirect:/login";
            }
            
            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            
            if (carrito != null) {
                cartService.disminuirCantidad(carrito.getId(), itemId);
            }
        } catch (Exception e) {
            // Manejar cualquier error silenciosamente y redirigir
        }

        return "redirect:/carrito";
    }

    @PostMapping("/actualizar-cantidad/{itemId}")
    public String actualizarCantidad(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable("itemId") Long itemId,
            @RequestParam("cantidad") Integer cantidad,
            Model model
    ) {
        if (userDetails == null) {
            return "redirect:/login";
        }
        
        try {
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            if (usuario == null) {
                return "redirect:/login";
            }
            
            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            
            if (carrito != null) {
                CartItem item = carrito.getItems().stream()
                        .filter(i -> i.getId().equals(itemId))
                        .findFirst()
                        .orElse(null);
                
                if (item != null) {
                    Product producto = item.getProducto();
                    
                    // Validar stock
                    if (cantidad > producto.getStock()) {
                        model.addAttribute("error", "No hay suficiente stock disponible. Stock disponible: " + producto.getStock());
                        model.addAttribute("carrito", carrito);
                        return "cart";
                    }
                    
                    if (cantidad <= 0) {
                        // Eliminar el item si la cantidad es 0 o menor
                        cartService.eliminarItem(carrito.getId(), itemId);
                    } else {
                        // Actualizar cantidad
                        item.setCantidad(cantidad);
                        item.setSubtotal(producto.getPrecio().multiply(java.math.BigDecimal.valueOf(cantidad)));
                        cartService.guardarCarrito(carrito);
                    }
                }
            }
        } catch (Exception e) {
            User usuario = userRepository.findByEmail(userDetails.getUsername());
            Cart carrito = cartService.obtenerCarrito(usuario.getId());
            model.addAttribute("error", "Error al actualizar la cantidad: " + e.getMessage());
            model.addAttribute("carrito", carrito);
            return "cart";
        }

        return "redirect:/carrito";
    }
}
