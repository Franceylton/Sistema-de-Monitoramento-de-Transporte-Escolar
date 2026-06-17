package com.monitoramento.core.controller;

import com.monitoramento.core.config.RabbitMQConfig;
import com.monitoramento.core.model.LocationUpdate;
import com.monitoramento.core.model.Rota;
import com.monitoramento.core.repository.RotaRepository;
import org.springframework.amqp.core.AmqpTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin(origins = "*")
public class LocationController {

    @Autowired
    private RotaRepository rotaRepository;

    @Autowired
    private AmqpTemplate amqpTemplate;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private void initRoutes() {
        if (rotaRepository.count() == 0) {
            String route1Coords = "[[-23.587,-46.643],[-23.589,-46.641],[-23.592,-46.639],[-23.595,-46.637],[-23.598,-46.635],[-23.600,-46.638],[-23.598,-46.641],[-23.595,-46.644],[-23.591,-46.645],[-23.587,-46.643]]";
            String route2Coords = "[[-23.587,-46.643],[-23.585,-46.646],[-23.583,-46.649],[-23.580,-46.652],[-23.577,-46.650],[-23.581,-46.647],[-23.584,-46.644],[-23.587,-46.643]]";
            String route3Coords = "[[-23.587,-46.643],[-23.590,-46.647],[-23.594,-46.650],[-23.598,-46.653],[-23.601,-46.650],[-23.596,-46.646],[-23.591,-46.644],[-23.587,-46.643]]";

            rotaRepository.save(new Rota("1", "Rota 01", "Centro / Colégio Objetivo", "Tio João", "ABC-1234", "Parado", "12 min", route1Coords));
            rotaRepository.save(new Rota("2", "Rota 02", "Jardim América / Adventista", "Tia Maria", "XYZ-9876", "Parado", "5 min", route2Coords));
            rotaRepository.save(new Rota("3", "Rota 05", "Zona Sul / Colégio Anglo", "Tio Pedro", "KHS-5521", "Parado", "25 min", route3Coords));
        }
    }

    @GetMapping
    public ResponseEntity<List<Rota>> getRoutes() {
        initRoutes();
        return ResponseEntity.ok(rotaRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Rota> saveRoute(@RequestBody Rota newRoute) {
        initRoutes();
        if (newRoute.getId() == null || newRoute.getId().trim().isEmpty()) {
            newRoute.setId(String.valueOf(System.currentTimeMillis()));
        }
        if (newRoute.getStatus() == null) {
            newRoute.setStatus("Parado");
        }
        Rota saved = rotaRepository.save(newRoute);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRoute(@PathVariable String id) {
        initRoutes();
        if (rotaRepository.existsById(id)) {
            rotaRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Rota excluída com sucesso!"));
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/location")
    public ResponseEntity<?> updateLocation(@RequestBody LocationUpdate locationUpdate) {
        initRoutes();

        Optional<Rota> rotaOpt = rotaRepository.findById(locationUpdate.getRouteId());
        if (rotaOpt.isPresent()) {
            Rota rota = rotaOpt.get();
            if (locationUpdate.getStatus() != null) {
                rota.setStatus(locationUpdate.getStatus());
            }
            rotaRepository.save(rota);
        }

        // Direct WebSocket broadcast
        try {
            messagingTemplate.convertAndSend("/topic/bus-location", locationUpdate);
        } catch (Exception e) {
            System.err.println("Direct WebSocket broadcast failed: " + e.getMessage());
        }

        // RabbitMQ broadcast
        try {
            amqpTemplate.convertAndSend(
                    RabbitMQConfig.EXCHANGE_NAME,
                    RabbitMQConfig.ROUTING_KEY_STATUS,
                    locationUpdate
            );
        } catch (Exception e) {
            System.err.println("Failed to send location update to RabbitMQ: " + e.getMessage());
        }

        return ResponseEntity.ok(Map.of("message", "Location broadcasted successfully!"));
    }
}
