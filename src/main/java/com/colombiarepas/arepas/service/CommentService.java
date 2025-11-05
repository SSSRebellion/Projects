package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Comment;
import com.colombiarepas.arepas.repository.CommentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;

    public Comment guardar(Comment comentario) {
        return commentRepository.save(comentario);
    }

    public List<Comment> findByProductoId(Long productoId) {
        return commentRepository.findByProductoId(productoId);
    }

    public List<Comment> findAll() {
        return commentRepository.findAll();
    }

    public void eliminar(Long id) {
        commentRepository.deleteById(id);
    }
}


