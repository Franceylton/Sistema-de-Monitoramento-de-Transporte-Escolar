package com.monitoramento.core.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "rotas")
public class Rota {
    @Id
    private String id;
    private String nome;
    private String destino;
    private String motorista;
    private String placa;
    private String status;
    private String tempoEstimado;

    @Column(columnDefinition = "TEXT")
    private String coordenadas;

    public Rota() {
    }

    public Rota(String id, String nome, String destino, String motorista, String placa, String status, String tempoEstimado) {
        this.id = id;
        this.nome = nome;
        this.destino = destino;
        this.motorista = motorista;
        this.placa = placa;
        this.status = status;
        this.tempoEstimado = tempoEstimado;
    }

    public Rota(String id, String nome, String destino, String motorista, String placa, String status, String tempoEstimado, String coordenadas) {
        this.id = id;
        this.nome = nome;
        this.destino = destino;
        this.motorista = motorista;
        this.placa = placa;
        this.status = status;
        this.tempoEstimado = tempoEstimado;
        this.coordenadas = coordenadas;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDestino() {
        return destino;
    }

    public void setDestino(String destino) {
        this.destino = destino;
    }

    public String getMotorista() {
        return motorista;
    }

    public void setMotorista(String motorista) {
        this.motorista = motorista;
    }

    public String getPlaca() {
        return placa;
    }

    public void setPlaca(String placa) {
        this.placa = placa;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getTempoEstimado() {
        return tempoEstimado;
    }

    public void setTempoEstimado(String tempoEstimado) {
        this.tempoEstimado = tempoEstimado;
    }

    public String getCoordenadas() {
        return coordenadas;
    }

    public void setCoordenadas(String coordenadas) {
        this.coordenadas = coordenadas;
    }
}
