package com.colombiarepas.arepas.security;

import com.colombiarepas.arepas.model.User;
import com.colombiarepas.arepas.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public CustomUserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User usuario = userRepository.findByEmail(email);

        if (usuario == null) {
            throw new UsernameNotFoundException("Usuario no encontrado: " + email);
        }

        // Forzar carga de roles para evitar LazyInitializationException
        if (usuario.getRoles() != null) {
            usuario.getRoles().size(); // Esto fuerza la carga de los roles
        }

        return new CustomUserDetails(usuario);
    }
}
