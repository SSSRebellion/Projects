package com.colombiarepas.arepas.controller;

import com.colombiarepas.arepas.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/admin/api/notificaciones")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminNotificationController {

    private final NotificationService notificationService;

    /**
     * Endpoint AJAX para obtener notificaciones
     */
    @GetMapping("")
    public ResponseEntity<Map<String, Object>> getNotificaciones() {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> notificaciones = notificationService.getNotificaciones();
            response.put("success", true);
            response.put("notificaciones", notificaciones);
            response.put("contador", notificaciones.get("total"));
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    /**
     * Endpoint AJAX para obtener solo el contador
     */
    @GetMapping("/contador")
    public ResponseEntity<Map<String, Object>> getContador() {
        Map<String, Object> response = new HashMap<>();
        try {
            int contador = notificationService.getContadorNotificaciones();
            response.put("success", true);
            response.put("contador", contador);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("contador", 0);
            return ResponseEntity.ok(response);
        }
    }
}

