package com.monitoramento.core.listener;

import com.monitoramento.core.config.RabbitMQConfig;
import com.monitoramento.core.model.LocationUpdate;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
public class LocationListener {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @RabbitListener(queues = RabbitMQConfig.CORE_QUEUE_NAME)
    public void receiveLocationUpdate(LocationUpdate update) {
        System.out.println("Received location update from RabbitMQ: " + update.getRouteId() + " -> " + update.getLatitude() + "," + update.getLongitude());
        try {
            messagingTemplate.convertAndSend("/topic/bus-location", update);
        } catch (Exception e) {
            System.err.println("Failed to forward location update to WebSocket: " + e.getMessage());
        }
    }
}
