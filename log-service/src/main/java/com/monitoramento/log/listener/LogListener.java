package com.monitoramento.log.listener;

import com.monitoramento.log.model.SystemLog;
import com.monitoramento.log.repository.SystemLogRepository;
import org.springframework.amqp.rabbit.annotation.Exchange;
import org.springframework.amqp.rabbit.annotation.Queue;
import org.springframework.amqp.rabbit.annotation.QueueBinding;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class LogListener {

    @Autowired
    private SystemLogRepository logRepository;

    @RabbitListener(bindings = @QueueBinding(
            value = @Queue(value = "log_queue", durable = "true"),
            exchange = @Exchange(value = "monitoramento.exchange", type = "topic"),
            key = "onibus.status"
    ))
    public void consumeLocationEvent(Map<String, Object> message) {
        System.out.println("LogListener consumed status event: " + message);
        try {
            String routeId = String.valueOf(message.get("routeId"));
            String status = String.valueOf(message.get("status"));
            String driverName = String.valueOf(message.get("driverName"));
            Object latObj = message.get("latitude");
            Object lngObj = message.get("longitude");
            
            Double latitude = latObj instanceof Number ? ((Number) latObj).doubleValue() : 0.0;
            Double longitude = lngObj instanceof Number ? ((Number) lngObj).doubleValue() : 0.0;

            String logMsg = String.format("Ônibus da Rota %s (Motorista: %s, Status: %s) moveu-se para lat: %f, lng: %f",
                    routeId, driverName, status, latitude, longitude);

            SystemLog log = new SystemLog(logMsg, "core-service", "INFO", System.currentTimeMillis());
            logRepository.save(log);
        } catch (Exception e) {
            System.err.println("Error parsing status event in LogListener: " + e.getMessage());
        }
    }
}
