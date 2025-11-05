package com.colombiarepas.arepas.service;

import com.colombiarepas.arepas.model.Order;
import com.colombiarepas.arepas.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;

    @Transactional
    public Order guardarPedido(Order order) {
        // Guardar pedido y sus items (los productos ya tienen el inventario actualizado)
        return orderRepository.save(order);
    }

    public Order findById(Long id) {
        return orderRepository.findById(id).orElse(null);
    }

    @Transactional(readOnly = true)
    public List<Order> findAll() {
        return orderRepository.findAllWithUsuario();
    }

    public List<Order> findByUsuarioId(Long usuarioId) {
        return orderRepository.findByUsuarioId(usuarioId);
    }

    @Transactional
    public Order actualizarEstadoPedido(Long id, String nuevoEstado) {
        Order pedido = findById(id);
        if (pedido != null) {
            pedido.setEstadoPedido(nuevoEstado);
            return orderRepository.save(pedido);
        }
        return null;
    }

    @Transactional
    public Order actualizarEstadoPago(Long id, String nuevoEstado) {
        Order pedido = findById(id);
        if (pedido != null) {
            pedido.setEstadoPago(nuevoEstado);
            return orderRepository.save(pedido);
        }
        return null;
    }

    @Transactional
    public Order confirmarRecepcionPorCliente(Long id, Long usuarioId) {
        Order pedido = findById(id);
        if (pedido != null && pedido.getUsuario().getId().equals(usuarioId)) {
            // Solo permitir confirmar si el pedido está entregado
            if ("Entregado".equals(pedido.getEstadoPedido())) {
                pedido.setConfirmadoPorCliente(true);
                pedido.setFechaConfirmacion(java.time.LocalDateTime.now());
                pedido.setEstadoPedido("Confirmado por Cliente");
                return orderRepository.save(pedido);
            }
        }
        return null;
    }

    /**
     * Confirma recepción usando token del email
     */
    @Transactional
    public Order confirmarRecepcionPorToken(String token) {
        Order pedido = orderRepository.findByTokenConfirmacion(token).orElse(null);
        if (pedido != null && "Entregado".equals(pedido.getEstadoPedido()) && !pedido.getConfirmadoPorCliente()) {
            pedido.setConfirmadoPorCliente(true);
            pedido.setFechaConfirmacion(java.time.LocalDateTime.now());
            pedido.setEstadoPedido("Confirmado por Cliente");
            // Invalidar el token después de usarlo
            pedido.setTokenConfirmacion(null);
            return orderRepository.save(pedido);
        }
        return null;
    }

    /**
     * Genera un token único para confirmación de entrega
     */
    @Transactional
    public String generarTokenConfirmacion(Long pedidoId) {
        Order pedido = findById(pedidoId);
        if (pedido != null) {
            // Generar token único usando UUID
            String token = java.util.UUID.randomUUID().toString().replace("-", "");
            pedido.setTokenConfirmacion(token);
            orderRepository.save(pedido);
            return token;
        }
        return null;
    }
}
