package com.example.karma.especialista.models.requests;

import lombok.Data;

@Data
public class EspecialistaTarifaRequest {
    private Integer valorTerapiaIndividualFonasa;
    private Integer valorTerapiaIndividualIsapre;
    private Integer valorTerapiaIndividualParticular;
    private Integer valorTerapiaFamiliarFonasa;
    private Integer valorTerapiaFamiliarIsapre;
    private Integer valorTerapiaFamiliarParticular;
}
