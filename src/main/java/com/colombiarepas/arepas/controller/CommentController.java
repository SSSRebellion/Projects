package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Comment;
import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.service.CommentService;
import com.colombiarepas.arepas.service.ProductService;
import com.colombiarepas.arepas.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

/**
 * Controlador para gestionar comentarios de productos
 */
@Controller
@RequestMapping("/comentarios")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;
    private final ProductService productService;
    private final UserService userService;

    /**
     * Guardar un comentario de un cliente sobre un producto
     */
    @PostMapping("/agregar")
    public String agregarComentario(
            @RequestParam Long productoId,
            @RequestParam String texto,
            Authentication auth,
            Model model) {

        if (texto == null || texto.trim().isEmpty()) {
            model.addAttribute("error", "El comentario no puede estar vacío.");
            Product producto = productService.obtenerPorId(productoId);
            model.addAttribute("producto", producto);
            model.addAttribute("comentarios", commentService.findByProductoId(productoId));
            return "product_detail";
        }

        User usuario = userService.findByEmail(auth.getName());
        Product producto = productService.obtenerPorId(productoId);

        Comment comentario = new Comment();
        comentario.setTexto(texto);
        comentario.setProducto(producto);
        comentario.setUsuario(usuario);

        commentService.guardar(comentario);

        return "redirect:/productos/" + productoId;
    }

    /**
     * Eliminar comentario (solo ADMIN)
     */
    @GetMapping("/admin/eliminar/{id}")
    public String eliminarComentario(@PathVariable Long id) {
        commentService.eliminar(id);
        return "redirect:/comentarios/admin";
    }

    /**
     * Listar todos los comentarios (solo ADMIN)
     */
    @GetMapping("/admin")
    public String listarComentarios(Model model) {
        model.addAttribute("comentarios", commentService.findAll());
        return "admin/comment_list";
    }
}

