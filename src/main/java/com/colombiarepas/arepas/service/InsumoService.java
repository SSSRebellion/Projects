package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Insumo;
import com.colombiarepas.arepas.repository.InsumoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InsumoService {

    private final InsumoRepository insumoRepository;

    public List<Insumo> listarTodos() {
        return insumoRepository.findAll();
    }

    public Page<Insumo> listarPaginado(Pageable pageable) {
        return insumoRepository.findAll(pageable);
    }

    public Page<Insumo> buscar(String busqueda, Pageable pageable) {
        if (busqueda == null || busqueda.trim().isEmpty()) {
            return insumoRepository.findAll(pageable);
        }
        return insumoRepository.findByNombreContainingIgnoreCase(busqueda.trim(), pageable);
    }

    public Insumo obtenerPorId(Long id) {
        return insumoRepository.findById(id).orElse(null);
    }

    public List<Insumo> listarConStockBajo() {
        return insumoRepository.findInsumosConStockBajo();
    }

    public List<Insumo> listarPorCategoria(Insumo.CategoriaInsumo categoria) {
        return insumoRepository.findByCategoria(categoria);
    }

    @Transactional
    public Insumo guardar(Insumo insumo) {
        // Validaciones
        if (insumo.getStockActual() < 0) {
            throw new RuntimeException("El stock actual no puede ser negativo");
        }
        if (insumo.getStockMinimo() < 0) {
            throw new RuntimeException("El stock mínimo no puede ser negativo");
        }

        return insumoRepository.save(insumo);
    }

    @Transactional
    public void eliminar(Long id) {
        Insumo insumo = obtenerPorId(id);
        if (insumo == null) {
            throw new RuntimeException("Insumo no encontrado");
        }
        // Verificar si tiene lotes asociados
        if (insumo.getLotes() != null && !insumo.getLotes().isEmpty()) {
            throw new RuntimeException("No se puede eliminar el insumo porque tiene lotes asociados");
        }
        insumoRepository.delete(insumo);
    }

    @Transactional
    public void actualizarStock(Long insumoId, Double cantidad) {
        Insumo insumo = obtenerPorId(insumoId);
        if (insumo == null) {
            throw new RuntimeException("Insumo no encontrado");
        }
        Double nuevoStock = insumo.getStockActual() + cantidad;
        if (nuevoStock < 0) {
            throw new RuntimeException("No hay suficiente stock disponible");
        }
        insumo.setStockActual(nuevoStock);
        insumoRepository.save(insumo);
    }
}



