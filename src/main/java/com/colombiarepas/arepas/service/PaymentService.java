package com.colombiarepas.arepas.service;

import org.springframework.stereotype.Service;

import java.util.Random;

@Service
public class PaymentService {

    /**
     * Genera un código de referencia de pago único
     * Formato: AP-XXXXXX (donde XXXXXX son números aleatorios)
     */
    public String generarReferenciaPago() {
        Random random = new Random();
        int numero = 100000 + random.nextInt(900000); // Genera un número entre 100000 y 999999
        return "AP-" + numero;
    }

    /**
     * Valida y procesa el pago (simulación)
     * En una implementación real, aquí se conectaría con la pasarela de pago
     */
    public boolean procesarPago(String metodoPago, String banco, String referencia) {
        // Simulación: siempre aprueba el pago
        // En producción, aquí se validaría con la pasarela de pago real
        return true;
    }
}



