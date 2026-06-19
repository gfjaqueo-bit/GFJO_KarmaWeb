package com.example.karma.especialista.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RedSocialRequest {

    @NotNull(message = "La plataforma es obligatoria")
    private Long plataformaId;

    @NotBlank(message = "La URL es obligatoria")
    private String url;
}
