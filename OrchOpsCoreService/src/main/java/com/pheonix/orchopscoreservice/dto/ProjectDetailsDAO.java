package com.pheonix.orchopscoreservice.dto;

import com.pheonix.orchopscoreservice.assets.ProjectStatus;
import com.pheonix.orchopscoreservice.assets.ProjectType;

import java.util.List;

public record ProjectDetailsDAO(
        Long id,
        String name,
        String key,
        String description,
        ProjectStatus status,
        ProjectType projectType,
        List<DeveloperDAO> developers,
        List<IntegrationDTO> integrations
) {
}
