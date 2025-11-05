package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByProductoId(Long productoId);
}
