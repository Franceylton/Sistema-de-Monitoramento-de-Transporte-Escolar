package com.monitoramento.core.model;

import java.io.Serializable;

public class LocationUpdate implements Serializable {
    private String routeId;
    private Double latitude;
    private Double longitude;
    private String driverName;
    private String status;
    private Long timestamp;

    public LocationUpdate() {
    }

    public LocationUpdate(String routeId, Double latitude, Double longitude, String driverName, String status, Long timestamp) {
        this.routeId = routeId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.driverName = driverName;
        this.status = status;
        this.timestamp = timestamp;
    }

    public String getRouteId() {
        return routeId;
    }

    public void setRouteId(String routeId) {
        this.routeId = routeId;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getDriverName() {
        return driverName;
    }

    public void setDriverName(String driverName) {
        this.driverName = driverName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }
}
