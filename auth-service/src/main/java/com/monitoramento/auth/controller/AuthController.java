package com.monitoramento.auth.controller;

import com.monitoramento.auth.config.JwtUtil;
import com.monitoramento.auth.model.Usuario;
import com.monitoramento.auth.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String nome = request.get("nome");
        String email = request.get("email");
        String senha = request.get("senha");
        String role = request.get("role");

        if (nome == null || email == null || senha == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Nome, email e senha são obrigatórios."));
        }

        if (role == null || role.trim().isEmpty()) {
            role = "PASSENGER";
        }

        if (usuarioRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", "E-mail já cadastrado."));
        }

        Usuario usuario = new Usuario(nome, email, passwordEncoder.encode(senha), role.toUpperCase());
        usuarioRepository.save(usuario);

        return ResponseEntity.ok(Map.of("message", "Usuário cadastrado com sucesso!"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String senha = request.get("senha");

        if (email == null || senha == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "E-mail e senha são obrigatórios."));
        }

        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(email);

        if (usuarioOpt.isEmpty() || !passwordEncoder.matches(senha, usuarioOpt.get().getSenha())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "E-mail ou senha incorretos."));
        }

        Usuario usuario = usuarioOpt.get();
        String token = jwtUtil.generateToken(usuario.getEmail(), usuario.getRole(), usuario.getNome());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("nome", usuario.getNome());
        response.put("email", usuario.getEmail());
        response.put("role", usuario.getRole());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/recover")
    public ResponseEntity<?> recover(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "O e-mail é obrigatório."));
        }
        return ResponseEntity.ok(Map.of("message", "E-mail de recuperação enviado com sucesso para " + email + "!"));
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validate(@RequestHeader("Authorization") String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Token ausente ou inválido."));
        }

        String token = authorizationHeader.substring(7);
        try {
            String email = jwtUtil.extractEmail(token);
            Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(email);

            if (usuarioOpt.isPresent() && jwtUtil.validateToken(token, email)) {
                Usuario usuario = usuarioOpt.get();
                return ResponseEntity.ok(Map.of(
                        "email", usuario.getEmail(),
                        "nome", usuario.getNome(),
                        "role", usuario.getRole()
                ));
            }
        } catch (Exception e) {
            // Token validation failed
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Token inválido ou expirado."));
    }
}
