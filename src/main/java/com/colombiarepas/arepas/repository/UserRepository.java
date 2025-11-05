package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
    
    @Query("SELECT u FROM User u WHERE u.resetToken = :token")
    Optional<User> findByResetToken(@Param("token") String resetToken);
    
    // Método de conveniencia sin Optional para compatibilidad
    default User findUserByResetToken(String token) {
        return findByResetToken(token).orElse(null);
    }
    
    @Query("SELECT COUNT(u) FROM User u")
    Long countTotalUsuarios();
}
