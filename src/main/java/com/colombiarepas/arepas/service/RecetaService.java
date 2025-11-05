package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Insumo;
import com.colombiarepas.arepas.model.Product;
import com.colombiarepas.arepas.model.Receta;
import com.colombiarepas.arepas.model.RecetaDetalle;
import com.colombiarepas.arepas.repository.InsumoRepository;
import com.colombiarepas.arepas.repository.ProductRepository;
import com.colombiarepas.arepas.repository.RecetaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecetaService {

    private final RecetaRepository recetaRepository;
    private final ProductRepository productRepository;
    private final InsumoRepository insumoRepository;
    private final LoteInsumoService loteInsumoService;

    public List<Receta> listarTodas() {
        return recetaRepository.findAll();
    }

    public Receta obtenerPorId(Long id) {
        return recetaRepository.findByIdWithDetalles(id).orElse(null);
    }

    public Receta obtenerPorProducto(Long productoId) {
        return recetaRepository.findByProductoIdWithDetalles(productoId).orElse(null);
    }

    @Transactional
    public Receta guardar(Receta receta, List<RecetaDetalle> detalles) {
        if (receta.getProducto() == null || receta.getProducto().getId() == null) {
            throw new RuntimeException("La receta debe estar asociada a un producto");
        }

        Product producto = productRepository.findById(receta.getProducto().getId())
            .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        // Verificar si ya existe una receta para este producto
        Receta recetaExistente = recetaRepository.findByProducto(producto).orElse(null);
        if (recetaExistente != null && !recetaExistente.getId().equals(receta.getId())) {
            throw new RuntimeException("Ya existe una receta para este producto");
        }

        receta.setProducto(producto);
        
        // Si es una actualización, limpiar detalles anteriores
        if (receta.getId() != null) {
            recetaExistente = recetaRepository.findByIdWithDetalles(receta.getId())
                .orElseThrow(() -> new RuntimeException("Receta no encontrada"));
            recetaExistente.getDetalles().clear();
            receta = recetaExistente;
        }

        receta.setFechaActualizacion(java.time.LocalDateTime.now());

        // Guardar receta
        receta = recetaRepository.save(receta);

        // Guardar detalles
        if (detalles != null) {
            for (RecetaDetalle detalle : detalles) {
                if (detalle.getInsumo() == null || detalle.getInsumo().getId() == null) {
                    continue;
                }
                if (detalle.getCantidadPorUnidad() == null || detalle.getCantidadPorUnidad() <= 0) {
                    continue;
                }

                Insumo insumo = insumoRepository.findById(detalle.getInsumo().getId())
                    .orElseThrow(() -> new RuntimeException("Insumo no encontrado: " + detalle.getInsumo().getId()));

                detalle.setReceta(receta);
                detalle.setInsumo(insumo);
                receta.getDetalles().add(detalle);
            }
        }

        return recetaRepository.save(receta);
    }

    /**
     * Calcula el costo estimado de producción por unidad de producto
     */
    public BigDecimal calcularCostoEstimado(Long recetaId) {
        Receta receta = recetaRepository.findByIdWithDetalles(recetaId)
            .orElseThrow(() -> new RuntimeException("Receta no encontrada"));

        if (receta.getDetalles() == null || receta.getDetalles().isEmpty()) {
            return BigDecimal.ZERO;
        }

        BigDecimal costoTotal = BigDecimal.ZERO;

        for (RecetaDetalle detalle : receta.getDetalles()) {
            Insumo insumo = detalle.getInsumo();
            
            // Obtener el costo del último lote disponible (más reciente)
            List<com.colombiarepas.arepas.model.LoteInsumo> lotes = 
                loteInsumoService.listarLotesDisponiblesPorInsumo(insumo.getId());
            
            BigDecimal costoUnitario = BigDecimal.ZERO;
            if (!lotes.isEmpty()) {
                // Usar el lote más reciente (último comprado)
                costoUnitario = lotes.get(lotes.size() - 1).getCostoUnitario();
            }

            BigDecimal costoDetalle = costoUnitario.multiply(
                BigDecimal.valueOf(detalle.getCantidadPorUnidad())
            );
            costoTotal = costoTotal.add(costoDetalle);
        }

        return costoTotal;
    }

    /**
     * Valida que haya suficiente stock de todos los insumos para producir una cantidad
     */
    public String validarStockDisponible(Long recetaId, Integer cantidadAProducir) {
        Receta receta = recetaRepository.findByIdWithDetalles(recetaId)
            .orElseThrow(() -> new RuntimeException("Receta no encontrada"));

        if (receta.getDetalles() == null || receta.getDetalles().isEmpty()) {
            return "La receta no tiene insumos definidos";
        }

        StringBuilder errores = new StringBuilder();

        for (RecetaDetalle detalle : receta.getDetalles()) {
            Insumo insumo = detalle.getInsumo();
            Double cantidadNecesaria = detalle.getCantidadPorUnidad() * cantidadAProducir;

            if (insumo.getStockActual() < cantidadNecesaria) {
                errores.append(String.format(
                    "- %s: Disponible %.2f %s, Necesario %.2f %s\n",
                    insumo.getNombre(),
                    insumo.getStockActual(),
                    insumo.getUnidad().getDescripcion(),
                    cantidadNecesaria,
                    insumo.getUnidad().getDescripcion()
                ));
            }
        }

        return errores.length() > 0 ? errores.toString() : null;
    }

    @Transactional
    public void eliminar(Long id) {
        Receta receta = recetaRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Receta no encontrada"));
        recetaRepository.delete(receta);
    }
}



