package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Category;
import com.colombiarepas.arepas.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<Category> listar() {
        return categoryRepository.findAll();
    }

    public Category guardar(Category c) {
        return categoryRepository.save(c);
    }

    public void eliminar(Long id) {
        categoryRepository.deleteById(id);
    }

    public Category obtenerPorId(Long id) {
        return categoryRepository.findById(id).orElse(null);
    }

    public List<Category> listarTodas() {
        return listar();
    }
}
