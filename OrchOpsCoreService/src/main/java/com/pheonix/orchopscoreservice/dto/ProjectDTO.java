package com.pheonix.orchopscoreservice.dto;

import com.pheonix.orchopscoreservice.assets.ProjectStatus;
import com.pheonix.orchopscoreservice.assets.ProjectType;
import com.pheonix.orchopscoreservice.repository.IntegrationEntity;

import java.util.List;

public record ProjectDTO(String name, String description, ProjectStatus projectStatus, ProjectType projectType, List<Long> developerIds, List<IntegrationDTO> integrations) {
}
