package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Insumo;
import com.colombiarepas.arepas.model.LoteInsumo;
import com.colombiarepas.arepas.model.Proveedor;
import com.colombiarepas.arepas.repository.InsumoRepository;
import com.colombiarepas.arepas.repository.LoteInsumoRepository;
import com.colombiarepas.arepas.repository.ProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LoteInsumoService {

    private final LoteInsumoRepository loteRepository;
    private final InsumoRepository insumoRepository;
    private final ProveedorRepository proveedorRepository;

    public List<LoteInsumo> listarTodos() {
        return loteRepository.findAll();
    }

    public List<LoteInsumo> listarPorInsumo(Long insumoId) {
        Insumo insumo = insumoRepository.findById(insumoId).orElse(null);
        if (insumo == null) {
            return List.of();
        }
        return loteRepository.findByInsumo(insumo);
    }

    public List<LoteInsumo> listarLotesDisponiblesPorInsumo(Long insumoId) {
        return loteRepository.findLotesDisponiblesPorInsumoOrderByFechaCompra(insumoId);
    }

    public List<LoteInsumo> listarLotesPorVencer(int dias) {
        LocalDate fechaLimite = LocalDate.now().plusDays(dias);
        return loteRepository.findLotesPorVencer(fechaLimite);
    }

    public List<LoteInsumo> listarLotesVencidos() {
        return loteRepository.findLotesVencidos(LocalDate.now());
    }

    @Transactional
    public LoteInsumo guardar(Long insumoId, Long proveedorId, Double cantidadInicial, 
                             BigDecimal costoUnitario, LocalDate fechaCompra, 
                             LocalDate fechaVencimiento, String numeroLote) {
        Insumo insumo = insumoRepository.findById(insumoId)
            .orElseThrow(() -> new RuntimeException("Insumo no encontrado"));
        
        Proveedor proveedor = proveedorRepository.findById(proveedorId)
            .orElseThrow(() -> new RuntimeException("Proveedor no encontrado"));

        // Validar fecha de vencimiento si el insumo es perecedero
        if (insumo.getPerecedero() && fechaVencimiento == null) {
            throw new RuntimeException("El insumo es perecedero, debe especificar fecha de vencimiento");
        }

        if (insumo.getPerecedero() && fechaVencimiento != null && fechaVencimiento.isBefore(fechaCompra)) {
            throw new RuntimeException("La fecha de vencimiento no puede ser anterior a la fecha de compra");
        }

        LoteInsumo lote = new LoteInsumo();
        lote.setInsumo(insumo);
        lote.setProveedor(proveedor);
        lote.setCantidadInicial(cantidadInicial);
        lote.setCantidadDisponible(cantidadInicial);
        lote.setCostoUnitario(costoUnitario);
        lote.setFechaCompra(fechaCompra);
        lote.setFechaVencimiento(fechaVencimiento);
        lote.setNumeroLote(numeroLote);

        lote = loteRepository.save(lote);

        // Actualizar stock del insumo
        insumo.setStockActual(insumo.getStockActual() + cantidadInicial);
        insumoRepository.save(insumo);

        return lote;
    }

    /**
     * Descontar cantidad de un insumo usando FIFO (First In First Out)
     * Retorna los lotes utilizados con las cantidades descontadas
     */
    @Transactional
    public List<LoteInsumo> descontarStockFIFO(Long insumoId, Double cantidadNecesaria) {
        Insumo insumo = insumoRepository.findById(insumoId)
            .orElseThrow(() -> new RuntimeException("Insumo no encontrado"));

        List<LoteInsumo> lotesDisponibles = loteRepository
            .findLotesDisponiblesPorInsumoOrderByFechaCompra(insumoId);

        if (lotesDisponibles.isEmpty()) {
            throw new RuntimeException("No hay lotes disponibles para el insumo: " + insumo.getNombre());
        }

        // Calcular stock total disponible
        Double stockTotal = lotesDisponibles.stream()
            .mapToDouble(LoteInsumo::getCantidadDisponible)
            .sum();

        if (stockTotal < cantidadNecesaria) {
            throw new RuntimeException(String.format(
                "Stock insuficiente. Disponible: %.2f %s, Necesario: %.2f %s",
                stockTotal, insumo.getUnidad().getDescripcion(),
                cantidadNecesaria, insumo.getUnidad().getDescripcion()
            ));
        }

        // Descontar usando FIFO (más antiguos primero)
        Double cantidadRestante = cantidadNecesaria;
        List<LoteInsumo> lotesModificados = new java.util.ArrayList<>();
        
        for (LoteInsumo lote : lotesDisponibles) {
            if (cantidadRestante <= 0) break;

            // Si el insumo es perecedero, verificar que no esté vencido
            if (insumo.getPerecedero() && lote.estaVencido()) {
                continue; // Saltar lotes vencidos
            }

            Double cantidadADescontar = Math.min(lote.getCantidadDisponible(), cantidadRestante);
            Double cantidadAnterior = lote.getCantidadDisponible();
            lote.setCantidadDisponible(cantidadAnterior - cantidadADescontar);
            
            System.out.println("    [FIFO] Descontando " + cantidadADescontar + " del lote " + lote.getId() + 
                             " (antes: " + cantidadAnterior + ", después: " + lote.getCantidadDisponible() + ")");
            
            loteRepository.save(lote);
            lotesModificados.add(lote);
            cantidadRestante -= cantidadADescontar;
        }

        // Forzar flush para asegurar que los cambios se persistan inmediatamente
        loteRepository.flush();

        // Actualizar stock del insumo
        insumo.setStockActual(insumo.getStockActual() - cantidadNecesaria);
        insumoRepository.save(insumo);
        insumoRepository.flush();

        return lotesModificados;
    }

    public LoteInsumo obtenerPorId(Long id) {
        return loteRepository.findById(id).orElse(null);
    }
}

