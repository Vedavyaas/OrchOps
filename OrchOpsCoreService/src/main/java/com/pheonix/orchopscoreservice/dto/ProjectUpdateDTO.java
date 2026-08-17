package com.pheonix.orchopscoreservice.dto;

import com.pheonix.orchopscoreservice.assets.ProjectStatus;
import com.pheonix.orchopscoreservice.assets.ProjectType;
import java.util.List;

public record ProjectUpdateDTO(Long projectId, String description, ProjectStatus projectStatus, ProjectType projectType, List<Long> developerIds, List<IntegrationDTO> integrations) {
}
