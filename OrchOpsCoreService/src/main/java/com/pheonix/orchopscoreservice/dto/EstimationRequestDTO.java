package com.pheonix.orchopscoreservice.dto;

public record EstimationRequestDTO(
        Long projectId,
        String requirements,
        String deadline,
        String priority,
        String constraints
) {
}
