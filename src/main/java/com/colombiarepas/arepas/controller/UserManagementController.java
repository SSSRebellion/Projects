package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.model.Role;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.repository.RoleRepository;
import com.colombiarepas.arepas.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

/**
 * Controlador para gestión de usuarios (solo ADMIN)
 */
@Controller
@RequestMapping("/admin/usuarios")
@RequiredArgsConstructor
public class UserManagementController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Listar todos los usuarios
     */
    @GetMapping("")
    public String listarUsuarios(Model model) {
        model.addAttribute("usuarios", userRepository.findAll());
        model.addAttribute("roles", roleRepository.findAll());
        return "admin/user_list";
    }

    /**
     * Formulario para editar usuario
     */
    @GetMapping("/editar/{id}")
    public String editarUsuarioForm(@PathVariable Long id, Model model) {
        User usuario = userRepository.findById(id).orElseThrow();
        model.addAttribute("usuario", usuario);
        model.addAttribute("todosRoles", roleRepository.findAll());
        return "admin/user_form";
    }

    /**
     * Guardar cambios en usuario
     */
    @PostMapping("/guardar")
    public String guardarUsuario(@ModelAttribute User usuario, @RequestParam(required = false) List<Long> roleIds) {
        User usuarioExistente = userRepository.findById(usuario.getId()).orElseThrow();
        
        usuarioExistente.setNombre(usuario.getNombre());
        usuarioExistente.setEmail(usuario.getEmail());

        // Actualizar roles si se proporcionaron
        if (roleIds != null && !roleIds.isEmpty()) {
            Set<Role> roles = roleIds.stream()
                    .map(roleRepository::findById)
                    .filter(java.util.Optional::isPresent)
                    .map(java.util.Optional::get)
                    .collect(java.util.stream.Collectors.toSet());
            usuarioExistente.setRoles(roles);
        }

        // Si se proporcionó nueva contraseña, actualizarla
        if (usuario.getPassword() != null && !usuario.getPassword().isEmpty()) {
            usuarioExistente.setPassword(passwordEncoder.encode(usuario.getPassword()));
        }

        userRepository.save(usuarioExistente);
        return "redirect:/admin/usuarios";
    }

    /**
     * Eliminar usuario
     */
    @GetMapping("/eliminar/{id}")
    public String eliminarUsuario(@PathVariable Long id) {
        userRepository.deleteById(id);
        return "redirect:/admin/usuarios";
    }
}


