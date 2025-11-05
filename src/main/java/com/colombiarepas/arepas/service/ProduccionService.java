package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.*;
import com.colombiarepas.arepas.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProduccionService {

    private final ProduccionRepository produccionRepository;
    private final RecetaRepository recetaRepository;
    private final ProductRepository productRepository;
    private final LoteInsumoService loteInsumoService;
    private final RecetaService recetaService;
    private final InsumoService insumoService;
    private final UserRepository userRepository;

    public List<Produccion> listarTodas() {
        return produccionRepository.findAllOrderByFechaProduccionDesc();
    }

    public Produccion obtenerPorId(Long id) {
        Produccion produccion = produccionRepository.findByIdWithDetalles(id).orElse(null);
        if (produccion != null && produccion.getDetalles() != null) {
            // Forzar carga de relaciones lazy
            produccion.getDetalles().size();
            for (ProduccionDetalle detalle : produccion.getDetalles()) {
                if (detalle.getLoteInsumo() != null) {
                    detalle.getLoteInsumo().getInsumo(); // Forzar carga del insumo
                    detalle.getLoteInsumo().getProveedor(); // Forzar carga del proveedor
                }
            }
        }
        return produccion;
    }

    /**
     * Registra una nueva producción
     * Valida stock, descontar insumos (FIFO), aumenta stock del producto
     */
    @Transactional
    public Produccion registrarProduccion(Long productoId, Integer cantidad, 
                                         Long usuarioId, String observaciones) {
        // Obtener producto
        Product producto = productRepository.findById(productoId)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

        // Obtener receta
        Receta receta = recetaRepository.findByProductoIdWithDetalles(productoId)
            .orElseThrow(() -> new RuntimeException("No existe una receta para este producto. Debe crear la receta primero."));

        if (receta.getDetalles() == null || receta.getDetalles().isEmpty()) {
            throw new RuntimeException("La receta no tiene insumos definidos");
        }

        // Validar stock disponible
        String errorStock = recetaService.validarStockDisponible(receta.getId(), cantidad);
        if (errorStock != null) {
            throw new RuntimeException("Stock insuficiente:\n" + errorStock);
        }

        // Guardar stock del producto ANTES de la producción (se usará en el controlador para mostrar)
        // Se calcula en el controlador al mostrar el detalle

        // Crear registro de producción
        Produccion produccion = new Produccion();
        produccion.setProducto(producto);
        produccion.setReceta(receta);
        produccion.setCantidadProducida(cantidad);
        produccion.setFechaProduccion(LocalDateTime.now());
        produccion.setEstado(Produccion.EstadoProduccion.COMPLETADA);
        produccion.setObservaciones(observaciones);

        if (usuarioId != null) {
            User usuario = userRepository.findById(usuarioId).orElse(null);
            produccion.setUsuario(usuario);
        }

        BigDecimal costoTotal = BigDecimal.ZERO;
        List<ProduccionDetalle> detalles = new ArrayList<>();

        System.out.println("=== INICIANDO REGISTRO DE PRODUCCIÓN ===");
        System.out.println("Producto: " + producto.getNombre());
        System.out.println("Cantidad a producir: " + cantidad);
        System.out.println("Total insumos en receta: " + receta.getDetalles().size());
        System.out.println("=========================================");

        // Procesar cada insumo de la receta
        for (RecetaDetalle detalleReceta : receta.getDetalles()) {
            Insumo insumo = detalleReceta.getInsumo();
            Double cantidadNecesaria = detalleReceta.getCantidadPorUnidad() * cantidad;

            // Obtener stock del insumo ANTES de la producción
            Double stockInsumoAntes = insumo.getStockActual() != null ? insumo.getStockActual() : 0.0;
            
            // Obtener lotes disponibles ANTES de descontar (para comparar después)
            List<LoteInsumo> lotesAntes = loteInsumoService.listarLotesDisponiblesPorInsumo(insumo.getId());
            
            // Guardar cantidades ANTES para cada lote
            java.util.Map<Long, Double> cantidadesAntes = new java.util.HashMap<>();
            for (LoteInsumo loteAntes : lotesAntes) {
                cantidadesAntes.put(loteAntes.getId(), 
                    loteAntes.getCantidadDisponible() != null ? loteAntes.getCantidadDisponible() : 0.0);
            }
            
            System.out.println("  - Descontando " + cantidadNecesaria + " de insumo: " + insumo.getNombre());
            System.out.println("  - Total lotes disponibles antes: " + lotesAntes.size());
            
            // Descontar stock usando FIFO (esto guarda los lotes actualizados)
            List<LoteInsumo> lotesDespues = loteInsumoService.descontarStockFIFO(insumo.getId(), cantidadNecesaria);
            
            // Forzar flush para asegurar que los cambios se persistan
            loteInsumoService.getClass(); // Solo para referencia, el flush está en el método
            
            // Obtener stock del insumo DESPUÉS de la producción (recargar desde BD)
            Insumo insumoActualizado = insumoService.obtenerPorId(insumo.getId());
            Double stockInsumoDespues = insumoActualizado != null && insumoActualizado.getStockActual() != null ? 
                insumoActualizado.getStockActual() : 0.0;

            // Los lotes modificados ya vienen del método descontarStockFIFO con los valores actualizados
            // Necesitamos comparar con los valores originales para calcular cuánto se usó
            for (LoteInsumo loteModificado : lotesDespues) {
                Long loteId = loteModificado.getId();
                Double cantidadAntes = cantidadesAntes.get(loteId);
                Double cantidadDespues = loteModificado.getCantidadDisponible() != null ? 
                    loteModificado.getCantidadDisponible() : 0.0;
                Double cantidadUsada = cantidadAntes - cantidadDespues;
                
                System.out.println("  - Lote ID: " + loteId + 
                                 ", Cantidad antes: " + cantidadAntes + 
                                 ", Cantidad después: " + cantidadDespues + 
                                 ", Cantidad usada: " + cantidadUsada);
                
                if (cantidadUsada > 0) {
                    // Usar el lote ya modificado que viene del método descontarStockFIFO
                    LoteInsumo loteActual = loteModificado;
                    System.out.println("  → Creando detalle de producción para este lote...");
                    ProduccionDetalle detalle = new ProduccionDetalle();
                    detalle.setProduccion(produccion);
                    detalle.setLoteInsumo(loteActual);
                    detalle.setCantidadUtilizada(cantidadUsada);
                    
                    // Verificar que el lote tiene costo unitario
                    BigDecimal costoUnitarioLote = loteActual.getCostoUnitario();
                    if (costoUnitarioLote == null || costoUnitarioLote.compareTo(BigDecimal.ZERO) == 0) {
                        System.err.println("ADVERTENCIA: El lote " + loteActual.getId() + " del insumo " + insumo.getNombre() + 
                                         " tiene costo unitario: " + costoUnitarioLote + ". El costo no se calculará para este lote.");
                        // Si el costo es 0, aún así lo guardamos pero advertimos
                        if (costoUnitarioLote == null) {
                            costoUnitarioLote = BigDecimal.ZERO;
                        }
                    }
                    
                    System.out.println("Detalle producción:");
                    System.out.println("  - Insumo: " + insumo.getNombre());
                    System.out.println("  - Lote ID: " + loteActual.getId());
                    System.out.println("  - Cantidad usada: " + cantidadUsada);
                    System.out.println("  - Costo unitario del lote: " + costoUnitarioLote);
                    
                    detalle.setCostoUnitario(costoUnitarioLote);
                    BigDecimal costoDetalle = costoUnitarioLote.multiply(BigDecimal.valueOf(cantidadUsada));
                    detalle.setCostoTotal(costoDetalle);
                    
                    System.out.println("  - Costo detalle: " + costoDetalle);
                    System.out.println("  - Costo total acumulado antes: " + costoTotal);
                    
                    // Guardar información histórica de stocks
                    detalle.setCantidadLoteAntes(cantidadAntes);
                    detalle.setCantidadLoteDespues(cantidadDespues);
                    detalle.setStockInsumoAntes(stockInsumoAntes);
                    detalle.setStockInsumoDespues(stockInsumoDespues);

                    detalles.add(detalle);
                    costoTotal = costoTotal.add(costoDetalle);
                    System.out.println("  - Costo total acumulado después: " + costoTotal);
                }
            }
        }

        // Asegurar que el costo no sea null
        if (costoTotal == null) {
            costoTotal = BigDecimal.ZERO;
        }
        
        // Imprimir información detallada del costo antes de guardar
        System.out.println("=== RESUMEN DE PRODUCCIÓN ANTES DE GUARDAR ===");
        System.out.println("Total detalles creados: " + detalles.size());
        System.out.println("Costo Total calculado: " + costoTotal);
        if (detalles.isEmpty()) {
            System.err.println("ADVERTENCIA: No se crearon detalles de producción. El costo será 0.");
        } else {
            BigDecimal sumaDetalles = detalles.stream()
                .map(d -> d.getCostoTotal() != null ? d.getCostoTotal() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            System.out.println("Suma de costos de detalles: " + sumaDetalles);
            if (sumaDetalles.compareTo(costoTotal) != 0) {
                System.err.println("ERROR: La suma de detalles no coincide con el costo total!");
            }
        }
        System.out.println("================================================");
        
        // IMPORTANTE: Establecer el costo ANTES de guardar
        produccion.setCostoTotal(costoTotal);
        produccion.setDetalles(detalles);
        
        // Asegurar que los detalles tengan la referencia correcta a la producción
        System.out.println("=== CONFIGURANDO DETALLES ===");
        System.out.println("Total detalles antes de configurar: " + detalles.size());
        for (ProduccionDetalle detalle : detalles) {
            detalle.setProduccion(produccion);
            System.out.println("Detalle configurado - Lote ID: " + (detalle.getLoteInsumo() != null ? detalle.getLoteInsumo().getId() : "null") +
                             ", Cantidad utilizada: " + detalle.getCantidadUtilizada() +
                             ", Costo unitario: " + detalle.getCostoUnitario() +
                             ", Costo total: " + detalle.getCostoTotal());
        }
        System.out.println("Total detalles después de configurar: " + detalles.size());
        System.out.println("=============================");

        System.out.println("=== RESUMEN DE PRODUCCIÓN ===");
        System.out.println("Total detalles: " + detalles.size());
        System.out.println("Costo Total calculado: " + costoTotal);
        System.out.println("Costo Total establecido en objeto: " + produccion.getCostoTotal());
        System.out.println("===============================");

        // Guardar producción (el costo ya está establecido y los detalles también)
        produccion = produccionRepository.save(produccion);
        
        System.out.println("Producción guardada. ID: " + produccion.getId());
        System.out.println("Número de detalles después de guardar: " + (produccion.getDetalles() != null ? produccion.getDetalles().size() : "null"));
        
        // Forzar flush inmediato para asegurar que el costo y los detalles se guarden
        produccionRepository.flush();
        
        System.out.println("Flush completado. Verificando detalles guardados...");
        
        System.out.println("Producción guardada con ID: " + produccion.getId());
        System.out.println("Costo Total en objeto después de guardar: " + produccion.getCostoTotal());
        
        // Verificar que el costo se guardó correctamente recargando desde BD
        Produccion produccionVerificada = produccionRepository.findById(produccion.getId()).orElse(null);
        if (produccionVerificada != null) {
            System.out.println("Costo Total desde BD después de flush: " + produccionVerificada.getCostoTotal());
            
            // Si el costo en BD es diferente o es null, forzar actualización
            if (produccionVerificada.getCostoTotal() == null || 
                produccionVerificada.getCostoTotal().compareTo(costoTotal) != 0) {
                System.err.println("ERROR: El costo no se guardó correctamente. Valor esperado: " + costoTotal + 
                                  ", Valor en BD: " + produccionVerificada.getCostoTotal());
                System.err.println("Reintentando guardar el costo...");
                
                // Actualizar directamente usando una query SQL directa
                System.err.println("Actualizando costo usando query SQL directa...");
                produccionRepository.actualizarCostoTotal(produccion.getId(), costoTotal);
                produccionRepository.flush();
                
                // Verificar nuevamente
                Produccion produccionFinal = produccionRepository.findById(produccion.getId()).orElse(null);
                if (produccionFinal != null) {
                    System.out.println("Costo Total después de reintento: " + produccionFinal.getCostoTotal());
                    produccion = produccionFinal; // Usar la referencia actualizada
                }
            } else {
                System.out.println("✓ Costo guardado correctamente: " + produccionVerificada.getCostoTotal());
            }
        }

        // Aumentar stock del producto terminado
        Integer stockAnterior = producto.getStock() != null ? producto.getStock() : 0;
        producto.setStock(stockAnterior + cantidad);
        productRepository.save(producto);

        return produccion;
    }

    public List<Produccion> buscarPorFecha(LocalDateTime inicio, LocalDateTime fin) {
        return produccionRepository.findByFechaProduccionBetween(inicio, fin);
    }

    public List<Produccion> buscarPorProducto(Long productoId) {
        return produccionRepository.findByProductoId(productoId);
    }
}

