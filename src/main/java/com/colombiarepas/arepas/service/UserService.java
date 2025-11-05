package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Role;
import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.repository.RoleRepository;
import com.colombiarepas.arepas.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public User registrarUsuario(User user) {
        Role rolCliente = roleRepository.findByName("ROLE_CLIENTE");

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRoles(Set.of(rolCliente));

        return userRepository.save(user);
    }

    public User findByEmail(String email){
        return userRepository.findByEmail(email);
    }
}
