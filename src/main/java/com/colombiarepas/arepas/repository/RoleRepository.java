package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Role findByName(String name);
}
