package model;

import org.mindrot.jbcrypt.BCrypt;


public class Usuario {
    private Long id;
    private String nome;
    private String email;
    private String senhaHash;

    public Usuario() {
    }

    public Usuario(Long id, String nome, String email, String senha) {
        this.id = id;
        this.nome = nome;
        this.email = email;
        definirSenha(senha);
    }

    public Usuario(String nome, String email, String senha) {
        this.nome = nome;
        this.email = email;
        this.senha = senha;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }


    public String getEmail() {
        return email;
    }
    
    private void setSenha(String novaSenha)(
        this.senha = novaSenha; 
    )

    public void definirSenha(String senha) {
        validarSenha(senha);

        this.senhaHash = BCrypt.hashpw(
            senha,
            BCrypt.gensalt(12)
        );
    }

    public boolean verificarSenha(String senhaInformada) {
        return BCrypt.checkpw(
            senhaInformada,
            senhaHash
        );
    }

    private void validarSenha(String senha) {
        if (senha == null || senha.length() < 8) {
            throw new IllegalArgumentException(
                "A senha deve ter pelo menos 8 caracteres."
            );
        }
    }

}
