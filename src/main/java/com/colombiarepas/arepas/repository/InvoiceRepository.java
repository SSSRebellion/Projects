package com.colombiarepas.arepas.repository;

import com.colombiarepas.arepas.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    // ✅ NECESARIO PARA InvoiceService
    Invoice findByPedidoId(Long pedidoId);
}
