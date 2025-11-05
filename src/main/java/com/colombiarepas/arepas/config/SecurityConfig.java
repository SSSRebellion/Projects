package com.colombiarepas.arepas.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        // Rutas públicas
                        .requestMatchers("/", "/login", "/register", "/css/**", "/js/**", "/images/**", 
                                "/productos", "/productos/**", "/forgot-password", "/reset-password",
                                "/politicas/**", "/nosotros").permitAll()
                        // Permitir agregar al carrito sin autenticación (para redirigir a login)
                        .requestMatchers("/carrito/agregar/**").permitAll()
                        // Permitir confirmación de entrega desde email (usa token)
                        .requestMatchers("/pedido/confirmar-entrega").permitAll()
                        
                        // Rutas de administración
                        .requestMatchers("/admin/**", "/productos/admin/**", "/categorias/admin/**", "/comentarios/admin/**").hasRole("ADMIN")
                        // Rutas que requieren autenticación (después de las específicas)
                        .requestMatchers("/pedido/**", "/carrito/**", "/mis-pedidos", "/favoritos/**").hasAnyRole("CLIENTE", "ADMIN")
                        .requestMatchers("/comentarios/agregar").hasAnyRole("CLIENTE", "ADMIN")

                        .anyRequest().authenticated()
                )
                .formLogin(form -> form
                        .loginPage("/login")
                        .loginProcessingUrl("/login")
                        .usernameParameter("username")
                        .passwordParameter("password")
                        .defaultSuccessUrl("/", true)
                        .failureUrl("/login?error=true")
                        .permitAll()
                )
                .logout(logout -> logout
                        .logoutUrl("/logout")
                        .logoutSuccessUrl("/login?logout=true")
                        .invalidateHttpSession(true)
                        .deleteCookies("JSESSIONID")
                        .permitAll()
                );

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
