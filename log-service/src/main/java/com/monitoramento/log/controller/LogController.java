package com.monitoramento.log.controller;

import com.monitoramento.log.model.SystemLog;
import com.monitoramento.log.repository.SystemLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/logs")
@CrossOrigin(origins = "*")
public class LogController {

    @Autowired
    private SystemLogRepository logRepository;

    @GetMapping
    public ResponseEntity<List<SystemLog>> getLogs() {
        return ResponseEntity.ok(logRepository.findByOrderByTimestampDesc());
    }

    @PostMapping
    public ResponseEntity<?> createLog(@RequestBody Map<String, String> request) {
        String message = request.get("message");
        String serviceName = request.get("serviceName");
        String severity = request.get("severity");

        if (message == null || serviceName == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Message and serviceName are required."));
        }

        if (severity == null) {
            severity = "INFO";
        }

        SystemLog log = new SystemLog(message, serviceName, severity, System.currentTimeMillis());
        logRepository.save(log);

        return ResponseEntity.ok(log);
    }
}
