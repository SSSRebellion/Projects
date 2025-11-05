package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Proveedor;
import com.colombiarepas.arepas.repository.ProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProveedorService {

    private final ProveedorRepository proveedorRepository;

    public List<Proveedor> listarTodos() {
        return proveedorRepository.findAll();
    }

    public List<Proveedor> listarPorCalificacion() {
        return proveedorRepository.findAllOrderByCalificacionDesc();
    }

    public List<Proveedor> listarActivos() {
        return proveedorRepository.findActiveOrderByCalificacionDesc();
    }

    public Proveedor obtenerPorId(Long id) {
        return proveedorRepository.findById(id).orElse(null);
    }

    @Transactional
    public Proveedor guardar(Proveedor proveedor) {
        // Validar que no exista otro proveedor con el mismo número de identificación
        if (proveedor.getId() == null) {
            proveedorRepository.findByNumeroIdentificacion(proveedor.getNumeroIdentificacion())
                .ifPresent(p -> {
                    throw new RuntimeException("Ya existe un proveedor con el número de identificación: " + proveedor.getNumeroIdentificacion());
                });
        } else {
            proveedorRepository.findByNumeroIdentificacion(proveedor.getNumeroIdentificacion())
                .ifPresent(p -> {
                    if (!p.getId().equals(proveedor.getId())) {
                        throw new RuntimeException("Ya existe otro proveedor con el número de identificación: " + proveedor.getNumeroIdentificacion());
                    }
                });
        }

        // Validar calificación
        if (proveedor.getCalificacion() < 1 || proveedor.getCalificacion() > 5) {
            throw new RuntimeException("La calificación debe estar entre 1 y 5");
        }

        return proveedorRepository.save(proveedor);
    }

    @Transactional
    public void eliminar(Long id) {
        Proveedor proveedor = obtenerPorId(id);
        if (proveedor == null) {
            throw new RuntimeException("Proveedor no encontrado");
        }
        // En lugar de eliminar, cambiar estado a INACTIVO
        proveedor.setEstado(Proveedor.EstadoProveedor.INACTIVO);
        proveedorRepository.save(proveedor);
    }

    public List<Proveedor> buscarPorTipo(Proveedor.TipoProveedor tipo) {
        return proveedorRepository.findByTipoProveedor(tipo);
    }
}



